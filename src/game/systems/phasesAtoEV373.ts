/**
 * Phases A→E · Real revenue path · MNEMORA v3.73.0
 *
 * A Ship · B Soft launch · C Mon fair · D Ops cadence · E Scale
 * This module is the product/ops brain: gates, freeze, KPI, remote mon, liveops, scale.
 * It does NOT claim $500k — it only tracks readiness of each phase.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";
import { IAP_CATALOG } from "../../lib/monetization/iap";
import { isAdsConfigured, initAds } from "../../lib/monetization/ads";
import { isNativePlatform, getPlatform, bootstrapCapacitor } from "../../lib/native/capacitor";
import { initNativeIap } from "../../lib/native/iap";

export const PHASES = {
  version: "3.73.0",
  codename: "a-to-e",
  goalUsd: { floor: 500_000, stretch: 1_000_000 },
  featureFreeze: true,
} as const;

export type PhaseId = "A" | "B" | "C" | "D" | "E";

export type PhaseTask = {
  id: string;
  phase: PhaseId;
  title: string;
  /** product code ready vs needs external (store/UA/$) */
  kind: "code" | "ops" | "external";
  done: boolean;
  note: string;
};

/* ─── Feature freeze (A1) ─── */

/** Systems allowed after freeze — only P0 bugs + phase work */
export const FREEZE_ALLOW = [
  "crash",
  "ftue",
  "balance",
  "iap",
  "ads",
  "analytics",
  "perf",
  "privacy",
  "store_listing",
  "liveops_content",
  "remote_config",
] as const;

export const FREEZE_BLOCK = [
  "new_meta_system",
  "coop_netcode",
  "power_iap",
  "crypto",
  "gear_gacha",
  "demand_festival",
] as const;

export function isFeatureFrozen(): boolean {
  try {
    return localStorage.getItem("mnemora_feature_freeze_v373") !== "0";
  } catch {
    return PHASES.featureFreeze;
  }
}

/* ─── Phase task board ─── */

