/**
 * Growth rest pack · items 5–10 · MNEMORA v3.48.0
 * 5 Weapon MODE VFX+ · 6 Liveops density · 7 Chapter key art
 * 8 Modal QA / single CTA · 9 Crew Whisper · 10 Chapter OST stems
 */
import { track } from "../../lib/analytics";
import type { MetaSave, WeaponId } from "../types";
import { GAME_IDENTITY } from "../config";
import type { WeaponMode, WeaponModeId } from "./notArcheroP0";

export const GROWTH_REST = {
  version: "3.48.0",
  items: [
    "weapon_vfx_plus",
    "liveops_density",
    "chapter_keyart",
    "modal_cta_home",
    "crew_whisper",
    "chapter_ost",
  ] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * #5 Weapon fantasy — 2 new MODES + VFX profiles for all
 * ═══════════════════════════════════════════════════════════ */

export type ModeVfxPlus = {
  modeId: WeaponModeId | string;
  muzzleColor: string;
  impactColor: string;
  particleKind: "spark" | "ice" | "flame" | "heavy" | "arc" | "nova";
  screenFlash: number;
  juiceLabel: string;
};

/** Extra modes for late weapons */
export const EXTRA_WEAPON_MODES: Partial<Record<string, WeaponMode>> = {
  storm_bow: {
    id: "generic",
    verb: "ARC",
    tag: "Storm arcs",
    bulletScale: 1.0,
    speedMul: 1.0,
    knockback: 0.12,
    pierce: 1,
    homing: 0.15,
    spreadJitter: 0.03,
    trail: "line",
    secondaryEvery: 3,
    secondary: "shockwave",
  },
  plasma_orb: {
    id: "generic",
    verb: "NOVA",
    tag: "Orb nova",
    bulletScale: 1.35,
    speedMul: 0.78,
    knockback: 0.35,
    pierce: 0,
    homing: 0.25,
    spreadJitter: 0.01,
    trail: "flame",
    secondaryEvery: 2,
    secondary: "ember",
  },
};

export const MODE_VFX_PLUS: Record<string, ModeVfxPlus> = {
  rail_beam: {
    modeId: "rail_beam",
    muzzleColor: "#7dd3fc",
    impactColor: "#e0f2fe",
    particleKind: "spark",
    screenFlash: 0.08,
    juiceLabel: "BEAM HIT",
  },
  twin_stream: {
    modeId: "twin_stream",
    muzzleColor: "#a5f3fc",
    impactColor: "#67e8f9",
    particleKind: "spark",
    screenFlash: 0.04,
    juiceLabel: "STREAM",
  },
  vulcan_spray: {
    modeId: "vulcan_spray",
    muzzleColor: "#fbbf24",
    impactColor: "#f59e0b",
    particleKind: "flame",
    screenFlash: 0.03,
    juiceLabel: "SPRAY",
  },
  cryo_lock: {
    modeId: "cryo_lock",
    muzzleColor: "#bae6fd",
    impactColor: "#38bdf8",
    particleKind: "ice",
    screenFlash: 0.06,
    juiceLabel: "LOCK",
  },
  shard_blast: {
    modeId: "shard_blast",
    muzzleColor: "#fda4af",
    impactColor: "#fb7185",
    particleKind: "heavy",
    screenFlash: 0.1,
    juiceLabel: "BLAST",
  },
  cannon_pierce: {
    modeId: "cannon_pierce",
    muzzleColor: "#c4b5fd",
    impactColor: "#a78bfa",
    particleKind: "heavy",
    screenFlash: 0.12,
    juiceLabel: "PIERCE",
  },
  generic: {
    modeId: "generic",
    muzzleColor: "#3dd9d4",
    impactColor: "#e85d8c",
    particleKind: "nova",
    screenFlash: 0.05,
    juiceLabel: "HIT",
  },
  arc: {
    modeId: "generic",
    muzzleColor: "#fde047",
    impactColor: "#facc15",
    particleKind: "arc",
    screenFlash: 0.09,
    juiceLabel: "ARC",
  },
  nova: {
    modeId: "generic",
    muzzleColor: "#f0abfc",
    impactColor: "#e879f9",
    particleKind: "nova",
    screenFlash: 0.11,
    juiceLabel: "NOVA",
  },
};

export function modeVfxForWeapon(weaponId: string, modeId?: string): ModeVfxPlus {
  if (weaponId === "storm_bow" || modeId === "arc") return MODE_VFX_PLUS.arc!;
  if (weaponId === "plasma_orb" || modeId === "nova") return MODE_VFX_PLUS.nova!;
  const id = modeId || "generic";
  return MODE_VFX_PLUS[id] || MODE_VFX_PLUS.generic!;
}

/* ═══════════════════════════════════════════════════════════
 * #6 Liveops density — 3 events / week rolling
 * ═══════════════════════════════════════════════════════════ */

export type LiveopsEvent = {
  id: string;
  dayOfWeek: number; // 0=Sun .. 6=Sat
  title: string;
  blurb: string;
  reward: string;
  color: string;
  kind: "combat" | "fashion" | "boss" | "return" | "craft";
};

/** Fixed weekly cadence: 3 headline events */
export const WEEKLY_LIVEOPS: LiveopsEvent[] = [
  {
    id: "mon_crisis",
    dayOfWeek: 1,
    title: "Crisis Monday",
    blurb: "Rewrite rule active · 1.2× coins",
    reward: "₿ + coins",
    color: "#f87171",
    kind: "combat",
  },
  {
    id: "wed_fashion",
    dayOfWeek: 3,
    title: "Fashion Wednesday",
    blurb: "Runway bonus · equip any look",
    reward: "+5 ◆ look",
    color: "#e85d8c",
    kind: "fashion",
  },
  {
    id: "fri_boss",
    dayOfWeek: 5,
    title: "Boss Friday",
    blurb: "Boss Drill · double BP XP",
    reward: "BP ×2",
    color: "#ffd166",
    kind: "boss",
  },
];

/** Fill remaining weekdays with lighter hooks so calendar feels full */
export const WEEKLY_FILLERS: LiveopsEvent[] = [
  {
    id: "tue_echo",
    dayOfWeek: 2,
    title: "Echo Lab",
    blurb: "Dash mastery XP +25%",
    reward: "Mastery",
    color: "#3dd9d4",
    kind: "combat",
  },
  {
    id: "thu_scar",
    dayOfWeek: 4,
    title: "Scar Museum",
    blurb: "Show scars · soft coin drip",
    reward: "₿ drip",
    color: "#a78bfa",
    kind: "return",
  },
  {
    id: "sat_draft",
    dayOfWeek: 6,
    title: "Draft Saturday",
    blurb: "First pick is rare-weighted",
    reward: "Pity",
    color: "#34d399",
    kind: "craft",
  },
  {
    id: "sun_return",
    dayOfWeek: 0,
    title: "Sunday Return",
    blurb: "Comeback chest if missed a day",
    reward: "Chest",
    color: "#fbbf24",
    kind: "return",
  },
];

export function liveopsToday(now = new Date()): LiveopsEvent {
  const d = now.getDay();
  return (
    WEEKLY_LIVEOPS.find((e) => e.dayOfWeek === d) ||
    WEEKLY_FILLERS.find((e) => e.dayOfWeek === d) ||
    WEEKLY_LIVEOPS[0]!
  );
}

export function liveopsWeekBoard(): LiveopsEvent[] {
  const all = [...WEEKLY_LIVEOPS, ...WEEKLY_FILLERS].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  return all;
}

export function liveopsDensityLine(): string {
  return "3 headline events / week · fillers every day";
}

/* ═══════════════════════════════════════════════════════════
 * #7 Chapter key art — 5 biome posters (procedural canvas)
 * ═══════════════════════════════════════════════════════════ */

export type ChapterKeyArt = {
  id: string;
  name: string;
  biome: string;
  accent: string;
  sky: [string, string];
  ground: string;
  blurb: string;
};

export const CHAPTER_KEYART: ChapterKeyArt[] = [
  {
    id: "c1_meadow",
    name: "MEADOW GATE",
    biome: "meadow",
    accent: "#4ade80",
    sky: ["#0f1f18", "#1a3a2a"],
    ground: "#14532d",
    blurb: "Soft hills · first scars",
  },
  {
    id: "c2_frost",
    name: "FROST PEAK",
    biome: "frost",
    accent: "#7dd3fc",
    sky: ["#0c1929", "#1e3a5f"],
    ground: "#0e7490",
    blurb: "Ice winds · freeze lanes",
  },
  {
    id: "c3_sand",
    name: "DRYLANDS",
    biome: "sand",
    accent: "#fbbf24",
    sky: ["#1c1410", "#3d2a14"],
    ground: "#a16207",
    blurb: "Heat haze · charge lines",
  },
  {
    id: "c4_peak",
    name: "STORM PEAK",
    biome: "peak",
    accent: "#c4b5fd",
    sky: ["#15102a", "#2e1065"],
    ground: "#4c1d95",
    blurb: "Lightning · drone crowns",
  },
  {
    id: "c5_rift",
    name: "NEON RIFT",
    biome: "rift",
    accent: "#e85d8c",
    sky: ["#120818", "#2a0a24"],
    ground: "#831843",
    blurb: "Rift tears · final memory",
  },
];

export function chapterKeyArtForStage(stage: number): ChapterKeyArt {
  const idx = Math.min(4, Math.max(0, Math.floor((Math.max(1, stage) - 1) / 5)));
  return CHAPTER_KEYART[idx]!;
}

/** Paint poster; returns data URL */
export function paintChapterKeyArt(art: ChapterKeyArt, W = 720, H = 405): string {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, art.sky[0]);
  g.addColorStop(0.55, art.sky[1]);
  g.addColorStop(1, art.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // silhouette props
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * (W / 6);
    const h = 40 + (i % 3) * 28;
    ctx.fillRect(x, H - h - 30, 36 + (i % 2) * 20, h);
  }
  // neon horizon
  ctx.strokeStyle = art.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, H * 0.62 + Math.sin(x * 0.02) * 8);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = art.accent;
  ctx.font = "800 22px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title, 28, 40);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 42px Orbitron, system-ui, sans-serif";
  ctx.fillText(art.name, 28, 95);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(art.blurb, 28, 130);
  ctx.fillStyle = art.accent;
  ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText(art.biome.toUpperCase() + " · KEY ART", 28, H - 24);

  return c.toDataURL("image/jpeg", 0.85);
}

