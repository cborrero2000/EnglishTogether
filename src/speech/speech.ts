import { stopRecordingPlayback } from "./recording";
import { Platform } from "react-native";
import * as Speech from "expo-speech";
import { getItem, setItem } from "../progress/storage";

const VOICE_KEY = "et_voice";
// Incremented on every speak/stop so a delayed speak from an earlier tap is dropped
// (fast double-taps used to play the sentence twice).
let speakToken = 0;
const DEFAULT_RATE = 0.97;

/* ================================================================== */
/*  TEXT TO SPEECH                                                     */
/*  Goal: sound as natural as the device allows by choosing the best   */
/*  available "neural / natural" voice instead of the robotic default. */
/* ================================================================== */

export type VoiceInfo = {
  id: string; // identifier we pass back to speak()
  name: string; // friendly name shown in the picker
  lang: string;
  natural: boolean; // true for neural / enhanced / online voices
  gender: "f" | "m" | "?";
};

let webVoices: SpeechSynthesisVoice[] = [];
let nativeVoices: Speech.Voice[] = [];
let autoVoiceA: string | null = null; // best voice (primary)
let autoVoiceB: string | null = null; // a different voice, for dialog variety
let userVoiceId: string | null = null; // manual override (null = automatic)
let ready = false;

const NEURAL = /natural|neural|enhanced|premium|online/i;
const NICE = /google|siri|aria|jenny|guy|davis|libby|sonia|emma|ava|michelle|christopher|eric|jane|nancy|samantha|alex|daniel|karen|tessa|fiona|moira/i;
const FEMALE = /aria|jenny|zira|libby|sonia|emma|ava|michelle|samantha|karen|tessa|fiona|moira|nancy|jane|hazel|susan|female|woman|\bf\b/i;
const MALE = /guy|davis|david|mark|christopher|eric|tony|brian|james|george|daniel|alex|male|\bman\b/i;

/* ---------- web voice handling ---------- */

function scoreWeb(v: SpeechSynthesisVoice): number {
  let s = 0;
  const n = v.name.toLowerCase();
  if (NEURAL.test(n)) s += 200;
  if (/google/.test(n)) s += 90;
  if (v.localService === false) s += 70;
  if (NICE.test(n)) s += 40;
  if (/en[-_]us/i.test(v.lang)) s += 15;
  if (/^en/i.test(v.lang)) s += 10;
  if (/david|mark/.test(n)) s -= 8; // the classic robotic defaults
  return s;
}

// Google's Android voices only expose codes such as "en-us-x-tpf-local".
const GOOGLE_FEMALE = /-x-(sfg|tpf|tpc|iob|iog|gba|gbc|gbg|aua|auc|ena|enc)\b/i;
const GOOGLE_MALE = /-x-(tpd|iol|iom|gbb|gbd|rjs|aub|aud|ene|end)\b/i;

function gender(name: string): "f" | "m" | "?" {
  // Samsung: "en-US-SMTf00" / "en-US-SMTm00"
  if (/SMTf/i.test(name) || GOOGLE_FEMALE.test(name)) return "f";
  if (/SMTm/i.test(name) || GOOGLE_MALE.test(name)) return "m";
  if (FEMALE.test(name)) return "f";
  if (MALE.test(name)) return "m";
  return "?";
}

function autoPickWeb() {
  const english = webVoices.filter((v) => /^en/i.test(v.lang));
  const pool = (english.length ? english : webVoices).slice();
  pool.sort((a, b) => scoreWeb(b) - scoreWeb(a));
  if (pool.length === 0) return;
  autoVoiceA = pool[0].voiceURI;
  // Pick B: prefer a different gender than A for natural-sounding dialogs.
  const gA = gender(pool[0].name);
  const diff = pool.find((v) => v.voiceURI !== autoVoiceA && gender(v.name) !== gA && gender(v.name) !== "?");
  autoVoiceB = (diff || pool[1] || pool[0]).voiceURI;
}

function loadWebVoices(): Promise<void> {
  return new Promise((resolve) => {
    const synth = (globalThis as any).speechSynthesis as SpeechSynthesis | undefined;
    if (!synth) return resolve();
    const grab = () => {
      const v = synth.getVoices();
      if (v.length) {
        webVoices = v;
        autoPickWeb();
        resolve();
      }
    };
    const existing = synth.getVoices();
    if (existing.length) {
      webVoices = existing;
      autoPickWeb();
      return resolve();
    }
    synth.onvoiceschanged = grab;
    // Safety net: some browsers never fire the event, or have no voices at all.
    setTimeout(() => {
      grab();
      resolve();
    }, 1200);
  });
}

