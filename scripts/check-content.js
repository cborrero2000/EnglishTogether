// Checks all lesson content for mistakes a learner would hit. Run with: npm run check:content
import { listening } from "../src/data/listening";
import { speaking } from "../src/data/speaking";
import { dialogs } from "../src/data/dialogs";
import { conversations } from "../src/data/conversations";
import { scenes } from "../src/data/scenes";
import { phrases, distractorWords } from "../src/data/phrases";
import { classifyByLongestText } from "../src/data/level";
import { phraseMeaning } from "../src/data/meanings";
import { isAcceptableReply } from "../src/speech/scoring";

const problems = [];
const bad = (where, what) => problems.push(`${where}: ${what}`);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

function text(where, s) {
  if (typeof s !== "string" || !s.trim()) return bad(where, "empty text");
  if (s !== s.trim() || /\s{2,}/.test(s)) bad(where, `stray spaces: "${s}"`);
  if (/\b(\w+) \1\b/i.test(s) && !/\b(that that|had had|bye bye|no no|very very|one one)\b/i.test(s)) bad(where, `repeated word: "${s}"`);
}
function sentence(where, s) {
  text(where, s);
  if (!/[.!?…]["”’']?$/.test(s)) bad(where, `no end punctuation: "${s}"`);
  if (!/^["“‘']?[A-Z0-9]/.test(s)) bad(where, `no capital: "${s}"`);
}
function unique(where, list) {
  const seen = new Map();
  list.forEach((s, i) => {
    const k = norm(s);
    if (seen.has(k)) bad(`${where}[${i}]`, `duplicate of [${seen.get(k)}]: "${s}"`);
    else seen.set(k, i);
  });
}
function choices(where, options, answer) {
  if (options.length < 3) bad(where, `only ${options.length} options`);
  options.forEach((o, i) => text(`${where}.options[${i}]`, o));
  if (new Set(options.map(norm)).size !== options.length) bad(where, `two options are the same: ${JSON.stringify(options)}`);
  if (answer !== undefined && !(Number.isInteger(answer) && answer >= 0 && answer < options.length)) bad(where, `answer ${answer} is out of range`);
}

listening.forEach((x, i) => {
  const w = `listening[${i}]`;
  sentence(w, x.say);
  choices(w, x.options);
  if (!x.options.includes(x.say)) bad(w, `the spoken sentence is not an option: "${x.say}"`);
});
unique("listening", listening.map((x) => x.say));

speaking.forEach((x, i) => sentence(`speaking[${i}]`, x.text));
unique("speaking", speaking.map((x) => x.text));

for (const [name, list] of [["dialogs", dialogs], ["scenes", scenes]]) {
  list.forEach((x, i) => {
    const w = `${name}[${i}] ${x.title}`;
    text(w, x.title);
    if (!x.lines.length) bad(w, "no lines");
    x.lines.forEach((l, j) => { text(`${w} line ${j}`, l.speaker); sentence(`${w} line ${j}`, l.text); });
    sentence(`${w} question`, x.question);
    choices(w, x.options, x.answer);
  });
  unique(name, list.map((x) => x.title + " " + x.lines.map((l) => l.text).join(" ")));
}

conversations.forEach((c, i) => {
  if (!c.steps.length) bad(`conversations[${i}]`, "no steps");
  c.steps.forEach((s, j) => {
    const w = `conversations[${i}] ${c.title} step ${j}`;
    sentence(w, s.prompt);
    sentence(w, s.expect);
    if (!isAcceptableReply(s.accept, "", s.expect)) bad(w, `the suggested answer would be rejected: "${s.expect}" accept=${JSON.stringify(s.accept)}`);
  });
});

phrases.forEach((p) => { sentence(p.id, p.english); sentence(p.id, p.meaning); });
if (new Set(phrases.map((p) => p.id)).size !== phrases.length) bad("phrases", "duplicate id");
unique("phrases", phrases.map((p) => p.english));
unique("phrase meanings", phrases.map((p) => p.meaning));
for (const lang of ["ko", "es"]) {
  const seen = new Set();
  phrases.forEach((p) => {
    const m = phraseMeaning(p, lang);
    text(`${p.id} ${lang}`, m);
    if (m === p.meaning) bad(p.id, `no ${lang} meaning`);
    if (seen.has(m)) bad(p.id, `same ${lang} meaning as another phrase: "${m}"`);
    seen.add(m);
  });
}

const share = (list, get) => {
  const n = list.filter((x) => classifyByLongestText(get(x)) === "beginner").length;
  return `${list.length} items (${n} beginner, ${list.length - n} intermediate)`;
};
console.log("listening    ", share(listening, (x) => [x.say]));
console.log("speaking     ", share(speaking, (x) => [x.text]));
console.log("dialogs      ", share(dialogs, (x) => [...x.lines.map((l) => l.text), x.question]));
console.log("conversations", share(conversations, (x) => x.steps.flatMap((s) => [s.prompt, s.expect])));
console.log("scenes       ", share(scenes, (x) => [x.situation, ...x.lines.map((l) => l.text), x.question]));
console.log("phrases      ", `${phrases.length} items, ${distractorWords.length} extra words`);
for (const [name, list] of [["dialogs", dialogs], ["scenes", scenes]]) {
  console.log(`${name} answer positions`, [0, 1, 2, 3].map((n) => list.filter((x) => x.answer === n).length).join(" / "));
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n` + problems.join("\n"));
  process.exit(1);
}
console.log("\nContent OK");
