/**
 * GA4 Custom Events catalog · MNEMORA
 * GA4 rules enforced: snake_case, ≤40 chars name, ≤25 params, param keys ≤40, values ≤100.
 *
 * Register custom dimensions in GA4 Admin from GA4_EVENT_PARAM_DIMENSIONS.
 * Mark conversion events from GA4_CONVERSION_EVENTS.
 */
import type { AnalyticsParams } from "./events";
import { AnalyticsEvents } from "./events";
import { logFirebaseEvent, initFirebaseAnalytics, isFirebaseConfigured, isFirebaseReady } from "./firebase";

/* ═══ Types ═══ */

export type Ga4EventDef = {
  /** GA4 event name (snake_case) */
  name: string;
  /** Human description for Console / team */
  description: string;
  /** Category for dashboards */
  category:
    | "lifecycle"
    | "core_loop"
    | "combat"
    | "meta"
    | "mon"
    | "retention"
    | "liveops"
    | "kpi"
    | "error";
  /** Recommended / required param keys */
  params: string[];
  /** Mark as conversion in GA4 Admin */
  conversion?: boolean;
};

/* ═══ Full custom event catalog ═══ */

export const GA4_CUSTOM_EVENTS: Record<string, Ga4EventDef> = {
  // —— Lifecycle ——
  app_open: {
    name: AnalyticsEvents.APP_OPEN,
    description: "App / tab open or resume",
    category: "lifecycle",
    params: ["build", "locale", "resume", "consent", "firebase"],
  },
  session_start: {
    name: AnalyticsEvents.SESSION_START,
    description: "Consented session start",
    category: "lifecycle",
    params: ["sessions", "runs", "install_day", "build", "locale"],
  },
  screen_view: {
    name: AnalyticsEvents.SCREEN_VIEW,
    description: "UI screen (home/hangar/shop/play)",
    category: "lifecycle",
    params: ["screen_name", "firebase_screen"],
  },
  ftue_complete: {
    name: AnalyticsEvents.FTUE_COMPLETE,
    description: "First-time user experience finished",
    category: "lifecycle",
    params: ["seconds", "gender"],
    conversion: true,
  },
  first_play: {
    name: AnalyticsEvents.FIRST_PLAY,
    description: "User pressed PLAY first time in session/cohort",
    category: "lifecycle",
    params: ["mode", "front", "weapon"],
    conversion: true,
  },

  // —— Core loop ——
  run_start: {
    name: AnalyticsEvents.RUN_START,
    description: "Combat run started",
    category: "core_loop",
    params: ["runs", "mode", "weapon", "skin", "front"],
  },
  stage_enter: {
    name: AnalyticsEvents.STAGE_ENTER,
    description: "Entered a room/stage",
    category: "core_loop",
    params: ["stage", "scenario", "front", "is_boss"],
  },
  stage_clear: {
    name: AnalyticsEvents.STAGE_CLEAR,
    description: "Cleared a room",
    category: "core_loop",
    params: ["stage", "stages_cleared", "time_sec", "no_hit"],
    conversion: true,
  },
  level_up: {
    name: AnalyticsEvents.LEVEL_UP,
    description: "Draft / level-up opened",
    category: "core_loop",
    params: ["level", "stage", "drafts"],
  },
  ability_pick: {
    name: AnalyticsEvents.ABILITY_PICK,
    description: "Ability or evo chosen",
    category: "core_loop",
    params: ["ability", "stage", "level", "is_evo"],
  },
  treasure_open: {
    name: AnalyticsEvents.TREASURE_OPEN,
    description: "Treasure chest opened",
    category: "core_loop",
    params: ["stage", "reward"],
  },
  run_end: {
    name: AnalyticsEvents.RUN_END,
    description: "Run finished (death/summary)",
    category: "core_loop",
    params: ["stage", "kills", "grade", "duration_sec", "reason"],
  },

  // —— Combat USP ——
  boss_intro: {
    name: AnalyticsEvents.BOSS_INTRO,
    description: "Boss room reached (boss_reach proxy)",
    category: "combat",
    params: ["stage", "boss_id", "boss_reach_s1_total"],
    conversion: true,
  },
  boss_kill: {
    name: AnalyticsEvents.BOSS_KILL,
    description: "Boss defeated",
    category: "combat",
    params: ["stage", "boss_id", "boss_ttk_sec"],
    conversion: true,
  },
  player_death: {
    name: AnalyticsEvents.PLAYER_DEATH,
    description: "Player died",
    category: "combat",
    params: ["stage", "deaths", "killer", "weapon"],
  },
  revive: {
    name: AnalyticsEvents.REVIVE,
    description: "Player revived",
    category: "combat",
    params: ["free", "revives", "stage"],
  },
  echo_use: {
    name: AnalyticsEvents.ECHO_USE,
    description: "Echo Dash activated (USP)",
    category: "combat",
    params: ["stage", "weapon", "mastery", "double_echo"],
    conversion: true,
  },
  mode_swap: {
    name: AnalyticsEvents.MODE_SWAP,
    description: "Weapon mode swap in run",
    category: "combat",
    params: ["weapon", "verb", "stage"],
  },
  weapon_swap: {
    name: AnalyticsEvents.WEAPON_SWAP,
    description: "Weapon changed",
    category: "combat",
    params: ["weapon", "from", "stage"],
  },
  weapon_equip: {
    name: "weapon_equip",
    description: "Weapon equipped from meta/shop",
    category: "meta",
    params: ["weapon", "owned"],
  },
  scenario_enter: {
    name: AnalyticsEvents.SCENARIO_ENTER,
    description: "Special scenario room",
    category: "combat",
    params: ["scenario", "stage"],
  },
  crisis_optin: {
    name: AnalyticsEvents.CRISIS_OPTIN,
    description: "User toggled crisis/law run",
    category: "liveops",
    params: ["active", "law"],
  },
  featured_front: {
    name: AnalyticsEvents.FEATURED_FRONT,
    description: "Played featured daily front",
    category: "liveops",
    params: ["front", "stage"],
  },

  // —— Meta / hangar ——
  hangar_upgrade: {
    name: AnalyticsEvents.HANGAR_UPGRADE,
    description: "Hangar soft upgrade bought",
    category: "meta",
    params: ["upgrade", "rank", "hangar_upgrades"],
  },
  skin_unlock: {
    name: AnalyticsEvents.SKIN_UNLOCK,
    description: "Skin unlocked or equipped",
    category: "meta",
    params: ["skin", "source"],
  },
  shop_open: {
    name: AnalyticsEvents.SHOP_OPEN,
    description: "Shop screen opened",
    category: "mon",
    params: ["tab", "source"],
  },

  // —— Monetization ——
  iap_view: {
    name: AnalyticsEvents.IAP_VIEW,
    description: "IAP / store surface viewed",
    category: "mon",
    params: ["sku", "source"],
  },
  iap_click: {
    name: AnalyticsEvents.IAP_CLICK,
    description: "IAP button clicked",
    category: "mon",
    params: ["sku", "price"],
  },
  iap_purchase: {
    name: AnalyticsEvents.IAP_PURCHASE,
    description: "IAP purchase success",
    category: "mon",
    params: ["sku", "value", "currency"],
    conversion: true,
  },
  iap_error: {
    name: AnalyticsEvents.IAP_ERROR,
    description: "IAP failed",
    category: "mon",
    params: ["sku", "code"],
  },
  first_purchase: {
    name: AnalyticsEvents.FIRST_PURCHASE,
    description: "First ever real-money purchase",
    category: "mon",
    params: ["sku", "value"],
    conversion: true,
  },
  ad_impression: {
    name: AnalyticsEvents.AD_IMPRESSION,
    description: "Ad shown",
    category: "mon",
    params: ["placement", "network"],
  },
  ad_reward: {
    name: AnalyticsEvents.AD_REWARD,
    description: "Rewarded ad completed",
    category: "mon",
    params: ["placement", "ad_rewards"],
  },
  ad_skip: {
    name: AnalyticsEvents.AD_SKIP,
    description: "Ad skipped/closed",
    category: "mon",
    params: ["placement"],
  },
  ad_error: {
    name: AnalyticsEvents.AD_ERROR,
    description: "Ad failed",
    category: "mon",
    params: ["placement", "code"],
  },
  ad_ready: {
    name: AnalyticsEvents.AD_READY,
    description: "Ad unit ready",
    category: "mon",
    params: ["network", "ready"],
  },

  // —— Retention / liveops ——
  daily_claim: {
    name: AnalyticsEvents.DAILY_CLAIM,
    description: "Daily reward claimed",
    category: "retention",
    params: ["streak", "reward", "milestone"],
  },
  streak_milestone: {
    name: AnalyticsEvents.STREAK_MILESTONE,
    description: "Streak day milestone",
    category: "retention",
    params: ["streak", "milestone", "reward"],
  },
  day1_return: {
    name: AnalyticsEvents.DAY1_RETURN,
    description: "Returned on calendar D1",
    category: "retention",
    params: ["install_day", "return_day", "sessions"],
    conversion: true,
  },
  day7_return: {
    name: AnalyticsEvents.DAY7_RETURN,
    description: "Returned on calendar D7",
    category: "retention",
    params: ["install_day", "return_day", "sessions"],
    conversion: true,
  },
  return_day: {
    name: AnalyticsEvents.RETURN_DAY,
    description: "Any return day offset",
    category: "retention",
    params: ["day_offset", "sessions"],
  },
  return_hook_claim: {
    name: AnalyticsEvents.RETURN_HOOK_CLAIM,
    description: "Temporal return hook claimed",
    category: "retention",
    params: ["hook_kind", "stage"],
    conversion: true,
  },
  liveops_claim: {
    name: AnalyticsEvents.LIVEOPS_CLAIM,
    description: "Daily liveops reward claimed",
    category: "liveops",
    params: ["day", "kind"],
  },
  liveops_impression: {
    name: AnalyticsEvents.LIVEOPS_IMPRESSION,
    description: "Liveops card shown",
    category: "liveops",
    params: ["season", "week"],
  },
  death_share: {
    name: AnalyticsEvents.DEATH_SHARE,
    description: "War death card shared",
    category: "retention",
    params: ["stage", "grade", "method"],
  },

  // —— KPI aggregate ——
  kpi_snapshot: {
    name: AnalyticsEvents.KPI_SNAPSHOT,
    description: "Full soft-launch KPI snapshot",
    category: "kpi",
    params: [
      "runs",
      "boss_reach_s1",
      "session_min_avg",
      "day1_returns",
      "day7_returns",
      "soft_green",
      "reason",
    ],
  },
  soft_kpi: {
    name: AnalyticsEvents.SOFT_KPI,
    description: "Soft-country rates pack",
    category: "kpi",
    params: ["market", "green_light", "echo_use", "iap_view", "sessions"],
  },
  soft_green_light: {
    name: AnalyticsEvents.SOFT_GREEN_LIGHT,
    description: "Soft UA green light fired",
    category: "kpi",
    params: ["market", "sessions"],
    conversion: true,
  },

  // —— Errors ——
  app_error: {
    name: AnalyticsEvents.APP_ERROR,
    description: "Uncaught / reported error",
    category: "error",
    params: ["msg", "stack"],
  },
  breadcrumb: {
    name: AnalyticsEvents.BREADCRUMB,
    description: "Debug breadcrumb",
    category: "error",
    params: ["msg"],
  },
} as const;

