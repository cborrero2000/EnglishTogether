// Tests for the app's logic without a device. Run with: npm test
import test, { mock } from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";

// Pretend to be the web build: localStorage and a fake speech engine.
const saved = new Map<string, string>();
const g = globalThis as any;
Object.defineProperty(g, "localStorage", {
  value: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v) },
});
let spoken: any[] = [];
g.SpeechSynthesisUtterance = class {
  constructor(public text: string) {}
};
g.speechSynthesis = {
  paused: false,
  getVoices: () => [{ voiceURI: "one", name: "Only Voice", lang: "en-US", localService: true }],
  speak: (u: any) => spoken.push(u),
  cancel: () => spoken.forEach((u) => u.onerror?.()), // browsers report an error when interrupted
};
const load = (Module as any)._load;
(Module as any)._load = (id: string, ...rest: any[]) =>
  id === "react-native" ? { Platform: { OS: "web" }, AppState: { currentState: "active" }, Dimensions: { get: () => ({ width: 400 }) } } : id === "expo-speech" ? {} : load(id, ...rest);

const speech = require("../src/speech/speech") as typeof import("../src/speech/speech");
const store = require("../src/progress/store") as typeof import("../src/progress/store");
const { STRINGS, TOPICS_KO, translate } = require("../src/i18n/strings") as typeof import("../src/i18n/strings");
const { ES, TOPICS_ES } = require("../src/i18n/es") as typeof import("../src/i18n/es");
const practice = require("../src/progress/practice") as typeof import("../src/progress/practice");
const backup = require("../src/progress/backup") as typeof import("../src/progress/backup");
const prefs = require("../src/progress/preferences") as typeof import("../src/progress/preferences");
const { shuffleChoices } = require("../src/util") as typeof import("../src/util");
const { phrases } = require("../src/data/phrases") as typeof import("../src/data/phrases");
const { md, setColorScheme, themedStyles } = require("../src/theme") as typeof import("../src/theme");
const { matchScore, missingWords, isAcceptableReply } = speech;

test("scoring accepts the same sentence written differently", () => {
  for (const [target, heard] of [
    ["I'm ready to go.", "I am ready to go"],
    ["My appointment is at four thirty.", "my appointment is at 4:30"],
    ["I need to catch the number seven bus.", "I need to catch the number 7 bus"],
    ["Don’t worry!", "do not worry"],
  ]) {
    assert.equal(matchScore(target, heard), 1, target);
  }
});

test("scoring rejects other sentences and empty speech", () => {
  assert.ok(matchScore("Where is the train station?", "I like coffee") < 0.4);
  assert.equal(matchScore("Hello there", ""), 0);
});

test("missing words are shown as written in the sentence", () => {
  assert.deepEqual(missingWords("I'm calling to confirm.", "calling to"), ["I'm", "confirm"]);
});

test("replies match whole words only", () => {
  assert.equal(isAcceptableReply(["no"], "No, thank you.", "I don't know"), false);
  assert.equal(isAcceptableReply(["no"], "No, thank you.", "no thanks"), true);
  assert.equal(isAcceptableReply(["yes"], "Yes.", ""), false);
});

test("shuffled choices keep track of the answer", () => {
  for (let n = 0; n < 50; n++) {
    const c = shuffleChoices(["a", "b", "c"], 2);
    assert.equal(c.options[c.answer], "c");
  }
});

test("Korean and Spanish have every text, with the same placeholders", () => {
  const names = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, s] of Object.entries(STRINGS)) {
    assert.ok(s.ko.trim(), key);
    assert.equal(names(s.ko), names(s.en), key);
    assert.ok(ES[key as keyof typeof ES].trim(), key);
    assert.equal(names(ES[key as keyof typeof ES]), names(s.en), key);
  }
  for (const p of phrases) assert.ok(TOPICS_KO[p.topic] && TOPICS_ES[p.topic], p.topic);
  assert.equal(translate("percentCorrect", "en", { pct: 50 }), "50% correct");
});

