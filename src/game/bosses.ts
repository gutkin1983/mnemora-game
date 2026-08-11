/**
 * Boss parameter tables — tuned for hybridcasual climax pacing.
 *
 * Design targets (soft, mobile one-thumb):
 *  - Stage 5 Overlord pure TTK ~ 35–55s mid-build; combat ~45–75s with dodge
 *  - boss_reach_s1 ≥ 35% (firstBoss soft HP/dmg)
 *  - Each boss teaches a counter (dash / cover / focus fire / kite)
 *  - Enrage denser patterns; soft-cap hits so no cheap one-shots
 *  - v3.13.4: global retune + first-boss curve + hit caps
 */
import type { EnemyKind, BulletStyle } from "./types";
import type { ShotPattern } from "./enemies";

export type BossId = "overlord" | "frost_titan" | "sand_colossus" | "void_wraith" | "storm_king" | "magma_duke";

/**
 * Global boss balance knobs (v3.13.4).
 *
 * Targets (portrait one-thumb hybridcasual):
 *  - Stage 5 first boss: pure TTK ~35–55s mid-build, reach ≥35% session-1
 *  - Later bosses: longer + denser patterns, not pure HP sponges
 *  - Single hit ≤ 28% player maxHP (soft-cap); enrage denser fire, not one-shots
 *  - Player→boss incomingDmgMul keeps climax weight without 3-minute AFK DPS
 */
export const BOSS_GLOBAL = {
  /** Applied after per-boss HP formula */
  hpScale: 1,
  dmgScale: 1,
  /**
   * Player damage dealt TO boss body (lower = tankier boss).
   * 0.68 ≈ fair first climax; was 0.62 (too sponge for low DPS runs).
   */
  incomingDmgMul: 0.68,
  /** Extra mul when boss HP < 20% so fights end cleanly */
  lowHpIncomingMul: 1.12,
  /** Difficulty mul soft-cap contribution for bosses only */
  diffHpExponent: 0.8,
  /** Stage 5 first boss softness (HP & outgoing) */
  firstBossHpMul: 0.82,
  firstBossDmgMul: 0.92,
  /** Escalation per chapter after first (HP) */
  chapterHpMul: 1.04,
  /** Max escorts at once */
  escortCap: 4,
  /** Escort damage vs player soft (they shouldn't out-dps the boss) */
  escortDmgMul: 0.85,
  introSeconds: 2.4,
  coinMul: 1.25,
  xpMul: 1.2,
  /** Soft-launch TTK gate (seconds) for analytics */
  ttkTargetMin: 35,
  ttkTargetMax: 85,
  /** Soft-cap single boss hit as fraction of player maxHP */
  maxHitFracMaxHp: 0.28,
  minHit: 10,
  /** Boss bullet damage relative to body damage */
  bulletFromBodyMul: 0.88,
  /** Slam / shockwave extra clamps */
  slamHitFrac: 0.32,
} as const;

export interface BossIdentity {
  id: BossId;
  name: string;
  title: string;
  tint: string;
  introLine: string;
  enrageLine: string;
  summonLine: string;
  weaponTag: string;
  style: BulletStyle;
  patterns: ShotPattern[];

  // —— body ——
  radius: number;
  /** Absolute HP at stage 5 reference, then +hpPerStage per stage above 0 */
  hpBase: number;
  hpPerStage: number;
  /** Flat contact / bullet damage before stage scaling */
  baseDamage: number;
  /** Multiplier on baseDamage from stage: 1 + (stage-5)*stageDmgGrowth */
  stageDmgGrowth: number;
  speed: number;

  // —— fire ——
  shootCd: number;
  /** shootCd * this when enraged */
  enrageShootMul: number;
  range: number;
  bulletSpeed: number;
  bulletDmgMul: number;
  /** status on boss projectiles */
  freeze: number;
  poison: number;
  blaze: number;
  bolt: number;

  // —— phases ——
  /** HP ratio thresholds */
  enrageHp: number;
  rage2Hp: number;
  /** Phase cycle length (seconds) — shorter = more aggressive rotation */
  cycleNormal: number;
  cycleEnrage: number;
  cycleRage2: number;

