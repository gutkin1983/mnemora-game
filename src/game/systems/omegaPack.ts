/**
 * Sprint Ω · MNEMORA v3.50.0
 * 1 Death Ecology · 3 Weapon Personality Graph · 5 Museum of Almost
 * R4 Style Classifier · R5 Drama Score · Silence Beats
 * Additive — zero P2W, loop-safe.
 */
import { track } from "../../lib/analytics";
import type { MetaSave, WeaponId } from "../types";
import { memoryDirectorPlan, type MemoryFocus, type StagePlan } from "./reactorsR2R3R1";
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";

export const OMEGA = {
  version: "3.50.0",
  items: [
    "death_ecology",
    "weapon_graph",
    "museum_almost",
    "r4_style",
    "r5_drama",
    "silence_beats",
  ] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * R4 · Style Classifier
 * ═══════════════════════════════════════════════════════════ */

export type PlayerStyle = "rusher" | "kiter" | "dasher" | "greedy" | "balanced";

export type StyleSignals = {
  avgDashPerStage: number;
  avgDamageTaken: number;
  avgClearSec: number;
  avgHpEnd: number;
  killPace: number; // kills / sec proxy
  coinGreed: number; // coins left on ground bias 0..1
};

export type StyleProfile = {
  style: PlayerStyle;
  confidence: number; // 0..1
  scores: Record<PlayerStyle, number>;
  blurb: string;
  accent: string;
};

const STYLE_LS = "mnemora_style_profile_v1";

export function classifyStyle(sig: StyleSignals): StyleProfile {
  const scores: Record<PlayerStyle, number> = {
    rusher: 0,
    kiter: 0,
    dasher: 0,
    greedy: 0,
    balanced: 0.35,
  };

  // Dash heavy
  if (sig.avgDashPerStage >= 3) scores.dasher += 1.4;
  else if (sig.avgDashPerStage >= 1.5) scores.dasher += 0.7;

  // Fast clear + high HP = rusher
  if (sig.avgClearSec > 0 && sig.avgClearSec < 22 && sig.avgHpEnd > 0.55) scores.rusher += 1.3;
  if (sig.killPace > 0.45) scores.rusher += 0.6;

  // Low taken + longer clear = kiter
  if (sig.avgDamageTaken < 40 && sig.avgClearSec > 28) scores.kiter += 1.2;
  if (sig.avgHpEnd > 0.75 && sig.avgDashPerStage < 1.2) scores.kiter += 0.5;

  // Greedy: high clear time with high HP but low dashes (looting / slow)
  if (sig.coinGreed > 0.4 || (sig.avgClearSec > 40 && sig.avgHpEnd > 0.6)) scores.greedy += 1.0;

  // Normalize pick
  let best: PlayerStyle = "balanced";
  let bestV = -1;
  (Object.keys(scores) as PlayerStyle[]).forEach((k) => {
    if (scores[k] > bestV) {
      bestV = scores[k];
      best = k;
    }
  });
  const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const confidence = Math.min(1, bestV / (total * 0.45));

  const meta: Record<PlayerStyle, { blurb: string; accent: string }> = {
    rusher: { blurb: "You melt rooms. Threat rises to match.", accent: "#f87171" },
    kiter: { blurb: "Patient lanes. Snipers and rings remember.", accent: "#7dd3fc" },
    dasher: { blurb: "Echo blood. Ghosts follow your path.", accent: "#3dd9d4" },
    greedy: { blurb: "You linger for loot. Packs punish delay.", accent: "#ffd166" },
    balanced: { blurb: "No dominant habit yet. The run watches.", accent: "#a78bfa" },
  };

  return {
    style: best,
    confidence: Math.round(confidence * 100) / 100,
    scores,
    blurb: meta[best].blurb,
    accent: meta[best].accent,
  };
}

export function saveStyleProfile(p: StyleProfile): void {
  try {
    localStorage.setItem(STYLE_LS, JSON.stringify(p));
  } catch {
    /* */
  }
}

export function loadStyleProfile(): StyleProfile | null {
  try {
    const raw = localStorage.getItem(STYLE_LS);
    return raw ? (JSON.parse(raw) as StyleProfile) : null;
  } catch {
    return null;
  }
}

export function styleFromThreatSamples(
  samples: Array<{
    clearSec: number;
    damageTaken: number;
    dashes: number;
    kills: number;
    hpRatioEnd: number;
    died?: boolean;
  }>,
): StyleProfile {
  const live = samples.filter((s) => !s.died);
  const n = Math.max(1, live.length || samples.length);
  const use = live.length ? live : samples;
  const sig: StyleSignals = {
    avgDashPerStage: use.reduce((a, s) => a + s.dashes, 0) / n,
    avgDamageTaken: use.reduce((a, s) => a + s.damageTaken, 0) / n,
    avgClearSec: use.reduce((a, s) => a + s.clearSec, 0) / n,
    avgHpEnd: use.reduce((a, s) => a + (s.hpRatioEnd || 0), 0) / n,
    killPace: use.reduce((a, s) => a + s.kills / Math.max(8, s.clearSec), 0) / n,
    coinGreed: 0.2,
  };
  const p = classifyStyle(sig);
  saveStyleProfile(p);
  track("style_classify", { style: p.style, conf: p.confidence });
  return p;
}

/** Bias stage plan from style */
export function applyStyleToPlan(plan: StagePlan, style: PlayerStyle | null): StagePlan {
  if (!style || style === "balanced") return plan;
  const next = { ...plan };
  if (style === "dasher") {
    next.swarmBias = Math.min(0.7, next.swarmBias + 0.2);
    if (plan.focus === "balanced") {
      next.focus = "echo_dash";
      next.title = "STYLE · DASHER";
      next.blurb = "Packs for ghost lanes";
      next.accent = "#3dd9d4";
    }
  } else if (style === "kiter") {
    next.sniperBias = Math.min(0.7, next.sniperBias + 0.25);
    if (plan.focus === "balanced") {
      next.focus = "sniper_lane";
      next.title = "STYLE · KITER";
      next.blurb = "Long pressure · close the gap";
      next.accent = "#7dd3fc";
    }
  } else if (style === "rusher") {
    next.eliteBias = Math.min(0.65, next.eliteBias + 0.2);
    if (plan.focus === "balanced") {
      next.focus = "elite_focus";
      next.title = "STYLE · RUSHER";
      next.blurb = "Elites check your greed";
      next.accent = "#f87171";
    }
  } else if (style === "greedy") {
    next.swarmBias = Math.min(0.6, next.swarmBias + 0.15);
    next.eliteBias = Math.min(0.5, next.eliteBias + 0.1);
  }
  return next;
}

/* ═══════════════════════════════════════════════════════════
 * R5 · Drama Score
 * ═══════════════════════════════════════════════════════════ */

export type DramaEvent =
  | { kind: "near_death"; t: number; hpRatio: number }
  | { kind: "multi_echo"; t: number; kills: number }
  | { kind: "boss_teach"; t: number }
  | { kind: "second_wind"; t: number }
  | { kind: "clutch_kill"; t: number }
  | { kind: "no_hit_clear"; t: number };

export type DramaState = {
  score: number;
  peak: number;
  events: DramaEvent[];
  lastLabel: string;
};

export function createDrama(): DramaState {
  return { score: 0, peak: 0, events: [], lastLabel: "" };
}

export function pushDrama(d: DramaState, e: DramaEvent): DramaState {
  const events = [...d.events, e].slice(-24);
  let add = 0;
  let label = d.lastLabel;
  switch (e.kind) {
    case "near_death":
      add = e.hpRatio < 0.12 ? 28 : 16;
      label = "NEAR DEATH";
      break;
    case "multi_echo":
      add = Math.min(40, 8 + e.kills * 4);
      label = `ECHO ×${e.kills}`;
      break;
    case "boss_teach":
      add = 10;
      label = "BOSS BREATH";
      break;
    case "second_wind":
      add = 22;
      label = "SECOND WIND";
      break;
    case "clutch_kill":
      add = 12;
      label = "CLUTCH";
      break;
    case "no_hit_clear":
      add = 18;
      label = "GHOST CLEAR";
      break;
  }
  const score = Math.min(100, d.score * 0.92 + add);
  const peak = Math.max(d.peak, score);
  return { score, peak, events, lastLabel: label };
}

export function dramaRoomBias(score: number): {
  eliteBoost: number;
  densityBoost: number;
  label: string;
} {
  // High drama → slightly denser, more elite (cinematic pressure)
  // Low drama → inject a spike chance next room
  if (score >= 55) {
    return { eliteBoost: 1.2, densityBoost: 1.08, label: "DRAMA HIGH" };
  }
  if (score <= 15) {
    return { eliteBoost: 1.15, densityBoost: 1.05, label: "DRAMA SEEK" };
  }
  return { eliteBoost: 1, densityBoost: 1, label: "DRAMA STEADY" };
}

/* ═══════════════════════════════════════════════════════════
 * 1 · Death Ecology
 * ═══════════════════════════════════════════════════════════ */

export type EcoKind = "scoped" | "swarm" | "elite" | "boss" | "hazard" | "echo" | "other";

export type EcoNode = {
  id: string;
  kind: EcoKind;
  stage: number;
  x: number; // 0..1 map
  y: number;
  count: number;
  lastAt: number;
  color: string;
  label: string;
};

const ECO_LS = "mnemora_death_ecology_v1";

const ECO_META: Record<EcoKind, { color: string; label: string }> = {
  scoped: { color: "#fde047", label: "Scoped" },
  swarm: { color: "#a3e635", label: "Swarm" },
  elite: { color: "#fb923c", label: "Elite" },
  boss: { color: "#f43f5e", label: "Boss" },
  hazard: { color: "#f97316", label: "Hazard" },
  echo: { color: "#3dd9d4", label: "Echo" },
  other: { color: "#a78bfa", label: "Scar" },
};

export function ecoKindFromDeath(killer: string, isBoss: boolean, scar?: string): EcoKind {
  const k = (killer || scar || "").toLowerCase();
  if (isBoss || /boss|overlord|titan/.test(k)) return "boss";
  if (/sniper|scope|rail/.test(k)) return "scoped";
  if (/swarm|runner|pack|overrun/.test(k)) return "swarm";
  if (/elite|marked|champion/.test(k)) return "elite";
  if (/hazard|burn|lava|trap/.test(k)) return "hazard";
  if (/echo/.test(k)) return "echo";
  return "other";
}

export function loadEcology(): EcoNode[] {
  try {
    const raw = localStorage.getItem(ECO_LS);
    return raw ? (JSON.parse(raw) as EcoNode[]) : [];
  } catch {
    return [];
  }
}

export function saveEcology(nodes: EcoNode[]): void {
  try {
    localStorage.setItem(ECO_LS, JSON.stringify(nodes.slice(-40)));
  } catch {
    /* */
  }
}

export function plantDeathNode(opts: {
  killer: string;
  stage: number;
  isBoss: boolean;
  scar?: string;
}): EcoNode[] {
  const kind = ecoKindFromDeath(opts.killer, opts.isBoss, opts.scar);
  const meta = ECO_META[kind];
  const nodes = loadEcology();
  // cluster near existing same kind
  const existing = nodes.find((n) => n.kind === kind && Math.abs(n.stage - opts.stage) <= 2);
  if (existing) {
    existing.count += 1;
    existing.lastAt = Date.now();
    existing.stage = opts.stage;
  } else {
    const angle = (nodes.length * 2.4) % (Math.PI * 2);
    const r = 0.22 + (opts.stage % 7) * 0.04;
    nodes.push({
      id: `eco_${kind}_${Date.now()}`,
      kind,
      stage: opts.stage,
      x: 0.5 + Math.cos(angle) * r,
      y: 0.5 + Math.sin(angle) * r * 0.85,
      count: 1,
      lastAt: Date.now(),
      color: meta.color,
      label: meta.label,
    });
  }
  saveEcology(nodes);
  track("death_ecology_plant", { kind, stage: opts.stage });
  return nodes;
}

export function ecologySummary(nodes?: EcoNode[]): string {
  const list = nodes || loadEcology();
  if (!list.length) return "No deaths etched · the map is quiet";
  const top = [...list].sort((a, b) => b.count - a.count)[0]!;
  return `${list.length} biomes · dominant ${top.label} ×${top.count}`;
}

/* ═══════════════════════════════════════════════════════════
 * 3 · Weapon Personality Graph
 * ═══════════════════════════════════════════════════════════ */

export type WeaponAffinity = {
  weapon: string;
  loves: string[]; // enemy roles
  hates: string[];
  verb: string;
  tip: string;
  color: string;
};

/** Soft match by weapon id keywords */
export function weaponAffinity(weaponId: string): WeaponAffinity {
  const id = (weaponId || "").toLowerCase();
  if (/cryo|ice|frost/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["runner", "swarmling", "elite"],
      hates: ["sniper", "drone"],
      verb: "LOCK",
      tip: "Cryo melts packs · weak vs long lanes",
      color: "#7dd3fc",
    };
  }
  if (/rail|cannon|pierce|pulse_rail/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["sniper", "brute", "boss"],
      hates: ["swarmling", "runner"],
      verb: "BEAM",
      tip: "Rails punish singles · swarm overwhelms",
      color: "#c4b5fd",
    };
  }
  if (/vulcan|smg|spray|twin/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["swarmling", "runner", "drone"],
      hates: ["brute", "elite"],
      verb: "SPRAY",
      tip: "Spray clears fodder · elites shrug",
      color: "#fbbf24",
    };
  }
  if (/shard|shotgun|blast/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["elite", "brute", "assassin"],
      hates: ["sniper", "drone"],
      verb: "BLAST",
      tip: "Point blank · don't duel snipers",
      color: "#fb7185",
    };
  }
  if (/storm|bow|arc/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["drone", "sniper", "shooter"],
      hates: ["brute"],
      verb: "ARC",
      tip: "Arcs love air · brutes walk through",
      color: "#fde047",
    };
  }
  if (/plasma|orb|nova/.test(id)) {
    return {
      weapon: weaponId,
      loves: ["swarmling", "elite", "boss"],
      hates: ["assassin"],
      verb: "NOVA",
      tip: "Nova zones · assassins slip out",
      color: "#e879f9",
    };
  }
  return {
    weapon: weaponId,
    loves: ["runner", "shooter"],
    hates: ["elite"],
    verb: "FIRE",
    tip: "Generalist · learn room rhythm",
    color: "#3dd9d4",
  };
}

