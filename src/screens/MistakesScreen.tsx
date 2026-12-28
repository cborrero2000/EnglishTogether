import React from "react";
import { ScrollView, Text } from "react-native";
import { Screen, Card, Body, Button, H2 } from "../components/UI";
import { ActivityHeader } from "../components/ActivityHeader";
import { md } from "../theme";
import { mistakeCount, PRACTICE_MODES, PracticeMode } from "../progress/practice";
import { useLanguage } from "../i18n/useLanguage";
import { StringKey } from "../i18n/strings";

const MODE: Record<PracticeMode, { icon: string; title: StringKey }> = {
  listening: { icon: "👂", title: "tileListeningTitle" },
  speaking: { icon: "🎤", title: "tileSpeakingTitle" },
  dialog: { icon: "💬", title: "tileDialogTitle" },
  talkback: { icon: "🔁", title: "tileTalkbackTitle" },
  scenes: { icon: "🎬", title: "tileScenesTitle" },
};

/** MY MISTAKES — everything answered wrong in the practice modes, ready to try again. */
export function MistakesScreen({ onBack, onPick }: { onBack: () => void; onPick: (mode: PracticeMode) => void }) {
  const { t } = useLanguage();
  const modes = PRACTICE_MODES.map((mode) => ({ mode, n: mistakeCount(mode) })).filter((m) => m.n > 0);

  return (
    <Screen>
      <ActivityHeader title={t("tileMistakesTitle")} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: md.spacing.xxxl }}>
        {modes.length === 0 ? (
          <Card style={{ marginTop: md.spacing.xl, alignItems: "center" }}>
            <Text style={{ fontSize: 56 }}>🌟</Text>
            <H2 style={{ marginTop: md.spacing.sm, textAlign: "center" }}>{t("mistakesNone")}</H2>
            <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.xs, textAlign: "center" }}>
              {t("mistakesNoneBody")}
            </Body>
            <Button title={t("backToMenu")} onPress={onBack} style={{ marginTop: md.spacing.xl, alignSelf: "stretch" }} />
          </Card>
        ) : (
          <>
            <Body style={{ color: md.colors.onSurfaceVariant, marginTop: md.spacing.lg }}>{t("mistakesPick")}</Body>
            {modes.map(({ mode, n }) => (
              <Button
                key={mode}
                icon={MODE[mode].icon}
                title={`${t(MODE[mode].title)} (${n})`}
                accessibilityLabel={`${t(MODE[mode].title)}. ${t("mistakesCount", { n })}`}
                variant="neutral"
                onPress={() => onPick(mode)}
                style={{ marginTop: md.spacing.md, minHeight: 64 }}
              />
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
