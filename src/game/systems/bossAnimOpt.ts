/**
 * Boss animation optimizer · v3.44.1
 *
 * Goals:
 *  - Smooth phase transitions (crossfade, not hard cut)
 *  - Action-aware frames (idle / walk / windup / shoot / enrage)
 *  - Cheaper VFX (no stacked shadowBlur rings, quality tiers)
 *  - Stable bob for large sprites (no high-freq jitter)
 *  - One-time phase preload
 */
import type { AnimFrame } from "../charAtlas";
import { OPTION_A, getOptionAImage } from "../optionASprites";
import { bossPhaseColor } from "../bossPhaseVfx";
import type { BossPhaseId } from "./bossPhases";

export const BOSS_ANIM = {
  version: "3.44.1",
  /** seconds of crossfade when numeric phase changes */
  phaseFade: 0.38,
  /** walk bob Hz (lower = heavier feel) */
  walkHz: 3.2,
  /** idle breathe Hz */
  breatheHz: 1.8,
  /** windup pulse */
  windupHz: 6,
  /** max scale pulse on enrage (phase ≥ 2) */
  enrageScale: 0.06,
  /** reduce VFX particles on med */
  vfxMedMul: 0.55,
} as const;

type BossAnimState = {
  phase: number;
  prevPhase: number;
  fadeT: number; // counts down 0..phaseFade
  lastAction: string;
  frameHold: number;
  heldFrame: AnimFrame;
};

const states = new Map<number | string, BossAnimState>();

function keyOf(e: { id?: number | string; uid?: number | string }): number | string {
  return e.id ?? e.uid ?? "boss";
}

export function resetBossAnim(id?: number | string) {
  if (id !== undefined) states.delete(id);
  else states.clear();
}

export function tickBossAnim(
  e: {
    id?: number | string;
    uid?: number | string;
    phase?: number;
    action?: string;
    walkCycle?: number;
    moveSpd?: number;
    atkTele?: number;
    animT?: number;
  },
  dt: number,
): BossAnimState {
  const k = keyOf(e);
  let st = states.get(k);
  const phase = Math.max(0, Math.min(3, Math.floor(e.phase ?? 0)));
  if (!st) {
    st = {
      phase,
      prevPhase: phase,
      fadeT: 0,
      lastAction: e.action ?? "idle",
      frameHold: 0,
      heldFrame: "idle",
    };
    states.set(k, st);
  }
  if (phase !== st.phase) {
    st.prevPhase = st.phase;
    st.phase = phase;
    st.fadeT = BOSS_ANIM.phaseFade;
  }
  if (st.fadeT > 0) st.fadeT = Math.max(0, st.fadeT - dt);

  // Frame hold — avoid thrashing walk0/walk1 every paint
  const target = pickBossFrameRaw(e);
  st.frameHold -= dt;
  if (st.frameHold <= 0 || target === "shoot" || st.heldFrame === "shoot") {
    st.heldFrame = target;
    st.frameHold = target === "shoot" ? 0.12 : target.startsWith("walk") ? 0.14 : 0.2;
  }
  st.lastAction = e.action ?? "idle";
  return st;
}

function pickBossFrameRaw(e: {
  action?: string;
  walkCycle?: number;
  moveSpd?: number;
  atkTele?: number;
}): AnimFrame {
  const action = e.action ?? "idle";
  if (action === "shoot" || action === "windup" || (e.atkTele ?? 0) > 0.55) return "shoot";
  if (action === "charge" || action === "dash") return "walk0";
  const moving = (e.moveSpd ?? 0) > 18 || action === "walk" || action === "strafe";
  if (moving) {
    const w = e.walkCycle ?? 0;
    // slower phase flip than trash mobs
    return Math.floor(w * 0.45) % 2 === 0 ? "walk0" : "walk1";
  }
  return "idle";
}

export function bossAnimFrame(e: {
  id?: number | string;
  phase?: number;
  action?: string;
  walkCycle?: number;
  moveSpd?: number;
  atkTele?: number;
}): AnimFrame {
  const st = states.get(keyOf(e));
  return st?.heldFrame ?? pickBossFrameRaw(e);
}

