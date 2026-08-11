/**
 * Battle Pass — free/premium tracks · P0 gap #13 · 30 tiers
 * Free: coins, gems, medkits.
 * Premium: coins, gems, skin unlocks at T10 / T20 / T30.
 */
import type { SkinId } from "../types";

export type BpReward = {
  tier: number;
  xpNeed: number;
  free: { coins?: number; gems?: number; medkits?: number };
  premium: {
    coins?: number;
    gems?: number;
    skinId?: SkinId;
  };
};

const PREM_SKINS: Partial<Record<number, SkinId>> = {
  10: "male_void",
  20: "male_apex",
  30: "female_idol",
};

export const BP_TRACK: BpReward[] = Array.from({ length: 30 }, (_, i) => {
  const tier = i + 1;
  // Cumulative XP curve — early tiers fast, late slower
  const xpNeed = Math.round(tier * 22 + (tier > 15 ? (tier - 15) * 8 : 0));
  return {
    tier,
    xpNeed,
    free: {
      coins: 18 + tier * 7,
      gems: tier % 5 === 0 ? 5 : tier % 3 === 0 ? 2 : 0,
      medkits: tier % 5 === 0 ? 1 : 0,
    },
    premium: {
      coins: 36 + tier * 11,
      gems: 4 + (tier % 3 === 0 ? 6 : 0),
      skinId: PREM_SKINS[tier],
    },
  };
});

export const BP_MAX_TIER = 30;
export const BP_SEASON_NAME = "Season Neon · 30 tiers";

export function bpTierFromXp(xp: number): number {
  let tier = 0;
  for (const r of BP_TRACK) {
    if (xp >= r.xpNeed) tier = r.tier;
    else break;
  }
  return tier;
}

export function bpNextXp(xp: number): { tier: number; need: number; have: number; pct: number } {
  const t = bpTierFromXp(xp);
  if (t >= BP_MAX_TIER) {
    return { tier: BP_MAX_TIER, need: BP_TRACK[BP_MAX_TIER - 1]!.xpNeed, have: xp, pct: 100 };
  }
  const next = BP_TRACK[t]!; // next unlock is index t (0-based = tier t+1 - 1)
  const prevNeed = t === 0 ? 0 : BP_TRACK[t - 1]!.xpNeed;
  const span = Math.max(1, next.xpNeed - prevNeed);
  const have = Math.max(0, xp - prevNeed);
  return {
    tier: t,
    need: next.xpNeed,
    have: xp,
    pct: Math.min(100, Math.round((have / span) * 100)),
  };
}

export function claimBpTier(
  bpXp: number,
  claimedFree: number[],
  claimedPrem: number[],
  premium: boolean,
  tier: number,
): {
  ok: boolean;
  coins: number;
  gems: number;
  medkits: number;
  skins: SkinId[];
  claimedFree: number[];
  claimedPrem: number[];
} {
  const def = BP_TRACK.find((t) => t.tier === tier);
  if (!def || bpXp < def.xpNeed) {
    return {
      ok: false,
      coins: 0,
      gems: 0,
      medkits: 0,
      skins: [],
      claimedFree,
      claimedPrem,
    };
  }
  let coins = 0;
  let gems = 0;
  let medkits = 0;
  const skins: SkinId[] = [];
  const free = [...claimedFree];
  const prem = [...claimedPrem];
  let granted = false;

  if (!free.includes(tier)) {
    free.push(tier);
    coins += def.free.coins ?? 0;
    gems += def.free.gems ?? 0;
    medkits += def.free.medkits ?? 0;
    granted = true;
  }
  if (premium && !prem.includes(tier)) {
    prem.push(tier);
    coins += def.premium.coins ?? 0;
    gems += def.premium.gems ?? 0;
    if (def.premium.skinId) skins.push(def.premium.skinId);
    if (def.premium.skinId === "male_void") skins.push("female_void");
    if (def.premium.skinId === "male_apex") skins.push("female_apex");
    if (def.premium.skinId === "female_idol") skins.push("male_cyber");
    granted = true;
  }
  return {
    ok: granted,
    coins,
    gems,
    medkits,
    skins,
    claimedFree: free,
    claimedPrem: prem,
  };
}

/** Claim all ready free (+prem if owned) tiers */
export function claimAllReadyBp(
  bpXp: number,
  claimedFree: number[],
  claimedPrem: number[],
  premium: boolean,
) {
  let free = [...claimedFree];
  let prem = [...claimedPrem];
  let coins = 0;
  let gems = 0;
  let medkits = 0;
  const skins: SkinId[] = [];
  let any = false;
  for (const t of BP_TRACK) {
    if (bpXp < t.xpNeed) break;
    const r = claimBpTier(bpXp, free, prem, premium, t.tier);
    if (r.ok) {
      any = true;
      free = r.claimedFree;
      prem = r.claimedPrem;
      coins += r.coins;
      gems += r.gems;
      medkits += r.medkits;
      skins.push(...r.skins);
    }
  }
  return { ok: any, coins, gems, medkits, skins, claimedFree: free, claimedPrem: prem };
}
