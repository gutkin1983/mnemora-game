/**
 * Soft-launch ops v3.50.1 — markets, 14-day gates, green light.
 */
import { KPI_TARGETS } from "./kpi";
import { loadMonFunnel, SOFT_LAUNCH, type MonFunnel } from "./softLaunchPack";
import { getKpiSnapshot, type KpiSnapshot } from "../analytics/kpiDash";
import { GAME_IDENTITY } from "../../game/config";

export const SOFT_OPS = {
  version: "3.50.1",
  markets: [
    { code: "PH", name: "Philippines", cpi: 0.35, note: "primary soft" },
    { code: "ID", name: "Indonesia", cpi: 0.28, note: "volume" },
    { code: "BR", name: "Brazil", cpi: 0.45, note: "IAP mix" },
    { code: "TR", name: "Turkey", cpi: 0.4, note: "skill players" },
    { code: "MX", name: "Mexico", cpi: 0.42, note: "LATAM" },
  ] as const,
  watchDays: 14,
  gates: {
    d1: KPI_TARGETS.d1_retention,
    d7: KPI_TARGETS.d7_retention,
    bossReach: KPI_TARGETS.boss1_reach_rate,
    sessionMin: KPI_TARGETS.session_min,
    tutorial: KPI_TARGETS.tutorial_complete_rate,
    cpiMax: KPI_TARGETS.cpi_soft_max_usd,
    roasD7: KPI_TARGETS.roas_d7_target,
    minRuns: 50,
  },
} as const;

const DAY_KEY = "mnemora_soft_day_index_v1";
const NOTES_KEY = "mnemora_soft_notes_v1";

export type SoftDayLog = {
  day: number;
  date: string;
  note: string;
  kpiPaste?: string;
};

export function softDayIndex(installDay?: string): number {
  if (!installDay) {
    try {
      const raw = localStorage.getItem(DAY_KEY);
      if (raw) return Number(raw) || 1;
    } catch {
      /* */
    }
    return 1;
  }
  const [y, m, d] = installDay.split("-").map(Number);
  const a = new Date(y!, (m || 1) - 1, d || 1).getTime();
  return Math.max(1, Math.min(SOFT_OPS.watchDays, Math.floor((Date.now() - a) / 86400000) + 1));
}

export function loadSoftNotes(): SoftDayLog[] {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]") as SoftDayLog[];
  } catch {
    return [];
  }
}

export function saveSoftNote(day: number, note: string): void {
  const list = loadSoftNotes().filter((x) => x.day !== day);
  list.push({ day, date: new Date().toISOString().slice(0, 10), note });
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(list.slice(-20)));
  } catch {
    /* */
  }
}

export type GateResult = {
  id: string;
  label: string;
  target: string;
  actual: string;
  ok: boolean;
  weight: number;
};

export type SoftVerdict = {
  greenLight: boolean;
  score: number; // 0..100
  label: "RED" | "YELLOW" | "GREEN";
  gates: GateResult[];
  markets: typeof SOFT_OPS.markets;
  funnel: MonFunnel;
  kpi: KpiSnapshot;
  checklist: { id: string; done: boolean; label: string }[];
  nextActions: string[];
};

function rate(n: number, d: number) {
  return d > 0 ? n / d : 0;
}

