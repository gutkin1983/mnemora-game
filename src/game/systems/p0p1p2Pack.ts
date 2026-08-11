/**
 * Store-hit packages tracker · v3.26.0
 */
import { STORE_HIT_P012 } from "./storeHitP012";

export const P0P1P2_PACK = {
  ...STORE_HIT_P012,
  legacy: "3.22 art pack retained",
} as const;

/** Mid-run pressure mul for stages 6–10 (applied on top of DIFFICULTY) */
export function midRunPressureMul(stage: number): number {
  if (stage < 6) return 1;
  if (stage <= 7) return 1.04;
  if (stage <= 9) return 1.08;
  return 1.12;
}
