import { conversations, dialogs, listening, scenes, speaking } from "../data/content";
import type { DialogItem, ListenItem, SceneItem, SpeakItem, TalkConversation } from "../data/types";
import { filterByLevel } from "../data/level";
import { shuffle } from "../util";
import { getLevelFilter } from "./preferences";
import { getItem, setItem } from "./storage";

/**
 * Picks the items for a practice session and remembers the ones answered wrong,
 * so "My Mistakes" can bring them back. (Phrases have their own schedule in store.ts.)
 */

type Items = {
  listening: ListenItem;
  speaking: SpeakItem;
  dialog: DialogItem;
  talkback: TalkConversation;
  scenes: SceneItem;
};
export type PracticeMode = keyof Items;
export const PRACTICE_MODES: PracticeMode[] = ["listening", "speaking", "dialog", "talkback", "scenes"];

type Pool<T> = { items: T[]; id: (item: T) => string; texts: (item: T) => string[] };

const POOLS: { [M in PracticeMode]: Pool<Items[M]> } = {
  listening: { items: listening, id: (x) => x.say, texts: (x) => [x.say] },
  speaking: { items: speaking, id: (x) => x.text, texts: (x) => [x.text] },
  dialog: {
    items: dialogs,
    id: (x) => `${x.title}|${x.lines[0].text}`,
    texts: (x) => [...x.lines.map((l) => l.text), x.question],
  },
  talkback: {
    items: conversations,
    id: (x) => `${x.title}|${x.steps[0].prompt}`,
    texts: (x) => x.steps.flatMap((s) => [s.prompt, s.expect]),
  },
  scenes: {
    items: scenes,
    id: (x) => `${x.title}|${x.lines[0].text}`,
    texts: (x) => [x.situation, ...x.lines.map((l) => l.text), x.question],
  },
};

export const MISTAKES_KEY = "et_mistakes_v1";
let mistakes: Partial<Record<PracticeMode, string[]>> = {};

export async function initMistakes(): Promise<void> {
  try {
    mistakes = JSON.parse((await getItem(MISTAKES_KEY)) ?? "{}") ?? {};
  } catch {
    mistakes = {};
  }
}

/** Items still to fix, oldest first. Ones whose lesson was edited or removed since are ignored. */
function mistakeItems<M extends PracticeMode>(mode: M): Items[M][] {
  const { items, id }: Pool<Items[M]> = POOLS[mode];
  const ids: string[] = mistakes[mode] ?? [];
  return ids.flatMap((wanted) => items.find((x) => id(x) === wanted) ?? []);
}

export function mistakeCount(mode: PracticeMode): number {
  return mistakeItems(mode).length;
}

/** A wrong answer puts the item on the list; a right one takes it off. */
export async function noteAnswer<M extends PracticeMode>(mode: M, item: Items[M], correct: boolean): Promise<void> {
  const id = POOLS[mode].id(item);
  const list: string[] = mistakes[mode] ?? [];
  if (list.includes(id) !== correct) return; // already as it should be
  mistakes = { ...mistakes, [mode]: correct ? list.filter((x) => x !== id) : [...list, id] };
  await setItem(MISTAKES_KEY, JSON.stringify(mistakes));
}

export function pickSession<M extends PracticeMode>(mode: M, size: number, mistakesOnly = false): Items[M][] {
  if (mistakesOnly) return shuffle(mistakeItems(mode).slice(0, size));
  const { items, texts } = POOLS[mode];
  return shuffle(filterByLevel(items, texts, getLevelFilter())).slice(0, size);
}
