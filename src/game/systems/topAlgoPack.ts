/**
 * Top-chart non-standard algorithms · v3.31
 * Emotional State · Build Fingerprint · A² Novelty · Desire Graph
 * Temporal Contagion · Ghost Economy · Fair-Greed mon
 */
import type { MetaSave, SkinId, WeaponId } from "../types";
import type { LayoutId, ScenarioId, ScenarioDef } from "../scenarios";
import { SCENARIOS } from "../scenarios";
import { SKIN_DEFS, ALL_SKIN_IDS } from "../skins";
import { WEAPON_DEFS } from "../weapons";
import { applyPrestigeToMeta } from "./storeHitP012";

export const TOP_ALGO_PACK = {
  version: "3.31.0",
  systems: [
    "emotional_state",
    "build_fingerprint",
    "anti_autopilot",
    "desire_graph",
    "temporal_contagion",
    "ghost_economy",
    "fair_greed",
  ],
} as const;

/* ═══════════════════════════════════════════════════════════
 * 1. EMOTIONAL STATE MACHINE
 * ═══════════════════════════════════════════════════════════ */

export type EmoState = "flow" | "tilt" | "greed" | "dominance" | "comeback" | "calm";

export interface EmoRuntime {
  state: EmoState;
  stateT: number;
  deathsInWindow: number;
  windowStart: number;
  stagesNoHit: number;
  lastClearSec: number;
  coinsStreak: number;
  reviveUsedThisRun: boolean;
  comebackT: number;
  /** soft taken mul from emo */
  takenMul: number;
  dmgMul: number;
  forceScenario?: ScenarioId;
  forceElite?: boolean;
  banner: string;
  color: string;
}

export function createEmoRuntime(): EmoRuntime {
  return {
    state: "calm",
    stateT: 0,
    deathsInWindow: 0,
    windowStart: 0,
    stagesNoHit: 0,
    lastClearSec: 28,
    coinsStreak: 0,
    reviveUsedThisRun: false,
    comebackT: 0,
    takenMul: 1,
    dmgMul: 1,
    banner: "",
    color: "#94a3b8",
  };
}

export function emoOnStageClear(
  emo: EmoRuntime,
  opts: { clearSec: number; hpRatio: number; coins: number; damageTaken: number },
): EmoRuntime {
  const next = { ...emo };
  next.lastClearSec = opts.clearSec;
  next.stateT = 0;
  if (opts.damageTaken <= 0) next.stagesNoHit += 1;
  else next.stagesNoHit = 0;
  if (opts.hpRatio > 0.7 && opts.coins > 0) next.coinsStreak += 1;
  else next.coinsStreak = Math.max(0, next.coinsStreak - 1);

  // priority: dominance > greed > flow > calm
  if (next.stagesNoHit >= 1 && opts.clearSec < 25) {
    next.state = "dominance";
    next.banner = "DOMINANCE · room counters your pace";
    next.color = "#e879f9";
    next.forceScenario = "twin_rulers";
    next.forceElite = true;
    next.takenMul = 1.06;
    next.dmgMul = 1.05;
  } else if (next.coinsStreak >= 2 && opts.hpRatio > 0.55) {
    next.state = "greed";
    next.banner = "GREED · high-risk vault inbound";
    next.color = "#fbbf24";
    next.forceScenario = "bomb_defuse";
    next.forceElite = false;
    next.takenMul = 1.04;
    next.dmgMul = 1.08;
  } else if (opts.clearSec >= 20 && opts.clearSec <= 38 && opts.hpRatio > 0.45) {
    next.state = "flow";
    next.banner = "FLOW · +1 elite spice";
    next.color = "#34d399";
    next.forceElite = true;
    next.forceScenario = undefined;
    next.takenMul = 1;
    next.dmgMul = 1.03;
  } else {
    next.state = "calm";
    next.banner = "";
    next.color = "#94a3b8";
    next.forceElite = false;
    next.forceScenario = undefined;
    next.takenMul = 1;
    next.dmgMul = 1;
  }
  return next;
}