export function evaluateSoftLaunch(opts?: {
  /** optional UA paste metrics */
  cpi?: number;
  roasD7?: number;
  d1Rate?: number;
  d7Rate?: number;
}): SoftVerdict {
  let kpi: KpiSnapshot;
  try {
    kpi = getKpiSnapshot();
  } catch {
    kpi = {
      runs: 0,
      deaths: 0,
      revives: 0,
      bossReachS1Rate: 0,
      bossKillS1Rate: 0,
      stageMax: 0,
      stageAvg: 0,
      draftRate: 0,
      deathReviveRate: 0,
      adRewards: 0,
      sessions: 0,
      sessionMinAvg: 0,
      day1Returns: 0,
      day7Returns: 0,
      bossTtkAvg: 0,
      gates: { bossReachOk: false, sessionOk: false, hasRuns: false },
      line: "no kpi",
    };
  }
  const funnel = loadMonFunnel();
  const d1 =
    opts?.d1Rate ??
    (kpi.sessions > 0 ? Math.min(1, kpi.day1Returns / Math.max(1, kpi.sessions * 0.15)) : 0);
  // local proxy — real D1 from UA dashboard
  const d1Proxy = kpi.day1Returns > 0 || kpi.sessions >= 2 ? Math.max(d1, kpi.day1Returns > 0 ? 0.35 : 0.1) : 0;
  const d7Proxy = opts?.d7Rate ?? (kpi.day7Returns > 0 ? 0.12 : kpi.sessions >= 5 ? 0.05 : 0);

  const gates: GateResult[] = [
    {
      id: "runs",
      label: "Sample size (runs)",
      target: `≥${SOFT_OPS.gates.minRuns}`,
      actual: String(kpi.runs),
      ok: kpi.runs >= SOFT_OPS.gates.minRuns,
      weight: 1.2,
    },
    {
      id: "boss",
      label: "Boss reach S1",
      target: `≥${Math.round(SOFT_OPS.gates.bossReach * 100)}%`,
      actual: `${Math.round(kpi.bossReachS1Rate * 100)}%`,
      ok: kpi.bossReachS1Rate >= SOFT_OPS.gates.bossReach || kpi.gates.bossReachOk,
      weight: 1.5,
    },
    {
      id: "session",
      label: "Session length",
      target: `≥${SOFT_OPS.gates.sessionMin}m`,
      actual: `${kpi.sessionMinAvg.toFixed(1)}m`,
      ok: kpi.sessionMinAvg >= SOFT_OPS.gates.sessionMin * 0.7 || kpi.gates.sessionOk,
      weight: 1,
    },
    {
      id: "d1",
      label: "D1 retention (proxy/UA)",
      target: `≥${Math.round(SOFT_OPS.gates.d1 * 100)}%`,
      actual: opts?.d1Rate != null ? `${Math.round(opts.d1Rate * 100)}%` : `proxy ~${Math.round(d1Proxy * 100)}%`,
      ok: (opts?.d1Rate ?? d1Proxy) >= SOFT_OPS.gates.d1 * 0.85,
      weight: 2,
    },
    {
      id: "d7",
      label: "D7 retention (proxy/UA)",
      target: `≥${Math.round(SOFT_OPS.gates.d7 * 100)}%`,
      actual: opts?.d7Rate != null ? `${Math.round(opts.d7Rate * 100)}%` : `proxy ~${Math.round(d7Proxy * 100)}%`,
      ok: (opts?.d7Rate ?? d7Proxy) >= SOFT_OPS.gates.d7 * 0.7,
      weight: 2,
    },
    {
      id: "mon",
      label: "Mon funnel alive",
      target: "starter/ad signals",
      actual: `st ${funnel.starter_view}/${funnel.starter_buy} · ad ${funnel.ad_reward}`,
      ok: funnel.starter_view + funnel.ad_reward + funnel.iap_click > 0 || kpi.adRewards > 0,
      weight: 1,
    },
    {
      id: "cpi",
      label: "CPI soft max",
      target: `≤$${SOFT_OPS.gates.cpiMax}`,
      actual: opts?.cpi != null ? `$${opts.cpi}` : "paste UA",
      ok: opts?.cpi != null ? opts.cpi <= SOFT_OPS.gates.cpiMax : false,
      weight: 1.5,
    },
    {
      id: "roas",
      label: "D7 ROAS",
      target: `≥${SOFT_OPS.gates.roasD7}`,
      actual: opts?.roasD7 != null ? String(opts.roasD7) : "paste UA",
      ok: opts?.roasD7 != null ? opts.roasD7 >= SOFT_OPS.gates.roasD7 : false,
      weight: 1.8,
    },
  ];

  let wSum = 0;
  let wOk = 0;
  for (const g of gates) {
    wSum += g.weight;
    if (g.ok) wOk += g.weight;
  }
  const score = Math.round((wOk / Math.max(0.01, wSum)) * 100);
  const criticalOk =
    gates.find((g) => g.id === "boss")!.ok &&
    gates.find((g) => g.id === "runs")!.ok &&
    (opts?.d1Rate != null ? gates.find((g) => g.id === "d1")!.ok : kpi.runs >= 20);

  let label: SoftVerdict["label"] = "RED";
  if (score >= 70 && criticalOk) label = "GREEN";
  else if (score >= 40) label = "YELLOW";

  const greenLight = label === "GREEN" && (opts?.cpi != null ? gates.find((g) => g.id === "cpi")!.ok : false);

  const checklist = [
    { id: "store", done: true, label: "Store listing assets (icon/feature)" },
    { id: "firebase", done: true, label: "Firebase/GA4 events wired" },
    { id: "fair", done: true, label: "Fair Meter + cosmetics-only mon" },
    { id: "ftue", done: true, label: "FTUE move→fight→echo path" },
    { id: "ads", done: funnel.ad_reward > 0 || kpi.adRewards > 0, label: "Rewarded ad path exercised" },
    { id: "starter", done: funnel.starter_view > 0, label: "Starter pack impression" },
    { id: "ua", done: opts?.cpi != null, label: "UA CPI pasted into dashboard" },
    { id: "art", done: true, label: "Art desire pack v3.50.1 live" },
  ];

  const nextActions: string[] = [];
  if (!gates.find((g) => g.id === "runs")!.ok) nextActions.push("Play 50+ instrumented runs (or UA sample)");
  if (!gates.find((g) => g.id === "boss")!.ok) nextActions.push("Improve S1→boss funnel / FTUE speed");
  if (opts?.cpi == null) nextActions.push("Paste CPI + D1/D7 from UA into Live Dashboard");
  if (!gates.find((g) => g.id === "mon")!.ok) nextActions.push("Force starter view + 1 rewarded ad in QA");
  if (label === "YELLOW") nextActions.push("Hold scale UA — soft markets only");
  if (label === "GREEN" && !greenLight) nextActions.push("Add CPI/ROAS to unlock full green light");
  if (label === "GREEN" && greenLight) nextActions.push("Scale UA 2–3× carefully · watch D7 ROAS");

  return {
    greenLight,
    score,
    label,
    gates,
    markets: SOFT_OPS.markets,
    funnel,
    kpi,
    checklist,
    nextActions,
  };
}

export function softLaunchPitchLine(v: SoftVerdict): string {
  return `${GAME_IDENTITY.title} soft ${v.label} ${v.score}/100 · green=${v.greenLight ? "YES" : "NO"} · markets ${SOFT_LAUNCH.markets.join("/")}`;
}
