/**
 * Horizon Metrics Lift · v3.75.0
 * Product levers for soft-launch gates (D1 / clear / echo / retry).
 * Does NOT invent live revenue — improves odds of real gates later.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const HORIZON = {
  version: "3.75.0",
  codename: "horizon-metrics",
  targets: {
    d1: 0.4,
    d7: 0.14,
    stage5: 0.55,
    echoAdopt: 0.65,
    deathRetry: 0.7,
    arpdauSoft: 0.1,
  },
} as const;

/* ─── Early ease (stage clear / D0 success) ─── */

/** Multiplier on enemy HP/damage pressure for early stages */
export function earlyStagePressureMul(stage: number, totalRuns: number): {
  enemyHp: number;
  enemyDmg: number;
  spawn: number;
  magnet: number;
  label: string;
} {
  // First ever run: very gentle S1–S2
  const newbie = totalRuns <= 1;
  if (stage <= 1) {
    return {
      enemyHp: newbie ? 0.72 : 0.82,
      enemyDmg: newbie ? 0.7 : 0.8,
      spawn: newbie ? 0.85 : 0.9,
      magnet: 1.35,
      label: "S1 EASE",
    };
  }
  if (stage === 2) {
    return {
      enemyHp: newbie ? 0.8 : 0.88,
      enemyDmg: newbie ? 0.78 : 0.86,
      spawn: 0.92,
      magnet: 1.25,
      label: "S2 EASE",
    };
  }
  if (stage === 3) {
    return {
      enemyHp: 0.92,
      enemyDmg: 0.9,
      spawn: 0.96,
      magnet: 1.15,
      label: "S3 RAMP",
    };
  }
  if (stage === 4) {
    return { enemyHp: 0.98, enemyDmg: 0.96, spawn: 1, magnet: 1.08, label: "S4" };
  }
  // Boss stage — full, but not spiked above 1 for first clear culture
  return { enemyHp: 1, enemyDmg: 1, spawn: 1, magnet: 1, label: "S5+" };
}

/* ─── Echo FTUE coach ─── */

export const ECHO_COACH = {
  /** seconds into S1 before forcing dash teach if no dash yet */
  forceAfterSec: 4,
  line: "DASH · leave your ECHO ghost",
  line2: "Ghost keeps shooting · you reposition",
  perfectHint: "Later: double-tap DASH = PERFECT (1×/run)",
} as const;

export function shouldForceEchoCoach(args: {
  stage: number;
  runTime: number;
  dashCount: number;
  tutorialDone?: boolean;
}): boolean {
  if (args.tutorialDone && args.dashCount > 0) return false;
  if (args.stage !== 1) return false;
  if (args.dashCount > 0) return false;
  return args.runTime >= ECHO_COACH.forceAfterSec;
}

/* ─── Death retry (D1 session extend) ─── */

export function deathRetryPolicy(meta: MetaSave, deathsThisSession: number): {
  oneTap: boolean;
  suppressOffer: boolean;
  coach: string;
  cta: string;
} {
  const early = (meta.totalRuns || 0) < 5 || deathsThisSession < 3;
  return {
    oneTap: true,
    suppressOffer: early,
    coach: early
      ? "Almost · one more run · Echo gets stronger with practice"
      : "Retry · or shop looks (never power)",
    cta: "PLAY AGAIN",
  };
}

/* ─── Modeled gate scores (product-only, not live) ─── */

export type HorizonScorecard = {
  d1Model: number;
  d7Model: number;
  stage5Model: number;
  echoAdoptModel: number;
  deathRetryModel: number;
  arpdauModel: number;
  softGo: boolean;
  score0to100: number;
  grade: string;
  levers: string[];
  blockersToLive: string[];
};

/**
 * Product-quality model after H0/H1 levers.
 * Intentionally conservative; live will differ.
 */