export type Ga4CustomEventName = keyof typeof GA4_CUSTOM_EVENTS;

/** Events to mark as conversions in GA4 Admin */
export const GA4_CONVERSION_EVENTS = Object.values(GA4_CUSTOM_EVENTS)
  .filter((e) => e.conversion)
  .map((e) => e.name);

/** All event param keys → register as custom dimensions (event scope) */
export const GA4_EVENT_PARAM_DIMENSIONS = [
  { param: "stage", uiName: "Stage", description: "Room / stage number" },
  { param: "boss_id", uiName: "Boss ID", description: "Boss identity" },
  { param: "weapon", uiName: "Weapon", description: "Weapon id" },
  { param: "skin", uiName: "Skin", description: "Skin id" },
  { param: "front", uiName: "Front", description: "Biome front" },
  { param: "market", uiName: "Soft market", description: "PH/ID/BR/TR/MX" },
  { param: "cohort", uiName: "Cohort", description: "Soft cohort id" },
  { param: "build", uiName: "Build", description: "App version" },
  { param: "platform", uiName: "Platform", description: "web/mobile_web" },
  { param: "screen_name", uiName: "Screen", description: "UI screen" },
  { param: "sku", uiName: "IAP SKU", description: "Product id" },
  { param: "placement", uiName: "Ad placement", description: "Ad unit place" },
  { param: "reason", uiName: "End reason", description: "Run end / snap reason" },
  { param: "verb", uiName: "Weapon verb", description: "MODE verb" },
  { param: "scenario", uiName: "Scenario", description: "Room scenario" },
  { param: "hook_kind", uiName: "Hook kind", description: "Return hook type" },
  { param: "kind", uiName: "Liveops kind", description: "Liveops day kind" },
  { param: "soft_ev", uiName: "Soft event", description: "Internal soft key" },
] as const;

