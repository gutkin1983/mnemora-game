/**
 * Scenario + difficulty system — retention / session stickiness.
 *
 * Research pillars (Archero 2, Survivor.io, Soul Knight liveops):
 * 1. Novelty every stage — player can't autopilot the same composition
 * 2. Readable micro-stories ("SNIPER NEST", "GLASS WAR") — fantasy + tactics
 * 3. Layout variety changes cover skill expression
 * 4. Rubber-band difficulty — protect early fails, punish smurf steamrolls gently
 * 5. Seeded daily pool — "today's run feels different" without multiplayer
 *
 * Stage cadence is NOT fixed treasure@3 / boss@5 only:
 *   - Boss still anchors every 5 (session climax)
 *   - Treasure still appears on 3,6,9… OR injected as scenario vault
 *   - In-between stages pick weighted scenarios from unlocked pool
 */

import type { EnemyKind } from "./types";
import { ENEMY_DEFS } from "./enemies";
import { scenarioLadderId } from "./systems/campaignProgression";

export type ScenarioId =
  | "standard"
  | "swarm"
  | "elite_hunt"
  | "sniper_nest"
  | "fortress"
  | "open_field"
  | "ambush"
  | "glass_war"
  | "night_ops"
  | "assassin_guild"
  | "elemental_storm"
  | "convoy"
  | "horde_gate"
  | "treasure_vault"
  | "overlord"
  | "mirror_duel"
  | "supply_drop"
  | "merchant_bazaar"
  | "healing_shrine"
  | "elite_gauntlet"
  | "ashen_caldera"
  | "fog_of_war"
  | "bullet_waltz"
  | "iron_curtain"
  | "crystal_rush"
  | "last_stand_drill"
  | "escort_beacon"
  | "bomb_defuse"
  | "storm_eye"
  | "twin_rulers";

export type LayoutId =
  | "pillars"
  | "lanes"
  | "courtyard"
  | "scatter"
  | "cross"
  | "funnel"
  | "bunker"
  | "arena"
  | "maze"
  | "islands"
  | "alley"
  | "vault"
  | "empty"
  | "bridge"
  | "ring"
  | "split_town";

export interface ScenarioDef {
  id: ScenarioId;
  title: string;
  blurb: string;
  /** Color for HUD chip */
  color: string;
  layout: LayoutId;
  /** Prefer these enemy kinds (weighted into spawn) */
  forceKinds?: EnemyKind[];
  /** Extra weight on roles */
  kindBias?: Partial<Record<EnemyKind, number>>;
  enemyCountMul: number;
  enemyHpMul: number;
  enemyDmgMul: number;
  enemySpeedMul: number;
  /** Player temporary modifiers this stage only */
  playerDmgMul?: number;
  playerTakenMul?: number;
  magnetMul?: number;
  coinMul?: number;
  /** Min stage before this can appear */
  introStage: number;
  weight: number;
  isBoss?: boolean;
  isTreasure?: boolean;
}

