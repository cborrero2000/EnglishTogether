import React from "react";
import { StyleSheet, Text } from "react-native";
import { Card, H2, Body, Button } from "./UI";
import { md, themedStyles } from "../theme";
import { useLanguage } from "../i18n/useLanguage";

export function DoneCard({
  score,
  total,
  mistakesLeft,
  onNew,
  onRestart,
  onBack,
}: {
  score: number;
  total: number;
  mistakesLeft?: number; // set when practicing mistakes: how many are still on the list
  onNew: () => void; // a fresh set of questions
  onRestart: () => void; // the same questions again
  onBack: () => void;
}) {
  const { t } = useLanguage();
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const great = pct >= 80;
  const ok = pct >= 50;

  return (
    <Card style={{ marginTop: md.spacing.lg, alignItems: "center" }}>
      <Text style={styles.emoji}>{great ? "🎉" : ok ? "👍" : "💪"}</Text>
      <H2 style={{ marginTop: md.spacing.sm, textAlign: "center" }}>
        {t(great ? "doneGreat" : ok ? "doneGood" : "doneTry")}
      </H2>
      <Text style={styles.score} accessibilityLabel={t("scoreOf", { n: score, total })}>
        {score} / {total}
      </Text>
      <Body style={{ color: md.colors.onSurfaceVariant }}>{t("percentCorrect", { pct })}</Body>
      {mistakesLeft === 0 ? (
        <Body style={{ marginTop: md.spacing.lg, textAlign: "center" }}>{t("mistakesCleared")}</Body>
      ) : (
        <Button
          title={mistakesLeft ? t("mistakesMore", { n: mistakesLeft }) : t("newQuestions")}
          onPress={onNew}
          style={{ marginTop: md.spacing.lg, alignSelf: "stretch" }}
        />
      )}
      <Button
        title={t("sameQuestions")}
        icon="🔁"
        variant="neutral"
        onPress={onRestart}
        style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }}
      />
      <Button
        title={t("backToMenu")}
        variant="neutral"
        onPress={onBack}
        style={{ marginTop: md.spacing.sm, alignSelf: "stretch" }}
      />
    </Card>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  emoji: { fontSize: 56 },
  score: {
    fontSize: 48,
    fontWeight: "900",
    color: md.colors.primary,
    marginTop: md.spacing.md,
    lineHeight: 56,
  },
}));
