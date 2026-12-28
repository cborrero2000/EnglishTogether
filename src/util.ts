/** Return a new array with the items randomly shuffled. */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Shuffle answer choices, keeping track of the right one. The content files list
 * the correct answer in a fixed spot, so without this learners can guess by position.
 */
export function shuffleChoices(options: string[], answer: number): { options: string[]; answer: number } {
  const shuffled = shuffle(options);
  return { options: shuffled, answer: shuffled.indexOf(options[answer]) };
}
