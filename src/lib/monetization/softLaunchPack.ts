/**
 * Soft-launch pack A+C · v3.46
 * Starter mon funnel · 14-day KPI watchlist · store listing checklist.
 */
import { track } from "../analytics";
import { softTrack } from "../analytics/softCountryKpi";
import { KPI_TARGETS } from "./kpi";
import { IAP_CATALOG } from "./iap";
import { ART3 } from "../../game/systems/art3Pack";
import type { MetaSave } from "../../game/types";

export const SOFT_LAUNCH = {
  version: "3.46.0",
  codename: "a-c-soft-mon",
  markets: ["PH", "ID", "BR", "TR", "MX"] as const,
  watchDays: 14,
  starterPriceUsd: 1.99,
  /** show modal this many ms after clear phase */
  starterDelayMs: 450,
  /** re-offer once after dismiss if not bought (next clear, max 1) */
  starterReofferOnce: true,
} as const;

const FUNNEL_KEY = "revoxel_mon_funnel_v1";
const CHECKLIST_KEY = "revoxel_soft_checklist_v1";

export type MonFunnel = {
  shop_open: number;
  iap_view: number;
  iap_click: number;
  iap_purchase: number;
  first_purchase: number;
  starter_view: number;
  starter_click: number;
  starter_buy: number;
  starter_dismiss: number;
  ad_reward: number;
  lastAt?: number;
};

function emptyFunnel(): MonFunnel {
  return {
    shop_open: 0,
    iap_view: 0,
    iap_click: 0,
    iap_purchase: 0,
    first_purchase: 0,
    starter_view: 0,
    starter_click: 0,
    starter_buy: 0,
    starter_dismiss: 0,
    ad_reward: 0,
  };
}

export function loadMonFunnel(): MonFunnel {
  try {
    const raw = localStorage.getItem(FUNNEL_KEY);
    if (raw) return { ...emptyFunnel(), ...JSON.parse(raw) };
  } catch {
    /* */
  }
  return emptyFunnel();
}

function saveFunnel(f: MonFunnel) {
  try {
    localStorage.setItem(FUNNEL_KEY, JSON.stringify(f));
  } catch {
    /* */
  }
}

export function monFunnelTrack(
  step: keyof MonFunnel,
  extra: Record<string, string | number | boolean> = {},
) {
  if (step === "lastAt") return;
  const f = loadMonFunnel();
  f[step] = ((f[step] as number) || 0) + 1;
  f.lastAt = Date.now();
  saveFunnel(f);
  track(`mon_${step}`, { ...extra, v: SOFT_LAUNCH.version });
  // soft country aliases
  if (step === "iap_view" || step === "starter_view") softTrack("iap_view", extra);
  if (step === "iap_click" || step === "starter_click") softTrack("iap_click", extra);
  if (step === "shop_open") softTrack("shop_open", extra);
}

export function monFunnelRates(f = loadMonFunnel()) {
  const view = Math.max(1, f.iap_view + f.starter_view);
  const click = f.iap_click + f.starter_click;
  const buy = f.iap_purchase + f.starter_buy;
  return {
    viewToClick: click / view,
    clickToBuy: click > 0 ? buy / click : 0,
    starterCvr: f.starter_view > 0 ? f.starter_buy / f.starter_view : 0,
    funnel: f,
  };
}

/** Starter eligibility — fixed: do NOT require starterPackSeen=false from boss claim */
export function starterEligible(meta: MetaSave): boolean {
  if (meta.starterPackBought) return false;
  if (meta.starterPackSeen && !meta.starterPackReofferPending) return false;
  // Boss 1 milestone OR best stage ≥5 OR 3 runs
  return (
    !!meta.boss1MilestoneClaimed ||
    (meta.bestStage ?? 0) >= 5 ||
    (meta.totalRuns ?? 0) >= 3
  );
}

export function markStarterReoffer(meta: MetaSave): MetaSave {
  if (meta.starterPackBought) return meta;
  return { ...meta, starterPackReofferPending: true, starterPackSeen: false };
}

export function starterProduct() {
  return IAP_CATALOG.find((p) => p.id === "starter_pack")!;
}

export function starterShowcaseAligned() {
  const p = starterProduct();
  return [
    { icon: "◆", label: `${p.gems ?? 220} Gems`, sub: "Void / premium skins" },
    { icon: "₿", label: `${p.coins ?? 1500} Coins`, sub: "Hangar + weapons" },
    { icon: "✨", label: "Cosmetics only", sub: "No combat P2W" },
  ] as const;
}