/* ---------- native voice handling ---------- */

async function loadNativeVoices() {
  try {
    nativeVoices = await Speech.getAvailableVoicesAsync();
  } catch {
    nativeVoices = [];
  }
  const english = nativeVoices.filter((v) => (v.language || "").toLowerCase().startsWith("en"));
  const score = (v: Speech.Voice) => {
    let s = 0;
    if (v.quality === Speech.VoiceQuality.Enhanced) s += 100;
    if (NEURAL.test(v.name || "") || NEURAL.test(v.identifier || "")) s += 120;
    if (NICE.test(v.name || "")) s += 30;
    if ((v.language || "").toLowerCase().startsWith("en-us")) s += 10;
    return s;
  };
  const pool = english.slice().sort((a, b) => score(b) - score(a));
  if (pool.length) {
    autoVoiceA = pool[0].identifier;
    const gA = gender(pool[0].name || pool[0].identifier);
    const diff = pool.find(
      (v) => v.identifier !== autoVoiceA && gender(v.name || v.identifier) !== gA && gender(v.name || v.identifier) !== "?"
    );
    autoVoiceB = (diff || pool[1] || pool[0]).identifier;
  }
}

/* ---------- public init + voice selection ---------- */

export async function initSpeech(): Promise<void> {
  if (ready) return;
  // restore saved choice (localStorage on web, AsyncStorage on phone/tablet)
  try {
    userVoiceId = (await getItem(VOICE_KEY)) || null;
  } catch {}
  if (Platform.OS === "web") await loadWebVoices();
  else await loadNativeVoices();
  ready = true;
}

/** English voices available on this device, for the picker UI. */
export function listVoices(): VoiceInfo[] {
  if (Platform.OS === "web") {
    return webVoices
      .filter((v) => /^en/i.test(v.lang))
      .map((v) => ({ id: v.voiceURI, name: v.name, lang: v.lang, natural: NEURAL.test(v.name) || v.localService === false, gender: gender(v.name) }))
      .sort((a, b) => Number(b.natural) - Number(a.natural) || a.name.localeCompare(b.name));
  }
  return nativeVoices
    .filter((v) => (v.language || "").toLowerCase().startsWith("en"))
    .map((v) => ({
      id: v.identifier,
      name: v.name || v.identifier,
      lang: v.language || "en",
      natural: v.quality === Speech.VoiceQuality.Enhanced || NEURAL.test(v.name || ""),
      gender: gender(v.name || v.identifier),
    }))
    .sort((a, b) => Number(b.natural) - Number(a.natural) || a.name.localeCompare(b.name));
}

export function getPreferredVoiceId(): string | null {
  return userVoiceId; // null means "automatic best"
}

export function setPreferredVoiceId(id: string | null) {
  userVoiceId = id;
  setItem(VOICE_KEY, id ?? "").catch(() => {});
}

/** Whether this device offers at least one genuinely natural voice. */
export function hasNaturalVoice(): boolean {
  return listVoices().some((v) => v.natural);
}

function resolveVoiceId(which: "a" | "b" | undefined): string | null {
  if (userVoiceId) {
    // Honor the user's pick for the main speaker; keep variety for "b".
    if (which === "b") return autoVoiceB && autoVoiceB !== userVoiceId ? autoVoiceB : userVoiceId;
    return userVoiceId;
  }
  return which === "b" ? autoVoiceB ?? autoVoiceA : autoVoiceA;
}

/* ---------- speak ---------- */

export type SpeakOpts = {
  rate?: number;
  voice?: "a" | "b"; // "a" = main speaker, "b" = the other person in a dialog
  voiceId?: string; // explicit voice (used by the picker's "Try it")
  onDone?: () => void; // finished by itself; not called when interrupted
};

export function speak(text: string, opts?: SpeakOpts) {
  const token = ++speakToken;
  let finished = false;
  // onDone runs exactly once, and only if nothing else spoke or stopped speech since.
  // Otherwise leaving a dialog mid-sentence would start its next line on the new screen.
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    if (token === speakToken) opts?.onDone?.();
  };
  // If the engine never reports back (no engine, no network voice), move on anyway
  // so the screen waiting for the sentence to end does not get stuck.
  const rate = opts?.rate ?? DEFAULT_RATE;
  const watchdog = setTimeout(finish, 5000 + (text.length * 130) / rate);
  if (Platform.OS === "web") speakWeb(text, token, finish, opts);
  else speakNative(text, token, finish, opts);
}

/**
 * Speak several lines one after another with a short pause between them.
 * Returns a function that stops everything, including a pause in progress.
 */
