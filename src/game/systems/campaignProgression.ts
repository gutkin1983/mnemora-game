/**
 * Campaign progression P0+P1 · v3.30
 * Story chips · chapter cards · layout ladder · boss cards · new layouts/scenarios/biomes
 */
import type { LayoutId, ScenarioId } from "../scenarios";
import type { BossId } from "../bosses";

export const CAMPAIGN_PACK = {
  version: "3.30.0",
  p0: ["story_chips", "chapter_cards", "layout_ladder", "boss_cards"],
  p1: ["layouts_bridge_ring_split", "scenarios_4", "biomes_harbor_crypt"],
} as const;

/** P0: one-line story on stage enter */
export const STORY_CHIPS: Record<number, string> = {
  1: "Village edge. Hostiles inbound.",
  2: "Signal flares light the meadow.",
  3: "Farmer's cache. Guarded treasure.",
  4: "Ambush at the old bridge.",
  5: "The Meadow Warden wakes.",
  6: "Snow swallows the radio.",
  7: "Ice snipers on the ridge.",
  8: "Thin ice. Don't stand still.",
  9: "Frozen cargo. Crack it open.",
  10: "Frost Choir sings. Move or freeze.",
  11: "Dust and diesel. Convoy inbound.",
  12: "Fort on the rock. Breach it.",
  13: "Sand alleys. Assassins wait.",
  14: "Oasis. Heal or haul coins.",
  15: "Sand Tyrant claims the dunes.",
  16: "Elite gauntlet in the gorge.",
  17: "Iron curtain. Cut a lane.",
  18: "Fog over the drop. Watch your step.",
  19: "Crystal vein. Claim or die.",
  20: "Peak Overlord. Last high ground.",
  21: "Neon crossroads. Bullet waltz.",
  22: "Reactor stutter. Elemental storm.",
  23: "Rift gate opens. Hold the line.",
  24: "Black market. Pay in blood or coin.",
  25: "Rift Sovereign. Season edge.",
};

export function storyChipForStage(stage: number): string {
  if (STORY_CHIPS[stage]) return STORY_CHIPS[stage]!;
  if (stage > 25) {
    const loop = ((stage - 1) % 25) + 1;
    return `Echo ${stage} · ${STORY_CHIPS[loop] || "Push deeper into the Rift."}`;
  }
  return "Clear the block. Survive.";
}

export type ChapterCard = {
  id: number;
  name: string;
  biome: string;
  theme: "japan" | "neon" | "factory" | "void" | "harbor" | "crypt";
  blurb: string;
  accent: string;
  fromStage: number;
  toStage: number;
};

/** P0 chapter cards — aligned with campaign acts */
export const CHAPTER_CARDS: ChapterCard[] = [
  {
    id: 1,
    name: "GREEN MEADOW",
    biome: "Meadow",
    theme: "japan",
    blurb: "First shot. Clear the village edge.",
    accent: "#4ade80",
    fromStage: 1,
    toStage: 5,
  },
  {
    id: 2,
    name: "SNOW PEAK",
    biome: "Snow",
    theme: "neon",
    blurb: "Cold cuts. Snipers on the ridge.",
    accent: "#7dd3fc",
    fromStage: 6,
    toStage: 10,
  },
  {
    id: 3,
    name: "DRYLANDS",
    biome: "Desert",
    theme: "factory",
    blurb: "Heat and convoys. Breach the fort.",
    accent: "#fbbf24",
    fromStage: 11,
    toStage: 15,
  },
  {
    id: 4,
    name: "HIGHLANDS",
    biome: "Highlands",
    theme: "void",
    blurb: "Elite gorge. Peak claims pilots.",
    accent: "#94a3b8",
    fromStage: 16,
    toStage: 20,
  },
  {
    id: 5,
    name: "NEON RIFT",
    biome: "Neon City",
    theme: "neon",
    blurb: "The city lies. Bullet waltz begins.",
    accent: "#e879f9",
    fromStage: 21,
    toStage: 25,
  },
  {
    id: 6,
    name: "ASH HARBOR",
    biome: "Harbor",
    theme: "harbor",
    blurb: "Rain and docks. Contraband war.",
    accent: "#38bdf8",
    fromStage: 26,
    toStage: 30,
  },
  {
    id: 7,
    name: "CRYSTAL CRYPT",
    biome: "Crypt",
    theme: "crypt",
    blurb: "Below the city. Prism light.",
    accent: "#c084fc",
    fromStage: 31,
    toStage: 35,
  },
];

export function chapterCardForStage(stage: number): ChapterCard {
  for (let i = CHAPTER_CARDS.length - 1; i >= 0; i--) {
    const c = CHAPTER_CARDS[i]!;
    if (stage >= c.fromStage) return c;
  }
  return CHAPTER_CARDS[0]!;
}

