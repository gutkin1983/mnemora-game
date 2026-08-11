/**
 * Boss Legend Cards — pre-fight identity + tip (Roadmap A4).
 */
import type { BossId } from "../bosses";
import { BOSS_DEFS, getBossDef } from "../bosses";

export type BossLegend = {
  id: BossId | string;
  title: string;
  epithet: string;
  threat: string;
  tip: string;
  color: string;
};

const EXTRA: Partial<Record<string, Omit<BossLegend, "id" | "color" | "title">>> = {
  overlord: {
    epithet: "Meadow Tyrant",
    threat: "Spread cannons · shock rings · enrage summons",
    tip: "Strafe the ring, dash the shockwave, burn adds first",
  },
  frost_titan: {
    epithet: "Peak Glacial",
    threat: "Freeze fields · slow mortar arcs",
    tip: "Keep moving — frozen feet are death",
  },
  sand_colossus: {
    epithet: "Dune Crown",
    threat: "Sandstorm cone · charge lanes",
    tip: "Side-step charges; don't stand in dust",
  },
  void_wraith: {
    epithet: "Rift Phantom",
    threat: "Teleport blinks · plasma barrages",
    tip: "Watch blink telegraph, then unload",
  },
  storm_king: {
    epithet: "Neon Sovereign",
    threat: "Storm pulse · drone swarms",
    tip: "Clear drones before the pulse crest",
  },
  magma_duke: {
    epithet: "Ashen Crown",
    threat: "Magma erupt · pyro thralls",
    tip: "Don't greed DPS on lava rings",
  },
};

export function getBossLegend(bossId?: string | null): BossLegend {
  const def = getBossDef(bossId);
  const id = def.id;
  const x = EXTRA[id];
  return {
    id,
    title: def.name,
    epithet: x?.epithet ?? def.title,
    threat: x?.threat ?? def.weaponTag,
    tip: x?.tip ?? "Dodge patterns, punish openings",
    color: def.tint,
  };
}

export function allBossLegends(): BossLegend[] {
  return (Object.keys(BOSS_DEFS) as BossId[]).map((id) => getBossLegend(id));
}
