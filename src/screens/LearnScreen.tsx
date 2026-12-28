import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { ChoiceList } from "../components/ChoiceList";
import { SpeakCheck } from "../components/SpeakCheck";
import { WordArrange } from "../components/WordArrange";
import { speak, stopSpeaking } from "../speech/speech";
import { phraseMeaning } from "../data/meanings";
import { phrases, Phrase } from "../data/phrases";
import { markLearned, newIds, dueIds } from "../progress/store";
import { getLevelFilter } from "../progress/preferences";
import { filterByLevel } from "../data/level";
import { md, themedStyles } from "../theme";
import { shuffle, shuffleChoices } from "../util";
import { useLanguage } from "../i18n/useLanguage";
import { StringKey } from "../i18n/strings";

/**
 * Full multi-sensory lesson.  Each phrase goes through 4 steps in priority order:
 *   1 LISTEN  – hear it, pick which sentence was said (3 choices)
 *   2 SPEAK   – read it out loud; mic checks pronunciation
 *   3 READ    – read the sentence, pick its meaning (3 choices)
 *   4 WRITE   – tap word tiles to build the sentence
 * After step 4 the phrase is saved to spaced-repetition memory.
 */

const STEPS = ["listen", "speak", "read", "write"] as const;
type Step = (typeof STEPS)[number];

const BATCH = 3; // phrases per lesson session

/** New phrases first (at the chosen level), then ones due for review, then any others. */
function pickBatch(): Phrase[] {
  const ids = phrases.map((p) => p.id);
  const fresh = new Set(newIds(ids));
  const due = new Set(dueIds(ids));
  const unseen = filterByLevel(phrases.filter((p) => fresh.has(p.id)), (p) => [p.english], getLevelFilter(), BATCH);
  const rest = phrases.filter((p) => !fresh.has(p.id));
  return [
    ...shuffle(unseen),
    ...shuffle(rest.filter((p) => due.has(p.id))),
    ...shuffle(rest.filter((p) => !due.has(p.id))),
  ].slice(0, BATCH);
}

