/**
 * Weapon catalog — cost ladder = power ladder.
 * Higher ₿ → higher tier, stronger unique shot identity.
 */
import type { BulletStyle, EnemyKind, WeaponId } from "./types";
import { ENEMY_DEFS, enemyShotAngles as enemyShotAnglesFromCatalog } from "./enemies";

export interface WeaponDef {
  id: WeaponId;
  name: string;
  blurb: string;
  cost: number;
  color: string;
  role: string;
  /** 1–5 combat power (matches cost band) */
  power: number;
  fireRateMul: number;
  dmgMul: number;
  style: BulletStyle;
  pattern: "single" | "twin" | "spread5" | "arc3" | "orbit2" | "burst3";
  unlockStageHint: number;
  /** short tags for shop */
  traits: string[];
}

/**
 * Sorted by cost ascending — each step is a meaningful power / fantasy upgrade.
 * DPS-ish index ≈ dmgMul * fireRateMul * pattern factor (for design, not code).
 */
export const WEAPON_DEFS: Record<WeaponId, WeaponDef> = {
  pulse_rail: {
    id: "pulse_rail",
    name: "Pulse Rail",
    blurb: "Starter auto-rail · balanced",
    cost: 0,
    color: "#5cf2ff",
    role: "Balanced",
    power: 1,
    fireRateMul: 1,
    dmgMul: 1,
    style: "pulse",
    pattern: "single",
    unlockStageHint: 0,
    traits: ["Reliable", "Trail bolts"],
  },
  twin_blaster: {
    id: "twin_blaster",
    name: "Twin Blaster",
    blurb: "Dual barrels · denser stream",
    cost: 280,
    color: "#7dff9a",
    role: "DPS",
    power: 2,
    fireRateMul: 1.04,
    dmgMul: 0.84,
    style: "twin",
    pattern: "twin",
    unlockStageHint: 2,
    traits: ["×2 muzzle", "+ROF"],
  },
  vulcan_smg: {
    id: "vulcan_smg",
    name: "Vulcan SMG",
    blurb: "Spray ROF · light chips",
    cost: 420,
    color: "#a3e635",
    role: "Spray",
    power: 2,
    fireRateMul: 1.5,
    dmgMul: 0.92,
    style: "vulcan",
    pattern: "single",
    unlockStageHint: 3,
    traits: ["Max ROF", "Jitter"],
  },
  cryo_lance: {
    id: "cryo_lance",
    name: "Cryo Lance",
    blurb: "Homing ice · pack control",
    cost: 520,
    color: "#7ecbff",
    role: "Control",
    power: 3,
    fireRateMul: 0.95,
    dmgMul: 1.15,
    style: "cryo",
    pattern: "single",
    unlockStageHint: 3,
    traits: ["Homing", "Freeze"],
  },
  shard_shotgun: {
    id: "shard_shotgun",
    name: "Shard Shotgun",
    blurb: "5-pellet cone · point blank",
    cost: 640,
    color: "#fb923c",
    role: "Close",
    power: 3,
    fireRateMul: 0.55,
    dmgMul: 0.9,
    style: "pellet",
    pattern: "spread5",
    unlockStageHint: 4,
    traits: ["5 pellets", "Knockback"],
  },
  rail_cannon: {
    id: "rail_cannon",
    name: "Rail Cannon",
    blurb: "Heavy slug · pierce & punch",
    cost: 760,
    color: "#ffd166",
    role: "Burst",
    power: 4,
    fireRateMul: 0.8,
    dmgMul: 1.45,
    style: "rail",
    pattern: "single",
    unlockStageHint: 4,
    traits: ["Pierce", "High dmg"],
  },
  acid_sprayer: {
    id: "acid_sprayer",
    name: "Acid Sprayer",
    blurb: "Poison cone · DoT stacks",
    cost: 820,
    color: "#86efac",
    role: "DoT",
    power: 4,
    fireRateMul: 0.95,
    dmgMul: 0.62,
    style: "acid",
    pattern: "arc3",
    unlockStageHint: 5,
    traits: ["Poison", "Cone"],
  },
  nova_scatter: {
    id: "nova_scatter",
    name: "Nova Scatter",
    blurb: "Arc stars · burn packs",
    cost: 900,
    color: "#ff6bb5",
    role: "AoE",
    power: 4,
    fireRateMul: 0.88,
    dmgMul: 0.95,
    style: "nova",
    pattern: "arc3",
    unlockStageHint: 5,
    traits: ["Burn", "Arc3"],
  },
  plasma_orb: {
    id: "plasma_orb",
    name: "Plasma Orb",
    blurb: "Fat homing orb · soft CC",
    cost: 980,
    color: "#c084fc",
    role: "Smart",
    power: 5,
    fireRateMul: 0.72,
    dmgMul: 1.42,
    style: "plasma",
    pattern: "single",
    unlockStageHint: 6,
    traits: ["Homing+", "Big hit"],
  },
  flame_jet: {
    id: "flame_jet",
    name: "Flame Jet",
    blurb: "Short blaze cone · melt armor",
    cost: 1050,
    color: "#f97316",
    role: "Burn",
    power: 5,
    fireRateMul: 1.12,
    dmgMul: 0.78,
    style: "flame",
    pattern: "arc3",
    unlockStageHint: 6,
    traits: ["Blaze", "Tank melt"],
  },
  thunder_rod: {
    id: "thunder_rod",
    name: "Thunder Rod",
    blurb: "Triple bolt · chain tag",
    cost: 1150,
    color: "#fde047",
    role: "Element",
    power: 5,
    fireRateMul: 0.88,
    dmgMul: 1.18,
    style: "thunder",
    pattern: "burst3",
    unlockStageHint: 7,
    traits: ["Bolt", "Burst3"],
  },
  vortex_blade: {
    id: "vortex_blade",
    name: "Vortex Blade",
    blurb: "Returning blades · elite killer",
    cost: 1300,
    color: "#f472b6",
    role: "Apex",
    power: 5,
    fireRateMul: 0.85,
    dmgMul: 1.38,
    style: "boomerang",
    pattern: "orbit2",
    unlockStageHint: 8,
    traits: ["Ricochet", "Return"],
  },
  // P1 tier-2 desire set
  prism_beam: {
    id: "prism_beam",
    name: "Prism Beam",
    blurb: "Piercing rainbow lance · glass-cannon",
    cost: 1600,
    color: "#c4b5fd",
    role: "Snipe",
    power: 5,
    fireRateMul: 0.72,
    dmgMul: 1.72,
    style: "prism",
    pattern: "single",
    unlockStageHint: 9,
    traits: ["Pierce+", "Prism trail"],
  },
  hex_drone: {
    id: "hex_drone",
    name: "Hex Drone",
    blurb: "Orbiting drones · control field",
    cost: 1750,
    color: "#67e8f9",
    role: "Control",
    power: 5,
    fireRateMul: 1.15,
    dmgMul: 0.92,
    style: "hex",
    pattern: "orbit2",
    unlockStageHint: 10,
    traits: ["Orbit", "Slow field"],
  },
  solar_bow: {
    id: "solar_bow",
    name: "Solar Bow",
    blurb: "Charged sun arrows · burn DoT",
    cost: 1900,
    color: "#fdba74",
    role: "Burst",
    power: 5,
    fireRateMul: 0.78,
    dmgMul: 1.55,
    style: "solar",
    pattern: "arc3",
    unlockStageHint: 11,
    traits: ["Burn", "Arc3"],
  },
};