export function emoOnDeath(emo: EmoRuntime, now: number): EmoRuntime {
  const next = { ...emo };
  if (now - next.windowStart > 180) {
    next.windowStart = now;
    next.deathsInWindow = 0;
  }
  next.deathsInWindow += 1;
  if (next.deathsInWindow >= 2) {
    next.state = "tilt";
    next.banner = "TILT GUARD · softer hits · Assist ready";
    next.color = "#fb7185";
    next.takenMul = 0.88;
    next.dmgMul = 1.05;
    next.forceElite = false;
    next.forceScenario = undefined;
  }
  return next;
}

export function emoOnRevive(emo: EmoRuntime): EmoRuntime {
  return {
    ...emo,
    state: "comeback",
    banner: "COMEBACK · 45s power spike",
    color: "#5cf2ff",
    reviveUsedThisRun: true,
    comebackT: 45,
    takenMul: 0.82,
    dmgMul: 1.18,
    forceElite: false,
  };
}

export function emoTick(emo: EmoRuntime, dt: number): EmoRuntime {
  if (emo.comebackT <= 0 && emo.state !== "comeback") return emo;
  const next = { ...emo, comebackT: Math.max(0, emo.comebackT - dt), stateT: emo.stateT + dt };
  if (next.state === "comeback" && next.comebackT <= 0) {
    next.state = "calm";
    next.banner = "";
    next.takenMul = 1;
    next.dmgMul = 1;
  }
  return next;
}

/* ═══════════════════════════════════════════════════════════
 * 2. BUILD FINGERPRINT → ROOM COMPILER
 * ═══════════════════════════════════════════════════════════ */

export interface BuildFingerprint {
  weaponFamily: string;
  avgRange: number;
  moveKm: number;
  dashRate: number;
  orbitHeavy: number;
  critRate: number;
  distBucket: "close" | "mid" | "far";
  hash: string;
}

export function emptyFingerprint(): BuildFingerprint {
  return {
    weaponFamily: "pulse",
    avgRange: 0.5,
    moveKm: 0,
    dashRate: 0,
    orbitHeavy: 0,
    critRate: 0,
    distBucket: "mid",
    hash: "0",
  };
}

export function sampleFingerprint(input: {
  weaponId: string;
  moveSpd: number;
  dashed: boolean;
  orbits: number;
  critChance: number;
  distToNearest: number;
  dt: number;
  prev: BuildFingerprint;
}): BuildFingerprint {
  const w = WEAPON_DEFS[input.weaponId as WeaponId];
  const family = (w as { family?: string })?.family || (w as { id?: string })?.id?.split("_")[0] || "pulse";
  const rangeHint = (w as { range?: number })?.range ?? 1;
  const dist = input.distToNearest;
  const distBucket: BuildFingerprint["distBucket"] =
    dist < 120 ? "close" : dist > 260 ? "far" : "mid";
  const a = 0.92;
  const moveKm = input.prev.moveKm * a + input.moveSpd * input.dt * (1 - a);
  const dashRate = input.prev.dashRate * a + (input.dashed ? 1 : 0) * (1 - a);
  const orbitHeavy = input.prev.orbitHeavy * a + (input.orbits > 0 ? 1 : 0) * (1 - a);
  const critRate = input.prev.critRate * a + input.critChance * (1 - a);
  const avgRange = input.prev.avgRange * a + Math.min(1, rangeHint / 400) * (1 - a);
  const hash = [
    family.slice(0, 4),
    distBucket[0],
    Math.round(dashRate * 10),
    Math.round(orbitHeavy * 10),
  ].join("");
  return {
    weaponFamily: family,
    avgRange,
    moveKm,
    dashRate,
    orbitHeavy,
    critRate,
    distBucket,
    hash,
  };
}