/** Motion params for render transform */
export function bossMotion(
  e: {
    phase?: number;
    action?: string;
    walkCycle?: number;
    moveSpd?: number;
    atkTele?: number;
    animT?: number;
    squash?: number;
    dashAnim?: number;
  },
  time: number,
): { bob: number; lean: number; sx: number; sy: number; enrage: number } {
  const phase = e.phase ?? 0;
  const action = e.action ?? "idle";
  const walk = e.walkCycle ?? 0;
  const moveSpd = e.moveSpd ?? 0;
  const walkAmp = Math.min(1, moveSpd / 70);
  const tele = e.atkTele ?? 0;
  const squash = e.squash ?? 0;
  const dashA = e.dashAnim ?? 0;
  const enrage = phase >= 2 ? 1 : phase >= 1 ? 0.45 : 0;

  // Heavy bob — low frequency, small amplitude (boss is large)
  const bob =
    Math.sin(walk * BOSS_ANIM.walkHz * 0.35) * (0.4 + walkAmp * 1.1) +
    Math.sin(time * BOSS_ANIM.breatheHz * Math.PI * 2) * 0.55 +
    (action === "windup" ? -2.2 * tele : 0) +
    (action === "charge" ? Math.sin(time * 10) * 0.8 : 0);

  const lean = walkAmp * 0.03 * Math.sin(walk * 0.5);
  // Windup compress → shoot expand
  const wind = action === "windup" ? tele * 0.12 : action === "shoot" ? -0.04 : 0;
  const er = 1 + enrage * BOSS_ANIM.enrageScale * (0.7 + 0.3 * Math.sin(time * 3));
  const sx = (1 + squash * 0.18 - dashA * 0.1 + wind) * er;
  const sy = (1 - squash * 0.14 + dashA * 0.16 - wind * 0.8) * er;

  return { bob, lean, sx, sy, enrage };
}

/**
 * Draw boss body with optional phase crossfade.
 * Returns true if drawn.
 */
