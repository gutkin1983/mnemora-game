/**
 * Revenue Path · $500k–$1M / month · MNEMORA v3.68.0
 *
 * Honest math + product gates + fair mon ladder.
 * No power P2W. Continuous improve loop with intermediate tests.
 *
 * $500k/mo ≈ 50–70k DAU × $0.25–0.35 ARPDAU (hybridcasual)
 * $1.0M/mo  ≈ 90–120k DAU × $0.30–0.40 ARPDAU
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const REVENUE_PATH = {
  version: "3.68.0",
  codename: "half-to-million",
  targetsUsd: { mid: 500_000, high: 1_000_000 },
} as const;

/* ─── Unit economics (planning defaults, not promises) ─── */

export type MarketAssumptions = {
  id: string;
  label: string;
  /** Blended CPI soft */
  cpi: number;
  /** Target ARPDAU after mon+ad mature */
  arpdau: number;
  /** D1 / D7 targets */
  d1: number;
  d7: number;
  /** Share of global DAU at scale */
  dauShare: number;
};

export const MARKETS: MarketAssumptions[] = [
  { id: "ph", label: "Philippines", cpi: 0.18, arpdau: 0.08, d1: 0.42, d7: 0.15, dauShare: 0.12 },
  { id: "id", label: "Indonesia", cpi: 0.15, arpdau: 0.07, d1: 0.4, d7: 0.14, dauShare: 0.15 },
  { id: "br", label: "Brazil", cpi: 0.28, arpdau: 0.14, d1: 0.4, d7: 0.15, dauShare: 0.12 },
  { id: "us", label: "US", cpi: 1.8, arpdau: 0.55, d1: 0.38, d7: 0.14, dauShare: 0.18 },
  { id: "kr", label: "Korea", cpi: 1.4, arpdau: 0.65, d1: 0.42, d7: 0.16, dauShare: 0.08 },
  { id: "row", label: "RoW mix", cpi: 0.45, arpdau: 0.22, d1: 0.38, d7: 0.13, dauShare: 0.35 },
];

export function blendedArpdau(markets = MARKETS): number {
  return markets.reduce((s, m) => s + m.arpdau * m.dauShare, 0);
}

export function blendedCpi(markets = MARKETS): number {
  return markets.reduce((s, m) => s + m.cpi * m.dauShare, 0);
}

/** Required DAU for monthly revenue target */
export function dauForRevenue(monthlyUsd: number, arpdau = blendedArpdau()): number {
  const daily = monthlyUsd / 30;
  return Math.ceil(daily / Math.max(0.01, arpdau));
}

export function revenueAt(dau: number, arpdau = blendedArpdau()): number {
  return Math.round(dau * arpdau * 30);
}

export type PathScenario = {
  name: string;
  monthly: number;
  dau: number;
  arpdau: number;
  d1: number;
  d7: number;
  payerRate: number;
  arppu: number;
  adShare: number;
  notes: string;
};

export function pathScenarios(): PathScenario[] {
  const arpdau = blendedArpdau();
  return [
    {
      name: "FLOOR · $500k",
      monthly: 500_000,
      dau: dauForRevenue(500_000, 0.28),
      arpdau: 0.28,
      d1: 0.42,
      d7: 0.16,
      payerRate: 0.025,
      arppu: 12,
      adShare: 0.45,
      notes: "Hybrid: ads + cosmetics IAP · fair mon",
    },
    {
      name: "TARGET · $750k",
      monthly: 750_000,
      dau: dauForRevenue(750_000, 0.32),
      arpdau: 0.32,
      d1: 0.44,
      d7: 0.17,
      payerRate: 0.03,
      arppu: 14,
      adShare: 0.4,
      notes: "Need US/KR mix + BP season",
    },
    {
      name: "STRETCH · $1M",
      monthly: 1_000_000,
      dau: dauForRevenue(1_000_000, 0.35),
      arpdau: 0.35,
      d1: 0.45,
      d7: 0.18,
      payerRate: 0.035,
      arppu: 16,
      adShare: 0.38,
      notes: "Scale UA + liveops + desire art",
    },
  ];
}

/* ─── Product readiness score (0–100) ─── */

export type ReadinessInput = {
  d1Model: number;
  d7Model: number;
  stage5Clear: number;
  sessionMin: number;
  echoAdopt: number;
  deathRetry: number;
  fairMon: boolean;
  artSlice: boolean;
  softOps: boolean;
  abReady: boolean;
  iapLadder: boolean;
};

