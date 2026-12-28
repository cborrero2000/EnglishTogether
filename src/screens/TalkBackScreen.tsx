import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import {
  speak, stopSpeaking, isRecognitionAvailable, isAcceptableReply,
} from "../speech/speech";
import { useRecognizer } from "../speech/useRecognizer";
import { md, themedStyles } from "../theme";
import { noteAnswer, pickSession } from "../progress/practice";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";

const SESSION_SIZE = 3;
const RETRY_LINE = "Excuse me, what did you say?";

export function TalkBackScreen({ onBack, mistakesOnly = false }: { onBack: () => void; mistakesOnly?: boolean }) {
  const { t } = useLanguage();
  const [session] = useState(() => pickSession("talkback", SESSION_SIZE, mistakesOnly));
  const [convoIdx, setConvoIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<"good" | "retry" | null>(null);
  const [showExample, setShowExample] = useState(false);
  const answers = useRef({ right: 0, wrong: 0 }); // in this conversation, to know if it needs more practice
  const [typed, setTyped] = useState("");
  const [finished, setFinished] = useState(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mic = useRecognizer(evaluate);

  const convo = session[convoIdx];
  const current = convo.steps[step];

  // Speak each prompt as we arrive at it.
  useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => speak(current.prompt, { voice: "b" }), 350);
    return () => {
      clearTimeout(timer);
      clearTimeout(advanceTimer.current);
      stopSpeaking();
    };
  }, [current, finished]);

  function evaluate(said: string) {
    recordActivity();
    if (isAcceptableReply(current.accept, current.expect, said)) {
      answers.current.right++;
      setResult("good");
      speak("Great!", { voice: "b", onDone: () => { advanceTimer.current = setTimeout(advance, 300); } });
    } else {
      answers.current.wrong++;
      setResult("retry");
      setShowExample(true);
      speak(RETRY_LINE, { voice: "b" });
    }
  }

  function goTo(nextStep: number) {
    mic.reset();
    setResult(null);
    setTyped("");
    setShowExample(false);
    if (nextStep === 0) answers.current = { right: 0, wrong: 0 };
    setFinished(false);
    setStep(nextStep);
  }

  function advance() {
    if (step + 1 < convo.steps.length) return goTo(step + 1);
    stopSpeaking();
    mic.reset();
    const { right, wrong } = answers.current;
    if (wrong > 0) noteAnswer("talkback", convo, false);
    else if (right === convo.steps.length) noteAnswer("talkback", convo, true);
    setFinished(true);
  }

  useEffect(() => {
    if (!finished) return;
    speak("Well done! You finished the conversation.", { voice: "b" });
    return () => stopSpeaking();
  }, [finished]);

  if (finished) {
    const more = convoIdx + 1 < session.length;
    return (
      <Screen>
        <ActivityHeader title={t("tileTalkbackTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>🎉</Text>
          <H2 style={{ marginTop: md.spacing.sm, textAlign: "center" }}>{t("talkFinished", { title: convo.title })}</H2>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {t("talkFinishedBody")}
          </Body>
          {more && (
            <Button
              title={t("nextConversation")}
              onPress={() => {
                setConvoIdx(convoIdx + 1);
                goTo(0);
              }}
              style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }}
            />
          )}
          <Button
            title={t("repeatThis")}
            variant="neutral"
            onPress={() => goTo(0)}
            style={{ marginTop: more ? md.spacing.sm : md.spacing.xl, alignSelf: "stretch" }}
          />
          <Button
            title={t("backToMenu")}
            variant={more ? "neutral" : "primary"}
            onPress={onBack}
            style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }}
          />
        </Card>
      </Screen>
    );
  }

  const good = result === "good"; // about to move on by itself

  function submitTyped() {
    if (typed.trim() && !good) evaluate(typed);
  }

  return (
    <Screen>
      <ActivityHeader title={convo.title} onBack={onBack} step={step + 1} total={convo.steps.length} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <Card style={{ marginTop: md.spacing.lg }}>
          <Text style={styles.speaker}>{t("otherSays")}</Text>
          <Text style={styles.prompt}>{current.prompt}</Text>
          <Button
            title={t("hearAgain")}
            icon="🔊"
            variant="neutral"
            disabled={good || mic.listening}
            onPress={() => speak(current.prompt, { voice: "b" })}
            style={{ marginTop: md.spacing.lg }}
          />
        </Card>

        <Card style={{ marginTop: md.spacing.lg, backgroundColor: md.colors.background }}>
          {showExample ? (
            <>
              <Text style={styles.hintLabel}>{t("youCouldSay")}</Text>
              <Text style={styles.hint}>“{current.expect}”</Text>
            </>
          ) : (
            <>
              <Body>{t("talkThink")}</Body>
              <Button
                title={t("showExample")}
                variant="ghost"
                onPress={() => setShowExample(true)}
                style={{ marginTop: md.spacing.md }}
              />
            </>
          )}
        </Card>

        {isRecognitionAvailable() ? (
          <Button
            title={t(mic.listening ? "listeningStop" : "tapAndAnswer")}
            icon={mic.listening ? "🔴" : "🎤"}
            variant={mic.listening ? "accent" : "primary"}
            disabled={good}
            onPress={() => {
              if (mic.listening) return mic.stop();
              setResult(null);
              mic.start();
            }}
            style={{ marginTop: md.spacing.xl }}
          />
        ) : (
          <View style={{ marginTop: md.spacing.xl }}>
            <Body style={{ color: md.colors.onSurfaceVariant, marginBottom: md.spacing.xs }}>{t("typeInstead")}</Body>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              placeholder={t("typeAnswer")}
              accessibilityLabel={t("typeAnswer")}
              placeholderTextColor={md.colors.onSurfaceVariant}
              style={styles.input}
              onSubmitEditing={submitTyped}
            />
            <Button title={t("checkAnswer")} disabled={good} onPress={submitTyped} style={{ marginTop: md.spacing.sm }} />
          </View>
        )}

        {mic.error && <Body style={{ color: md.colors.error, marginTop: md.spacing.sm }}>{t(mic.error)}</Body>}
        {mic.heard !== "" && (
          <Body style={{ marginTop: md.spacing.lg, fontStyle: "italic" }}>
            {t("youSaid")} “{mic.heard}”
          </Body>
        )}

        {good && (
          <View style={{ marginTop: md.spacing.lg }}>
            <Pill tone="good" text={t("movingOn")} />
          </View>
        )}
        {result === "retry" && (
          <Card style={{ marginTop: md.spacing.lg, backgroundColor: md.colors.errorContainer, borderColor: md.colors.error }}>
            <Text style={styles.retry}>“{RETRY_LINE}”</Text>
            <Body style={{ color: md.colors.onErrorContainer, marginTop: md.spacing.xs }}>{t("talkRetry")}</Body>
          </Card>
        )}

        {!good && (
          <Button title={t("skip")} variant="neutral" onPress={advance} style={{ marginTop: md.spacing.lg }} />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  speaker: { ...md.typescale.labelLarge, fontWeight: "800", color: md.colors.primary },
  prompt: { ...md.typescale.titleLarge, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.xs },
  hintLabel: { ...md.typescale.labelLarge, fontWeight: "700", color: md.colors.onSurfaceVariant },
  hint: { ...md.typescale.bodyLarge, color: md.colors.onBackground, fontStyle: "italic", marginTop: md.spacing.xs },
  retry: { ...md.typescale.bodyLarge, fontWeight: "700", color: md.colors.onErrorContainer },
  input: {
    borderWidth: 2,
    borderColor: md.colors.outlineVariant,
    borderRadius: md.shape.medium,
    padding: md.spacing.lg,
    fontSize: md.typescale.bodyLarge.fontSize,
    color: md.colors.onBackground,
    backgroundColor: md.colors.surface,
  },
}));
