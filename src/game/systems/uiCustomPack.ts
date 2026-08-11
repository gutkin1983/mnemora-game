/**
 * UI Customization System · MNEMORA v3.57.0
 * Themes · density · accent · HUD scale · hand · a11y (motion / contrast)
 */
import type { MetaSave } from "../types";
import { track } from "../../lib/analytics";

export const UI_CUSTOM = {
  version: "3.57.0",
  codename: "ui-atelier",
} as const;

export type UiThemeId = "neon" | "meadow" | "midnight" | "high_contrast" | "soft_rose";
export type UiDensity = "cozy" | "compact" | "tactical";
export type UiHand = "right" | "left";
export type UiContrast = "standard" | "high";

export type UiCustomState = {
  theme: UiThemeId;
  density: UiDensity;
  accent: string;
  hudScale: number;
  hudCompact: boolean;
  hand: UiHand;
  reduceMotion: boolean;
  contrast: UiContrast;
  largeText: boolean;
  showFps: boolean;
};

export const UI_THEMES: Record<
  UiThemeId,
  {
    name: string;
    blurb: string;
    bg: string;
    surface: string;
    surface2: string;
    fg: string;
    muted: string;
    primary: string;
    accent: string;
    gold: string;
    border: string;
  }
> = {
  neon: {
    name: "Neon Tactical",
    blurb: "Default MNEMORA · cyan/rose",
    bg: "#0c1210",
    surface: "#161f1c",
    surface2: "#1e2a26",
    fg: "#f2f5f0",
    muted: "#8fa096",
    primary: "#e85d8c",
    accent: "#3dd9d4",
    gold: "#ffd166",
    border: "#2a3a34",
  },
  meadow: {
    name: "Meadow Calm",
    blurb: "Warm green · softer eyes",
    bg: "#0e1410",
    surface: "#18241c",
    surface2: "#223328",
    fg: "#eef6ee",
    muted: "#8aa892",
    primary: "#5ecf8a",
    accent: "#7ecbff",
    gold: "#e8c96a",
    border: "#2d4538",
  },
  midnight: {
    name: "Midnight Ops",
    blurb: "Deep blue · low glare",
    bg: "#0a0e16",
    surface: "#121826",
    surface2: "#1a2438",
    fg: "#e8eef8",
    muted: "#7a879c",
    primary: "#8b9cff",
    accent: "#5ce1e6",
    gold: "#f0c674",
    border: "#2a3548",
  },
  high_contrast: {
    name: "High Contrast",
    blurb: "Max readability",
    bg: "#000000",
    surface: "#121212",
    surface2: "#1c1c1c",
    fg: "#ffffff",
    muted: "#c8c8c8",
    primary: "#ff3d7f",
    accent: "#00ffe0",
    gold: "#ffe566",
    border: "#ffffff",
  },
  soft_rose: {
    name: "Soft Rose",
    blurb: "Fashion-forward · female-friendly",
    bg: "#120e12",
    surface: "#1c141a",
    surface2: "#281c26",
    fg: "#faf0f4",
    muted: "#a8909c",
    primary: "#f472b6",
    accent: "#c4b5fd",
    gold: "#fcd34d",
    border: "#3d2a36",
  },
};

export const UI_DENSITY: Record<UiDensity, { name: string; gap: string; pad: string; radius: string; fontScale: number }> = {
  cozy: { name: "Cozy", gap: "0.75rem", pad: "1rem", radius: "1.1rem", fontScale: 1.05 },
  compact: { name: "Compact", gap: "0.45rem", pad: "0.65rem", radius: "0.85rem", fontScale: 0.95 },
  tactical: { name: "Tactical", gap: "0.55rem", pad: "0.75rem", radius: "0.7rem", fontScale: 0.98 },
};

export const UI_ACCENTS = [
  { id: "cyan", hex: "#3dd9d4", label: "Cyan" },
  { id: "rose", hex: "#e85d8c", label: "Rose" },
  { id: "gold", hex: "#ffd166", label: "Gold" },
  { id: "violet", hex: "#a78bfa", label: "Violet" },
  { id: "lime", hex: "#84cc16", label: "Lime" },
  { id: "orange", hex: "#fb923c", label: "Orange" },
] as const;

export const HUD_SCALES = [0.85, 0.9, 1, 1.1, 1.2] as const;

const LS_KEY = "mnemora_ui_custom_v1";

export function defaultUiCustom(meta?: MetaSave): UiCustomState {
  return {
    theme: "neon",
    density: meta?.hudCompact ? "compact" : "cozy",
    accent: UI_THEMES.neon.accent,
    hudScale: meta?.hudScale ?? 1,
    hudCompact: !!meta?.hudCompact,
    hand: "right",
    reduceMotion: false,
    contrast: "standard",
    largeText: false,
    showFps: false,
  };
}