export const SCENARIOS: Record<ScenarioId, ScenarioDef> = {
  standard: {
    id: "standard",
    title: "STREET SWEEP",
    blurb: "Clear the block. Mixed hostiles.",
    color: "#5cf2ff",
    layout: "pillars",
    enemyCountMul: 1,
    enemyHpMul: 1,
    enemyDmgMul: 1,
    enemySpeedMul: 1,
    introStage: 1,
    weight: 1.1,
  },
  swarm: {
    id: "swarm",
    title: "SWARM SIGNAL",
    blurb: "Many weak units. Keep moving.",
    color: "#86efac",
    layout: "empty",
    forceKinds: ["runner", "swarmling", "drone"],
    enemyCountMul: 1.55,
    enemyHpMul: 0.72,
    enemyDmgMul: 0.9,
    enemySpeedMul: 1.12,
    coinMul: 1.15,
    introStage: 2,
    weight: 0.95,
  },
  elite_hunt: {
    id: "elite_hunt",
    title: "ELITE HUNT",
    blurb: "Few elites. High value kills.",
    color: "#c084fc",
    layout: "arena",
    forceKinds: ["elite", "brute", "tank"],
    enemyCountMul: 0.55,
    enemyHpMul: 1.45,
    enemyDmgMul: 1.15,
    enemySpeedMul: 0.95,
    coinMul: 1.35,
    introStage: 4,
    weight: 0.7,
  },
  sniper_nest: {
    id: "sniper_nest",
    title: "SNIPER NEST",
    blurb: "Long-range fire. Use cover.",
    color: "#fde047",
    layout: "lanes",
    forceKinds: ["sniper", "shooter", "turret"],
    enemyCountMul: 0.9,
    enemyHpMul: 0.95,
    enemyDmgMul: 1.2,
    enemySpeedMul: 0.9,
    introStage: 3,
    weight: 0.85,
  },
  fortress: {
    id: "fortress",
    title: "FORTRESS",
    blurb: "Turrets + walls. Flank hard.",
    color: "#94a3b8",
    layout: "bunker",
    forceKinds: ["turret", "tank", "shooter"],
    enemyCountMul: 1.05,
    enemyHpMul: 1.1,
    enemyDmgMul: 1.05,
    enemySpeedMul: 0.85,
    introStage: 3,
    weight: 0.8,
  },
  open_field: {
    id: "open_field",
    title: "OPEN FIELD",
    blurb: "No cover. Pure kiting.",
    color: "#7ecbff",
    layout: "empty",
    forceKinds: ["shooter", "drone", "runner"],
    enemyCountMul: 1.1,
    enemyHpMul: 0.95,
    enemyDmgMul: 1.05,
    enemySpeedMul: 1.08,
    introStage: 2,
    weight: 0.75,
  },
  ambush: {
    id: "ambush",
    title: "AMBUSH",
    blurb: "They spawn close. Burst them.",
    color: "#fb7185",
    layout: "scatter",
    forceKinds: ["assassin", "runner", "drone"],
    enemyCountMul: 1.15,
    enemyHpMul: 0.9,
    enemyDmgMul: 1.1,
    enemySpeedMul: 1.2,
    introStage: 3,
    weight: 0.85,
  },
  glass_war: {
    id: "glass_war",
    title: "GLASS WAR",
    blurb: "Everyone hits harder. Don't get hit.",
    color: "#ff4d6d",
    layout: "cross",
    enemyCountMul: 0.95,
    enemyHpMul: 0.85,
    enemyDmgMul: 1.35,
    enemySpeedMul: 1,
    playerDmgMul: 1.25,
    playerTakenMul: 1.25,
    introStage: 5,
    weight: 0.55,
  },
  night_ops: {
    id: "night_ops",
    title: "NIGHT OPS",
    blurb: "Dense fire. Magnet boosted.",
    color: "#7c5cff",
    layout: "maze",
    forceKinds: ["drone", "shaman", "shooter"],
    enemyCountMul: 1.2,
    enemyHpMul: 1.05,
    enemyDmgMul: 1.05,
    enemySpeedMul: 1.05,
    magnetMul: 1.4,
    introStage: 4,
    weight: 0.7,
  },
  assassin_guild: {
    id: "assassin_guild",
    title: "ASSASSIN GUILD",
    blurb: "Dash blades from the dark.",
    color: "#a78bfa",
    layout: "alley",
    forceKinds: ["assassin", "assassin", "runner"],
    enemyCountMul: 1.1,
    enemyHpMul: 0.88,
    enemyDmgMul: 1.18,
    enemySpeedMul: 1.25,
    introStage: 4,
    weight: 0.65,
  },
  elemental_storm: {
    id: "elemental_storm",
    title: "ELEMENTAL STORM",
    blurb: "Frost + fire casters. Status hell.",
    color: "#38bdf8",
    layout: "islands",
    forceKinds: ["frost", "pyro", "shaman", "elite"],
    enemyCountMul: 0.95,
    enemyHpMul: 1.1,
    enemyDmgMul: 1.08,
    enemySpeedMul: 0.95,
    introStage: 5,
    weight: 0.7,
  },
  convoy: {
    id: "convoy",
    title: "ARMORED CONVOY",
    blurb: "Brutes + escorts. Break the core.",
    color: "#fb923c",
    layout: "funnel",
    forceKinds: ["brute", "tank", "shooter", "drone"],
    enemyCountMul: 1,
    enemyHpMul: 1.25,
    enemyDmgMul: 1.1,
    enemySpeedMul: 0.88,
    coinMul: 1.2,
    introStage: 6,
    weight: 0.6,
  },
  horde_gate: {
    id: "horde_gate",
    title: "HORDE GATE",
    blurb: "Max density. AoE shines.",
    color: "#a3e635",
    layout: "courtyard",
    forceKinds: ["runner", "swarmling", "drone", "shooter"],
    enemyCountMul: 1.7,
    enemyHpMul: 0.68,
    enemyDmgMul: 0.88,
    enemySpeedMul: 1.08,
    introStage: 6,
    weight: 0.55,
  },
  mirror_duel: {
    id: "mirror_duel",
    title: "MIRROR DUEL",
    blurb: "One elite pack. Skill check.",
    color: "#f472b6",
    layout: "arena",
    forceKinds: ["elite", "sniper"],
    enemyCountMul: 0.45,
    enemyHpMul: 1.7,
    enemyDmgMul: 1.2,
    enemySpeedMul: 1.05,
    introStage: 7,
    weight: 0.4,
  },
  supply_drop: {
    id: "supply_drop",
    title: "SUPPLY DROP",
    blurb: "Light foes · rich loot.",
    color: "#ffd166",
    layout: "scatter",
    forceKinds: ["drone", "runner", "shooter"],
    enemyCountMul: 0.85,
    enemyHpMul: 0.8,
    enemyDmgMul: 0.9,
    enemySpeedMul: 1,
    coinMul: 1.55,
    magnetMul: 1.2,
    introStage: 3,
    weight: 0.5,
  },

  merchant_bazaar: {
    id: "merchant_bazaar",
    title: "MERCHANT BAZAAR",
    blurb: "Light foes · coin caravan · shop energy.",
    color: "#ffd166",
    layout: "scatter",
    forceKinds: ["runner", "drone", "shooter"],
    enemyCountMul: 0.75,
    enemyHpMul: 0.85,
    enemyDmgMul: 0.88,
    enemySpeedMul: 1,
    coinMul: 1.75,
    magnetMul: 1.25,
    introStage: 4,
    weight: 0.55,
  },
  healing_shrine: {
    id: "healing_shrine",
    title: "HEALING SHRINE",
    blurb: "Sacred ground · fewer elites · recover.",
    color: "#3dff9a",
    layout: "courtyard",
    forceKinds: ["runner", "shooter"],
    enemyCountMul: 0.8,
    enemyHpMul: 0.9,
    enemyDmgMul: 0.85,
    enemySpeedMul: 0.95,
    playerTakenMul: 0.85,
    introStage: 3,
    weight: 0.5,
  },
  elite_gauntlet: {
    id: "elite_gauntlet",
    title: "ELITE GAUNTLET",
    blurb: "Modifiers active · high risk reward.",
    color: "#e85d8c",
    layout: "arena",
    forceKinds: ["elite", "tank", "assassin", "brute"],
    kindBias: { elite: 2.2, tank: 1.6, brute: 1.4 },
    enemyCountMul: 0.7,
    enemyHpMul: 1.15,
    enemyDmgMul: 1.1,
    enemySpeedMul: 1.05,
    coinMul: 1.4,
    introStage: 6,
    weight: 0.48,
  },
  ashen_caldera: {
    id: "ashen_caldera",
    title: "ASHEN CALDERA",
    blurb: "Magma path · pyro pressure · Magma Duke later.",
    color: "#fb923c",
    layout: "funnel",
    forceKinds: ["pyro", "brute", "grenadier", "elite"],
    kindBias: { pyro: 2, brute: 1.4 },
    enemyCountMul: 1.05,
    enemyHpMul: 1.08,
    enemyDmgMul: 1.1,
    enemySpeedMul: 1,
    introStage: 12,
    weight: 0.42,
  },

  fog_of_war: {
    id: "fog_of_war",
    title: "FOG OF WAR",
    blurb: "Low vision fight · assassins favor the mist.",
    color: "#94a3b8",
    layout: "scatter",
    forceKinds: ["assassin", "sniper", "drone", "runner"],
    kindBias: { assassin: 2.2, sniper: 1.6 },
    enemyCountMul: 1.1,
    enemyHpMul: 0.95,
    enemyDmgMul: 1.12,
    enemySpeedMul: 1.08,
    playerDmgMul: 0.95,
    magnetMul: 0.85,
    coinMul: 1.2,
    introStage: 4,
    weight: 0.72,
  },
  bullet_waltz: {
    id: "bullet_waltz",
    title: "BULLET WALTZ",
    blurb: "Dense fire lanes · dash is mandatory.",
    color: "#f472b6",
    layout: "lanes",
    forceKinds: ["shooter", "turret", "sniper", "grenadier"],
    kindBias: { shooter: 2, turret: 1.8, sniper: 1.5 },
    enemyCountMul: 1.05,
    enemyHpMul: 0.9,
    enemyDmgMul: 1.18,
    enemySpeedMul: 0.95,
    playerTakenMul: 1.1,
    coinMul: 1.25,
    introStage: 5,
    weight: 0.7,
  },
  iron_curtain: {
    id: "iron_curtain",
    title: "IRON CURTAIN",
    blurb: "Tanks wall the mid · break the line.",
    color: "#a8a29e",
    layout: "bunker",
    forceKinds: ["tank", "brute", "turret", "elite"],
    kindBias: { tank: 2.4, brute: 1.6, turret: 1.3 },
    enemyCountMul: 0.85,
    enemyHpMul: 1.35,
    enemyDmgMul: 1.05,
    enemySpeedMul: 0.88,
    playerDmgMul: 1.08,
    coinMul: 1.3,
    introStage: 6,
    weight: 0.65,
  },
  crystal_rush: {
    id: "crystal_rush",
    title: "CRYSTAL RUSH",
    blurb: "Glass enemies · glass you. High risk loot.",
    color: "#22d3ee",
    layout: "islands",
    forceKinds: ["frost", "swarmling", "drone", "elite"],
    kindBias: { frost: 2, swarmling: 1.5 },
    enemyCountMul: 1.2,
    enemyHpMul: 0.7,
    enemyDmgMul: 1.25,
    enemySpeedMul: 1.15,
    playerTakenMul: 1.2,
    playerDmgMul: 1.15,
    coinMul: 1.55,
    introStage: 5,
    weight: 0.68,
  },
  last_stand_drill: {
    id: "last_stand_drill",
    title: "LAST STAND DRILL",
    blurb: "You enter hurt · clutch or die. Training the death USP.",
    color: "#fb7185",
    layout: "arena",
    forceKinds: ["elite", "assassin", "shooter"],
    kindBias: { elite: 1.8, assassin: 1.5 },
    enemyCountMul: 0.9,
    enemyHpMul: 1.05,
    enemyDmgMul: 1.08,
    enemySpeedMul: 1.05,
    playerTakenMul: 1.05,
    /** Engine applies ~55% HP start via scenario flag in beginStage if set */
    coinMul: 1.35,
    introStage: 7,
    weight: 0.55,
  },
  escort_beacon: {
    id: "escort_beacon",
    title: "ESCORT BEACON",
    blurb: "Defend the beacon · keep center clear",
    color: "#38bdf8",
    layout: "ring",
    forceKinds: ["shooter", "runner", "drone"],
    kindBias: { runner: 1.4, shooter: 1.2 },
    enemyCountMul: 1.15,
    enemyHpMul: 0.95,
    enemyDmgMul: 1.05,
    enemySpeedMul: 1.05,
    introStage: 8,
    weight: 0.9,
  },
  bomb_defuse: {
    id: "bomb_defuse",
    title: "BOMB CLOCK",
    blurb: "Kill sappers before the timer bites",
    color: "#f97316",
    layout: "split_town",
    forceKinds: ["grenadier", "runner", "assassin"],
    kindBias: { grenadier: 2.2, assassin: 1.3 },
    enemyCountMul: 1.05,
    enemyHpMul: 1,
    enemyDmgMul: 1.08,
    enemySpeedMul: 1.1,
    introStage: 11,
    weight: 0.85,
  },
  storm_eye: {
    id: "storm_eye",
    title: "STORM EYE",
    blurb: "Center is safe · edges burn",
    color: "#a78bfa",
    layout: "ring",
    forceKinds: ["pyro", "shooter", "drone"],
    kindBias: { pyro: 1.8, drone: 1.3 },
    enemyCountMul: 1.1,
    enemyHpMul: 1.05,
    enemyDmgMul: 1.1,
    enemySpeedMul: 1,
    playerTakenMul: 1.05,
    introStage: 14,
    weight: 0.8,
  },
  twin_rulers: {
    id: "twin_rulers",
    title: "TWIN RULERS",
    blurb: "Two elites · split fire or die",
    color: "#e879f9",
    layout: "bridge",
    forceKinds: ["elite", "tank", "brute"],
    kindBias: { elite: 2.5, tank: 1.5 },
    enemyCountMul: 0.75,
    enemyHpMul: 1.25,
    enemyDmgMul: 1.15,
    enemySpeedMul: 0.95,
    introStage: 18,
    weight: 0.75,
  },
  treasure_vault: {
    id: "treasure_vault",
    title: "TREASURE VAULT",
    blurb: "Walk to the chest. Claim supply.",
    color: "#ffd166",
    layout: "vault",
    enemyCountMul: 0,
    enemyHpMul: 1,
    enemyDmgMul: 1,
    enemySpeedMul: 1,
    introStage: 1,
    weight: 0,
    isTreasure: true,
  },
  overlord: {
    id: "overlord",
    title: "OVERLORD",
    blurb: "Corp executioner. Multi-phase.",
    color: "#ff2d95",
    layout: "arena",
    forceKinds: ["boss"],
    enemyCountMul: 1,
    enemyHpMul: 1,
    enemyDmgMul: 1,
    enemySpeedMul: 1,
    introStage: 5,
    weight: 0,
    isBoss: true,
  },
};

