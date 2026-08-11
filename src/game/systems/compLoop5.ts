/**
 * Competitive strengthen loop ×5 — knobs applied across engine/UI.
 * Each CYCLE is a discrete market response; re-score after all five.
 */
export const COMP_LOOP = {
  /** Cycle 1 — first 60s wow / ASO first impression */
  c1: {
    scenarioIntroSec: 1.55,
    firstKillTrauma: 0.42,
    firstKillHitStop: 0.09,
    homePlayPulse: true,
  },
  /** Cycle 2 — boss telegraphs + liveops surface */
  c2: {
    slamTelegraphSec: 0.55,
    slamTelegraphRangeMul: 1.05,
    enrageScreenFlash: 0.45,
    crisisHomeBoost: true,
  },
  /** Cycle 3 — D7 meta hooks */
  c3: {
    homeNextGoal: true,
    unclaimedBpPulse: true,
    stageClearBonusCoinsMul: 1.08,
  },
  /** Cycle 4 — combat juice / skill expression */
  c4: {
    perfectDodgeWindow: 0.15,
    perfectDodgeInvuln: 0.28,
    eliteSpawnTrauma: 0.38,
    multiKillBannerEvery: 5,
  },
  /** Cycle 5 — store polish / retention loops */
  c5: {
    decaKillCelebration: 10,
    deathShareAutoHint: true,
    softLaunchBadge: true,
    versionLabel: "3.15.0",
  },
} as const;

/** Honest re-score targets after each cycle (design intent, 1–10) */
export const COMP_LOOP_SCORES = [
  {
    cycle: 1,
    focus: "First 60s + kill juice",
    overall: 7.0,
    art: 5.2,
    feel: 7.4,
    liveops: 4.5,
    meta: 6.0,
    usp: 8.0,
    next: "Boss telegraphs + weekly crisis visibility",
  },
  {
    cycle: 2,
    focus: "Boss tells + liveops surface",
    overall: 7.2,
    art: 5.3,
    feel: 7.6,
    liveops: 5.5,
    meta: 6.1,
    usp: 8.1,
    next: "D7 goals on home + BP pulse",
  },
  {
    cycle: 3,
    focus: "Meta / D7 hooks",
    overall: 7.35,
    art: 5.3,
    feel: 7.6,
    liveops: 5.8,
    meta: 7.0,
    usp: 8.1,
    next: "Combat skill juice + elite spawn punch",
  },
  {
    cycle: 4,
    focus: "Combat skill expression",
    overall: 7.5,
    art: 5.4,
    feel: 8.0,
    liveops: 5.8,
    meta: 7.0,
    usp: 8.2,
    next: "Store badge + death share + decakill",
  },
  {
    cycle: 5,
    focus: "Store polish + retention loops",
    overall: 7.65,
    art: 5.5,
    feel: 8.1,
    liveops: 6.0,
    meta: 7.2,
    usp: 8.4,
    next: "External art pipeline + real liveops calendar",
  },
] as const;