export const ALL_WEAPON_IDS = (Object.keys(WEAPON_DEFS) as WeaponId[]).sort(
  (a, b) => WEAPON_DEFS[a].cost - WEAPON_DEFS[b].cost,
);

/** Enemy combat identity — re-export from enemies catalog for engine compat */
export interface EnemyLoadout {
  label: string;
  style: BulletStyle;
  shootCd: number;
  range: number;
  pattern: import("./enemies").ShotPattern;
  freeze?: number;
  poison?: number;
  blaze?: number;
  bolt?: number;
  weapon?: string;
}

export const ENEMY_LOADOUT: Record<EnemyKind, EnemyLoadout> = Object.fromEntries(
  (Object.keys(ENEMY_DEFS) as EnemyKind[]).map((k) => {
    const d = ENEMY_DEFS[k];
    return [
      k,
      {
        label: d.label,
        style: d.style,
        shootCd: d.shootCd,
        range: d.range,
        pattern: d.pattern,
        freeze: d.freeze,
        poison: d.poison,
        blaze: d.blaze,
        bolt: d.bolt,
        weapon: d.weapon,
      },
    ];
  }),
) as Record<EnemyKind, EnemyLoadout>;

export function weaponShotAngles(pattern: WeaponDef["pattern"]): { ang: number; dmgMul: number }[] {
  switch (pattern) {
    case "twin":
      return [
        { ang: -0.1, dmgMul: 0.88 },
        { ang: 0.1, dmgMul: 0.88 },
      ];
    case "spread5":
      return [-0.32, -0.16, 0, 0.16, 0.32].map((ang) => ({ ang, dmgMul: 0.82 }));
    case "arc3":
      return [
        { ang: -0.22, dmgMul: 0.78 },
        { ang: 0, dmgMul: 0.92 },
        { ang: 0.22, dmgMul: 0.78 },
      ];
    case "orbit2":
      return [
        { ang: -0.55, dmgMul: 0.95 },
        { ang: 0.55, dmgMul: 0.95 },
      ];
    case "burst3":
      return [
        { ang: -0.08, dmgMul: 0.82 },
        { ang: 0, dmgMul: 0.92 },
        { ang: 0.08, dmgMul: 0.82 },
      ];
    case "single":
    default:
      return [{ ang: 0, dmgMul: 1 }];
  }
}

export function enemyShotAngles(
  pattern: EnemyLoadout["pattern"],
  baseAng: number,
  time: number,
): number[] {
  // Delegate to enemies catalog (single source of truth)
  return enemyShotAnglesFromCatalog(pattern, baseAng, time);
}