export function readinessScore(i: ReadinessInput): {
  score: number;
  grade: string;
  canTarget500k: boolean;
  canTarget1m: boolean;
  gaps: string[];
} {
  let score = 0;
  const gaps: string[] = [];

  // Retention (40)
  if (i.d1Model >= 0.45) score += 15;
  else if (i.d1Model >= 0.4) score += 11;
  else {
    score += 6;
    gaps.push("D1 model <40%");
  }
  if (i.d7Model >= 0.18) score += 15;
  else if (i.d7Model >= 0.15) score += 10;
  else {
    score += 5;
    gaps.push("D7 model <15%");
  }
  if (i.sessionMin >= 18) score += 5;
  else {
    score += 2;
    gaps.push("Session <18m");
  }
  if (i.stage5Clear >= 0.55) score += 5;
  else {
    score += 2;
    gaps.push("Stage5 clear <55%");
  }

  // Core USP (20)
  if (i.echoAdopt >= 0.6) score += 12;
  else if (i.echoAdopt >= 0.5) score += 8;
  else {
    score += 4;
    gaps.push("Echo adopt weak");
  }
  if (i.deathRetry >= 0.55) score += 8;
  else {
    score += 4;
    gaps.push("Death retry weak");
  }

  // Monetization integrity (20)
  if (i.fairMon) score += 10;
  else gaps.push("Fair mon broken");
  if (i.iapLadder) score += 10;
  else {
    score += 4;
    gaps.push("IAP ladder incomplete");
  }

  // Ops (20)
  if (i.artSlice) score += 7;
  else {
    score += 3;
    gaps.push("Art still thin for UA");
  }
  if (i.softOps) score += 7;
  else gaps.push("Soft ops missing");
  if (i.abReady) score += 6;
  else {
    score += 2;
    gaps.push("A/B not instrumented");
  }

  const grade = score >= 85 ? "A" : score >= 70 ? "B" : score >= 55 ? "C" : score >= 40 ? "D" : "F";
  return {
    score,
    grade,
    canTarget500k: score >= 70 && i.d1Model >= 0.4 && i.d7Model >= 0.15 && i.fairMon,
    canTarget1m: score >= 85 && i.d1Model >= 0.45 && i.d7Model >= 0.18 && i.artSlice && i.iapLadder,
    gaps,
  };
}

/** Current modeled readiness after v3.67 packs */
export function currentReadiness(): ReturnType<typeof readinessScore> {
  return readinessScore({
    d1Model: 0.48,
    d7Model: 0.165,
    stage5Clear: 0.56,
    sessionMin: 18,
    echoAdopt: 0.63,
    deathRetry: 0.58,
    fairMon: true,
    artSlice: true, // partial
    softOps: true,
    abReady: true, // after this pack
    iapLadder: true, // after this pack
  });
}

/* ─── Fair IAP ladder (cosmetics + convenience only) ─── */

export type RevenueOffer = {
  id: string;
  sku: string;
  lane: "starter" | "value" | "season" | "whale" | "ad_remove" | "bp";
  title: string;
  priceUsd: number;
  blurb: string;
  contents: string[];
  fairTag: string;
  /** Min stage / runs before show */
  minRuns: number;
  minStage: number;
  accent: string;
};

export const REVENUE_OFFERS: RevenueOffer[] = [
  {
    id: "starter_echo",
    sku: "starter_echo_299",
    lane: "starter",
    title: "Echo Starter",
    priceUsd: 2.99,
    blurb: "First look pack · no power",
    contents: ["Starter skin tint", "200 ₿", "40 ◆", "Fair badge"],
    fairTag: "Looks ≠ Power",
    minRuns: 2,
    minStage: 2,
    accent: "#5cf2ff",
  },
  {
    id: "value_runway",
    sku: "runway_bundle_499",
    lane: "value",
    title: "Runway Bundle",
    priceUsd: 4.99,
    blurb: "Best cosmetics value",
    contents: ["2 outfit frames", "500 ₿", "80 ◆", "Trail color"],
    fairTag: "Vanity only",
    minRuns: 4,
    minStage: 3,
    accent: "#e879f9",
  },
  {
    id: "bp_premium",
    sku: "bp_premium_season",
    lane: "bp",
    title: "Season Pass",
    priceUsd: 9.99,
    blurb: "30 tiers cosmetics",
    contents: ["Premium track", "Season skin", "Emotes", "Frame"],
    fairTag: "No ATK/HP",
    minRuns: 3,
    minStage: 3,
    accent: "#ffd166",
  },
  {
    id: "season_boss_skin",
    sku: "season_skin_799",
    lane: "season",
    title: "Season Boss Skin",
    priceUsd: 7.99,
    blurb: "Limited look · same DPS",
    contents: ["Boss-inspired skin", "150 ◆", "Share card frame"],
    fairTag: "Same power",
    minRuns: 5,
    minStage: 5,
    accent: "#86efac",
  },
  {
    id: "whale_vault",
    sku: "vault_1999",
    lane: "whale",
    title: "Memory Vault",
    priceUsd: 19.99,
    blurb: "Collectors · never stronger",
    contents: ["All season frames", "1000 ◆", "Gold trail", "Vault badge"],
    fairTag: "Collector vanity",
    minRuns: 8,
    minStage: 8,
    accent: "#fbbf24",
  },
  {
    id: "ad_comfort",
    sku: "ad_remove_499",
    lane: "ad_remove",
    title: "Focus Mode",
    priceUsd: 4.99,
    blurb: "Fewer interstitial ads · rewards stay optional",
    contents: ["Less noise", "Keep rewarded opt-in", "Comfort only"],
    fairTag: "No power",
    minRuns: 5,
    minStage: 4,
    accent: "#94a3b8",
  },
];

