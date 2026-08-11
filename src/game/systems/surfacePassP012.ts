/**
 * Surface Pass P0+P1+P2 · Honest audit follow-through · v3.36
 * P0: brand surface, HUD compress, full weapon modes, UA kit
 * P1: hangar identity tilt, boss signature lines, crisis rule-rewrite, front choice
 * P2: 30d liveops calendar, audio leitmotif tags, content hooks
 */
import type { MetaSave } from "../types";

/** local mode shape (avoid circular import with notArcheroP0) */
export type WeaponMode = {
  id: string;
  verb: string;
  tag: string;
  bulletScale: number;
  speedMul: number;
  knockback: number;
  pierce: number;
  homing: number;
  spreadJitter: number;
  trail: "line" | "dots" | "flame" | "ice" | "spark" | "heavy";
  secondaryEvery: number;
  secondary: "none" | "shockwave" | "freeze_ring" | "ember" | "split_spark" | "rail_line";
};

export const SURFACE_PASS = {
  version: "3.36.0",
  fantasy: "The Run Remembers You",
  tagline: "Rooms adapt. Deaths become war cards. Power stays fair.",
  genrePublic: "adaptive room shooter", // original genre label
} as const;

/* ─── P0: Full weapon modes (entire roster) ─── */

export const FULL_WEAPON_MODES: Record<string, WeaponMode> = {
  pulse_rail: {
    id: "rail_beam",
    verb: "BEAM",
    tag: "Rail bolts",
    bulletScale: 1.05,
    speedMul: 1.12,
    knockback: 0.15,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.02,
    trail: "line",
    secondaryEvery: 4,
    secondary: "rail_line",
  },
  twin_blaster: {
    id: "twin_stream",
    verb: "STREAM",
    tag: "Dual stream",
    bulletScale: 0.85,
    speedMul: 1.05,
    knockback: 0.08,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.04,
    trail: "dots",
    secondaryEvery: 6,
    secondary: "split_spark",
  },
  vulcan_smg: {
    id: "vulcan_spray",
    verb: "SPRAY",
    tag: "Spray & pray",
    bulletScale: 0.72,
    speedMul: 0.95,
    knockback: 0.05,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.14,
    trail: "spark",
    secondaryEvery: 8,
    secondary: "ember",
  },
  cryo_lance: {
    id: "cryo_lock",
    verb: "LOCK",
    tag: "Ice lock-on",
    bulletScale: 1.1,
    speedMul: 0.88,
    knockback: 0.2,
    pierce: 0,
    homing: 0.55,
    spreadJitter: 0,
    trail: "ice",
    secondaryEvery: 3,
    secondary: "freeze_ring",
  },
  shard_shotgun: {
    id: "shard_blast",
    verb: "BLAST",
    tag: "Point blank",
    bulletScale: 0.9,
    speedMul: 0.9,
    knockback: 0.55,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.08,
    trail: "spark",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  rail_cannon: {
    id: "cannon_pierce",
    verb: "PIERCE",
    tag: "Heavy pierce",
    bulletScale: 1.35,
    speedMul: 1.25,
    knockback: 0.4,
    pierce: 2,
    homing: 0,
    spreadJitter: 0,
    trail: "heavy",
    secondaryEvery: 1,
    secondary: "rail_line",
  },
  acid_sprayer: {
    id: "generic",
    verb: "MELT",
    tag: "Poison cone",
    bulletScale: 0.95,
    speedMul: 0.92,
    knockback: 0.12,
    pierce: 0,
    homing: 0.1,
    spreadJitter: 0.06,
    trail: "flame",
    secondaryEvery: 3,
    secondary: "ember",
  },
  nova_scatter: {
    id: "generic",
    verb: "NOVA",
    tag: "Arc burn",
    bulletScale: 1.0,
    speedMul: 1.0,
    knockback: 0.22,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.05,
    trail: "flame",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  plasma_orb: {
    id: "generic",
    verb: "ORB",
    tag: "Fat seeker",
    bulletScale: 1.45,
    speedMul: 0.78,
    knockback: 0.35,
    pierce: 0,
    homing: 0.7,
    spreadJitter: 0,
    trail: "heavy",
    secondaryEvery: 2,
    secondary: "split_spark",
  },
  flame_jet: {
    id: "generic",
    verb: "BLAZE",
    tag: "Short melt",
    bulletScale: 0.88,
    speedMul: 0.85,
    knockback: 0.18,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.12,
    trail: "flame",
    secondaryEvery: 4,
    secondary: "ember",
  },
  thunder_rod: {
    id: "generic",
    verb: "BOLT",
    tag: "Triple chain",
    bulletScale: 1.05,
    speedMul: 1.18,
    knockback: 0.25,
    pierce: 1,
    homing: 0.15,
    spreadJitter: 0.03,
    trail: "spark",
    secondaryEvery: 3,
    secondary: "rail_line",
  },
  vortex_blade: {
    id: "generic",
    verb: "RETURN",
    tag: "Boomerang",
    bulletScale: 1.15,
    speedMul: 0.95,
    knockback: 0.45,
    pierce: 1,
    homing: 0.2,
    spreadJitter: 0,
    trail: "line",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  prism_beam: {
    id: "generic",
    verb: "PRISM",
    tag: "Rainbow pierce",
    bulletScale: 1.2,
    speedMul: 1.35,
    knockback: 0.3,
    pierce: 3,
    homing: 0,
    spreadJitter: 0,
    trail: "line",
    secondaryEvery: 1,
    secondary: "rail_line",
  },
  hex_drone: {
    id: "generic",
    verb: "DRONE",
    tag: "Orbit field",
    bulletScale: 0.8,
    speedMul: 0.9,
    knockback: 0.1,
    pierce: 0,
    homing: 0.4,
    spreadJitter: 0.05,
    trail: "dots",
    secondaryEvery: 5,
    secondary: "freeze_ring",
  },
  solar_bow: {
    id: "generic",
    verb: "SOLAR",
    tag: "Sun arrows",
    bulletScale: 1.15,
    speedMul: 1.15,
    knockback: 0.28,
    pierce: 1,
    homing: 0.1,
    spreadJitter: 0.02,
    trail: "flame",
    secondaryEvery: 2,
    secondary: "ember",
  },
};

export function surfaceModeForWeapon(id: string): WeaponMode {
  return (
    FULL_WEAPON_MODES[id] || {
      id: "generic",
      verb: "FIRE",
      tag: "Shot",
      bulletScale: 1,
      speedMul: 1,
      knockback: 0.1,
      pierce: 0,
      homing: 0,
      spreadJitter: 0.03,
      trail: "line",
      secondaryEvery: 5,
      secondary: "none",
    }
  );
}

/* ─── P0: UA creative kit (copy for ads) ─── */

export const UA_CREATIVES = [
  {
    id: "echo_dash",
    hook: "Dash leaves a second you that keeps shooting",
    cta: "ECHO DASH",
    beat: "0-3s dash · 3-6s ghost kills · 6-10s logo",
  },
  {
    id: "war_card",
    hook: "Every death is a shareable War Card",
    cta: "THE RUN REMEMBERS YOU",
    beat: "death · card slam · share",
  },
  {
    id: "fair_mon",
    hook: "No pay-to-win. Cosmetics only. Rooms adapt to you.",
    cta: "FAIR FIRE",
    beat: "shop honesty · combat skill · dossier",
  },
] as const;

/* ─── P1: Hangar combat soft-cap messaging ─── */

export const HANGAR_SURFACE = {
  /** Combat uses soft rank; UI explains identity > raw ATK */
  powerNote: "Combat power soft-capped · looks & kinetic win long-term",
  primaryTab: "dossier" as const,
  atkDeemphasize: true,
  kineticSinkLabel: "Spend ◆T on trails — not ATK",
};

/** Soft display ranks for hangar (honest) */
export function hangarDisplayNote(rank: number, combatCap = 6): string {
  if (rank <= combatCap) return `Combat rank ${rank}`;
  return `Display R${rank} · combat soft-cap R${combatCap}`;
}

/* ─── P1: Boss signature one-liners ─── */

export const BOSS_SIGNATURE: Record<string, { line: string; phase: string; sfx: string }> = {
  overlord: {
    line: "The meadow kneels. You won't.",
    phase: "CROWN SHOCK",
    sfx: "boss_overlord",
  },
  frost_titan: {
    line: "Ice remembers every step.",
    phase: "GLACIAL LOCK",
    sfx: "boss_frost",
  },
  sand_colossus: {
    line: "Dust eats the unready.",
    phase: "DUNE CHARGE",
    sfx: "boss_sand",
  },
  void_wraith: {
    line: "Blink. Bleed. Repeat.",
    phase: "RIFT MIRROR",
    sfx: "boss_void",
  },
  storm_king: {
    line: "Neon answers to no crown.",
    phase: "THRONE PULSE",
    sfx: "boss_storm",
  },
  magma_duke: {
    line: "Ash is just unfinished fire.",
    phase: "CORE ERUPT",
    sfx: "boss_magma",
  },
};

/* ─── P1: Front choice (branching) ─── */

export type FrontId = "meadow" | "peak" | "dunes" | "rift";

export const FRONTS: {
  id: FrontId;
  name: string;
  blurb: string;
  accent: string;
  stageBias: number;
  layoutHint: string;
}[] = [
  {
    id: "meadow",
    name: "GREEN FRONT",
    blurb: "Classic rooms · teach & climb",
    accent: "#4ade80",
    stageBias: 0,
    layoutHint: "courtyard",
  },
  {
    id: "peak",
    name: "PEAK FRONT",
    blurb: "Tight lanes · frost elites",
    accent: "#7dd3fc",
    stageBias: 5,
    layoutHint: "bridge",
  },
  {
    id: "dunes",
    name: "DUNE FRONT",
    blurb: "Open kiting · charge foes",
    accent: "#fbbf24",
    stageBias: 10,
    layoutHint: "open",
  },
  {
    id: "rift",
    name: "RIFT FRONT",
    blurb: "Hard rules · void pressure",
    accent: "#c084fc",
    stageBias: 15,
    layoutHint: "ring",
  },
];

export function frontForMeta(meta: MetaSave): (typeof FRONTS)[0] {
  const id = (meta.selectedFront as FrontId) || "meadow";
  return FRONTS.find((f) => f.id === id) || FRONTS[0]!;
}

export function pickFront(meta: MetaSave, frontId: FrontId): MetaSave {
  return { ...meta, selectedFront: frontId };
}

/* ─── P1/P2: Crisis rule-rewrite (not just HP) ─── */

export type RuleRewrite = {
  id: string;
  label: string;
  blurb: string;
  /** gameplay flags */
  noOrbit: boolean;
  doubleEcho: boolean;
  fogVision: boolean;
  weaponShuffle: boolean;
  ghostAllies: boolean;
  color: string;
};

export const RULE_REWRITES: RuleRewrite[] = [
  {
    id: "echo_law",
    label: "LAW · DOUBLE ECHO",
    blurb: "Every dash spawns twin echoes",
    noOrbit: false,
    doubleEcho: true,
    fogVision: false,
    weaponShuffle: false,
    ghostAllies: false,
    color: "#5cf2ff",
  },
  {
    id: "fog_war",
    label: "LAW · FOG OF WAR",
    blurb: "Tighter vision · read telegraphs",
    noOrbit: false,
    doubleEcho: false,
    fogVision: true,
    weaponShuffle: false,
    ghostAllies: false,
    color: "#94a3b8",
  },
  {
    id: "orbit_ban",
    label: "LAW · NO ORBITS",
    blurb: "Orbit builds disabled — reinvent",
    noOrbit: true,
    doubleEcho: false,
    fogVision: false,
    weaponShuffle: false,
    ghostAllies: false,
    color: "#f472b6",
  },
  {
    id: "arsenal_chaos",
    label: "LAW · ARSENAL SHUFFLE",
    blurb: "Weapon pool remix mid-run",
    noOrbit: false,
    doubleEcho: false,
    fogVision: false,
    weaponShuffle: true,
    ghostAllies: false,
    color: "#fbbf24",
  },
  {
    id: "ghost_pact",
    label: "LAW · GHOST PACT",
    blurb: "Death ghosts aid your clear",
    noOrbit: false,
    doubleEcho: false,
    fogVision: false,
    weaponShuffle: false,
    ghostAllies: true,
    color: "#a78bfa",
  },
];

export function weeklyRuleRewrite(now = new Date()): RuleRewrite {
  const week = Math.floor(now.getTime() / (7 * 86400000));
  return RULE_REWRITES[week % RULE_REWRITES.length]!;
}

/* ─── P2: 30-day liveops calendar ─── */

export type LiveopsDay = {
  day: number;
  title: string;
  kind: "login" | "crisis" | "fashion" | "boss" | "kinetic" | "hero";
  reward: string;
};

export function buildLiveops30(): LiveopsDay[] {
  const days: LiveopsDay[] = [];
  for (let d = 1; d <= 30; d++) {
    let kind: LiveopsDay["kind"] = "login";
    let title = "Daily charge";
    let reward = "+15⚡ +10₿";
    if (d % 7 === 0) {
      kind = "crisis";
      title = "Crisis weekend";
      reward = "Rule rewrite · +1 ◆T";
    } else if (d === 15) {
      kind = "hero";
      title = "HERO EVENT · Neon Ace";
      reward = "Featured skin trial + share card";
    } else if (d % 5 === 0) {
      kind = "boss";
      title = "Boss spotlight";
      reward = "Boss card XP + coins";
    } else if (d % 3 === 0) {
      kind = "fashion";
      title = "Look lab";
      reward = "Desire graph boost";
    } else if (d % 4 === 0) {
      kind = "kinetic";
      title = "Kinetic surge";
      reward = "+40⚡";
    }
    days.push({ day: d, title, kind, reward });
  }
  return days;
}

export function todayLiveops(dayIndex?: number): LiveopsDay {
  const cal = buildLiveops30();
  const d = ((dayIndex ?? new Date().getDate()) - 1) % 30;
  return cal[d]!;
}

/* ─── P2: Audio leitmotif tags (engine can sfx-route) ─── */

export const AUDIO_LEITMOTIF = {
  home: "motif_neon_home",
  meadow: "motif_meadow",
  peak: "motif_peak",
  dunes: "motif_dunes",
  rift: "motif_rift",
  boss: "motif_boss_threat",
  war_card: "motif_war_card",
  kinetic_mint: "motif_token_mint",
  echo_dash: "motif_echo",
} as const;

export function motifForBiome(biome?: string): string {
  const b = (biome || "").toLowerCase();
  if (b.includes("frost") || b.includes("peak") || b.includes("snow")) return AUDIO_LEITMOTIF.peak;
  if (b.includes("sand") || b.includes("dune") || b.includes("desert")) return AUDIO_LEITMOTIF.dunes;
  if (b.includes("void") || b.includes("rift") || b.includes("neon")) return AUDIO_LEITMOTIF.rift;
  if (b.includes("boss")) return AUDIO_LEITMOTIF.boss;
  return AUDIO_LEITMOTIF.meadow;
}
