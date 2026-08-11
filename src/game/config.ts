/**
 * ============================================================================
 * MNEMORA — GAME CONFIG (design → numbers)
 * ============================================================================
 * This file is the product decision layer from market analysis of room-shooter genre (no IP copy).
 * Every constant answers: retention, feel, or soft monetization.
 *
 * PRODUCT ONE-LINER
 *   One-thumb auto-shoot roguelite: move → auto-fire → draft abilities →
 *   clear room → portal → hangar meta. Soft mon. No energy wall. ZH/EN.
 *
 * PRODUCT DIRECTION
 *   - Stop-to-shoot → auto-fire while moving
 *   - Corridor god-object → room FSM + pure systems
 *   - Energy wall → free play + 1 free revive + cosmetics
 *   - FPS ASO mismatch → honest hybridcasual room-shooter positioning
 *
 * $1M/MO IS NOT A CODE FLAG
 *   Code enables D1/D7 + ARPDAU; UA + liveops close the gap.
 *   Targets we optimize for in design:
 *     D1 ≥ 40% · D7 ≥ 15% · session 3–8 min · boss reach session-1 ≥ 35%
 *
 * PORT NOTE (Unity)
 *   Mirror this file as ScriptableObject EconomyConfig + JuiceConfig + StageRules.
 * ============================================================================
 */

/** Display / build identity */
export const GAME_IDENTITY = {
  id: "mnemora",
  /** Public store title — original; do not use third-party trademarks */
  title: "MNEMORA",
  titleShort: "MNEMORA",
  titleZh: "MNEMORA",
  /** Working codename only (not store name) */
  codename: "project-mnemora",
  genre: "adaptive_room_shooter",
  genrePublic: "One-thumb room shooter · roguelite",
  fantasy: "The Run Remembers You",
  tagline: "The run remembers you.",
  version: "1.0.0",
  build: "release",
  locales: ["en"] as const,
  orientation: "portrait" as const,
  shipTier: "store_hit_sprint" as const,
  /** Use a bundle YOU control — never a third-party app id */
  bundleId: "com.mnemora.game",
  legalNote:
    "MNEMORA is an original game. Not affiliated with any other publisher or mobile game brand.",
} as const;

/**
 * Core loop rules (engine must obey).
 * treasure every 3 stages (not boss day), boss every 5.
 */
export const STAGE_RULES = {
  treasureEvery: 3,
  bossEvery: 5,
  /** Soft heal on room clear — reduced so clears stay tense */
  clearHealPct: 0.18,
  /** Portal dwell before auto-advance if player AFK */
  clearPortalSeconds: 8,
  bossIntroSeconds: 2.4,
  reviveOfferSeconds: 5,
  /** Free revive grants this fraction of max HP */
  reviveHpPct: 0.6,
  reviveInvulnSeconds: 2.2,
  /** Death cam slow-mo before revive UI (seconds wall-ish) */
  deathCamSeconds: 1.35,
  /** Last stand once per run at 1 HP */
  lastStandInvulnSeconds: 1.85,
  /** First-session dopamine: easy early XP */
  earlyXpEasyLevels: 3,
} as const;

/**
 * Combat tension curve — soft launch balance pass.
 * Goal: first 10 stages demand movement/dash, not auto-win.
 * Stage 1 still teaches (short), but chips can hurt.
 * Steamrolls raise difficulty.mul; deaths ease slightly.
 */
export const DIFFICULTY = {
  /** HP scale per stage: 1 + (stage-1) * hpPerStage — smooth mid climb */
  hpPerStage: 0.12,
  /** Contact/bullet damage: 1 + stage * dmgPerStage */
  dmgPerStage: 0.048,
  /** Base spawn count */
  countBase: 5,
  countPerStage: 1.0,
  countCap: 15,
  /** Rubber-band form → mul */
  mulMin: 0.92,
  mulMax: 1.42,
  mulBase: 1.02,
  formToMul: 0.038,
  /** Early enemy global mul — D1 friendly then ramps */
  earlyEnemy: { s1: 0.92, s2: 0.98, s3: 1.05, s4: 1.1 },
  earlyPlayerDmg: { s1: 1.08, s2: 1.04 },
  /** Player damage taken early */
  earlyTakenMul: 0.88,
  /** Stage 1: clean power fantasy, ~2–3 hits */
  s1Count: 4,
  s1Hp: 48,
  s1Speed: 96,
  s1DmgMul: 0.9,
  eliteFromStage: 5,
  eliteChance: 0.14,
  eliteTeachStage: 4,
} as const;


/** Player baseline before hangar + abilities (feels strong, not tanky forever) */
export const PLAYER_BASE = {
  maxHp: 125,
  damage: 30,
  /** Slightly slower fire — each shot readable + weight */
  attackRate: 2.75,
  bulletSpeed: 500,
  moveSpeed: 195,
  radius: 16,
  crit: 0.11,
  dashDuration: 0.15,
  dashCooldown: 1.1, // C4
  dashInvuln: 0.2,
  perfectDodgeWindow: 0.2, // C4
  magnetBase: 72, // C1 pickup stickiness
} as const;

/** Room geometry — portrait combat readable on 390px */
export const ROOM = {
  /**
   * Portrait combat board framing.
   * Aspect ~0.6 so CONTAIN scale fills a phone under HUD (not a tiny stamp in black void).
   */
  width: 600,
  height: 1000,
  wallThickness: 26,
  coverMin: 2,
  coverMax: 6,
} as const;

/**
 * Hangar permanent upgrades.
 * Soft curve: helps D2+ without deleting stage-1 challenge.
 */
