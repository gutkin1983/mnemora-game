/**
 * Local KPI dashboard — soft-launch retention funnel + gates.
 * Mirrors Firebase events for offline/dev; production still emits via analytics.
 */
import { AnalyticsEvents, type AnalyticsParams } from "./events";
import {
  isFirebaseReady,
  isFirebaseConfigured,
  logFirebaseEvent,
  initFirebaseAnalytics,
} from "./firebase";

const KEY = "revoxel_kpi_dash_v2";
const INSTALL_KEY = "revoxel_install_day_v1";

export type KpiDash = {
  runs: number;
  deaths: number;
  revives: number;
  bossReachS1: number;
  bossKillS1: number;
  stageSum: number;
  stageMax: number;
  stagesCleared: number;
  adRewards: number;
  firstPurchase: boolean;
  lastBossId?: string;
  /** level-ups (draft opens) */
  levelUps: number;
  /** first draft within run */
  drafts: number;
  dailyClaims: number;
  hangarUpgrades: number;
  sessions: number;
  sessionSecSum: number;
  /** install calendar day yyyy-m-d */
  installDay?: string;
  /** distinct return days after install */
  returnDays: string[];
  day1Returns: number;
  day7Returns: number;
  bossTtkSum?: number;
  bossTtkN?: number;
  bossTtkLast?: number;
  bossTtkAvg?: number;
  lastSessionAt?: number;
  /** ms to first level-up in a run (last) */
  lastDraftMs?: number;
};

export type KpiSnapshot = {
  runs: number;
  deaths: number;
  revives: number;
  bossReachS1Rate: number;
  bossKillS1Rate: number;
  stageMax: number;
  stageAvg: number;
  draftRate: number;
  deathReviveRate: number;
  adRewards: number;
  sessions: number;
  sessionMinAvg: number;
  day1Returns: number;
  day7Returns: number;
  bossTtkAvg: number;
  gates: {
    bossReachOk: boolean;
    sessionOk: boolean;
    hasRuns: boolean;
  };
  line: string;
};

function empty(): KpiDash {
  return {
    runs: 0,
    deaths: 0,
    revives: 0,
    bossReachS1: 0,
    bossKillS1: 0,
    stageSum: 0,
    stageMax: 0,
    stagesCleared: 0,
    adRewards: 0,
    firstPurchase: false,
    levelUps: 0,
    drafts: 0,
    dailyClaims: 0,
    hangarUpgrades: 0,
    sessions: 0,
    sessionSecSum: 0,
    returnDays: [],
    day1Returns: 0,
    day7Returns: 0,
  };
}

function load(): KpiDash {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...JSON.parse(raw) };
  } catch {
    /* */
  }
  return empty();
}

function save(d: KpiDash) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* */
  }
}

