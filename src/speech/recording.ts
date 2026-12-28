import { Platform } from "react-native";

/** Plays back what the learner just said (the recognizer saves it on phones and tablets). */

let stopCurrent: (() => void) | null = null;

export function stopRecordingPlayback(): void {
  stopCurrent?.();
}

/** `onDone` runs when the recording ends or cannot be played, not when it is stopped. */
export function playRecording(uri: string, onDone: () => void): void {
  stopRecordingPlayback();
  if (Platform.OS === "web") return onDone();
  try {
    const { createAudioPlayer } = require("expo-audio") as typeof import("expo-audio");
    const player = createAudioPlayer({ uri });
    const close = () => {
      stopCurrent = null;
      clearTimeout(limit);
      sub.remove();
      player.remove();
    };
    const finish = () => {
      close();
      onDone();
    };
    const sub = player.addListener("playbackStatusUpdate", (s) => {
      if (s.didJustFinish) finish();
    });
    const limit = setTimeout(finish, 20_000); // never leave the button stuck
    stopCurrent = close;
    player.play();
  } catch {
    onDone();
  }
}
