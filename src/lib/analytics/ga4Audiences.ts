/**
 * GA4 Audiences · event-based segments for soft launch + UA
 *
 * GA4 Admin cannot be automated from the client — this module is the
 * source of truth for:
 *  1) Audience recipes (conditions) to create in Console
 *  2) Client-side membership evaluation → user properties for targeting
 *  3) Optional `audience_join` events when user enters a segment
 */
import { setFirebaseUserProperties } from "./firebase";
import { trackGa4Custom } from "./ga4CustomEvents";
import { softCountryReport } from "./softCountryKpi";
import { getKpiDash, getKpiSnapshot } from "./kpiDash";

const MEMBER_KEY = "revoxel_ga4_audiences_v1";
const JOIN_KEY = "revoxel_ga4_audience_joins_v1";

/* ═══ Definitions ═══ */

export type AudienceCondition =
  | { type: "event_count"; event: string; op: ">=" | ">"; value: number }
  | { type: "event_param"; event: string; param: string; op: "=" | ">="; value: string | number }
  | { type: "user_prop"; prop: string; op: "=" | "contains"; value: string }
  | { type: "sequence"; steps: string[]; withinDays?: number };

export type Ga4AudienceDef = {
  /** Short id → user property aud_<id> = "1" when member */
  id: string;
  /** Exact name to create in GA4 Admin */
  ga4Name: string;
  description: string;
  /** marketing | product | soft_launch | mon | retention | ua | liveops | meta */
  purpose: "marketing" | "product" | "soft_launch" | "mon" | "retention" | "ua" | "liveops" | "meta";
  /** Human recipe for Console UI */
  consoleRecipe: string;
  /** Conditions for client-side mirror */
  conditions: AudienceCondition[];
  /** Suggested ads / remarketing use */
  useCase: string;
  priority: number;
};

/**
 * Canonical audiences — create these in GA4 Admin → Audiences
 * Membership duration: 30 days (default) unless noted.
 */
