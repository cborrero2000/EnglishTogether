import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Screen, Card, Body, Button } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { DoneCard } from "../components/DoneCard";
import { SpeakCheck } from "../components/SpeakCheck";
import { speak, stopSpeaking } from "../speech/speech";
import { md, themedStyles } from "../theme";
import { mistakeCount, noteAnswer, pickSession } from "../progress/practice";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";

const SESSION_SIZE = 10;

export function SpeakingScreen({ onBack, mistakesOnly = false }: { onBack: () => void; mistakesOnly?: boolean }) {
  const { t } = useLanguage();
  const [session, setSession] = useState(() => pickSession("speaking", SESSION_SIZE, mistakesOnly));
  const [i, setI] = useState(0);
  const [passed, setPassed] = useState<Set<number>>(new Set()); // sentences said well, each counted once
  const [done, setDone] = useState(false);

  const item = session[i];
  const last = i + 1 >= session.length;

  useEffect(() => () => stopSpeaking(), []);

  function next() {
    stopSpeaking();
    if (last) setDone(true);
    else setI(i + 1);
  }

  function restart() {
    setI(0);
    setPassed(new Set());
    setDone(false);
  }

  if (done) {
    return (
      <Screen>
        <ActivityHeader title={t("tileSpeakingTitle")} onBack={onBack} />
        <DoneCard
          score={passed.size}
          total={session.length}
          mistakesLeft={mistakesOnly ? mistakeCount("speaking") : undefined}
          onNew={() => {
            setSession(pickSession("speaking", SESSION_SIZE, mistakesOnly));
            restart();
          }}
          onRestart={restart}
          onBack={onBack}
        />
      </Screen>
    );
  }

  const ok = passed.has(i);

  return (
    <Screen>
      <ActivityHeader title={t("tileSpeakingTitle")} onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <Card style={{ marginTop: md.spacing.lg }}>
          <Body style={{ color: md.colors.onSurfaceVariant }}>{t("readOutLoud")}</Body>
          <Text style={styles.target}>{item.text}</Text>
          <Button
            title={t("hearIt")}
            icon="🔊"
            variant="neutral"
            onPress={() => speak(item.text)}
            style={{ marginTop: md.spacing.lg }}
          />
        </Card>

        <SpeakCheck
          key={item.text}
          target={item.text}
          onResult={(good) => {
            recordActivity();
            noteAnswer("speaking", item, good);
            if (good) setPassed((p) => new Set(p).add(i));
          }}
        />

        <Button
          title={t(last ? "finish" : ok ? "next" : "skip")}
          variant={ok ? "primary" : "neutral"}
          onPress={next}
          style={{ marginTop: md.spacing.xl }}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  target: { ...md.typescale.titleLarge, fontWeight: "800", color: md.colors.onBackground, marginTop: md.spacing.sm },
}));
