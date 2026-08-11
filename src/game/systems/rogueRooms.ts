/**
 * Rogue room events — merchant / shrine / elite challenge (audit P2).
 * Scenario-driven micro-stories between combat rooms.
 */
export type RogueEventId = "merchant" | "shrine" | "elite_challenge" | "none";

export type RogueEvent = {
  id: RogueEventId;
  title: string;
  blurb: string;
  color: string;
  /** coins offered */
  coinReward?: number;
  healPct?: number;
  /** temporary dmg buff next stage */
  nextStageDmgMul?: number;
  /** force elite-heavy spawns */
  eliteBias?: boolean;
};

export const ROGUE_EVENTS: Record<Exclude<RogueEventId, "none">, RogueEvent> = {
  merchant: {
    id: "merchant",
    title: "SUPPLY MERCHANT",
    blurb: "Trade risk for coins — vault-light combat",
    color: "#ffd166",
    coinReward: 40,
    nextStageDmgMul: 1,
  },
  shrine: {
    id: "shrine",
    title: "HEALING SHRINE",
    blurb: "Sacred pool · heal and press on",
    color: "#3dff9a",
    healPct: 0.28,
  },
  elite_challenge: {
    id: "elite_challenge",
    title: "ELITE CHALLENGE",
    blurb: "Hard fight · better loot",
    color: "#e85d8c",
    eliteBias: true,
    coinReward: 55,
  },
};

/** Stages that inject rogue flavor (not boss, not first) */
export function rogueEventForStage(stage: number): RogueEventId {
  if (stage <= 1 || stage % 5 === 0) return "none";
  if (stage % 7 === 0) return "shrine";
  if (stage % 4 === 0) return "elite_challenge";
  if (stage % 6 === 0) return "merchant";
  return "none";
}

export function getRogueEvent(id: RogueEventId): RogueEvent | null {
  if (id === "none") return null;
  return ROGUE_EVENTS[id];
}
