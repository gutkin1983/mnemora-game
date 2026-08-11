/**
 * Projectile physics — full weapon + enemy arsenal.
 */
import type { BulletStyle, EnemyKind, WeaponId } from "./types";

export interface ProjectilePhys {
  speedMul: number;
  speedAbs?: number;
  life: number;
  radius: number;
  drag: number;
  gravity: number;
  homing: number;
  homingRange: number;
  bounceRestitution: number;
  knockback: number;
  substepCap: number;
  trail: boolean;
  dmgMul: number;
}

export const MAX_STEP_DISTANCE = 14;
export const ABSOLUTE_SUBSTEP_CAP = 4;
export const WALL_BROADPHASE_PAD = 24;

export function adaptiveSubsteps(speed: number, dt: number, cap: number): number {
  if (dt <= 0 || speed <= 0) return 1;
  const travel = speed * dt;
  if (travel <= MAX_STEP_DISTANCE) return 1;
  const need = Math.ceil(travel / MAX_STEP_DISTANCE);
  return Math.min(ABSOLUTE_SUBSTEP_CAP, Math.max(1, Math.min(cap, need)));
}

const base = (
  o: Partial<ProjectilePhys> & Pick<ProjectilePhys, "speedMul" | "life" | "radius">,
): ProjectilePhys => ({
  drag: 0.02,
  gravity: 0,
  homing: 0,
  homingRange: 0,
  bounceRestitution: 0.5,
  knockback: 20,
  substepCap: 2,
  trail: false,
  dmgMul: 1,
  ...o,
});

/** P0: dmgMul always 1 — damage lives only in WEAPON_DEFS / applyWeaponToPlayer */
export const WEAPON_PHYS: Record<WeaponId, ProjectilePhys> = {
  pulse_rail: base({ speedMul: 1, life: 0.58, radius: 4.5, trail: true, knockback: 28 }),
  twin_blaster: base({ speedMul: 1.08, life: 0.48, radius: 3.8, drag: 0.06, dmgMul: 1, knockback: 18 }),
  cryo_lance: base({
    speedMul: 0.92,
    life: 0.7,
    radius: 5.5,
    homing: 0.55,
    homingRange: 160,
    trail: true,
    dmgMul: 1,
  }),
  rail_cannon: base({
    speedMul: 1.45,
    life: 0.85,
    radius: 7,
    drag: 0,
    knockback: 62,
    substepCap: 3,
    trail: true,
    dmgMul: 1,
  }),
  nova_scatter: base({
    speedMul: 0.95,
    life: 0.52,
    radius: 5,
    drag: 0.12,
    gravity: 40,
    dmgMul: 1,
    knockback: 32,
  }),
  vulcan_smg: base({
    speedMul: 1.18,
    life: 0.48,
    radius: 3.4,
    drag: 0.06,
    dmgMul: 1,
    knockback: 14,
    trail: false,
  }),
  shard_shotgun: base({
    speedMul: 1.12,
    life: 0.44,
    radius: 4,
    drag: 0.12,
    dmgMul: 1,
    knockback: 42,
  }),
  plasma_orb: base({
    speedMul: 0.78,
    life: 1.25,
    radius: 9,
    homing: 1.05,
    homingRange: 260,
    trail: true,
    dmgMul: 1,
    knockback: 48,
  }),
  thunder_rod: base({
    speedMul: 1.4,
    life: 0.5,
    radius: 4.2,
    drag: 0,
    trail: true,
    dmgMul: 1,
    knockback: 18,
    substepCap: 3,
  }),
  vortex_blade: base({
    speedMul: 0.95,
    life: 1.15,
    radius: 6,
    drag: 0.02,
    homing: 0.55,
    homingRange: 200,
    bounceRestitution: 0.95,
    trail: true,
    dmgMul: 1,
    knockback: 30,
  }),
  acid_sprayer: base({
    speedMul: 0.8,
    life: 0.5,
    radius: 5,
    drag: 0.22,
    gravity: 30,
    dmgMul: 1,
    knockback: 10,
  }),
  flame_jet: base({
    speedMul: 0.78,
    life: 0.36,
    radius: 6.5,
    drag: 0.22,
    dmgMul: 1,
    knockback: 12,
    trail: true,
  }),
  prism_beam: base({
    speedMul: 1.55,
    life: 0.9,
    radius: 5.5,
    drag: 0,
    trail: true,
    dmgMul: 1,
    knockback: 55,
    substepCap: 3,
  }),
  hex_drone: base({
    speedMul: 0.88,
    life: 1.1,
    radius: 5,
    homing: 0.85,
    homingRange: 180,
    trail: true,
    dmgMul: 1,
    knockback: 22,
  }),
  solar_bow: base({
    speedMul: 1.2,
    life: 0.65,
    radius: 5,
    drag: 0.04,
    trail: true,
    dmgMul: 1,
    knockback: 36,
  }),
};