export const GA4_AUDIENCES: Ga4AudienceDef[] = [
  {
    id: "all_players",
    ga4Name: "RV · All players",
    description: "Anyone with session_start after install",
    purpose: "product",
    consoleRecipe: "Include: event session_start OR app_open (lifetime)",
    conditions: [{ type: "event_count", event: "session_start", op: ">=", value: 1 }],
    useCase: "Baseline / control",
    priority: 1,
  },
  {
    id: "ftue_done",
    ga4Name: "RV · FTUE complete",
    description: "Finished FTUE or first_play",
    purpose: "product",
    consoleRecipe: "Include: event first_play OR ftue_complete (≥1)",
    conditions: [{ type: "event_count", event: "first_play", op: ">=", value: 1 }],
    useCase: "Exclude raw installs from mid-funnel campaigns",
    priority: 2,
  },
  {
    id: "echo_adopters",
    ga4Name: "RV · Echo adopters",
    description: "Used Echo Dash at least once",
    purpose: "product",
    consoleRecipe: "Include: event echo_use count ≥ 1",
    conditions: [{ type: "event_count", event: "echo_use", op: ">=", value: 1 }],
    useCase: "USP creative test · lookalikes",
    priority: 3,
  },
  {
    id: "echo_power",
    ga4Name: "RV · Echo power users",
    description: "Echo Dash ≥ 5 times",
    purpose: "product",
    consoleRecipe: "Include: event echo_use count ≥ 5",
    conditions: [{ type: "event_count", event: "echo_use", op: ">=", value: 5 }],
    useCase: "Scar quest / mastery messaging",
    priority: 4,
  },
  {
    id: "boss1_reach",
    ga4Name: "RV · Boss1 reachers",
    description: "Reached first boss intro",
    purpose: "product",
    consoleRecipe: "Include: event boss_intro (stage param optional = 5) ≥ 1",
    conditions: [{ type: "event_count", event: "boss_intro", op: ">=", value: 1 }],
    useCase: "Core loop quality · UA quality filter",
    priority: 5,
  },
  {
    id: "boss1_kill",
    ga4Name: "RV · Boss1 killers",
    description: "Killed first boss",
    purpose: "product",
    consoleRecipe: "Include: event boss_kill ≥ 1",
    conditions: [{ type: "event_count", event: "boss_kill", op: ">=", value: 1 }],
    useCase: "Starter pack / high-intent",
    priority: 6,
  },
  {
    id: "shop_browsers",
    ga4Name: "RV · Shop browsers",
    description: "Opened shop or viewed IAP",
    purpose: "mon",
    consoleRecipe: "Include: event shop_open ≥ 1 OR iap_view ≥ 1",
    conditions: [{ type: "event_count", event: "iap_view", op: ">=", value: 1 }],
    useCase: "Soft mon creative · not hard paywall",
    priority: 7,
  },
  {
    id: "iap_clickers",
    ga4Name: "RV · IAP clickers",
    description: "Clicked an IAP CTA (not necessarily purchase)",
    purpose: "mon",
    consoleRecipe: "Include: event iap_click ≥ 1",
    conditions: [{ type: "event_count", event: "iap_click", op: ">=", value: 1 }],
    useCase: "Remarketing high intent",
    priority: 8,
  },
  {
    id: "payers",
    ga4Name: "RV · Payers",
    description: "Completed IAP purchase",
    purpose: "mon",
    consoleRecipe: "Include: event iap_purchase OR first_purchase ≥ 1",
    conditions: [{ type: "event_count", event: "iap_purchase", op: ">=", value: 1 }],
    useCase: "VIP / whale-safe offers only cosmetics",
    priority: 9,
  },
  {
    id: "return_hookers",
    ga4Name: "RV · Return hook claimers",
    description: "Claimed a return hook reward",
    purpose: "retention",
    consoleRecipe: "Include: event return_hook_claim ≥ 1",
    conditions: [{ type: "event_count", event: "return_hook_claim", op: ">=", value: 1 }],
    useCase: "Retention creative · D1–D3",
    priority: 10,
  },
  {
    id: "liveops_claimers",
    ga4Name: "RV · Liveops claimers",
    description: "Claimed daily liveops reward",
    purpose: "liveops",
    consoleRecipe: "Include: event liveops_claim ≥ 1",
    conditions: [{ type: "event_count", event: "liveops_claim", op: ">=", value: 1 }],
    useCase: "Calendar / crisis weekend push",
    priority: 11,
  },
  {
    id: "d1_returners",
    ga4Name: "RV · D1 returners",
    description: "Returned on day 1 after install",
    purpose: "retention",
    consoleRecipe: "Include: event day1_return ≥ 1",
    conditions: [{ type: "event_count", event: "day1_return", op: ">=", value: 1 }],
    useCase: "Retention quality · UA bid signal",
    priority: 12,
  },
  {
    id: "d7_returners",
    ga4Name: "RV · D7 returners",
    description: "Returned on day 7",
    purpose: "retention",
    consoleRecipe: "Include: event day7_return ≥ 1",
    conditions: [{ type: "event_count", event: "day7_return", op: ">=", value: 1 }],
    useCase: "Long-term quality",
    priority: 13,
  },
  {
    id: "churn_risk",
    ga4Name: "RV · Churn risk (played no return hook)",
    description: "Has first_play but no return_hook_claim and sessions ≤ 2",
    purpose: "retention",
    consoleRecipe:
      "Include: first_play ≥ 1; Exclude: return_hook_claim ≥ 1; Optional: session count ≤ 2",
    conditions: [
      { type: "event_count", event: "first_play", op: ">=", value: 1 },
      { type: "event_count", event: "return_hook_claim", op: ">=", value: 0 }, // special: client handles invert
    ],
    useCase: "Win-back push / hook plant messaging",
    priority: 14,
  },
  {
    id: "soft_green",
    ga4Name: "RV · Soft-country green light",
    description: "Passed soft KPI gates (user prop green_light=yes)",
    purpose: "soft_launch",
    consoleRecipe: "Include: user property green_light = yes OR event soft_green_light ≥ 1",
    conditions: [{ type: "user_prop", prop: "green_light", op: "=", value: "yes" }],
    useCase: "Only scale UA when this grows",
    priority: 15,
  },
  {
    id: "soft_ph",
    ga4Name: "RV · Soft market PH",
    description: "soft_market user property = PH",
    purpose: "soft_launch",
    consoleRecipe: "Include: user property soft_market = PH",
    conditions: [{ type: "user_prop", prop: "soft_market", op: "=", value: "PH" }],
    useCase: "Country-split creatives",
    priority: 16,
  },
  {
    id: "soft_id",
    ga4Name: "RV · Soft market ID",
    description: "Indonesia soft cohort",
    purpose: "soft_launch",
    consoleRecipe: "Include: user property soft_market = ID",
    conditions: [{ type: "user_prop", prop: "soft_market", op: "=", value: "ID" }],
    useCase: "Country-split creatives",
    priority: 17,
  },
  {
    id: "soft_br",
    ga4Name: "RV · Soft market BR",
    description: "Brazil soft cohort",
    purpose: "soft_launch",
    consoleRecipe: "Include: user property soft_market = BR",
    conditions: [{ type: "user_prop", prop: "soft_market", op: "=", value: "BR" }],
    useCase: "Country-split creatives",
    priority: 18,
  },
  {
    id: "mode_swappers",
    ga4Name: "RV · Mode swappers",
    description: "Used weapon MODE swap in run",
    purpose: "product",
    consoleRecipe: "Include: event mode_swap ≥ 1",
    conditions: [{ type: "event_count", event: "mode_swap", op: ">=", value: 1 }],
    useCase: "Weapon fantasy ads",
    priority: 19,
  },
  {
    id: "death_sharers",
    ga4Name: "RV · Death card sharers",
    description: "Shared war death card",
    purpose: "ua",
    consoleRecipe: "Include: event death_share ≥ 1",
    conditions: [{ type: "event_count", event: "death_share", op: ">=", value: 1 }],
    useCase: "Organic / k-factor creatives",
    priority: 20,
  },
  {
    id: "crisis_runners",
    ga4Name: "RV · Crisis opt-in",
    description: "Opted into weekly crisis law run",
    purpose: "liveops",
    consoleRecipe: "Include: event crisis_optin with param active=1 ≥ 1",
    conditions: [{ type: "event_count", event: "crisis_optin", op: ">=", value: 1 }],
    useCase: "Liveops depth users",
    priority: 21,
  },
  {
    id: "hangar_investors",
    ga4Name: "RV · Hangar investors",
    description: "Bought hangar soft upgrade",
    purpose: "meta",
    consoleRecipe: "Include: event hangar_upgrade ≥ 1",
    conditions: [{ type: "event_count", event: "hangar_upgrade", op: ">=", value: 1 }],
    useCase: "Meta engagement",
    priority: 22,
  },
  {
    id: "deep_runners",
    ga4Name: "RV · Deep runners (stage 10+)",
    description: "stage_clear with stage ≥ 10 OR stage_max user prop ≥ 10",
    purpose: "product",
    consoleRecipe: "Include: event stage_clear where stage ≥ 10 OR user stage_max ≥ 10",
    conditions: [{ type: "user_prop", prop: "stage_max", op: "=", value: "10" }], // client uses >=
    useCase: "Endgame / hardcore messaging",
    priority: 23,
  },
  {
    id: "ad_watchers",
    ga4Name: "RV · Rewarded ad watchers",
    description: "Completed rewarded ad",
    purpose: "mon",
    consoleRecipe: "Include: event ad_reward ≥ 1",
    conditions: [{ type: "event_count", event: "ad_reward", op: ">=", value: 1 }],
    useCase: "Rewarded placement optimization",
    priority: 24,
  },
  {
    id: "ua_exclude_payers",
    ga4Name: "RV · UA exclude (payers)",
    description: "Payers — exclude from broad install campaigns",
    purpose: "ua",
    consoleRecipe: "Same as Payers — use as EXCLUSION on prospecting",
    conditions: [{ type: "event_count", event: "iap_purchase", op: ">=", value: 1 }],
    useCase: "Campaign exclusion list",
    priority: 25,
  },
];

