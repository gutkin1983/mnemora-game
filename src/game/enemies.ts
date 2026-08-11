/**
 * Enemy roster — genre research design notes baked in.
 *
 * Research pillars (hybridcasual top-down):
 * 1. Role clarity in <0.5s (silhouette + weapon VFX + label)
 * 2. Composition, not HP sponge: melee frontline + ranged backline + special
 * 3. Progressive teach: new role every 1–2 stages, remix later
 * 4. Distinct attack telegraphs (rate, pattern, status) so skill > spam
 * 5. Boss multi-phase climax (approach / ring / enrage)
 *
 * Each kind has unique AI + weapon fantasy — not reskins of the same shot.
 */
import type { BulletStyle, EnemyKind } from "./types";

export type EnemyAi =
  | "chase" // pure melee close
  | "kite" // hold preferred range
  | "strafe" // orbit while shooting
  | "static" // turret
  | "lob" // mid-range arcing
  | "dash" // close + periodic dash
  | "boss"; // multi-phase

export type ShotPattern =
  | "single"
  | "spread3"
  | "spread5"
  | "fan5"
  | "arc2"
  | "burst2"
  | "burst3"
  | "ring8"
  | "spiral4"
  | "nova6"
  | "none";

export interface EnemyDef {
  kind: EnemyKind;
  label: string;
  /** Short weapon fantasy shown on world label */
  weapon: string;
  role: "melee" | "ranged" | "artillery" | "support" | "boss" | "swarm";
  ai: EnemyAi;
  style: BulletStyle;
  pattern: ShotPattern;
  shootCd: number;
  range: number;
  preferDist?: number;
  hp: number;
  damage: number;
  speed: number;
  radius: number;
  freeze?: number;
  poison?: number;
  blaze?: number;
  bolt?: number;
  /** Stage when this role is "taught" */
  introStage: number;
  /** Relative spawn weight after intro */
  weight: number;
  /** Sprite tint override (hex) for visual variety */
  tint?: string;
}

