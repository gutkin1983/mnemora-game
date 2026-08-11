/**
 * Game analytics facade.
 * - With VITE_FIREBASE_* → Firebase Analytics (GA4)
 * - Without → console debug ring buffer
 */
import {
  AnalyticsEvents,
  type AnalyticsEventName,
  type AnalyticsParams,
} from "./events";
import {
  initFirebaseAnalytics,
  isFirebaseConfigured,
  isFirebaseReady,
  logFirebaseEvent,
  setAnalyticsCollection,
  setFirebaseUserId,
  setFirebaseUserProperties,
} from "./firebase";

export { AnalyticsEvents, type AnalyticsEventName, type AnalyticsParams };
export {
  isFirebaseConfigured,
  isFirebaseReady,
  setFirebaseUserId,
  setFirebaseUserProperties,
  setAnalyticsCollection,
};

const DEBUG =
  import.meta.env.DEV ||
  import.meta.env.VITE_ANALYTICS_DEBUG === "1" ||
  (typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("analytics_debug") === "1");

type Queued = { name: string; params?: AnalyticsParams; t: number };

const queue: Queued[] = [];
const MAX_QUEUE = 120;
let initialized = false;
let sessionId =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8)
    : `s${Date.now().toString(36)}`;

function sanitize(params?: AnalyticsParams): Record<string, string | number> {
  const out: Record<string, string | number> = {
    session_id: sessionId,
    app: "mnemora",
    platform:
      typeof navigator !== "undefined" && /iphone|ipad|android/i.test(navigator.userAgent)
        ? "mobile_web"
        : "web",
  };
  if (!params) return out;
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "boolean") out[k] = v ? 1 : 0;
    else if (typeof v === "number") out[k] = Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
    else out[k] = String(v).slice(0, 100);
  }
  return out;
}

async function flushQueue(): Promise<void> {
  if (!isFirebaseReady()) return;
  const batch = queue.slice(-MAX_QUEUE);
  for (const item of batch) {
    await logFirebaseEvent(item.name, sanitize(item.params));
  }
}

/** Call once on app mount. Safe to call multiple times. */
export async function initAnalytics(opts?: {
  locale?: string;
  build?: string;
  /** false = privacy not accepted yet */
  consent?: boolean;
}): Promise<void> {
  if (typeof window === "undefined") return;
  // Production release gate: warn (do not crash) if Firebase missing
  if (import.meta.env.PROD && !isFirebaseConfigured()) {
    console.error(
      "[mnemora] RELEASE GATE: Firebase not configured. Set VITE_FIREBASE_* or run check:release.",
    );
    // Surface to window for store QA harness
    (window as unknown as { __MNEMORA_RELEASE_FAIL__?: string }).__MNEMORA_RELEASE_FAIL__ =
      "firebase_missing";
    track("analytics_unconfigured_prod", { build: opts?.build ?? "unknown", hard: 1 });
  }

  if (opts?.consent === false) {
    await setAnalyticsCollection(false);
  }

  if (initialized) {
    if (opts?.consent === true) {
      await setAnalyticsCollection(true);
      await flushQueue();
    }
    return;
  }
  initialized = true;

  const ok = await initFirebaseAnalytics();
  const locale =
    opts?.locale ||
    (typeof navigator !== "undefined" ? navigator.language : "und");

  if (opts?.consent === false) {
    await setAnalyticsCollection(false);
  } else {
    await setAnalyticsCollection(true);
  }

  await setFirebaseUserProperties({
    client: "web",
    game: "mnemora",
    locale: locale.slice(0, 16),
    build: String(opts?.build || import.meta.env.MODE).slice(0, 36),
  });

  track(AnalyticsEvents.SESSION_START, {
    locale,
    firebase: ok ? 1 : 0,
    build: opts?.build || import.meta.env.MODE,
    configured: isFirebaseConfigured() ? 1 : 0,
  });
  track(AnalyticsEvents.APP_OPEN, {
    locale,
    firebase: ok ? 1 : 0,
    build: opts?.build || import.meta.env.MODE,
  });

  if (ok) await flushQueue();

  // engagement when tab visible again
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      track(AnalyticsEvents.APP_OPEN, { resume: 1 });
    }
  });

  if (DEBUG) {
    console.info(
      `[analytics] ready firebase=${ok} configured=${isFirebaseConfigured()} session=${sessionId}`,
    );
  }
}

/** Enable/disable collection after privacy consent */
export async function setAnalyticsConsent(granted: boolean): Promise<void> {
  await setAnalyticsCollection(granted);
  if (granted) {
    if (!initialized) await initAnalytics({ consent: true });
    else await flushQueue();
    track(AnalyticsEvents.APP_OPEN, { consent: 1 });
  }
}