/** User-scoped properties */
export const GA4_USER_PROPERTIES = [
  { param: "soft_market", uiName: "Soft market" },
  { param: "green_light", uiName: "Green light" },
  { param: "install_day", uiName: "Install day" },
  { param: "stage_max", uiName: "Best stage" },
  { param: "game", uiName: "Game id" },
  { param: "client", uiName: "Client" },
  { param: "locale", uiName: "Locale" },
  { param: "build", uiName: "Build" },
] as const;

/** Custom metrics (event params that are numbers) */
export const GA4_CUSTOM_METRICS = [
  { param: "stage", uiName: "Stage number", unit: "standard" },
  { param: "boss_ttk_sec", uiName: "Boss TTK sec", unit: "seconds" },
  { param: "session_min_avg", uiName: "Session minutes", unit: "standard" },
  { param: "runs", uiName: "Runs", unit: "standard" },
  { param: "deaths", uiName: "Deaths", unit: "standard" },
  { param: "value", uiName: "Purchase value", unit: "currency" },
] as const;

/* ═══ Sanitize & send ═══ */

const RESERVED = new Set([
  "ad_activeview",
  "ad_click",
  "ad_exposure",
  "ad_query",
  "adunit_exposure",
  "app_clear_data",
  "app_exception",
  "app_remove",
  "app_store_refund",
  "app_store_subscription_cancel",
  "app_store_subscription_convert",
  "app_store_subscription_renew",
  "app_update",
  "error",
  "first_open",
  "first_visit",
  "in_app_purchase",
  "notification_dismiss",
  "notification_foreground",
  "notification_open",
  "notification_receive",
  "os_update",
  "session_start", // allowed reserved but we still send our own with params
  "user_engagement",
]);