/* ═══ Client-side membership ═══ */

export type AudienceSignals = {
  eventCounts: Record<string, number>;
  userProps: Record<string, string>;
};

function loadJoins(): Record<string, number> {
  try {
    const raw = localStorage.getItem(JOIN_KEY);
    if (raw) return JSON.parse(raw) as Record<string, number>;
  } catch {
    /* */
  }
  return {};
}

function saveJoins(j: Record<string, number>) {
  try {
    localStorage.setItem(JOIN_KEY, JSON.stringify(j));
  } catch {
    /* */
  }
}

function loadMembers(): string[] {
  try {
    const raw = localStorage.getItem(MEMBER_KEY);
    if (raw) return JSON.parse(raw) as string[];
  } catch {
    /* */
  }
  return [];
}

function saveMembers(ids: string[]) {
  try {
    localStorage.setItem(MEMBER_KEY, JSON.stringify(ids));
  } catch {
    /* */
  }
}

/** Build signals from soft KPI + local soft events + kpi dash */
export function collectAudienceSignals(): AudienceSignals {
  const soft = softCountryReport();
  const dash = getKpiDash();
  const snap = getKpiSnapshot();
  const eventCounts: Record<string, number> = {
    session_start: dash.sessions || soft.sessions || 0,
    first_play: soft.events.first_play || dash.runs || 0,
    echo_use: soft.events.echo_use || 0,
    boss_intro: dash.bossReachS1 || soft.events.boss_reach || 0,
    boss_kill: dash.bossKillS1 || soft.events.boss_kill || 0,
    shop_open: soft.events.shop_open || 0,
    iap_view: soft.events.iap_view || 0,
    iap_click: soft.events.iap_click || 0,
    iap_purchase: dash.firstPurchase ? 1 : 0,
    return_hook_claim: soft.events.return_hook_claim || 0,
    liveops_claim: soft.events.liveops_claim || 0,
    day1_return: dash.day1Returns || 0,
    day7_return: dash.day7Returns || 0,
    mode_swap: soft.events.mode_swap || 0,
    death_share: 0,
    crisis_optin: soft.events.session_end && soft.events.first_play ? 0 : 0,
    hangar_upgrade: dash.hangarUpgrades || 0,
    ad_reward: dash.adRewards || 0,
    stage_clear: dash.stagesCleared || soft.events.stage_clear || 0,
    soft_green_light: soft.greenLight ? 1 : 0,
  };

  // local soft event overlay
  for (const [k, v] of Object.entries(soft.events)) {
    if (typeof v === "number" && v > 0) {
      eventCounts[k] = Math.max(eventCounts[k] || 0, v);
    }
  }

  const userProps: Record<string, string> = {
    soft_market: soft.market || "XX",
    green_light: soft.greenLight ? "yes" : "no",
    install_day: dash.installDay || "",
    stage_max: String(snap.stageMax || dash.stageMax || 0),
  };

  return { eventCounts, userProps };
}