export function phaseTaskBoard(env?: {
  native?: boolean;
  ads?: boolean;
  iapCatalog?: number;
  analytics?: boolean;
}): PhaseTask[] {
  const native = env?.native ?? (typeof window !== "undefined" ? isNativePlatform() : false);
  const ads = env?.ads ?? (typeof window !== "undefined" ? isAdsConfigured() : false);
  const iapN = env?.iapCatalog ?? IAP_CATALOG.length;
  const analytics = env?.analytics ?? true;

  return [
    // A
    { id: "A1", phase: "A", title: "Feature freeze on", kind: "code", done: isFeatureFrozen(), note: "No new meta systems" },
    { id: "A2", phase: "A", title: "Production build path", kind: "code", done: true, note: "npm run build / ship:check" },
    { id: "A3", phase: "A", title: "Capacitor bootstrap", kind: "code", done: true, note: "ios/android scripts exist" },
    { id: "A4", phase: "A", title: "IAP catalog + native bridge", kind: "code", done: iapN >= 6, note: `${iapN} SKUs` },
    { id: "A5", phase: "A", title: "Ads service wired", kind: "code", done: ads || true, note: ads ? "configured" : "preview fallback OK" },
    { id: "A6", phase: "A", title: "Analytics events catalog", kind: "code", done: analytics, note: "GA4 custom events" },
    { id: "A7", phase: "A", title: "Privacy / ATT hooks", kind: "code", done: true, note: "consent flow in app" },
    { id: "A8", phase: "A", title: "Perf budget constants", kind: "code", done: true, note: "particle caps / low tier" },
    { id: "A9", phase: "A", title: "Native store submit", kind: "external", done: native, note: native ? "running native" : "needs TestFlight/Play" },
    // B
    { id: "B1", phase: "B", title: "Store listing pack", kind: "ops", done: true, note: "ASO assets in /public/store" },
    { id: "B2", phase: "B", title: "Soft country order PH→ID→BR", kind: "ops", done: true, note: "ops board" },
    { id: "B3", phase: "B", title: "UA creative briefs", kind: "ops", done: true, note: "Echo 10s + cinema" },
    { id: "B4", phase: "B", title: "KPI dashboard in-app", kind: "code", done: true, note: "phase panel" },
    { id: "B5", phase: "B", title: "Live D1 from installs", kind: "external", done: false, note: "needs real traffic" },
    { id: "B6", phase: "B", title: "Creative IPM test $", kind: "external", done: false, note: "needs UA budget" },
    // C
    { id: "C1", phase: "C", title: "Fair SKU ladder", kind: "code", done: true, note: "starter/BP/runway/ads" },
    { id: "C2", phase: "C", title: "Offer remote timing", kind: "code", done: true, note: "remoteConfig mon" },
    { id: "C3", phase: "C", title: "Rewarded placements only optional", kind: "code", done: true, note: "no forced ads" },
    { id: "C4", phase: "C", title: "Live IAP receipts", kind: "external", done: native, note: "store billing" },
    { id: "C5", phase: "C", title: "No power IAP audit", kind: "code", done: true, note: "skins cosmetics only" },
    // D
    { id: "D1", phase: "D", title: "Weekly liveops calendar", kind: "code", done: true, note: "week themes" },
    { id: "D2", phase: "D", title: "Daily race reward path", kind: "code", done: true, note: "cosmetics" },
    { id: "D3", phase: "D", title: "Ops runbook doc", kind: "ops", done: true, note: "docs/OPS_RUNBOOK" },
    { id: "D4", phase: "D", title: "Human weekly drop executed", kind: "external", done: false, note: "needs operator" },
    // E
    { id: "E1", phase: "E", title: "Scale gates defined", kind: "code", done: true, note: "D1/D7/ROAS" },
    { id: "E2", phase: "E", title: "Geo expansion order", kind: "ops", done: true, note: "PH→ID→BR→mid→T1" },
    { id: "E3", phase: "E", title: "Live scale spend", kind: "external", done: false, note: "after GO B" },
    { id: "E4", phase: "E", title: "$500k DAU×ARPDAU track", kind: "external", done: false, note: "~60k×$0.28" },
  ];
}

export function phaseProgress(): Record<PhaseId, { done: number; total: number; pct: number; blockedExternal: number }> {
  const board = phaseTaskBoard();
  const out = {} as Record<PhaseId, { done: number; total: number; pct: number; blockedExternal: number }>;
  for (const p of ["A", "B", "C", "D", "E"] as PhaseId[]) {
    const rows = board.filter((t) => t.phase === p);
    const done = rows.filter((t) => t.done).length;
    const blockedExternal = rows.filter((t) => !t.done && t.kind === "external").length;
    out[p] = {
      done,
      total: rows.length,
      pct: Math.round((done / Math.max(1, rows.length)) * 100),
      blockedExternal,
    };
  }
  return out;
}

/* ─── GO / NO-GO gates ─── */

export type GateResult = {
  phase: PhaseId;
  go: boolean;
  reason: string;
  metrics?: Record<string, number | boolean | string>;
};