export function sanitizeGa4EventName(name: string): string {
  let n = name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  if (/^[0-9]/.test(n)) n = `e_${n}`;
  if (n.length > 40) n = n.slice(0, 40);
  if (!n) n = "custom_event";
  // avoid fully reserved collisions except session_start/screen_view we use intentionally
  if (RESERVED.has(n) && n !== "session_start") {
    n = `rv_${n}`.slice(0, 40);
  }
  return n;
}

export function sanitizeGa4Params(
  params?: AnalyticsParams,
): Record<string, string | number> {
  const out: Record<string, string | number> = {
    app: "mnemora",
  };
  if (!params) return out;
  let n = 0;
  for (const [rawK, v] of Object.entries(params)) {
    if (n >= 24) break; // leave room for app + debug_mode
    if (v === undefined || v === null) continue;
    let k = rawK
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .slice(0, 40);
    if (!k || /^[0-9]/.test(k)) k = `p_${k}`.slice(0, 40);
    if (typeof v === "boolean") out[k] = v ? 1 : 0;
    else if (typeof v === "number") out[k] = Number.isFinite(v) ? v : 0;
    else out[k] = String(v).slice(0, 100);
    n++;
  }
  return out;
}

/**
 * Log a registered custom GA4 event (or free-form name sanitized).
 * Validates against catalog when name is known.
 */