const KEYART_CACHE = new Map<string, string>();

export function getChapterKeyArtUrl(stage: number): string {
  const art = chapterKeyArtForStage(stage);
  if (KEYART_CACHE.has(art.id)) return KEYART_CACHE.get(art.id)!;
  try {
    const url = paintChapterKeyArt(art);
    KEYART_CACHE.set(art.id, url);
    return url;
  } catch {
    return "";
  }
}

/* ═══════════════════════════════════════════════════════════
 * #8 Modal QA — single primary CTA on home rules
 * ═══════════════════════════════════════════════════════════ */

export const HOME_CTA = {
  primary: "PLAY",
  secondaryMax: 2,
  rules: [
    "One primary CTA: PLAY",
    "SHOP / HANGAR secondary only",
    "No stacked mon modal over FTUE if run ready",
    "Liveops is chip not blocking modal",
  ],
} as const;

export function homeCtaPriority(opts: {
  hasPendingClaim: boolean;
  hasStarter: boolean;
  ftueActive: boolean;
}): "play" | "claim" | "ftue" {
  if (opts.ftueActive) return "ftue";
  if (opts.hasPendingClaim) return "claim";
  return "play";
}

/* ═══════════════════════════════════════════════════════════
 * #9 Crew Whisper — async tip 1/day (not chat)
 * ═══════════════════════════════════════════════════════════ */