export function track(name: AnalyticsEventName | string, params?: AnalyticsParams): void {
  if (typeof window === "undefined") return;

  const payload = sanitize(params);
  queue.push({ name, params, t: Date.now() });
  if (queue.length > MAX_QUEUE) queue.shift();

  if (DEBUG) {
    // eslint-disable-next-line no-console
    console.log(`%c[analytics] ${name}`, "color:#2de2e6", payload);
  }

  if (isFirebaseReady()) {
    void logFirebaseEvent(name, payload);
  } else if (isFirebaseConfigured() && !initialized) {
    void initAnalytics().then(() => {
      void logFirebaseEvent(name, payload);
    });
  }
}

export function trackScreen(screenName: string, extras?: AnalyticsParams): void {
  track(AnalyticsEvents.SCREEN_VIEW, {
    screen_name: screenName,
    firebase_screen: screenName,
    ...extras,
  });
}

export function getAnalyticsDebugSnapshot(): Queued[] {
  return queue.slice(-40);
}

export function getSessionId(): string {
  return sessionId;
}

// —— Typed game helpers (used by engine / GameApp) ——

export function trackRunStart(p: AnalyticsParams): void {
  track(AnalyticsEvents.RUN_START, p);
}
export function trackStageClear(p: AnalyticsParams): void {
  track(AnalyticsEvents.STAGE_CLEAR, p);
}
export function trackStageEnter(p: AnalyticsParams): void {
  track(AnalyticsEvents.STAGE_ENTER, p);
}
export function trackAbilityPick(p: AnalyticsParams): void {
  track(AnalyticsEvents.ABILITY_PICK, p);
}
export function trackRunEnd(p: AnalyticsParams): void {
  track(AnalyticsEvents.RUN_END, p);
}
export function trackHangarUpgrade(p: AnalyticsParams): void {
  track(AnalyticsEvents.HANGAR_UPGRADE, p);
}
export function trackSkinUnlock(p: AnalyticsParams): void {
  track(AnalyticsEvents.SKIN_UNLOCK, p);
}
export function trackAd(p: AnalyticsParams & { kind?: string; placement?: string }): void {
  if (p.kind === "reward") track(AnalyticsEvents.AD_REWARD, p);
  else if (p.kind === "impression") track(AnalyticsEvents.AD_IMPRESSION, p);
  else if (p.kind === "error") track(AnalyticsEvents.AD_ERROR, p);
  else track(AnalyticsEvents.AD_IMPRESSION, p);
}
export function trackWeaponEquip(p: AnalyticsParams): void {
  track("weapon_equip", p);
}
export function trackPlayerDeath(p?: AnalyticsParams): void {
  track(AnalyticsEvents.PLAYER_DEATH, p);
}
export function trackRevive(p?: AnalyticsParams): void {
  track(AnalyticsEvents.REVIVE, p);
}

export {
  formatKpiDashboard,
  getKpiDash,
  getKpiSnapshot,
  kpiOnRunStart,
  kpiOnBossIntro,
  kpiOnBossKill,
  kpiOnStageClear,
  kpiOnDeath,
  kpiOnAdReward,
  kpiOnSessionStart,
  kpiOnDailyClaim,
  kpiOnHangarUpgrade,
  kpiEmitSnapshot,
} from "./kpiDash";

export {
  firebaseKpiTrack,
  pushKpiSnapshotToFirebase,
  maybePushKpiSnapshot,
  firebaseKpiStatus,
  FirebaseKpiEvents,
  GA4_CUSTOM_DIMENSIONS,
  GA4_FUNNELS,
} from "./firebaseKpi";

export {
  softTrack,
  softOnSessionStart,
  softSetCountryHint,
  softCountryReport,
  softKpiDevPanel,
  SOFT_COUNTRY,
} from "./softCountryKpi";


export function trackDeathShare(p?: AnalyticsParams): void {
  track(AnalyticsEvents.DEATH_SHARE, p);
}
export function trackScenarioEnter(p?: AnalyticsParams): void {
  track(AnalyticsEvents.SCENARIO_ENTER, p);
}
export function trackWeaponSwap(p?: AnalyticsParams): void {
  track(AnalyticsEvents.WEAPON_SWAP, p);
}
export function trackSoftKpi(p?: AnalyticsParams): void {
  track(AnalyticsEvents.SOFT_KPI, p);
}


export {
  GA4_CUSTOM_EVENTS,
  GA4_CONVERSION_EVENTS,
  GA4_EVENT_PARAM_DIMENSIONS,
  GA4_CUSTOM_METRICS,
  GA4_USER_PROPERTIES,
  Ga4,
  trackGa4Custom,
  ga4SetupChecklist,
  ga4EventsMarkdown,
  sanitizeGa4EventName,
  sanitizeGa4Params,
  type Ga4CustomEventName,
  type Ga4EventDef,
} from "./ga4CustomEvents";


export {
  GA4_AUDIENCES,
  syncGa4Audiences,
  evaluateAudienceMembership,
  collectAudienceSignals,
  audienceSetupChecklist,
  audiencesMarkdown,
  type Ga4AudienceDef,
} from "./ga4Audiences";
