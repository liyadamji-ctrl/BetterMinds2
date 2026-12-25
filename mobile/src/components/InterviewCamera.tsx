import type { CameraMessage, CameraMetrics } from '@interview/types';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { SITE_URL } from '@/lib/api';

const STOP_WAIT_MS = 1500;

export type InterviewCameraHandle = {
  start: () => void;
  /** Resolves with this answer's numbers, or null if there weren't any. */
  stop: () => Promise<CameraMetrics | null>;
};

type Props = { onReady: () => void; onFailed: () => void; ref?: Ref<InterviewCameraHandle> };

/**
 * A live preview that measures eye contact and steadiness. It is a page on the
 * Prepped website, so the app and the website score people the same way. The
 * page analyzes the video on the phone and only hands back percentages.
 */
export function InterviewCamera({ onReady, onFailed, ref }: Props) {
  const page = useRef<WebView<object>>(null);
  const deliver = useRef<((camera: CameraMetrics | null) => void) | null>(null);

  useImperativeHandle(ref, () => ({
    start: () => page.current?.injectJavaScript('window.preppedCamera?.start(); true;'),
    stop: () =>
      new Promise((resolve) => {
        const timer = setTimeout(() => resolve(null), STOP_WAIT_MS);
        deliver.current = (camera) => {
          clearTimeout(timer);
          resolve(camera);
        };
        page.current?.injectJavaScript('window.preppedCamera?.stop(); true;');
      }),
  }));

  useEffect(() => () => deliver.current?.(null), []);

  function receive(message: CameraMessage) {
    if (message.type === 'ready') onReady();
    else if (message.type === 'failed') onFailed();
    else deliver.current?.(message.camera);
  }

  return (
    <View
      accessible
      accessibilityLabel="Your camera preview"
      style={{ height: 240, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000000' }}>
      <WebView
        ref={page}
        style={{ flex: 1, backgroundColor: '#000000' }}
        source={{ uri: `${SITE_URL}/camera-check` }}
        mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        onMessage={(e) => receive(JSON.parse(e.nativeEvent.data) as CameraMessage)}
        onError={onFailed}
        onHttpError={onFailed}
        onShouldStartLoadWithRequest={(request) => request.url.startsWith(SITE_URL)}
      />
    </View>
  );
}
