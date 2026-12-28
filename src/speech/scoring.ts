/**
 * Pure text comparison used to check spoken / typed answers.
 * No React Native imports, so `npm test` can exercise it directly.
 */

// Speech recognizers freely switch between contracted/expanded forms and digits/words,
// so both sides are reduced to one canonical form before comparing.
const CONTRACTIONS: Record<string, string> = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
  "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
  "what's": "what is", "where's": "where is", "there's": "there is", "here's": "here is",
  "who's": "who is", "how's": "how is",
  "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will",
  "he'll": "he will", "she'll": "she will", "it'll": "it will", "that'll": "that will",
  "i'd": "i would", "you'd": "you would", "we'd": "we would", "they'd": "they would",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "cannot",
  "won't": "will not", "isn't": "is not", "aren't": "are not", "wasn't": "was not",
  "weren't": "were not", "haven't": "have not", "hasn't": "has not", "couldn't": "could not",
  "wouldn't": "would not", "shouldn't": "should not", "let's": "let us",
};

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberToWords(digits: string): string {
  const n = Number(digits);
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : "");
  return digits;
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b[a-z]+'[a-z]+\b/g, (w) => CONTRACTIONS[w] ?? w.replace("'", ""))
    .replace(/\bcan not\b/g, "cannot")
    .replace(/\b(\d{1,2}):00\b/g, "$1")
    .replace(/\d+/g, (n) => ` ${numberToWords(n)} `)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s: string): string[] {
  const n = normalize(s);
  return n ? n.split(" ") : [];
}

/** Share of the target's words heard, in order (longest common subsequence), 0..1. */
export function matchScore(target: string, spoken: string): number {
  const t = tokens(target);
  const s = tokens(spoken);
  if (t.length === 0) return 0;
  let prev = new Array<number>(s.length + 1).fill(0);
  for (const word of t) {
    const row = [0];
    for (let j = 1; j <= s.length; j++) {
      row[j] = word === s[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], row[j - 1]);
    }
    prev = row;
  }
  return prev[s.length] / t.length;
}

/** Score at which a spoken sentence counts as correct. */
export const PASS_SCORE = 0.7;

/** Words of the target that were not heard, spelled as the learner sees them. */
export function missingWords(target: string, spoken: string): string[] {
  const heard = new Set(tokens(spoken));
  const missing: string[] = [];
  for (const raw of target.split(/\s+/)) {
    if (tokens(raw).every((w) => heard.has(w))) continue;
    const word = raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (word && !missing.includes(word)) missing.push(word);
  }
  return missing;
}

/**
 * Is this a fitting reply? True when it contains one of the accepted phrases as
 * whole words ("no" must not match inside "know"), or is close to the example.
 */
export function isAcceptableReply(accept: string[], example: string, said: string): boolean {
  const n = ` ${normalize(said)} `;
  if (n.trim() === "") return false;
  return accept.some((a) => n.includes(` ${normalize(a)} `)) || matchScore(example, said) >= PASS_SCORE;
}
