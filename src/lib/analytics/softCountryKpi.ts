/**
 * Soft-country KPI pack · v3.42
 * Target markets: PH / ID / BR / TR / MX soft launch lens
 * Events + gates for go/no-go before paid UA scale.
 */
import { firebaseKpiTrack, SOFT_TO_FIREBASE, maybePushKpiSnapshot } from "./firebaseKpi";
import { trackGa4Custom } from "./ga4CustomEvents";

const KEY = "revoxel_soft_country_kpi_v1";
const COHORT_KEY = "revoxel_soft_cohort_v1";

export const SOFT_COUNTRY = {
  version: "3.42.0",
  markets: ["PH", "ID", "BR", "TR", "MX"] as const,
  /** internal gates for soft-launch green light */
  gates: {
    d1ReturnMin: 0.32,
    d7ReturnMin: 0.12,
    bossReachS1Min: 0.45,
    sessionMinAvgMin: 4.0,
    echoUseRateMin: 0.35,
    iapViewRateMin: 0.08,
    crashFreeMin: 0.99,
  },
} as const;

export type SoftEvent =
  | "ftue_complete"
  | "first_play"
  | "stage_clear"
  | "boss_reach"
  | "boss_kill"
  | "echo_use"
  | "mode_swap"
  | "return_hook_claim"
  | "liveops_claim"
  | "iap_view"
  | "iap_click"
  | "shop_open"
  | "death"
  | "session_end";

export type SoftKpiState = {
  cohort: string;
  countryHint: string;
  events: Partial<Record<SoftEvent, number>>;
  sessions: number;
  firstPlayAt?: number;
  lastAt?: number;
  returnDays: string[];
};

function empty(): SoftKpiState {
  return {
    cohort: "soft_v342",
    countryHint: "XX",
    events: {},
    sessions: 0,
    returnDays: [],
  };
}

function load(): SoftKpiState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...JSON.parse(raw) };
  } catch {
    /* */
  }
  return empty();
}

function save(s: SoftKpiState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* */
  }
}

function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function softTrack(ev: SoftEvent, params: Record<string, string | number | boolean> = {}) {
  const s = load();
  s.events[ev] = (s.events[ev] || 0) + 1;
  s.lastAt = Date.now();
  if (ev === "first_play" && !s.firstPlayAt) s.firstPlayAt = Date.now();
  if (ev === "session_end" || ev === "first_play") {
    const dk = dayKey();
    if (!s.returnDays.includes(dk)) s.returnDays.push(dk);
    if (ev === "first_play") s.sessions += 1;
  }
  save(s);
  const gaName = SOFT_TO_FIREBASE[ev] || `soft_${ev}`;
  const payload = {
    cohort: s.cohort,
    market: s.countryHint,
    soft_ev: ev,
    count: s.events[ev] || 1,
    ...params,
  };
  // Catalog custom event (primary)
  void trackGa4Custom(gaName, payload);
  // KPI bridge (snapshot user props path)
  void firebaseKpiTrack(gaName, payload);
  // Dual-write soft_* for DebugView filters
  void firebaseKpiTrack(`soft_${ev}`.slice(0, 40), {
    cohort: s.cohort,
    market: s.countryHint,
    ...params,
  });
  // auto snapshot every few meaningful events
  if (ev === "first_play" || ev === "boss_kill" || ev === "liveops_claim") {
    void maybePushKpiSnapshot("soft_event");
  }
  if (
    ev === "first_play" ||
    ev === "echo_use" ||
    ev === "boss_reach" ||
    ev === "boss_kill" ||
    ev === "return_hook_claim" ||
    ev === "iap_view" ||
    ev === "liveops_claim"
  ) {
    void import("./ga4Audiences").then((m) => m.syncGa4Audiences(`soft_${ev}`));
  }
}

export function softSetCountryHint(code: string) {
  const s = load();
  s.countryHint = (code || "XX").toUpperCase().slice(0, 2);
  save(s);
  try {
    localStorage.setItem(COHORT_KEY, s.countryHint);
  } catch {
    /* */
  }
}

export function softOnSessionStart() {
  const s = load();
  s.sessions += 1;
  const dk = dayKey();
  if (!s.returnDays.includes(dk)) s.returnDays.push(dk);
  save(s);
  softTrack("session_end"); // marks active day; real end elsewhere
}

export type SoftGateReport = {
  market: string;
  sessions: number;
  events: SoftKpiState["events"];
  rates: {
    echoUse: number;
    iapView: number;
    bossReach: number;
    returnDays: number;
  };
  gates: {
    echoOk: boolean;
    iapViewOk: boolean;
    hasSessions: boolean;
    returnOk: boolean;
  };
  greenLight: boolean;
  line: string;
  recommendations: string[];
};

export function softCountryReport(): SoftGateReport {
  const s = load();
  const plays = Math.max(1, s.events.first_play || s.sessions || 1);
  const echoUse = (s.events.echo_use || 0) / plays;
  const iapView = (s.events.iap_view || 0) / plays;
  const bossReach = (s.events.boss_reach || 0) / plays;
  const returnDays = s.returnDays.length;
  const gates = {
    echoOk: echoUse >= SOFT_COUNTRY.gates.echoUseRateMin || (s.events.echo_use || 0) >= 3,
    iapViewOk: iapView >= SOFT_COUNTRY.gates.iapViewRateMin || (s.events.iap_view || 0) >= 1,
    hasSessions: s.sessions >= 3 || plays >= 3,
    returnOk: returnDays >= 2,
  };
  const green =
    gates.hasSessions && gates.echoOk && (gates.returnOk || plays >= 5) && gates.iapViewOk;
  const recs: string[] = [];
  if (!gates.echoOk) recs.push("Teach Echo Dash earlier in FTUE");
  if (!gates.iapViewOk) recs.push("Surface fair mon strip once after boss 1");
  if (!gates.returnOk) recs.push("Plant Return Hooks after stage 2+");
  if (!gates.hasSessions) recs.push("Need more sessions before UA scale");
  if (!recs.length) recs.push("Metrics green for soft UA test");
  return {
    market: s.countryHint,
    sessions: s.sessions,
    events: s.events,
    rates: { echoUse, iapView, bossReach, returnDays },
    gates,
    greenLight: green,
    line: green
      ? `SOFT GREEN · ${s.countryHint} · scale UA carefully`
      : `SOFT HOLD · ${s.countryHint} · fix: ${recs[0]}`,
    recommendations: recs,
  };
}

export function softKpiDevPanel(): string {
  const r = softCountryReport();
  return [
    r.line,
    `sessions ${r.sessions} · echo ${(r.rates.echoUse * 100).toFixed(0)}% · iapView ${(r.rates.iapView * 100).toFixed(0)}%`,
    ...r.recommendations.map((x) => `• ${x}`),
  ].join("\n");
}
