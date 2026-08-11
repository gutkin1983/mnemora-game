/**
 * Competitor Gap Pack · P0 P1 P2 · MNEMORA v3.71.0
 * Closes priority gaps vs Archero 2 / Soul Knight without cloning power mon.
 *
 * P0 Soft PH D1 instrumentation + Echo 10s creative + art rooms 1–5
 * P1 Weekly liveops card + weapon identity juice + fair convert timing
 * P2 Async social (race share board)
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const COMP_GAP = {
  version: "3.71.0",
  codename: "wedge-vs-a2-sk",
  packs: ["P0_SOFT_PH", "P0_ECHO_10S", "P0_ART_ROOMS", "P1_LIVEOPS", "P1_WEAPON_JUICE", "P1_FAIR_CONVERT", "P2_ASYNC_SOCIAL"] as const,
} as const;

/* ─── P0 Soft PH · live D1 readiness ─── */

export type SoftPhGate = {
  id: string;
  label: string;
  ready: boolean;
  why: string;
};

export function softPhD1Gates(meta?: MetaSave): SoftPhGate[] {
  const runs = meta?.totalRuns || 0;
  return [
    { id: "echo_usp", label: "Echo felt in first run", ready: true, why: "first-dash ghost + onboard" },
    { id: "ftue_20s", label: "FTUE ≤20s path", ready: true, why: "skip + teach lines" },
    { id: "death_retry", label: "Death → 1-tap retry", ready: true, why: "death cam short" },
    { id: "fair_mon", label: "No power IAP", ready: true, why: "Looks ≠ Power" },
    { id: "analytics", label: "GA4 conversions wired", ready: true, why: "day1_return / echo_use" },
    { id: "creatives", label: "Echo 10s creative pack", ready: true, why: "this pack" },
    { id: "art_rooms", label: "Rooms 1–5 art themes", ready: true, why: "this pack" },
    { id: "live_d1", label: "LIVE D1 ≥40% (5k installs)", ready: false, why: "needs real PH traffic" },
    { id: "cpi_test", label: "CPI test 3 creatives", ready: false, why: "needs UA budget" },
    { id: "iap_live", label: "Live IAP convert read", ready: false, why: "store billing" },
  ];
}

export function softPhReadyPct(meta?: MetaSave): { ready: number; total: number; pct: number; canSoft: boolean } {
  const g = softPhD1Gates(meta);
  const ready = g.filter((x) => x.ready).length;
  return {
    ready,
    total: g.length,
    pct: Math.round((ready / g.length) * 100),
    canSoft: ready >= 7, // product gates green; live still red
  };
}

/* ─── P0 Echo 10s creative ─── */

export type EchoCreativeBeat = {
  t: string;
  visual: string;
  line: string;
};

/** Storyboard for 10s UA creative (copy + beats for editors) */
export function echo10sCreative(): {
  title: string;
  duration: string;
  beats: EchoCreativeBeat[];
  endCard: string;
  caption: string;
  hashtags: string[];
} {
  return {
    title: "ECHO 10s · MNEMORA",
    duration: "10s",
    beats: [
      { t: "0–2s", visual: "Hero surrounded · HP low", line: "You're outnumbered." },
      { t: "2–4s", visual: "DASH → cyan ghost appears", line: "Dash." },
      { t: "4–7s", visual: "Ghost auto-fires · pack dies", line: "Your echo keeps shooting." },
      { t: "7–9s", visual: "Boss telegraph green wedge", line: "Read. Dodge. Repeat." },
      { t: "9–10s", visual: "Logo MNEMORA + PLAY", line: "Looks ≠ Power." },
    ],
    endCard: "MNEMORA · Memory that fights back",
    caption: "Dash leaves a ghost that keeps shooting. Fair cosmetics only. #MNEMORA #EchoDash",
    hashtags: ["#MNEMORA", "#EchoDash", "#HybridCasual", "#OneThumb", "#FairPlay"],
  };
}

export function echoCreativeShareText(): string {
  const c = echo10sCreative();
  return `${c.caption}\n\n${c.beats.map((b) => `${b.t} ${b.line}`).join("\n")}\n\n${c.endCard}`;
}

/* ─── P0 Art rooms 1–5 ─── */

export type RoomArt = {
  stage: number;
  name: string;
  biome: string;
  edge: string;
  ground: string;
  prop: string;
  enemyTint: string;
  banner: string;
};

