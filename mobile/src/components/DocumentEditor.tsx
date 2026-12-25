import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Keyboard, View, type ViewInstance } from 'react-native';
import { WebView } from 'react-native-webview';

import { useColors } from '@/lib/theme';
import { useReveal } from './Shell';

const MIN_HEIGHT = 500;
const PICK_WAIT_MS = 1500;

/** The website's defaults for headings, lists and spacing, so documents look the same in both places. */
const RESET = `*{margin:0;padding:0;box-sizing:border-box}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}ol,ul{list-style:none}
body{background:#fff;color:#111827;font:16px/1.5 -apple-system,sans-serif}`;

/** A full page around a resume's or letter's own HTML. Also used to make the PDF. */
export function documentPage(html: string, editable = false): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${RESET}#r{outline:none;overflow-wrap:break-word;padding:${editable ? 40 : 22}px}</style>
</head><body><div id="r"${editable ? ` contenteditable="true" style="min-height:${MIN_HEIGHT - 2}px"` : ''}>${html}</div></body></html>`;
}

/**
 * Runs inside the page. Reports every edit, the page's height and where the
 * cursor is, and remembers the last place the person tapped or selected so a
 * rewrite can replace just that text.
 */
const PAGE_SCRIPT = `(function () {
  var root = document.getElementById('r'), last = null, target = null;
  function send(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  function sendEdit() { send({ type: 'edit', html: root.innerHTML }); }
  function sendCaret() {
    if (document.activeElement !== root || !last) return;
    var box = last.getBoundingClientRect();
    if (!box.height && last.startContainer.getBoundingClientRect) box = last.startContainer.getBoundingClientRect();
    send({ type: 'caret', y: box.top });
  }
  new ResizeObserver(function () { send({ type: 'height', height: Math.ceil(root.getBoundingClientRect().height) }); }).observe(root);
  root.addEventListener('input', sendEdit);
  document.addEventListener('selectionchange', function () {
    var s = document.getSelection();
    if (!s.rangeCount || !root.contains(s.getRangeAt(0).commonAncestorContainer)) return;
    last = s.getRangeAt(0).cloneRange();
    sendCaret();
  });
  window.prepped = {
    pick: function () {
      target = last;
      if (last && !last.toString().trim()) {
        // Only a cursor: use its whole line, unless that would wipe out nested layout.
        var node = last.startContainer, el = node.nodeType === 3 ? node.parentElement : node;
        if (el === root || el.children.length) target = null;
        else { target = document.createRange(); target.selectNodeContents(el); }
      }
      send({ type: 'picked', text: (target && target.toString().trim()) || null });
    },
    replace: function (text) {
      if (!target) return;
      // Plain text only: the AI's reply is never inserted as HTML.
      target.deleteContents();
      target.insertNode(document.createTextNode(text));
      target = last = null;
      sendEdit();
    }
  };
})(); true;`;

type PageMessage =
  | { type: 'edit'; html: string }
  | { type: 'picked'; text: string | null }
  | { type: 'height'; height: number }
  | { type: 'caret'; y: number };

export type DocumentEditorHandle = {
  /** The text the person last tapped or selected, or null if there isn't any. */
  pick: () => Promise<string | null>;
  /** Swaps the picked text for new text. */
  replace: (text: string) => void;
};

type Props = { html: string; onEdit: (html: string) => void; ref?: Ref<DocumentEditorHandle> };

/** The document itself, as tall as its content. Tap any line to edit it. */
export function DocumentEditor({ html, onEdit, ref }: Props) {
  const c = useColors();
  const reveal = useReveal();
  const box = useRef<ViewInstance>(null);
  const page = useRef<WebView<object>>(null);
  const deliver = useRef<((text: string | null) => void) | null>(null);
  const caret = useRef(0);
  const [height, setHeight] = useState(MIN_HEIGHT);

  useImperativeHandle(ref, () => ({
    pick: () =>
      new Promise((resolve) => {
        const timer = setTimeout(() => resolve(null), PICK_WAIT_MS);
        deliver.current = (text) => {
          clearTimeout(timer);
          resolve(text);
        };
        page.current?.injectJavaScript('window.prepped.pick(); true;');
      }),
    replace: (text) => page.current?.injectJavaScript(`window.prepped.replace(${JSON.stringify(text)}); true;`),
  }));

  function showCaret() {
    box.current?.measureInWindow((_x, top) => reveal(top + caret.current));
  }

  function receive(message: PageMessage) {
    if (message.type === 'edit') onEdit(message.html);
    else if (message.type === 'picked') deliver.current?.(message.text);
    else if (message.type === 'height') setHeight(Math.max(MIN_HEIGHT, message.height + 2));
    else {
      caret.current = message.y;
      if (Keyboard.isVisible()) showCaret();
      else waitForKeyboard();
    }
  }

  // The first tap opens the keyboard, which may then cover the line that was tapped.
  const keyboard = useRef<{ remove: () => void } | null>(null);
  function waitForKeyboard() {
    keyboard.current?.remove();
    keyboard.current = Keyboard.addListener('keyboardDidShow', () => {
      keyboard.current?.remove();
      keyboard.current = null;
      showCaret();
    });
  }
  useEffect(() => () => keyboard.current?.remove(), []);

  return (
    <View
      ref={box}
      style={{ height, borderRadius: 22, borderWidth: 1, borderColor: c.line, overflow: 'hidden', backgroundColor: '#ffffff' }}>
      <WebView
        ref={page}
        style={{ flex: 1, backgroundColor: '#ffffff' }}
        originWhitelist={['about:*']}
        source={{ html: documentPage(html, true) }}
        injectedJavaScript={PAGE_SCRIPT}
        scrollEnabled={false}
        textZoom={100}
        onMessage={(e) => receive(JSON.parse(e.nativeEvent.data) as PageMessage)}
        // Links in a document shouldn't replace it with a web page.
        onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
        hideKeyboardAccessoryView={false}
      />
    </View>
  );
}

/** A small picture of a resume, drawn at `pageWidth` and shrunk by `scale`. Not interactive. */
export function DocumentPreview({ html, pageWidth, scale, padding }: { html: string; pageWidth: number; scale: number; padding: number }) {
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flex: 1 }}>
      <WebView
        style={{ flex: 1, backgroundColor: '#ffffff' }}
        originWhitelist={['about:*']}
        source={{
          html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${RESET}body{overflow:hidden}#r{width:${pageWidth}px;padding:${padding}px;transform:scale(${scale});transform-origin:top left}</style>
</head><body><div id="r">${html}</div></body></html>`,
        }}
        scrollEnabled={false}
        textZoom={100}
        onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
      />
    </View>
  );
}