export function speakSequence(
  lines: { text: string; voice?: "a" | "b" }[],
  opts: { gapMs: number; onLine: (index: number) => void; onDone: () => void }
): () => void {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const play = (index: number) => {
    if (cancelled) return;
    if (index >= lines.length) return opts.onDone();
    opts.onLine(index);
    speak(lines[index].text, {
      voice: lines[index].voice,
      onDone: () => {
        timer = setTimeout(() => play(index + 1), opts.gapMs);
      },
    });
  };
  play(0);
  return () => {
    cancelled = true;
    clearTimeout(timer);
    stopSpeaking();
  };
}

/** When the device has a single voice, raise the pitch so "b" still sounds like someone else. */
function pitchFor(opts?: SpeakOpts): number {
  return opts?.voice === "b" && !opts.voiceId && resolveVoiceId("b") === resolveVoiceId("a") ? 1.2 : 1.0;
}

function speakWeb(text: string, token: number, finish: () => void, opts?: SpeakOpts) {
  const synth = (globalThis as any).speechSynthesis as SpeechSynthesis | undefined;
  if (!synth) {
    setTimeout(finish, 0);
    return;
  }

  // Always cancel first to clear any queued utterances.
  synth.cancel();

  // Chrome bug: after cancel(), the synthesis engine can get stuck in a "paused"
  // state where subsequent speak() calls are silently dropped. Resuming it first
  // and giving it a short tick to settle prevents this.
  if (synth.paused) synth.resume();

  setTimeout(() => {
    if (token !== speakToken) return;
    // Re-resolve the voice inside the timeout in case voices reloaded.
    const id = opts?.voiceId ?? resolveVoiceId(opts?.voice);
    const v = id ? webVoices.find((x) => x.voiceURI === id) : null;
    const u = new (globalThis as any).SpeechSynthesisUtterance(text) as SpeechSynthesisUtterance;
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else {
      u.lang = "en-US";
    }
    u.rate = opts?.rate ?? DEFAULT_RATE;
    u.pitch = pitchFor(opts);
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  }, 50);
}

function speakNative(text: string, token: number, finish: () => void, opts?: SpeakOpts) {
  // On Android, Speech.stop() is asynchronous — speaking immediately after it makes
  // the engine silently drop the sentence. 100ms lets it settle.
  Speech.stop();
  setTimeout(() => {
    if (token !== speakToken) return;
    const wanted = opts?.voiceId ?? resolveVoiceId(opts?.voice);
    // Ignore a saved voice that is no longer installed (e.g. the TTS engine was changed).
    const voice = nativeVoices.find((v) => v.identifier === wanted);
    Speech.speak(text, {
      language: voice?.language ?? "en-US",
      voice: voice?.identifier,
      rate: opts?.rate ?? DEFAULT_RATE,
      pitch: pitchFor(opts),
      onDone: finish,
      onStopped: finish,
      onError: finish,
    });
  }, 100);
}

export function stopSpeaking() {
  speakToken++; // cancel any speak still waiting on its settle delay
  stopRecordingPlayback();
  if (Platform.OS === "web") {
    const synth = (globalThis as any).speechSynthesis;
    if (synth) {
      synth.cancel();
      // Resume immediately after cancel so the engine stays ready for the next speak().
      if (synth.paused) synth.resume();
    }
  } else {
    Speech.stop();
  }
}

/* ================================================================== */
/*  SPEECH TO TEXT                                                     */
/*  Web: the browser's Web Speech API. Phone/tablet:                   */
/*  expo-speech-recognition. Screens use it through useRecognizer().   */
/* ================================================================== */

export type RecognitionHandle = {
  stop: () => void; // finish now and check what was said so far
  cancel: () => void; // throw it away; no more callbacks
};

export type RecognitionHandlers = {
  /** Interim results have isFinal=false. A final result arrives at most once and is never empty. */
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (code: string) => void;
  onEnd: () => void;
  /** Where the learner's own voice was saved. May arrive just after onEnd, or never. */
  onRecording?: (uri: string) => void;
};

/**
 * Engines differ: some send two final results, some end without any, some report
 * an error after a good result. This turns all of that into one final result OR
 * one error, followed by one end.
 */
export function guardRecognition(h: RecognitionHandlers) {
  let last = "";
  let settled = false;
  let closed = false;
  const settle = (errorCode: string) => {
    if (settled) return;
    settled = true;
    if (last) h.onResult(last, true);
    else h.onError(errorCode);
  };
  return {
    result(transcript: string, isFinal: boolean) {
      if (closed || settled) return;
      if (transcript) last = transcript;
      if (isFinal && last) settle("no-speech");
      else if (transcript) h.onResult(transcript, false);
    },
    error(code: string) {
      if (!closed) settle(code);
    },
    end() {
      if (closed) return;
      settle("no-speech");
      closed = true;
      h.onEnd();
    },
    cancel() {
      closed = true;
    },
  };
}

