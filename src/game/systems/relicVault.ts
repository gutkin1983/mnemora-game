/**
 * Relic Vault — permanent minor relics from first boss clears (Roadmap B4).
 */
import type { BossId } from "../bosses";

export type RelicId =
  | "meadow_crest"
  | "glacier_shard"
  | "dune_heart"
  | "rift_eye"
  | "storm_sigil"
  | "ashen_core";

export type RelicDef = {
  id: RelicId;
  name: string;
  blurb: string;
  bossId: BossId;
  color: string;
  /** permanent small bonuses */
  atkPct?: number;
  hpPct?: number;
  luckAdd?: number;
  critAdd?: number;
};

export const RELIC_DEFS: Record<RelicId, RelicDef> = {
  meadow_crest: {
    id: "meadow_crest",
    name: "Meadow Crest",
    blurb: "Overlord first blood · +3% ATK",
    bossId: "overlord",
    color: "#ff2d95",
    atkPct: 0.03,
  },
  glacier_shard: {
    id: "glacier_shard",
    name: "Glacier Shard",
    blurb: "Frost Titan · +4% HP",
    bossId: "frost_titan",
    color: "#7dd3fc",
    hpPct: 0.04,
  },
  dune_heart: {
    id: "dune_heart",
    name: "Dune Heart",
    blurb: "Sand Colossus · +2% luck",
    bossId: "sand_colossus",
    color: "#e0b878",
    luckAdd: 0.02,
  },
  rift_eye: {
    id: "rift_eye",
    name: "Rift Eye",
    blurb: "Void Wraith · +2% crit",
    bossId: "void_wraith",
    color: "#c084fc",
    critAdd: 0.02,
  },
  storm_sigil: {
    id: "storm_sigil",
    name: "Storm Sigil",
    blurb: "Storm King · +3% ATK +1% crit",
    bossId: "storm_king",
    color: "#5cf2ff",
    atkPct: 0.03,
    critAdd: 0.01,
  },
  ashen_core: {
    id: "ashen_core",
    name: "Ashen Core",
    blurb: "Magma Duke · +5% HP",
    bossId: "magma_duke",
    color: "#fb923c",
    hpPct: 0.05,
  },
};

export function relicForBoss(bossId: string): RelicDef | null {
  return Object.values(RELIC_DEFS).find((r) => r.bossId === bossId) ?? null;
}

export function applyRelicsToStats(
  relics: RelicId[],
  base: { damage: number; maxHp: number; crit: number; lucky: number },
): { damage: number; maxHp: number; crit: number; lucky: number } {
  let { damage, maxHp, crit, lucky } = base;
  for (const id of relics) {
    const r = RELIC_DEFS[id];
    if (!r) continue;
    if (r.atkPct) damage = Math.round(damage * (1 + r.atkPct));
    if (r.hpPct) maxHp = Math.round(maxHp * (1 + r.hpPct));
    if (r.critAdd) crit += r.critAdd;
    if (r.luckAdd) lucky += r.luckAdd;
  }
  return { damage, maxHp, crit, lucky };
}
