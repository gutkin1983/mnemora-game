/**
 * Armory loadouts — 3 saved draft preference tags (Roadmap B2).
 * Lightweight: stores preferred ability tags, not full mid-run state.
 */
import type { AbilityId } from "../types";

export type LoadoutSlot = {
  name: string;
  /** preferred ability ids to weight in draft */
  prefer: AbilityId[];
  weapon?: string;
};

export const DEFAULT_LOADOUTS: LoadoutSlot[] = [
  { name: "GUNNER", prefer: ["multishot", "attack_speed", "damage", "pierce"] },
  { name: "ELEMENT", prefer: ["freeze", "blaze", "bolt", "poison"] },
  { name: "TANK", prefer: ["max_hp", "shield", "heal", "thorns"] },
];

export function loadoutDraftWeight(
  id: AbilityId,
  slot: LoadoutSlot | null | undefined,
): number {
  if (!slot) return 1;
  return slot.prefer.includes(id) ? 1.65 : 1;
}