/* ─── 14-day soft checklist ─── */

export type SoftChecklistItem = {
  id: string;
  title: string;
  owner: "dev" | "ops" | "ua" | "liveops";
  gate?: string;
  done?: boolean;
};

export const SOFT_CHECKLIST: SoftChecklistItem[] = [
  { id: "store_icon", title: "App icon 1024 uploaded", owner: "ops" },
  { id: "feature_graphic", title: "Feature graphic (Android) uploaded", owner: "ops" },
  { id: "screenshots_5", title: "≥5 store screenshots (phone)", owner: "ops" },
  { id: "usp_video", title: "15–30s USP video (Echo + Death card)", owner: "ops" },
  { id: "firebase_ga4", title: "Firebase + GA4 mon events live", owner: "dev" },
  { id: "iap_sandbox", title: "IAP sandbox purchase OK (starter)", owner: "dev" },
  { id: "ads_rewarded", title: "Rewarded ad real unit on device", owner: "dev" },
  { id: "starter_modal", title: "Starter modal after Boss1 verified", owner: "dev" },
  { id: "crash_free", title: "Crash-free ≥99% on 500 sessions", owner: "ops" },
  { id: "d1_watch", title: `D1 ≥ ${KPI_TARGETS.d1_retention * 100}% (day 3+)`, owner: "ua", gate: "d1" },
  { id: "boss_reach", title: `Boss1 reach ≥ ${KPI_TARGETS.boss1_reach_rate * 100}%`, owner: "ua", gate: "boss" },
  { id: "iap_view", title: "iap_view rate ≥ 8%", owner: "ua", gate: "iap" },
  { id: "payer_3", title: "Payer conversion ≥ 3%", owner: "ua", gate: "payer" },
  { id: "green_light", title: "soft_green_light before scale UA", owner: "ua", gate: "green" },
];

export function storeListingAssets() {
  return {
    icon: ART3.appIcon,
    featureGraphic: ART3.featureGraphic,
    deathFrame: ART3.deathFrame,
    titleDuo: "/ui/title-duo-art1.png?v=345",
    subtitle:
      "Rooms adapt. Echo your best run. Death becomes a war card. Cosmetics only — never pay to win.",
    keywords: [
      "roguelike",
      "room shooter",
      "auto shoot",
      "echo dash",
      "pixel",
      "neon",
      "boss rush",
      "fair cosmetics",
    ],
    shortDesc:
      "Neon room shooter · Echo Dash · fair cosmetics · death cards worth sharing.",
    fullDesc: [
      "MNEMORA is a fair hybridcasual room shooter.",
      "",
      "• Echo Dash — leave a ghost of your best move",
      "• Weapon MODES — beam, spray, blast, lock…",
      "• War Death Cards — share the loss, own the comeback",
      "• Cosmetics only — no combat pay-to-win",
      "• Liveops crisis / fashion / boss days",
      "",
      "Soft launch markets: PH · ID · BR · TR · MX",
    ].join("\n"),
  };
}

export function monFunnelDevPanel(): string {
  const r = monFunnelRates();
  const f = r.funnel;
  return [
    `MON FUNNEL v${SOFT_LAUNCH.version}`,
    `shop ${f.shop_open} · view ${f.iap_view}+${f.starter_view} · click ${f.iap_click}+${f.starter_click}`,
    `buy ${f.iap_purchase}+starter${f.starter_buy} · 1st ${f.first_purchase}`,
    `view→click ${(r.viewToClick * 100).toFixed(0)}% · click→buy ${(r.clickToBuy * 100).toFixed(0)}%`,
    `starter CVR ${(r.starterCvr * 100).toFixed(0)}% (view ${f.starter_view} → buy ${f.starter_buy})`,
    `dismiss ${f.starter_dismiss} · ads ${f.ad_reward}`,
    `targets: payer≥${KPI_TARGETS.payer_conversion * 100}% · ARPDAU≥$${KPI_TARGETS.arpdau_usd}`,
  ].join("\n");
}

export function softLaunchReadyCopy(): string {
  return [
    `SOFT LAUNCH ${SOFT_LAUNCH.codename}`,
    `Markets: ${SOFT_LAUNCH.markets.join(" / ")} · ${SOFT_LAUNCH.watchDays}d watch`,
    `Checklist items: ${SOFT_CHECKLIST.length}`,
    monFunnelDevPanel(),
  ].join("\n");
}