/** Compile counter-constraints for next room */
export function compileRoomBias(fp: BuildFingerprint): {
  preferLayouts: LayoutId[];
  preferScenarios: ScenarioId[];
  avoidScenarios: ScenarioId[];
  reason: string;
} {
  const preferLayouts: LayoutId[] = [];
  const preferScenarios: ScenarioId[] = [];
  const avoidScenarios: ScenarioId[] = [];
  let reason = "Balanced room";

  if (fp.dashRate > 0.25) {
    preferLayouts.push("maze", "funnel", "bridge");
    preferScenarios.push("iron_curtain", "fog_of_war");
    reason = "Counters high dash";
  }
  if (fp.distBucket === "far" || fp.avgRange > 0.6) {
    preferLayouts.push("alley", "split_town");
    preferScenarios.push("ambush", "assassin_guild");
    reason = "Closes sniper spacing";
  }
  if (fp.distBucket === "close") {
    preferLayouts.push("arena", "islands", "scatter");
    preferScenarios.push("sniper_nest", "open_field");
    reason = "Punishes brawling";
  }
  if (fp.orbitHeavy > 0.4) {
    preferScenarios.push("bullet_waltz", "elemental_storm");
    preferLayouts.push("ring", "courtyard");
    reason = "Stress-tests orbits";
  }
  if (fp.weaponFamily.includes("shot") || fp.weaponFamily.includes("spray")) {
    preferLayouts.push("lanes", "bridge");
    preferScenarios.push("fortress");
  }
  // defaults
  if (!preferLayouts.length) preferLayouts.push("pillars", "cross");
  if (!preferScenarios.length) preferScenarios.push("swarm", "elite_hunt");
  return { preferLayouts, preferScenarios, avoidScenarios, reason };
}

/* ═══════════════════════════════════════════════════════════
 * 3. A² ANTI-AUTOPILOT NOVELTY
 * ═══════════════════════════════════════════════════════════ */

export function noveltyScore(input: {
  layout: string;
  scenarioId: string;
  recentLayouts: string[];
  recentScenarios: string[];
  eliteMods: string[];
  recentMods: string[];
}): number {
  const layoutEntropy = input.recentLayouts.includes(input.layout) ? 0.15 : 0.9;
  const scenSet = new Set(input.recentScenarios);
  const scenNovel = scenSet.has(input.scenarioId) ? 0.2 : 0.85;
  const modNovel =
    input.eliteMods.length === 0
      ? 0.4
      : input.eliteMods.some((m) => !input.recentMods.includes(m))
        ? 0.9
        : 0.25;
  return 0.4 * layoutEntropy + 0.35 * scenNovel + 0.25 * modNovel;
}

export function enforceNoveltyFloor(input: {
  layout: LayoutId;
  scenario: ScenarioDef;
  recentLayouts: string[];
  recentScenarios: string[];
  fpBias: ReturnType<typeof compileRoomBias>;
  emo: EmoRuntime;
  stage: number;
}): { layout: LayoutId; scenario: ScenarioDef; novelty: number; forced: boolean; reason: string } {
  let layout = input.layout;
  let scenario = input.scenario;
  let forced = false;
  let reason = "";

  // emo force first
  if (input.emo.forceScenario && SCENARIOS[input.emo.forceScenario] && input.stage % 5 !== 0 && input.stage % 3 !== 0) {
    scenario = SCENARIOS[input.emo.forceScenario]!;
    forced = true;
    reason = `emo:${input.emo.state}`;
  }

  let score = noveltyScore({
    layout,
    scenarioId: scenario.id,
    recentLayouts: input.recentLayouts,
    recentScenarios: input.recentScenarios,
    eliteMods: [],
    recentMods: [],
  });

  if (score < 0.42 && input.stage > 1 && input.stage % 5 !== 0) {
    // force from fingerprint prefer or pool
    const pool = input.fpBias.preferScenarios.filter((id) => SCENARIOS[id] && !input.recentScenarios.includes(id));
    const pick = pool[0] || input.fpBias.preferScenarios[0];
    if (pick && SCENARIOS[pick] && !SCENARIOS[pick]!.isBoss && !SCENARIOS[pick]!.isTreasure) {
      scenario = SCENARIOS[pick]!;
      forced = true;
      reason = reason || `A2:${input.fpBias.reason}`;
    }
    const layPool = input.fpBias.preferLayouts.filter((l) => !input.recentLayouts.includes(l));
    if (layPool[0]) {
      layout = layPool[0]!;
      forced = true;
    }
    score = noveltyScore({
      layout,
      scenarioId: scenario.id,
      recentLayouts: input.recentLayouts,
      recentScenarios: input.recentScenarios,
      eliteMods: [],
      recentMods: [],
    });
  }

  return { layout, scenario, novelty: score, forced, reason: reason || input.fpBias.reason };
}

