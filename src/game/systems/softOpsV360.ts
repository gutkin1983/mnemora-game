/**
 * Soft Ops + Store Listing · MNEMORA v3.60.0
 * Phase C measured in retest; Phase A = soft markets, UA, listing, smoke.
 */
import { track } from "../../lib/analytics";
import { GAME_IDENTITY } from "../config";
import { evaluateSoftLaunch } from "../../lib/monetization/softLaunchV350";
import { getKpiSnapshot } from "../../lib/analytics/kpiDash";
import { UA_RUNBOOK, uaRunbookMarkdown, paintUaRunbookCard } from "./auditPackP012";
import { ART_STORE } from "./artStoreSprint";

export const SOFT_OPS = {
  version: "3.60.0",
  codename: "soft-ops-listing",
  marketsPriority: ["PH", "ID", "BR"] as const,
  marketsSecondary: ["TR", "MX"] as const,
  avoidScaleFirst: ["US", "DE"] as const,
  testSpendUsd: { min: 500, max: 2000 },
} as const;

/* ─── Store listing (EN) ─── */

export const STORE_LISTING_EN = {
  name: GAME_IDENTITY.title,
  subtitle: "The run remembers you",
  short:
    "One-thumb action roguelite. Dash becomes Echo. Fair cosmetics — Looks ≠ Power.",
  full: `${GAME_IDENTITY.title} is a one-thumb action roguelite where every dash leaves a memory.

• ECHO COMBAT — ghost shots, clutch clears, bosses that teach
• FAIR SHOP — skins and looks never buy power
• MEMORY META — scars, rituals, and a run that remembers you
• SHORT SESSIONS — built for commute clears

The run remembers you. Do you remember how you played?`,
  keywords: [
    "roguelike",
    "action",
    "one thumb",
    "echo",
    "fair cosmetics",
    "offline",
    "boss rush",
    "survivor",
    "arcade shooter",
    "short session",
  ],
  promo: "Soft launch · fair mon · Memory/Echo USP",
  whatsNew: `v${SOFT_OPS.version}: Art-store polish, fashion turntable, boss set-piece, Week 1 map, soft ops board.`,
  screenshots: [
    "/store/store-hero-duo.jpg",
    "/store/store-echo-combat.jpg",
    "/store/store-fair-runway.jpg",
    "/store/aso-loop-3beat.jpg",
  ],
} as const;

export function storeListingMarkdown(): string {
  return `# App Store / Play Listing — ${STORE_LISTING_EN.name}

## Subtitle
${STORE_LISTING_EN.subtitle}

## Short description
${STORE_LISTING_EN.short}

## Full description
${STORE_LISTING_EN.full}

## Keywords
${STORE_LISTING_EN.keywords.join(", ")}

## Promo
${STORE_LISTING_EN.promo}

## What's New
${STORE_LISTING_EN.whatsNew}

## Screenshots (repo paths)
${STORE_LISTING_EN.screenshots.map((s, i) => `${i + 1}. \`${s}\``).join("\n")}

## Soft markets (priority)
${SOFT_OPS.marketsPriority.join(" → ")} (secondary: ${SOFT_OPS.marketsSecondary.join(", ")})

## Do not scale-first
${SOFT_OPS.avoidScaleFirst.join(", ")}