test("recognition gives one final result or one error, then ends", () => {
  const run = (steps: (r: ReturnType<typeof speech.guardRecognition>) => void) => {
    const log: string[] = [];
    steps(
      speech.guardRecognition({
        onResult: (t, final) => log.push(final ? `final:${t}` : t),
        onError: (code) => log.push(`error:${code}`),
        onEnd: () => log.push("end"),
      })
    );
    return log;
  };
  // Two finals (some Android engines do this) used to skip a Talk Back step.
  assert.deepEqual(
    run((r) => { r.result("hi", false); r.result("hi there", true); r.result("hi there", true); r.end(); r.end(); }),
    ["hi", "final:hi there", "end"]
  );
  assert.deepEqual(run((r) => { r.result("hello", false); r.end(); }), ["hello", "final:hello", "end"]);
  assert.deepEqual(run((r) => { r.error("network"); r.end(); }), ["error:network", "end"]);
  assert.deepEqual(run((r) => { r.result("", true); r.end(); }), ["error:no-speech", "end"]);
  assert.deepEqual(run((r) => { r.cancel(); r.result("late", true); r.end(); }), []);
});

test("speech: sequence, interruption, double tap and a silent engine", async () => {
  await speech.initSpeech();
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const log: string[] = [];
    const play = () =>
      speech.speakSequence([{ text: "one" }, { text: "two", voice: "b" }], {
        gapMs: 400,
        onLine: (n) => log.push(`line${n}`),
        onDone: () => log.push("done"),
      });
    play();
    mock.timers.tick(50);
    spoken.at(-1).onend();
    mock.timers.tick(400);
    mock.timers.tick(50);
    assert.equal(spoken.at(-1).text, "two");
    assert.notEqual(spoken.at(-1).pitch, 1, "a second speaker sounds different on a one-voice device");
    spoken.at(-1).onend();
    mock.timers.tick(400);
    assert.deepEqual(log, ["line0", "line1", "done"]);

    // Leaving mid-sentence, or during the pause, must not start the next line.
    for (const leaveInPause of [false, true]) {
      log.length = 0;
      spoken = [];
      const cancel = play();
      mock.timers.tick(50);
      if (leaveInPause) spoken.at(-1).onend();
      cancel();
      mock.timers.tick(60000);
      assert.deepEqual([log, spoken.length], [["line0"], 1]);
    }

    spoken = [];
    speech.speak("hello");
    speech.speak("hello");
    mock.timers.tick(50);
    assert.equal(spoken.length, 1, "a double tap speaks once");

    let done = 0;
    speech.speak("hello", { onDone: () => done++ });
    mock.timers.tick(60000);
    assert.equal(done, 1, "an engine that never answers does not block the screen");
  } finally {
    mock.timers.reset();
  }
});

test("progress: boxes, due dates and the streak", async () => {
  const setNow = (day: number, hour: number, month = 9) => mock.timers.setTime(new Date(2026, month, day, hour).getTime());
  mock.timers.enable({ apis: ["Date"], now: new Date(2026, 9, 30, 20).getTime() });
  try {
    await store.initProgress();
    assert.equal(store.streakDays(), 0);
    await store.recordResult("p1", true);
    assert.deepEqual(store.dueIds(["p1", "p2"]), []);
    assert.deepEqual(store.newIds(["p1", "p2"]), ["p2"]);
    setNow(31, 21);
    assert.deepEqual(store.dueIds(["p1", "p2"]), ["p1"]);
    await store.recordActivity(); // practice without phrases counts too
    setNow(1, 9, 10); // the US clock change is on this day
    await store.recordResult("p1", false);
    assert.equal(store.getProgress("p1")?.box, 0);
    assert.equal(store.streakDays(), 3);
    setNow(2, 9, 10);
    assert.equal(store.streakDays(), 3, "not broken until a full day is missed");
    setNow(3, 9, 10);
    assert.equal(store.streakDays(), 0);
    assert.equal(JSON.parse(saved.get("et_activity_days_v1")!).length, 3);
  } finally {
    mock.timers.reset();
  }
});

