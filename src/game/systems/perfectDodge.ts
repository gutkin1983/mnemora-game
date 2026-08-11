/**
 * Perfect Dodge — skill window inside dash (Roadmap A2).
 * Timing: first 0.12s of dash = perfect (gold VFX + bonus invuln + meter).
 */
export const PERFECT_DODGE = {
  windowSec: 0.15, // COMP_LOOP c4
  bonusInvuln: 0.28,
  ultMeterBonus: 0.12,
  goldFlashSec: 0.48,
} as const;

export function isPerfectDodgeWindow(dashLeft: number, dashDuration: number): boolean {
  // dashLeft counts down from dashDuration → perfect when remaining high
  const elapsed = dashDuration - dashLeft;
  return elapsed >= 0 && elapsed <= PERFECT_DODGE.windowSec;
}
