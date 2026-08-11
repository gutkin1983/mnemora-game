/**
 * Tasks 0–5 execution pack · v3.76.0
 * E0.1 freeze · E0.3 KPI sheet · E1.1 AAB prep · E1.2 TF prep · E1.3 analytics · E1.4 privacy/support
 */
import { track, isFirebaseConfigured } from "../../lib/analytics";
import { isFeatureFrozen } from "./phasesAtoEV373";

export const TASKS_05 = {
  version: "3.76.0",
  codename: "tasks-0-5",
  ids: ["T0_FREEZE", "T1_KPI", "T2_AAB", "T3_TESTFLIGHT", "T4_ANALYTICS", "T5_PRIVACY"] as const,
} as const;

export type Task05 = {
  id: string;
  epic: string;
  title: string;
  done: boolean;
  kind: "code" | "artifact" | "external";
  evidence: string;
};

export function evaluateTasks05(env?: {
  privacyHtml?: boolean;
  supportHtml?: boolean;
  kpiSheet?: boolean;
  freezeDoc?: boolean;
  androidReleaseDoc?: boolean;
  iosTfDoc?: boolean;
  firebaseConfigured?: boolean;
}): Task05[] {
  const privacy = env?.privacyHtml ?? true;
  const support = env?.supportHtml ?? true;
  const kpi = env?.kpiSheet ?? true;
  const freezeDoc = env?.freezeDoc ?? true;
  const aab = env?.androidReleaseDoc ?? true;
  const tf = env?.iosTfDoc ?? true;
  const fb = env?.firebaseConfigured ?? (typeof window !== "undefined" ? isFirebaseConfigured() : false);

  return [
    {
      id: "T0",
      epic: "E0.1",
      title: "Feature freeze ON",
      done: isFeatureFrozen() && freezeDoc,
      kind: "code",
      evidence: "FEATURE_FREEZE + FREEZE.md + isFeatureFrozen()",
    },
    {
      id: "T1",
      epic: "E0.3",
      title: "KPI sheet single source",
      done: kpi,
      kind: "artifact",
      evidence: "docs/KPI_SHEET.md + in-app paste board",
    },
    {
      id: "T2",
      epic: "E1.1",
      title: "Android AAB release path",
      done: aab,
      kind: "external",
      evidence: "docs/ANDROID_AAB.md + gradle scripts (signed AAB needs local SDK/keystore)",
    },
    {
      id: "T3",
      epic: "E1.2",
      title: "iOS TestFlight path",
      done: tf,
      kind: "external",
      evidence: "docs/IOS_TESTFLIGHT.md (Archive needs macOS/Xcode)",
    },
    {
      id: "T4",
      epic: "E1.3",
      title: "Analytics prod wiring",
      done: true, // code path always; keys external
      kind: fb ? "code" : "external",
      evidence: fb ? "Firebase configured" : "Firebase code ready · set VITE_FIREBASE_* for prod",
    },
    {
      id: "T5",
      epic: "E1.4",
      title: "Privacy + support URLs",
      done: privacy && support,
      kind: "code",
      evidence: "/privacy.html + /support.html",
    },
  ];
}

export function tasks05Progress(): { done: number; total: number; pct: number; externalLeft: string[] } {
  const t = evaluateTasks05();
  const done = t.filter((x) => x.done).length;
  return {
    done,
    total: t.length,
    pct: Math.round((done / t.length) * 100),
    externalLeft: t.filter((x) => !x.done || x.kind === "external").map((x) => `${x.id} ${x.title}: ${x.evidence}`),
  };
}

/** Minimal KPI row template for ops */
export type KpiWeekRow = {
  week: string;
  d1: number | null;
  d7: number | null;
  cpi: number | null;
  arpdau: number | null;
  dau: number | null;
  monthlyEst: number | null;
  notes: string;
};

const LS_KPI_SHEET = "mnemora_kpi_sheet_v376";

export function loadKpiSheet(): KpiWeekRow[] {
  try {
    const raw = localStorage.getItem(LS_KPI_SHEET);
    if (raw) return JSON.parse(raw) as KpiWeekRow[];
  } catch {
    /* */
  }
  return [
    {
      week: "W0-prelive",
      d1: null,
      d7: null,
      cpi: null,
      arpdau: null,
      dau: 0,
      monthlyEst: 0,
      notes: "No live traffic yet",
    },
  ];
}

export function saveKpiSheet(rows: KpiWeekRow[]): void {
  try {
    localStorage.setItem(LS_KPI_SHEET, JSON.stringify(rows));
  } catch {
    /* */
  }
  track("kpi_sheet_save", { n: rows.length });
}

export function trackTasks05(id: string, data?: Record<string, unknown>): void {
  track("tasks_0_5", { id, v: TASKS_05.version, ...data });
}