test("light and dark: styles follow the scheme and text is readable (WCAG AA)", () => {
  const light = (hex: string) =>
    [1, 3, 5]
      .map((n) => parseInt(hex.slice(n, n + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, n) => sum + v * [0.2126, 0.7152, 0.0722][n], 0);
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const styles = themedStyles(() => ({ page: { color: md.colors.background } }));
  const seen = new Set<string>();
  for (const scheme of ["light", "dark"] as const) {
    setColorScheme(scheme);
    seen.add(styles.page.color);
    const c = md.colors;
    const card = md.elevation.level1;
    const pairs: [string, string, string][] = [
      ["onPrimary/primary", c.onPrimary, c.primary],
      ["onPrimary/tertiary", c.onPrimary, c.tertiary],
      ["onPrimaryContainer", c.onPrimaryContainer, c.primaryContainer],
      ["onSecondaryContainer", c.onSecondaryContainer, c.secondaryContainer],
      ["onTertiaryContainer", c.onTertiaryContainer, c.tertiaryContainer],
      ["onSurface/success", c.onSurface, c.successContainer],
      ["onSurface/error", c.onSurface, c.errorContainer],
      ["onSurface/variant", c.onSurface, c.surfaceVariant],
      ["onSurfaceVariant/variant", c.onSurfaceVariant, c.surfaceVariant],
      ...[c.background, c.surface, card].flatMap((bg): [string, string, string][] =>
        (["onSurface", "onSurfaceVariant", "primary", "success", "error"] as const).map((k) => [`${k} on ${bg}`, c[k], bg])
      ),
    ];
    for (const [name, fg, bg] of pairs) assert.ok(contrast(fg, bg) >= 4.5, `${scheme} ${name}: ${contrast(fg, bg).toFixed(2)}`);
  }
  setColorScheme("light");
  assert.equal(seen.size, 2);
});

test("mistakes: wrong answers come back until answered right", async () => {
  await practice.initMistakes();
  const [a, b] = practice.pickSession("listening", 2);
  await practice.noteAnswer("listening", a, true);
  assert.equal(practice.mistakeCount("listening"), 0);
  await practice.noteAnswer("listening", a, false);
  await practice.noteAnswer("listening", a, false);
  await practice.noteAnswer("listening", b, false);
  assert.equal(practice.mistakeCount("listening"), 2, "each listed once");
  assert.equal(practice.mistakeCount("dialog"), 0);
  await practice.initMistakes(); // as after closing the app
  await practice.noteAnswer("listening", a, true);
  assert.deepEqual(practice.pickSession("listening", 8, true), [b]);
  for (const mode of practice.PRACTICE_MODES) {
    const items = practice.pickSession(mode, 9999);
    for (const x of items) await practice.noteAnswer(mode, x as never, false);
    assert.equal(practice.mistakeCount(mode), items.length, `${mode}: every item has its own id`);
  }
});

test("daily goal: practice time is counted per day", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date(2027, 0, 5, 23, 50).getTime() });
  try {
    for (let n = 0; n < 25; n++) await store.addPracticeSeconds(5);
    assert.equal(store.practiceMinutesToday(), 2);
    mock.timers.setTime(new Date(2027, 0, 6, 0, 5).getTime());
    assert.equal(store.practiceMinutesToday(), 0);
  } finally {
    mock.timers.reset();
  }
});

test("backup: restores everything, and refuses other or damaged files", async () => {
  await prefs.setGoalMinutes(20);
  await store.recordResult("p7", true);
  const wrong = practice.mistakeCount("dialog");
  const file = await backup.makeBackup();
  await store.resetProgress();
  await prefs.setGoalMinutes(5);
  saved.set(practice.MISTAKES_KEY, "{}");
  await practice.initMistakes();
  assert.equal(store.getProgress("p7"), undefined);

  await backup.applyBackup(backup.readBackup(file)!);
  assert.equal(store.getProgress("p7")?.box, 1);
  assert.equal(prefs.getGoalMinutes(), 20);
  assert.equal(practice.mistakeCount("dialog"), wrong);

  const broken = JSON.parse(file);
  broken.data.et_progress_v1 = '{"p7":{"id":"p7","box":"high"}}';
  for (const bad of ["", "hello", "[]", '{"app":"other","data":{}}', JSON.stringify(broken)]) assert.equal(backup.readBackup(bad), null, bad);
  const extra = JSON.parse(file);
  extra.data.something_else = "x";
  assert.ok(!("something_else" in backup.readBackup(JSON.stringify(extra))!));
});
