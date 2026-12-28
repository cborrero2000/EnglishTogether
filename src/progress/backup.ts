import { Platform } from "react-native";
import { getItem, setItem } from "./storage";
import { ACTIVITY_KEY, dayKey, PRACTICE_TIME_KEY, PROGRESS_KEY, reloadProgress } from "./store";
import { GOAL_KEY, LANGUAGE_KEY, LEVEL_KEY, reloadPreferences, THEME_KEY } from "./preferences";
import { initMistakes, MISTAKES_KEY } from "./practice";

/**
 * Save and restore progress as one small JSON file the learner keeps wherever they like.
 * The voice and the reminder are left out: they belong to one device.
 */

const APP = "english-together";
const isObject = (v: unknown) => typeof v === "object" && v !== null && !Array.isArray(v);
const isNumber = (v: unknown) => typeof v === "number" && Number.isFinite(v);
const isStrings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
const oneOf = (...allowed: string[]) => (raw: string) => allowed.includes(raw);
const json = (ok: (v: any) => boolean) => (raw: string) => {
  try {
    return ok(JSON.parse(raw));
  } catch {
    return false;
  }
};

/** What is saved, and what each value must look like to be accepted back. */
const FIELDS: Record<string, (raw: string) => boolean> = {
  [PROGRESS_KEY]: json(
    (v) =>
      isObject(v) &&
      Object.entries<any>(v).every(
        ([id, e]) => isObject(e) && e.id === id && [e.box, e.due, e.seen, e.correct, e.lastSeen].every(isNumber)
      )
  ),
  [ACTIVITY_KEY]: json(isStrings),
  [PRACTICE_TIME_KEY]: json((v) => isObject(v) && Object.values(v).every(isNumber)),
  [MISTAKES_KEY]: json((v) => isObject(v) && Object.values(v).every(isStrings)),
  [LEVEL_KEY]: oneOf("all", "beginner", "intermediate"),
  [LANGUAGE_KEY]: oneOf("en", "ko", "es"),
  [THEME_KEY]: oneOf("auto", "light", "dark"),
  [GOAL_KEY]: json(isNumber),
};

export async function makeBackup(): Promise<string> {
  const data: Record<string, string> = {};
  for (const key of Object.keys(FIELDS)) {
    const value = await getItem(key);
    if (value != null) data[key] = value;
  }
  return JSON.stringify({ app: APP, version: 1, savedAt: new Date().toISOString(), data }, null, 2);
}

/** The values in a backup file, or null when it is not one of ours or is damaged. */
export function readBackup(text: string): Record<string, string> | null {
  try {
    const file = JSON.parse(text);
    if (file?.app !== APP || !isObject(file.data)) return null;
    const entries = Object.entries<any>(file.data).filter(([key]) => key in FIELDS);
    if (!entries.length || !entries.every(([key, v]) => typeof v === "string" && FIELDS[key](v))) return null;
    return Object.fromEntries(entries);
  } catch {
    return null;
  }
}

export async function applyBackup(data: Record<string, string>): Promise<void> {
  for (const [key, value] of Object.entries(data)) await setItem(key, value);
  await Promise.all([reloadProgress(), reloadPreferences(), initMistakes()]);
}

/** Open the share sheet (or, on the web, download the file). */
export async function shareBackup(): Promise<void> {
  const text = await makeBackup();
  const name = `english-together-backup-${dayKey(Date.now())}.json`;
  if (Platform.OS === "web") {
    const w = globalThis as any;
    const link = w.document.createElement("a");
    link.href = w.URL.createObjectURL(new w.Blob([text], { type: "application/json" }));
    link.download = name;
    link.click();
    w.URL.revokeObjectURL(link.href);
    return;
  }
  const { File, Paths } = require("expo-file-system") as typeof import("expo-file-system");
  const { shareAsync } = require("expo-sharing") as typeof import("expo-sharing");
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  await shareAsync(file.uri, { mimeType: "application/json", dialogTitle: name });
}

/** Let the learner choose a file; its text, or null if they changed their mind. */
export async function pickBackupText(): Promise<string | null> {
  if (Platform.OS === "web") {
    return new Promise((resolve) => {
      const input = (globalThis as any).document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json";
      input.onchange = () => resolve(input.files[0]?.text() ?? null);
      input.oncancel = () => resolve(null);
      input.click();
    });
  }
  const { File } = require("expo-file-system") as typeof import("expo-file-system");
  // Any type: many file apps do not label .json files, which would make them impossible to pick.
  const picked = await File.pickFileAsync({ mimeTypes: "*/*" });
  return picked.canceled ? null : picked.result.text();
}
