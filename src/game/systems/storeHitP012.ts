/**
 * Store-hit packages P0 + P1 + P2 (v3.26)
 * Fashion · Assist · Share · Prestige · Liveops skin · HUD · Mon proof · Elite VFX · Hub · UA
 */
import type { MetaSave, SkinId } from "../types";

export const STORE_HIT_P012 = {
  version: "3.26.0",
  p0: [
    { id: "P0-fashion", title: "Fashion skins idol+runway M/F" },
    { id: "P0-assist", title: "Assist mode −18% taken" },
    { id: "P0-share", title: "Share moment card strip" },
    { id: "P0-prestige", title: "Prestige rank + titles" },
  ],
  p1: [
    { id: "P1-weekskin", title: "Weekly event skin claim" },
    { id: "P1-weapons", title: "Prism / Hex / Solar tier-2" },
    { id: "P1-hud", title: "HUD scale + compact" },
    { id: "P1-monproof", title: "Device mon proof checklist" },
  ],
  p2: [
    { id: "P2-stinger", title: "Studio stinger bed" },
    { id: "P2-elitevfx", title: "Elite aura wow pass" },
    { id: "P2-hub", title: "Chapter hub prestige wall" },
    { id: "P2-ua", title: "UA creative kit doc" },
  ],
} as const;

/** Assist: multiply incoming damage */
export function assistTakenMul(meta: MetaSave | null | undefined): number {
  return meta?.assistMode ? 0.82 : 1;
}

/** Prestige from lifetime progress */
export function computePrestigePts(meta: MetaSave): number {
  const kills = meta.totalKills || 0;
  const best = meta.bestStage || 0;
  const runs = meta.totalRuns || 0;
  const skins = (meta.unlockedSkins?.length || 1) - 1;
  return Math.floor(kills * 0.15 + best * 40 + runs * 8 + skins * 25 + (meta.prestigePts || 0) * 0);
}

export type PrestigeTitle = {
  id: string;
  minPts: number;
  label: string;
  color: string;
};

export const PRESTIGE_TITLES: PrestigeTitle[] = [
  { id: "rookie", minPts: 0, label: "ROOKIE", color: "#94a3b8" },
  { id: "pilot", minPts: 200, label: "PILOT", color: "#5cf2ff" },
  { id: "hunter", minPts: 600, label: "HUNTER", color: "#4ade80" },
  { id: "ace", minPts: 1400, label: "ACE", color: "#ffd166" },
  { id: "legend", minPts: 2800, label: "LEGEND", color: "#f97316" },
  { id: "mythic", minPts: 5000, label: "MYTHIC", color: "#e879f9" },
];

export function prestigeTitleFor(pts: number): PrestigeTitle {
  let best = PRESTIGE_TITLES[0]!;
  for (const t of PRESTIGE_TITLES) {
    if (pts >= t.minPts) best = t;
  }
  return best;
}

export function applyPrestigeToMeta(meta: MetaSave): MetaSave {
  const pts = computePrestigePts(meta);
  const title = prestigeTitleFor(pts);
  return {
    ...meta,
    prestigePts: pts,
    prestigeTitle: title.id,
  };
}

/** Weekly fashion event skin (rotates by week) */
export function weeklyEventSkin(now = new Date()): {
  key: string;
  skinId: SkinId;
  title: string;
  blurb: string;
  rewardCoins: number;
} {
  const start = Date.UTC(2026, 0, 1);
  const week = Math.floor((now.getTime() - start) / (7 * 86400000));
  const pool: SkinId[] = [
    "female_idol",
    "male_idol",
    "female_sakura",
    "male_void",
    "female_runway",
    "male_runway",
  ];
  const skinId = pool[week % pool.length]!;
  return {
    key: `w${week}_${skinId}`,
    skinId,
    title: "WEEKLY FASHION DROP",
    blurb: `Free trial unlock · ${skinId.replace(/_/g, " ")}`,
    rewardCoins: 40,
  };
}

export function claimWeeklyEventSkin(meta: MetaSave, now = new Date()): {
  ok: boolean;
  meta: MetaSave;
  toast: string;
} {
  const ev = weeklyEventSkin(now);
  if (meta.weeklySkinClaimKey === ev.key) {
    return { ok: false, meta, toast: "Already claimed this week" };
  }
  const unlocked = new Set(meta.unlockedSkins || []);
  unlocked.add(ev.skinId);
  const next = applyPrestigeToMeta({
    ...meta,
    unlockedSkins: [...unlocked],
    bankCoins: (meta.bankCoins || 0) + ev.rewardCoins,
    weeklySkinClaimKey: ev.key,
  });
  return {
    ok: true,
    meta: next,
    toast: `UNLOCKED · ${ev.skinId} · +${ev.rewardCoins}₿`,
  };
}

/** HUD scale CSS var */
export function hudScaleCss(meta: MetaSave | null | undefined): number {
  const s = meta?.hudScale ?? 1;
  return Math.max(0.9, Math.min(1.2, s));
}

/** Mon proof checklist for soft launch */
export const MON_PROOF_CHECKLIST = [
  { id: "sku_created", label: "Store SKUs created (iOS + Android)" },
  { id: "sandbox_ios", label: "Sandbox purchase iOS once" },
  { id: "sandbox_and", label: "Sandbox purchase Android once" },
  { id: "restore", label: "Restore purchases tested" },
  { id: "ads_reward", label: "Rewarded ad fill on device" },
  { id: "no_ads_iap", label: "Remove-ads entitlement persists" },
  { id: "analytics", label: "iap_purchase event in Firebase" },
] as const;

/** Elite VFX params */
export const ELITE_VFX = {
  ringPulse: 0.028,
  ringAlpha: 0.55,
  coreGlow: 0.35,
  labelScale: 1.05,
  trailSparks: 3,
} as const;

/** Share moment — multi-line card payload */
export function buildShareMomentText(input: {
  stage: number;
  kills: number;
  grade?: string;
  weapon?: string;
  prestige?: string;
}): string {
  return [
    `MNEMORA`,
    `Stage ${input.stage} · ${input.kills} kills`,
    input.grade ? `Rank ${input.grade}` : "",
    input.weapon ? `Weapon ${input.weapon}` : "",
    input.prestige ? `Title ${input.prestige}` : "",
    `#RevoxelNeon #Roguelite`,
  ]
    .filter(Boolean)
    .join("\n");
}
