import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Screen, Card, Body, Button, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { ChoiceList } from "../components/ChoiceList";
import { DoneCard } from "../components/DoneCard";
import { speak, stopSpeaking } from "../speech/speech";
import { listening } from "../data/content";
import { md, themedStyles } from "../theme";
import { shuffle, shuffleChoices } from "../util";
import { filterByLevel } from "../data/level";
import { getLevelFilter } from "../progress/preferences";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";

const SESSION_SIZE = 8;

function newSession() {
  return shuffle(filterByLevel(listening, (item) => [item.say], getLevelFilter())).slice(0, SESSION_SIZE);
}

export function ListeningScreen({ onBack }: { onBack: () => void }) {
  const { t } = useLanguage();
  const [session, setSession] = useState(newSession);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const item = session[i];
  const choices = useMemo(() => shuffleChoices(item.options, item.options.indexOf(item.say)), [item]);

  useEffect(() => {
    const timer = setTimeout(() => speak(item.say), 350);
    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, [item]);

  function choose(index: number) {
    setPicked(index);
    if (index === choices.answer) setScore((s) => s + 1);
    recordActivity();
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }

  function next() {
    stopSpeaking();
    if (i + 1 >= session.length) setDone(true);
    else {
      setI(i + 1);
      setPicked(null);
    }
  }

  function restart() {
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <Screen>
        <ActivityHeader title={t("tileListeningTitle")} onBack={onBack} />
        <DoneCard
          score={score}
          total={session.length}
          onNew={() => {
            setSession(newSession());
            restart();
          }}
          onRestart={restart}
          onBack={onBack}
        />
      </Screen>
    );
  }

  const right = picked === choices.answer;

  return (
    <Screen>
      <ActivityHeader title={t("tileListeningTitle")} onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <Card style={{ marginTop: md.spacing.lg, alignItems: "center", padding: md.spacing.md }}>
          <Body style={{ color: md.colors.primary, fontWeight: "700", textAlign: "center" }}>{t("listenPrompt")}</Body>
          <Button
            title={t("playAgain")}
            icon="🔊"
            onPress={() => speak(item.say)}
            style={{ marginTop: md.spacing.lg, ...styles.bigButton }}
            iconStyle={styles.bigIcon}
            textStyle={styles.bigText}
          />
          <Button
            title={t("slower")}
            icon="🐢"
            variant="neutral"
            onPress={() => speak(item.say, { rate: 0.6 })}
            style={{ marginTop: md.spacing.sm, ...styles.bigButton }}
            iconStyle={styles.bigIcon}
            textStyle={styles.bigText}
          />
        </Card>

        <H2 style={{ marginTop: md.spacing.sm, marginBottom: md.spacing.xs }}>{t("whichHeardShort")}</H2>
        <ChoiceList
          options={choices.options}
          answer={choices.answer}
          picked={picked}
          onPick={choose}
          labelStyle={{ fontSize: md.typescale.titleLarge.fontSize, lineHeight: md.typescale.titleLarge.lineHeight }}
        />
      </ScrollView>

      {picked != null && (
        <View style={styles.footer}>
          <Body style={{ color: right ? md.colors.success : md.colors.error, fontWeight: "700" }}>
            {t(right ? "correct" : "notQuite")}
          </Body>
          <Button
            title={t(i + 1 >= session.length ? "seeResults" : "next")}
            onPress={next}
            style={{ marginTop: md.spacing.lg }}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  bigButton: { alignSelf: "stretch", minHeight: 76 },
  bigIcon: { fontSize: md.typescale.displaySmall.fontSize, marginRight: md.spacing.md },
  bigText: { fontSize: md.typescale.titleLarge.fontSize, lineHeight: md.typescale.titleLarge.lineHeight },
  footer: {
    borderTopWidth: 1,
    borderTopColor: md.colors.outlineVariant,
    paddingTop: md.spacing.md,
    paddingBottom: md.spacing.lg,
    backgroundColor: md.colors.background,
  },
}));
