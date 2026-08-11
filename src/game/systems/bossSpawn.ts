/**
 * Boss spawn — applies full BossIdentity parameter table.
 */
import type { Enemy } from "../types";
import {
  BOSS_GLOBAL,
  bossEscortFor,
  bossForStage,
  calcBossDamage,
  calcBossHp,
  type BossIdentity,
} from "../bosses";
import type { ScenarioDef } from "../scenarios";

export type SpawnEnemyFn = (
  kind: import("../types").EnemyKind,
  x: number,
  y: number,
  isBoss?: boolean,
  isElite?: boolean,
) => Enemy;

export type BossSpawnResult = {
  boss: Enemy;
  escorts: Enemy[];
  identity: BossIdentity;
};

export function spawnBossEncounter(
  stage: number,
  room: { w: number; h: number; spawns: { x: number; y: number }[] },
  sc: ScenarioDef,
  diff: number,
  rng: () => number,
  spawnEnemy: SpawnEnemyFn,
): BossSpawnResult {
  const identity = bossForStage(stage);
  const boss = spawnEnemy("boss", room.w / 2, 240, true);

  boss.hp = calcBossHp(identity, stage, diff, sc.enemyHpMul || 1);
  boss.maxHp = boss.hp;
  boss.damage = calcBossDamage(identity, stage, diff, sc.enemyDmgMul || 1);
  boss.speed = identity.speed * (sc.enemySpeedMul || 1);
  boss.radius = identity.radius;
  boss.shootCd = identity.shootCd * (0.9 + rng() * 0.2);
  boss.weaponTag = identity.weaponTag;
  boss.bossId = identity.id;
  boss.bossTint = identity.tint;
  boss.bossName = identity.name;
  // Initial AI phase bias per boss fantasy
  boss.pattern =
    identity.id === "frost_titan" ? 1 : identity.id === "sand_colossus" ? 2 : identity.id === "void_wraith" ? 3 : 0;
  boss.phase = 0;
  boss.patternT = 0;
  boss.dashCd = identity.slamCd * 0.5;

  const kinds = bossEscortFor(identity, stage);
  const escorts: Enemy[] = [];
  for (let i = 0; i < kinds.length; i++) {
    const k = kinds[i]!;
    const s = room.spawns[i % room.spawns.length]!;
    const e = spawnEnemy(k, s.x + (rng() - 0.5) * 48, s.y + (rng() - 0.5) * 24);
    // Escorts slightly softer than normal room packs
    e.hp = e.maxHp = Math.round(e.hp * diff * (sc.enemyHpMul || 1) * 0.82);
    e.damage = Math.round(e.damage * diff * (sc.enemyDmgMul || 1) * BOSS_GLOBAL.escortDmgMul);
    e.speed *= (sc.enemySpeedMul || 1) * 0.95;
    escorts.push(e);
  }

  return { boss, escorts, identity };
}
