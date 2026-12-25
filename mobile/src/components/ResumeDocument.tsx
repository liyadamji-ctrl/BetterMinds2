import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** A full page around the resume's own HTML. Also used to make the PDF. */
export function resumePage(html: string, editable = false): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{margin:0;padding:22px;background:#fff;color:#111827}#r{outline:none}#r>div{max-width:none!important}</style>
</head><body><div id="r"${editable ? ' contenteditable="true"' : ''}>${html}</div></body></html>`;
}

const REPORT_EDITS = `
  document.getElementById('r').addEventListener('input', function () {
    window.ReactNativeWebView.postMessage(this.innerHTML);
  });
  true;`;

/** The resume itself, which can be edited by tapping on any line. */
export function ResumeDocument({ html, onEdit }: { html: string; onEdit: (html: string) => void }) {
  return (
    <WebView
      style={styles.page}
      originWhitelist={['about:*']}
      source={{ html: resumePage(html, true) }}
      injectedJavaScript={REPORT_EDITS}
      onMessage={(e) => onEdit(e.nativeEvent.data)}
      // Links in a resume shouldn't replace it with a web page.
      onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
      hideKeyboardAccessoryView={false}
    />
  );
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#ffffff' } });