## Test spend
$${SOFT_OPS.testSpendUsd.min}–$${SOFT_OPS.testSpendUsd.max} UA before scale decision
`;
}

/* ─── Soft market board ─── */

export type MarketRow = {
  code: string;
  priority: "P0" | "P1" | "HOLD";
  why: string;
  creative: string;
};

export function softMarketBoard(): MarketRow[] {
  return [
    { code: "PH", priority: "P0", why: "Best persona fit + value sensitivity", creative: "Echo clutch + fair mon" },
    { code: "ID", priority: "P0", why: "Fashion + short session", creative: "Runway duo + Soft Rose" },
    { code: "BR", priority: "P0", why: "Fair mon skeptics convert on trust", creative: "Looks≠Power + starter value" },
    { code: "TR", priority: "P1", why: "Value dads + aesthetic F", creative: "Quiet home + local pack" },
    { code: "MX", priority: "P1", why: "SK refugees want weapon feel", creative: "Weapon mastery + boss" },
    { code: "US", priority: "HOLD", why: "Art/quality bar until more data", creative: "Hold scale" },
    { code: "DE", priority: "HOLD", why: "Premium bar · ethics mon ok, art not", creative: "Hold scale" },
  ];
}

/* ─── 14-day playbook status ─── */

export type SoftDayPlan = { day: number; focus: string; gate: string };

export function soft14DayPlan(): SoftDayPlan[] {
  return [
    { day: 1, focus: "Ship listing + FTUE smoke iOS/Android webview", gate: "0 critical crashes" },
    { day: 2, focus: "PH creatives live ($50–100)", gate: "CPI logged in /ops" },
    { day: 3, focus: "ID creatives + runway shot", gate: "D1 proxy from MMP" },
    { day: 4, focus: "BR fair-mon angle", gate: "Starter impression rate" },
    { day: 5, focus: "Boss S1 funnel check", gate: "Boss reach ≥35%" },
    { day: 6, focus: "FTUE drop-off fix if needed", gate: "Play rate home→run" },
    { day: 7, focus: "Mid-week D1 review", gate: "D1 ≥40% or FTUE patch" },
    { day: 8, focus: "TR/MX light test or double PH", gate: "Creative fatigue check" },
    { day: 9, focus: "Retention hooks (ritual/week1)", gate: "Return rate day2–3" },
    { day: 10, focus: "Mon packaging only if D1 ok", gate: "No power P2W" },
    { day: 11, focus: "ASO keyword tweak", gate: "Store CVR note" },
    { day: 12, focus: "Boss clip creative", gate: "Watch→install if available" },
    { day: 13, focus: "Full KPI paste /ops green light", gate: "Gates score" },
    { day: 14, focus: "Scale / iterate / kill decision", gate: "ROAS D7 & D1" },
  ];
}

/* ─── Crash / FTUE smoke checklist ─── */

export type SmokeItem = { id: string; label: string; critical: boolean };

export const SOFT_SMOKE: SmokeItem[] = [
  { id: "boot", label: "Cold boot → TAP TO ENTER → home visible", critical: true },
  { id: "play", label: "PLAY → stage 1 canvas renders", critical: true },
  { id: "death", label: "Death / summary does not black-screen", critical: true },
  { id: "shop", label: "Shop fashion turntable loads 2 heroes", critical: true },
  { id: "hangar", label: "Hangar fair meter visible", critical: false },
  { id: "week1", label: "Week 1 map claim path works", critical: false },
  { id: "ops", label: "/ops Soft KPI Truth loads", critical: false },
  { id: "resume", label: "Checkpoint resume if offered", critical: false },
  { id: "ui", label: "UI Atelier theme switch applies", critical: false },
  { id: "orientation", label: "Portrait 390×844 no horizontal overflow", critical: true },
];

export type SmokeResult = { id: string; ok: boolean; note?: string };

/** Run in-browser automated subset */
export async function runSoftSmokeAuto(): Promise<{
  passed: number;
  total: number;
  items: SmokeResult[];
  green: boolean;
}> {
  const items: SmokeResult[] = [];
  const t = document.body?.innerText || "";
  items.push({ id: "boot", ok: /MNEMORA|PLAY|TAP TO ENTER/i.test(t) || !!document.querySelector("canvas") });
  items.push({ id: "play_hint", ok: /PLAY/i.test(t), note: "home play visible" });
  items.push({ id: "shop_hint", ok: /SHOP/i.test(t) });
  items.push({
    id: "orientation",
    ok: document.documentElement.scrollWidth <= window.innerWidth + 4,
  });
  // store assets reachable
  try {
    const r = await fetch(STORE_LISTING_EN.screenshots[0]!, { method: "HEAD" });
    items.push({ id: "store_asset", ok: r.ok, note: STORE_LISTING_EN.screenshots[0] });
  } catch {
    items.push({ id: "store_asset", ok: false });
  }
  const passed = items.filter((i) => i.ok).length;
  const green = items.filter((i) => i.ok).length >= items.length - 1;
  track("soft_smoke_auto", { passed, total: items.length });
  return { passed, total: items.length, items, green };
}

/* ─── Ops summary ─── */

export function softOpsSummary(ua?: {
  cpi?: number;
  roasD7?: number;
  d1Rate?: number;
  d7Rate?: number;
}): {
  label: string;
  score: number;
  green: boolean;
  markets: string;
  spend: string;
  next: string[];
  sampleRuns: number;
} {
  const v = evaluateSoftLaunch(ua);
  const kpi = getKpiSnapshot();
  return {
    label: v.label,
    score: v.score,
    green: v.greenLight,
    markets: SOFT_OPS.marketsPriority.join(" → "),
    spend: `$${SOFT_OPS.testSpendUsd.min}–$${SOFT_OPS.testSpendUsd.max}`,
    next: v.nextActions.slice(0, 3),
    sampleRuns: kpi.runs,
  };
}

export function softOpsHomeLine(): string {
  return `SOFT · ${SOFT_OPS.marketsPriority.join("/")} · listing ready · ${ART_STORE.version}+`;
}

export { uaRunbookMarkdown, paintUaRunbookCard, UA_RUNBOOK };
