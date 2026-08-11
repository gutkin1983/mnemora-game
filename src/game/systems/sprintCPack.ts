/**
 * Sprint C · Content + kinetic sinks + TTK · v3.41
 * C1 archetype behaviors · C5 TTK pass · D4 kinetic cosmetic sinks · C4 elite tele
 */
import type { MetaSave } from "../types";
import { loadEnergyState, spendTokens, saveEnergyState, type EnergyState } from "./energyTokens";
import { stageEchoBudget } from "./echoDeepPack";

export const SPRINT_C = {
  version: "3.41.0",
  tickets: ["C1_archetypes", "C4_elite_tele", "C5_ttk", "D4_kinetic_sinks"],
} as const;

/* ═══ C1: Archetype mods (behavior layer on top of kinds) ═══ */

export type ArchetypeId = "shield_wall" | "mortar" | "leech" | "splitter";

export type ArchetypeMod = {
  id: ArchetypeId;
  label: string;
  color: string;
  /** contact dmg mul */
  dmgMul: number;
  hpMul: number;
  speedMul: number;
  /** special flags for engine */
  frontalShield: boolean;
  lobShots: boolean;
  leechOnHit: boolean;
  splitOnDeath: boolean;
  teleSec: number;
};

export const ARCHETYPES: Record<ArchetypeId, ArchetypeMod> = {
  shield_wall: {
    id: "shield_wall",
    label: "SHIELD",
    color: "#94a3b8",
    dmgMul: 0.9,
    hpMul: 1.35,
    speedMul: 0.82,
    frontalShield: true,
    lobShots: false,
    leechOnHit: false,
    splitOnDeath: false,
    teleSec: 0.35,
  },
  mortar: {
    id: "mortar",
    label: "MORTAR",
    color: "#fb923c",
    dmgMul: 1.15,
    hpMul: 0.95,
    speedMul: 0.7,
    frontalShield: false,
    lobShots: true,
    leechOnHit: false,
    splitOnDeath: false,
    teleSec: 0.55,
  },
  leech: {
    id: "leech",
    label: "LEECH",
    color: "#f472b6",
    dmgMul: 1.05,
    hpMul: 1.1,
    speedMul: 1.05,
    frontalShield: false,
    lobShots: false,
    leechOnHit: true,
    splitOnDeath: false,
    teleSec: 0.4,
  },
  splitter: {
    id: "splitter",
    label: "SPLIT",
    color: "#a3e635",
    dmgMul: 0.85,
    hpMul: 1.2,
    speedMul: 0.95,
    frontalShield: false,
    lobShots: false,
    leechOnHit: false,
    splitOnDeath: true,
    teleSec: 0.3,
  },
};

/** Pick archetype for non-boss spawn by stage/front */
export function pickArchetype(stage: number, frontId?: string, rng = Math.random): ArchetypeId | null {
  if (stage < 3) return null;
  // teach stages: ~1 in 4 spawns get the lesson archetype (not whole wave)
  const teach: Record<number, ArchetypeId> = {
    3: "shield_wall",
    4: "mortar",
    6: "leech",
    7: "splitter",
  };
  if (teach[stage]) {
    return rng() < 0.28 ? teach[stage]! : null;
  }
  const roll = rng();
  if (roll > 0.18) return null; // most normal
  const pool: ArchetypeId[] =
    frontId === "peak"
      ? ["mortar", "shield_wall", "leech"]
      : frontId === "dunes"
        ? ["splitter", "mortar", "leech"]
        : frontId === "rift"
          ? ["leech", "splitter", "shield_wall"]
          : ["shield_wall", "mortar", "leech", "splitter"];
  return pool[Math.floor(rng() * pool.length)]!;
}

/* ═══ C5: TTK targets (player bullet equivalents to kill ref enemy) ═══ */

export type TtkBand = {
  stage: number;
  /** target hits to kill stage runner (player damage 20 baseline) */
  runnerHits: number;
  eliteHits: number;
  bossHits: number;
  /** player dmg mul soft from stage curve */
  playerDmgMul: number;
  enemyHpMul: number;
  echoBudget: number;
};