/** Adjust kind weights using weapon loves/hates + optional drama */
export function weaponGraphBiasKinds(
  kinds: string[],
  weaponId: string,
  rng: () => number,
): string[] {
  const aff = weaponAffinity(weaponId);
  const out = [...kinds];
  // 30% chance to inject a "love" check enemy (counterplay teaching)
  if (aff.hates.length && rng() < 0.28) {
    const hate = aff.hates[Math.floor(rng() * aff.hates.length)]!;
    if (out.length > 2) out[Math.floor(rng() * out.length)] = hate;
  }
  // 25% inject love target for fantasy payoff
  if (aff.loves.length && rng() < 0.25) {
    const love = aff.loves[Math.floor(rng() * aff.loves.length)]!;
    out.push(love);
  }
  return out;
}

/* ═══════════════════════════════════════════════════════════
 * 5 · Museum of Almost
 * ═══════════════════════════════════════════════════════════ */

export type AlmostEntry = {
  id: string;
  kind: "near_death_clear" | "echo_frenzy" | "second_wind" | "boss_1hp" | "no_hit";
  stage: number;
  label: string;
  detail: string;
  at: number;
  score: number;
};

const MUSEUM_LS = "mnemora_museum_almost_v1";

export function loadMuseum(): AlmostEntry[] {
  try {
    const raw = localStorage.getItem(MUSEUM_LS);
    return raw ? (JSON.parse(raw) as AlmostEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveMuseum(list: AlmostEntry[]): void {
  try {
    localStorage.setItem(MUSEUM_LS, JSON.stringify(list.slice(-30)));
  } catch {
    /* */
  }
}

export function exhibitAlmost(e: Omit<AlmostEntry, "id" | "at">): AlmostEntry[] {
  const list = loadMuseum();
  const entry: AlmostEntry = {
    ...e,
    id: `alm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
  };
  // de-dupe similar recent
  if (list.some((x) => x.kind === e.kind && x.stage === e.stage && Date.now() - x.at < 60000)) {
    return list;
  }
  list.push(entry);
  saveMuseum(list);
  track("museum_almost", { kind: e.kind, stage: e.stage });
  return list;
}

export function paintAlmostCard(e: AlmostEntry): string {
  const W = 900;
  const H = 1100;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#1a1028");
  g.addColorStop(1, "#0c1210");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#e85d8c";
  ctx.font = "800 22px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MUSEUM OF ALMOST", W / 2, 80);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 48px Orbitron, system-ui, sans-serif";
  ctx.fillText(e.label, W / 2, 200);
  ctx.fillStyle = "#8fa096";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText(e.detail, W / 2, 280);
  ctx.fillStyle = "#ffd166";
  ctx.font = "800 120px Orbitron, system-ui, sans-serif";
  ctx.fillText(String(e.score), W / 2, 520);
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText(`${GAME_IDENTITY.title} · Stage ${e.stage}`, W / 2, 900);
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText("Not victory — almost. That's the myth.", W / 2, 980);
  return c.toDataURL("image/png");
}

/* ═══════════════════════════════════════════════════════════
 * Silence Beats
 * ═══════════════════════════════════════════════════════════ */

export type SilenceBeat = {
  active: boolean;
  t: number; // remaining
  total: number;
  reason: "boss" | "elite" | "drama";
};

export function createSilence(): SilenceBeat {
  return { active: false, t: 0, total: 0, reason: "elite" };
}

export function triggerSilence(
  s: SilenceBeat,
  reason: SilenceBeat["reason"],
  sec = 1.15,
): SilenceBeat {
  if (s.active && s.t > 0.2) return s; // don't stack
  track("silence_beat", { reason, sec });
  return { active: true, t: sec, total: sec, reason };
}

export function tickSilence(s: SilenceBeat, dt: number): SilenceBeat {
  if (!s.active) return s;
  const t = s.t - dt;
  if (t <= 0) return { active: false, t: 0, total: s.total, reason: s.reason };
  return { ...s, t };
}

/** Music intensity during silence (near mute) */
export function silenceMusicIntensity(s: SilenceBeat, base: number): number {
  if (!s.active || s.total <= 0) return base;
  const p = s.t / s.total;
  // deepest at mid
  const dip = Math.sin(p * Math.PI);
  return Math.max(0.02, base * (1 - 0.92 * dip));
}

export function omegaPanel(): string {
  const style = loadStyleProfile();
  const eco = loadEcology();
  const museum = loadMuseum();
  return [
    `OMEGA ${OMEGA.version}`,
    `style ${style?.style ?? "none"}`,
    `eco nodes ${eco.length}`,
    `almost ${museum.length}`,
  ].join("\n");
}
