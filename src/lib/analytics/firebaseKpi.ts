/**
 * Firebase KPI bridge — maps local KPI + soft-country metrics to GA4.
 * Safe without keys (no-op). With keys → DebugView + BigQuery export ready.
 */
import { AnalyticsEvents } from "./events";
import {
  initFirebaseAnalytics,
  isFirebaseConfigured,
  isFirebaseReady,
  logFirebaseEvent,
  setFirebaseUserProperties,
  readFirebaseConfig,
} from "./firebase";
import { getKpiSnapshot, getKpiDash, type KpiSnapshot } from "./kpiDash";
import { trackGa4Custom } from "./ga4CustomEvents";

/** Canonical GA4 event names for soft-launch dashboards */
export const FirebaseKpiEvents = {
  SESSION_START: AnalyticsEvents.SESSION_START,
  RUN_START: AnalyticsEvents.RUN_START,
  STAGE_CLEAR: AnalyticsEvents.STAGE_CLEAR,
  BOSS_REACH: AnalyticsEvents.BOSS_INTRO,
  BOSS_KILL: AnalyticsEvents.BOSS_KILL,
  PLAYER_DEATH: AnalyticsEvents.PLAYER_DEATH,
  REVIVE: AnalyticsEvents.REVIVE,
  LEVEL_UP: AnalyticsEvents.LEVEL_UP,
  DAILY_CLAIM: AnalyticsEvents.DAILY_CLAIM,
  HANGAR_UPGRADE: AnalyticsEvents.HANGAR_UPGRADE,
  DAY1_RETURN: AnalyticsEvents.DAY1_RETURN,
  DAY7_RETURN: AnalyticsEvents.DAY7_RETURN,
  KPI_SNAPSHOT: AnalyticsEvents.KPI_SNAPSHOT,
  SOFT_KPI: AnalyticsEvents.SOFT_KPI,
  ECHO_USE: "echo_use",
  MODE_SWAP: "mode_swap",
  RETURN_HOOK_CLAIM: "return_hook_claim",
  LIVEOPS_CLAIM: "liveops_claim",
  IAP_VIEW: "iap_view",
  SHOP_OPEN: "shop_open",
  FIRST_PLAY: "first_play",
  FTUE_COMPLETE: "ftue_complete",
  GREEN_LIGHT: "soft_green_light",
} as const;

/** GA4 custom dimensions to register (Admin → Custom definitions) */
export const GA4_CUSTOM_DIMENSIONS = [
  { eventParam: "session_id", uiName: "Session ID", scope: "event" },
  { eventParam: "stage", uiName: "Stage", scope: "event" },
  { eventParam: "boss_id", uiName: "Boss ID", scope: "event" },
  { eventParam: "market", uiName: "Soft market", scope: "event" },
  { eventParam: "cohort", uiName: "Soft cohort", scope: "event" },
  { eventParam: "build", uiName: "App build", scope: "event" },
  { eventParam: "platform", uiName: "Platform", scope: "event" },
  { eventParam: "install_day", uiName: "Install day", scope: "user" },
  { eventParam: "soft_market", uiName: "User soft market", scope: "user" },
  { eventParam: "green_light", uiName: "Soft green light", scope: "user" },
] as const;

/** Recommended Explorations / funnels */
export const GA4_FUNNELS = [
  {
    name: "FTUE → Boss1",
    steps: ["session_start", "first_play", "stage_clear", "boss_intro", "boss_kill"],
  },
  {
    name: "Echo adoption",
    steps: ["first_play", "echo_use", "stage_clear"],
  },
  {
    name: "Mon surface",
    steps: ["first_play", "shop_open", "iap_view", "iap_click"],
  },
  {
    name: "Return hooks",
    steps: ["stage_clear", "return_hook_claim", "session_start"],
  },
] as const;

const SNAP_KEY = "revoxel_fb_kpi_last_snap_v1";

function clipParams(
  params?: Record<string, string | number | boolean | null | undefined>,
): Record<string, string | number> {
  const out: Record<string, string | number> = {
    app: "mnemora",
    kpi: 1,
  };
  if (!params) return out;
  let n = 0;
  for (const [k, v] of Object.entries(params)) {
    if (n >= 24) break;
    if (v === undefined || v === null) continue;
    const key = k.slice(0, 40);
    if (typeof v === "boolean") out[key] = v ? 1 : 0;
    else if (typeof v === "number") out[key] = Number.isFinite(v) ? v : 0;
    else out[key] = String(v).slice(0, 100);
    n++;
  }
  return out;
}

/**
 * Fire a KPI event to Firebase (queues via re-init if needed).
 * Never throws. Safe offline / without keys.
 */
export async function firebaseKpiTrack(
  name: string,
  params?: Record<string, string | number | boolean | null | undefined>,
): Promise<void> {
  if (typeof window === "undefined") return;
  const payload = clipParams(params);

  if (!isFirebaseConfigured()) {
    if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
      // eslint-disable-next-line no-console
      console.log(`%c[fb-kpi:local] ${name}`, "color:#fbbf24", payload);
    }
    return;
  }

  if (!isFirebaseReady()) {
    await initFirebaseAnalytics();
  }
  await logFirebaseEvent(name.slice(0, 40), payload);
}

