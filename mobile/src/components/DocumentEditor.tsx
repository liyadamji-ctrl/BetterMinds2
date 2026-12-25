import { useImperativeHandle, useRef, type Ref } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** A full page around a resume's or letter's own HTML. Also used to make the PDF. */
export function documentPage(html: string, editable = false): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{margin:0;padding:22px;background:#fff;color:#111827;font-family:-apple-system,sans-serif}#r{outline:none}#r>div{max-width:none!important}</style>
</head><body><div id="r"${editable ? ' contenteditable="true"' : ''}>${html}</div></body></html>`;
}

/**
 * Runs inside the page. Reports every edit, and remembers the last place the
 * person tapped or selected so a rewrite can replace just that text.
 */
const PAGE_SCRIPT = `(function () {
  var root = document.getElementById('r'), last = null, target = null;
  function send(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  function sendEdit() { send({ type: 'edit', html: root.innerHTML }); }
  root.addEventListener('input', sendEdit);
  document.addEventListener('selectionchange', function () {
    var s = document.getSelection();
    if (s.rangeCount && root.contains(s.getRangeAt(0).commonAncestorContainer)) last = s.getRangeAt(0).cloneRange();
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

type PageMessage = { type: 'edit'; html: string } | { type: 'picked'; text: string | null };

export type DocumentEditorHandle = {
  /** Asks which text the person last tapped or selected. The answer arrives in onPick. */
  pick: () => void;
  /** Swaps the picked text for new text. */
  replace: (text: string) => void;
};

type Props = {
  html: string;
  onEdit: (html: string) => void;
  onPick?: (text: string | null) => void;
  ref?: Ref<DocumentEditorHandle>;
};

/** The document itself, which can be edited by tapping on any line. */
export function DocumentEditor({ html, onEdit, onPick, ref }: Props) {
  const page = useRef<WebView<object>>(null);

  useImperativeHandle(ref, () => ({
    pick: () => page.current?.injectJavaScript('window.prepped.pick(); true;'),
    replace: (text) => page.current?.injectJavaScript(`window.prepped.replace(${JSON.stringify(text)}); true;`),
  }));

  return (
    <WebView
      ref={page}
      style={styles.page}
      originWhitelist={['about:*']}
      source={{ html: documentPage(html, true) }}
      injectedJavaScript={PAGE_SCRIPT}
      onMessage={(e) => {
        const message = JSON.parse(e.nativeEvent.data) as PageMessage;
        if (message.type === 'edit') onEdit(message.html);
        else onPick?.(message.text);
      }}
      // Links in a document shouldn't replace it with a web page.
      onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
      hideKeyboardAccessoryView={false}
    />
  );
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#ffffff' } });
