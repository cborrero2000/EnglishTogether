/// <reference types="expo/types/metro-require" />
/**
 * The clips in assets/scenes, by file name. They are not on GitHub (see the
 * README there), so this can be empty: those scenes then show the drawn stage.
 */
const files = require.context("../../assets/scenes", false, /\.mp4$/);

/** What the player needs for a scene's `video` (a file name or a web address), or null when there is no such clip. */
export function sceneClip(video?: string): string | number | null {
  if (!video) return null;
  if (/^https?:/.test(video)) return video;
  const key = `./${video}`;
  return files.keys().includes(key) ? (files(key) as string | number) : null;
}