export interface DifficultyState {
  /** 0.85 soft → 1.25 hard */
  mul: number;
  /** Recent performance score */
  form: number;
  stagesClearedFast: number;
  stagesClearedSlow: number;
  damageTakenStage: number;
}

export function createDifficulty(): DifficultyState {
  return { mul: 1.06, form: 0, stagesClearedFast: 0, stagesClearedSlow: 0, damageTakenStage: 0 };
}

/** Call after each clear — rubber band (not rubber too hard: skill still wins) */
export function updateDifficultyOnClear(
  d: DifficultyState,
  opts: { clearSec: number; hpRatio: number; stage: number },
): DifficultyState {
  let form = d.form;
  let fast = d.stagesClearedFast;
  let slow = d.stagesClearedSlow;
  // Expected clear ~ 22–50s — faster clears raise pressure harder
  const expected = 22 + opts.stage * 1.35;
  if (opts.clearSec < expected * 0.5 && opts.hpRatio > 0.55) {
    form += 1.65; // steamroll
    fast++;
  } else if (opts.clearSec < expected * 0.7 && opts.hpRatio > 0.75) {
    form += 0.9;
    fast++;
  } else if (opts.clearSec > expected * 1.45 || opts.hpRatio < 0.22) {
    form -= 1.25;
    slow++;
  } else {
    form *= 0.9;
  }
  form = Math.max(-5, Math.min(10, form));
  // Default slightly above 1.0 so mid-run is tense even without steamroll
  const mul = Math.max(0.94, Math.min(1.55, 1.08 + form * 0.045));
  return { mul, form, stagesClearedFast: fast, stagesClearedSlow: slow, damageTakenStage: 0 };
}