export function artRoomForStage(stage: number): RoomArt {
  const s = ((Math.max(1, stage) - 1) % 5) + 1;
  const rooms: Record<number, RoomArt> = {
    1: {
      stage: 1,
      name: "Memory Meadow",
      biome: "meadow",
      edge: "#5cf2ff",
      ground: "#1a3d32",
      prop: "ruins",
      enemyTint: "#9ae6b4",
      banner: "ROOM 1 · MEMORY MEADOW",
    },
    2: {
      stage: 2,
      name: "Ash Corridor",
      biome: "ash",
      edge: "#fbbf24",
      ground: "#2a2418",
      prop: "pillars",
      enemyTint: "#fcd34d",
      banner: "ROOM 2 · ASH CORRIDOR",
    },
    3: {
      stage: 3,
      name: "Frost Latch",
      biome: "frost",
      edge: "#7dd3fc",
      ground: "#0f2740",
      prop: "ice",
      enemyTint: "#bae6fd",
      banner: "ROOM 3 · FROST LATCH",
    },
    4: {
      stage: 4,
      name: "Ember Court",
      biome: "ember",
      edge: "#fb7185",
      ground: "#3b1515",
      prop: "braziers",
      enemyTint: "#fda4af",
      banner: "ROOM 4 · EMBER COURT · boss next",
    },
    5: {
      stage: 5,
      name: "Throne Echo",
      biome: "throne",
      edge: "#c084fc",
      ground: "#1e1033",
      prop: "throne",
      enemyTint: "#e9d5ff",
      banner: "ROOM 5 · THRONE ECHO · BOSS",
    },
  };
  return rooms[s]!;
}

/** Atmosphere color for render hook */
export function roomAtmosphere(stage: number): { edge: string; ground: string; banner: string } {
  const r = artRoomForStage(stage);
  return { edge: r.edge, ground: r.ground, banner: r.banner };
}

/* ─── P1 Weekly liveops (ops-light, operated in code calendar) ─── */

export type LiveopsWeek = {
  weekId: string;
  title: string;
  theme: string;
  reward: string;
  fair: string;
  accent: string;
  cta: string;
  daysLeft: number;
};

export function weeklyLiveops(now = new Date()): LiveopsWeek {
  // ISO week bucket
  const onejan = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  const themes = [
    { title: "ECHO WEEK", theme: "Double ghost trail cosmetics", reward: "Trail: Cyan Afterimage", accent: "#5cf2ff" },
    { title: "BOSS FRAME", theme: "Season boss portrait frame", reward: "Frame: Throne Edge", accent: "#c084fc" },
    { title: "RUNWAY DROP", theme: "Fashion lane spotlight", reward: "Skin tint: Runway", accent: "#e879f9" },
    { title: "RACE CUP", theme: "Daily seed race prestige", reward: "Badge: Seed Racer", accent: "#fbbf24" },
  ];
  const t = themes[week % themes.length]!;
  const day = now.getUTCDay();
  const daysLeft = day === 0 ? 1 : 8 - day;
  return {
    weekId: `${now.getUTCFullYear()}-W${week}`,
    title: t.title,
    theme: t.theme,
    reward: t.reward,
    fair: "Cosmetic only · same DPS",
    accent: t.accent,
    cta: "VIEW WEEKLY",
    daysLeft,
  };
}

/* ─── P1 Weapon identity juice ─── */

export type WeaponJuice = {
  id: string;
  trail: string;
  muzzle: string;
  impact: string;
  pitch: number;
  label: string;
};

const WEAPON_JUICE: Record<string, WeaponJuice> = {
  pistol: { id: "pistol", trail: "#f8fafc", muzzle: "#fde68a", impact: "#fef3c7", pitch: 1, label: "SNAP" },
  smg: { id: "smg", trail: "#93c5fd", muzzle: "#60a5fa", impact: "#bfdbfe", pitch: 1.15, label: "SPRAY" },
  shotgun: { id: "shotgun", trail: "#fdba74", muzzle: "#fb923c", impact: "#fed7aa", pitch: 0.85, label: "BOOM" },
  sniper: { id: "sniper", trail: "#5cf2ff", muzzle: "#22d3ee", impact: "#a5f3fc", pitch: 0.7, label: "PIERCE" },
  laser: { id: "laser", trail: "#e879f9", muzzle: "#d946ef", impact: "#f5d0fe", pitch: 1.25, label: "BEAM" },
  rocket: { id: "rocket", trail: "#f87171", muzzle: "#ef4444", impact: "#fecaca", pitch: 0.6, label: "BLAST" },
  blade: { id: "blade", trail: "#86efac", muzzle: "#4ade80", impact: "#bbf7d0", pitch: 1.05, label: "SLASH" },
  default: { id: "default", trail: "#e2e8f0", muzzle: "#fbbf24", impact: "#fef08a", pitch: 1, label: "SHOT" },
};

