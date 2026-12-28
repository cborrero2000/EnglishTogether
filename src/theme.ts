/**
 * Material Design 3 (Material You) design tokens for English Together.
 *
 * RULE: Never use raw hex strings in components.
 *       Always import `md` from this file and reference md.colors.*, md.typescale.*, etc.
 *       Styles must be made with themedStyles() so they follow light and dark mode.
 */

import { Dimensions, Platform } from "react-native";

/* ─────────────────────────────────────────────────────────────
   MD3 COLOR ROLES  (light scheme)
   ───────────────────────────────────────────────────────────── */
const lightColors = {
  /* --- Primary --- */
  primary:            "#0E7C66",
  onPrimary:          "#FFFFFF",
  primaryContainer:   "#B2F2E0",
  onPrimaryContainer: "#00201A",

  /* --- Secondary --- */
  secondary:            "#4E8D7C",
  onSecondary:          "#FFFFFF",
  secondaryContainer:   "#CDEEE5",
  onSecondaryContainer: "#06201A",

  /* --- Tertiary (amber accent) --- */
  tertiary:            "#895D00",
  onTertiary:          "#FFFFFF",
  tertiaryContainer:   "#FFDEA5",
  onTertiaryContainer: "#2C1B00",

  /* --- Error --- */
  error:            "#BA1A1A",
  onError:          "#FFFFFF",
  errorContainer:   "#FFDAD6",
  onErrorContainer: "#410002",

  /* --- Success (non-standard MD3, added for feedback states) --- */
  success:            "#18703C",
  onSuccess:          "#FFFFFF",
  successContainer:   "#B8F0CD",
  onSuccessContainer: "#00210F",

  /* --- Extended: home tile accents (non-standard MD3) --- */
  accentPurple: "#6B48C8",
  accentBlue:   "#3F6FB0",

  /* --- Extended: media / video stage (always dark, any theme) --- */
  mediaBackground:   "#000000",
  mediaStage:        "#1F3A44",
  mediaFloor:        "#3A4A42",
  mediaAccent:       "#FFDEA5",
  mediaScrim:        "rgba(0,0,0,0.35)",
  onMedia:           "#FFFFFF",
  onMediaVariant:    "#B8C2C2",

  /* --- Surfaces --- */
  background:       "#F4F1EA",  // warm off-white page bg
  onBackground:     "#1E2A2A",
  surface:          "#FFFFFF",
  onSurface:        "#1E2A2A",
  surfaceVariant:   "#DBE5E2",
  onSurfaceVariant: "#3F4947",
  surfaceTint:      "#0E7C66",

  /* --- Outlines --- */
  outline:        "#6F7977",
  outlineVariant: "#BEC9C6",

  /* --- Inverse (snackbars, toasts) --- */
  inverseSurface:   "#2E3130",
  inverseOnSurface: "#EFF1EF",
  inversePrimary:   "#7FDCC5",

  /* --- Scrim & shadow --- */
  scrim:  "rgba(0,0,0,0.32)",
  shadow: "#000000",
};

/* ─────────────────────────────────────────────────────────────
   MD3 COLOR ROLES  (dark scheme)
   ───────────────────────────────────────────────────────────── */
const darkColors: typeof lightColors = {
  primary:            "#7FDCC5",
  onPrimary:          "#00382D",
  primaryContainer:   "#005142",
  onPrimaryContainer: "#B2F2E0",

  secondary:            "#B1CCC3",
  onSecondary:          "#1D352F",
  secondaryContainer:   "#334B45",
  onSecondaryContainer: "#CDEEE5",

  tertiary:            "#F5BE5C",
  onTertiary:          "#432C00",
  tertiaryContainer:   "#614000",
  onTertiaryContainer: "#FFDEA5",

  error:            "#FFB4AB",
  onError:          "#690005",
  errorContainer:   "#93000A",
  onErrorContainer: "#FFDAD6",

  success:            "#8FD8A8",
  onSuccess:          "#00391B",
  successContainer:   "#0B5229",
  onSuccessContainer: "#B8F0CD",

  accentPurple: "#CDBDFF",
  accentBlue:   "#A8C8FF",

  // The video stage is dark in both schemes.
  mediaBackground: lightColors.mediaBackground,
  mediaStage:      lightColors.mediaStage,
  mediaFloor:      lightColors.mediaFloor,
  mediaAccent:     lightColors.mediaAccent,
  mediaScrim:      lightColors.mediaScrim,
  onMedia:         lightColors.onMedia,
  onMediaVariant:  lightColors.onMediaVariant,

  background:       "#0F1513",
  onBackground:     "#DEE4E1",
  surface:          "#171D1B",
  onSurface:        "#DEE4E1",
  surfaceVariant:   "#3F4947",
  onSurfaceVariant: "#BEC9C6",
  surfaceTint:      "#7FDCC5",

  outline:        "#89938F",
  outlineVariant: "#3F4947",

  inverseSurface:   "#DEE4E1",
  inverseOnSurface: "#2E3130",
  inversePrimary:   "#0E7C66",

  scrim:  "rgba(0,0,0,0.6)",
  shadow: "#000000",
};

/** The active colors. setColorScheme() swaps the values in place. */
export const mdColors = { ...lightColors };

/* ─────────────────────────────────────────────────────────────
   MD3 TYPESCALE
   lineHeight = fontSize × 1.4 by default (override per token)
   ───────────────────────────────────────────────────────────── */
function scaled(base: number): number {
  return isLargeScreen() ? Math.round(base * 1.15) : base;
}