/* ═══════════════════════════════════════════════════════════
 * 4. DESIRE GRAPH SHOP
 * ═══════════════════════════════════════════════════════════ */

export function desireScore(
  skinId: SkinId,
  meta: MetaSave,
  opts?: { seasonSkin?: SkinId; gender?: "male" | "female" },
): number {
  const def = SKIN_DEFS[skinId];
  if (!def) return -1;
  if ((meta.unlockedSkins || []).includes(skinId)) return -0.5;
  let s = 0;
  // scarcity
  if (def.currency === "iap") s += 0.35;
  else if (def.currency === "gems") s += 0.28;
  else if (def.currency === "coins") s += 0.18;
  else s += 0.08;
  // gender fit
  const g = opts?.gender || (String(meta.skin).startsWith("female") ? "female" : "male");
  if (def.gender === g) s += 0.25;
  else s -= 0.15;
  // season
  if (opts?.seasonSkin === skinId) s += 0.3;
  // complement chrome (different accent family)
  const cur = SKIN_DEFS[meta.skin as SkinId];
  if (cur && def.accent !== cur.accent) s += 0.12;
  // free ladder boost for street
  if (def.currency === "free") s += 0.2;
  // owned set partial
  const ownedGender = (meta.unlockedSkins || []).filter((id) => SKIN_DEFS[id]?.gender === def.gender).length;
  if (ownedGender >= 2 && def.currency !== "free") s += 0.08;
  return s;
}

