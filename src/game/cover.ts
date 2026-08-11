/**
 * Destructible + half-height + soft-cover + loot (Path B sprint 5–6).
 *
 * Rules:
 *  - full: blocks movement + all flat bullets (hard stop)
 *  - half: blocks movement
 *      · high lobs (grenade/mortar/nova/orb/arc) pass free
 *      · flat bullets: SOFT — chip cover, pierce at ×0.5 damage (once)
 *  - destroy → rubble + loot table by kind
 */
import type { Wall } from "./types";

export type CoverKind = "rock" | "crate" | "barrier";
export type CoverHeight = "full" | "half";

export interface CoverProp {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  kind: CoverKind;
  height: CoverHeight;
  destroyed: boolean;
  flash: number;
  rubble: number;
  /** Already dropped loot */
  looted: boolean;
}

export const COVER_HP: Record<CoverKind, number> = {
  rock: 90,
  crate: 55,
  barrier: 120,
};

/** Soft-cover damage multiplier after piercing half cover */
export const SOFT_COVER_DMG_MUL = 0.5;
/** Soft pierce chips cover by this fraction of bullet damage */
export const SOFT_COVER_CHIP_MUL = 0.45;

export type CoverLoot = {
  coins: number;
  heart: boolean;
  shield: boolean;
  gem: boolean;
};

let coverUid = 1;

export function makeCover(
  x: number,
  y: number,
  kind: CoverKind,
  height: CoverHeight,
  i = 0,
): CoverProp {
  const maxHp = COVER_HP[kind] * (height === "full" ? 1.15 : 0.85);
  const w = kind === "barrier" ? 36 : kind === "crate" ? 30 : 32 + (i % 2) * 4;
  const h = height === "full" ? 26 + (i % 3) * 3 : 18 + (i % 2) * 2;
  return {
    id: coverUid++,
    x,
    y,
    w,
    h,
    hp: maxHp,
    maxHp,
    kind,
    height,
    destroyed: false,
    flash: 0,
    rubble: 0,
    looted: false,
  };
}

export function coverToWall(c: CoverProp): Wall {
  return {
    x: c.x - c.w / 2,
    y: c.y - c.h * 0.55,
    w: c.w,
    h: c.h,
  };
}

export function solidCovers(covers: CoverProp[] | undefined): CoverProp[] {
  if (!covers) return [];
  return covers.filter((c) => !c.destroyed && c.hp > 0);
}

export function coverWallsFrom(covers: CoverProp[] | undefined): Wall[] {
  return solidCovers(covers).map(coverToWall);
}

/** High lob styles pass over half-height cover entirely */
export function bulletClearsHalfCover(style?: string, laser?: boolean): boolean {
  if (laser) return false;
  if (!style) return false;
  return (
    style === "grenade" ||
    style === "mortar" ||
    style === "nova" ||
    style === "orb" ||
    style === "arc"
  );
}

/**
 * Soft-cover: half-height + flat bullet → pierce with reduced damage.
 * Returns true if bullet should continue (not die on this cover).
 */
export function isSoftCoverPierce(
  cover: CoverProp,
  style?: string,
  laser?: boolean,
  alreadySoftPierced?: boolean,
): boolean {
  if (alreadySoftPierced) return false;
  if (cover.height !== "half") return false;
  if (laser) return false;
  if (bulletClearsHalfCover(style, laser)) return false; // free pass handled separately
  return true;
}

export function damageCover(c: CoverProp, dmg: number): {
  destroyed: boolean;
  hp: number;
} {
  if (c.destroyed) return { destroyed: true, hp: 0 };
  c.hp = Math.max(0, c.hp - dmg);
  c.flash = 1;
  if (c.hp <= 0) {
    c.destroyed = true;
    c.rubble = 1.2;
    return { destroyed: true, hp: 0 };
  }
  return { destroyed: false, hp: c.hp };
}

/** Loot table when cover breaks (sprint 6) */
export function rollCoverLoot(kind: CoverKind, rng = Math.random): CoverLoot {
  switch (kind) {
    case "crate":
      return {
        coins: 4 + Math.floor(rng() * 6),
        heart: rng() < 0.22,
        shield: rng() < 0.08,
        gem: rng() < 0.04,
      };
    case "barrier":
      return {
        coins: 2 + Math.floor(rng() * 4),
        heart: rng() < 0.1,
        shield: rng() < 0.18,
        gem: rng() < 0.03,
      };
    case "rock":
    default:
      return {
        coins: 1 + Math.floor(rng() * 3),
        heart: rng() < 0.06,
        shield: false,
        gem: rng() < 0.02,
      };
  }
}

export function tickCovers(covers: CoverProp[] | undefined, dt: number) {
  if (!covers) return;
  for (const c of covers) {
    if (c.flash > 0) c.flash = Math.max(0, c.flash - dt * 4);
    if (c.rubble > 0) c.rubble = Math.max(0, c.rubble - dt);
  }
}

export function kindForBiome(
  biome: string,
  i: number,
): { kind: CoverKind; height: CoverHeight } {
  const half = i % 3 === 1;
  if (biome === "factory") return { kind: i % 2 ? "crate" : "rock", height: half ? "half" : "full" };
  if (biome === "void") return { kind: i % 2 ? "barrier" : "rock", height: half ? "half" : "full" };
  if (biome === "neon") return { kind: "crate", height: half ? "half" : "full" };
  if (biome === "harbor") return { kind: i % 2 ? "crate" : "barrier", height: half ? "half" : "full" };
  if (biome === "crypt") return { kind: i % 2 ? "rock" : "barrier", height: half ? "half" : "full" };
  return { kind: i % 2 ? "crate" : "rock", height: half ? "half" : "full" };
}