export const STYLE_PHYS: Record<BulletStyle, ProjectilePhys> = {
  pulse: WEAPON_PHYS.pulse_rail,
  twin: WEAPON_PHYS.twin_blaster,
  cryo: WEAPON_PHYS.cryo_lance,
  rail: WEAPON_PHYS.rail_cannon,
  nova: WEAPON_PHYS.nova_scatter,
  vulcan: WEAPON_PHYS.vulcan_smg,
  pellet: WEAPON_PHYS.shard_shotgun,
  plasma: WEAPON_PHYS.plasma_orb,
  thunder: WEAPON_PHYS.thunder_rod,
  boomerang: WEAPON_PHYS.vortex_blade,
  acid: WEAPON_PHYS.acid_sprayer,
  flame: WEAPON_PHYS.flame_jet,
  prism: WEAPON_PHYS.prism_beam,
  hex: WEAPON_PHYS.hex_drone,
  solar: WEAPON_PHYS.solar_bow,
  laser: base({
    speedMul: 1.6,
    life: 0.45,
    radius: 8,
    drag: 0,
    knockback: 12,
    substepCap: 3,
    trail: true,
    dmgMul: 1.15,
  }),
  arrow: base({
    speedMul: 1,
    speedAbs: 240,
    life: 2.1,
    radius: 4,
    drag: 0.04,
    gravity: 55,
    knockback: 14,
  }),
  orb: base({
    speedMul: 1,
    speedAbs: 175,
    life: 2.8,
    radius: 6.5,
    homing: 1.1,
    homingRange: 280,
    trail: true,
    knockback: 20,
    substepCap: 1,
  }),
  heavy: base({
    speedMul: 1,
    speedAbs: 160,
    life: 2.4,
    radius: 7,
    drag: 0.08,
    gravity: 30,
    knockback: 48,
    dmgMul: 1.15,
    substepCap: 1,
  }),
  bolt: base({
    speedMul: 1,
    speedAbs: 340,
    life: 1.8,
    radius: 4.5,
    drag: 0,
    trail: true,
    knockback: 22,
    dmgMul: 1.15,
    substepCap: 3,
  }),
  swarm: base({
    speedMul: 1,
    speedAbs: 200,
    life: 2.0,
    radius: 3.5,
    drag: 0.05,
    homing: 1.8,
    homingRange: 220,
    trail: true,
    dmgMul: 0.85,
    knockback: 8,
  }),
  claw: base({
    speedMul: 1,
    speedAbs: 190,
    life: 1.4,
    radius: 4.5,
    drag: 0.15,
    gravity: 20,
    knockback: 24,
    substepCap: 1,
  }),
  boss: base({
    speedMul: 1,
    speedAbs: 255,
    life: 2.8,
    radius: 7,
    drag: 0.01,
    homing: 0.35,
    homingRange: 200,
    trail: true,
    knockback: 40,
    dmgMul: 1.2,
  }),
  grenade: base({
    speedMul: 1,
    speedAbs: 195,
    life: 2.2,
    radius: 7.5,
    drag: 0.05,
    gravity: 140,
    knockback: 50,
    dmgMul: 1.25,
    bounceRestitution: 0.4,
    substepCap: 2,
  }),
};

export const ENEMY_SHOT_PHYS: Partial<Record<EnemyKind, ProjectilePhys>> = {
  shooter: STYLE_PHYS.arrow,
  elite: STYLE_PHYS.orb,
  tank: STYLE_PHYS.heavy,
  turret: STYLE_PHYS.bolt,
  drone: STYLE_PHYS.swarm,
  boss: STYLE_PHYS.boss,
  runner: STYLE_PHYS.claw,
  grenadier: STYLE_PHYS.grenade,
  sniper: STYLE_PHYS.bolt,
  shaman: STYLE_PHYS.acid,
  assassin: STYLE_PHYS.claw,
  frost: STYLE_PHYS.cryo,
  pyro: STYLE_PHYS.flame,
  brute: STYLE_PHYS.pellet,
  swarmling: STYLE_PHYS.swarm,
};

export function physForStyle(style: BulletStyle): ProjectilePhys {
  return STYLE_PHYS[style] ?? STYLE_PHYS.pulse;
}

export function physForWeapon(weapon: WeaponId): ProjectilePhys {
  return WEAPON_PHYS[weapon] ?? WEAPON_PHYS.pulse_rail;
}

export function angleDelta(from: number, to: number): number {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
