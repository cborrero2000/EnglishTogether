import { getItem, setItem } from "./storage";

/**
 * Spaced-repetition progress for every phrase, using simple Leitner "boxes".
 * A higher box = better known = longer until it needs review again.
 * This powers Recall (active retrieval) and Daily Review (exposure maintenance).
 */

export type PhraseProgress = {
  id: string;
  box: number; // 0..6
  due: number; // timestamp (ms) when it should be reviewed again
  seen: number; // total times practiced
  correct: number; // total correct
  lastSeen: number;
};

type DB = Record<string, PhraseProgress>;

export const PROGRESS_KEY = "et_progress_v1";
const DAY = 24 * 60 * 60 * 1000;

// Days until the next review for each box.
const INTERVALS = [0, 1, 2, 4, 9, 18, 35];
const MAX_BOX = INTERVALS.length - 1;

export const ACTIVITY_KEY = "et_activity_days_v1";
export const PRACTICE_TIME_KEY = "et_practice_seconds_v1";

let db: DB = {};
// Local calendar days ("YYYY-MM-DD") with any practice. Kept separately because
// lastSeen is overwritten each time a phrase is re-practiced, which erased history.
let activeDays = new Set<string>();
// Seconds of practice per local day, for the daily goal. Only recent days are kept.
let practiceSeconds: Record<string, number> = {};
let loaded = false;

export function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function initProgress(): Promise<void> {
  if (loaded) return;
  try {
    const raw = await getItem(PROGRESS_KEY);
    db = raw ? (JSON.parse(raw) as DB) : {};
  } catch {
    db = {};
  }
  try {
    const rawDays = await getItem(ACTIVITY_KEY);
    activeDays = new Set(rawDays ? (JSON.parse(rawDays) as string[]) : []);
  } catch {
    activeDays = new Set();
  }
  try {
    practiceSeconds = JSON.parse((await getItem(PRACTICE_TIME_KEY)) ?? "{}") ?? {};
  } catch {
    practiceSeconds = {};
  }
  // Seed from existing data so upgrading users keep what history we can recover.
  for (const e of Object.values(db)) activeDays.add(dayKey(e.lastSeen));
  loaded = true;
}

/** Read everything again after a backup was restored. */
export async function reloadProgress(): Promise<void> {
  loaded = false;
  await initProgress();
}

export async function addPracticeSeconds(seconds: number): Promise<void> {
  const today = dayKey(Date.now());
  const recent = Object.entries(practiceSeconds).sort().slice(-30);
  practiceSeconds = { ...Object.fromEntries(recent), [today]: (practiceSeconds[today] ?? 0) + seconds };
  await setItem(PRACTICE_TIME_KEY, JSON.stringify(practiceSeconds));
}

export function practiceMinutesToday(): number {
  return Math.floor((practiceSeconds[dayKey(Date.now())] ?? 0) / 60);
}

async function persist() {
  try {
    await setItem(PROGRESS_KEY, JSON.stringify(db));
    await setItem(ACTIVITY_KEY, JSON.stringify([...activeDays]));
  } catch {}
}

function intervalFor(box: number): number {
  const b = Math.max(0, Math.min(MAX_BOX, box));
  return INTERVALS[b] * DAY;
}

export function isLearned(id: string): boolean {
  return !!db[id];
}

export function getProgress(id: string): PhraseProgress | undefined {
  return db[id];
}

/** IDs the learner has never studied yet (in the given order). */
export function newIds(allIds: string[]): string[] {
  return allIds.filter((id) => !db[id]);
}

/** Learned IDs that are due for review now (most overdue first). */
export function dueIds(allIds: string[], at: number = Date.now()): string[] {
  return allIds
    .filter((id) => db[id] && db[id].due <= at)
    .sort((a, b) => db[a].due - db[b].due);
}

export function learnedCount(): number {
  return Object.keys(db).length;
}

export function dueCount(allIds: string[], at: number = Date.now()): number {
  return dueIds(allIds, at).length;
}

/** Count today towards the streak (used by practice modes that have no phrase to schedule). */
export async function recordActivity(): Promise<void> {
  await initProgress();
  const today = dayKey(Date.now());
  if (activeDays.has(today)) return;
  activeDays.add(today);
  await persist();
}

/** Record a practice result and schedule the next review. */
export async function recordResult(id: string, correct: boolean): Promise<void> {
  const now = Date.now();
  const prev = db[id];
  const box = prev
    ? correct
      ? Math.min(MAX_BOX, prev.box + 1)
      : Math.max(0, prev.box - 1)
    : correct
    ? 1
    : 0;
  db[id] = {
    id,
    box,
    due: now + intervalFor(box),
    seen: (prev?.seen ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
    lastSeen: now,
  };
  activeDays.add(dayKey(now));
  await persist();
}

/** Mark a phrase as introduced (used by the Learn flow on completion). */
export async function markLearned(id: string, correct = true): Promise<void> {
  await recordResult(id, correct);
}

export async function resetProgress(): Promise<void> {
  db = {};
  activeDays = new Set();
  await persist();
}

/** All progress entries currently in the database. */
export function allProgress(): PhraseProgress[] {
  return Object.values(db);
}

/** Overall accuracy across all practiced phrases, 0..1 (null if nothing practiced yet). */
export function overallAccuracy(): number | null {
  const entries = allProgress();
  const seen = entries.reduce((sum, e) => sum + e.seen, 0);
  if (seen === 0) return null;
  const correct = entries.reduce((sum, e) => sum + e.correct, 0);
  return correct / seen;
}

/**
 * Number of consecutive days (ending today) with any practice.
 * Steps back by calendar day (DST-safe); a missed day ends the streak.
 */
export function streakDays(at: number = Date.now()): number {
  if (activeDays.size === 0) return 0;
  const d = new Date(at);
  d.setHours(12, 0, 0, 0);
  // If nothing was practiced today yet, the streak still counts up to yesterday.
  if (!activeDays.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (activeDays.has(dayKey(d.getTime()))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
