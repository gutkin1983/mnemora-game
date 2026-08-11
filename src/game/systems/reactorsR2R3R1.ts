/**
 * Reactors R2 → R3 → R1 · MNEMORA v3.49.0
 * R2 Adaptive Threat Budget · R3 Art Desire Engine · R1 Memory Director
 * Additive — does not replace room loop / auto-aim / fair mon.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";
import { loadNemesis } from "./top5GrowthPack";
import { chapterKeyArtForStage } from "./growthRestPack";
import { lightRigForBiome, type LightRig } from "./growthGlobal1235";

export const REACTORS = {
  version: "3.49.0",
  order: ["R2_threat", "R3_art", "R1_memory"] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * R2 · Adaptive Threat Budget
 * ═══════════════════════════════════════════════════════════ */

export type ThreatSample = {
  stage: number;
  clearSec: number;
  damageTaken: number;
  damageDealt: number;
  hpRatioEnd: number;
  dashes: number;
  kills: number;
  died: boolean;
};

export type ThreatBudget = {
  /** Multiplier on enemy HP (clamped) */
  hpMul: number;
  /** Multiplier on enemy body/projectile damage */
  dmgMul: number;
  /** Multiplier on pack density (soft) */
  densityMul: number;
  /** Multiplier on elite chance weight */
  eliteWeight: number;
  /** Aggression: shootCd scale (lower = faster fire) */
  shootCdMul: number;
  /** 0..1 how "steamrolling" player is */
  pressure: number;
  /** Human label for HUD/debug */
  label: string;
  form: number;
};

const THREAT_LS = "mnemora_threat_samples_v1";

export function loadThreatSamples(): ThreatSample[] {
  try {
    const raw = localStorage.getItem(THREAT_LS);
    return raw ? (JSON.parse(raw) as ThreatSample[]) : [];
  } catch {
    return [];
  }
}

export function pushThreatSample(s: ThreatSample): ThreatSample[] {
  const list = [...loadThreatSamples(), s].slice(-12);
  try {
    localStorage.setItem(THREAT_LS, JSON.stringify(list));
  } catch {
    /* */
  }
  return list;
}

/** EMA helpers */
function ema(values: number[], alpha = 0.35): number {
  if (!values.length) return 0;
  let v = values[0]!;
  for (let i = 1; i < values.length; i++) v = alpha * values[i]! + (1 - alpha) * v;
  return v;
}

/**
 * Core budget math from last N samples + current run live stats.
 * Clamps keep skill meaningful — no soft-lock, no steamroll forever.
 */