export const HANGAR = {
  maxRank: 10,
  atkPctPerRank: 0.08,
  hpPctPerRank: 0.1,
  critPerRank: 0.03,
  luckPerRank: 0.05,
  speedPctPerRank: 0.04,
  costGrowth: 1.55,
  baseCost: {
    atk: 80,
    hp: 80,
    crit: 100,
    luck: 90,
    speed: 70,
  },
} as const;

/**
 * Soft monetization — NEVER energy wall before first boss.
 * Power honesty: hangar + weapons capped (see POWER_CAPS) so cosmetics stay the desire lane.
 */
/** Phase A feature freeze — see phasesAtoEV373 */
export const FEATURE_FREEZE = true;

export const MONETIZATION = {
  freeRevivesPerRun: 1,
  /** Soft gem revive (not IAP hard gate) */
  gemReviveCost: 40,
  gemReviveHpPct: 0.55,
  /** Rewarded ad on summary */
  adCoinBonusPct: 0.5,
  adBpXpBonus: 10,
  /** Cosmetics only — no power skins */
  skinsAreCosmeticsOnly: true,
  /**
   * Weapons grant limited combat power (capped).
   * Hangar grants limited power (capped). Skins never grant power.
   */
  weaponsGrantPower: true,
  hangarGrantsPower: true, // soft-capped in combat; cosmetics/kinetic primary desire
  hangarPowerSoft: true,
  skinCosts: {
    default: 0,
    sakura: 400,
    gold: 900,
    void: 1500,
  },
  dailyBase: 55, // retention D1 claim feel
  dailyStreakStep: 20,
  dailyStreakCap: 12,
  energyWall: false,
  forcedIapBeforeBoss: false,
} as const;

/**
 * Power honesty caps — prevents hangar+weapon+draft from deleting skill.
 * Applied after hangar/weapon/ability stacks (soft ceiling).
 */
export const POWER_CAPS = {
  /** Effective hangar ranks used in combat (display can show higher) */
  hangarRankCombat: 6,
  /** Max multishot extra projectiles from abilities+weapon */
  multishot: 4,
  diagonal: 2,
  side: 1,
  rear: 2,
  ricochet: 3,
  pierce: 3,
  /** Attack rate hard ceiling (shots/sec) */
  attackRateMax: 7.2,
  /** Damage mul vs PLAYER_BASE from hangar+weapon only (abilities separate, soft) */
  metaDamageMulMax: 1.55,
  metaHpMulMax: 1.7,
  /** Weapon definition dmgMul clamped */
  weaponDmgMulMax: 1.45,
  weaponFireRateMulMax: 1.55,
  /** Ability damage card diminishing after N */
  abilityDamageStacksSoft: 4,
} as const;

/** Chapter climax every N stages (boss room clear) */
export const CHAPTER = {
  stagesPerChapter: 5,
  climaxBonusCoins: 80,
  climaxHealPct: 0.2,
} as const;

/** Ability draft */
export const DRAFT = {
  choices: 3,
  rarityWeight: {
    common: 5,
    rare: 3,
    epic: 1.2,
    legend: 0.45,
  },
} as const;

/** Juice defaults — premium feel without changing DPS math much */
export const JUICE = {
  traumaHit: 0.22,
  traumaElite: 0.38,
  traumaBoss: 0.78,
  traumaHurt: 0.4,
  hitstopNormal: 0.028,
  hitstopElite: 0.05,
  hitstopBoss: 0.14,
  bossSlowMo: 0.45,
  comboWindow: 2.5,
} as const;

/** Analytics product name (web + Unity must match) */
export const ANALYTICS = {
  appId: "mnemora",
  platformWeb: "web",
  platformUnity: "unity",
} as const;

/** KPI instrumentation targets (product, not enforced in code) */
export const KPI_TARGETS = {
  d1Retention: 0.4,
  d7Retention: 0.15,
  sessionMinutesMin: 3,
  sessionMinutesMax: 8,
  bossReachSession1: 0.35,
  /** Soft-launch gate before scale UA */
  softLaunchCountriesHint: ["PH", "MY", "TH", "ID", "TW"],
} as const;

/** Chapter labels — keep in sync with abilities.CHAPTERS themes */
export const CHAPTERS = [
  {
    id: 1,
    fromStage: 1,
    name: "GREEN MEADOW",
    nameZh: "绿野",
    theme: "japan" as const,
  },
  {
    id: 2,
    fromStage: 6,
    name: "SNOW PEAK",
    nameZh: "雪峰",
    theme: "neon" as const,
  },
  {
    id: 3,
    fromStage: 11,
    name: "DRYLANDS",
    nameZh: "荒土",
    theme: "factory" as const,
  },
  {
    id: 4,
    fromStage: 16,
    name: "HIGHLANDS",
    nameZh: "高地",
    theme: "void" as const,
  },
  {
    id: 5,
    fromStage: 21,
    name: "NEON RIFT",
    nameZh: "霓虹裂隙",
    theme: "neon" as const,
  },
  {
    id: 6,
    fromStage: 26,
    name: "ASH HARBOR",
    nameZh: "灰港",
    theme: "harbor" as const,
  },
  {
    id: 7,
    fromStage: 31,
    name: "CRYSTAL CRYPT",
    nameZh: "水晶墓",
    theme: "crypt" as const,
  },
] as const;

export function isBossStage(stage: number): boolean {
  return stage > 0 && stage % STAGE_RULES.bossEvery === 0;
}

export function isTreasureStage(stage: number): boolean {
  return (
    stage > 1 &&
    stage % STAGE_RULES.treasureEvery === 0 &&
    !isBossStage(stage)
  );
}

export function hangarCost(base: number, rank: number): number {
  return Math.floor(base * Math.pow(HANGAR.costGrowth, rank));
}