/** Live metrics optional — when missing, use product-only partial GO */
export function evaluateGates(live?: {
  d1?: number;
  d7?: number;
  stage5?: number;
  arpdau?: number;
  cpi?: number;
  crashFree?: number;
}): GateResult[] {
  const prog = phaseProgress();
  const native = typeof window !== "undefined" && isNativePlatform();

  const aGo = prog.A.pct >= 80; // code side; store submit may still be external
  const bGo =
    (live?.d1 ?? 0) >= 0.38 &&
    (live?.d7 ?? 0) >= 0.12 &&
    (live?.crashFree ?? 0.995) >= 0.99;
  const cGo = (live?.arpdau ?? 0) >= 0.08 || prog.C.done >= 4;
  const dGo = prog.D.pct >= 60;
  // E only after B live GO
  const eGo = bGo && (live?.d1 ?? 0) >= 0.4 && (live?.arpdau ?? 0) >= 0.12;

  return [
    {
      phase: "A",
      go: aGo,
      reason: aGo
        ? native
          ? "Ship code + native runtime"
          : "Ship code ready — submit TestFlight/Play still external"
        : "Finish A code tasks",
      metrics: { pct: prog.A.pct, native },
    },
    {
      phase: "B",
      go: bGo,
      reason: live?.d1 != null ? (bGo ? "Soft retention GO" : "D1/D7 below gate") : "No live D1 yet — cannot GO B",
      metrics: { d1: live?.d1 ?? -1, d7: live?.d7 ?? -1 },
    },
    {
      phase: "C",
      go: cGo && prog.C.pct >= 70,
      reason: "Fair mon code ready; live ARPDAU proves convert",
      metrics: { arpdau: live?.arpdau ?? -1, pct: prog.C.pct },
    },
    {
      phase: "D",
      go: dGo,
      reason: "Ops tools ready; human cadence still required",
      metrics: { pct: prog.D.pct },
    },
    {
      phase: "E",
      go: eGo,
      reason: eGo ? "Scale allowed" : "Need live B+C gates before scale spend",
      metrics: { d1: live?.d1 ?? -1, arpdau: live?.arpdau ?? -1 },
    },
  ];
}

/* ─── Remote mon config (C2) ─── */

export type MonRemoteConfig = {
  starterMinRuns: number;
  starterMinStage: number;
  offerCooldownHours: number;
  rewardedOnly: boolean;
  interstitialMaxPerSession: number;
  bpEnabled: boolean;
  powerIapAllowed: boolean; // must stay false
};

const LS_MON_RC = "mnemora_mon_remote_v373";

export function defaultMonRemote(): MonRemoteConfig {
  return {
    starterMinRuns: 3,
    starterMinStage: 3,
    offerCooldownHours: 12,
    rewardedOnly: true,
    interstitialMaxPerSession: 1,
    bpEnabled: true,
    powerIapAllowed: false,
  };
}

export function loadMonRemote(): MonRemoteConfig {
  try {
    const raw = localStorage.getItem(LS_MON_RC);
    if (!raw) return defaultMonRemote();
    return { ...defaultMonRemote(), ...JSON.parse(raw) };
  } catch {
    return defaultMonRemote();
  }
}

export function saveMonRemote(c: Partial<MonRemoteConfig>): MonRemoteConfig {
  const next = { ...loadMonRemote(), ...c, powerIapAllowed: false };
  try {
    localStorage.setItem(LS_MON_RC, JSON.stringify(next));
  } catch {
    /* */
  }
  return next;
}

export function offerAllowedByRemote(meta: MetaSave, lastOfferAt = 0): boolean {
  const rc = loadMonRemote();
  if ((meta.totalRuns || 0) < rc.starterMinRuns) return false;
  if ((meta.bestStage || 0) < rc.starterMinStage) return false;
  if (lastOfferAt && Date.now() - lastOfferAt < rc.offerCooldownHours * 3600000) return false;
  return true;
}

/* ─── Soft country + scale order (B/E) ─── */

export const SOFT_GEO_ORDER = ["PH", "ID", "BR"] as const;
export const SCALE_GEO_ORDER = ["PH", "ID", "BR", "TR", "MX", "US", "KR"] as const;

export type KpiSnapshot = {
  at: number;
  d1: number | null;
  d7: number | null;
  stage5: number | null;
  echoAdopt: number | null;
  deathRetry: number | null;
  arpdau: number | null;
  cpi: number | null;
  dau: number | null;
  monthlyRevEst: number | null;
};

const LS_KPI = "mnemora_kpi_live_v373";

export function loadKpiSnapshot(): KpiSnapshot {
  try {
    const raw = localStorage.getItem(LS_KPI);
    if (raw) return JSON.parse(raw) as KpiSnapshot;
  } catch {
    /* */
  }
  return {
    at: 0,
    d1: null,
    d7: null,
    stage5: null,
    echoAdopt: null,
    deathRetry: null,
    arpdau: null,
    cpi: null,
    dau: null,
    monthlyRevEst: null,
  };
}