export function updateDifficultyOnDeath(d: DifficultyState): DifficultyState {
  return {
    ...d,
    form: Math.max(-5, d.form - 1.5),
    mul: Math.max(0.94, d.mul * 0.96),
  };
}

/** Mulberry32 PRNG */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function daySeed(now = new Date()): number {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  return y * 10000 + m * 100 + d;
}

/**
 * Pick scenario for a stage.
 * Boss every 5, treasure every 3 (unless boss day), else weighted novelty pool.
 * Avoid immediate repeats via recentIds.
 */
/**
 * T2: Early novelty — first ~10 combat stages push distinct ROOM RULEs.
 * Boss/treasure cadence unchanged.
 */
const EARLY_FORCE_ROTATION: ScenarioId[] = [
  "swarm",
  "sniper_nest",
  "ambush",
  "fog_of_war",
  "bullet_waltz",
  "glass_war",
  "crystal_rush",
  "iron_curtain",
  "elite_hunt",
  "fortress",
];

export function pickScenario(
  stage: number,
  runSeed: number,
  recentIds: ScenarioId[],
  weeklyBias?: ScenarioId | null,
): ScenarioDef {
  if (stage > 0 && stage % 5 === 0) return SCENARIOS.overlord;
  if (stage > 0 && stage % 3 === 0 && stage % 5 !== 0) return SCENARIOS.treasure_vault;
  // P0 campaign ladder — fixed novelty on key stages
  {
    const lid = scenarioLadderId(stage);
    if (lid && SCENARIOS[lid] && !SCENARIOS[lid].isBoss && !SCENARIOS[lid].isTreasure) {
      return SCENARIOS[lid];
    }
  }

  // Force a curated distinct rule on early non-special stages
  if (stage >= 1 && stage <= 12) {
    const combatIndex = [1, 2, 4, 5, 7, 8, 10, 11].indexOf(stage);
    if (combatIndex >= 0) {
      const forced = EARLY_FORCE_ROTATION[combatIndex % EARLY_FORCE_ROTATION.length]!;
      const def = SCENARIOS[forced];
      // Early force ignores introStage so stage-1 already feels non-generic
      if (def) {
        if (recentIds[recentIds.length - 1] !== forced) return def;
        const alt = EARLY_FORCE_ROTATION[(combatIndex + 3) % EARLY_FORCE_ROTATION.length]!;
        if (SCENARIOS[alt]) return SCENARIOS[alt];
        return def;
      }
    }
  }

  const rng = mulberry32(runSeed + stage * 9973 + daySeed() * 13);
  const pool: ScenarioDef[] = [];
  for (const s of Object.values(SCENARIOS)) {
    if (s.isBoss || s.isTreasure) continue;
    if (stage < s.introStage) continue;
    let w = s.weight;
    if (recentIds.includes(s.id)) w *= 0.12;
    if (recentIds[recentIds.length - 1] === s.id) w *= 0.04;
    // Stronger anti-standard early
    if (stage <= 10 && s.id === "standard") w *= 0.35;
    if (weeklyBias && s.id === weeklyBias) w *= 1.8;
    if (stage >= 8 && s.introStage >= 5) w *= 1.25;
    // Prefer not-yet-seen this run
    if (!recentIds.includes(s.id)) w *= 1.35;
    if (w > 0) pool.push({ ...s, weight: w });
  }
  if (!pool.length) return SCENARIOS.standard;

  const total = pool.reduce((a, s) => a + s.weight, 0);
  let r = rng() * total;
  for (const s of pool) {
    r -= s.weight;
    if (r <= 0) return SCENARIOS[s.id];
  }
  return pool[pool.length - 1]!;
}

