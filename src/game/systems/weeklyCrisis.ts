/**
 * Weekly Crisis — rule rewrites (Surface P1) not just HP pads
 */
import { getWeeklyModifier } from "../../lib/monetization/liveops";
import { weeklyRuleRewrite, type RuleRewrite } from "./surfacePassP012";

export type CrisisRules = {
  id: string;
  label: string;
  blurb: string;
  enemyHpMul: number;
  enemyDmgMul: number;
  playerFireMul: number;
  coinMul: number;
  swarmMul: number;
  eliteBias: number;
  color: string;
  rewardBonus: number;
  /** Surface P1: gameplay law */
  rewrite?: RuleRewrite;
};

const BASE: CrisisRules[] = [
  {
    id: "swarm",
    label: "CRISIS · SWARM",
    blurb: "More foes · +coins",
    enemyHpMul: 0.92,
    enemyDmgMul: 0.95,
    playerFireMul: 1.05,
    coinMul: 1.25,
    swarmMul: 1.4,
    eliteBias: 0.05,
    color: "#fbbf24",
    rewardBonus: 40,
  },
  {
    id: "glass_war",
    label: "CRISIS · GLASS",
    blurb: "Everyone dies faster",
    enemyHpMul: 0.78,
    enemyDmgMul: 1.18,
    playerFireMul: 1.12,
    coinMul: 1.15,
    swarmMul: 1.05,
    eliteBias: 0.08,
    color: "#f472b6",
    rewardBonus: 50,
  },
  {
    id: "elite_storm",
    label: "CRISIS · ELITES",
    blurb: "Elite mods more often",
    enemyHpMul: 1.05,
    enemyDmgMul: 1.05,
    playerFireMul: 1,
    coinMul: 1.3,
    swarmMul: 0.95,
    eliteBias: 0.22,
    color: "#c084fc",
    rewardBonus: 60,
  },
  {
    id: "boss_week",
    label: "CRISIS · TITANS",
    blurb: "Boss pressure · rewards up",
    enemyHpMul: 1.08,
    enemyDmgMul: 1.06,
    playerFireMul: 1,
    coinMul: 1.1,
    swarmMul: 1,
    eliteBias: 0.1,
    color: "#ff8a3d",
    rewardBonus: 80,
  },
  {
    id: "speed_run",
    label: "CRISIS · BLITZ",
    blurb: "Faster fire · denser rooms",
    enemyHpMul: 0.95,
    enemyDmgMul: 1.02,
    playerFireMul: 1.15,
    coinMul: 1.1,
    swarmMul: 1.2,
    eliteBias: 0.06,
    color: "#5cf2ff",
    rewardBonus: 45,
  },
];

export function getCrisisRules(): CrisisRules {
  const rewrite = weeklyRuleRewrite();
  const w = getWeeklyModifier();
  const week = new Date().getUTCDay() + new Date().getUTCDate();
  const base = BASE[week % BASE.length]!;
  // Rule rewrite is the hero — stats mild support
  return {
    ...base,
    id: rewrite.id,
    label: rewrite.label,
    blurb: rewrite.blurb,
    color: rewrite.color,
    rewrite,
    // light stat touch so it is not pure HP sponge week
    enemyHpMul: rewrite.fogVision ? 0.95 : base.enemyHpMul,
    coinMul: rewrite.doubleEcho || rewrite.ghostAllies ? 1.2 : base.coinMul,
    playerFireMul: rewrite.weaponShuffle ? 1.08 : base.playerFireMul,
    rewardBonus: base.rewardBonus + 20,
  };
}

export function activeRewrite(): RuleRewrite {
  return weeklyRuleRewrite();
}