export async function trackGa4Custom(
  name: Ga4CustomEventName | string,
  params?: AnalyticsParams,
): Promise<void> {
  if (typeof window === "undefined") return;

  const def = GA4_CUSTOM_EVENTS[name as Ga4CustomEventName];
  const eventName = sanitizeGa4EventName(def?.name || name);
  const payload = sanitizeGa4Params({
    ...params,
    event_cat: def?.category || "custom",
  });

  if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
    // eslint-disable-next-line no-console
    console.log(`%c[ga4:custom] ${eventName}`, "color:#34d399", payload);
  }

  if (!isFirebaseConfigured()) return;
  if (!isFirebaseReady()) await initFirebaseAnalytics();
  await logFirebaseEvent(eventName, payload);
}

/** Typed helpers for high-value events */
export const Ga4 = {
  firstPlay: (p?: AnalyticsParams) => trackGa4Custom("first_play", p),
  echoUse: (p?: AnalyticsParams) => trackGa4Custom("echo_use", p),
  stageClear: (p?: AnalyticsParams) => trackGa4Custom("stage_clear", p),
  bossIntro: (p?: AnalyticsParams) => trackGa4Custom("boss_intro", p),
  bossKill: (p?: AnalyticsParams) => trackGa4Custom("boss_kill", p),
  death: (p?: AnalyticsParams) => trackGa4Custom("player_death", p),
  revive: (p?: AnalyticsParams) => trackGa4Custom("revive", p),
  shopOpen: (p?: AnalyticsParams) => trackGa4Custom("shop_open", p),
  iapView: (p?: AnalyticsParams) => trackGa4Custom("iap_view", p),
  iapClick: (p?: AnalyticsParams) => trackGa4Custom("iap_click", p),
  iapPurchase: (p?: AnalyticsParams) => trackGa4Custom("iap_purchase", p),
  returnHook: (p?: AnalyticsParams) => trackGa4Custom("return_hook_claim", p),
  liveopsClaim: (p?: AnalyticsParams) => trackGa4Custom("liveops_claim", p),
  modeSwap: (p?: AnalyticsParams) => trackGa4Custom("mode_swap", p),
  crisisOptin: (p?: AnalyticsParams) => trackGa4Custom("crisis_optin", p),
  kpiSnapshot: (p?: AnalyticsParams) => trackGa4Custom("kpi_snapshot", p),
  softKpi: (p?: AnalyticsParams) => trackGa4Custom("soft_kpi", p),
  deathShare: (p?: AnalyticsParams) => trackGa4Custom("death_share", p),
  ftueComplete: (p?: AnalyticsParams) => trackGa4Custom("ftue_complete", p),
};

/** Checklist JSON for console setup / QA */
export function ga4SetupChecklist(): {
  events: number;
  conversions: string[];
  dimensions: number;
  metrics: number;
  userProps: number;
  byCategory: Record<string, number>;
} {
  const byCategory: Record<string, number> = {};
  for (const e of Object.values(GA4_CUSTOM_EVENTS)) {
    byCategory[e.category] = (byCategory[e.category] || 0) + 1;
  }
  return {
    events: Object.keys(GA4_CUSTOM_EVENTS).length,
    conversions: [...GA4_CONVERSION_EVENTS],
    dimensions: GA4_EVENT_PARAM_DIMENSIONS.length,
    metrics: GA4_CUSTOM_METRICS.length,
    userProps: GA4_USER_PROPERTIES.length,
    byCategory,
  };
}

/** Markdown table for handoff */
export function ga4EventsMarkdown(): string {
  const lines = [
    "| Event | Category | Conversion | Params |",
    "|-------|----------|:----------:|--------|",
  ];
  for (const e of Object.values(GA4_CUSTOM_EVENTS)) {
    lines.push(
      `| \`${e.name}\` | ${e.category} | ${e.conversion ? "yes" : ""} | ${e.params.slice(0, 5).join(", ")} |`,
    );
  }
  return lines.join("\n");
}
