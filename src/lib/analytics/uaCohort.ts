/**
 * Live UA / retention cohort helpers — local + Firebase-mirroring.
 * Soft-launch: measure before paid UA. Scale: needs real device + remote dashboard.
 */
import { getKpiDash, type KpiDash } from "./kpiDash";
import { AnalyticsEvents } from "./events";
import { isFirebaseReady, logFirebaseEvent } from "./firebase";

export type UaRetentionReport = {
  installDay: string;
  sessions: number;
  runs: number;
  returnDayCount: number;
  /** crude: D1 events / max(1, sessions after install) */
  d1Events: number;
  d7Events: number;
  /** estimated rates for dashboard (local single-device) */
  d1Rate: number;
  d7Rate: number;
  bossReachRate: number;
  reviveRate: number;
  sessionMinAvg: number;
  gates: {
    d1Ok: boolean;
    d7Ok: boolean;
    sessionOk: boolean;
    bossOk: boolean;
    readyForSoftUa: boolean;
  };
  line: string;
};

function dayDiff(a: string, b: string): number {
  const pa = a.split("-").map(Number);
  const pb = b.split("-").map(Number);
  const da = Date.UTC(pa[0]!, pa[1]! - 1, pa[2]!);
  const db = Date.UTC(pb[0]!, pb[1]! - 1, pb[2]!);
  return Math.round((db - da) / 86400000);
}

export function getUaRetentionReport(d: KpiDash = getKpiDash()): UaRetentionReport {
  const sessions = Math.max(1, d.sessions);
  const runs = Math.max(0, d.runs);
  const d1 = d.day1Returns || 0;
  const d7 = d.day7Returns || 0;
  // Single-device local rates: event counts normalized by sessions (honest micro-cohort)
  const d1Rate = Math.min(1, d1 / sessions);
  const d7Rate = Math.min(1, d7 / sessions);
  const bossReachRate = runs > 0 ? d.bossReachS1 / runs : 0;
  const reviveRate = d.deaths > 0 ? d.revives / d.deaths : 0;
  const sessionMinAvg = d.sessions > 0 ? d.sessionSecSum / d.sessions / 60 : 0;

  const d1Ok = d1 >= 1 || d1Rate >= 0.25;
  const d7Ok = d7 >= 1 || d7Rate >= 0.1;
  const sessionOk = sessionMinAvg >= 2.5 && sessionMinAvg <= 12;
  const bossOk = bossReachRate >= 0.35 || d.bossReachS1 >= 1;
  const readyForSoftUa = d.runs >= 5 && (d1Ok || d.sessions >= 3) && bossOk;

  const line = `UA · D1×${d1} D7×${d7} · boss ${Math.round(bossReachRate * 100)}% · sess ${sessionMinAvg.toFixed(1)}m · returns ${d.returnDays?.length ?? 0}d · softUA ${readyForSoftUa ? "GO" : "HOLD"}`;

  return {
    installDay: d.installDay || "—",
    sessions: d.sessions,
    runs: d.runs,
    returnDayCount: d.returnDays?.length ?? 0,
    d1Events: d1,
    d7Events: d7,
    d1Rate,
    d7Rate,
    bossReachRate,
    reviveRate,
    sessionMinAvg,
    gates: { d1Ok, d7Ok, sessionOk, bossOk, readyForSoftUa },
    line,
  };
}

/** QA: simulate D1 or D7 return without waiting real calendar */
export function simulateUaReturn(dayOffset: 1 | 7): UaRetentionReport {
  const d = getKpiDash();
  const today = new Date();
  const install = new Date(today);
  install.setUTCDate(install.getUTCDate() - dayOffset);
  const installKey = `${install.getUTCFullYear()}-${install.getUTCMonth() + 1}-${install.getUTCDate()}`;
  const todayKey = `${today.getUTCFullYear()}-${today.getUTCMonth() + 1}-${today.getUTCDate()}`;

  try {
    const raw = localStorage.getItem("revoxel_kpi_dash_v2");
    const obj = raw ? JSON.parse(raw) : {};
    obj.installDay = installKey;
    obj.sessions = (obj.sessions || 0) + 1;
    obj.lastSessionAt = Date.now();
    if (!Array.isArray(obj.returnDays)) obj.returnDays = [];
    if (!obj.returnDays.includes(todayKey)) {
      obj.returnDays = [...obj.returnDays, todayKey].slice(-60);
      if (dayOffset === 1) obj.day1Returns = (obj.day1Returns || 0) + 1;
      if (dayOffset === 7) obj.day7Returns = (obj.day7Returns || 0) + 1;
    }
    localStorage.setItem("revoxel_kpi_dash_v2", JSON.stringify(obj));
    localStorage.setItem("revoxel_install_day_v1", installKey);
  } catch {
    /* */
  }

  if (isFirebaseReady()) {
    logFirebaseEvent(
      dayOffset === 1 ? AnalyticsEvents.DAY1_RETURN : AnalyticsEvents.DAY7_RETURN,
      { simulated: 1, day_offset: dayOffset },
    );
  }

  return getUaRetentionReport();
}

export function emitUaSnapshot() {
  const r = getUaRetentionReport();
  if (isFirebaseReady()) {
    logFirebaseEvent(AnalyticsEvents.KPI_SNAPSHOT, {
      d1: r.d1Events,
      d7: r.d7Events,
      d1_rate: Math.round(r.d1Rate * 1000) / 1000,
      d7_rate: Math.round(r.d7Rate * 1000) / 1000,
      soft_ua: r.gates.readyForSoftUa ? 1 : 0,
      runs: r.runs,
    });
  }
  return r;
}