export function computeThreatBudget(opts: {
  samples?: ThreatSample[];
  live?: {
    stage: number;
    damageTakenStage: number;
    damageDealtStage: number;
    stageTime: number;
    dashes: number;
    playerHpRatio: number;
  };
  baseMul?: number; // existing difficulty.mul
}): ThreatBudget {
  const samples = opts.samples ?? loadThreatSamples();
  const recent = samples.slice(-6);
  const base = opts.baseMul ?? 1.08;

  const clearSecs = recent.filter((s) => !s.died).map((s) => s.clearSec);
  const taken = recent.map((s) => s.damageTaken);
  const dealt = recent.map((s) => Math.max(1, s.damageDealt));
  const hpEnds = recent.filter((s) => !s.died).map((s) => s.hpRatioEnd);
  const deathRate = recent.length ? recent.filter((s) => s.died).length / recent.length : 0;

  const avgClear = clearSecs.length ? ema(clearSecs) : 35;
  const avgTaken = taken.length ? ema(taken) : 40;
  const avgDealt = dealt.length ? ema(dealt) : 200;
  const avgHpEnd = hpEnds.length ? ema(hpEnds) : 0.6;
  const ttkProxy = avgDealt > 0 ? avgClear / (avgDealt / 100) : 1; // rough

  // Live mid-stage adjustment
  let liveBias = 0;
  if (opts.live && opts.live.stageTime > 8) {
    const dps = opts.live.damageDealtStage / Math.max(1, opts.live.stageTime);
    const takenRate = opts.live.damageTakenStage / Math.max(1, opts.live.stageTime);
    if (dps > 45 && opts.live.playerHpRatio > 0.7) liveBias += 0.06;
    if (takenRate > 12 || opts.live.playerHpRatio < 0.28) liveBias -= 0.08;
    if (opts.live.dashes < 1 && opts.live.stageTime > 15) liveBias += 0.03; // not using dash → slightly harder read
  }

  // Form: high when player dominates
  let form = 0;
  if (avgClear < 22 && avgHpEnd > 0.65) form += 2.2;
  else if (avgClear < 30 && avgHpEnd > 0.5) form += 1.1;
  if (avgTaken > 120 || avgHpEnd < 0.25) form -= 1.8;
  if (deathRate >= 0.4) form -= 1.5;
  if (ttkProxy < 0.7) form += 0.8; // melting packs
  form = Math.max(-5, Math.min(8, form));

  const pressure = Math.max(0, Math.min(1, (form + 5) / 13));

  // Translate form → multipliers (tight clamps)
  let hpMul = base * (1 + form * 0.028) * (1 + liveBias);
  let dmgMul = base * (1 + form * 0.02) * (1 + liveBias * 0.8);
  let densityMul = 1 + form * 0.015;
  let eliteWeight = 1 + form * 0.04;
  let shootCdMul = 1 - form * 0.012;

  // Hard safety rails — never casual softlock or bullet hell unfair
  hpMul = clamp(hpMul, 0.88, 1.48);
  dmgMul = clamp(dmgMul, 0.9, 1.38);
  densityMul = clamp(densityMul, 0.92, 1.18);
  eliteWeight = clamp(eliteWeight, 0.85, 1.35);
  shootCdMul = clamp(shootCdMul, 0.88, 1.12);

  let label = "BALANCED";
  if (form >= 3) label = "STEAMROLL → PRESSURE";
  else if (form >= 1.2) label = "RISING THREAT";
  else if (form <= -2.5) label = "SUPPORT LANE";
  else if (form <= -1) label = "EASE EDGE";

  return {
    hpMul,
    dmgMul,
    densityMul,
    eliteWeight,
    shootCdMul,
    pressure,
    label,
    form: Math.round(form * 100) / 100,
  };
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export function recordStageClearThreat(s: Omit<ThreatSample, "died">): ThreatBudget {
  pushThreatSample({ ...s, died: false });
  const b = computeThreatBudget({});
  track("threat_budget_clear", { form: b.form, hpMul: b.hpMul, stage: s.stage });
  return b;
}

export function recordStageDeathThreat(s: Omit<ThreatSample, "died" | "clearSec" | "hpRatioEnd"> & { clearSec?: number }): ThreatBudget {
  pushThreatSample({
    stage: s.stage,
    clearSec: s.clearSec ?? 99,
    damageTaken: s.damageTaken,
    damageDealt: s.damageDealt,
    hpRatioEnd: 0,
    dashes: s.dashes,
    kills: s.kills,
    died: true,
  });
  const b = computeThreatBudget({});
  track("threat_budget_death", { form: b.form, stage: s.stage });
  return b;
}

/* ═══════════════════════════════════════════════════════════
 * R3 · Art Desire Engine (presentation layer, uses existing assets)
 * ═══════════════════════════════════════════════════════════ */

export type ArtDesireProfile = {
  /** Scale hero/enemy draw slightly for premium read */
  unitScale: number;
  /** Outline boost */
  outlineBoost: number;
  /** Shadow softness */
  shadowAlpha: number;
  /** Floor contrast */
  floorContrast: number;
  /** Prop saturation bias */
  propSat: number;
  /** Prefer higher walk frame count when available */
  preferWalkFrames: 2 | 4;
  /** Quality grade label */
  grade: "standard" | "desire" | "premium";
  lightRigBoost: number;
  posterBias: string;
};

export function artDesireProfile(opts: {
  quality?: "low" | "med" | "high";
  stage?: number;
}): ArtDesireProfile {
  const q = opts.quality ?? "high";
  if (q === "low") {
    return {
      unitScale: 1,
      outlineBoost: 0,
      shadowAlpha: 0.2,
      floorContrast: 1,
      propSat: 1,
      preferWalkFrames: 2,
      grade: "standard",
      lightRigBoost: 0.7,
      posterBias: "meadow",
    };
  }
  const late = (opts.stage ?? 1) >= 10;
  return {
    unitScale: q === "high" ? 1.06 : 1.03,
    outlineBoost: q === "high" ? 1.25 : 1.1,
    shadowAlpha: q === "high" ? 0.38 : 0.3,
    floorContrast: q === "high" ? 1.12 : 1.06,
    propSat: q === "high" ? 1.08 : 1.04,
    preferWalkFrames: 4,
    grade: q === "high" ? "premium" : "desire",
    lightRigBoost: q === "high" ? 1.15 : 1.05,
    posterBias: late ? "rift" : "meadow",
  };
}

/** Boost light rig alphas for desire pass */
export function desireLightRig(rig: LightRig, profile: ArtDesireProfile): LightRig {
  const b = profile.lightRigBoost;
  return {
    ...rig,
    washAlpha: Math.min(0.14, rig.washAlpha * b),
    skyAlpha: Math.min(0.18, rig.skyAlpha * b),
    vignetteAlpha: Math.min(0.38, rig.vignetteAlpha * (0.9 + (b - 1))),
  };
}

/**
 * Canvas pass: subtle contrast + chroma pop on full frame (mobile-safe).
 * Call after light rig, before or after postFX.
 */
export function applyArtDesireGrade(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  profile: ArtDesireProfile,
): void {
  if (profile.grade === "standard") return;
  ctx.save();
  // micro contrast via dual gradient (no getImageData — mobile safe)
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0.03)");
  g.addColorStop(0.5, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.06)");
  ctx.globalAlpha = profile.grade === "premium" ? 1 : 0.7;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // corner vignette polish
  const v = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(8,12,14,0.12)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export const ART_DESIRE_ASSETS = {
  heroSheets: ["hero-male.png", "hero-female.png"],
  enemyKinds: ["runner", "shooter", "brute", "sniper", "elite", "drone", "assassin", "swarmling", "boss"],
  floors: ["meadow_ground_art1.png", "floor-grass.jpg", "floor-snow.jpg", "floor-desert.jpg", "floor-mountain.jpg"],
  note: "R3 uses existing option-a sheets + grade pass; full redraw pack is production art track",
} as const;

/* ═══════════════════════════════════════════════════════════
 * R1 · Memory Director
 * ═══════════════════════════════════════════════════════════ */

export type MemoryFocus =
  | "echo_dash"
  | "elite_focus"
  | "boss_pattern"
  | "swarm_control"
  | "sniper_lane"
  | "hazard_read"
  | "balanced";

export type StagePlan = {
  focus: MemoryFocus;
  title: string;
  blurb: string;
  eliteBias: number; // 0..1 extra elite weight
  sniperBias: number;
  swarmBias: number;
  layoutTag: string;
  teachHint: string;
  accent: string;
  fromScar?: string;
  fromNemesisStage?: number;
};

export function memoryDirectorPlan(opts: {
  stage: number;
  meta: MetaSave;
  lastDeathKiller?: string;
  runSeed?: number;
}): StagePlan {
  const scars = opts.meta.pilotScars || [];
  const lastScar = scars[scars.length - 1] || "";
  const n = loadNemesis();
  const killer = (opts.lastDeathKiller || "").toLowerCase();
  const seed = (opts.runSeed ?? 1) ^ (opts.stage * 9973);

  // Priority: recent death killer > last scar > nemesis stage proximity > default chapter
  let focus: MemoryFocus = "balanced";
  let fromScar: string | undefined;
  let title = "OPEN GROUND";
  let blurb = "No special memory bias.";
  let teachHint = "Clear the room · dash gaps";
  let accent = "#3dd9d4";
  let eliteBias = 0;
  let sniperBias = 0;
  let swarmBias = 0;
  let layoutTag = "standard";

  const nearNemesis = n && Math.abs((n.stage || 0) - opts.stage) <= 1 && (n.stage || 0) > 0;

  if (/sniper|rail|scope/.test(killer) || lastScar === "scar_sniper") {
    focus = "sniper_lane";
    fromScar = "scar_sniper";
    title = "MEMORY · SCOPED";
    blurb = "Long lanes remember you. Close distance.";
    teachHint = "Break LOS · dash the shot";
    accent = "#fde047";
    sniperBias = 0.55;
    layoutTag = "lane";
  } else if (/elite|champion|marked/.test(killer) || lastScar === "scar_elite") {
    focus = "elite_focus";
    fromScar = "scar_elite";
    title = "MEMORY · MARKED";
    blurb = "An elite pattern returns.";
    teachHint = "Watch telegraph · punish";
    accent = "#fb923c";
    eliteBias = 0.5;
    layoutTag = "arena";
  } else if (/boss|overlord|titan/.test(killer) || lastScar === "scar_boss" || opts.stage % 5 === 0) {
    focus = "boss_pattern";
    fromScar = lastScar === "scar_boss" ? "scar_boss" : undefined;
    title = opts.stage % 5 === 0 ? "MEMORY · CLIMAX" : "MEMORY · SCARRED";
    blurb = "Boss rhythm lives in the run.";
    teachHint = "Dodge red · punish open";
    accent = "#f43f5e";
    eliteBias = 0.2;
    layoutTag = "boss_prep";
  } else if (/swarm|runner|pack/.test(killer) || lastScar === "scar_swarm") {
    focus = "swarm_control";
    fromScar = "scar_swarm";
    title = "MEMORY · OVERRUN";
    blurb = "Pack pressure — kiting is the scar.";
    teachHint = "Dash through · don't backpedal";
    accent = "#a3e635";
    swarmBias = 0.55;
    layoutTag = "pack";
  } else if (lastScar === "scar_echo" || (opts.meta.echoDashCount || 0) >= 5) {
    focus = "echo_dash";
    fromScar = "scar_echo";
    title = "MEMORY · ECHO";
    blurb = "Ghost lanes favor the dash.";
    teachHint = "Dash into packs for echo clear";
    accent = "#3dd9d4";
    layoutTag = "echo";
  } else if (lastScar === "scar_hazard") {
    focus = "hazard_read";
    fromScar = "scar_hazard";
    title = "MEMORY · BURNED";
    blurb = "Hazards are part of the lesson.";
    teachHint = "Edges kill · hold center line";
    accent = "#f97316";
    layoutTag = "hazard";
  } else if (nearNemesis) {
    focus = "elite_focus";
    title = "MEMORY · NEMESIS NEAR";
    blurb = `Your past self is near stage ${n!.stage}.`;
    teachHint = "Stay sharp · nemesis can appear";
    accent = "#a78bfa";
    eliteBias = 0.35;
    layoutTag = "nemesis";
  } else {
    // Chapter-flavored default from key art
    const art = chapterKeyArtForStage(opts.stage);
    title = `CHAPTER · ${art.name}`;
    blurb = art.blurb;
    accent = art.accent;
    teachHint = "Learn the biome rhythm";
    // light hash variety
    const r = ((seed >>> 0) % 100) / 100;
    if (r > 0.7) {
      swarmBias = 0.2;
      focus = "swarm_control";
    } else if (r > 0.45) {
      sniperBias = 0.15;
      focus = "sniper_lane";
    }
  }

  // Stage 1–2: never heavy memory bias (FTUE safety)
  if (opts.stage <= 2) {
    return {
      focus: "balanced",
      title: "FIRST STEPS",
      blurb: "Learn move · dash · clear",
      eliteBias: 0,
      sniperBias: 0,
      swarmBias: 0,
      layoutTag: "tutorial",
      teachHint: "Move with one thumb · auto-fires",
      accent: "#3dd9d4",
    };
  }

  return {
    focus,
    title,
    blurb,
    eliteBias,
    sniperBias,
    swarmBias,
    layoutTag,
    teachHint,
    accent,
    fromScar,
    fromNemesisStage: nearNemesis ? n?.stage : undefined,
  };
}

/** Apply memory biases when picking enemy kind from a pool */
export function directorPickKind(
  pool: string[],
  plan: StagePlan,
  rng: () => number,
): string {
  if (!pool.length) return "runner";
  const weighted: string[] = [];
  for (const k of pool) {
    weighted.push(k);
    if (plan.eliteBias > 0.3 && (k === "elite" || k === "brute")) {
      if (rng() < plan.eliteBias) weighted.push(k, k);
    }
    if (plan.sniperBias > 0.3 && (k === "sniper" || k === "shooter")) {
      if (rng() < plan.sniperBias) weighted.push(k);
    }
    if (plan.swarmBias > 0.3 && (k === "runner" || k === "swarmling")) {
      if (rng() < plan.swarmBias) weighted.push(k, k);
    }
  }
  return weighted[Math.floor(rng() * weighted.length)] || pool[0]!;
}

export function reactorsPanel(): string {
  const b = computeThreatBudget({});
  const art = artDesireProfile({ quality: "high", stage: 5 });
  return [
    `REACTORS ${REACTORS.version}`,
    `R2 ${b.label} form=${b.form} hp×${b.hpMul.toFixed(2)}`,
    `R3 art ${art.grade} scale=${art.unitScale}`,
    `R1 director ready`,
  ].join("\n");
}
