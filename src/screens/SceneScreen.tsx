import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { Screen, Body, Button, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { ChoiceList } from "../components/ChoiceList";
import { DoneCard } from "../components/DoneCard";
import { speakSequence, stopSpeaking } from "../speech/speech";
import { shuffleChoices } from "../util";
import { md } from "../theme";
import { mistakeCount, noteAnswer, pickSession } from "../progress/practice";
import { recordActivity } from "../progress/store";
import { useLanguage } from "../i18n/useLanguage";
import { SceneStage } from "../components/SceneStage";

const SESSION_SIZE = 5;

export function SceneScreen({ onBack, mistakesOnly = false }: { onBack: () => void; mistakesOnly?: boolean }) {
  const { t } = useLanguage();
  const [session, setSession] = useState(() => pickSession("scenes", SESSION_SIZE, mistakesOnly));
  const [i, setI] = useState(0);
  const [activeLine, setActiveLine] = useState(-1); // -1 = not playing
  const [played, setPlayed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const repeating = useRef(false); // the answers were just shown, so a right one proves nothing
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
    const right = index === choices.answer;
    if (right) setScore((s) => s + 1);
    if (!right || !repeating.current) noteAnswer("scenes", item, right);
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
          mistakesLeft={mistakesOnly ? mistakeCount("scenes") : undefined}
          onNew={() => {
            repeating.current = false;
            setSession(pickSession("scenes", SESSION_SIZE, mistakesOnly));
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

  return (
    <Screen>
      <ActivityHeader title={t("tileScenesTitle")} onBack={onBack} step={i + 1} total={session.length} />
      <ScrollView key={i} contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        <H2 style={{ marginTop: md.spacing.lg }}>{item.title}</H2>
        <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>{item.situation}</Body>

        <SceneStage scene={item} activeLine={activeLine} hint={t(played ? "sceneAnswer" : "sceneHint")} />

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