  // —— movement AI ——
  huntSpeedMul: number;
  enrageHuntMul: number;
  rage2HuntMul: number;
  chargeSpeedMul: number;
  leadBase: number;
  leadEnrage: number;

  // —— slam ——
  slamCd: number;
  slamCdEnrage: number;
  slamRange: number;
  slamHitRange: number;
  slamDmgMul: number;
  shockwaveCount: number;
  shockwaveSpeed: number;
  shockwaveDmgMul: number;

  // —— summons ——
  escortMin: number;
  escortEnrageMin: number;
  summonCd: number;
  summonCount: number;
  summonCountEnrage: number;
  escortKinds: EnemyKind[];
  escortBase: number;
  escortPer8Stages: number;

  // —— rewards ——
  coinBonus: number;
  xpBonus: number;
  heartHealPct: number;
}

/**
 * Per-boss tuning table.
 * Stage 5 mid-build eDPS ~60–90 after incomingDmgMul 0.68.
 * Overlord HP ~ firstBoss soft → pure TTK ~35–55s.
 */
export const BOSS_DEFS: Record<BossId, BossIdentity> = {
  overlord: {
    id: "overlord",
    name: "OVERLORD",
    title: "Meadow Tyrant",
    tint: "#ff2d95",
    introLine: "OVERLORD enters the meadow",
    enrageLine: "⚠ OVERLORD ENRAGED",
    summonLine: "OVERLORD SUMMONS",
    weaponTag: "Tyrant Cannon",
    style: "boss",
    patterns: ["spread5", "ring8", "spiral4", "nova6"],
    radius: 46,
    hpBase: 2000,
    hpPerStage: 110,
    baseDamage: 15,
    stageDmgGrowth: 0.035,
    speed: 56,
    shootCd: 0.52,
    enrageShootMul: 0.72,
    range: 760,
    bulletSpeed: 240,
    bulletDmgMul: 0.9,
    freeze: 0,
    poison: 0,
    blaze: 1,
    bolt: 0,
    enrageHp: 0.4,
    rage2Hp: 0.2,
    cycleNormal: 12,
    cycleEnrage: 8.5,
    cycleRage2: 6.5,
    huntSpeedMul: 1.1,
    enrageHuntMul: 1.42,
    rage2HuntMul: 1.15,
    chargeSpeedMul: 1.55,
    leadBase: 0.15,
    leadEnrage: 0.12,
    slamCd: 2.4,
    slamCdEnrage: 1.55,
    slamRange: 95,
    slamHitRange: 124,
    slamDmgMul: 1.22,
    shockwaveCount: 9,
    shockwaveSpeed: 200,
    shockwaveDmgMul: 0.6,
    escortMin: 2,
    escortEnrageMin: 3,
    summonCd: 5.2,
    summonCount: 1,
    summonCountEnrage: 2,
    escortKinds: ["drone", "shooter"],
    escortBase: 2,
    escortPer8Stages: 1,
    coinBonus: 48,
    xpBonus: 52,
    heartHealPct: 0.28,
  },
  frost_titan: {
    id: "frost_titan",
    name: "FROST TITAN",
    title: "Peak Glacial",
    tint: "#7dd3fc",
    introLine: "FROST TITAN freezes the peak",
    enrageLine: "⚠ TITAN SHATTERS — ENRAGED",
    summonLine: "ICE SPAWNS RISE",
    weaponTag: "Glacier Mortar",
    style: "cryo",
    patterns: ["arc2", "spread3", "ring8", "burst3"],
    radius: 50,
    hpBase: 2200,
    hpPerStage: 118,
    baseDamage: 13,
    stageDmgGrowth: 0.032,
    speed: 48,
    shootCd: 0.62,
    enrageShootMul: 0.78,
    range: 800,
    bulletSpeed: 200,
    bulletDmgMul: 0.9,
    freeze: 2,
    poison: 0,
    blaze: 0,
    bolt: 0,
    enrageHp: 0.42,
    rage2Hp: 0.22,
    cycleNormal: 12,
    cycleEnrage: 9,
    cycleRage2: 7,
    huntSpeedMul: 0.95,
    enrageHuntMul: 1.25,
    rage2HuntMul: 1.1,
    chargeSpeedMul: 1.4,
    leadBase: 0.2,
    leadEnrage: 0.14,
    slamCd: 2.6,
    slamCdEnrage: 1.7,
    slamRange: 100,
    slamHitRange: 140,
    slamDmgMul: 1.2,
    shockwaveCount: 12,
    shockwaveSpeed: 175,
    shockwaveDmgMul: 0.55,
    escortMin: 2,
    escortEnrageMin: 3,
    summonCd: 5.2,
    summonCount: 1,
    summonCountEnrage: 2,
    escortKinds: ["frost", "sniper"],
    escortBase: 2,
    escortPer8Stages: 1,
    coinBonus: 56,
    xpBonus: 58,
    heartHealPct: 0.3,
  },
  sand_colossus: {
    id: "sand_colossus",
    name: "SAND COLOSSUS",
    title: "Drylands King",
    tint: "#f59e0b",
    introLine: "SAND COLOSSUS rises from dunes",
    enrageLine: "⚠ COLOSSUS ERUPTS",
    summonLine: "DUNE PACK CALLS",
    weaponTag: "Solar Howitzer",
    style: "flame",
    patterns: ["fan5", "spread5", "nova6", "burst3"],
    radius: 54,
    hpBase: 2450,
    hpPerStage: 128,
    baseDamage: 17,
    stageDmgGrowth: 0.04,
    speed: 44,
    shootCd: 0.58,
    enrageShootMul: 0.7,
    range: 720,
    bulletSpeed: 220,
    bulletDmgMul: 1.05,
    freeze: 0,
    poison: 0,
    blaze: 2,
    bolt: 0,
    enrageHp: 0.38,
    rage2Hp: 0.18,
    cycleNormal: 12,
    cycleEnrage: 8.5,
    cycleRage2: 6.5,
    huntSpeedMul: 0.9,
    enrageHuntMul: 1.35,
    rage2HuntMul: 1.15,
    chargeSpeedMul: 1.55,
    leadBase: 0.14,
    leadEnrage: 0.1,
    slamCd: 2.0,
    slamCdEnrage: 1.25,
    slamRange: 110,
    slamHitRange: 150,
    slamDmgMul: 1.45,
    shockwaveCount: 14,
    shockwaveSpeed: 190,
    shockwaveDmgMul: 0.7,
    escortMin: 2,
    escortEnrageMin: 4,
    summonCd: 4.4,
    summonCount: 2,
    summonCountEnrage: 3,
    escortKinds: ["pyro", "grenadier", "brute"],
    escortBase: 3,
    escortPer8Stages: 1,
    coinBonus: 64,
    xpBonus: 64,
    heartHealPct: 0.32,
  },
  void_wraith: {
    id: "void_wraith",
    name: "VOID WRAITH",
    title: "Highland Specter",
    tint: "#c084fc",
    introLine: "VOID WRAITH tears the highland",
    enrageLine: "⚠ WRAITH PHASE SHIFT",
    summonLine: "VOID RIFTS OPEN",
    weaponTag: "Null Scythe",
    style: "plasma",
    patterns: ["spiral4", "ring8", "nova6", "spread5"],
    radius: 42,
    hpBase: 2400,
    hpPerStage: 125,
    baseDamage: 16,
    stageDmgGrowth: 0.042,
    speed: 72,
    shootCd: 0.44,
    enrageShootMul: 0.65,
    range: 820,
    bulletSpeed: 280,
    bulletDmgMul: 1.0,
    freeze: 0,
    poison: 1,
    blaze: 0,
    bolt: 1,
    enrageHp: 0.45,
    rage2Hp: 0.2,
    cycleNormal: 9,
    cycleEnrage: 6.5,
    cycleRage2: 5,
    huntSpeedMul: 1.25,
    enrageHuntMul: 1.7,
    rage2HuntMul: 1.25,
    chargeSpeedMul: 1.9,
    leadBase: 0.22,
    leadEnrage: 0.16,
    slamCd: 1.8,
    slamCdEnrage: 1.1,
    slamRange: 88,
    slamHitRange: 120,
    slamDmgMul: 1.25,
    shockwaveCount: 8,
    shockwaveSpeed: 260,
    shockwaveDmgMul: 0.6,
    escortMin: 2,
    escortEnrageMin: 3,
    summonCd: 4.0,
    summonCount: 1,
    summonCountEnrage: 2,
    escortKinds: ["assassin", "shaman", "elite"],
    escortBase: 2,
    escortPer8Stages: 1,
    coinBonus: 72,
    xpBonus: 70,
    heartHealPct: 0.3,
  },
  storm_king: {
    id: "storm_king",
    name: "STORM KING",
    title: "Neon Rift Sovereign",
    tint: "#5cf2ff",
    introLine: "STORM KING cracks the neon rift",
    enrageLine: "⚠ STORM OVERCHARGE",
    summonLine: "RIFT DRONES DEPLOY",
    weaponTag: "Thunder Crown",
    style: "bolt",
    patterns: ["ring8", "spiral4", "nova6", "spread5"],
    radius: 48,
    hpBase: 2550,
    hpPerStage: 132,
    baseDamage: 17,
    stageDmgGrowth: 0.04,
    speed: 64,
    shootCd: 0.48,
    enrageShootMul: 0.68,
    range: 840,
    bulletSpeed: 270,
    bulletDmgMul: 1.05,
    freeze: 0,
    poison: 0,
    blaze: 1,
    bolt: 2,
    enrageHp: 0.4,
    rage2Hp: 0.18,
    cycleNormal: 10,
    cycleEnrage: 7,
    cycleRage2: 5.5,
    huntSpeedMul: 1.2,
    enrageHuntMul: 1.65,
    rage2HuntMul: 1.3,
    chargeSpeedMul: 1.85,
    leadBase: 0.2,
    leadEnrage: 0.14,
    slamCd: 1.9,
    slamCdEnrage: 1.2,
    slamRange: 100,
    slamHitRange: 132,
    slamDmgMul: 1.35,
    shockwaveCount: 12,
    shockwaveSpeed: 250,
    shockwaveDmgMul: 0.7,
    escortMin: 3,
    escortEnrageMin: 4,
    summonCd: 3.8,
    summonCount: 2,
    summonCountEnrage: 3,
    escortKinds: ["drone", "sniper", "elite"],
    escortBase: 3,
    escortPer8Stages: 1,
    coinBonus: 80,
    xpBonus: 78,
    heartHealPct: 0.32,
  },
  magma_duke: {
    id: "magma_duke",
    name: "MAGMA DUKE",
    title: "Ashen Crown",
    tint: "#fb923c",
    introLine: "MAGMA DUKE rises from the caldera",
    enrageLine: "⚠ MAGMA CORE OVERLOAD",
    summonLine: "PYRO THRALLS ERUPT",
    weaponTag: "Magma Scepter",
    style: "flame",
    patterns: ["nova6", "spread5", "ring8", "spiral4"],
    radius: 50,
    hpBase: 2700,
    hpPerStage: 140,
    baseDamage: 18,
    stageDmgGrowth: 0.042,
    speed: 52,
    shootCd: 0.5,
    enrageShootMul: 0.7,
    range: 780,
    bulletSpeed: 230,
    bulletDmgMul: 1.1,
    freeze: 0,
    poison: 0,
    blaze: 3,
    bolt: 0,
    enrageHp: 0.38,
    rage2Hp: 0.16,
    cycleNormal: 10,
    cycleEnrage: 7,
    cycleRage2: 5.2,
    huntSpeedMul: 1.08,
    enrageHuntMul: 1.45,
    rage2HuntMul: 1.22,
    chargeSpeedMul: 1.7,
    leadBase: 0.15,
    leadEnrage: 0.11,
    slamCd: 2.0,
    slamCdEnrage: 1.25,
    slamRange: 105,
    slamHitRange: 140,
    slamDmgMul: 1.45,
    shockwaveCount: 14,
    shockwaveSpeed: 220,
    shockwaveDmgMul: 0.75,
    escortMin: 3,
    escortEnrageMin: 4,
    summonCd: 4.0,
    summonCount: 2,
    summonCountEnrage: 3,
    escortKinds: ["pyro", "brute", "elite"],
    escortBase: 3,
    escortPer8Stages: 1,
    coinBonus: 88,
    xpBonus: 82,
    heartHealPct: 0.3,
  },
};