export const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  runner: {
    kind: "runner",
    label: "CLAW",
    weapon: "Bone Claws",
    role: "melee",
    ai: "chase",
    style: "claw",
    pattern: "none",
    shootCd: 99,
    range: 0,
    hp: 55,
    damage: 9,
    speed: 118,
    radius: 14,
    introStage: 1,
    weight: 1.25,
    tint: "#e8a070",
  },
  assassin: {
    kind: "assassin",
    label: "SHADE",
    weapon: "Shadow Daggers",
    role: "melee",
    ai: "dash",
    style: "claw",
    pattern: "burst2",
    shootCd: 1.55,
    range: 140,
    preferDist: 40,
    hp: 48,
    damage: 11, // C2 less bursty
    speed: 128,
    radius: 13,
    introStage: 3,
    weight: 0.75,
    tint: "#a78bfa",
  },
  shooter: {
    kind: "shooter",
    label: "ARCHER",
    weapon: "Bolt Bow",
    role: "ranged",
    ai: "kite",
    style: "arrow",
    pattern: "single",
    shootCd: 0.95,
    range: 560,
    preferDist: 220,
    hp: 62,
    damage: 10,
    speed: 70,
    radius: 15,
    introStage: 2,
    weight: 1.15,
    tint: "#7ecbff",
  },
  sniper: {
    kind: "sniper",
    label: "SNIPER",
    weapon: "Rail Pike",
    role: "ranged",
    ai: "kite",
    style: "bolt",
    pattern: "single",
    shootCd: 1.85, // C2 readable telegraph
    range: 720,
    preferDist: 320,
    hp: 50,
    damage: 20,
    speed: 48,
    radius: 15,
    introStage: 3,
    weight: 0.6,
    tint: "#fde047",
  },
  drone: {
    kind: "drone",
    label: "DRONE",
    weapon: "Swarm Pods",
    role: "swarm",
    ai: "strafe",
    style: "swarm",
    pattern: "burst2",
    shootCd: 1.25,
    range: 500,
    preferDist: 180,
    hp: 28,
    damage: 7,
    speed: 125,
    radius: 12,
    introStage: 4,
    weight: 0.95,
    tint: "#5cf2ff",
  },
  swarmling: {
    kind: "swarmling",
    label: "MITES",
    weapon: "Sting Guns",
    role: "swarm",
    ai: "strafe",
    style: "swarm",
    pattern: "single",
    shootCd: 0.85,
    range: 360,
    preferDist: 100,
    hp: 18,
    damage: 5,
    speed: 140,
    radius: 10,
    introStage: 6,
    weight: 1.05,
    tint: "#86efac",
  },
  turret: {
    kind: "turret",
    label: "TURRET",
    weapon: "Auto Cannon",
    role: "artillery",
    ai: "static",
    style: "bolt",
    pattern: "single",
    shootCd: 0.95,
    range: 580,
    hp: 70,
    damage: 11,
    speed: 0,
    radius: 18,
    introStage: 3,
    weight: 0.55,
    tint: "#94a3b8",
  },
  tank: {
    kind: "tank",
    label: "KNIGHT",
    weapon: "Tower Shield + Mace",
    role: "melee",
    ai: "chase",
    style: "heavy",
    pattern: "single",
    shootCd: 1.55,
    range: 420,
    hp: 125,
    damage: 15,
    speed: 50,
    radius: 26,
    introStage: 4,
    weight: 0.5,
    tint: "#c4b5fd",
  },
  brute: {
    kind: "brute",
    label: "BRUTE",
    weapon: "Scatter Maul",
    role: "melee",
    ai: "chase",
    style: "pellet",
    pattern: "spread5",
    shootCd: 1.65,
    range: 280,
    preferDist: 90,
    hp: 115,
    damage: 14,
    speed: 52,
    radius: 28,
    introStage: 6,
    weight: 0.48,
    tint: "#fb923c",
  },
  grenadier: {
    kind: "grenadier",
    label: "BOMBER",
    weapon: "Plasma Mortar",
    role: "artillery",
    ai: "lob",
    style: "grenade",
    pattern: "arc2",
    shootCd: 1.5,
    range: 480,
    preferDist: 240,
    hp: 68,
    damage: 13,
    speed: 66,
    radius: 18,
    blaze: 1,
    introStage: 4,
    weight: 0.58,
    tint: "#f97316",
  },
  frost: {
    kind: "frost",
    label: "FROST",
    weapon: "Cryo Staff",
    role: "support",
    ai: "kite",
    style: "cryo",
    pattern: "spread3",
    shootCd: 1.35,
    range: 500,
    preferDist: 250,
    hp: 58,
    damage: 8,
    speed: 68,
    radius: 16,
    freeze: 1,
    introStage: 5,
    weight: 0.55,
    tint: "#7dd3fc",
  },
  pyro: {
    kind: "pyro",
    label: "PYRO",
    weapon: "Flame Caster",
    role: "ranged",
    ai: "kite",
    style: "flame",
    pattern: "arc2",
    shootCd: 0.9,
    range: 360,
    preferDist: 150,
    hp: 55,
    damage: 10,
    speed: 74,
    radius: 15,
    blaze: 1,
    introStage: 5,
    weight: 0.58,
    tint: "#fb7185",
  },
  shaman: {
    kind: "shaman",
    label: "SHAMAN",
    weapon: "Acid Totem",
    role: "support",
    ai: "kite",
    style: "acid",
    pattern: "spread3",
    shootCd: 1.25,
    range: 480,
    preferDist: 220,
    hp: 75,
    damage: 9,
    speed: 66,
    radius: 17,
    poison: 1,
    introStage: 6,
    weight: 0.5,
    tint: "#4ade80",
  },
  elite: {
    kind: "elite",
    label: "MAGE",
    weapon: "Void Orb",
    role: "support",
    ai: "strafe",
    style: "orb",
    pattern: "spread3",
    shootCd: 0.75,
    range: 540,
    preferDist: 190,
    hp: 100,
    damage: 14,
    speed: 95,
    radius: 18,
    freeze: 1,
    introStage: 7,
    weight: 0.4,
    tint: "#c084fc",
  },
  boss: {
    kind: "boss",
    label: "OVERLORD",
    weapon: "Apex Arsenal",
    role: "boss",
    ai: "boss",
    style: "boss",
    pattern: "fan5",
    shootCd: 0.52,
    range: 760,
    hp: 520,
    damage: 15,
    speed: 54,
    radius: 46,
    blaze: 1,
    introStage: 5,
    weight: 0,
    tint: "#ff2d95",
  },
};