// Lazily load the native module so web bundling is never affected.
function nativeModule(): any | null {
  if (Platform.OS === "web") return null;
  try {
    return require("expo-speech-recognition").ExpoSpeechRecognitionModule ?? null;
  } catch {
    return null;
  }
}

export function isRecognitionAvailable(): boolean {
  if (Platform.OS === "web") {
    const w = globalThis as any;
    return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
  }
  try {
    return !!nativeModule()?.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export function startRecognition(handlers: RecognitionHandlers): RecognitionHandle | null {
  return Platform.OS === "web" ? startRecognitionWeb(handlers) : startRecognitionNative(handlers);
}

/* ---- native (phone / tablet) via expo-speech-recognition ---- */

// Some recognizers cannot work while the audio is also being saved. After one
// such failure the app stops saving, so checking speech always comes first.
let canRecord = true;
let silentTries = 0; // in a row, while saving: two mean the recognizer may not be hearing
const NOT_RECORDING_FAULT = ["no-speech", "speech-timeout", "network", "not-allowed"];
let dropRecordingListener: (() => void) | null = null;

function startRecognitionNative(handlers: RecognitionHandlers): RecognitionHandle | null {
  const M = nativeModule();
  if (!M) return null;
  const guard = guardRecognition(handlers);
  let requested = false; // start() was called for this session
  let started = false; // events belong to this session, not to one cancelled just before
  let stopped = false;

  const subs: { remove: () => void }[] = [];
  const close = () => {
    subs.forEach((s) => s.remove());
    subs.length = 0;
    guard.end();
  };

  dropRecordingListener?.();
  let recording = false;
  if (handlers.onRecording && canRecord) {
    try {
      recording = !!M.supportsRecording();
    } catch {}
  }
  if (recording) {
    // Kept apart from the others because the file can be ready after "end".
    const sub = M.addListener("audioend", (e: any) => {
      if (e?.uri) handlers.onRecording?.(e.uri);
    });
    dropRecordingListener = () => {
      sub.remove();
      dropRecordingListener = null;
    };
  }

  subs.push(M.addListener("start", () => { started = true; }));
  subs.push(
    M.addListener("result", (e: any) => {
      if (!started) return;
      silentTries = 0;
      guard.result((e?.results?.[0]?.transcript ?? "").trim(), !!e?.isFinal);
    })
  );
  subs.push(
    M.addListener("error", (e: any) => {
      if (!requested || e?.error === "aborted") return;
      started = true;
      if (recording && e?.error === "no-speech") silentTries++;
      if (recording && (silentTries > 1 || !NOT_RECORDING_FAULT.includes(e?.error))) canRecord = false;
      guard.error(e?.error || "unknown");
    })
  );
  subs.push(M.addListener("end", () => { if (started) close(); }));

  M.requestPermissionsAsync()
    .then((res: any) => {
      if (!res?.granted) guard.error("not-allowed");
      if (!res?.granted || stopped) return close();
      requested = true;
      M.start({
        lang: "en-US",
        interimResults: true,
        continuous: false,
        addsPunctuation: false,
        ...(recording && { recordingOptions: { persist: true, outputFileName: "attempt.wav" },
          // While saving, the library gives up after 2 seconds of silence, even
          // before the learner starts. This returns to the normal way of listening.
          androidIntentOptions: {
            EXTRA_SEGMENTED_SESSION: false,
            EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 6000,
            EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: 6000,
          },
        }),
      });
    })
    .catch(() => {
      guard.error("unknown");
      close();
    });

  return {
    stop: () => {
      stopped = true;
      if (requested) M.stop();
    },
    cancel: () => {
      stopped = true;
      guard.cancel();
      dropRecordingListener?.();
      close();
      if (requested) M.abort();
    },
  };
}

/* ---- web via the browser's Web Speech API ---- */
function startRecognitionWeb(handlers: RecognitionHandlers): RecognitionHandle | null {
  const w = globalThis as any;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const guard = guardRecognition(handlers);
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  rec.onresult = (event: any) => {
    let transcript = "";
    let isFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    guard.result(transcript.trim(), isFinal);
  };
  rec.onerror = (e: any) => guard.error(e?.error || "unknown");
  rec.onend = () => guard.end();

  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    stop: () => rec.stop(),
    cancel: () => {
      guard.cancel();
      rec.abort();
    },
  };
}

export { matchScore, missingWords, isAcceptableReply, PASS_SCORE } from "./scoring";