export function isChapterStart(stage: number): boolean {
  return CHAPTER_CARDS.some((c) => c.fromStage === stage);
}

/** P0: fixed layout ladder early, then scenario layout */
export const LAYOUT_LADDER: Partial<Record<number, LayoutId>> = {
  1: "courtyard",
  2: "pillars",
  3: "vault",
  4: "bridge",
  5: "arena",
  6: "lanes",
  7: "islands",
  8: "cross",
  9: "vault",
  10: "ring",
  11: "funnel",
  12: "bunker",
  13: "alley",
  14: "split_town",
  15: "arena",
  16: "maze",
  17: "funnel",
  18: "islands",
  19: "vault",
  20: "ring",
  21: "alley",
  22: "bunker",
  23: "maze",
  24: "split_town",
  25: "arena",
};

export function layoutForStage(stage: number, scenarioLayout?: LayoutId, treasure?: boolean): LayoutId {
  if (treasure) return "vault";
  if (LAYOUT_LADDER[stage]) return LAYOUT_LADDER[stage]!;
  // late: rotate specialty layouts
  if (stage > 25) {
    const pool: LayoutId[] = ["bridge", "ring", "split_town", "maze", "alley", "funnel", "bunker"];
    return pool[(stage + 3) % pool.length]!;
  }
  return scenarioLayout ?? "pillars";
}

/** P0 boss cards per act climax */
export type BossCard = {
  stage: number;
  bossId: BossId;
  name: string;
  title: string;
  phases: string[];
  accent: string;
  line: string;
};

export const BOSS_CARDS: BossCard[] = [
  {
    stage: 5,
    bossId: "overlord",
    name: "MEADOW WARDEN",
    title: "Act I Climax",
    phases: ["CHARGE", "RING", "ENRAGE"],
    accent: "#4ade80",
    line: "The Warden wakes. Dash his charge.",
  },
  {
    stage: 10,
    bossId: "frost_titan",
    name: "FROST CHOIR",
    title: "Act II Climax",
    phases: ["FREEZE", "ADDS", "ENRAGE"],
    accent: "#7dd3fc",
    line: "Choir of ice. Don't stand still.",
  },
  {
    stage: 15,
    bossId: "sand_colossus",
    name: "SAND TYRANT",
    title: "Act III Climax",
    phases: ["STORM", "SLAM", "ENRAGE"],
    accent: "#fbbf24",
    line: "Tyrant of the dunes. Cover or die.",
  },
  {
    stage: 20,
    bossId: "void_wraith",
    name: "PEAK OVERLORD",
    title: "Act IV Climax",
    phases: ["SHIELD", "SPLIT", "ENRAGE"],
    accent: "#94a3b8",
    line: "Peak claims another pilot.",
  },
  {
    stage: 25,
    bossId: "storm_king",
    name: "RIFT SOVEREIGN",
    title: "Act V Climax",
    phases: ["WALTZ", "STORM", "ADDS", "ENRAGE"],
    accent: "#e879f9",
    line: "The Rift opens. Season edge.",
  },
];

export function bossCardForStage(stage: number): BossCard | null {
  if (stage > 0 && stage % 5 === 0) {
    const exact = BOSS_CARDS.find((b) => b.stage === stage);
    if (exact) return exact;
    // loop cards
    const idx = (Math.floor(stage / 5) - 1) % BOSS_CARDS.length;
    const base = BOSS_CARDS[idx]!;
    return {
      ...base,
      stage,
      title: `Act Echo · Stage ${stage}`,
      line: `${base.line} (echo ${stage})`,
    };
  }
  return null;
}

/** Scenario force table early campaign (novelty ladder) */
export const SCENARIO_LADDER: Partial<Record<number, ScenarioId>> = {
  1: "standard",
  2: "swarm",
  4: "ambush",
  6: "night_ops",
  7: "sniper_nest",
  8: "glass_war",
  11: "convoy",
  12: "fortress",
  13: "assassin_guild",
  14: "escort_beacon",
  16: "elite_gauntlet",
  17: "iron_curtain",
  18: "fog_of_war",
  19: "crystal_rush",
  21: "bullet_waltz",
  22: "elemental_storm",
  23: "horde_gate",
  24: "storm_eye",
};

export function scenarioLadderId(stage: number): ScenarioId | null {
  if (stage > 0 && stage % 5 === 0) return "overlord";
  if (stage > 1 && stage % 3 === 0 && stage % 5 !== 0) return "treasure_vault";
  return SCENARIO_LADDER[stage] ?? null;
}