/** Design table — balance target */
export function ttkDesignTable(playerDmg = 20): TtkBand[] {
  return [1, 5, 10, 15].map((stage) => {
    const enemyHpMul = 1 + (stage - 1) * 0.085;
    const playerDmgMul =
      stage <= 2 ? 1.12 : stage <= 4 ? 1.05 : stage <= 8 ? 1.0 : stage <= 12 ? 0.96 : 0.92;
    const runnerHp = 55 * enemyHpMul;
    const eliteHp = runnerHp * 1.7;
    const bossHp = 400 * (1 + stage * 0.12);
    const dmg = playerDmg * playerDmgMul;
    return {
      stage,
      runnerHits: Math.round(runnerHp / dmg),
      eliteHits: Math.round(eliteHp / dmg),
      bossHits: Math.round(bossHp / dmg),
      playerDmgMul,
      enemyHpMul,
      echoBudget: stageEchoBudget(stage),
    };
  });
}

/** Runtime mul applied in beginStage (Sprint C) */
export function sprintCPlayerDmgMul(stage: number): number {
  if (stage <= 2) return 1.1;
  if (stage <= 4) return 1.04;
  if (stage <= 8) return 1.0;
  if (stage <= 12) return 0.95;
  return 0.9;
}

export function sprintCEnemyHpMul(stage: number): number {
  // slightly steeper mid so rooms don't trivialise
  if (stage <= 4) return 1;
  if (stage <= 8) return 1.06;
  if (stage <= 12) return 1.12;
  return 1.18;
}

/* ═══ C4: Elite telegraph timings ═══ */

export const ELITE_TELE = {
  default: 0.42,
  shielded: 0.5,
  hasted: 0.28,
  armored: 0.48,
  vampiric: 0.4,
  splitting: 0.35,
} as const;

/* ═══ D4: Kinetic cosmetic sinks ═══ */

export type KineticSinkId = "echo_tint" | "war_frame" | "kinetic_aura";

export const KINETIC_SINKS: Record<
  KineticSinkId,
  { cost: number; name: string; blurb: string; color: string }
> = {
  echo_tint: {
    cost: 2,
    name: "Echo Tint · Aurora",
    blurb: "Your Echo Dash glows aurora",
    color: "#67e8f9",
  },
  war_frame: {
    cost: 3,
    name: "War Card Frame · Gold",
    blurb: "Death card gold border",
    color: "#fbbf24",
  },
  kinetic_aura: {
    cost: 4,
    name: "Kinetic Aura · Violet",
    blurb: "Pilot trail from energy",
    color: "#a78bfa",
  },
};

export function buyKineticSink(
  meta: MetaSave,
  id: KineticSinkId,
  energy?: EnergyState,
): { ok: boolean; meta: MetaSave; energy: EnergyState; toast: string } {
  const es = energy ?? loadEnergyState();
  const def = KINETIC_SINKS[id];
  const owned = (meta.kineticCosmetics || []) as string[];
  if (owned.includes(id)) {
    return { ok: true, meta: { ...meta, kineticActive: id }, energy: es, toast: `Equipped · ${def.name}` };
  }
  const spent = spendTokens(es, def.cost);
  if (!spent.ok) {
    return { ok: false, meta, energy: es, toast: spent.toast };
  }
  saveEnergyState(spent.state);
  const next: MetaSave = {
    ...meta,
    kineticCosmetics: [...owned, id],
    kineticActive: id,
  };
  return { ok: true, meta: next, energy: spent.state, toast: `Unlocked · ${def.name}` };
}

export function echoTintColor(meta: MetaSave, fallback: string): string {
  if (meta.kineticActive === "echo_tint") return "#a5f3fc";
  if (meta.kineticActive === "kinetic_aura") return "#c4b5fd";
  if ((meta.kineticCosmetics || []).includes("echo_tint") && !meta.kineticActive) return "#a5f3fc";
  return fallback;
}

export function hasWarCardGold(meta: MetaSave): boolean {
  return meta.kineticActive === "war_frame" || (meta.kineticCosmetics || []).includes("war_frame");
}

export function hasKineticAura(meta: MetaSave): boolean {
  return meta.kineticActive === "kinetic_aura";
}

