import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { ChoiceList } from "../components/ChoiceList";
import { DoneCard } from "../components/DoneCard";
import { speakSequence, stopSpeaking } from "../speech/speech";
import { md, themedStyles } from "../theme";
import { shuffleChoices } from "../util";
import { mistakeCount, noteAnswer, pickSession } from "../progress/practice";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";

const SESSION_SIZE = 4;

export function DialogScreen({ onBack, mistakesOnly = false }: { onBack: () => void; mistakesOnly?: boolean }) {
  const { t } = useLanguage();
  const [session, setSession] = useState(() => pickSession("dialog", SESSION_SIZE, mistakesOnly));
  const [i, setI] = useState(0);
  const [activeLine, setActiveLine] = useState(-1); // -1 = not playing
  const [picked, setPicked] = useState<number | null>(null);
  const [showText, setShowText] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const repeating = useRef(false); // the answers were just shown, so a right one proves nothing
  const cancelPlay = useRef<() => void>(stopSpeaking);

  const item = session[i];
  const choices = useMemo(() => shuffleChoices(item.options, item.answer), [item]);
  const playing = activeLine >= 0;

  useEffect(() => {
    const timer = setTimeout(play, 400);
    return () => {
      clearTimeout(timer);
      cancelPlay.current();
    };
  }, [item]);

  function play() {
    cancelPlay.current();
    // Give the two speakers different voices so it sounds like two people.
    const speakers = [...new Set(item.lines.map((l) => l.speaker))];
    cancelPlay.current = speakSequence(
      item.lines.map((l) => ({ text: l.text, voice: speakers.indexOf(l.speaker) % 2 === 0 ? "a" : "b" })),
      { gapMs: 450, onLine: setActiveLine, onDone: () => setActiveLine(-1) }
    );
  }

  function choose(index: number) {
    setPicked(index);
    const right = index === choices.answer;
    if (right) setScore((s) => s + 1);
    if (!right || !repeating.current) noteAnswer("dialog", item, right);
    recordActivity();
  }

  function next() {
    cancelPlay.current();
    setActiveLine(-1);
    if (i + 1 >= session.length) setDone(true);
    else {
      setI(i + 1);
      setPicked(null);
      setShowText(false);
    }
  }

  function restart() {
    setI(0);
    setPicked(null);
    setShowText(false);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <Screen>
        <ActivityHeader title={t("tileDialogTitle")} onBack={onBack} />
        <DoneCard
          score={score}
          total={session.length}
          mistakesLeft={mistakesOnly ? mistakeCount("dialog") : undefined}
          onNew={() => {
            repeating.current = false;
            setSession(pickSession("dialog", SESSION_SIZE, mistakesOnly));
            restart();
          }}
          onRestart={() => {
            repeating.current = true;
            restart();
          }}
          onBack={onBack}
        />
      </Screen>
    );
  }

  const right = picked === choices.answer;
  const textVisible = showText || picked != null;

  return (
    <Screen>
      <ActivityHeader title={t("tileDialogTitle")} onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView key={i} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <H2 style={{ marginTop: md.spacing.lg }}>{item.title}</H2>

        <Card style={{ marginTop: md.spacing.sm }}>
          {!textVisible && (
            <Body style={{ color: md.colors.onSurfaceVariant, marginBottom: md.spacing.md }}>{t("dialogListenFirst")}</Body>
          )}
          {item.lines.map((line, index) => (
            <View key={index} style={[styles.bubble, activeLine === index && styles.bubbleActive]}>
              <Text style={[styles.speaker, activeLine === index && { color: md.colors.onSuccessContainer }]}>{line.speaker}</Text>
              {textVisible && <Text style={styles.line}>{line.text}</Text>}
            </View>
          ))}
          <Button
            title={t(playing ? "playing" : "playConversation")}
            icon="🔊"
            variant="neutral"
            disabled={playing}
            onPress={play}
            style={{ marginTop: md.spacing.lg }}
          />
          {!textVisible && (
            <Button
              title={t("dialogShowText")}
              variant="ghost"
              onPress={() => setShowText(true)}
              style={{ marginTop: md.spacing.sm }}
            />
          )}
        </Card>

        <H2 style={{ marginTop: md.spacing.xl, marginBottom: md.spacing.xs }}>{item.question}</H2>
        <ChoiceList options={choices.options} answer={choices.answer} picked={picked} onPick={choose} />

        {picked != null && (
          <View style={{ marginTop: md.spacing.lg }}>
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
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  bubble: {
    backgroundColor: md.colors.background,
    borderRadius: md.shape.medium,
    padding: md.spacing.lg,
    marginBottom: md.spacing.sm,
    borderWidth: 2,
    borderColor: "transparent",
  },
  bubbleActive: { borderColor: md.colors.primary, backgroundColor: md.colors.successContainer },
  speaker: { ...md.typescale.labelLarge, fontWeight: "800", color: md.colors.primary },
  line: { ...md.typescale.bodyLarge, color: md.colors.onBackground },
}));