export type CrewWhisper = {
  id: string;
  from: string;
  line: string;
  stageHint: number;
};

const WHISPERS: CrewWhisper[] = [
  { id: "w1", from: "Pilot Kade", line: "Stage 3 · hug the left wall on first volley", stageHint: 3 },
  { id: "w2", from: "Echo-7", line: "Dash through the pack — ghost cleans trail", stageHint: 2 },
  { id: "w3", from: "Ronin", line: "Boss ring: side-step, never backpedal into edge", stageHint: 5 },
  { id: "w4", from: "Nova", line: "Medkit before elite room — not after the hit", stageHint: 4 },
  { id: "w5", from: "Mira", line: "Fashion Wednesday: equip look before claim", stageHint: 1 },
  { id: "w6", from: "Ghost", line: "Nemesis spawns near your death stage — ready dash", stageHint: 2 },
  { id: "w7", from: "Vesper", line: "Cryo LOCK melts armored elites if you kite", stageHint: 6 },
  { id: "w8", from: "Ash", line: "Second Wind is once — save it past mid-room", stageHint: 3 },
];

const WHISPER_KEY = "mnemora_crew_whisper_v1";

export function todaysWhisper(now = new Date()): CrewWhisper {
  const day = Math.floor(now.getTime() / 86400000);
  return WHISPERS[day % WHISPERS.length]!;
}

