/**
 * Evolve Feel Pack · v3.37
 * Make surface systems *matter* in combat:
 * - Front → layout/biome/enemy bias
 * - Rule laws → real gameplay flags
 * - First 60s teach Echo + mode
 * - Hit juice / weapon swap presence
 */
import type { MetaSave } from "../types";
import type { LayoutId } from "../scenarios";
import { frontForMeta, type FrontId } from "./surfacePassP012";
import type { RuleRewrite } from "./surfacePassP012";
import { weeklyRuleRewrite } from "./surfacePassP012";
import { getCrisisRules } from "./weeklyCrisis";

export const EVOLVE_FEEL = {
  version: "3.37.0",
  focus: ["front_matters", "laws_matter", "first60", "juice", "ghost_allies"],
} as const;

export type FeelRuntime = {
  law: RuleRewrite;
  frontId: FrontId;
  fogMul: number;
  orbitBanned: boolean;
  doubleEcho: boolean;
  ghostAllies: boolean;
  weaponShuffle: boolean;
  shuffleAt: number;
  shuffled: boolean;
  teachEcho: boolean;
  teachMode: boolean;
  first60T: number;
};

export function createFeelRuntime(meta: MetaSave): FeelRuntime {
  const law = getCrisisRules().rewrite || weeklyRuleRewrite();
  const front = frontForMeta(meta);
  return {
    law,
    frontId: front.id,
    fogMul: law.fogVision ? 0.72 : 1,
    orbitBanned: law.noOrbit,
    doubleEcho: law.doubleEcho,
    ghostAllies: law.ghostAllies,
    weaponShuffle: law.weaponShuffle,
    shuffleAt: 45 + Math.random() * 30,
    shuffled: false,
    teachEcho: true,
    teachMode: true,
    first60T: 60,
  };
}

/** Layout preferences per front */
export function frontLayoutBias(frontId: FrontId): LayoutId[] {
  switch (frontId) {
    case "peak":
      return ["bridge", "funnel", "lanes", "maze", "alley"];
    case "dunes":
      return ["arena", "islands", "scatter", "courtyard"];
    case "rift":
      return ["ring", "cross", "split_town", "pillars"];
    default:
      return ["courtyard", "pillars", "cross", "arena"];
  }
}

export function pickFrontLayout(
  frontId: FrontId,
  stage: number,
  recent: string[],
  override?: string | null,
): LayoutId {
  const bias = frontLayoutBias(frontId);
  // Prefer front identity; only honor A² override if it fits the front
  if (override && stage % 5 !== 0 && bias.includes(override as LayoutId) && override !== "empty") {
    return override as LayoutId;
  }
  const pool = bias.filter((l) => !recent.includes(l) && l !== "empty");
  const list = pool.length ? pool : bias.filter((l) => l !== "empty");
  return list[Math.abs(stage) % list.length]!;
}

export function frontEnemyMul(frontId: FrontId): { hp: number; dmg: number; speed: number } {
  switch (frontId) {
    case "peak":
      return { hp: 1.06, dmg: 1.04, speed: 0.96 };
    case "dunes":
      return { hp: 0.98, dmg: 1.08, speed: 1.08 };
    case "rift":
      return { hp: 1.1, dmg: 1.1, speed: 1.05 };
    default:
      return { hp: 1, dmg: 1, speed: 1 };
  }
}

export function frontBanner(frontId: FrontId): { title: string; color: string } {
  switch (frontId) {
    case "peak":
      return { title: "PEAK FRONT · tight lanes", color: "#7dd3fc" };
    case "dunes":
      return { title: "DUNE FRONT · kite or die", color: "#fbbf24" };
    case "rift":
      return { title: "RIFT FRONT · hard rules", color: "#c084fc" };
    default:
      return { title: "GREEN FRONT · climb clean", color: "#4ade80" };
  }
}

/** First-60 coach lines */
export function first60Coach(t: number, dashed: boolean, swapped: boolean): string {
  if (t > 50 && !dashed) return "DASH · leave an ECHO that shoots";
  if (t > 35 && dashed && !swapped) return "SWAP WEAPON · each has a MODE";
  if (t > 20) return "Rooms adapt · read the mood chip";
  if (t > 5) return "Clear the room · claim kinetic heat";
  return "";
}

export function weaponSwapJuice(verb: string, color: string): { text: string; color: string } {
  return { text: `MODE · ${verb}`, color };
}
