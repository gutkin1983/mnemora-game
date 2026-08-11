/**
 * Unique phase graphs per boss — not a single shared 4-slot skeleton.
 * Returns ordered phase ids for the cycle; engine interprets each id.
 */
import type { BossId } from "../bosses";

export type BossPhaseId =
  | "hunt"
  | "strafe"
  | "artillery"
  | "charge"
  | "freeze_field" // frost
  | "teleport" // void
  | "sandstorm" // sand
  | "shock_ring" // overlord
  | "storm_pulse" // storm king
  | "summon"
  | "magma_erupt";

export const BOSS_PHASE_GRAPH: Record<BossId, BossPhaseId[]> = {
  overlord: ["hunt", "shock_ring", "strafe", "summon", "charge"],
  frost_titan: ["strafe", "freeze_field", "artillery", "hunt", "summon"],
  sand_colossus: ["charge", "sandstorm", "hunt", "summon", "strafe"],
  void_wraith: ["teleport", "artillery", "strafe", "summon", "hunt"],
  magma_duke: ["hunt", "magma_erupt", "charge", "summon", "strafe"],
  storm_king: ["storm_pulse", "hunt", "artillery", "summon", "charge"],
};

export function bossPhaseAt(
  id: BossId | string | null | undefined,
  phaseT: number,
  cycleSec: number,
): BossPhaseId {
  const key = (id && id in BOSS_PHASE_GRAPH ? id : "overlord") as BossId;
  const graph = BOSS_PHASE_GRAPH[key];
  const n = graph.length;
  const slot = Math.floor(((phaseT % cycleSec) / cycleSec) * n) % n;
  return graph[slot]!;
}