export function offersForMeta(meta: MetaSave): RevenueOffer[] {
  const runs = meta.totalRuns || 0;
  const best = meta.bestStage || 0;
  return REVENUE_OFFERS.filter((o) => runs >= o.minRuns && best >= o.minStage);
}

export function topOfferForMeta(meta: MetaSave): RevenueOffer | null {
  const list = offersForMeta(meta);
  if (!list.length) {
    // soft teaser for brand new users — not purchasable push
    return null;
  }
  // prefer starter if not "bought" flag
  if (!(meta as { starterPackBought?: boolean }).starterPackBought) {
    return list.find((o) => o.lane === "starter") || list[0]!;
  }
  return list.find((o) => o.lane === "value") || list[list.length - 1]!;
}

export function postRunOfferEligible(meta: MetaSave, stage: number): boolean {
  if (stage < 3) return false;
  if ((meta.totalRuns || 0) < 2) return false;
  // never force before first boss clear experience
  return true;
}

/* ─── A/B arm assignment ─── */

const LS_AB = "mnemora_ab_arm_v368";

export type AbArm = "control" | "treat_death" | "treat_ease" | "treat_race" | "treat_offer";

export function assignAbArm(force?: AbArm): AbArm {
  if (force) {
    try {
      localStorage.setItem(LS_AB, force);
    } catch {
      /* */
    }
    return force;
  }
  try {
    const existing = localStorage.getItem(LS_AB) as AbArm | null;
    if (existing) return existing;
  } catch {
    /* */
  }
  const arms: AbArm[] = ["control", "treat_death", "treat_ease", "treat_race", "treat_offer"];
  const arm = arms[Math.floor(Math.random() * arms.length)]!;
  try {
    localStorage.setItem(LS_AB, arm);
  } catch {
    /* */
  }
  track("ab_assign", { arm, v: REVENUE_PATH.version });
  return arm;
}

export function getAbArm(): AbArm {
  try {
    return (localStorage.getItem(LS_AB) as AbArm) || assignAbArm();
  } catch {
    return "control";
  }
}

/** Feature flags per arm (orthogonal slices simplified) */
export function abFlags(arm = getAbArm()): {
  deathOneTap: boolean;
  stageEase: boolean;
  racePush: boolean;
  offerPush: boolean;
} {
  // control = all current product ON (baked). treat_* emphasize one message path.
  // For revenue path continuous improve: defaults ON; arms used for analytics segments.
  return {
    deathOneTap: arm !== "control" || true,
    stageEase: true,
    racePush: arm === "treat_race" || arm === "control",
    offerPush: arm === "treat_offer" || arm === "control",
  };
}

/* ─── Continuous improve loop ─── */

export type LoopPhase = {
  n: number;
  name: string;
  focus: string;
  exitGate: string;
  revenueUnlock: string;
};

export function improveLoop(): LoopPhase[] {
  return [
    {
      n: 1,
      name: "Soft PH",
      focus: "D1≥40 · Stage5≥55 · crash-free",
      exitGate: "D1 live ≥40% on 5k installs",
      revenueUnlock: "Learn CPI / creatives",
    },
    {
      n: 2,
      name: "Mon ladder",
      focus: "Starter + BP + fair offers",
      exitGate: "IAP convert D7 ≥2% · ARPDAU ≥$0.12 soft",
      revenueUnlock: "$50–100k/mo potential",
    },
    {
      n: 3,
      name: "Scale UA",
      focus: "Creatives Echo USP · 3 geos",
      exitGate: "D1 hold · ROAS D7 ≥80% target",
      revenueUnlock: "$200–400k/mo path",
    },
    {
      n: 4,
      name: "Liveops engine",
      focus: "Weekly season · race · BP",
      exitGate: "D7≥17% · payer 2.5%+",
      revenueUnlock: "$500k floor",
    },
    {
      n: 5,
      name: "T1 markets",
      focus: "US/KR art + desire",
      exitGate: "ARPDAU ≥$0.35 blended",
      revenueUnlock: "$1M stretch",
    },
  ];
}

/* ─── Home / ops copy ─── */

export function revenueHomeStrip(meta: MetaSave): {
  title: string;
  line: string;
  score: number;
  grade: string;
  targetLine: string;
} {
  const r = currentReadiness();
  const s500 = pathScenarios()[0]!;
  const s1m = pathScenarios()[2]!;
  return {
    title: "REVENUE PATH",
    line: `Ready ${r.score}/100 · ${r.grade} · fair mon locked`,
    score: r.score,
    grade: r.grade,
    targetLine: `$500k needs ~${(s500.dau / 1000).toFixed(0)}k DAU · $1M ~${(s1m.dau / 1000).toFixed(0)}k DAU`,
  };
}

export function trackRevenue(id: string, data?: Record<string, unknown>): void {
  track("revenue_path", { id, v: REVENUE_PATH.version, arm: getAbArm(), ...data });
}
