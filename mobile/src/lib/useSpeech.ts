import { ExpoSpeechRecognitionModule as Recognizer, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

const RESTART_DELAY_MS = 250;
const MAX_QUICK_FAILURES = 4;
const STOP_WAIT_MS = 2500;

/** Android can say yes before its speech model is downloaded, so only ask iPhones. */
const worksOnPhone = () => Platform.OS === 'ios' && Recognizer.supportsOnDeviceRecognition();

const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(' ');

/**
 * Turns speech into text while someone answers out loud. No audio is kept.
 *
 * On iPhones that support it, recognition runs on the phone itself; otherwise
 * iOS sends the audio to Apple. Android uses the phone's speech service, usually
 * Google's. Recognition can end on its own after a pause,
 * so this restarts it until stop() is called, keeping the words so far.
 */
export function useSpeech() {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const wanted = useRef(false);
  const committed = useRef(''); // words that won't change any more
  const live = useRef(''); // the current guess
  const failures = useRef(0);
  const onStopped = useRef<(() => void) | null>(null);

  const publish = () => setText(join(committed.current, live.current));

  function commit(words: string) {
    committed.current = join(committed.current, words);
    live.current = '';
    publish();
  }

  function begin() {
    Recognizer.start({
      lang: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
      addsPunctuation: true,
      iosTaskHint: 'dictation',
      requiresOnDeviceRecognition: worksOnPhone(),
    });
  }

  useSpeechRecognitionEvent('result', (event) => {
    failures.current = 0;
    const words = event.results[0]?.transcript ?? '';
    if (event.isFinal) return commit(words || live.current);
    live.current = words;
    publish();
  });

  useSpeechRecognitionEvent('error', (event) => {
    if (event.error === 'no-speech' || event.error === 'aborted') return; // normal pauses
    failures.current += 1;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture') {
      wanted.current = false;
      setError("Prepped can't use the microphone. Allow it in Settings, or type your answer instead.");
    } else if (failures.current >= MAX_QUICK_FAILURES) {
      wanted.current = false;
      setError('The microphone stopped listening. Your words so far are kept.');
    }
  });

  useSpeechRecognitionEvent('end', () => {
    commit(live.current); // keep words that never became final
    if (wanted.current) {
      setTimeout(() => wanted.current && begin(), RESTART_DELAY_MS);
      return;
    }
    onStopped.current?.();
  });

  useEffect(
    () => () => {
      wanted.current = false;
      Recognizer.abort();
    },
    [],
  );

  /** Asks for permission if needed. Resolves to false if the person said no. */
  async function start(): Promise<boolean> {
    setError(null);
    committed.current = '';
    live.current = '';
    failures.current = 0;
    publish();
    const { granted } = worksOnPhone()
      ? await Recognizer.requestMicrophonePermissionsAsync()
      : await Recognizer.requestPermissionsAsync();
    if (!granted) {
      setError('Allow the microphone in Settings to answer out loud, or type your answer instead.');
      return false;
    }
    wanted.current = true;
    begin();
    return true;
  }

  /** Stops listening and resolves with everything that was said, last words included. */
  async function stop(): Promise<string> {
    wanted.current = false;
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, STOP_WAIT_MS);
      onStopped.current = () => {
        clearTimeout(timer);
        resolve();
      };
      Recognizer.stop();
    });
    onStopped.current = null;
    return join(committed.current, live.current);
  }

  return { text, error, start, stop };
}
