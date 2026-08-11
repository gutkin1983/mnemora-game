/**
 * MEGA GROWTH · v3.79.0
 * Beyond hybridcasual standard — growth loops competitors don't copy cleanly.
 *
 * Pillars:
 * 1. SPECTER RELAY — your Perfect Echo can be "gifted" as async ally next run / share
 * 2. SKILL PRESTIGE — Perfect mastery ladder (status, not pay-power)
 * 3. VIRAL SEED — one-tap 9:16 share with install pitch baked in
 * 4. PULSE HOUR — same-seed global pulse window (FOMO habit without midcore bloat)
 * 5. ANTI-CLONE EDGE — every loop tied to Echo identity, not gear gacha
 *
 * Goal frame: $500k+/MONTH run-rate via DAU × ARPDAU, not feature theater.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const MEGA = {
  version: "3.79.0",
  codename: "mega-growth",
  thesis: "Echo is the network — not another archer with packs",
  monthlyTarget: 500_000,
} as const;

/* ─── 1. Specter Relay (async social power fantasy, fair) ─── */

const LS_RELAY = "mnemora_specter_relay_v379";
const LS_MASTERY = "mnemora_perfect_mastery_v379";

export type SpecterRelay = {
  from: string;
  perfects: number;
  stage: number;
  tagline: string;
  seed: number;
  createdAt: number;
};

export function saveSpecterRelay(r: SpecterRelay): void {
  try {
    localStorage.setItem(LS_RELAY, JSON.stringify(r));
  } catch {
    /* */
  }
  trackMega("relay_save", { stage: r.stage, perfects: r.perfects });
}

export function loadSpecterRelay(): SpecterRelay | null {
  try {
    const raw = localStorage.getItem(LS_RELAY);
    if (!raw) return null;
    return JSON.parse(raw) as SpecterRelay;
  } catch {
    return null;
  }
}

export function consumeSpecterRelay(): SpecterRelay | null {
  const r = loadSpecterRelay();
  if (!r) return null;
  try {
    localStorage.removeItem(LS_RELAY);
  } catch {
    /* */
  }
  trackMega("relay_consume");
  return r;
}

/** After Perfect: package a relay for share / next-run ally */
export function packageRelayFromRun(args: {
  perfects: number;
  stage: number;
  kills: number;
  name?: string;
}): SpecterRelay {
  const tagline =
    args.perfects >= 1
      ? "Three ghosts tore the room"
      : args.kills >= 12
        ? "Echo carried the pack"
        : "Memory of a dash";
  return {
    from: args.name || "MNEMORA",
    perfects: args.perfects,
    stage: args.stage,
    tagline,
    seed: (Date.now() ^ (args.kills * 997)) >>> 0,
    createdAt: Date.now(),
  };
}

/** Fair combat buff from relay — short ally ghost, NOT permanent power */
export const RELAY_ALLY = {
  durationSec: 14,
  ghostDmgMul: 1.15,
  label: "SPECTER ALLY · 14s",
  teach: "A shared Echo fights with you — then fades",
} as const;

/* ─── 2. Skill Prestige (status ladder) ─── */

export type PerfectMastery = {
  lifetimePerfects: number;
  bestStreak: number;
  streak: number;
  rank: number;
  title: string;
};

const RANK_TITLES = [
  "Spark",
  "Afterimage",
  "Echo Adept",
  "Ghost Dancer",
  "Perfect Warden",
  "Memory Lord",
  "Specter Myth",
] as const;

export function loadMastery(): PerfectMastery {
  try {
    const raw = localStorage.getItem(LS_MASTERY);
    if (raw) return JSON.parse(raw) as PerfectMastery;
  } catch {
    /* */
  }
  return { lifetimePerfects: 0, bestStreak: 0, streak: 0, rank: 0, title: RANK_TITLES[0] };
}

export function saveMastery(m: PerfectMastery): void {
  try {
    localStorage.setItem(LS_MASTERY, JSON.stringify(m));
  } catch {
    /* */
  }
}

export function registerPerfect(m: PerfectMastery): PerfectMastery {
  const streak = m.streak + 1;
  const lifetimePerfects = m.lifetimePerfects + 1;
  const bestStreak = Math.max(m.bestStreak, streak);
  const rank = Math.min(RANK_TITLES.length - 1, Math.floor(lifetimePerfects / 3));
  const next: PerfectMastery = {
    lifetimePerfects,
    streak,
    bestStreak,
    rank,
    title: RANK_TITLES[rank],
  };
  saveMastery(next);
  trackMega("perfect_mastery", { lifetime: lifetimePerfects, rank, title: next.title });
  return next;
}

