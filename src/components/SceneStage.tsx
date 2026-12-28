import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import type { SceneItem } from "../data/types";
import { md, themedStyles } from "../theme";
import { sceneClip } from "./sceneClips";
import { SceneVideo } from "./SceneVideo";

/**
 * The little film shown in Watch & Decide: the place, the other person and the
 * learner, with a speech bubble over whoever is talking. A scene with a real
 * clip (`video`) shows that instead.
 */

/** What the background shows, chosen from words in the scene. First match wins. */
const PLACES: [RegExp, string[]][] = [
  [/airport|luggage|flight|boarding/, ["✈️", "🧳", "🛫"]],
  [/hotel|room service/, ["🏨", "🛎️", "🛏️"]],
  [/\bbus\b/, ["🚌", "🚏", "🏙️"]],
  [/train|subway/, ["🚆", "🚉", "🕑"]],
  [/taxi|parking|\bcar\b|dmv/, ["🚕", "🚦", "🏙️"]],
  [/doctor|nurse|pharmac|fever|medicine|clinic|stomach/, ["🏥", "💊", "🩺"]],
  [/bakery|bread/, ["🥖", "🥐", "🍞"]],
  [/coffee|café/, ["☕", "🍰", "🪑"]],
  [/restaurant|waiter|dessert|menu|lunch|dinner|food truck|place to eat|hungry/, ["🍽️", "🍝", "🪑"]],
  [/store|checkout|cashier|deli|shop|fitting|sale|price|item/, ["🛒", "🏪", "🏷️"]],
  [/birthday|party|baby shower|new year|cookie/, ["🎂", "🎈", "🎁"]],
  [/class|school|teacher|homework|library/, ["🏫", "📚", "✏️"]],
  [/fire|alarm|outage|emergency/, ["🚨", "🔥", "🧯"]],
  [/work|office|job|boss|manager|coworker|interview/, ["🏢", "💻", "📋"]],
  [/phone|call|voicemail/, ["📱", "📞", "💬"]],
  [/rain/, ["🌧️", "☔", "🏠"]],
  [/garden|picnic|park|sidewalk|street|map/, ["🌳", "🌤️", "🏘️"]],
];
const HOME = ["🏠", "🪴", "🖼️"];

/** Who is speaking, from the speaker's name. */
const PEOPLE: [RegExp, string][] = [
  [/teacher/i, "👩‍🏫"],
  [/nurse|pharmacist|doctor/i, "👩‍⚕️"],
  [/cook|baker/i, "👨‍🍳"],
  [/captain/i, "👨‍✈️"],
  [/recording|caller/i, "📞"],
  [/alarm/i, "🚨"],
  [/notice/i, "📄"],
  [/everyone/i, "👨‍👩‍👧"],
  [/child|\bson\b/i, "👦"],
  [/senior|elderly/i, "👵"],
  [/mother|woman|waitress|receptionist/i, "👩"],
  [/worker$|city worker/i, "👷"],
  [/driver|\bman\b|host/i, "👨"],
  [/manager|supervisor|boss/i, "👩‍💼"],
];
const ANYONE = ["👩", "👨", "👱‍♀️", "👨‍🦰", "👩‍🦱", "🧔"];

const isLearner = (speaker: string) => speaker.startsWith("You");

function personFor(speaker: string, title: string): string {
  const known = PEOPLE.find(([re]) => re.test(speaker));
  if (known) return known[1];
  const sum = [...(speaker + title)].reduce((n, c) => n + c.charCodeAt(0), 0);
  return ANYONE[sum % ANYONE.length]; // always the same person in the same scene
}

export function SceneStage({ scene, activeLine, hint }: { scene: SceneItem; activeLine: number; hint: string }) {
  const line = activeLine >= 0 ? scene.lines[activeLine] : null;
  const words = `${scene.title} ${scene.situation}`.toLowerCase();
  const place = PLACES.find(([re]) => re.test(words))?.[1] ?? HOME;
  // Someone who is not the learner: the one talking now, or the first to appear.
  const other = (line && !isLearner(line.speaker) ? line : scene.lines.find((l) => !isLearner(l.speaker)))?.speaker;
  const clip = sceneClip(scene.video);
  const learnerTalks = !!line && isLearner(line.speaker);

  return (
    <View style={styles.stage}>
      {clip != null ? (
        <SceneVideo clip={clip} label={scene.situation} playing={!!line} />
      ) : (
        <View style={styles.picture} accessible accessibilityRole="image" accessibilityLabel={scene.situation}>
          <View style={styles.place}>
            {place.map((thing) => (
              <Text key={thing} style={styles.thing}>{thing}</Text>
            ))}
          </View>
          <View style={styles.floor} />
          <View style={styles.people}>
            {other ? <Person face={personFor(other, scene.title)} talking={!!line && !learnerTalks} from={-1} /> : <View />}
            <Person face="🙂" talking={learnerTalks} from={1} thinking={/thinking|yourself/.test(line?.speaker ?? "")} />
          </View>
        </View>
      )}
      <View style={[styles.bubble, line && { alignItems: learnerTalks ? "flex-end" : "flex-start" }]}>
        {line ? (
          <>
            <Text style={styles.speaker}>{line.speaker}</Text>
            <Text style={styles.words}>{line.text}</Text>
          </>
        ) : (
          <Text style={styles.hint}>{hint}</Text>
        )}
      </View>
    </View>
  );
}

/** Walks in from its side when the scene appears, and bobs while talking. */
function Person({ face, talking, from, thinking }: { face: string; talking: boolean; from: -1 | 1; thinking?: boolean }) {
  const enter = useRef(new Animated.Value(from * 160)).current;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, { toValue: 0, duration: 450, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (!talking) return bob.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -8, duration: 220, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 220, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [talking]);

  return (
    <Animated.View style={{ alignItems: "center", transform: [{ translateX: enter }, { translateY: bob }] }}>
      <Text style={styles.talk}>{talking ? (thinking ? "💭" : "💬") : " "}</Text>
      <Text style={styles.face}>{face}</Text>
    </Animated.View>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  stage: {
    backgroundColor: md.colors.mediaStage,
    borderRadius: md.shape.large,
    marginVertical: md.spacing.lg,
    overflow: "hidden",
  },
  picture: { height: 220, justifyContent: "flex-end" },
  place: {
    position: "absolute",
    top: md.spacing.lg,
    left: md.spacing.lg,
    right: md.spacing.lg,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  thing: { fontSize: 44, lineHeight: 56, opacity: 0.75 },
  floor: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 52,
    backgroundColor: md.colors.mediaFloor,
  },
  people: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: md.spacing.xxxl, paddingBottom: md.spacing.sm },
  talk: { fontSize: 28, lineHeight: 36 },
  face: { fontSize: 72, lineHeight: 88 },
  bubble: { minHeight: 88, backgroundColor: md.colors.mediaScrim, padding: md.spacing.lg, justifyContent: "center" },
  speaker: { ...md.typescale.labelLarge, fontWeight: "800", color: md.colors.mediaAccent },
  words: { ...md.typescale.bodyLarge, color: md.colors.onMedia },
  hint: { ...md.typescale.bodyLarge, color: md.colors.onMediaVariant, textAlign: "center" },
}));
