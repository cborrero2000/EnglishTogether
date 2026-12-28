import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Body, Button, H2, Pill } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import {
  listVoices,
  getPreferredVoiceId,
  setPreferredVoiceId,
  speak,
  hasNaturalVoice,
  VoiceInfo,
} from "../speech/speech";
import { md, themedStyles } from "../theme";
import { ScreenName } from "../navigation";
import { useLanguage } from "../i18n/useLanguage";
import {
  getLevelFilter,
  setLevelFilter,
  LevelFilter,
  resetOnboarding,
  getThemeMode,
  setThemeMode,
} from "../progress/preferences";

const SAMPLE = "Hello! This is how I sound. Nice to meet you.";

/** Android voices are named with codes ("en-us-x-tpf-local", "en-US-SMTf00") that mean nothing to a learner. */
const CODE_NAME = /^[a-z]{2}[-_][a-z]{2,3}[-_]/i;

/** "Microsoft Aria Online (Natural) - English (United States)" → "Aria" */
function shortName(v: VoiceInfo): string {
  return v.name.match(/^Microsoft\s+(\w+)/i)?.[1] ?? v.name;
}

type NamedVoice = { voice: VoiceInfo; key: "voiceFemale" | "voiceMale" | "voiceNumbered" | null; n: number };

/** Group voices by region, numbering the ones that only have a code for a name. */
function groupVoices(voices: VoiceInfo[]): Map<string, NamedVoice[]> {
  const groups = new Map<string, NamedVoice[]>();
  for (const voice of voices) {
    const region = friendlyLang(voice.lang);
    const group = groups.get(region) ?? [];
    const coded = CODE_NAME.test(voice.name);
    const key = !coded ? null : voice.gender === "f" ? "voiceFemale" : voice.gender === "m" ? "voiceMale" : "voiceNumbered";
    group.push({ voice, key, n: group.filter((g) => g.key === key).length + 1 });
    groups.set(region, group);
  }
  return groups;
}

function friendlyLang(lang: string): string {
  const map: Record<string, string> = {
    "en-us": "US English", "en-gb": "UK English", "en-au": "Australian English",
    "en-ca": "Canadian English", "en-in": "Indian English", "en-ie": "Irish English",
    "en-nz": "New Zealand English", "en-za": "South African English",
    "en-ng": "Nigerian English", "en-ph": "Philippine English",
  };
  const k = lang.toLowerCase().replace("_", "-").replace("eng-usa", "en-us").replace("eng-gbr", "en-gb");
  if (map[k]) return map[k];
  if (k.startsWith("en")) return "English";
  return lang;
}