export function breakPerfectStreak(m: PerfectMastery): PerfectMastery {
  if (m.streak === 0) return m;
  const next = { ...m, streak: 0 };
  saveMastery(next);
  return next;
}

export function masteryHomeCard(m: PerfectMastery): {
  title: string;
  body: string;
  progress: string;
} {
  const nextAt = (m.rank + 1) * 3;
  return {
    title: `PRESTIGE · ${m.title}`,
    body: "Skill rank · not pay-to-win",
    progress: `${m.lifetimePerfects} Perfects · next ${nextAt}`,
  };
}

/* ─── 3. Viral seed text (UGC / invite) ─── */

export function viralSharePayload(args: {
  perfects: number;
  stage: number;
  title: string;
  rankTitle: string;
}): { text: string; hashtags: string; pitch: string } {
  const text = [
    `I just Perfect-Dashed on MNEMORA — ${args.perfects}× this run.`,
    `Stage ${args.stage} · rank ${args.rankTitle}.`,
    `Dash leaves a ghost that keeps shooting.`,
    args.title,
  ].join(" ");
  return {
    text,
    hashtags: "#MNEMORA #EchoDash #PerfectDash",
    pitch: "Your dash leaves an Echo. The ghost keeps fighting.",
  };
}

/* ─── 4. Pulse Hour (habit FOMO, light) ─── */

export function pulseHourNow(d = new Date()): {
  active: boolean;
  label: string;
  body: string;
  mulLabel: string;
} {
  const h = d.getUTCHours();
  // Two global windows for soft geos (UTC)
  const active = h === 12 || h === 19;
  return {
    active,
    label: active ? "PULSE HOUR LIVE" : "NEXT PULSE",
    body: active
      ? "Same-seed pressure · double race XP window"
      : "Daily 12:00 & 19:00 UTC · fair global seed",
    mulLabel: active ? "RACE ×2" : "RACE ×1",
  };
}

export function pulseRaceMul(d = new Date()): number {
  return pulseHourNow(d).active ? 2 : 1;
}

/* ─── 5. Growth edge copy (positioning vs Archero template) ─── */

export const ANTI_CLONE = {
  line: "Not another archer pack ladder",
  edge: "Echo identity · skill prestige · specter network",
  mon: "Looks ≠ Power · trails & ads · no ATK for $",
  growth: "Share the Perfect · gift a Specter · climb rank",
} as const;

/* ─── Home mega strip ─── */

export function megaHomeStrip(meta: MetaSave): {
  fantasy: string;
  prestige: string;
  pulse: string;
  relay: string;
  edge: string;
} {
  const m = loadMastery();
  const pulse = pulseHourNow();
  const relay = loadSpecterRelay();
  return {
    fantasy: "DASH · your Echo is the product",
    prestige: masteryHomeCard(m).title + " · " + masteryHomeCard(m).progress,
    pulse: `${pulse.label} · ${pulse.mulLabel}`,
    relay: relay
      ? `SPECTER WAITING · ${relay.from} · ${relay.tagline}`
      : "Land a Perfect · seed a Specter for the network",
    edge: ANTI_CLONE.edge,
  };
}

/* ─── Mega growth model (honest: still need live DAU) ─── */

export function megaGrowthLevers(): {
  id: string;
  lever: string;
  targets: string;
  vsStandard: string;
}[] {
  return [
    {
      id: "specter_relay",
      lever: "Async Specter ally from share/Perfect",
      targets: "D1 return + social K-factor",
      vsStandard: "Most HC have no skill-gift loop",
    },
    {
      id: "skill_prestige",
      lever: "Perfect mastery ranks",
      targets: "D7 identity / brag",
      vsStandard: "Status without gear treadmill",
    },
    {
      id: "viral_seed",
      lever: "One-tap share = install pitch",
      targets: "Organic installs / CPI down",
      vsStandard: "Share is usually afterthought",
    },
    {
      id: "pulse_hour",
      lever: "2× UTC windows race",
      targets: "Session clustering / D1",
      vsStandard: "Lighter than full liveops ops",
    },
    {
      id: "creative_native",
      lever: "First 12s = ad (Tier S)",
      targets: "Creative D1 parity",
      vsStandard: "Ad-game gap kills ROAS",
    },
  ];
}

export function trackMega(id: string, data?: Record<string, unknown>): void {
  track("mega_growth", { id, v: MEGA.version, ...data });
}