function evalCondition(c: AudienceCondition, sig: AudienceSignals, audienceId: string): boolean {
  if (c.type === "event_count") {
    const n = sig.eventCounts[c.event] || 0;
    // churn_risk special: return_hook_claim >= 0 means we want ZERO claims
    if (audienceId === "churn_risk" && c.event === "return_hook_claim") {
      return n === 0;
    }
    if (c.op === ">=") return n >= c.value;
    if (c.op === ">") return n > c.value;
    return false;
  }
  if (c.type === "user_prop") {
    const v = sig.userProps[c.prop] || "";
    if (c.prop === "stage_max" && audienceId === "deep_runners") {
      return Number(v) >= 10;
    }
    if (c.op === "=") return v === String(c.value);
    if (c.op === "contains") return v.includes(String(c.value));
  }
  if (c.type === "event_param") {
    // client mirror doesn't store param histograms — treat as event count ≥1
    return (sig.eventCounts[c.event] || 0) >= 1;
  }
  if (c.type === "sequence") {
    return c.steps.every((e) => (sig.eventCounts[e] || 0) >= 1);
  }
  return false;
}

export function evaluateAudienceMembership(sig?: AudienceSignals): {
  members: string[];
  detail: { id: string; name: string; member: boolean }[];
} {
  const signals = sig || collectAudienceSignals();
  const detail = GA4_AUDIENCES.map((a) => {
    const ok = a.conditions.every((c) => evalCondition(c, signals, a.id));
    // churn_risk also needs sessions soft
    let member = ok;
    if (a.id === "churn_risk") {
      const sessions = signals.eventCounts.session_start || 0;
      member =
        (signals.eventCounts.first_play || 0) >= 1 &&
        (signals.eventCounts.return_hook_claim || 0) === 0 &&
        sessions <= 3;
    }
    return { id: a.id, name: a.ga4Name, member };
  });
  const members = detail.filter((d) => d.member).map((d) => d.id);
  return { members, detail };
}