export function bossForStage(stage: number): BossIdentity {
  const chapter = Math.max(1, Math.ceil(stage / 5));
  const order: BossId[] = [
    "overlord",
    "frost_titan",
    "sand_colossus",
    "void_wraith",
    "storm_king",
    "magma_duke",
  ];
  const id = order[(chapter - 1) % order.length]!;
  return BOSS_DEFS[id];
}

export function getBossDef(id?: string | null): BossIdentity {
  if (id && id in BOSS_DEFS) return BOSS_DEFS[id as BossId];
  return BOSS_DEFS.overlord;
}

/** HP formula used at spawn */
export function calcBossHp(b: BossIdentity, stage: number, diffMul: number, scHpMul = 1): number {
  const raw = b.hpBase + stage * b.hpPerStage;
  const softDiff = Math.pow(Math.max(0.75, diffMul), BOSS_GLOBAL.diffHpExponent);
  const chapter = Math.max(1, Math.ceil(stage / 5));
  const chapterMul =
    chapter <= 1
      ? BOSS_GLOBAL.firstBossHpMul
      : Math.pow(BOSS_GLOBAL.chapterHpMul, chapter - 1);
  return Math.round(raw * softDiff * scHpMul * BOSS_GLOBAL.hpScale * chapterMul);
}

