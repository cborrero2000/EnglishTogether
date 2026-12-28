import React from "react";
import { TextStyle } from "react-native";
import { ChoiceButton } from "./UI";

/** Multiple-choice answers; once one is picked, the right one is highlighted. */
export function ChoiceList({
  options,
  answer,
  picked,
  onPick,
  labelStyle,
}: {
  options: string[];
  answer: number;
  picked: number | null;
  onPick: (index: number) => void;
  labelStyle?: TextStyle;
}) {
  return (
    <>
      {options.map((option, index) => (
        <ChoiceButton
          key={option}
          label={option}
          labelStyle={labelStyle}
          state={picked == null ? "idle" : index === answer ? "correct" : index === picked ? "wrong" : "dim"}
          disabled={picked != null}
          onPress={() => onPick(index)}
        />
      ))}
    </>
  );
}
