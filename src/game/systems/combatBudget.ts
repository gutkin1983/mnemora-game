/**
 * Soft projectile budget — prevents late-run bullet soup (perf + readability).
 */
export const COMBAT_BUDGET = {
  playerBulletsSoft: 70,
  playerBulletsHard: 110,
  enemyBulletsSoft: 55,
  enemyBulletsHard: 90,
  particlesSoft: 180,
} as const;

export function canSpawnPlayerBullet(count: number): boolean {
  return count < COMBAT_BUDGET.playerBulletsHard;
}

export function canSpawnEnemyBullet(count: number): boolean {
  return count < COMBAT_BUDGET.enemyBulletsHard;
}

/** Prefer culling oldest non-laser player bullets when soft exceeded */
export function shouldCullPlayerBullets(count: number): boolean {
  return count > COMBAT_BUDGET.playerBulletsSoft;
}