function todayKey(): string {
  const n = new Date();
  return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`;
}

function dayDiff(a: string, b: string): number {
  const pa = a.split("-").map(Number);
  const pb = b.split("-").map(Number);
  const da = new Date(pa[0]!, pa[1]! - 1, pa[2]!);
  const db = new Date(pb[0]!, pb[1]! - 1, pb[2]!);
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

function emit(name: string, params?: AnalyticsParams) {
  const payload = {
    session: "kpi",
    ...Object.fromEntries(
      Object.entries(params ?? {}).map(([k, v]) => [
        k,
        typeof v === "boolean" ? (v ? 1 : 0) : (v as string | number),
      ]),
    ),
  };
  const send = () => {
    if (isFirebaseReady()) void logFirebaseEvent(name, payload);
  };
  if (isFirebaseReady()) {
    send();
  } else if (isFirebaseConfigured()) {
    void initFirebaseAnalytics().then(() => send());
  } else if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
    // eslint-disable-next-line no-console
    console.log(`%c[kpi:local] ${name}`, "color:#a78bfa", payload);
  }
}

/** Call on every app open (after consent). Tracks install day + D1/D7 return. */
export function kpiOnSessionStart() {
  const d = load();
  const today = todayKey();
  if (!d.installDay) {
    try {
      const legacy = localStorage.getItem(INSTALL_KEY);
      d.installDay = legacy || today;
      localStorage.setItem(INSTALL_KEY, d.installDay);
    } catch {
      d.installDay = today;
    }
  }
  d.sessions += 1;
  d.lastSessionAt = Date.now();

  if (d.installDay && d.installDay !== today) {
    const diff = dayDiff(d.installDay, today);
    if (!d.returnDays.includes(today)) {
      d.returnDays = [...d.returnDays, today].slice(-60);
      if (diff === 1) {
        d.day1Returns += 1;
        emit(AnalyticsEvents.DAY1_RETURN, {
          install_day: d.installDay,
          return_day: today,
          sessions: d.sessions,
        });
      }
      if (diff === 7) {
        d.day7Returns += 1;
        emit("day7_return", {
          install_day: d.installDay,
          return_day: today,
          sessions: d.sessions,
        });
      }
      emit("return_day", { day_offset: diff, sessions: d.sessions });
    }
  }

  save(d);
  emit(AnalyticsEvents.SESSION_START, {
    sessions: d.sessions,
    runs: d.runs,
    install_day: d.installDay,
  });
}

/** Approx session duration when leaving play / summary */
export function kpiOnSessionTick(sec: number) {
  if (sec <= 0 || sec > 7200) return;
  const d = load();
  d.sessionSecSum += sec;
  save(d);
}

export function kpiOnRunStart() {
  const d = load();
  d.runs += 1;
  save(d);
  emit(AnalyticsEvents.RUN_START, { runs: d.runs });
}

export function kpiOnBossIntro(stage: number, bossId?: string) {
  const d = load();
  if (stage === 5) {
    d.bossReachS1 += 1;
    emit(AnalyticsEvents.BOSS_INTRO, {
      stage,
      boss_id: bossId ?? "overlord",
      boss_reach_s1_total: d.bossReachS1,
      boss_reach_rate:
        d.runs > 0 ? Math.round((d.bossReachS1 / d.runs) * 1000) / 1000 : 0,
    });
  }
  d.lastBossId = bossId;
  save(d);
}

export function kpiOnBossKill(stage: number, bossId?: string, ttkSec?: number) {
  const d = load();
  if (stage === 5) d.bossKillS1 += 1;
  if (typeof ttkSec === "number" && ttkSec > 0) {
    const prev = d.bossTtkSum ?? 0;
    const n = d.bossTtkN ?? 0;
    d.bossTtkSum = prev + ttkSec;
    d.bossTtkN = n + 1;
    d.bossTtkLast = ttkSec;
    d.bossTtkAvg = Math.round(((prev + ttkSec) / (n + 1)) * 10) / 10;
  }
  emit(AnalyticsEvents.BOSS_KILL, {
    stage,
    boss_id: bossId ?? "overlord",
    boss_ttk_sec: ttkSec ?? 0,
  });
  save(d);
}

export function kpiOnStageClear(stage: number) {
  const d = load();
  d.stagesCleared += 1;
  d.stageSum += stage;
  d.stageMax = Math.max(d.stageMax, stage);
  save(d);
  emit(AnalyticsEvents.STAGE_CLEAR, { stage, stages_cleared: d.stagesCleared });
}

export function kpiOnDeath(stage: number) {
  const d = load();
  d.deaths += 1;
  d.stageSum += stage;
  d.stageMax = Math.max(d.stageMax, stage);
  save(d);
  emit(AnalyticsEvents.PLAYER_DEATH, { stage, deaths: d.deaths });
}

export function kpiOnRevive(free: boolean) {
  const d = load();
  d.revives += 1;
  save(d);
  emit(AnalyticsEvents.REVIVE, { free: free ? 1 : 0, revives: d.revives });
}

export function kpiOnAdReward() {
  const d = load();
  d.adRewards += 1;
  save(d);
  emit(AnalyticsEvents.AD_REWARD, { ad_rewards: d.adRewards });
}

export function kpiOnLevelUp(level: number, stage: number) {
  const d = load();
  d.levelUps += 1;
  d.drafts += 1;
  save(d);
  emit(AnalyticsEvents.LEVEL_UP, { level, stage, drafts: d.drafts });
}

export function kpiOnDailyClaim(streak: number, reward: number, milestone: number) {
  const d = load();
  d.dailyClaims += 1;
  save(d);
  emit(AnalyticsEvents.DAILY_CLAIM, {
    streak,
    reward,
    milestone,
    daily_claims: d.dailyClaims,
  });
  if (milestone > 0) {
    emit("streak_milestone", { streak, milestone, reward });
  }
}

export function kpiOnHangarUpgrade(key: string, rank: number) {
  const d = load();
  d.hangarUpgrades += 1;
  save(d);
  emit(AnalyticsEvents.HANGAR_UPGRADE, {
    upgrade: key,
    rank,
    hangar_upgrades: d.hangarUpgrades,
  });
}

export function getKpiDash(): KpiDash {
  return load();
}

export function getKpiSnapshot(): KpiSnapshot {
  const d = load();
  const runs = Math.max(0, d.runs);
  const bossReachS1Rate = runs > 0 ? d.bossReachS1 / runs : 0;
  const bossKillS1Rate = runs > 0 ? d.bossKillS1 / runs : 0;
  const n = Math.max(1, d.stagesCleared + d.deaths);
  const stageAvg =
    d.stagesCleared + d.deaths > 0 ? d.stageSum / n : 0;
  const draftRate = runs > 0 ? d.drafts / runs : 0;
  const deathReviveRate = d.deaths > 0 ? d.revives / d.deaths : 0;
  const sessionMinAvg =
    d.sessions > 0 ? d.sessionSecSum / d.sessions / 60 : 0;
  const line = formatKpiDashboard();
  return {
    runs,
    deaths: d.deaths,
    revives: d.revives,
    bossReachS1Rate,
    bossKillS1Rate,
    stageMax: d.stageMax,
    stageAvg,
    draftRate,
    deathReviveRate,
    adRewards: d.adRewards,
    sessions: d.sessions,
    sessionMinAvg,
    day1Returns: d.day1Returns,
    day7Returns: d.day7Returns,
    bossTtkAvg: d.bossTtkAvg ?? 0,
    gates: {
      bossReachOk: bossReachS1Rate >= 0.35 || runs < 5,
      sessionOk: sessionMinAvg === 0 || (sessionMinAvg >= 3 && sessionMinAvg <= 10),
      hasRuns: runs >= 1,
    },
    line,
  };
}

export function formatKpiDashboard(): string {
  const d = load();
  const reach = d.runs > 0 ? Math.round((d.bossReachS1 / d.runs) * 100) : 0;
  const n = Math.max(1, d.stagesCleared + d.deaths);
  const med =
    d.stagesCleared + d.deaths > 0 ? (d.stageSum / n).toFixed(1) : "—";
  const sessMin =
    d.sessions > 0
      ? (d.sessionSecSum / d.sessions / 60).toFixed(1)
      : "—";
  return `KPI · runs ${d.runs} · boss_reach_s1 ${reach}% · stage~${med} · max ${d.stageMax} · draft ${d.drafts} · revive ${d.revives}/${d.deaths} · sess ${sessMin}m · D1×${d.day1Returns} D7×${d.day7Returns} · ads ${d.adRewards}${
    d.lastBossId ? ` · last ${d.lastBossId}` : ""
  } · gates boss≥35% sess 3–8m`;
}

/** Emit full snapshot (call from legal/debug or periodic) */
export function kpiEmitSnapshot() {
  const s = getKpiSnapshot();
  emit("kpi_snapshot", {
    runs: s.runs,
    boss_reach_s1: Math.round(s.bossReachS1Rate * 1000) / 1000,
    draft_rate: Math.round(s.draftRate * 1000) / 1000,
    revive_rate: Math.round(s.deathReviveRate * 1000) / 1000,
    session_min: Math.round(s.sessionMinAvg * 10) / 10,
    day1_returns: s.day1Returns,
    day7_returns: s.day7Returns,
    hangar_upgrades: load().hangarUpgrades,
    daily_claims: load().dailyClaims,
  });
  return s;
}
