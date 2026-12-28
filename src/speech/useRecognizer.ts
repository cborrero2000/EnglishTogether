import { useEffect, useRef, useState } from "react";
import { StringKey } from "../i18n/strings";
import { RecognitionHandle, startRecognition, stopSpeaking } from "./speech";

const ERROR_TEXT: Record<string, StringKey> = {
  "no-speech": "micNoSpeech",
  "speech-timeout": "micNoSpeech",
  "not-allowed": "micNotAllowed",
  "network": "micNetwork",
};

/**
 * One "tap and speak" button's worth of state. `onFinal` is called once per
 * attempt with what was heard; `error` is a message to show the learner;
 * `recording` is where their own voice was saved, if the device can do that.
 */
export function useRecognizer(onFinal: (transcript: string) => void) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState<StringKey | null>(null);
  const [recording, setRecording] = useState<string | null>(null);
  const handle = useRef<RecognitionHandle | null>(null);
  const callback = useRef(onFinal);
  callback.current = onFinal;

  useEffect(() => () => handle.current?.cancel(), []);

  /** Drop any attempt in progress and clear what was heard. */
  function reset() {
    handle.current?.cancel();
    handle.current = null;
    setListening(false);
    setHeard("");
    setRecording(null);
    setError(null);
  }

  function start() {
    reset();
    stopSpeaking(); // otherwise the microphone hears the app itself
    setListening(true);
    handle.current = startRecognition({
      onResult: (transcript, isFinal) => {
        setHeard(transcript);
        if (!isFinal) return;
        setListening(false);
        callback.current(transcript);
      },
      onError: (code) => setError(ERROR_TEXT[code] ?? "micFailed"),
      onEnd: () => setListening(false),
      onRecording: setRecording,
    });
    if (!handle.current) {
      setListening(false);
      setError("micFailed");
    }
  }

  return { listening, heard, error, recording, start, stop: () => handle.current?.stop(), reset };
}
