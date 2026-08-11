/**
 * Elite modifiers — mid-run spice (P0–P2 pass).
 * Mods apply ONLY when isElite (no silent mods on normals).
 */
import type { EnemyKind } from "../types";

/**
 * Elite outgoing damage balance (contact + bullets + fire rate).
 * Target feel:
 *  - Normal foe: baseline
 *  - Elite: clearly spicier, ~1.3× body damage, not one-shot
 *  - Teach stage (4): −12% so first elite is readable
 *  - Soft-cap hit ≤ 22% player maxHP (dash/heal still matter)
 */
export const ELITE_COMBAT = {
  /** Multiplier on body damage when isElite */
  bodyDmgMul: 1.32,
  /** Elite bullets slightly under contact (fairer vs auto-aim packs) */
  bulletDmgMul: 0.9,
  /** shootCd multiplier (lower = faster fire) */
  fireCdMul: 0.92,
  /** HASTE extra fire (stacked on fireCdMul) */
  hasteFireCdMul: 0.9,
  /** ARMOR slower fire */
  armorFireCdMul: 1.1,
  /** Elite challenge room — pack / elite extra dmg */
  roomPackDmgMul: 1.06,
  roomEliteDmgMul: 1.1,
  roomPackHpMul: 1.12,
  roomEliteHpMul: 1.28,
  /** First elite teach stage damage softness */
  teachDmgMul: 0.88,
  /** Max single hit as fraction of player maxHp (contact or bullet) */
  maxHitFracMaxHp: 0.22,
  /** Minimum elite hit after scales */
  minDamage: 8,
} as const;

export type EliteModId =
  | "shielded"
  | "hasted"
  | "splitting"
  | "vampiric"
  | "armored";

export type EliteMod = {
  id: EliteModId;
  label: string;
  color: string;
  hpMul: number;
  speedMul: number;
  dmgMul: number;
  /** Extra on-death swarm count */
  splitOnDeath?: number;
  /** Regen as fraction of maxHp per second */
  regenPctMax?: number;
  shieldFlat?: number;
  /** Fraction of incoming damage ignored (0–0.5) */
  damageResist?: number;
  /** P2: visual/combat tag for telegraph style */
  telegraph: "bubble" | "trail" | "split" | "aura" | "plates";
};

export const ELITE_MODS: Record<EliteModId, EliteMod> = {
  shielded: {
    id: "shielded",
    label: "SHIELD",
    color: "#38bdf8",
    hpMul: 1.2,
    speedMul: 0.9,
    dmgMul: 0.95, // tankier, softer hits
    shieldFlat: 48,
    damageResist: 0.1,
    telegraph: "bubble",
  },
  hasted: {
    id: "hasted",
    label: "HASTE",
    color: "#fde047",
    hpMul: 0.9,
    speedMul: 1.36,
    dmgMul: 1.0, // threat = speed/fire, not raw spike
    telegraph: "trail",
  },
  splitting: {
    id: "splitting",
    label: "SPLIT",
    color: "#a78bfa",
    hpMul: 1.06,
    speedMul: 1.02,
    dmgMul: 0.92,
    splitOnDeath: 2,
    telegraph: "split",
  },
  vampiric: {
    id: "vampiric",
    label: "VAMP",
    color: "#fb7185",
    hpMul: 1.1,
    speedMul: 1.04,
    dmgMul: 1.05,
    regenPctMax: 0.03,
    telegraph: "aura",
  },
  armored: {
    id: "armored",
    label: "ARMOR",
    color: "#94a3b8",
    hpMul: 1.38,
    speedMul: 0.84,
    dmgMul: 1.08, // was 1.14 — less double-threat with resist
    damageResist: 0.15,
    telegraph: "plates",
  },
};

/** Kinds that are "elite-class" for scenario force packs */
export const ELITE_CLASS_KINDS: EnemyKind[] = ["elite", "tank", "brute", "assassin"];

export function isEliteKind(kind: EnemyKind): boolean {
  return ELITE_CLASS_KINDS.includes(kind);
}

export function pickEliteMod(
  stage: number,
  kind: EnemyKind,
  opts: { isElite: boolean; rng?: () => number },
): EliteMod | null {
  // P1: mods ONLY on true elites — never silent on normals
  if (!opts.isElite) return null;
  if (kind === "boss" || kind === "swarmling") return null;

  const rng = opts.rng ?? Math.random;
  const pool: EliteModId[] =
    stage < 6
      ? ["shielded", "hasted"]
      : stage < 8
        ? ["shielded", "hasted", "armored"]
        : stage < 16
          ? ["shielded", "hasted", "armored", "splitting"]
          : ["shielded", "hasted", "armored", "splitting", "vampiric"];

  // Bias: tanks prefer armor/shield, assassins prefer haste
  let weights = pool.map((id) => ({ id, w: 1 }));
  if (kind === "tank" || kind === "brute") {
    weights = weights.map((x) =>
      x.id === "armored" || x.id === "shielded" ? { ...x, w: 2.2 } : x,
    );
  } else if (kind === "assassin") {
    weights = weights.map((x) => (x.id === "hasted" ? { ...x, w: 2.4 } : x));
  } else if (kind === "elite") {
    weights = weights.map((x) =>
      x.id === "vampiric" || x.id === "splitting" ? { ...x, w: 1.6 } : x,
    );
  }
  const total = weights.reduce((s, x) => s + x.w, 0);
  let r = rng() * total;
  for (const x of weights) {
    r -= x.w;
    if (r <= 0) return ELITE_MODS[x.id];
  }
  return ELITE_MODS[pool[0]!];
}

export function applyEliteModHp(baseHp: number, mod: EliteMod | null | undefined): number {
  if (!mod) return baseHp;
  return Math.round(baseHp * mod.hpMul + (mod.shieldFlat ?? 0));
}

/** Regen HP/sec from mod + current maxHp */
export function eliteRegenPerSec(maxHp: number, mod: EliteMod | null | undefined): number {
  if (!mod?.regenPctMax) return 0;
  return Math.max(2, maxHp * mod.regenPctMax);
}

/** Preferred kinds when building an elite-challenge room */
export function eliteRoomKinds(stage: number, rng: () => number): EnemyKind {
  const pool: EnemyKind[] =
    stage < 7
      ? ["brute", "tank", "assassin", "shooter"]
      : ["elite", "brute", "tank", "assassin", "sniper"];
  return pool[Math.floor(rng() * pool.length)]!;
}


/** Soft-cap elite hit so dash/heal always relevant */
export function clampEliteHit(raw: number, playerMaxHp: number): number {
  const cap = Math.max(
    ELITE_COMBAT.minDamage,
    Math.round(playerMaxHp * ELITE_COMBAT.maxHitFracMaxHp),
  );
  return Math.max(ELITE_COMBAT.minDamage, Math.min(cap, Math.round(raw)));
}
