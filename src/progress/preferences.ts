import { getItem, setItem } from "./storage";
import { LevelFilter } from "../data/level";

/**
 * Small app-wide preferences: difficulty level filter, UI language, theme,
 * and whether the first-launch onboarding has been seen.
 * Persisted the same way as progress (AsyncStorage / localStorage).
 */

export type { LevelFilter };
export type UiLanguage = "en" | "ko" | "es";
export type ThemeMode = "auto" | "light" | "dark";

export const LEVEL_KEY = "et_level_filter_v1";
export const LANGUAGE_KEY = "et_ui_language_v1";
export const THEME_KEY = "et_theme_v1";
export const GOAL_KEY = "et_goal_minutes_v1";
const ONBOARDING_KEY = "et_onboarding_seen_v1";

export const GOAL_CHOICES = [5, 10, 15, 20, 30];

let levelFilter: LevelFilter = "all";
let uiLanguage: UiLanguage = "en";
let themeMode: ThemeMode = "auto";
const themeListeners = new Set<() => void>();
let goalMinutes = 10;
let onboardingSeen = false;
let loaded = false;

export async function initPreferences(): Promise<void> {
  if (loaded) return;
  try {
    const lvl = await getItem(LEVEL_KEY);
    if (lvl === "beginner" || lvl === "intermediate" || lvl === "all") levelFilter = lvl;
  } catch {}
  try {
    const lang = await getItem(LANGUAGE_KEY);
    if (lang === "en" || lang === "ko" || lang === "es") uiLanguage = lang;
  } catch {}
  try {
    const theme = await getItem(THEME_KEY);
    if (theme === "auto" || theme === "light" || theme === "dark") themeMode = theme;
  } catch {}
  try {
    const goal = Number(await getItem(GOAL_KEY));
    if (GOAL_CHOICES.includes(goal)) goalMinutes = goal;
  } catch {}
  try {
    onboardingSeen = (await getItem(ONBOARDING_KEY)) === "1";
  } catch {}
  loaded = true;
}

export function getLevelFilter(): LevelFilter {
  return levelFilter;
}

export async function setLevelFilter(level: LevelFilter): Promise<void> {
  levelFilter = level;
  await setItem(LEVEL_KEY, level);
}

export function getUiLanguage(): UiLanguage {
  return uiLanguage;
}

export async function setUiLanguage(lang: UiLanguage): Promise<void> {
  uiLanguage = lang;
  await setItem(LANGUAGE_KEY, lang);
}

export function getThemeMode(): ThemeMode {
  return themeMode;
}

export async function setThemeMode(mode: ThemeMode): Promise<void> {
  themeMode = mode;
  themeListeners.forEach((l) => l());
  await setItem(THEME_KEY, mode);
}

export function onThemeModeChange(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => void themeListeners.delete(listener);
}

/** Minutes of practice a day. */
export function getGoalMinutes(): number {
  return goalMinutes;
}

export async function setGoalMinutes(minutes: number): Promise<void> {
  goalMinutes = minutes;
  await setItem(GOAL_KEY, String(minutes));
}

/** Read everything again after a backup was restored. */
export async function reloadPreferences(): Promise<void> {
  loaded = false;
  await initPreferences();
  themeListeners.forEach((l) => l());
}

export function hasSeenOnboarding(): boolean {
  return onboardingSeen;
}

export async function setOnboardingSeen(): Promise<void> {
  onboardingSeen = true;
  await setItem(ONBOARDING_KEY, "1");
}

export async function resetOnboarding(): Promise<void> {
  onboardingSeen = false;
  await setItem(ONBOARDING_KEY, "0");
}
