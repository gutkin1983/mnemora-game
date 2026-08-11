/**
 * Echo Deep Pack · v3.38
 * Pattern lite · VFX identity · mastery scale · stage DPS budget
 */
import type { WeaponId } from "../types";
import { WEAPON_DEFS } from "../weapons";
import { modeForWeapon } from "./notArcheroP0";
import { ECHO_DASH } from "./notArcheroP0";

export const ECHO_DEEP = {
  version: "3.38.0",
  /** Max echo contribution vs player single-shot damage per second of ghost life */
  stageBudget: {
    // stage band → max echo total dmg as multiple of one player bullet
    early: 2.4, // 1–4
    mid: 2.0, // 5–9
    late: 1.7, // 10+
  },
  mastery: {
    // per mastery level 0..5
    lifeAdd: [0, 0.04, 0.08, 0.12, 0.16, 0.22],
    dmgAdd: [0, 0.03, 0.06, 0.1, 0.14, 0.18],
    intervalMul: [1, 0.98, 0.96, 0.94, 0.92, 0.9],
  },
  /** Pattern lite — fewer pellets than full weapon, readable */
  patternCap: {
    single: 1,
    twin: 2,
    spread5: 3,
    arc3: 3,
    orbit2: 2,
    burst3: 2,
  } as Record<string, number>,
} as const;

export type EchoShot = {
  ang: number;
  dmgMul: number;
  style: string;
  color: string;
  radius: number;
  pierce: number;
  homing: number;
  knockback: number;
  speedMul: number;
};

export function echoMasteryParams(masteryLv: number): {
  life: number;
  dmgMul: number;
  fireInterval: number;
} {
  const lv = Math.max(0, Math.min(5, Math.floor(masteryLv || 0)));
  const life = ECHO_DASH.life + (ECHO_DEEP.mastery.lifeAdd[lv] ?? 0);
  const dmgMul = ECHO_DASH.dmgMul + (ECHO_DEEP.mastery.dmgAdd[lv] ?? 0);
  const fireInterval =
    ECHO_DASH.fireInterval * (ECHO_DEEP.mastery.intervalMul[lv] ?? 1);
  return { life, dmgMul, fireInterval };
}

export function stageEchoBudget(stage: number): number {
  if (stage <= 4) return ECHO_DEEP.stageBudget.early;
  if (stage <= 9) return ECHO_DEEP.stageBudget.mid;
  return ECHO_DEEP.stageBudget.late;
}

/** Expected shots over life (approx) */
export function expectedEchoShots(life: number, interval: number, firstCd = 0.05): number {
  if (interval <= 0) return 1;
  let t = 0;
  let cd = firstCd;
  let n = 0;
  const step = 0.016;
  while (t < life && n < 20) {
    if (cd <= 0) {
      n++;
      cd = interval;
    }
    cd -= step;
    t += step;
  }
  return Math.max(1, n);
}

/**
 * Soft-cap per-bullet dmg so total echo burst ≈ budget × playerDamage
 * budget is "player-bullet equivalents" across full ghost life
 */
export function clampEchoBulletDmg(opts: {
  baseDmg: number;
  playerDamage: number;
  pellets: number;
  shotsExpected: number;
  stage: number;
  doubleEcho: boolean;
}): number {
  const budget = stageEchoBudget(opts.stage);
  const ghosts = opts.doubleEcho ? 2 : 1;
  const totalPellets = Math.max(1, opts.pellets * opts.shotsExpected * ghosts);
  const maxTotal = opts.playerDamage * budget * (opts.doubleEcho ? 1.35 : 1);
  const maxPer = maxTotal / totalPellets;
  return Math.max(1, Math.round(Math.min(opts.baseDmg, maxPer)));
}

/** Lite pattern angles for echo (not full weapon spam) */
export function echoPatternShots(
  weaponId: string,
  masteryLv: number,
): { ang: number; dmgMul: number }[] {
  const def = WEAPON_DEFS[weaponId as WeaponId];
  const pattern = def?.pattern ?? "single";
  const cap = ECHO_DEEP.patternCap[pattern] ?? 1;
  // mastery ≥3 unlocks full lite pattern; lower mastery simpler
  const pellets = masteryLv >= 3 ? cap : Math.min(cap, masteryLv >= 1 ? Math.min(2, cap) : 1);

  switch (pattern) {
    case "twin":
      return pellets >= 2
        ? [
            { ang: -0.12, dmgMul: 0.85 },
            { ang: 0.12, dmgMul: 0.85 },
          ]
        : [{ ang: 0, dmgMul: 1 }];
    case "spread5":
      if (pellets >= 3)
        return [
          { ang: -0.22, dmgMul: 0.72 },
          { ang: 0, dmgMul: 0.88 },
          { ang: 0.22, dmgMul: 0.72 },
        ];
      if (pellets === 2)
        return [
          { ang: -0.14, dmgMul: 0.8 },
          { ang: 0.14, dmgMul: 0.8 },
        ];
      return [{ ang: 0, dmgMul: 1 }];
    case "arc3":
      if (pellets >= 3)
        return [
          { ang: -0.2, dmgMul: 0.75 },
          { ang: 0, dmgMul: 0.9 },
          { ang: 0.2, dmgMul: 0.75 },
        ];
      return pellets === 2
        ? [
            { ang: -0.12, dmgMul: 0.82 },
            { ang: 0.12, dmgMul: 0.82 },
          ]
        : [{ ang: 0, dmgMul: 1 }];
    case "orbit2":
      return pellets >= 2
        ? [
            { ang: -0.5, dmgMul: 0.9 },
            { ang: 0.5, dmgMul: 0.9 },
          ]
        : [{ ang: 0, dmgMul: 1 }];
    case "burst3":
      return pellets >= 2
        ? [
            { ang: -0.07, dmgMul: 0.8 },
            { ang: 0.07, dmgMul: 0.8 },
          ]
        : [{ ang: 0, dmgMul: 1 }];
    default:
      return [{ ang: 0, dmgMul: 1 }];
  }
}