/** Wave composition — progressive teach + remix (research: Archero chapter pacing) */
export function pickWaveKinds(stage: number, count: number): EnemyKind[] {
  const pool: { kind: EnemyKind; w: number }[] = [];
  for (const def of Object.values(ENEMY_DEFS)) {
    if (def.kind === "boss") continue;
    if (stage < def.introStage) continue;
    // Soft weight ramp after intro
    const age = stage - def.introStage;
    const w = def.weight * (1 + Math.min(0.6, age * 0.08));
    pool.push({ kind: def.kind, w });
  }
  if (!pool.length) return Array.from({ length: count }, () => "runner" as EnemyKind);

  // Guaranteed role mix for engagement
  const out: EnemyKind[] = [];
  const needMelee = stage >= 1;
  const needRanged = stage >= 2;
  const needSpecial = stage >= 4;

  if (needMelee) out.push(stage >= 6 && Math.random() < 0.4 ? "brute" : "runner");
  if (needRanged && out.length < count) {
    out.push(stage >= 3 && Math.random() < 0.35 ? "sniper" : "shooter");
  }
  if (needSpecial && out.length < count) {
    const specials: EnemyKind[] = ["grenadier", "turret", "drone", "frost", "pyro", "shaman", "assassin"];
    const unlocked = specials.filter((k) => stage >= ENEMY_DEFS[k].introStage);
    if (unlocked.length) out.push(unlocked[Math.floor(Math.random() * unlocked.length)]!);
  }

  while (out.length < count) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total;
    let pick: EnemyKind = "runner";
    for (const p of pool) {
      r -= p.w;
      if (r <= 0) {
        pick = p.kind;
        break;
      }
    }
    // Avoid mono-swarm walls
    if (out.filter((k) => k === pick).length >= Math.ceil(count * 0.45) && pool.length > 2) {
      continue;
    }
    out.push(pick);
  }
  return out;
}

/** Boss escort roster scales by stage */
export function bossEscortKinds(stage: number): EnemyKind[] {
  const n = 1 + Math.floor(stage / 8);
  const pool: EnemyKind[] = ["drone", "shooter"];
  if (stage >= 10) pool.push("sniper", "frost");
  if (stage >= 15) pool.push("pyro", "shaman");
  return Array.from({ length: n }, (_, i) => pool[i % pool.length]!);
}

export function enemyShotAngles(
  pattern: ShotPattern,
  baseAng: number,
  time: number,
): number[] {
  switch (pattern) {
    case "none":
      return [];
    case "spread3":
      return [-0.28, 0, 0.28].map((a) => baseAng + a);
    case "spread5":
      return [-0.38, -0.19, 0, 0.19, 0.38].map((a) => baseAng + a);
    case "fan5":
      return [-0.42, -0.21, 0, 0.21, 0.42].map((a) => baseAng + a);
    case "arc2":
      return [-0.2, 0.2].map((a) => baseAng + a);
    case "burst2":
      return [baseAng - 0.1, baseAng + 0.1];
    case "burst3":
      return [baseAng - 0.12, baseAng, baseAng + 0.12];
    case "ring8":
      return Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 + time * 0.55);
    case "spiral4":
      return Array.from({ length: 4 }, (_, i) => baseAng + i * (Math.PI / 2) + time * 1.4);
    case "nova6":
      return Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);
    case "single":
    default:
      return [baseAng];
  }
}
