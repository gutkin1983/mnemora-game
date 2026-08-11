/**
 * Competitive gap fixes + fair monetization rebuild · v3.33
 *
 * Decisions (vs Archero 2 / Survivor.io):
 * 1. Art/UA we can't match Habby spend — win on TRUST + VALUE clarity
 * 2. Mon = cosmetics + convenience + BP, NEVER combat ATK/HP power
 * 3. Starter after first boss (high value, one-time) — Habby pattern, fair numbers
 * 4. Ladder: $0.99 trial → $1.99 starter → $2.99 ads → $4.99 BP/fashion → $9.99 vault
 * 5. Weekly cosmetic offer (liveops lite) without FOMO gacha
 * 6. ◆T token sink → exclusive trail chrome (closes energy economy)
 * 7. First-60s free power feel via clear bonuses (not paid)
 */
import type { MetaSave, SkinId } from "../types";
import { applyPrestigeToMeta } from "./storeHitP012";
import { loadFairGreed, monOfferBias, type FairGreed } from "./topAlgoPack";
import { loadEnergyState, spendTokens, type EnergyState } from "./energyTokens";
import { SKIN_DEFS } from "../skins";

export const COMP_MON = {
  version: "3.33.0",
  decisions: [
    "no_p2w_combat",
    "starter_after_boss1",
    "value_ladder",
    "weekly_cosmetic",
    "token_sink_trail",
    "fair_greed_gates_iap",
  ],
} as const;

/** Competitive gaps we attack this pack */
export const COMP_GAPS = {
  artDesire: "Shop showcase + weekly featured + desire deep-link (art pass separate)",
  metaDepth: "Hangar goals + token sinks + BP skin twins",
  liveops: "Weekly cosmetic offer + crisis banner",
  monStructure: "Ladder + starter timing + no power IAP",
  first60: "Stage1 clear bonus energy + weapon chip louder",
} as const;

/* ─── Offer eligibility ─── */

export function shouldShowStarter(meta: MetaSave): boolean {
  if (meta.starterPackBought) return false;
  // After first boss (stage ≥5) OR 3+ runs — value understood
  return (meta.bestStage ?? 0) >= 5 || (meta.totalRuns ?? 0) >= 3;
}

export function shouldShowHardIap(fg?: FairGreed): boolean {
  const f = fg ?? loadFairGreed();
  return monOfferBias(f) !== "hide_iap";
}

export function flashWeeklyOffer(now = new Date()): {
  id: string;
  title: string;
  blurb: string;
  skinId: SkinId;
  priceNote: string;
  accent: string;
  daysLeft: number;
} {
  const day = Math.floor(now.getTime() / 86400000);
  const week = Math.floor(day / 7);
  const pool: { skinId: SkinId; title: string; blurb: string; accent: string }[] = [
    {
      skinId: "female_sakura",
      title: "Sakura Week",
      blurb: "Featured look · coin path available",
      accent: "#f9a8d4",
    },
    {
      skinId: "male_cyber",
      title: "Cyber Ronin Week",
      blurb: "Neon coat · gem lane",
      accent: "#22d3ee",
    },
    {
      skinId: "female_idol",
      title: "Idol Spotlight",
      blurb: "Stage lights · share-ready",
      accent: "#c084fc",
    },
    {
      skinId: "male_tactical",
      title: "Ops Week",
      blurb: "Tactical black · male-first",
      accent: "#94a3b8",
    },
    {
      skinId: "female_void",
      title: "Void Pulse",
      blurb: "Deep aura · gems",
      accent: "#a78bfa",
    },
    {
      skinId: "male_gold",
      title: "Gold Protocol",
      blurb: "Champion trim · coins",
      accent: "#fbbf24",
    },
  ];
  const o = pool[week % pool.length]!;
  return {
    id: `weekly_${week}_${o.skinId}`,
    title: o.title,
    blurb: o.blurb,
    skinId: o.skinId,
    priceNote: skinPriceHint(o.skinId),
    accent: o.accent,
    daysLeft: 7 - (day % 7),
  };
}

function skinPriceHint(id: SkinId): string {
  const d = SKIN_DEFS[id];
  if (!d) return "Cosmetic";
  if (d.currency === "free") return "FREE";
  if (d.currency === "coins") return `₿ ${d.cost}`;
  if (d.currency === "gems") return `◆ ${d.cost}`;
  if (d.currency === "iap") return "IAP";
  return "Cosmetic";
}

/* ─── Value ladder (display order / badges) ─── */

export type MonLane = "best_value" | "starter" | "comfort" | "season" | "gems" | "fashion";