export function echoVfxProfile(weaponId: string): {
  color: string;
  style: string;
  ring: string;
  label: string;
  spark: number;
} {
  const def = WEAPON_DEFS[weaponId as WeaponId];
  const mode = modeForWeapon(weaponId);
  const color = def?.color || ECHO_DASH.color;
  const style = def?.style || "pulse";
  return {
    color,
    style,
    ring: color,
    label: mode.verb || "ECHO",
    spark: mode.verb === "BLAST" || mode.verb === "NOVA" ? 10 : mode.verb === "PIERCE" || mode.verb === "PRISM" ? 14 : 6,
  };
}

export function buildEchoVolley(opts: {
  weaponId: string;
  masteryLv: number;
  playerDamage: number;
  bulletSpeed: number;
  stage: number;
  doubleEcho: boolean;
  baseAng: number;
}): {
  shots: EchoShot[];
  life: number;
  fireInterval: number;
  vfx: ReturnType<typeof echoVfxProfile>;
} {
  const m = echoMasteryParams(opts.masteryLv);
  const mode = modeForWeapon(opts.weaponId);
  const pattern = echoPatternShots(opts.weaponId, opts.masteryLv);
  const vfx = echoVfxProfile(opts.weaponId);
  const expected = expectedEchoShots(m.life, m.fireInterval);
  const shots: EchoShot[] = pattern.map((p) => {
    const raw = Math.max(
      1,
      Math.round(opts.playerDamage * m.dmgMul * p.dmgMul * mode.bulletScale),
    );
    const dmg = clampEchoBulletDmg({
      baseDmg: raw,
      playerDamage: opts.playerDamage,
      pellets: pattern.length,
      shotsExpected: expected,
      stage: opts.stage,
      doubleEcho: opts.doubleEcho,
    });
    return {
      ang: opts.baseAng + p.ang,
      dmgMul: p.dmgMul,
      style: vfx.style,
      color: vfx.color,
      radius: 4.5 * mode.bulletScale * (pattern.length > 2 ? 0.9 : 1),
      pierce: mode.pierce,
      homing: mode.homing * 0.5,
      knockback: mode.knockback,
      speedMul: 0.9 * mode.speedMul,
      // store final dmg in radius? no — use custom field via damage outside
    };
  });
  // attach damage on each via parallel — return with damage field
  const withDmg = shots.map((s, i) => {
    const p = pattern[i]!;
    const raw = Math.max(
      1,
      Math.round(opts.playerDamage * m.dmgMul * p.dmgMul * mode.bulletScale),
    );
    const damage = clampEchoBulletDmg({
      baseDmg: raw,
      playerDamage: opts.playerDamage,
      pellets: pattern.length,
      shotsExpected: expected,
      stage: opts.stage,
      doubleEcho: opts.doubleEcho,
    });
    return { ...s, damage };
  });
  return {
    shots: withDmg as (EchoShot & { damage: number })[],
    life: m.life,
    fireInterval: m.fireInterval,
    vfx,
  };
}

// re-export type with damage
export type EchoShotLive = EchoShot & { damage: number };

export function echoDpsTable(playerDamage = 20): {
  stage: number;
  mastery: number;
  budget: number;
  life: number;
  dmgMul: number;
  shots: number;
  pellets: number;
  estTotal: number;
}[] {
  const rows = [];
  for (const stage of [1, 5, 10, 15]) {
    for (const mastery of [0, 2, 5]) {
      const m = echoMasteryParams(mastery);
      const pellets = echoPatternShots("shard_shotgun", mastery).length;
      const shots = expectedEchoShots(m.life, m.fireInterval);
      const per = clampEchoBulletDmg({
        baseDmg: Math.round(playerDamage * m.dmgMul),
        playerDamage,
        pellets,
        shotsExpected: shots,
        stage,
        doubleEcho: false,
      });
      rows.push({
        stage,
        mastery,
        budget: stageEchoBudget(stage),
        life: m.life,
        dmgMul: m.dmgMul,
        shots,
        pellets,
        estTotal: per * pellets * shots,
      });
    }
  }
  return rows;
}
