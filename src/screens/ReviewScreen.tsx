import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ChoiceList } from "../components/ChoiceList";
import { ActivityHeader } from "../components/ActivityHeader";
import { speak, stopSpeaking } from "../speech/speech";
import { phraseMeaning } from "../data/meanings";
import { phrases, Phrase, phraseById } from "../data/phrases";
import { ScreenName } from "../navigation";
import { dueIds, recordResult, learnedCount, dueCount } from "../progress/store";
import { md, themedStyles } from "../theme";
import { shuffle, shuffleChoices } from "../util";
import { useLanguage } from "../i18n/useLanguage";

/**
 * DAILY REVIEW — Exposure Maintenance.
 * Resurfaces phrases that are *due* for a light review so they don't fade.
 * Each card does:  LISTEN (auto-play) → see the phrase → quick meaning check
 * Low-pressure: correct = scheduled further out, wrong = comes back sooner.
 */

type CardState = "listening" | "reveal" | "question";

const SESSION_SIZE = 8;

/** The most overdue phrases, in random order. */
function newQueue(): Phrase[] {
  return shuffle(dueIds(phrases.map((p) => p.id)).slice(0, SESSION_SIZE).map((id) => phraseById(id)!));
}

export function ReviewScreen({ onBack, go }: { onBack: () => void; go: (s: ScreenName) => void }) {
  const { t } = useLanguage();
  const [queue, setQueue] = useState(newQueue);
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const totalLearned = learnedCount();
  const moreDue = dueCount(phrases.map((p) => p.id));

  if (queue.length === 0) {
    return (
      <Screen>
        <ActivityHeader title={t("tileReviewTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>{totalLearned === 0 ? "📖" : "✅"}</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>
            {t(totalLearned === 0 ? "startLearnFirst" : "allCaughtUp")}
          </H2>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {totalLearned === 0 ? t("startLearnFirstBody") : t("allCaughtUpBody", { n: totalLearned })}
          </Body>
          {totalLearned === 0 ? (
            <Button title={t("goToLearn")} onPress={() => go("learn")} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          ) : (
            <Button title={t("backToMenu")} onPress={onBack} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          )}
        </Card>
      </Screen>
    );
  }

  if (sessionDone) {
    const pct = Math.round((correct / queue.length) * 100);
    return (
      <Screen>
        <ActivityHeader title={t("tileReviewTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>☀️</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>{t("reviewDone")}</H2>
          <Text style={styles.score}>{correct}/{queue.length}</Text>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("percentRemembered", { pct })}</Body>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {t("scheduleNote")}
          </Body>
          {moreDue > 0 && (
            <Button
              title={t("reviewMore", { n: moreDue })}
              onPress={() => {
                setQueue(newQueue());
                setQi(0);
                setCorrect(0);
                setSessionDone(false);
              }}
              style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }}
            />
          )}
          <Button
            title={t("backToMenu")}
            variant={moreDue > 0 ? "neutral" : "primary"}
            onPress={onBack}
            style={{ marginTop: moreDue > 0 ? md.spacing.sm : md.spacing.xl, alignSelf: "stretch" }}
          />
        </Card>
      </Screen>
    );
  }

  const phrase = queue[qi];

  function handleResult(ok: boolean) {
    recordResult(phrase.id, ok);
    if (ok) setCorrect(c => c + 1);
    if (qi + 1 >= queue.length) setSessionDone(true);
    else setQi(qi + 1);
  }

  return (
    <Screen>
      <ActivityHeader title={t("tileReviewTitle")} onBack={onBack} step={qi + 1} total={queue.length} />
      <ScrollView key={phrase.id} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        {/* The key above also gives each phrase a fresh card, with its own answer choices. */}
        <ReviewCard phrase={phrase} onResult={handleResult} />
      </ScrollView>
    </Screen>
  );
}

function ReviewCard({ phrase, onResult }: { phrase: Phrase; onResult: (ok: boolean) => void }) {
  const { t, topic, lang } = useLanguage();
  const [cardState, setCardState] = useState<CardState>("listening");
  const [picked, setPicked] = useState<number | null>(null);

  // Meaning choices: 1 correct + 2 distractors
  const [choices] = useState(() => {
    const others = shuffle(phrases.filter((p) => p.id !== phrase.id)).slice(0, 2);
    return shuffleChoices([phrase, ...others].map((p) => phraseMeaning(p, lang)), 0);
  });

  // Auto-play as soon as the card mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      speak(phrase.english, { onDone: () => setCardState("reveal") });
    }, 300);
    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, []);

  const isCorrect = picked === choices.answer;

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <Pill text={topic(phrase.topic)} />

      {cardState === "listening" ? (
        <View style={styles.listeningBox}>
          <Text style={styles.wave}>🔊</Text>
          <Body style={{ color: md.colors.onSurfaceVariant, textAlign: "center", marginTop: md.spacing.sm }}>
            {t("listenCarefully")}
          </Body>
        </View>
      ) : (
        <>
          <Text style={styles.phrase}>{phrase.english}</Text>
          <Button title={t("playAgain")} icon="🔊" variant="neutral" onPress={() => speak(phrase.english)} style={{ marginTop: md.spacing.sm }} />
        </>
      )}

      {cardState === "reveal" && (
        <Button title={t("reviewRemember")} onPress={() => setCardState("question")} style={{ marginTop: md.spacing.lg }} />
      )}

      {cardState === "question" && (
        <View style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("whatMeans")}</Body>
          <ChoiceList {...choices} picked={picked} onPick={setPicked} />
        </View>
      )}

      {picked != null && (
        <View style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: isCorrect ? md.colors.success : md.colors.error, fontWeight: "800" }}>
            {t(isCorrect ? "reviewRight" : "reviewWrong")}
          </Body>
          <Button title={t("next")} onPress={() => onResult(isCorrect)} style={{ marginTop: md.spacing.sm }} />
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  listeningBox: { alignItems: "center", paddingVertical: md.spacing.xl },
  wave: { fontSize: 60 },
  phrase: { fontSize: md.typescale.titleLarge.fontSize, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.lg, lineHeight: md.typescale.titleLarge.fontSize * 1.35 },
  score: { fontSize: md.typescale.headlineLarge.fontSize + 10, fontWeight: "900", color: md.colors.primary, marginTop: md.spacing.lg },
}));
