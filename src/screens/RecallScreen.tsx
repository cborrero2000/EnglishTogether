import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, Pill, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { SpeakCheck } from "../components/SpeakCheck";
import { WordArrange } from "../components/WordArrange";
import { speak, stopSpeaking, isRecognitionAvailable } from "../speech/speech";
import { phraseMeaning } from "../data/meanings";
import { phrases, Phrase, phraseById } from "../data/phrases";
import { dueIds, newIds, recordResult, learnedCount } from "../progress/store";
import { getLevelFilter } from "../progress/preferences";
import { filterByLevel } from "../data/level";
import { md, themedStyles } from "../theme";
import { shuffle } from "../util";
import { useLanguage } from "../i18n/useLanguage";

/**
 * RECALL — active retrieval with spaced repetition.
 * Shows the *meaning*, learner must reconstruct the English (tiles + optional speak).
 * Correct → phrase promoted up one Leitner box (longer until next review).
 * Wrong   → phrase drops back (reviewed sooner again).
 */

const SESSION_SIZE = 5;

/** Phrases that are due come first; new ones fill the remaining places. */
function newQueue(): Phrase[] {
  const ids = phrases.map((p) => p.id);
  const fresh = new Set(newIds(ids));
  const unseen = filterByLevel(phrases.filter((p) => fresh.has(p.id)), (p) => [p.english], getLevelFilter(), SESSION_SIZE);
  const queue = [...dueIds(ids).map((id) => phraseById(id)!), ...shuffle(unseen)];
  return shuffle(queue.slice(0, SESSION_SIZE));
}

export function RecallScreen({ onBack }: { onBack: () => void }) {
  const { t } = useLanguage();
  const [queue, setQueue] = useState(newQueue);
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  if (queue.length === 0) {
    return (
      <Screen>
        <ActivityHeader title={t("tileRecallTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>✅</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>{t("allCaughtUp")}</H2>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {t("allCaughtUpBody", { n: learnedCount() })}
          </Body>
          <Button title={t("backToMenu")} onPress={onBack} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
        </Card>
      </Screen>
    );
  }

  if (sessionDone) {
    const pct = Math.round((correct / queue.length) * 100);
    const great = pct >= 80;
    return (
      <Screen>
        <ActivityHeader title={t("tileRecallTitle")} onBack={onBack} />
        <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
          <Text style={{ fontSize: 56 }}>{great ? "🧠" : "💪"}</Text>
          <H2 style={{ marginTop: md.spacing.sm }}>{t(great ? "recallGreat" : "recallKeepGoing")}</H2>
          <Text style={styles.score}>{correct}/{queue.length}</Text>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("percentCorrect", { pct })}</Body>
          <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
            {t("scheduleNote")}
          </Body>
          <Button
            title={t("recallAgain")}
            icon="🔁"
            onPress={() => {
              setQueue(newQueue());
              setQi(0);
              setCorrect(0);
              setSessionDone(false);
            }}
            style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }}
          />
          <Button title={t("backToMenu")} variant="neutral" onPress={onBack} style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }} />
        </Card>
      </Screen>
    );
  }

  const phrase = queue[qi];

  function handleResult(ok: boolean) {
    recordResult(phrase.id, ok);
    if (ok) setCorrect((c) => c + 1);
    if (qi + 1 >= queue.length) setSessionDone(true);
    else setQi(qi + 1);
  }

  return (
    <Screen>
      <ActivityHeader title={t("tileRecallTitle")} onBack={onBack} step={qi + 1} total={queue.length} />
      <ScrollView key={phrase.id} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        {/* The key above also gives each phrase a fresh card, with no tiles left over from the last one. */}
        <RecallCard phrase={phrase} onResult={handleResult} />
      </ScrollView>
    </Screen>
  );
}

function RecallCard({ phrase, onResult }: { phrase: Phrase; onResult: (ok: boolean) => void }) {
  const { t, topic, lang } = useLanguage();
  const [tileResult, setTileResult] = useState<boolean | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  return (
    <Card style={{ marginTop: md.spacing.lg }}>
      <Pill text={topic(phrase.topic)} />
      <H2 style={{ marginTop: md.spacing.sm }}>{t("recallQuestion")}</H2>
      <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, fontSize: md.typescale.bodyLarge.fontSize + 2 }}>
        {phraseMeaning(phrase, lang)}
      </Body>

      <Button
        title={t("recallHint")}
        icon="🔊"
        variant="neutral"
        onPress={() => speak(phrase.english)}
        style={{ marginTop: md.spacing.lg }}
      />

      <View style={{ marginTop: md.spacing.lg }}>
        <WordArrange sentence={phrase.english} onResult={setTileResult} onNext={() => onResult(tileResult ?? false)} />
      </View>

      {tileResult !== null && isRecognitionAvailable() && (
        <View style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("recallSayToo")}</Body>
          <SpeakCheck target={phrase.english} />
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  score: { fontSize: md.typescale.headlineLarge.fontSize + 10, fontWeight: "900", color: md.colors.primary, marginTop: md.spacing.lg },
}));
