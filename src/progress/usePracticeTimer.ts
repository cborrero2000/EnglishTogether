import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { addPracticeSeconds } from "./store";

const TICK = 5; // seconds
const IDLE_AFTER = 60_000; // stop counting when the screen is not touched for a minute

/**
 * Counts practice time towards the daily goal while `active`.
 * Call the returned function on every touch.
 */
export function usePracticeTimer(active: boolean): () => void {
  const lastTouch = useRef(Date.now());
  useEffect(() => {
    if (!active) return;
    lastTouch.current = Date.now();
    const timer = setInterval(() => {
      const inFront = AppState.currentState === "active";
      if (inFront && Date.now() - lastTouch.current < IDLE_AFTER) addPracticeSeconds(TICK);
    }, TICK * 1000);
    return () => clearInterval(timer);
  }, [active]);
  return () => {
    lastTouch.current = Date.now();
  };
}