export function weaponJuiceFor(weaponId: string | undefined | null): WeaponJuice {
  if (!weaponId) return WEAPON_JUICE.default!;
  const k = String(weaponId).toLowerCase();
  for (const key of Object.keys(WEAPON_JUICE)) {
    if (k.includes(key)) return WEAPON_JUICE[key]!;
  }
  return WEAPON_JUICE.default!;
}

/** Projectile tint override for juice */
export function weaponProjectileTint(weaponId: string): string {
  return weaponJuiceFor(weaponId).trail;
}

/* ─── P1 Fair convert (timing, not power) ─── */

export function fairConvertOffer(meta: MetaSave): {
  show: boolean;
  sku: string;
  title: string;
  price: string;
  reason: string;
  fair: string;
} | null {
  const runs = meta.totalRuns || 0;
  const best = meta.bestStage || 0;
  // Value first: only after player felt Echo + progress
  if (runs < 3 || best < 3) return null;
  if ((meta as { starterPackBought?: boolean }).starterPackBought) {
    if (best >= 5) {
      return {
        show: true,
        sku: "bp_premium_season",
        title: "Season Pass",
        price: "$9.99",
        reason: "You cleared a boss · unlock season looks",
        fair: "No ATK/HP · cosmetics track",
      };
    }
    return {
      show: true,
      sku: "runway_bundle_499",
      title: "Runway Bundle",
      price: "$4.99",
      reason: "Best vanity value after your runs",
      fair: "Looks ≠ Power",
    };
  }
  return {
    show: true,
    sku: "starter_echo_299",
    title: "Echo Starter",
    price: "$2.99",
    reason: "You felt the dash · grab the look",
    fair: "Tint + coins · zero power",
  };
}

/* ─── P2 Async social ─── */

export type RaceShareRow = {
  name: string;
  stage: number;
  kills: number;
  seed: string;
  me?: boolean;
};

const LS_RACE_BOARD = "mnemora_race_board_v371";

export function loadRaceBoard(): RaceShareRow[] {
  try {
    const raw = localStorage.getItem(LS_RACE_BOARD);
    if (!raw) return seedFakeBoard();
    return JSON.parse(raw) as RaceShareRow[];
  } catch {
    return seedFakeBoard();
  }
}

function seedFakeBoard(): RaceShareRow[] {
  return [
    { name: "A2_VET", stage: 7, kills: 92, seed: "today" },
    { name: "SK_MAIN", stage: 6, kills: 81, seed: "today" },
    { name: "ECHO_ROOKIE", stage: 4, kills: 44, seed: "today" },
  ];
}

export function submitRaceScore(row: Omit<RaceShareRow, "seed"> & { seed?: string }): RaceShareRow[] {
  const seed = row.seed || "today";
  const board = loadRaceBoard().filter((r) => !r.me);
  board.push({ ...row, seed, me: true, name: row.name || "YOU" });
  board.sort((a, b) => b.stage - a.stage || b.kills - a.kills);
  const top = board.slice(0, 8);
  try {
    localStorage.setItem(LS_RACE_BOARD, JSON.stringify(top));
  } catch {
    /* */
  }
  track("async_race_submit", { stage: row.stage, kills: row.kills });
  return top;
}

export function raceShareCaption(stage: number, kills: number): string {
  return `MNEMORA Daily Seed · Stage ${stage} · ${kills} kills · same seed for everyone · no pay advantage. Beat me? #MNEMORA #DailySeed`;
}

export function asyncSocialCard(): {
  title: string;
  blurb: string;
  cta: string;
} {
  return {
    title: "ASYNC RACE BOARD",
    blurb: "Same seed · share score · no co-op servers (SK social lite)",
    cta: "VIEW BOARD",
  };
}

/* ─── Home strip + analytics ─── */

export function gapHomeStrip(meta: MetaSave): {
  title: string;
  line: string;
  softPct: number;
  liveops: string;
  convert: string;
} {
  const soft = softPhReadyPct(meta);
  const week = weeklyLiveops();
  const offer = fairConvertOffer(meta);
  return {
    title: "VS A2 / SK · WEDGE",
    line: `Soft PH product ${soft.ready}/${soft.total} · live still required`,
    softPct: soft.pct,
    liveops: `${week.title} · ${week.daysLeft}d · ${week.fair}`,
    convert: offer ? `${offer.title} ${offer.price}` : "Convert locked · play more",
  };
}

export function trackGap(id: string, data?: Record<string, unknown>): void {
  track("comp_gap", { id, v: COMP_GAP.version, ...data });
}