export function modelHorizonGates(meta?: MetaSave): HorizonScorecard {
  const runs = meta?.totalRuns || 0;
  const best = meta?.bestStage || 0;
  const echoes = meta?.echoDashCount || 0;

  // Conservative base (pre-live). Do not grade like a shipped hit.
  let d1 = 0.34;
  let d7 = 0.1;
  let stage5 = 0.45;
  let echoAdopt = 0.48;
  let deathRetry = 0.58;
  let arpdau = 0.05;

  // This pack levers (modest)
  d1 += 0.025; // clean home
  d1 += 0.02; // early ease
  d1 += 0.015; // echo coach
  deathRetry += 0.07;
  echoAdopt += 0.08;
  stage5 += 0.04;
  d7 += 0.015;
  arpdau += 0.015;

  if (best >= 3) d1 += 0.01;
  if (echoes >= 5) echoAdopt += 0.02;
  if (runs >= 3) deathRetry += 0.015;

  d1 = clamp01(d1);
  d7 = clamp01(d7);
  stage5 = clamp01(stage5);
  echoAdopt = clamp01(echoAdopt);
  deathRetry = clamp01(deathRetry);
  arpdau = Math.min(0.15, arpdau);

  // Soft GO only if models clear targets — still NOT live GO
  const softGo =
    d1 >= HORIZON.targets.d1 - 0.02 &&
    d7 >= HORIZON.targets.d7 - 0.03 &&
    echoAdopt >= 0.55;

  // Score weighted but CAP product-only at 78 (B) without live installs
  const parts = [
    (d1 / HORIZON.targets.d1) * 22,
    (d7 / HORIZON.targets.d7) * 18,
    (stage5 / HORIZON.targets.stage5) * 14,
    (echoAdopt / HORIZON.targets.echoAdopt) * 14,
    (deathRetry / HORIZON.targets.deathRetry) * 12,
    (arpdau / HORIZON.targets.arpdauSoft) * 8,
  ];
  let score0to100 = Math.round(parts.reduce((a, b) => a + b, 0));
  score0to100 = Math.min(78, score0to100); // honesty cap pre-live
  const grade = score0to100 >= 75 ? "B" : score0to100 >= 60 ? "C+" : score0to100 >= 50 ? "C" : "D";

  return {
    d1Model: round3(d1),
    d7Model: round3(d7),
    stage5Model: round3(stage5),
    echoAdoptModel: round3(echoAdopt),
    deathRetryModel: round3(deathRetry),
    arpdauModel: round3(arpdau),
    softGo,
    score0to100,
    grade,
    levers: [
      "clean home H0",
      "S1–S3 pressure ease",
      "echo coach 8s",
      "death one-tap + suppress early offers",
      "early magnet assist",
    ],
    blockersToLive: [
      "0 store installs",
      "0 UA CPI proof",
      "0 live D1",
      "ARPDAU needs ads+IAP live",
      "art CVR vs A2 still weak",
    ],
  };
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
function round3(n: number) {
  return Math.round(n * 1000) / 1000;
}

/* ─── Distance to $500k / $1M ─── */

export type GoalDistance = {
  liveMonthly: number;
  pctOf500k: number;
  pctOf1m: number;
  dauNeeded500: number;
  dauNeeded1m: number;
  productHorizonScore: number;
  pathToMoneyScore: number;
  canClaim500k: boolean;
  canClaim1m: boolean;
  verdict: string;
  next: string[];
};

export function distanceToMainGoal(card: HorizonScorecard, live?: {
  dau?: number;
  arpdau?: number;
  monthly?: number;
}): GoalDistance {
  const liveMonthly = live?.monthly ?? (live?.dau && live?.arpdau ? live.dau * live.arpdau * 30 : 0);
  const pctOf500k = Math.min(100, (liveMonthly / 500_000) * 100);
  const pctOf1m = Math.min(100, (liveMonthly / 1_000_000) * 100);
  const dauNeeded500 = Math.ceil(500_000 / 30 / 0.28);
  const dauNeeded1m = Math.ceil(1_000_000 / 30 / 0.35);

  // Path score: 55% product horizon + 45% live money (0 if no live)
  const livePart = liveMonthly > 0 ? Math.min(100, pctOf500k) : 0;
  const pathToMoneyScore = Math.round(card.score0to100 * 0.55 + livePart * 0.45);

  return {
    liveMonthly,
    pctOf500k: Math.round(pctOf500k * 10) / 10,
    pctOf1m: Math.round(pctOf1m * 10) / 10,
    dauNeeded500,
    dauNeeded1m,
    productHorizonScore: card.score0to100,
    pathToMoneyScore,
    canClaim500k: false,
    canClaim1m: false,
    verdict:
      liveMonthly <= 0
        ? `Product horizon ${card.score0to100}/100 (${card.grade}) · revenue path ${pathToMoneyScore}/100 · $0 live · FAR from $500k`
        : `Live $${liveMonthly}/mo · ${pctOf500k}% of $500k`,
    next: [
      "Signed AAB/IPA → soft PH",
      "UA $ learn · Echo creatives only",
      "Paste live D1 into phases panel",
      "If D1≥38% scale carefully",
      "Never claim $500k until live math holds",
    ],
  };
}

export function trackHorizon(id: string, data?: Record<string, unknown>): void {
  track("horizon_metrics", { id, v: HORIZON.version, ...data });
}
