/**
 * Interest Pack · P0 + P1 + P2 · MNEMORA v3.64.0
 * From USER_INTEREST_TEST — no new meta systems, only interest / juice / clarity.
 *
 * P0: HOOK-5S · FIRST-MINUTE-JUICE · DESIRE-SHOP · HOME-PATH-CASUAL
 * P1: ECHO-SHOWCASE · EARLY-BOSS-TEASE · WEAPON-FX · FAIR-EVERYWHERE
 * P2: SHARE-CLIP · SESSION-GOAL-CHIP
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const INTEREST_PACK = {
  version: "3.64.0",
  codename: "interest-p012",
  items: [
    "INTEREST-HOOK-5S",
    "FIRST-MINUTE-JUICE",
    "DESIRE-SHOP-SLICE",
    "HOME-PATH-CASUAL",
    "ECHO-SHOWCASE-RUN",
    "EARLY-BOSS-TEASE",
    "WEAPON-IDENTITY-FX",
    "FAIR-MON-EVERYWHERE",
    "SHARE-CLIP-MOMENT",
    "SESSION-GOAL-CHIP",
  ] as const,
} as const;

/* ─── P0-1 Hook 5s ─── */

export function interestHookLines(): { kicker: string; title: string; sub: string } {
  return {
    kicker: "ONE-THUMB · ECHO ROGUELITE",
    title: "Dash becomes a ghost. Ghosts clear rooms.",
    sub: "Looks ≠ Power · The run remembers you",
  };
}

/* ─── P0-2 First minute juice ─── */

export const JUICE = {
  /** Kill pop every N kills in first 90s */
  streakEvery: 3,
  firstMinuteSec: 90,
  firstKillMsg: "FIRST BLOOD · keep moving",
  streakMsg: (n: number) => `${n} STREAK · juice rising`,
  tenKillMsg: "ON FIRE · Echo ready",
} as const;

export function firstMinuteJuiceMessage(opts: {
  runTime: number;
  killCount: number;
  prevKills: number;
}): string | null {
  if (opts.runTime > JUICE.firstMinuteSec) return null;
  if (opts.killCount === 1 && opts.prevKills === 0) return JUICE.firstKillMsg;
  if (opts.killCount > 0 && opts.killCount % JUICE.streakEvery === 0 && opts.killCount !== opts.prevKills) {
    if (opts.killCount === 9 || opts.killCount === 10) return JUICE.tenKillMsg;
    return JUICE.streakMsg(opts.killCount);
  }
  return null;
}

/* ─── P0-3 Desire shop ─── */

export type DesireItem = {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  priceLabel: string;
  accent: string;
  kind: "skin" | "weapon" | "pack";
};

export function desireShopSlice(gender: "male" | "female" = "male"): DesireItem[] {
  const pilot = gender === "female" ? "Nova" : "Rex";
  return [
    {
      id: "desire_neon_crown",
      name: `${pilot} Neon Crown`,
      tag: "MUST-HAVE",
      blurb: "Runway rim light · pure looks, zero power",
      priceLabel: "IAP",
      accent: "#e879f9",
      kind: "skin",
    },
    {
      id: "desire_echo_rifle",
      name: "Echo Rifle",
      tag: "SIGNATURE",
      blurb: "Cyan trail rounds · mastery identity",
      priceLabel: "SOFT ₿",
      accent: "#22d3ee",
      kind: "weapon",
    },
    {
      id: "desire_obsidian",
      name: "Obsidian Pilot",
      tag: "RARE",
      blurb: "Black-ops suit · hangar flex",
      priceLabel: "IAP",
      accent: "#a3a3a3",
      kind: "skin",
    },
    {
      id: "desire_starter",
      name: "Soft Starter",
      tag: "VALUE",
      blurb: "Remove ads + coins · never damage",
      priceLabel: "LOCAL",
      accent: "#fbbf24",
      kind: "pack",
    },
  ];
}

/* ─── P0-4 Home path casual ─── */

export function casualHomeMode(quiet: boolean, totalRuns: number): {
  hideValuation: boolean;
  hideSoftOps: boolean;
  hideWeek1IfRuns: boolean;
  maxExtraCards: number;
  showOnlyPlayStrip: boolean;
} {
  // Even non-quiet: first 2 runs = ultra casual path
  const early = totalRuns < 2;
  return {
    hideValuation: quiet || early,
    hideSoftOps: true, // always hide ops essay on home for interest
    hideWeek1IfRuns: quiet || early,
    maxExtraCards: early ? 0 : quiet ? 1 : 2,
    showOnlyPlayStrip: early,
  };
}

