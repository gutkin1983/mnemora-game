/**
 * Weapon Mastery — XP per weapon → trait unlocks (Roadmap A1).
 */
import type { WeaponId } from "../types";
import { WEAPON_DEFS } from "../weapons";

export const MASTERY_LEVELS = [0, 40, 120, 280, 500, 900] as const; // xp thresholds L0..L5

export type MasteryTrait = {
  level: number;
  label: string;
  dmgMul?: number;
  fireMul?: number;
  critAdd?: number;
};

export const MASTERY_TRAITS: MasteryTrait[] = [
  { level: 1, label: "Grip", fireMul: 1.04 },
  { level: 2, label: "Hot Barrel", dmgMul: 1.06 },
  { level: 3, label: "Keen", critAdd: 0.04 },
  { level: 4, label: "Veteran", dmgMul: 1.08, fireMul: 1.04 },
  { level: 5, label: "Legend", dmgMul: 1.12, critAdd: 0.05, fireMul: 1.06 },
];

export function masteryLevelFromXp(xp: number): number {
  let lv = 0;
  for (let i = 1; i < MASTERY_LEVELS.length; i++) {
    if (xp >= MASTERY_LEVELS[i]!) lv = i;
  }
  return lv;
}

export function xpToNext(xp: number): { level: number; need: number; have: number; pct: number } {
  const level = masteryLevelFromXp(xp);
  if (level >= 5) return { level, need: 0, have: xp, pct: 1 };
  const lo = MASTERY_LEVELS[level]!;
  const hi = MASTERY_LEVELS[level + 1]!;
  const have = xp - lo;
  const need = hi - lo;
  return { level, need, have, pct: need > 0 ? have / need : 1 };
}

export function traitsUpTo(level: number): MasteryTrait[] {
  return MASTERY_TRAITS.filter((t) => t.level <= level);
}

export function masteryCombatMods(level: number): { dmgMul: number; fireMul: number; critAdd: number } {
  let dmgMul = 1;
  let fireMul = 1;
  let critAdd = 0;
  for (const t of traitsUpTo(level)) {
    if (t.dmgMul) dmgMul *= t.dmgMul;
    if (t.fireMul) fireMul *= t.fireMul;
    if (t.critAdd) critAdd += t.critAdd;
  }
  return { dmgMul, fireMul, critAdd };
}

/** XP grant: kills + stage clear */
export function masteryXpForKill(weapon: WeaponId, isElite: boolean, isBoss: boolean): number {
  void weapon;
  if (isBoss) return 18;
  if (isElite) return 6;
  return 2;
}

export function masteryXpForStageClear(stage: number): number {
  return 8 + Math.floor(stage * 1.5);
}

export function weaponMasteryLabel(id: WeaponId, xp: number): string {
  const name = WEAPON_DEFS[id]?.name ?? id;
  const lv = masteryLevelFromXp(xp);
  return `${name} · M${lv}`;
}
