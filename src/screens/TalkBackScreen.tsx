import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import {
  speak,
  stopSpeaking,
  isRecognitionAvailable,
  startRecognition,
  RecognitionHandle,
} from "../speech/speech";
import { conversations } from "../data/content";
import { shuffle } from "../util";
const SESSION_SIZE = 3;
import { md } from "../theme";
import { filterByLevel } from "../data/level";
import { getLevelFilter } from "../progress/preferences";

type Status = "idle" | "listening" | "good" | "retry";

function normalize(s: string): string {
  return s.toLowerCase().replace(/[.,!?;:"'’]/g, "").replace(/\s+/g, " ").trim();
}
function isAcceptable(accept: string[], said: string): boolean {
  const n = normalize(said);
  return accept.some((a) => n.includes(normalize(a)));
}

export function TalkBackScreen({ onBack }: { onBack: () => void }) {
  const [session] = useState(() => {
    const pool = filterByLevel(
      conversations,
      (item) => item.steps.flatMap((s) => [s.prompt, s.expect]),
      getLevelFilter()
    );
    return shuffle(pool).slice(0, SESSION_SIZE);
  });
  const [convoIdx, setConvoIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const [finished, setFinished] = useState(false);
  const recRef = useRef<RecognitionHandle | null>(null);
  const supported = isRecognitionAvailable();

  const convo = session[convoIdx];
  const current = convo.steps[step];

  // Speak each prompt as we arrive at it.
  useEffect(() => {
    setStatus("idle");
    setHeard("");
    setTyped("");
    const t = setTimeout(() => speak(current.prompt, { voice: "b" }), 350);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [convoIdx, step]);

  useEffect(() => () => recRef.current?.stop(), []);

  function listen() {
    setHeard("");
    setStatus("listening");
    const handle = startRecognition({
      onResult: (transcript, isFinal) => {
        setHeard(transcript);
        if (isFinal) evaluate(transcript);
      },
      onError: () => setStatus("idle"),
      onEnd: () => setStatus((s) => (s === "listening" ? "idle" : s)),
    });
    if (!handle) {
      setStatus("idle");
      return;
    }
    recRef.current = handle;
  }

  function evaluate(said: string) {
    recRef.current?.stop();
    recRef.current = null;
    if (isAcceptable(current.accept, said)) {
      setStatus("good");
      speak("Great!", { voice: "b", onDone: () => setTimeout(advance, 300) });
    } else {
      setStatus("retry");
      // The behavior you asked for: politely ask them to try again.
      speak("Excuse me, what did you say?", { voice: "b" });
    }
  }

  function submitTyped() {
    if (!typed.trim()) return;
    setHeard(typed);
    evaluate(typed);
  }

  function advance() {
    if (step + 1 >= convo.steps.length) {
      setFinished(true);
      speak("Well done! You finished the conversation.", { voice: "b" });
    } else {
      setStep((s) => s + 1);
    }
  }

  function nextConversation() {
    stopSpeaking();
    if (convoIdx + 1 >= session.length) {
      onBack();
    } else {
      setConvoIdx((c) => c + 1);
      setStep(0);
      setFinished(false);
    }
  }

  function restart() {
    stopSpeaking();
    setStep(0);
    setFinished(false);
    setStatus("idle");
  }

  if (finished) {
    return (
      <Screen>
        <ActivityHeader title="Talk Back" onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>🎉</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>You finished “{convo.title}”!</H2>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            You had a whole conversation in English. Wonderful!
          </Body>
          {convoIdx + 1 < session.length ? (
            <Button title="Next conversation" onPress={nextConversation} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          ) : (
            <Button title="Back to menu" onPress={onBack} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          )}
          <Button title="Repeat this one" variant="neutral" onPress={restart} style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <ActivityHeader title={`Talk Back — ${convo.title}`} onBack={onBack} step={step + 1} total={convo.steps.length} />
      <ScrollView contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <Card style={{ marginTop: md.spacing.lg }}>
          <Text style={styles.speaker}>The other person says:</Text>
          <Text style={styles.prompt}>{current.prompt}</Text>
          <Button title="Hear it again" icon="🔊" variant="neutral" onPress={() => speak(current.prompt, { voice: "b" })} style={{ marginTop: md.spacing.lg }} />
        </Card>

        <Card style={{ marginTop: md.spacing.lg, backgroundColor: md.colors.background }}>
          <Text style={styles.hintLabel}>You could say:</Text>
          <Text style={styles.hint}>“{current.expect}”</Text>
        </Card>

        {supported ? (
          <Button
            title={status === "listening" ? "Listening… speak now" : "Tap and answer"}
            icon={status === "listening" ? "🔴" : "🎤"}
            variant={status === "listening" ? "accent" : "primary"}
            onPress={status === "listening" ? () => recRef.current?.stop() : listen}
            style={{ marginTop: md.spacing.xl }}
          />
        ) : (
          <View style={{ marginTop: md.spacing.xl }}>
            <Body style={{ color: md.colors.onSurfaceVariant, marginBottom: md.spacing.xs }}>
              Speaking check works in a computer browser. On this device, type your reply to practice:
            </Body>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              placeholder="Type your answer…"
              placeholderTextColor={md.colors.onSurfaceVariant}
              style={styles.input}
              onSubmitEditing={submitTyped}
            />
            <Button title="Check my answer" onPress={submitTyped} style={{ marginTop: md.spacing.sm }} />
          </View>
        )}

        {heard !== "" && (
          <Body style={{ marginTop: md.spacing.lg, fontStyle: "italic", color: md.colors.onBackground }}>You said: “{heard}”</Body>
        )}

        {status === "good" && (
          <View style={{ marginTop: md.spacing.lg }}>
            <Pill tone="good" text="✓ Perfect — moving on!" />
          </View>
        )}
        {status === "retry" && (
          <Card style={{ marginTop: md.spacing.lg, backgroundColor: md.colors.errorContainer, borderColor: md.colors.error }}>
            <Text style={{ fontSize: md.typescale.bodyLarge.fontSize, fontWeight: "700", color: md.colors.error }}>
              “Excuse me, what did you say?”
            </Text>
            <Body style={{ color: md.colors.onBackground, marginTop: md.spacing.xs }}>
              Try again. Listen to the example above, then answer.
            </Body>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  speaker: { fontSize: md.typescale.labelLarge.fontSize, fontWeight: "800", color: md.colors.primary },
  prompt: { fontSize: md.typescale.titleLarge.fontSize, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.xs, lineHeight: md.typescale.titleLarge.fontSize * 1.3 },
  hintLabel: { fontSize: md.typescale.labelLarge.fontSize, fontWeight: "700", color: md.colors.onSurfaceVariant },
  hint: { fontSize: md.typescale.bodyLarge.fontSize, color: md.colors.onBackground, fontStyle: "italic", marginTop: 4 },
  input: {
    borderWidth: 2,
    borderColor: md.colors.outlineVariant,
    borderRadius: md.shape.medium,
    padding: md.spacing.lg,
    fontSize: md.typescale.bodyLarge.fontSize,
    color: md.colors.onBackground,
    backgroundColor: md.colors.surface,
  },
});