/** Push full soft-launch KPI snapshot (call every N sessions or on summary) */
export async function pushKpiSnapshotToFirebase(reason = "manual"): Promise<KpiSnapshot | null> {
  try {
    const snap = getKpiSnapshot();
    const dash = getKpiDash();
    const softMod = await import("./softCountryKpi");
    const soft = softMod.softCountryReport();

    await trackGa4Custom("kpi_snapshot", {
      reason,
      runs: snap.runs,
      deaths: snap.deaths,
      revives: snap.revives,
      boss_reach_s1: Math.round(snap.bossReachS1Rate * 1000) / 1000,
      boss_kill_s1: Math.round(snap.bossKillS1Rate * 1000) / 1000,
      stage_max: snap.stageMax,
      stage_avg: Math.round(snap.stageAvg * 10) / 10,
      draft_rate: Math.round(snap.draftRate * 100) / 100,
      death_revive_rate: Math.round(snap.deathReviveRate * 1000) / 1000,
      session_min_avg: Math.round(snap.sessionMinAvg * 10) / 10,
      day1_returns: snap.day1Returns,
      day7_returns: snap.day7Returns,
      boss_ttk_avg: snap.bossTtkAvg,
      gate_boss: snap.gates.bossReachOk ? 1 : 0,
      gate_session: snap.gates.sessionOk ? 1 : 0,
      soft_green: soft.greenLight ? 1 : 0,
      soft_market: soft.market,
      soft_sessions: soft.sessions,
      soft_echo: Math.round(soft.rates.echoUse * 1000) / 1000,
      soft_iap_view: Math.round(soft.rates.iapView * 1000) / 1000,
      install_day: dash.installDay || "",
    });

    await trackGa4Custom("soft_kpi", {
      market: soft.market,
      green_light: soft.greenLight ? 1 : 0,
      sessions: soft.sessions,
      echo_use: Math.round(soft.rates.echoUse * 1000) / 1000,
      iap_view: Math.round(soft.rates.iapView * 1000) / 1000,
      boss_reach: Math.round(soft.rates.bossReach * 1000) / 1000,
      return_days: soft.rates.returnDays,
      line: soft.line.slice(0, 100),
    });

    if (soft.greenLight) {
      await trackGa4Custom("soft_green_light", {
        market: soft.market,
        sessions: soft.sessions,
      });
    }

    await setFirebaseUserProperties({
      soft_market: soft.market.slice(0, 8),
      green_light: soft.greenLight ? "yes" : "no",
      install_day: (dash.installDay || "unk").slice(0, 16),
      stage_max: String(snap.stageMax).slice(0, 8),
    });

    try {
      localStorage.setItem(SNAP_KEY, String(Date.now()));
    } catch {
      /* */
    }
    try {
      const aud = await import("./ga4Audiences");
      await aud.syncGa4Audiences(reason);
    } catch {
      /* */
    }
    return snap;
  } catch {
    return null;
  }
}

/** Throttled snapshot (min 5 min between auto pushes) */
export async function maybePushKpiSnapshot(reason = "auto"): Promise<void> {
  try {
    const last = Number(localStorage.getItem(SNAP_KEY) || 0);
    if (Date.now() - last < 5 * 60_000 && reason === "auto") return;
  } catch {
    /* */
  }
  await pushKpiSnapshotToFirebase(reason);
}

export function firebaseKpiStatus(): {
  configured: boolean;
  ready: boolean;
  projectId: string | null;
  measurementId: string | null;
  line: string;
} {
  const cfg = readFirebaseConfig();
  let softLine = "soft n/a";
  try {
    // sync best-effort (module already loaded after first softTrack)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
  } catch { /* */ }
  return {
    configured: isFirebaseConfigured(),
    ready: isFirebaseReady(),
    projectId: cfg?.projectId ?? null,
    measurementId: cfg?.measurementId ?? null,
    line: cfg
      ? `Firebase ${cfg.projectId} · ${isFirebaseReady() ? "READY" : "INIT…"} · ${softLine}`
      : `Firebase OFF (set VITE_FIREBASE_*) · local KPI only`,
  };
}

export async function firebaseKpiStatusAsync() {
  const base = firebaseKpiStatus();
  try {
    const soft = (await import("./softCountryKpi")).softCountryReport();
    return {
      ...base,
      soft,
      line: base.configured
        ? `Firebase ${base.projectId} · ${base.ready ? "READY" : "INIT…"} · ${soft.line}`
        : `Firebase OFF · ${soft.line}`,
    };
  } catch {
    return { ...base, soft: null };
  }
}

/** Map soft local events → GA4 names */
export const SOFT_TO_FIREBASE: Record<string, string> = {
  ftue_complete: FirebaseKpiEvents.FTUE_COMPLETE,
  first_play: FirebaseKpiEvents.FIRST_PLAY,
  stage_clear: FirebaseKpiEvents.STAGE_CLEAR,
  boss_reach: FirebaseKpiEvents.BOSS_REACH,
  boss_kill: FirebaseKpiEvents.BOSS_KILL,
  echo_use: FirebaseKpiEvents.ECHO_USE,
  mode_swap: FirebaseKpiEvents.MODE_SWAP,
  return_hook_claim: FirebaseKpiEvents.RETURN_HOOK_CLAIM,
  liveops_claim: FirebaseKpiEvents.LIVEOPS_CLAIM,
  iap_view: FirebaseKpiEvents.IAP_VIEW,
  iap_click: AnalyticsEvents.IAP_CLICK,
  shop_open: FirebaseKpiEvents.SHOP_OPEN,
  death: FirebaseKpiEvents.PLAYER_DEATH,
  session_end: AnalyticsEvents.SESSION_START,
};