export function loadWhisperSeen(): string {
  try {
    return localStorage.getItem(WHISPER_KEY) || "";
  } catch {
    return "";
  }
}

export function markWhisperSeen(dayKey: string): void {
  try {
    localStorage.setItem(WHISPER_KEY, dayKey);
  } catch {
    /* */
  }
}

export function whisperDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function shouldShowWhisper(now = new Date()): boolean {
  return loadWhisperSeen() !== whisperDayKey(now);
}

export function claimWhisper(): CrewWhisper {
  const w = todaysWhisper();
  markWhisperSeen(whisperDayKey());
  track("crew_whisper_view", { id: w.id, from: w.from });
  return w;
}

/* ═══════════════════════════════════════════════════════════
 * #10 Chapter OST stems — crossfade profiles
 * ═══════════════════════════════════════════════════════════ */

export type OstStem = {
  id: string;
  chapter: number;
  label: string;
  /** WebAudio-ish params for existing music layer */
  bpm: number;
  intensity: number;
  mode: "explore" | "combat" | "boss" | "title";
  filterHz: number;
  padColor: string;
};

export const CHAPTER_OST: OstStem[] = [
  { id: "ost_meadow", chapter: 1, label: "Meadow Pulse", bpm: 96, intensity: 0.35, mode: "explore", filterHz: 2400, padColor: "#4ade80" },
  { id: "ost_frost", chapter: 2, label: "Frost Lattice", bpm: 104, intensity: 0.42, mode: "combat", filterHz: 1800, padColor: "#7dd3fc" },
  { id: "ost_sand", chapter: 3, label: "Dryland Drive", bpm: 112, intensity: 0.5, mode: "combat", filterHz: 2200, padColor: "#fbbf24" },
  { id: "ost_peak", chapter: 4, label: "Peak Storm", bpm: 120, intensity: 0.62, mode: "boss", filterHz: 1600, padColor: "#c4b5fd" },
  { id: "ost_rift", chapter: 5, label: "Rift Memory", bpm: 128, intensity: 0.72, mode: "boss", filterHz: 1400, padColor: "#e85d8c" },
];

export function ostForStage(stage: number): OstStem {
  const ch = Math.min(5, Math.max(1, Math.ceil(Math.max(1, stage) / 5)));
  return CHAPTER_OST[ch - 1]!;
}

export function applyOstStemToMusic(
  stem: OstStem,
  api: {
    setMusicMode?: (m: "boss" | "hub" | "combat" | "victory" | "tense") => void;
    setMusicIntensity?: (n: number) => void;
  },
): void {
  try {
    const mode: "boss" | "hub" | "combat" | "victory" | "tense" =
      stem.mode === "boss" ? "boss" : stem.mode === "title" ? "hub" : "combat";
    api.setMusicMode?.(mode);
    api.setMusicIntensity?.(stem.intensity);
    track("ost_stem", { id: stem.id, chapter: stem.chapter });
  } catch {
    /* */
  }
}

export function growthRestPanel(): string {
  const e = liveopsToday();
  const w = todaysWhisper();
  return [
    `GROWTH REST ${GROWTH_REST.version}`,
    `liveops ${e.title}`,
    `whisper ${w.from}`,
    `ost stems ${CHAPTER_OST.length}`,
    `keyart ${CHAPTER_KEYART.length}`,
    `modes+ ${Object.keys(EXTRA_WEAPON_MODES).join(",")}`,
  ].join("\n");
}


/** Register extra modes for modeForWeapon (no import cycle) */
try {
  (globalThis as unknown as { __EXTRA_WEAPON_MODES?: typeof EXTRA_WEAPON_MODES }).__EXTRA_WEAPON_MODES = EXTRA_WEAPON_MODES;
} catch { /* */ }
