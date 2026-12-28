import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { md, themedStyles } from "../theme";

const SIZE = 64;
const STROKE = 8;

/** A progress ring made of two half-circles, each turned into view behind its own half-window. */
export function GoalRing({ share, label }: { share: number; label: string }) {
  const degrees = Math.max(0, Math.min(1, share)) * 360;
  return (
    <View style={styles.ring}>
      <View style={[styles.circle, { borderColor: md.colors.surfaceVariant }]} />
      <View style={[styles.window, { left: SIZE / 2 }]}>
        <View style={[styles.turner, { left: -SIZE / 2, transform: [{ rotate: `${Math.min(degrees, 180)}deg` }] }]}>
          <View style={[styles.window, { left: 0 }]}>
            <View style={[styles.circle, { left: 0 }]} />
          </View>
        </View>
      </View>
      {degrees > 180 && (
        <View style={[styles.window, { left: 0 }]}>
          <View style={[styles.turner, { left: 0, transform: [{ rotate: `${degrees - 180}deg` }] }]}>
            <View style={[styles.window, { left: SIZE / 2 }]}>
              <View style={[styles.circle, { left: -SIZE / 2 }]} />
            </View>
          </View>
        </View>
      )}
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  ring: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  circle: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: STROKE,
    borderColor: md.colors.primary,
  },
  window: { position: "absolute", top: 0, width: SIZE / 2, height: SIZE, overflow: "hidden" },
  turner: { position: "absolute", top: 0, width: SIZE, height: SIZE },
  label: { ...md.typescale.titleMedium, fontWeight: "800", color: md.colors.onSurface },
}));
