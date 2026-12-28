import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Body, Button, Pill } from "./UI";
import { md, themedStyles } from "../theme";
import { useLanguage } from "../i18n/useLanguage";
import { isRecognitionAvailable, matchScore, missingWords, PASS_SCORE, speak, stopSpeaking } from "../speech/speech";
import { playRecording } from "../speech/recording";
import { useRecognizer } from "../speech/useRecognizer";

/**
 * "Tap and speak" button plus feedback on how close the learner came to `target`.
 * Give it a `key` per sentence so nothing carries over to the next one.
 */
export function SpeakCheck({ target, onResult }: { target: string; onResult?: (passed: boolean) => void }) {
  const { t } = useLanguage();
  const [score, setScore] = useState<number | null>(null);
  const mic = useRecognizer((transcript) => {
    const s = matchScore(target, transcript);
    setScore(s);
    onResult?.(s >= PASS_SCORE);
  });

  if (!isRecognitionAvailable()) {
    return <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.lg }}>{t("micUnavailable")}</Body>;
  }

  const passed = score != null && score >= PASS_SCORE;
  const close = score != null && !passed && score >= 0.4;
  const missed = score != null && !passed ? missingWords(target, mic.heard) : [];

  function compare() {
    stopSpeaking();
    playRecording(mic.recording!, () => speak(target));
  }

  function start() {
    setScore(null);
    mic.start();
  }

  return (
    <View style={{ marginTop: md.spacing.lg }}>
      <Button
        title={t(mic.listening ? "listeningStop" : "tapAndSpeak")}
        icon={mic.listening ? "🔴" : "🎤"}
        variant={mic.listening ? "accent" : "primary"}
        onPress={mic.listening ? mic.stop : start}
      />
      {mic.error && <Body style={styles.error}>{t(mic.error)}</Body>}
      {mic.heard !== "" && (
        <View style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("iHeard")}</Body>
          <Text style={styles.heard}>“{mic.heard}”</Text>
        </View>
      )}
      {score != null && (
        <View style={{ marginTop: md.spacing.sm }} accessibilityLiveRegion="polite">
          <Pill
            tone={passed ? "good" : close ? "neutral" : "bad"}
            text={t(passed ? "speakGreat" : close ? "speakAlmost" : "speakRetry")}
          />
          {missed.length > 0 && (
            <Body style={{ marginTop: md.spacing.sm }}>
              {t("focusWords")} <Text style={styles.missed}>{missed.join(", ")}</Text>
            </Body>
          )}
          {mic.recording && (
            <Button
              title={t("hearYourself")}
              icon="👂"
              variant="neutral"
              onPress={compare}
              style={{ marginTop: md.spacing.md }}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  heard: { ...md.typescale.bodyLarge, fontStyle: "italic", color: md.colors.onBackground, marginTop: md.spacing.xs },
  missed: { fontWeight: "800", color: md.colors.primary },
  error: { color: md.colors.error, marginTop: md.spacing.sm },
}));