/* ─── P1-5 Echo showcase run ─── */

export function echoShowcaseHint(stage: number, runTime: number, echoUsed: boolean): string | null {
  if (echoUsed) return null;
  if (stage === 1 && runTime > 8 && runTime < 25) {
    return "ECHO SHOWCASE · dash through a pack — ghost shots fire";
  }
  if (stage === 1 && runTime > 25 && runTime < 40) {
    return "Still no Echo? Dash into enemies to leave a ghost";
  }
  return null;
}

/* ─── P1-6 Early boss tease ─── */

export function earlyBossTease(stage: number, runTime: number, killCount: number): string | null {
  if (stage === 1 && killCount >= 4 && runTime < 60) {
    return "BOSS SIGNAL · a war machine wakes on the next clear";
  }
  if (stage === 2 && runTime < 20) {
    return "BOSS NEAR · learn the slam arc";
  }
  return null;
}

/* ─── P1-7 Weapon identity ─── */

export type WeaponFx = {
  trail: string;
  core: string;
  label: string;
  kick: number;
};

const WEAPON_FX: Record<string, WeaponFx> = {
  pistol: { trail: "#94a3b8", core: "#e2e8f0", label: "Pistol", kick: 0.8 },
  smg: { trail: "#67e8f9", core: "#a5f3fc", label: "SMG", kick: 0.5 },
  rifle: { trail: "#22d3ee", core: "#67e8f9", label: "Rifle", kick: 1.0 },
  shotgun: { trail: "#fb923c", core: "#fdba74", label: "Shotgun", kick: 1.4 },
  sniper: { trail: "#c084fc", core: "#e9d5ff", label: "Sniper", kick: 1.6 },
  beam: { trail: "#f472b6", core: "#fbcfe8", label: "Beam", kick: 0.3 },
  default: { trail: "#5cf2ff", core: "#ffffff", label: "Arm", kick: 1.0 },
};

export function weaponIdentityFx(weaponId?: string): WeaponFx {
  const id = (weaponId || "default").toLowerCase();
  for (const k of Object.keys(WEAPON_FX)) {
    if (k !== "default" && id.includes(k)) return WEAPON_FX[k]!;
  }
  return WEAPON_FX.default!;
}

export function weaponSwitchToast(weaponId?: string): string {
  const fx = weaponIdentityFx(weaponId);
  return `${fx.label.toUpperCase()} READY · unique rounds`;
}

/* ─── P1-8 Fair everywhere ─── */

export function fairChip(): { label: string; sub: string } {
  return { label: "Looks ≠ Power", sub: "Cosmetics never buy damage" };
}

/* ─── P2-9 Share clip moment ─── */

export function shareClipReady(opts: {
  killCount: number;
  maxCombo: number;
  bossNear: boolean;
  echoUsed: boolean;
}): { ready: boolean; line: string } {
  if (opts.maxCombo >= 8 || (opts.echoUsed && opts.killCount >= 6) || opts.bossNear) {
    return {
      ready: true,
      line: opts.bossNear
        ? "CLIP · Boss teach moment"
        : opts.echoUsed
          ? "CLIP · Echo clutch"
          : "CLIP · Combo peak",
    };
  }
  return { ready: false, line: "" };
}

/* ─── P2-10 Session goal chip ─── */

export function sessionGoalChip(meta: MetaSave): { title: string; goal: string; progress: string } {
  const stage = meta.bestStage || 0;
  const runs = meta.totalRuns || 0;
  if (runs === 0) {
    return { title: "TODAY", goal: "Clear stage 1 once", progress: "0/1" };
  }
  if (stage < 3) {
    return { title: "TODAY", goal: "Reach stage 3", progress: `${stage}/3` };
  }
  if (stage < 5) {
    return { title: "TODAY", goal: "Beat first boss", progress: stage >= 5 ? "done" : "open" };
  }
  return { title: "TODAY", goal: "One clean S-rank run", progress: "play" };
}

export function trackInterest(id: string, data?: Record<string, unknown>): void {
  track("interest_pack", { id, ...data });
}