/** Flat body damage at spawn */
export function calcBossDamage(b: BossIdentity, stage: number, diffMul: number, scDmgMul = 1): number {
  const stageMul = 1 + Math.max(0, stage - 5) * b.stageDmgGrowth;
  const chapter = Math.max(1, Math.ceil(stage / 5));
  const firstSoft = chapter <= 1 ? BOSS_GLOBAL.firstBossDmgMul : 1;
  return Math.round(
    b.baseDamage *
      stageMul *
      Math.max(0.85, diffMul) *
      scDmgMul *
      BOSS_GLOBAL.dmgScale *
      firstSoft,
  );
}

/** Soft-cap boss hit so revive/dash always matter */
export function clampBossHit(raw: number, playerMaxHp: number, frac = BOSS_GLOBAL.maxHitFracMaxHp): number {
  const cap = Math.max(BOSS_GLOBAL.minHit, Math.round(playerMaxHp * frac));
  return Math.max(BOSS_GLOBAL.minHit, Math.min(cap, Math.round(raw)));
}

/** Expected pure TTK seconds at given player eDPS (for QA / analytics) */
export function estimateBossPureTtk(
  b: BossIdentity,
  stage: number,
  playerEdps: number,
  diffMul = 1,
): number {
  const hp = calcBossHp(b, stage, diffMul);
  const effHp = hp / Math.max(0.2, BOSS_GLOBAL.incomingDmgMul);
  return playerEdps > 0 ? effHp / playerEdps : 999;
}

export function bossEscortFor(boss: BossIdentity, stage: number): EnemyKind[] {
  const n = Math.min(
    BOSS_GLOBAL.escortCap,
    boss.escortBase + Math.floor(stage / 8) * boss.escortPer8Stages,
  );
  const pool = [...boss.escortKinds];
  if (stage >= 12 && !pool.includes("sniper")) pool.push("sniper");
  return Array.from({ length: Math.max(1, n) }, (_, i) => pool[i % pool.length]!);
}

/** Summon kind preference when boss calls adds mid-fight */
export function bossSummonKind(boss: BossIdentity, stage: number): EnemyKind {
  if (boss.id === "frost_titan") return stage >= 12 ? "sniper" : "frost";
  if (boss.id === "sand_colossus") return stage >= 12 ? "brute" : "pyro";
  if (boss.id === "void_wraith") return stage >= 12 ? "elite" : "assassin";
  return stage >= 10 ? "sniper" : "drone";
}
