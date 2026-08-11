/**
 * Stage director — chapter recap + retire-run offers (session structure).
 */
import { chapterForStage } from "../abilities";
import { isBossStage } from "../config";
import { getWeeklyModifier } from "../../lib/monetization/liveops";

export type ChapterRecap = {
  chapter: number;
  name: string;
  stage: number;
  kills: number;
  coins: number;
  bossName: string;
  bonusCoins: number;
  weeklyMul: number;
};

export function buildChapterRecap(p: {
  stage: number;
  kills: number;
  coins: number;
  bossName?: string | null;
  chapterBonus: number;
}): ChapterRecap {
  const ch = chapterForStage(p.stage);
  const weekly = getWeeklyModifier();
  // gold_rush week already in scenarios; use modest clear bonus mul
  const weeklyMul = weekly.id === "horde_gate" || weekly.id === "swarm" ? 1.1 : 1.05;
  return {
    chapter: ch.id,
    name: ch.name,
    stage: p.stage,
    kills: p.kills,
    coins: p.coins,
    bossName: p.bossName ?? "BOSS",
    bonusCoins: Math.round(p.chapterBonus * weeklyMul),
    weeklyMul,
  };
}

export function shouldOfferRetire(stage: number): boolean {
  return isBossStage(stage) && stage >= 5;
}

export function weeklyCoinMul(): number {
  const w = getWeeklyModifier();
  // Featured week coin bias (honest with UI)
  if (w.id === "swarm" || w.id === "horde_gate") return 1.12;
  if (w.id === "glass_war") return 1.08;
  return 1.05;
}