/**
 * Evaluate audiences, set user props aud_<id>=1, fire audience_join once.
 * Call after consent, play, claims, snapshot.
 */
export async function syncGa4Audiences(reason = "auto"): Promise<{
  members: string[];
  joined: string[];
}> {
  if (typeof window === "undefined") {
    return { members: [], joined: [] };
  }
  const { members, detail } = evaluateAudienceMembership();
  const prev = new Set(loadMembers());
  const joins = loadJoins();
  const newly: string[] = [];

  for (const id of members) {
    if (!prev.has(id) && !joins[id]) {
      newly.push(id);
      joins[id] = Date.now();
      const def = GA4_AUDIENCES.find((a) => a.id === id);
      void trackGa4Custom("audience_join" as string, {
        audience_id: id,
        audience_name: def?.ga4Name || id,
        reason,
      });
    }
  }
  saveJoins(joins);
  saveMembers(members);

  // User properties for GA4 audience building (max ~25 chars keys)
  const props: Record<string, string> = {
    aud_count: String(members.length),
  };
  // pack top memberships into aud_tags (comma ids, max 36)
  props.aud_tags = members.slice(0, 8).join(",").slice(0, 36);
  // individual flags for high-value audiences
  const flagIds = [
    "echo_adopters",
    "boss1_reach",
    "boss1_kill",
    "shop_browsers",
    "payers",
    "return_hookers",
    "soft_green",
    "d1_returners",
    "ftue_done",
    "deep_runners",
  ];
  for (const id of flagIds) {
    props[`aud_${id.slice(0, 20)}`] = members.includes(id) ? "1" : "0";
  }
  const soft = softCountryReport();
  props.soft_market = soft.market.slice(0, 8);
  props.green_light = soft.greenLight ? "yes" : "no";

  try {
    await setFirebaseUserProperties(props);
  } catch {
    /* */
  }

  if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
    // eslint-disable-next-line no-console
    console.log(
      "%c[ga4:audiences]",
      "color:#f472b6",
      reason,
      members,
      newly.length ? { joined: newly } : "",
    );
  }

  return { members, joined: newly };
}

export function audienceSetupChecklist(): {
  total: number;
  byPurpose: Record<string, number>;
  names: string[];
  conversionLinked: string[];
} {
  const byPurpose: Record<string, number> = {};
  for (const a of GA4_AUDIENCES) {
    byPurpose[a.purpose] = (byPurpose[a.purpose] || 0) + 1;
  }
  return {
    total: GA4_AUDIENCES.length,
    byPurpose,
    names: GA4_AUDIENCES.map((a) => a.ga4Name),
    conversionLinked: [
      "RV · Echo adopters",
      "RV · Boss1 reachers",
      "RV · Boss1 killers",
      "RV · D1 returners",
      "RV · Soft-country green light",
      "RV · Payers",
    ],
  };
}

/** Console handoff markdown */
export function audiencesMarkdown(): string {
  const lines = [
    "| # | GA4 name | Purpose | Recipe |",
    "|--:|----------|---------|--------|",
  ];
  for (const a of GA4_AUDIENCES) {
    lines.push(
      `| ${a.priority} | ${a.ga4Name} | ${a.purpose} | ${a.consoleRecipe.replace(/\|/g, "/")} |`,
    );
  }
  return lines.join("\n");
}
