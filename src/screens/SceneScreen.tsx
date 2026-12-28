import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Body, Button, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { ChoiceList } from "../components/ChoiceList";
import { DoneCard } from "../components/DoneCard";
import { speakSequence, stopSpeaking } from "../speech/speech";
import { scenes } from "../data/content";
import { shuffle, shuffleChoices } from "../util";
import { md, themedStyles } from "../theme";
import { filterByLevel } from "../data/level";
import { getLevelFilter } from "../progress/preferences";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";
import { SceneVideo } from "../components/SceneVideo";

const SESSION_SIZE = 5;
const AVATARS = ["🧑", "👩", "👨", "🧓", "👱‍♀️", "👨‍🦰"];

function newSession() {
  const pool = filterByLevel(
    scenes,
    (item) => [item.situation, ...item.lines.map((l) => l.text), item.question],
    getLevelFilter()
  );
  return shuffle(pool).slice(0, SESSION_SIZE);
}

export function SceneScreen({ onBack }: { onBack: () => void }) {
  const { t } = useLanguage();
  const [session, setSession] = useState(newSession);
  const [i, setI] = useState(0);
  const [activeLine, setActiveLine] = useState(-1); // -1 = not playing
  const [played, setPlayed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const cancelPlay = useRef<() => void>(stopSpeaking);

  const item = session[i];
  const choices = useMemo(() => shuffleChoices(item.options, item.answer), [item]);
  const playing = activeLine >= 0;

  useEffect(() => {
    const timer = setTimeout(playScene, 400);
    return () => {
      clearTimeout(timer);
      cancelPlay.current();
    };
  }, [item]);

  // Gentle "speaking" pulse on the avatar while a line plays.
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    if (playing) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.12, duration: 280, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 280, useNativeDriver: true }),
        ])
      );
      loop.start();
    } else {
      pulse.setValue(1);
    }
    return () => loop?.stop();
  }, [playing]);

  function playScene() {
    cancelPlay.current();
    cancelPlay.current = speakSequence(
      // The learner's own thoughts use the main voice, everyone else the "other" voice.
      item.lines.map((l) => ({ text: l.text, voice: l.speaker.startsWith("You") ? "a" : "b" })),
      {
        gapMs: 400,
        onLine: setActiveLine,
        onDone: () => {
          setActiveLine(-1);
          setPlayed(true);
        },
      }
    );
  }

  function choose(index: number) {
    setPicked(index);
    if (index === choices.answer) setScore((s) => s + 1);
    recordActivity();
  }

  function next() {
    cancelPlay.current();
    setActiveLine(-1);
    if (i + 1 >= session.length) setDone(true);
    else {
      setI(i + 1);
      setPicked(null);
      setPlayed(false);
    }
  }

  function restart() {
    setI(0);
    setPicked(null);
    setPlayed(false);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <Screen>
        <ActivityHeader title={t("tileScenesTitle")} onBack={onBack} />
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

  const subtitle = activeLine >= 0 ? item.lines[activeLine] : null;

  return (
    <Screen>
      <ActivityHeader title={t("tileScenesTitle")} onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView key={i} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <H2 style={{ marginTop: md.spacing.lg }}>{item.title}</H2>
        <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>{item.situation}</Body>

        {/* The "scene": a real video clip if provided, else a speaking character — with live subtitles */}
        <View style={styles.stage}>
          {item.video ? (
            <SceneVideo uri={item.video} playing={playing} />
          ) : (
            <Animated.Text style={[styles.avatar, { transform: [{ scale: pulse }] }]}>
              {AVATARS[i % AVATARS.length]}
            </Animated.Text>
          )}
          <View style={styles.subtitleBox}>
            {subtitle ? (
              <>
                <Text style={styles.subSpeaker}>{subtitle.speaker}</Text>
                <Text style={styles.subText}>{subtitle.text}</Text>
              </>
            ) : (
              <Text style={styles.subHint}>{t(played ? "sceneAnswer" : "sceneHint")}</Text>
            )}
          </View>
        </View>

        <Button
          title={t(playing ? "playing" : played ? "watchAgain" : "playScene")}
          icon="🎬"
          variant="neutral"
          disabled={playing}
          onPress={playScene}
        />

        <H2 style={{ marginTop: md.spacing.xl, marginBottom: md.spacing.xs }}>{item.question}</H2>
        <ChoiceList options={choices.options} answer={choices.answer} picked={picked} onPick={choose} />

        {picked != null && (
          <View style={{ marginTop: md.spacing.lg }}>
            <Body style={{ color: picked === choices.answer ? md.colors.success : md.colors.error, fontWeight: "700" }}>
              {t(picked === choices.answer ? "correct" : "notQuite")}
            </Body>
            <Button title={t(i + 1 >= session.length ? "seeResults" : "next")} onPress={next} style={{ marginTop: md.spacing.lg }} />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  stage: {
    backgroundColor: md.colors.mediaStage,
    borderRadius: md.shape.large,
    padding: md.spacing.xl,
    alignItems: "center",
    marginTop: md.spacing.lg,
    marginBottom: md.spacing.lg,
    minHeight: 220,
    justifyContent: "center",
  },
  avatar: { fontSize: 88 },
  subtitleBox: {
    marginTop: md.spacing.lg,
    minHeight: 70,
    width: "100%",
    backgroundColor: md.colors.mediaScrim,
    borderRadius: md.shape.medium,
    padding: md.spacing.lg,
    justifyContent: "center",
  },
  subSpeaker: { color: md.colors.tertiaryContainer, fontWeight: "800", fontSize: md.typescale.labelLarge.fontSize },
  subText: { color: md.colors.onMedia, fontSize: md.typescale.bodyLarge.fontSize, marginTop: 2, lineHeight: md.typescale.bodyLarge.fontSize * 1.3 },
  subHint: { color: md.colors.onMediaVariant, fontSize: md.typescale.bodyLarge.fontSize, textAlign: "center" },
}));