export function drawBossBodyOptimized(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    h: number;
    face: number;
    frame: AnimFrame;
    flash: boolean;
    tint?: string | null;
    phase: number;
    fadeT: number;
    prevPhase: number;
    animT: number;
    quality: "high" | "med" | "low";
  },
): boolean {
  const {
    x,
    y,
    h,
    face,
    frame,
    flash,
    tint,
    phase,
    fadeT,
    prevPhase,
    animT,
    quality,
  } = opts;

  const flip = Math.cos(face) < -0.08;
  const img = getOptionAImage("boss", frame, undefined, "boss", undefined, phase);
  if (!img || !img.complete || img.naturalWidth <= 0) return false;

  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const w = Math.min(h * aspect * 1.08, h * 1.35);

  // lighter secondary motion than generic Option A (no double bob with render)
  const isWalk = frame.startsWith("walk");
  const isShoot = frame === "shoot";
  const breathe = Math.sin(animT * BOSS_ANIM.breatheHz * Math.PI * 2) * (isWalk ? 0.2 : 0.55);
  const scaleY = isShoot ? 0.98 : 1 + breathe * 0.003;
  const scaleX = isShoot ? 1.02 : 1 / scaleY;

  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = quality === "high" ? "high" : "medium";

  // shadow (cheap ellipse, no blur)
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(0, 4, w * 0.32, h * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();

  // phase crossfade: draw previous under current
  if (fadeT > 0.01 && prevPhase !== phase && quality !== "low") {
    const prev = getOptionAImage("boss", frame, undefined, "boss", undefined, prevPhase);
    const k = fadeT / BOSS_ANIM.phaseFade;
    if (prev && prev.complete && prev.naturalWidth > 0) {
      ctx.globalAlpha = k * 0.85;
      if (flash) ctx.filter = "brightness(1.8)";
      ctx.drawImage(prev, -w / 2, -h + 4, w, h);
      ctx.filter = "none";
    }
    ctx.globalAlpha = 1 - k * 0.5;
  } else {
    ctx.globalAlpha = 1;
  }

  if (flash) {
    // brightness filter is expensive — only on high, else white overlay
    if (quality === "high") {
      ctx.filter = "brightness(2.0) saturate(0.5)";
      ctx.drawImage(img, -w / 2, -h + 4, w, h);
      ctx.filter = "none";
    } else {
      ctx.drawImage(img, -w / 2, -h + 4, w, h);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#fff";
      ctx.fillRect(-w / 2, -h + 4, w, h);
    }
  } else {
    if (tint && quality === "high") {
      ctx.drawImage(img, -w / 2, -h + 4, w, h);
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = tint;
      ctx.fillRect(-w / 2, -h + 4, w, h);
    } else {
      ctx.drawImage(img, -w / 2, -h + 4, w, h);
    }
  }

  // enrage rim (single stroke, no shadowBlur)
  if (phase >= 2 && quality !== "low") {
    ctx.globalAlpha = 0.35 + Math.sin(animT * 4) * 0.1;
    ctx.strokeStyle = "#ff2d55";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.38, w * 0.3, h * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  return true;
}

/**
 * Single consolidated phase aura (replaces stacked rings in render).
 * Avoids shadowBlur on med/low — biggest GPU win on mobile.
 */
export function drawBossAuraOptimized(
  ctx: CanvasRenderingContext2D,
  opts: {
    radius: number;
    phase: number;
    phaseId?: string | null;
    bossId?: string | null;
    time: number;
    face: number;
    quality: "high" | "med" | "low";
    enrage: number;
  },
) {
  const { radius: r, phase, phaseId, bossId, time: t, face, quality, enrage } = opts;
  if (quality === "low") {
    // one flat ring only
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = phase >= 2 ? "#ff2d55" : phase >= 1 ? "#ff9f1c" : "#5cf2ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, r + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const col = bossPhaseColor(phaseId, bossId);
  const spin = t * (phaseId === "teleport" ? 4 : phaseId === "charge" ? 2.8 : 1.8);

  ctx.save();

  // main ring — no shadowBlur (was 16px, very expensive)
  const pulse = 0.4 + Math.sin(t * 4 + phase) * 0.12;
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = col;
  ctx.lineWidth = 3 + enrage;
  ctx.beginPath();
  ctx.arc(0, 4, r + 12 + Math.sin(t * 3) * 2, spin, spin + Math.PI * 1.7);
  ctx.stroke();

  // safe-lane wedge (readability) — med+
  ctx.globalAlpha = 0.1 + pulse * 0.06;
  ctx.fillStyle = "#3dff9a";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r + 72, face + Math.PI - 0.5, face + Math.PI + 0.5);
  ctx.closePath();
  ctx.fill();

  // phase field — simplified, fewer particles
  const n = quality === "high" ? 1 : 0.6;
  if (phaseId === "freeze_field") {
    ctx.globalAlpha = 0.1 * n;
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.arc(0, 0, r + 40, 0, Math.PI * 2);
    ctx.fill();
  } else if (phaseId === "shock_ring" || phaseId === "storm_pulse") {
    const p = 0.5 + 0.5 * Math.sin(t * 7);
    ctx.globalAlpha = (0.18 + p * 0.15) * n;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 4, r + 8 + p * 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (phaseId === "charge") {
    ctx.globalAlpha = 0.35 * n;
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r - 6, 0);
    ctx.lineTo(r + 16, 0);
    ctx.stroke();
  } else if (phaseId === "teleport" && quality === "high") {
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#a78bfa";
    for (let i = 0; i < 3; i++) {
      const a = t * 3.5 + i * 2.1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 20, Math.sin(a) * 10 - 6, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (phaseId === "summon" && quality === "high") {
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = t * 1.8 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r + 16), Math.sin(a) * (r + 16), 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // phase chip
  if (phaseId) {
    ctx.globalAlpha = 0.88;
    ctx.font = "bold 9px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = col;
    ctx.fillText(String(phaseId).replace(/_/g, " ").toUpperCase().slice(0, 10), 0, -r - 26);
  }

  ctx.restore();
}

/** Preload all boss phase sheets once */
export function preloadBossAnim(): void {
  if (typeof Image === "undefined") return;
  for (let ph = 0; ph < 4; ph++) {
    for (const fr of ["idle", "walk0", "walk1", "shoot"] as AnimFrame[]) {
      getOptionAImage("boss", fr, undefined, "boss", undefined, ph);
    }
  }
  // ensure phase PNGs warm cache
  for (let ph = 0; ph < 4; ph++) {
    const img = new Image();
    img.decoding = "async";
    img.src = `/sprites/option-a/boss_phase${ph}.png?${OPTION_A.version}`;
  }
}

export type { BossPhaseId };