export const MON_LADDER: {
  productId: string;
  lane: MonLane;
  badge?: string;
  valueScore: number;
  fairNote: string;
}[] = [
  {
    productId: "starter_pack",
    lane: "starter",
    badge: "BEST FIRST BUY",
    valueScore: 95,
    fairNote: "One-time · after boss 1 · no power",
  },
  {
    productId: "gems_m",
    lane: "best_value",
    badge: "BEST VALUE",
    valueScore: 90,
    fairNote: "Cosmetics gems · not ATK",
  },
  {
    productId: "bp_premium",
    lane: "season",
    badge: "SEASON",
    valueScore: 88,
    fairNote: "Skins on track · visible rewards",
  },
  {
    productId: "remove_ads",
    lane: "comfort",
    badge: "COMFORT",
    valueScore: 80,
    fairNote: "Optional ads remain for rewards",
  },
  {
    productId: "skin_apex_duo",
    lane: "fashion",
    badge: "DUO SAVE",
    valueScore: 85,
    fairNote: "Looks only",
  },
  {
    productId: "skin_runway_pack",
    lane: "fashion",
    badge: "FASHION",
    valueScore: 82,
    fairNote: "Looks only",
  },
  {
    productId: "gems_s",
    lane: "gems",
    valueScore: 70,
    fairNote: "Trial pouch",
  },
  {
    productId: "gems_l",
    lane: "gems",
    badge: "WHALE",
    valueScore: 75,
    fairNote: "Still cosmetics only",
  },
  {
    productId: "skin_apex_m",
    lane: "fashion",
    valueScore: 72,
    fairNote: "Looks only",
  },
  {
    productId: "skin_apex_f",
    lane: "fashion",
    valueScore: 72,
    fairNote: "Looks only",
  },
];

export function monLadderSorted(meta: MetaSave): typeof MON_LADDER {
  const showStarter = shouldShowStarter(meta);
  const hard = shouldShowHardIap();
  return [...MON_LADDER]
    .filter((x) => {
      if (x.productId === "starter_pack" && !showStarter) return false;
      if (!hard && (x.lane === "gems" || x.productId.startsWith("skin_apex") || x.productId === "skin_runway_pack")) {
        // tilt: hide hard fashion/gem pressure, keep comfort + starter + bp
        return x.lane === "starter" || x.lane === "comfort" || x.lane === "season";
      }
      return true;
    })
    .sort((a, b) => b.valueScore - a.valueScore);
}

/* ─── Token sink: exclusive trail (cosmetic) ─── */

export const TOKEN_TRAIL_COST = 5;

export function buyTokenTrail(
  meta: MetaSave,
  energy?: EnergyState,
): { ok: boolean; meta: MetaSave; toast: string; energy?: EnergyState } {
  const es = energy ?? loadEnergyState();
  const spend = spendTokens(es, TOKEN_TRAIL_COST);
  if (!spend.ok) return { ok: false, meta, toast: spend.toast, energy: es };
  const next = applyPrestigeToMeta({
    ...meta,
    trailAura: "cyber",
    unlockedPoses: [...new Set([...(meta.unlockedPoses || []), "flex"])],
  });
  return {
    ok: true,
    meta: next,
    energy: spend.state,
    toast: "Unlocked · Cyber trail + Flex pose (tokens)",
  };
}

/* ─── Free competitive juice (not paid) ─── */

/** Stage-1 clear bonus — closes first60 gap without IAP */
export function firstClearBonus(meta: MetaSave, stage: number): Partial<MetaSave> | null {
  if (stage !== 1) return null;
  if (meta.firstClearBonusClaimed) return null;
  return {
    bankCoins: (meta.bankCoins || 0) + 40,
    gems: (meta.gems || 0) + 5,
    firstClearBonusClaimed: true,
  };
}

/** After boss 1 — celebrate + soft starter eligibility toast */
export function boss1Milestone(meta: MetaSave, stage: number): { toast?: string; meta: MetaSave } {
  if (stage !== 5) return { meta };
  if (meta.boss1MilestoneClaimed) return { meta };
  const next = applyPrestigeToMeta({
    ...meta,
    bankCoins: (meta.bankCoins || 0) + 120,
    gems: (meta.gems || 0) + 15,
    boss1MilestoneClaimed: true,
    // A+C fix: do NOT set starterPackSeen — modal must still fire
    starterPackSeen: false,
    starterPackReofferPending: true,
  });
  return {
    meta: next,
    toast: "Boss 1 clear · +120₿ +15◆ · Starter Pack ready",
  };
}

/* ─── Home mon strip copy ─── */

export function homeMonStrip(meta: MetaSave): {
  title: string;
  sub: string;
  cta: string;
  accent: string;
} {
  if (shouldShowStarter(meta) && !meta.starterPackBought) {
    return {
      title: "STARTER PACK · $1.99",
      sub: "Best first buy · gems + coins · cosmetics only",
      cta: "VIEW",
      accent: "#34d399",
    };
  }
  const w = flashWeeklyOffer();
  return {
    title: `WEEKLY · ${w.title}`,
    sub: `${w.blurb} · ${w.priceNote} · ${w.daysLeft}d`,
    cta: "SHOP",
    accent: w.accent,
  };
}

export function monHonestFooter(): string {
  return "All IAP are cosmetics or comfort. No ATK/HP power. No gacha.";
}
