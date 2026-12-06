import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { DoneCard } from "../components/DoneCard";
import {
  speak,
  stopSpeaking,
  isRecognitionAvailable,
  startRecognition,
  RecognitionHandle,
  matchScore,
  missingWords,
} from "../speech/speech";
import { speaking } from "../data/content";
import { shuffle } from "../util";
const SESSION_SIZE = 10;
import { md } from "../theme";
import { filterByLevel } from "../data/level";
import { getLevelFilter } from "../progress/preferences";

export function SpeakingScreen({ onBack }: { onBack: () => void }) {
  const [session] = useState(() => {
    const pool = filterByLevel(speaking, (item) => [item.text], getLevelFilter());
    return shuffle(pool).slice(0, SESSION_SIZE);
  });
  const [i, setI] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState<number | null>(null); // 0..1 for current item
  const [passes, setPasses] = useState(0);
  const [done, setDone] = useState(false);
  const recRef = useRef<RecognitionHandle | null>(null);
  const supported = isRecognitionAvailable();

  const item = session[i];

  useEffect(() => () => stopRec(), []);

  function stopRec() {
    recRef.current?.stop();
    recRef.current = null;
    setListening(false);
  }

  function startListening() {
    setHeard("");
    setScore(null);
    const handle = startRecognition({
      onResult: (transcript, isFinal) => {
        setHeard(transcript);
        if (isFinal) finish(transcript);
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false),
    });
    if (!handle) return;
    recRef.current = handle;
    setListening(true);
  }

  function finish(transcript: string) {
    const s = matchScore(item.text, transcript);
    setScore(s);
    if (s >= 0.7) setPasses((p) => p + 1);
    stopRec();
  }

  function next() {
    if (i + 1 >= session.length) setDone(true);
    else {
      setI(i + 1);
      setHeard("");
      setScore(null);
    }
  }

  function restart() {
    stopSpeaking();
    setI(0);
    setHeard("");
    setScore(null);
    setPasses(0);
    setDone(false);
  }

  if (done) {
    return (
      <Screen>
        <ActivityHeader title="Say It" onBack={onBack} />
        <DoneCard score={passes} total={session.length} onRestart={restart} onBack={onBack} />
      </Screen>
    );
  }

  const passed = score != null && score >= 0.7;
  const close = score != null && score >= 0.4 && score < 0.7;
  const missed = score != null && !passed ? missingWords(item.text, heard) : [];

  return (
    <Screen>
      <ActivityHeader title="Say It" onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <Card style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: md.colors.onSurfaceVariant }}>Read this out loud:</Body>
          <Text style={styles.target} accessibilityLabel={`Say: ${item.text}`}>{item.text}</Text>
          <Button
            title="Hear it"
            icon="🔊"
            variant="neutral"
            onPress={() => speak(item.text)}
            style={{ marginTop: md.spacing.lg }}
          />
        </Card>

        {supported ? (
          <>
            <Button
              title={listening ? "Listening… tap to stop" : "🎤  Tap and speak"}
              variant={listening ? "accent" : "primary"}
              onPress={listening ? stopRec : startListening}
              accessibilityLabel={listening ? "Stop listening" : "Tap to record your voice"}
              style={{ marginTop: md.spacing.xl }}
            />
            {(heard !== "" || score != null) && (
              <Card style={{ marginTop: md.spacing.lg }}>
                <Body style={{ color: md.colors.onSurfaceVariant }}>I heard you say:</Body>
                <Text style={styles.heard}>“{heard || "…"}”</Text>
                {score != null && (
                  <View style={{ marginTop: md.spacing.sm }}>
                    <Pill
                      tone={passed ? "good" : close ? "neutral" : "bad"}
                      text={passed ? "✓ Great pronunciation!" : close ? "Almost! Try once more." : "Let's try again."}
                    />
                    {missed.length > 0 && (
                      <Body style={{ marginTop: md.spacing.sm }}>
                        Focus on these words:{" "}
                        <Text style={{ fontWeight: "800", color: md.colors.primary }}>{missed.join(", ")}</Text>
                      </Body>
                    )}
                  </View>
                )}
              </Card>
            )}
          </>
        ) : (
          <Card style={{ marginTop: md.spacing.xl }}>
            <Body style={{ fontWeight: "700" }}>🎤 Speaking check works in the web browser</Body>
            <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>
              On this device, open the app on a computer (Chrome or Edge) to have your speaking checked
              automatically. For now, tap “Hear it”, then repeat the sentence out loud and compare.
            </Body>
          </Card>
        )}

        <Button
          title={i + 1 >= session.length ? "Finish" : score != null && passed ? "Next →" : "Practice this later →"}
          variant={passed ? "primary" : "neutral"}
          accessibilityLabel={i + 1 >= session.length ? "Finish session" : passed ? "Next sentence" : "Skip and practice this later"}
          onPress={next}
          style={{ marginTop: md.spacing.xl }}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  target: { fontSize: md.typescale.titleLarge.fontSize, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.sm, lineHeight: md.typescale.titleLarge.fontSize * 1.35 },
  heard: { fontSize: md.typescale.bodyLarge.fontSize, fontStyle: "italic", color: md.colors.onBackground, marginTop: 4 },
});
