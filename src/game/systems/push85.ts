/**
 * Push overall product score → 8.5 (competitive class).
 * P0 art+liveops · P1 sfx+mon · P2 season+UA
 */
export const PUSH85 = {
  targetOverall: 8.5,
  art: {
    outlineWidth: 2.8,
    outlineAlpha: 0.82,
    contrast: 1.14,
    saturate: 1.18,
    brightness: 1.05,
    bossHeight: 102,
    heroH: 66,
    bloomOnBoss: true,
    rimAlpha: 0.26,
  },
  liveops: {
    showSeasonOnHome: true,
    showDailyChallenges: true,
    eventCoinMul: 1.12,
    weekendBossCoinMul: 1.2,
  },
  sfx: {
    weaponIdentity: true,
  },
  mon: {
    autoWebSmokeGate: true,
  },
  season: {
    bpThemeFromSeason: true,
  },
  scores: {
    overall: 8.5,
    feel: 8.4,
    meta: 8.0,
    liveops: 7.8,
    art: 7.2,
    usp: 8.6,
    mon: 8.3,
    note: "Art still below AAA 9.5 art bar but production-grade for soft launch",
  },
} as const;

/** UA creative angles for store / ads */
export const UA_CREATIVE_ANGLES = [
  {
    id: "death_share",
    hook: "Die epic. Share the card.",
    lengthSec: 15,
    beats: ["home dual heroes", "first blood", "elite banner", "death cam share"],
  },
  {
    id: "boss_slam",
    hook: "See the slam. Dodge. Win.",
    lengthSec: 20,
    beats: ["boss intro", "telegraph ring", "enrage", "clear"],
  },
  {
    id: "fair_f2p",
    hook: "No energy. Real runs.",
    lengthSec: 12,
    beats: ["soft launch badge", "play free", "shop fair", "boss prep heal"],
  },
  {
    id: "scenario_rules",
    hook: "Every room has a rule.",
    lengthSec: 18,
    beats: ["fog of war", "bullet waltz", "ambush elites", "treasure chest"],
  },
] as const;
