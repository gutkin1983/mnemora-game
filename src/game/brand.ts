/**
 * MNEMORA brand system — single source for UI / store / marketing.
 * Identity guide: docs/BRAND_IDENTITY_MNEMORA.md
 */
import { GAME_IDENTITY } from "./config";

export const BRAND = {
  name: GAME_IDENTITY.title,
  nameShort: GAME_IDENTITY.titleShort,
  tagline: GAME_IDENTITY.tagline,
  fantasy: GAME_IDENTITY.fantasy,
  bundleId: GAME_IDENTITY.bundleId,
  version: GAME_IDENTITY.version,

  /** Core palette (matches styles.css @theme) */
  color: {
    bg: "#0c1210",
    surface: "#161f1c",
    surface2: "#1e2a26",
    fg: "#f2f5f0",
    muted: "#8fa096",
    /** Magenta — desire / fashion / premium */
    primary: "#e85d8c",
    /** Cyan — memory trail / Echo */
    accent: "#3dd9d4",
    /** Gold — reward / claim */
    gold: "#ffd166",
    success: "#3dff9a",
    danger: "#ff4d6d",
    border: "#2a3a34",
  },

  voice: {
    tone: ["confident", "fair", "kinetic", "memorable"],
    do: [
      "Short verbs: DASH · DRAFT · CLEAR · REMEMBER",
      "Second person: your run, your scar, your card",
      "Fairness language: cosmetics only, no energy wall",
    ],
    dont: [
      "Clone competitor names",
      "P2W flex copy",
      "Long lore walls on home",
    ],
  },

  assets: {
    markSvg: "/brand/mark.svg",
    wordmarkSvg: "/brand/wordmark.svg",
    lockupSvg: "/brand/lockup-horizontal.svg",
    markPng: "/brand/mark-512.png",
    appIcon: "/icons/app-icon-1024.png",
    appIconUi: "/ui/app-icon.png",
    featureGraphic: "/ui/feature-graphic.png",
    storeFrameDir: "/brand/store-frames/",
    motionEndcard: "/brand/motion-endcard.png",
  },

  type: {
    display: "Orbitron",
    body: "system-ui / Noto Sans",
    trackingDisplay: "0.08em–0.14em",
  },

  logoClearSpace: "0.5× mark height on all sides",
  minMarkPx: 32,
  minWordmarkPx: 120,
} as const;

export function brandCssVars(): Record<string, string> {
  const c = BRAND.color;
  return {
    "--color-bg": c.bg,
    "--color-surface": c.surface,
    "--color-surface-2": c.surface2,
    "--color-fg": c.fg,
    "--color-muted": c.muted,
    "--color-primary": c.primary,
    "--color-accent": c.accent,
    "--color-gold": c.gold,
    "--color-success": c.success,
    "--color-danger": c.danger,
    "--color-border": c.border,
  };
}