export function SettingsScreen({ onBack, go }: { onBack: () => void; go: (s: ScreenName) => void }) {
  const voices = listVoices();
  const [selected, setSelected] = useState<string | null>(getPreferredVoiceId());
  const natural = hasNaturalVoice();
  const groups = groupVoices(voices);
  const { t, lang, setLang } = useLanguage();
  const [level, setLevel] = useState<LevelFilter>(getLevelFilter());

  function pick(v: VoiceInfo | null) {
    const id = v?.id ?? null;
    setSelected(id);
    setPreferredVoiceId(id);
    speak(SAMPLE, { voiceId: id ?? undefined });
  }

  function pickLevel(next: LevelFilter) {
    setLevel(next);
    setLevelFilter(next);
  }

  function showTutorial() {
    resetOnboarding().then(() => go("onboarding"));
  }

  return (
    <Screen>
      <ActivityHeader title={t("settingsScreenTitle")} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        {/* ── App language ─────────────────────────────── */}
        <Text style={styles.groupLabel}>{t("settingsLanguageTitle")}</Text>
        <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>
          {t("settingsLanguageDesc")}
        </Body>
        <VoiceRow
          label={t("languageEnglish")}
          sublabel=""
          natural={false}
          selected={lang === "en"}
          onPress={() => setLang("en")}
        />
        <VoiceRow
          label={t("languageKorean")}
          sublabel=""
          natural={false}
          selected={lang === "ko"}
          onPress={() => setLang("ko")}
        />

        {/* ── Difficulty level ──────────────────────────── */}
        <Text style={[styles.groupLabel, { marginTop: md.spacing.xl }]}>{t("settingsLevelTitle")}</Text>
        <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>
          {t("settingsLevelDesc")}
        </Body>
        <VoiceRow label={t("levelAll")} sublabel="" natural={false} selected={level === "all"} onPress={() => pickLevel("all")} />
        <VoiceRow label={t("levelBeginner")} sublabel="" natural={false} selected={level === "beginner"} onPress={() => pickLevel("beginner")} />
        <VoiceRow label={t("levelIntermediate")} sublabel="" natural={false} selected={level === "intermediate"} onPress={() => pickLevel("intermediate")} />

        {/* ── Light / dark (App re-renders this screen on change) ── */}
        <Text style={[styles.groupLabel, { marginTop: md.spacing.xl }]}>{t("settingsThemeTitle")}</Text>
        <VoiceRow label={t("themeAuto")} sublabel="" natural={false} selected={getThemeMode() === "auto"} onPress={() => setThemeMode("auto")} />
        <VoiceRow label={t("themeLight")} sublabel="" natural={false} selected={getThemeMode() === "light"} onPress={() => setThemeMode("light")} />
        <VoiceRow label={t("themeDark")} sublabel="" natural={false} selected={getThemeMode() === "dark"} onPress={() => setThemeMode("dark")} />

        {/* ── Tutorial ──────────────────────────────────── */}
        <Text style={[styles.groupLabel, { marginTop: md.spacing.xl }]}>{t("settingsTutorialTitle")}</Text>
        <Button title={t("settingsTutorialButton")} variant="neutral" onPress={showTutorial} style={{ marginTop: md.spacing.sm }} />

        {/* ── Voice ─────────────────────────────────────── */}
        <Text style={[styles.groupLabel, { marginTop: md.spacing.xl }]}>{t("settingsVoiceSection")}</Text>
        <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs }}>
          {t("voiceHelp")}
        </Body>

        {/* ── Sample button — pinned at the top ── */}
        <Button
          title={t("voiceSample")}
          icon="🔊"
          variant="neutral"
          onPress={() => speak(SAMPLE, { voiceId: selected ?? undefined })}
          style={{ marginTop: md.spacing.md }}
        />

        {!natural && (
          <Card style={{ marginTop: md.spacing.md, backgroundColor: md.colors.primaryContainer,
            borderColor: md.colors.primary }}>
            <Text style={{ ...md.typescale.titleSmall, color: md.colors.onPrimaryContainer }}>
              {t("voiceMoreTitle")}
            </Text>
            <Body style={{ color: md.colors.onPrimaryContainer, marginTop: md.spacing.xs }}>
              {t(Platform.OS === "web" ? "voiceMoreWeb" : Platform.OS === "android" ? "voiceMoreAndroid" : "voiceMoreIos")}
            </Body>
          </Card>
        )}

        {/* ── Automatic option ── */}
        <Text style={styles.groupLabel}>{t("voiceRecommended")}</Text>
        <VoiceRow
          label={t("voiceAutomatic")}
          sublabel={t("voiceAutomaticDesc")}
          natural={natural}
          selected={selected == null}
          onPress={() => pick(null)}
        />

        {/* ── Grouped voice list ── */}
        {[...groups.entries()].map(([region, regionVoices]) => (
          <View key={region}>
            <Text style={styles.groupLabel}>{region.toUpperCase()}</Text>
            {regionVoices.map(({ voice: v, key, n }) => {
              const label = key ? t(key, { n }) : shortName(v);
              const online = /-network$/i.test(v.id) ? ` · ${t("voiceOnline")}` : "";
              return (
                <VoiceRow
                  key={v.id}
                  label={label}
                  sublabel={t(v.natural ? "voiceNaturalDesc" : "voiceStandardDesc") + online}
                  natural={v.natural}
                  selected={selected === v.id}
                  onPress={() => pick(v)}
                />
              );
            })}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

function VoiceRow({
  label,
  sublabel,
  natural,
  selected,
  onPress,
}: {
  label: string;
  sublabel: string;
  natural: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useLanguage();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={sublabel ? `${label}. ${sublabel}` : label}
      accessibilityState={{ selected, checked: selected }}
      android_ripple={md.ripple(md.colors.onSurface)}
      style={({ pressed }) => [
        styles.row,
        {
          borderColor: selected ? md.colors.primary : md.colors.outlineVariant,
          backgroundColor: selected ? md.colors.primaryContainer : md.elevation.level1,
        },
        pressed && Platform.OS !== "android" && { opacity: 0.88 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, selected && { color: md.colors.onPrimaryContainer }]}>
          {label}
        </Text>
        {sublabel !== "" && (
          <Text style={[styles.sub, selected && { color: md.colors.onPrimaryContainer }]}>{sublabel}</Text>
        )}
      </View>
      {natural && <Pill tone="good" text={t("voiceNatural")} />}
      {selected && (
        <Text style={styles.check} accessibilityLabel={t("selected")}>
          ✓
        </Text>
      )}
    </Pressable>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  groupLabel: {
    ...md.typescale.labelSmall,
    fontWeight: "800",
    color: md.colors.onSurfaceVariant,
    letterSpacing: 1.2,
    marginTop: md.spacing.lg,
    marginBottom: md.spacing.xs,
  },
  row: {
    minHeight: md.touchTarget.minHeight,
    borderRadius: md.shape.medium,
    borderWidth: 1.5,
    paddingHorizontal: md.spacing.md,
    paddingVertical: md.spacing.md,
    marginTop: md.spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  name: {
    ...md.typescale.titleSmall,
    color: md.colors.onSurface,
  },
  sub: {
    ...md.typescale.bodySmall,
    color: md.colors.onSurfaceVariant,
    marginTop: 2,
  },
  check: {
    fontSize: 20,
    color: md.colors.primary,
    fontWeight: "900",
    marginLeft: md.spacing.sm,
  },
}));