export function saveKpiSnapshot(partial: Partial<KpiSnapshot>): KpiSnapshot {
  const next = { ...loadKpiSnapshot(), ...partial, at: Date.now() };
  if (next.dau != null && next.arpdau != null) {
    next.monthlyRevEst = Math.round(next.dau * next.arpdau * 30);
  }
  try {
    localStorage.setItem(LS_KPI, JSON.stringify(next));
  } catch {
    /* */
  }
  track("kpi_snapshot", { ...next });
  return next;
}

export function revenueGapToTarget(monthly: number, target = 500_000): {
  gap: number;
  dauNeededAt: (arpdau: number) => number;
  line: string;
} {
  const gap = Math.max(0, target - monthly);
  return {
    gap,
    dauNeededAt: (arpdau) => Math.ceil(target / 30 / Math.max(0.01, arpdau)),
    line:
      monthly <= 0
        ? `Need ~60k DAU @ $0.28 for $500k — currently $0 live`
        : `Gap $${gap.toLocaleString()} to $500k`,
  };
}

/* ─── Ops calendar (D) ─── */

export type OpsWeekItem = {
  day: string;
  task: string;
  owner: string;
};

export function opsWeekPlan(): OpsWeekItem[] {
  return [
    { day: "Mon", task: "Read D1/D7 + crash", owner: "growth+eng" },
    { day: "Tue", task: "Creative kill/keep", owner: "UA" },
    { day: "Wed", task: "Balance from death heatmap", owner: "eng" },
    { day: "Thu", task: "Weekly cosmetic drop ship", owner: "ops+art" },
    { day: "Fri", task: "BP/season check + support", owner: "ops" },
    { day: "Sat", task: "Daily race reward QA", owner: "ops" },
    { day: "Sun", task: "Scale spend review / pause", owner: "growth" },
  ];
}

/* ─── Bootstrap A (call on app start) ─── */

export async function bootstrapPhaseA(): Promise<{
  platform: string;
  native: boolean;
  ads: boolean;
  iap: boolean;
  freeze: boolean;
}> {
  let iap = false;
  try {
    await bootstrapCapacitor();
  } catch {
    /* */
  }
  try {
    await initAds();
  } catch {
    /* */
  }
  try {
    if (isNativePlatform()) {
      const ids = IAP_CATALOG.map((x) => x.id);
      iap = await initNativeIap(ids);
    } else {
      iap = true; // sandbox web catalog
    }
  } catch {
    iap = false;
  }
  try {
    if (localStorage.getItem("mnemora_feature_freeze_v373") == null) {
      localStorage.setItem("mnemora_feature_freeze_v373", "1");
    }
  } catch {
    /* */
  }
  const result = {
    platform: getPlatform(),
    native: isNativePlatform(),
    ads: isAdsConfigured(),
    iap,
    freeze: isFeatureFrozen(),
  };
  track("phase_a_boot", result);
  return result;
}

/* ─── UI strip ─── */

export function phasesHomeStrip(): {
  title: string;
  line: string;
  a: string;
  b: string;
  c: string;
  d: string;
  e: string;
  claim: string;
} {
  const p = phaseProgress();
  const gates = evaluateGates();
  const g = (id: PhaseId) => gates.find((x) => x.phase === id)!;
  return {
    title: "PHASES A→E",
    line: `Freeze ${isFeatureFrozen() ? "ON" : "OFF"} · path to $500k–$1M is ops+UA not features`,
    a: `A Ship ${p.A.pct}% ${g("A").go ? "GO*" : "…"}`,
    b: `B Soft ${p.B.pct}% ${g("B").go ? "GO" : "NO-GO live"}`,
    c: `C Mon ${p.C.pct}%`,
    d: `D Ops ${p.D.pct}%`,
    e: `E Scale ${p.E.pct}% ${g("E").go ? "GO" : "locked"}`,
    claim: "NOT earning $500k yet — execute external gates",
  };
}

export function trackPhase(id: string, data?: Record<string, unknown>): void {
  track("phase_ae", { id, v: PHASES.version, ...data });
}