export function topDesireCards(
  meta: MetaSave,
  n = 3,
  opts?: { seasonSkin?: SkinId },
): { id: SkinId; score: number; reason: string }[] {
  const g = String(meta.skin).startsWith("female") ? "female" : "male";
  const scored = ALL_SKIN_IDS.map((id) => {
    const score = desireScore(id, meta, { ...opts, gender: g });
    const def = SKIN_DEFS[id];
    let reason = "For you";
    if (opts?.seasonSkin === id) reason = "Season drop";
    else if (def?.currency === "free") reason = "Free ladder";
    else if (def?.currency === "iap") reason = "Status look";
    else if (def?.gender === g) reason = "Matches pilot";
    return { id, score, reason };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, n);
}

/* ═══════════════════════════════════════════════════════════
 * 5. TEMPORAL CONTAGION (echoes)
 * ═══════════════════════════════════════════════════════════ */

export type EchoKind = "trail_trial" | "story_beat" | "weapon_chrome" | "coin_burst";

export interface EchoNode {
  id: string;
  kind: EchoKind;
  plantedAt: number;
  ripeAt: number;
  claimed: boolean;
  label: string;
  reward: string;
}

const ECHO_KEY = "revoxel-echoes-v1";

export function loadEchoes(): EchoNode[] {
  try {
    const raw = localStorage.getItem(ECHO_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as EchoNode[];
  } catch {
    return [];
  }
}

export function saveEchoes(list: EchoNode[]): void {
  try {
    localStorage.setItem(ECHO_KEY, JSON.stringify(list.slice(-8)));
  } catch {
    /* */
  }
}

export function plantEcho(opts: {
  stagesCleared: number;
  emo: EmoState;
  now?: number;
}): EchoNode | null {
  if (opts.stagesCleared < 3) return null;
  const now = opts.now ?? Date.now();
  const hours = 6 + Math.floor(Math.random() * 9); // 6–14h
  const kinds: EchoKind[] =
    opts.emo === "greed"
      ? ["coin_burst", "weapon_chrome"]
      : opts.emo === "dominance"
        ? ["trail_trial", "story_beat"]
        : ["story_beat", "trail_trial", "weapon_chrome", "coin_burst"];
  const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
  const labels: Record<EchoKind, string> = {
    trail_trial: "Trail trial ripening",
    story_beat: "Story echo ripening",
    weapon_chrome: "Chrome trial ripening",
    coin_burst: "Coin echo ripening",
  };
  const rewards: Record<EchoKind, string> = {
    trail_trial: "Free trail aura 1 run",
    story_beat: "+1 story chip pack",
    weapon_chrome: "Weapon chrome flash",
    coin_burst: "+80 bank coins",
  };
  const node: EchoNode = {
    id: `echo_${now}_${kind}`,
    kind,
    plantedAt: now,
    ripeAt: now + hours * 3600_000,
    claimed: false,
    label: labels[kind],
    reward: rewards[kind],
  };
  const list = loadEchoes().filter((e) => !e.claimed);
  list.push(node);
  saveEchoes(list);
  return node;
}

export function ripeEchoes(now = Date.now()): EchoNode[] {
  return loadEchoes().filter((e) => !e.claimed && e.ripeAt <= now);
}

export function pendingEchoes(now = Date.now()): EchoNode[] {
  return loadEchoes().filter((e) => !e.claimed && e.ripeAt > now);
}

export function claimEcho(id: string, meta: MetaSave): { ok: boolean; meta: MetaSave; toast: string } {
  const list = loadEchoes();
  const e = list.find((x) => x.id === id);
  if (!e || e.claimed) return { ok: false, meta, toast: "Echo gone" };
  if (Date.now() < e.ripeAt) return { ok: false, meta, toast: "Still ripening" };
  e.claimed = true;
  saveEchoes(list);
  let next = { ...meta };
  let toast = e.reward;
  if (e.kind === "coin_burst") {
    next.bankCoins = (next.bankCoins || 0) + 80;
    toast = "+80 coins from Echo";
  } else if (e.kind === "trail_trial") {
    next.trailAura = next.trailAura || "cyan";
    toast = "Trail trial equipped";
  } else if (e.kind === "weapon_chrome") {
    next.gems = (next.gems || 0) + 5;
    toast = "Chrome flash · +5 gems";
  } else {
    next.bankCoins = (next.bankCoins || 0) + 40;
    toast = "Story echo · +40 coins";
  }
  next = applyPrestigeToMeta(next);
  return { ok: true, meta: next, toast };
}

export function echoEta(e: EchoNode, now = Date.now()): string {
  const ms = Math.max(0, e.ripeAt - now);
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60_000);
  if (ms <= 0) return "READY";
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/* ═══════════════════════════════════════════════════════════
 * 6. GHOST ECONOMY
 * ═══════════════════════════════════════════════════════════ */

export interface DeathGhost {
  x: number;
  y: number;
  stage: number;
  label: string;
  age: number;
}

const GHOST_KEY = "revoxel-ghosts-v1";

export function loadGhosts(): DeathGhost[] {
  try {
    const raw = localStorage.getItem(GHOST_KEY);
    return raw ? (JSON.parse(raw) as DeathGhost[]) : [];
  } catch {
    return [];
  }
}

export function saveGhosts(g: DeathGhost[]): void {
  try {
    localStorage.setItem(GHOST_KEY, JSON.stringify(g.slice(-24)));
  } catch {
    /* */
  }
}

export function recordDeathGhost(input: {
  x: number;
  y: number;
  stage: number;
  killer: string;
}): void {
  const g = loadGhosts();
  g.push({
    x: input.x,
    y: input.y,
    stage: input.stage,
    label: input.killer || "foe",
    age: Date.now(),
  });
  saveGhosts(g);
}

/** Ghosts for current stage + synthetic from seed */
export function ghostsForStage(stage: number, roomW: number, roomH: number, runSeed: number): DeathGhost[] {
  const real = loadGhosts().filter((g) => Math.abs(g.stage - stage) <= 1).slice(-5);
  // synthetic rivals
  const synth: DeathGhost[] = [];
  let s = (runSeed + stage * 9973) >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = 0; i < 3; i++) {
    synth.push({
      x: 80 + rnd() * (roomW - 160),
      y: 120 + rnd() * (roomH - 280),
      stage,
      label: ["sniper", "elite", "boss", "swarm"][Math.floor(rnd() * 4)]!,
      age: 0,
    });
  }
  return [...real, ...synth].slice(0, 8);
}

/* ═══════════════════════════════════════════════════════════
 * 7. FAIR-GREED MON GATE
 * ═══════════════════════════════════════════════════════════ */

export interface FairGreed {
  fair: number;
  greed: number;
}

const FG_KEY = "revoxel-fair-greed-v1";

export function loadFairGreed(): FairGreed {
  try {
    const raw = localStorage.getItem(FG_KEY);
    if (raw) return JSON.parse(raw) as FairGreed;
  } catch {
    /* */
  }
  return { fair: 40, greed: 10 };
}

export function saveFairGreed(fg: FairGreed): void {
  try {
    localStorage.setItem(FG_KEY, JSON.stringify(fg));
  } catch {
    /* */
  }
}

export function fairGreedOnPlay(fg: FairGreed, minutes: number): FairGreed {
  return {
    fair: Math.min(100, fg.fair + minutes * 4 + 2),
    greed: Math.max(0, fg.greed - 1),
  };
}

export function fairGreedOnShopDwell(fg: FairGreed, sec: number): FairGreed {
  return {
    fair: fg.fair,
    greed: Math.min(100, fg.greed + sec * 0.8),
  };
}

export function fairGreedOnIapView(fg: FairGreed): FairGreed {
  return { fair: fg.fair, greed: Math.min(100, fg.greed + 12) };
}

export function fairGreedOnTilt(fg: FairGreed): FairGreed {
  return { fair: Math.max(0, fg.fair - 8), greed: Math.max(0, fg.greed - 15) };
}

/** Only flash IAP when fair is healthy */
export function canShowHardOffer(fg: FairGreed): boolean {
  return fg.fair >= 35 && fg.greed >= 25;
}

export function monOfferBias(fg: FairGreed): "hide_iap" | "soft_only" | "flash_iap" {
  if (fg.fair < 30) return "hide_iap";
  if (canShowHardOffer(fg)) return "flash_iap";
  return "soft_only";
}

/* ═══════════════════════════════════════════════════════════
 * MARKOV STORY CHIP (bonus micro-narrative)
 * ═══════════════════════════════════════════════════════════ */

type StoryMood = "calm" | "tension" | "climax" | "relief" | "twist";

const STORY_LINES: Record<StoryMood, string[]> = {
  calm: ["Radio static. Meadow holds breath.", "Boots on dirt. Quiet for now."],
  tension: ["Something shifted behind cover.", "Scope glint. Don't trust open ground."],
  climax: ["The ground answers back.", "Name the threat. End it."],
  relief: ["Pulse slows. Loot hums.", "Clear air. For a second."],
  twist: ["Choir goes silent. Something else listens.", "Victory tastes like bait."],
};

export function markovStoryChip(input: {
  emo: EmoState;
  isBoss: boolean;
  noHit: boolean;
  clearFast: boolean;
  prev?: StoryMood;
}): { mood: StoryMood; line: string } {
  let mood: StoryMood = "calm";
  if (input.isBoss) mood = "climax";
  else if (input.emo === "tilt") mood = "tension";
  else if (input.emo === "dominance" || input.noHit) mood = "twist";
  else if (input.emo === "greed") mood = "tension";
  else if (input.clearFast) mood = "relief";
  else if (input.emo === "flow") mood = "calm";
  else mood = input.prev === "climax" ? "relief" : "tension";
  const lines = STORY_LINES[mood];
  const line = lines[Math.floor(Math.random() * lines.length)]!;
  return { mood, line };
}
