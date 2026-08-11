/**
 * Breakthrough Tier S · v3.77.0
 * Goal: path to $500k+/MONTH run-rate (not "someday").
 * Product levers: creative-native FTUE · Perfect teach · share loop · trail desire.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const TIER_S = {
  version: "3.77.0",
  codename: "tier-s-breakthrough",
  /** Business goal: monthly run-rate */
  monthlyTargetUsd: 500_000,
  stretchUsd: 1_000_000,
  /** Working equation for $500k/mo */
  targetDau: 60_000,
  targetArpdau: 0.28,
} as const;

/* ─── Creative-native FTUE (ad = game first 10s) ─── */

export const CREATIVE_FTUE = {
  /** seconds — match best ad length */
  windowSec: 10,
  beats: [
    { t: 0, line: "MOVE · one thumb", adTag: "hook" },
    { t: 2.5, line: "AUTO-FIRE · you aim with motion", adTag: "combat" },
    { t: 3.5, line: "DASH · leave your ECHO ghost", adTag: "usp" },
    { t: 6.5, line: "GHOST KEEPS SHOOTING", adTag: "payoff" },
  ],
  forceDashBy: 4,
  forcePerfectBy: 11,
  perfectTeach: "DOUBLE-TAP DASH · PERFECT (1× run)",
  perfectPayoff: "THREE GHOSTS · THIS IS THE AD",
} as const;

export function creativeBeatLine(runTime: number): string {
  let line: string = CREATIVE_FTUE.beats[0].line;
  for (const b of CREATIVE_FTUE.beats) {
    if (runTime >= b.t) line = b.line;
  }
  return line;
}

export function shouldForceCreativeDash(runTime: number, dashCount: number, stage: number): boolean {
  return stage === 1 && dashCount === 0 && runTime >= CREATIVE_FTUE.forceDashBy;
}

export function shouldForcePerfectTeach(args: {
  stage: number;
  runTime: number;
  dashCount: number;
  perfectUsed: boolean;
  perfectRemaining: number;
}): boolean {
  if (args.stage !== 1) return false;
  if (args.perfectUsed || args.perfectRemaining <= 0) return false;
  if (args.dashCount < 1) return false;
  return args.runTime >= CREATIVE_FTUE.forcePerfectBy;
}

/* ─── Share loop (growth without UA spend) ─── */

export type ShareHook = {
  show: boolean;
  title: string;
  body: string;
  cta: string;
  reason: "perfect" | "echo_pack" | "first_clear";
};

export function shareHookAfterWow(args: {
  justPerfect: boolean;
  echoKills: number;
  firstStageClear: boolean;
  alreadySharedThisRun: boolean;
}): ShareHook | null {
  if (args.alreadySharedThisRun) return null;
  if (args.justPerfect) {
    return {
      show: true,
      title: "THAT WAS THE AD",
      body: "Perfect Dash · three ghosts · share your Echo Cinema",
      cta: "SHARE 9:16",
      reason: "perfect",
    };
  }
  if (args.echoKills >= 5) {
    return {
      show: true,
      title: "ECHO CLEARED THE PACK",
      body: "Your ghost carried · export the moment",
      cta: "SHARE",
      reason: "echo_pack",
    };
  }
  if (args.firstStageClear) {
    return {
      show: true,
      title: "FIRST ROOM",
      body: "Show the dash that saved you",
      cta: "SHARE",
      reason: "first_clear",
    };
  }
  return null;
}

/* ─── Trail desire (mon path to ARPDAU without power) ─── */

export const TRAIL_PACKS = [
  { id: "trail_cyan", name: "Cyan Memory", priceUsd: 2.99, desire: 0.72, fair: true },
  { id: "trail_rose", name: "Rose Afterimage", priceUsd: 4.99, desire: 0.8, fair: true },
  { id: "trail_gold", name: "Gold Echo", priceUsd: 7.99, desire: 0.88, fair: true },
] as const;

export function trailDesireHome(meta: MetaSave): {
  show: boolean;
  title: string;
  body: string;
  cta: string;
} {
  const runs = meta.totalRuns || 0;
  if (runs < 2) return { show: false, title: "", body: "", cta: "" };
  return {
    show: true,
    title: "ECHO TRAILS",
    body: "Looks ≠ Power · make your ghost unforgettable",
    cta: "PREVIEW",
  };
}

/* ─── $500k/mo proximity (honest) ─── */

export function monthlyRunRateModel(live?: { dau?: number; arpdau?: number }): {
  monthly: number;
  pctOf500k: number;
  pctOf1m: number;
  gapDau: number;
  gapArpdau: number;
  verdict: string;
} {
  const dau = live?.dau ?? 0;
  const arpdau = live?.arpdau ?? 0;
  const monthly = dau * arpdau * 30;
  const pctOf500k = Math.min(100, (monthly / TIER_S.monthlyTargetUsd) * 100);
  const pctOf1m = Math.min(100, (monthly / TIER_S.stretchUsd) * 100);
  return {
    monthly,
    pctOf500k: Math.round(pctOf500k * 10) / 10,
    pctOf1m: Math.round(pctOf1m * 10) / 10,
    gapDau: Math.max(0, TIER_S.targetDau - dau),
    gapArpdau: Math.max(0, TIER_S.targetArpdau - arpdau),
    verdict:
      monthly <= 0
        ? `$0/mo · need ~${TIER_S.targetDau} DAU × $${TIER_S.targetArpdau} for $500k/mo run-rate`
        : `$${Math.round(monthly).toLocaleString()}/mo · ${pctOf500k.toFixed(1)}% of $500k/mo target`,
  };
}

export function trackTierS(id: string, data?: Record<string, unknown>): void {
  track("tier_s_breakthrough", { id, v: TIER_S.version, ...data });
}