/** Weekly bias maps week index → scenario spice */
export function weeklyScenarioBias(now = new Date()): ScenarioId {
  const week = Math.floor(daySeed(now) / 7) % 7;
  const table: ScenarioId[] = [
    "swarm",
    "bullet_waltz",
    "elemental_storm",
    "iron_curtain",
    "fog_of_war",
    "crystal_rush",
    "last_stand_drill",
  ];
  return table[week]!;
}

export function layoutWalls(
  layout: LayoutId,
  w: number,
  h: number,
  t: number,
  rng: () => number,
): { x: number; y: number; w: number; h: number }[] {
  const walls: { x: number; y: number; w: number; h: number }[] = [
    { x: 0, y: 0, w, h: t },
    { x: 0, y: h - t, w, h: t },
    { x: 0, y: 0, w: t, h },
    { x: w - t, y: 0, w: t, h },
  ];
  const j = (n: number) => (rng() - 0.5) * n;

  switch (layout) {
    case "empty":
      break;
    case "vault":
      walls.push(
        { x: 120, y: 400, w: 60, h: 60 },
        { x: 540, y: 400, w: 60, h: 60 },
        { x: 330, y: 620, w: 60, h: 60 },
      );
      break;
    case "pillars":
      walls.push(
        { x: 160 + j(20), y: 300 + j(20), w: 80, h: 80 },
        { x: 480 + j(20), y: 300 + j(20), w: 80, h: 80 },
        { x: 320 + j(20), y: 520 + j(20), w: 80, h: 80 },
        { x: 160 + j(20), y: 740 + j(20), w: 80, h: 80 },
        { x: 480 + j(20), y: 740 + j(20), w: 80, h: 80 },
      );
      break;
    case "lanes":
      walls.push(
        { x: 100, y: 360 + j(30), w: 200, h: 40 },
        { x: 420, y: 360 + j(30), w: 200, h: 40 },
        { x: 100, y: 620 + j(30), w: 200, h: 40 },
        { x: 420, y: 620 + j(30), w: 200, h: 40 },
        { x: 300 + j(40), y: 480, w: 40, h: 120 },
      );
      break;
    case "courtyard":
      walls.push(
        { x: 200, y: 280, w: 40, h: 280 },
        { x: 480, y: 280, w: 40, h: 280 },
        { x: 200, y: 520, w: 320, h: 40 },
        { x: 280, y: 720, w: 160, h: 40 },
      );
      break;
    case "scatter":
      for (let i = 0; i < 6; i++) {
        walls.push({
          x: 100 + rng() * (w - 220),
          y: 220 + rng() * (h * 0.55),
          w: 50 + rng() * 50,
          h: 40 + rng() * 40,
        });
      }
      break;
    case "cross":
      walls.push(
        { x: 300, y: 300, w: 120, h: 40 },
        { x: 340, y: 260, w: 40, h: 200 },
        { x: 180, y: 600, w: 120, h: 40 },
        { x: 420, y: 600, w: 120, h: 40 },
        { x: 300, y: 760, w: 120, h: 40 },
      );
      break;
    case "funnel":
      walls.push(
        { x: 140, y: 340, w: 50, h: 220 },
        { x: 530, y: 340, w: 50, h: 220 },
        { x: 280, y: 480, w: 160, h: 50 },
        { x: 240, y: 700, w: 240, h: 40 },
      );
      break;
    case "bunker":
      walls.push(
        { x: 200, y: 320, w: 320, h: 36 },
        { x: 200, y: 320, w: 36, h: 160 },
        { x: 484, y: 320, w: 36, h: 160 },
        { x: 140, y: 640, w: 60, h: 160 },
        { x: 520, y: 640, w: 60, h: 160 },
        { x: 300, y: 520, w: 120, h: 50 },
      );
      break;
    case "arena":
      walls.push(
        { x: 120, y: 260, w: 70, h: 70 },
        { x: 530, y: 260, w: 70, h: 70 },
        { x: 120, y: 780, w: 70, h: 70 },
        { x: 530, y: 780, w: 70, h: 70 },
      );
      break;
    case "maze":
      walls.push(
        { x: 140, y: 280, w: 200, h: 36 },
        { x: 380, y: 400, w: 200, h: 36 },
        { x: 140, y: 520, w: 200, h: 36 },
        { x: 380, y: 640, w: 200, h: 36 },
        { x: 240, y: 320, w: 36, h: 120 },
        { x: 440, y: 440, w: 36, h: 120 },
      );
      break;
    case "islands":
      walls.push(
        { x: 160, y: 320, w: 100, h: 100 },
        { x: 460, y: 320, w: 100, h: 100 },
        { x: 310, y: 520, w: 100, h: 100 },
        { x: 160, y: 720, w: 100, h: 100 },
        { x: 460, y: 720, w: 100, h: 100 },
      );
      break;
    case "alley":
      walls.push(
        { x: 200, y: 240, w: 40, h: 520 },
        { x: 480, y: 240, w: 40, h: 520 },
        { x: 240, y: 400, w: 80, h: 40 },
        { x: 400, y: 560, w: 80, h: 40 },
      );
      break;
    case "bridge":
      // narrow corridor mid-map
      walls.push(
        { x: 80, y: 200, w: 160, h: 600 },
        { x: 480, y: 200, w: 160, h: 600 },
        { x: 240, y: 280, w: 40, h: 80 },
        { x: 440, y: 640, w: 40, h: 80 },
      );
      break;
    case "ring":
      // corners + open center (eye of storm)
      walls.push(
        { x: 100, y: 220, w: 90, h: 90 },
        { x: 530, y: 220, w: 90, h: 90 },
        { x: 100, y: 780, w: 90, h: 90 },
        { x: 530, y: 780, w: 90, h: 90 },
        { x: 280, y: 400, w: 50, h: 50 },
        { x: 390, y: 620, w: 50, h: 50 },
      );
      break;
    case "split_town":
      // two courtyards + door gap
      walls.push(
        { x: 300, y: 200, w: 40, h: 280 },
        { x: 300, y: 560, w: 40, h: 280 },
        { x: 120, y: 360, w: 100, h: 40 },
        { x: 500, y: 360, w: 100, h: 40 },
        { x: 120, y: 680, w: 100, h: 40 },
        { x: 500, y: 680, w: 100, h: 40 },
      );
      break;
    default:
      walls.push(
        { x: 200 + j(30), y: 400, w: 80, h: 80 },
        { x: 440 + j(30), y: 600, w: 80, h: 80 },
      );
  }
  return walls;
}

