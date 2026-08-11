/**
 * Chapter hub — 5 nodes + boss (session structure for D1).
 * Quick Run — 3 rooms + mini-boss (short return session).
 */
import type { BossId } from "../bosses";
import { bossForStage } from "../bosses";

export type RunMode = "standard" | "quick" | "chapter" | "boss_rush" | "daily" | "practice";

export type HubNodeKind = "fight" | "elite" | "treasure" | "rest" | "boss";

export type HubNode = {
  id: string;
  index: number;
  kind: HubNodeKind;
  /** Absolute stage number when entered */
  stage: number;
  label: string;
  blurb: string;
  color: string;
  cleared: boolean;
  locked: boolean;
  current: boolean;
};

export type HubState = {
  mode: RunMode;
  chapter: number;
  nodes: HubNode[];
  /** index of active / next node */
  cursor: number;
  bossId: BossId;
};

const FIGHT_COLORS = {
  fight: "#5cf2ff",
  elite: "#e879f9",
  treasure: "#ffd166",
  rest: "#3dff9a",
  boss: "#ff4d6d",
} as const;

export function buildChapterHub(chapter: number, baseStage = 1): HubState {
  const bossStage = baseStage + 4;
  const boss = bossForStage(bossStage);
  const kinds: HubNodeKind[] = ["fight", "elite", "treasure", "fight", "boss"];
  const labels = ["Sweep", "Elite", "Vault", "Push", "BOSS"];
  const blurbs = [
    "Clear the street",
    "Hard pack",
    "Loot chest room",
    "Final push",
    boss.name,
  ];
  const nodes: HubNode[] = kinds.map((kind, i) => ({
    id: `ch${chapter}_n${i}`,
    index: i,
    kind,
    stage: baseStage + i,
    label: labels[i]!,
    blurb: blurbs[i]!,
    color: FIGHT_COLORS[kind],
    cleared: false,
    locked: i > 0,
    current: i === 0,
  }));
  return {
    mode: "chapter",
    chapter,
    nodes,
    cursor: 0,
    bossId: boss.id,
  };
}

export function buildQuickRunHub(baseStage = 1): HubState {
  const bossStage = baseStage + 2;
  const boss = bossForStage(bossStage);
  const kinds: HubNodeKind[] = ["fight", "elite", "boss"];
  const labels = ["Room 1", "Room 2", "MINI-BOSS"];
  const blurbs = ["Fast clear", "Pressure", boss.name];
  const nodes: HubNode[] = kinds.map((kind, i) => ({
    id: `qr_n${i}`,
    index: i,
    kind,
    stage: baseStage + i,
    label: labels[i]!,
    blurb: blurbs[i]!,
    color: FIGHT_COLORS[kind],
    cleared: false,
    locked: i > 0,
    current: i === 0,
  }));
  return {
    mode: "quick",
    chapter: 0,
    nodes,
    cursor: 0,
    bossId: boss.id,
  };
}

export function advanceHub(hub: HubState): HubState {
  const nodes = hub.nodes.map((n, i) => {
    if (i === hub.cursor) return { ...n, cleared: true, current: false, locked: false };
    return { ...n, current: false };
  });
  const next = hub.cursor + 1;
  if (next >= nodes.length) {
    return { ...hub, nodes, cursor: next };
  }
  nodes[next] = { ...nodes[next]!, locked: false, current: true };
  return { ...hub, nodes, cursor: next };
}

export function hubComplete(hub: HubState): boolean {
  return hub.cursor >= hub.nodes.length;
}

export function currentHubNode(hub: HubState): HubNode | null {
  return hub.nodes[hub.cursor] ?? null;
}

/** Map hub node kind → engine stage modifiers */
export function hubNodeStageFlags(node: HubNode | null): {
  forceBoss: boolean;
  forceTreasure: boolean;
  forceElite: boolean;
  isRest: boolean;
} {
  if (!node) return { forceBoss: false, forceTreasure: false, forceElite: false, isRest: false };
  return {
    forceBoss: node.kind === "boss",
    forceTreasure: node.kind === "treasure",
    forceElite: node.kind === "elite",
    isRest: node.kind === "rest",
  };
}