export function LearnScreen({ onBack }: { onBack: () => void }) {
  const { t, topic } = useLanguage();
  const [batch, setBatch] = useState(pickBatch);
  const [pi, setPi] = useState(0); // phrase index
  const [step, setStep] = useState<Step>("listen");
  const [sessionDone, setSessionDone] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const phrase = batch[pi];
  const totalSteps = batch.length * 4;
  const currentStepNum = pi * 4 + STEPS.indexOf(step) + 1;

  async function advance(correct = true) {
    if (step === "write") {
      await markLearned(phrase.id, correct);
      if (pi + 1 >= batch.length) {
        setSessionDone(true);
      } else {
        setPi(pi + 1);
        setStep("listen");
      }
    } else {
      setStep(STEPS[STEPS.indexOf(step) + 1]);
    }
  }

  function restart() {
    stopSpeaking();
    setBatch(pickBatch());
    setPi(0);
    setStep("listen");
    setSessionDone(false);
  }

  if (sessionDone) {
    return (
      <Screen>
        <ActivityHeader title={t("tileLearnTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>🌟</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>{t("lessonComplete")}</H2>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {t("lessonCompleteBody", { n: batch.length })}
          </Body>
          <Button title={t("learnMore")} onPress={restart} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          <Button title={t("backToMenu")} variant="neutral" onPress={onBack} style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <ActivityHeader title={t("tileLearnTitle")} onBack={onBack} step={currentStepNum} total={totalSteps} />
      <ScrollView key={currentStepNum} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <View style={styles.topicRow}>
          <Pill text={topic(phrase.topic)} />
          <Pill text={`${STEP_LABELS[step].icon} ${t(STEP_LABELS[step].key)}`} />
        </View>

        {step === "listen" && <ListenStep phrase={phrase} onNext={() => advance()} />}
        {step === "speak"  && <SpeakStep  phrase={phrase} onNext={() => advance()} />}
        {step === "read"   && <ReadStep   phrase={phrase} onNext={() => advance()} />}
        {step === "write"  && <WriteStep  phrase={phrase} onNext={(ok) => advance(ok)} />}
      </ScrollView>
    </Screen>
  );
}

/* ── STEP 1: LISTEN ─────────────────────────────────────── */
function ListenStep({ phrase, onNext }: { phrase: Phrase; onNext: () => void }) {
  const { t } = useLanguage();
  const [picked, setPicked] = useState<number | null>(null);
  const [choices] = useState(() => withDistractors(phrase, (p) => p.english));

  useEffect(() => {
    const timer = setTimeout(() => speak(phrase.english), 350);
    return () => { clearTimeout(timer); stopSpeaking(); };
  }, [phrase.id]);

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <H2>👂 {t("stepListen")}</H2>
      <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>
        {t("whichHeard")}
      </Body>
      <Button title={t("playAgain")} icon="🔊" variant="neutral" onPress={() => speak(phrase.english)} style={{ marginTop: md.spacing.lg }} />
      <Button title={t("slower")} icon="🐢" variant="neutral" onPress={() => speak(phrase.english, { rate: 0.6 })} style={{ marginTop: md.spacing.sm }} />
      <View style={{ marginTop: md.spacing.lg }}>
        <ChoiceList {...choices} picked={picked} onPick={setPicked} />
      </View>
      {picked != null && (
        <Button title={t("next")} onPress={onNext} style={{ marginTop: md.spacing.lg }} />
      )}
    </Card>
  );
}

/* ── STEP 2: SPEAK ──────────────────────────────────────── */
function SpeakStep({ phrase, onNext }: { phrase: Phrase; onNext: () => void }) {
  const { t } = useLanguage();
  const [passed, setPassed] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <H2>🎤 {t("stepSpeak")}</H2>
      <Text style={styles.target}>{phrase.english}</Text>
      <Button title={t("hearIt")} icon="🔊" variant="neutral" onPress={() => speak(phrase.english)} style={{ marginTop: md.spacing.lg }} />
      <SpeakCheck target={phrase.english} onResult={(ok) => ok && setPassed(true)} />
      <Button
        title={t(passed ? "next" : "skip")}
        variant={passed ? "primary" : "neutral"}
        onPress={onNext}
        style={{ marginTop: md.spacing.lg }}
      />
    </Card>
  );
}

/* ── STEP 3: READ ───────────────────────────────────────── */
function ReadStep({ phrase, onNext }: { phrase: Phrase; onNext: () => void }) {
  const { t, lang } = useLanguage();
  const [picked, setPicked] = useState<number | null>(null);
  const [choices] = useState(() => withDistractors(phrase, (p) => phraseMeaning(p, lang)));

  useEffect(() => {
    const timer = setTimeout(() => speak(phrase.english), 200);
    return () => { clearTimeout(timer); stopSpeaking(); };
  }, [phrase.id]);

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <H2>📖 {t("stepRead")}</H2>
      <Text style={styles.target}>{phrase.english}</Text>
      <Button title={t("hearIt")} icon="🔊" variant="neutral" onPress={() => speak(phrase.english)} style={{ marginTop: md.spacing.sm }} />
      <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.lg }}>{t("whatMeans")}</Body>
      <View style={{ marginTop: md.spacing.sm }}>
        <ChoiceList {...choices} picked={picked} onPick={setPicked} />
      </View>
      {picked != null && (
        <Button title={t("next")} onPress={onNext} style={{ marginTop: md.spacing.lg }} />
      )}
    </Card>
  );
}

/* ── STEP 4: WRITE (select tiles) ───────────────────────── */
function WriteStep({ phrase, onNext }: { phrase: Phrase; onNext: (correct: boolean) => void }) {
  const { t, lang } = useLanguage();
  const [result, setResult] = useState<boolean | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => speak(phrase.english), 200);
    return () => { clearTimeout(timer); stopSpeaking(); };
  }, [phrase.id]);

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <H2>✏️ {t("stepBuild")}</H2>
      <Body style={{ color: md.colors.onSurfaceVariant }}>{t("meaningLabel")} {phraseMeaning(phrase, lang)}</Body>
      <Button title={t("hearIt")} icon="🔊" variant="neutral" onPress={() => speak(phrase.english)} style={{ marginTop: md.spacing.sm, marginBottom: md.spacing.lg }} />
      <WordArrange
        sentence={phrase.english}
        onResult={(ok) => setResult(ok)}
        onNext={() => onNext(result ?? false)}
      />
    </Card>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */

/** The phrase's own text plus two others, shuffled. */
function withDistractors(phrase: Phrase, text: (p: Phrase) => string) {
  const others = shuffle(phrases.filter((p) => p.id !== phrase.id)).slice(0, 2);
  return shuffleChoices([phrase, ...others].map(text), 0);
}

const STEP_LABELS: Record<Step, { icon: string; key: StringKey }> = {
  listen: { icon: "👂", key: "stepListen" },
  speak: { icon: "🎤", key: "stepSpeak" },
  read: { icon: "📖", key: "stepRead" },
  write: { icon: "✏️", key: "stepBuild" },
};

const styles = themedStyles(() => StyleSheet.create({
  topicRow: { flexDirection: "row", gap: md.spacing.sm, marginTop: md.spacing.lg, flexWrap: "wrap", paddingRight: md.spacing.lg },
  target: { fontSize: md.typescale.titleLarge.fontSize, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.sm, lineHeight: md.typescale.titleLarge.fontSize * 1.35 },
}));
