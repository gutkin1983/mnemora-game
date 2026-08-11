/**
 * Approach next steps · v3.78.0
 * Execute G0–G3 product/ship artifacts toward $500k/MONTH.
 */
import { track } from "../../lib/analytics";
import { isFirebaseConfigured } from "../../lib/analytics";
import { isFeatureFrozen } from "./phasesAtoEV373";
import { monthlyRunRateModel, TIER_S } from "./breakthroughTierSV377";
import { evaluateTasks05 } from "./tasks0to5V376";
import type { MetaSave } from "../types";

export const APPROACH = {
  version: "3.78.0",
  codename: "approach-next",
  monthlyTarget: 500_000,
} as const;

export type GateId = "G0" | "G1" | "G2" | "G3" | "G4" | "G5";

export type GateStatus = {
  id: GateId;
  title: string;
  pass: boolean;
  kind: "code" | "live" | "mixed";
  evidence: string;
  next: string;
};

/** Evaluate gates. Live metrics optional (paste from KPI sheet). */
export function evaluateApproachGates(live?: {
  installs?: number;
  d1?: number;
  d7?: number;
  crashFree?: number;
  arpdau?: number;
  dau?: number;
  storeLive?: boolean;
}): GateStatus[] {
  const t05 = evaluateTasks05();
  const shipCode = t05.filter((t) => ["T0", "T1", "T2", "T3", "T4", "T5"].includes(t.id)).every((t) => t.done);
  const installs = live?.installs ?? 0;
  const d1 = live?.d1;
  const d7 = live?.d7;
  const crash = live?.crashFree;
  const arpdau = live?.arpdau ?? 0;
  const dau = live?.dau ?? 0;
  const storeLive = live?.storeLive ?? false;
  const monthly = dau * arpdau * 30;

  return [
    {
      id: "G0",
      title: "Ship (paths + freeze + privacy)",
      pass: shipCode && isFeatureFrozen(),
      kind: "code",
      evidence: "Tasks 0–5 + freeze ON (signed binary still on device)",
      next: "Upload AAB + TestFlight on dev machines",
    },
    {
      id: "G1",
      title: "Soft live",
      pass: storeLive && installs >= 1000,
      kind: "live",
      evidence: storeLive ? `${installs} installs` : "Store not live in this env",
      next: "Soft PH submit + UA learn $8–15k",
    },
    {
      id: "G2",
      title: "Soft GO retention",
      pass: (d1 ?? 0) >= 0.38 && (d7 ?? 0) >= 0.12 && (crash ?? 0) >= 0.99,
      kind: "live",
      evidence: d1 == null ? "No live D1 yet" : `D1 ${(d1 * 100).toFixed(1)}% D7 ${((d7 ?? 0) * 100).toFixed(1)}%`,
      next: "Creative-native FTUE + Perfect only if D1 low",
    },
    {
      id: "G3",
      title: "Mon GO",
      pass: arpdau >= 0.1,
      kind: "live",
      evidence: arpdau > 0 ? `ARPDAU $${arpdau}` : "ARPDAU $0",
      next: "Rewarded + trails + starter/BP fair",
    },
    {
      id: "G4",
      title: "Scale GO",
      pass: (d1 ?? 0) >= 0.38 && (d7 ?? 0) >= 0.12 && arpdau >= 0.1 && installs >= 10000,
      kind: "live",
      evidence: "Needs G2+G3 + volume",
      next: "Scale UA while ROAS holds",
    },
    {
      id: "G5",
      title: "$500k/MONTH",
      pass: monthly >= APPROACH.monthlyTarget,
      kind: "live",
      evidence: monthly > 0 ? `$${Math.round(monthly).toLocaleString()}/mo` : "$0/mo",
      next: `Need ~${TIER_S.targetDau} DAU × $${TIER_S.targetArpdau}`,
    },
  ];
}

export function approachProgress(live?: Parameters<typeof evaluateApproachGates>[0]): {
  passed: number;
  total: number;
  pct: number;
  proximity: number;
  monthly: number;
  nextGate: GateStatus | null;
  firebase: boolean;
} {
  const gates = evaluateApproachGates(live);
  const passed = gates.filter((g) => g.pass).length;
  const rate = monthlyRunRateModel({ dau: live?.dau, arpdau: live?.arpdau });
  const nextGate = gates.find((g) => !g.pass) || null;
  return {
    passed,
    total: gates.length,
    pct: Math.round((passed / gates.length) * 100),
    proximity: rate.pctOf500k,
    monthly: rate.monthly,
    nextGate,
    firebase: typeof window !== "undefined" ? isFirebaseConfigured() : false,
  };
}

/** 3 creatives only — UA bake-off spine */
export const UA_CREATIVES_V1 = [
  {
    id: "C1_perfect",
    lengthSec: 15,
    hook: "0–2s: hero surrounded",
    body: "2–8s: DOUBLE-TAP DASH → three cyan ghosts melt pack",
    end: "8–15s: MNEMORA · Dash. Your echo keeps shooting.",
    kpi: "IPM + D1 of this creative",
  },
  {
    id: "C2_echo_pack",
    lengthSec: 12,
    hook: "0–2s: DASH · ghost appears",
    body: "2–9s: player repositions while ghost clears",
    end: "Looks ≠ Power · free to try",
    kpi: "Thumb-stop + install",
  },
  {
    id: "C3_fair_end",
    lengthSec: 10,
    hook: "Skill dash not pay-to-clear",
    body: "Perfect moment + trail cosmetic flash",
    end: "Fair play · cosmetics only",
    kpi: "Review sentiment / convert",
  },
] as const;

export function trailShopRows(): { id: string; name: string; price: number; blurb: string }[] {
  return [
    { id: "trail_cyan", name: "Cyan Memory Trail", price: 2.99, blurb: "Echo ghost trail · cosmetic" },
    { id: "trail_rose", name: "Rose Afterimage", price: 4.99, blurb: "Desire trail · no power" },
    { id: "trail_gold", name: "Gold Echo Trail", price: 7.99, blurb: "Premium ghost FX · Looks≠Power" },
  ];
}

/** Soft offer after value — for ARPDAU path */
export function approachOffer(meta: MetaSave): {
  show: boolean;
  title: string;
  body: string;
  sku: string;
  price: string;
} | null {
  const runs = meta.totalRuns || 0;
  const best = meta.bestStage || 0;
  if (meta.starterPackBought) {
    if (runs >= 4 && !meta.removeAds) {
      return {
        show: true,
        title: "REMOVE ADS",
        body: "Comfort · rewards still optional · no power",
        sku: "remove_ads",
        price: "$2.99",
      };
    }
    return null;
  }
  if (runs >= 2 && best >= 2) {
    return {
      show: true,
      title: "STARTER",
      body: "Gems + coins for cosmetics · one-time",
      sku: "starter_pack",
      price: "$1.99",
    };
  }
  if (runs >= 3) {
    return {
      show: true,
      title: "ECHO TRAIL",
      body: "Cyan Memory · your ghost, your style",
      sku: "trail_cyan",
      price: "$2.99",
    };
  }
  return null;
}

export function trackApproach(id: string, data?: Record<string, unknown>): void {
  track("approach_next", { id, v: APPROACH.version, ...data });
}