/** Build spawn kinds for a scenario + stage */
export function scenarioSpawnKinds(
  scenario: ScenarioDef,
  stage: number,
  count: number,
  rng: () => number,
): EnemyKind[] {
  if (scenario.isBoss || scenario.isTreasure || count <= 0) return [];
  const out: EnemyKind[] = [];
  const force = scenario.forceKinds?.filter((k) => stage >= (ENEMY_DEFS[k]?.introStage ?? 1)) ?? [];

  // Seed with forced identities (at least half of pack when available)
  const forceN = force.length ? Math.min(count, Math.max(1, Math.floor(count * 0.55))) : 0;
  for (let i = 0; i < forceN; i++) {
    out.push(force[Math.floor(rng() * force.length)]!);
  }
  // Fill rest from unlocked pool with bias
  const pool: { k: EnemyKind; w: number }[] = [];
  for (const def of Object.values(ENEMY_DEFS)) {
    if (def.kind === "boss") continue;
    if (stage < def.introStage) continue;
    let w = def.weight;
    if (scenario.kindBias?.[def.kind]) w *= scenario.kindBias[def.kind]!;
    if (force.includes(def.kind)) w *= 1.4;
    pool.push({ k: def.kind, w });
  }
  while (out.length < count && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = rng() * total;
    let pick: EnemyKind = "runner";
    for (const p of pool) {
      r -= p.w;
      if (r <= 0) {
        pick = p.k;
        break;
      }
    }
    out.push(pick);
  }
  return out;
}

export function scenarioMessage(s: ScenarioDef, stage: number): string {
  if (s.isBoss) return `⚠ ${s.title} · STAGE ${stage}`;
  if (s.isTreasure) return `✦ ${s.title}`;
  return `${s.title} · ${s.blurb}`;
}
