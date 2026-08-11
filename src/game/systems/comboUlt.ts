/**
 * Combo Ult meter — fill on kills, spend for nova (Roadmap A6).
 */
export const COMBO_ULT = {
  /** meter 0..1 */
  perKill: 0.07,
  perComboMilestone: 0.05,
  perPerfectDodge: 0.12,
  cost: 1,
  /** nova radius world units */
  radius: 210,
  dmgMul: 2.4,
  duration: 0.45,
} as const;

export function clampMeter(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function addUltFromKill(meter: number, combo: number): number {
  let m = meter + COMBO_ULT.perKill;
  if (combo > 0 && combo % 5 === 0) m += COMBO_ULT.perComboMilestone;
  return clampMeter(m);
}