export function loadUiCustom(meta?: MetaSave): UiCustomState {
  const base = defaultUiCustom(meta);
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<UiCustomState>;
      return {
        ...base,
        ...p,
        hudScale: meta?.hudScale ?? p.hudScale ?? base.hudScale,
        hudCompact: meta?.hudCompact ?? p.hudCompact ?? base.hudCompact,
        theme: (meta?.uiTheme as UiThemeId) || p.theme || base.theme,
        density: (meta?.uiDensity as UiDensity) || p.density || base.density,
        hand: (meta?.uiHand as UiHand) || p.hand || base.hand,
        reduceMotion: meta?.uiReduceMotion ?? p.reduceMotion ?? base.reduceMotion,
        largeText: meta?.uiLargeText ?? p.largeText ?? base.largeText,
        contrast: (meta?.uiContrast as UiContrast) || p.contrast || base.contrast,
        accent: meta?.uiAccent || p.accent || base.accent,
      };
    }
  } catch {
    /* */
  }
  return {
    ...base,
    theme: (meta?.uiTheme as UiThemeId) || base.theme,
    density: (meta?.uiDensity as UiDensity) || base.density,
    hand: (meta?.uiHand as UiHand) || base.hand,
    reduceMotion: meta?.uiReduceMotion ?? base.reduceMotion,
    largeText: meta?.uiLargeText ?? base.largeText,
    accent: meta?.uiAccent || base.accent,
  };
}

export function saveUiCustom(state: UiCustomState): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    /* */
  }
  track("ui_custom_save", {
    theme: state.theme,
    density: state.density,
    hand: state.hand,
    scale: state.hudScale,
    motion: state.reduceMotion ? 0 : 1,
  });
}

/** Apply CSS variables + data attributes on document root */
export function applyUiCustom(state: UiCustomState): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const theme = UI_THEMES[state.theme] || UI_THEMES.neon;
  const dens = UI_DENSITY[state.density] || UI_DENSITY.cozy;
  const accent = state.accent || theme.accent;

  root.style.setProperty("--color-bg", theme.bg);
  root.style.setProperty("--color-surface", theme.surface);
  root.style.setProperty("--color-surface-2", theme.surface2);
  root.style.setProperty("--color-fg", theme.fg);
  root.style.setProperty("--color-muted", theme.muted);
  root.style.setProperty("--color-primary", theme.primary);
  root.style.setProperty("--color-accent", accent);
  root.style.setProperty("--color-gold", theme.gold);
  root.style.setProperty("--color-border", theme.border);
  root.style.setProperty("--radius-card", dens.radius);
  root.style.setProperty("--ui-gap", dens.gap);
  root.style.setProperty("--ui-pad", dens.pad);
  root.style.setProperty("--ui-font-scale", String(dens.fontScale * (state.largeText ? 1.12 : 1)));
  root.style.setProperty("--hud-scale", String(state.hudScale));

  root.dataset.uiTheme = state.theme;
  root.dataset.uiDensity = state.density;
  root.dataset.uiHand = state.hand;
  root.dataset.uiMotion = state.reduceMotion ? "reduce" : "full";
  root.dataset.uiContrast = state.contrast;
  root.dataset.uiText = state.largeText ? "large" : "normal";

  if (state.contrast === "high" || state.theme === "high_contrast") {
    root.style.setProperty("--color-border", "#ffffff");
    root.style.setProperty("--color-muted", "#d0d0d0");
  }

  if (state.reduceMotion) {
    root.classList.add("ui-reduce-motion");
  } else {
    root.classList.remove("ui-reduce-motion");
  }

  saveUiCustom(state);
}

export function patchMetaFromUi(meta: MetaSave, state: UiCustomState): MetaSave {
  return {
    ...meta,
    hudScale: state.hudScale,
    hudCompact: state.density === "compact" || state.hudCompact,
    uiTheme: state.theme,
    uiDensity: state.density,
    uiHand: state.hand,
    uiAccent: state.accent,
    uiReduceMotion: state.reduceMotion,
    uiLargeText: state.largeText,
    uiContrast: state.contrast,
  };
}

export function uiCustomFromMeta(meta: MetaSave): UiCustomState {
  return loadUiCustom(meta);
}

export function cycleTheme(cur: UiThemeId): UiThemeId {
  const ids = Object.keys(UI_THEMES) as UiThemeId[];
  const i = ids.indexOf(cur);
  return ids[(i + 1) % ids.length]!;
}

export function previewThemeCss(id: UiThemeId): string {
  const t = UI_THEMES[id];
  return `linear-gradient(135deg, ${t.bg}, ${t.surface2})`;
}