export const mdTypescale = {
  displayLarge:   { fontSize: scaled(57), lineHeight: scaled(64), fontWeight: "400" as const, letterSpacing: -0.25 },
  displayMedium:  { fontSize: scaled(45), lineHeight: scaled(52), fontWeight: "400" as const, letterSpacing: 0 },
  displaySmall:   { fontSize: scaled(36), lineHeight: scaled(44), fontWeight: "400" as const, letterSpacing: 0 },
  headlineLarge:  { fontSize: scaled(32), lineHeight: scaled(40), fontWeight: "700" as const, letterSpacing: 0 },
  headlineMedium: { fontSize: scaled(28), lineHeight: scaled(36), fontWeight: "700" as const, letterSpacing: 0 },
  headlineSmall:  { fontSize: scaled(24), lineHeight: scaled(32), fontWeight: "700" as const, letterSpacing: 0 },
  titleLarge:     { fontSize: scaled(22), lineHeight: scaled(28), fontWeight: "700" as const, letterSpacing: 0 },
  titleMedium:    { fontSize: scaled(16), lineHeight: scaled(24), fontWeight: "600" as const, letterSpacing: 0.15 },
  titleSmall:     { fontSize: scaled(14), lineHeight: scaled(20), fontWeight: "600" as const, letterSpacing: 0.1 },
  bodyLarge:      { fontSize: scaled(16), lineHeight: scaled(24), fontWeight: "400" as const, letterSpacing: 0.5 },
  bodyMedium:     { fontSize: scaled(14), lineHeight: scaled(20), fontWeight: "400" as const, letterSpacing: 0.25 },
  bodySmall:      { fontSize: scaled(12), lineHeight: scaled(16), fontWeight: "400" as const, letterSpacing: 0.4 },
  labelLarge:     { fontSize: scaled(14), lineHeight: scaled(20), fontWeight: "600" as const, letterSpacing: 0.1 },
  labelMedium:    { fontSize: scaled(12), lineHeight: scaled(16), fontWeight: "600" as const, letterSpacing: 0.5 },
  labelSmall:     { fontSize: scaled(11), lineHeight: scaled(16), fontWeight: "600" as const, letterSpacing: 0.5 },
};

/* ─────────────────────────────────────────────────────────────
   MD3 SHAPE TOKENS  (corner radius, dp)
   ───────────────────────────────────────────────────────────── */
export const mdShape = {
  none:       0,
  extraSmall: 4,
  small:      8,
  medium:     12,
  large:      16,
  extraLarge: 28,
  full:       9999,
};

/* ─────────────────────────────────────────────────────────────
   SPACING  (4dp grid)
   ───────────────────────────────────────────────────────────── */
export const mdSpacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  xxl:  32,
  xxxl: 48,
};

/* ─────────────────────────────────────────────────────────────
   ELEVATION  — MD3 tonal surface overlays
   Returns a surface color lightened by the overlay % for each level.
   In RN we implement this as a pre-computed background color.
   ───────────────────────────────────────────────────────────── */
const lightElevation = {
  level0: lightColors.surface,        // 0% overlay
  level1: "#EEF7F5",                  // 5% primary tint
  level2: "#E5F3F0",                  // 8%
  level3: "#D9EDE9",                  // 11%
  level4: "#D6EBE7",                  // 12%
  level5: "#CDE7E2",                  // 14%
};
const darkElevation: typeof lightElevation = {
  level0: darkColors.surface,
  level1: "#1B2623",
  level2: "#1F2C28",
  level3: "#22322D",
  level4: "#23342F",
  level5: "#253732",
};
export const mdElevation = { ...lightElevation };

/* ─────────────────────────────────────────────────────────────
   LIGHT / DARK
   ───────────────────────────────────────────────────────────── */
export type ColorScheme = "light" | "dark";
let activeScheme: ColorScheme = "light";

/** Switch every color token. App.tsx calls this while rendering, before its screens. */
export function setColorScheme(scheme: ColorScheme): void {
  if (scheme === activeScheme) return;
  activeScheme = scheme;
  Object.assign(mdColors, scheme === "dark" ? darkColors : lightColors);
  Object.assign(mdElevation, scheme === "dark" ? darkElevation : lightElevation);
}

/** Use in place of a bare StyleSheet.create: the styles are rebuilt when the scheme changes. */
export function themedStyles<T extends object>(make: () => T): T {
  let built: ColorScheme | null = null;
  let styles: T;
  return new Proxy({} as T, {
    get(_, key) {
      if (built !== activeScheme) {
        styles = make();
        built = activeScheme;
      }
      return styles[key as keyof T];
    },
  });
}

/* ─────────────────────────────────────────────────────────────
   RESPONSIVE HELPERS
   ───────────────────────────────────────────────────────────── */
export function isLargeScreen(): boolean {
  return Dimensions.get("window").width >= 700;
}

export function contentMaxWidth(): number | string {
  return isLargeScreen() ? 760 : "100%";
}

/* ─────────────────────────────────────────────────────────────
   TOUCH TARGETS  — MD3 minimum 48×48dp
   ───────────────────────────────────────────────────────────── */
export const mdTouchTarget = { minHeight: 48, minWidth: 48 };

/* ─────────────────────────────────────────────────────────────
   ANDROID RIPPLE  — attach to Pressable for MD3 pressed state
   ───────────────────────────────────────────────────────────── */
export function mdRipple(color: string = mdColors.onSurface) {
  return Platform.OS === "android"
    ? { color: color + "28", borderless: false } // 16% opacity
    : undefined;
}

/* ─────────────────────────────────────────────────────────────
   MAIN EXPORT  — the single object components import
   ───────────────────────────────────────────────────────────── */
export const md = {
  colors:    mdColors,
  typescale: mdTypescale,
  shape:     mdShape,
  spacing:   mdSpacing,
  elevation: mdElevation,
  touchTarget: mdTouchTarget,
  ripple:    mdRipple,
};

