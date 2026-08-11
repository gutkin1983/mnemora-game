import { compactInPlace } from "./cacheArrays";
import { getAnimPerf } from "./animPerf";
/** Game-feel toolkit: trauma² shake, hitstop, camera punch, zoom, slow-mo — presentation only. */

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function expLerp(current: number, target: number, k: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-k * dt));
}

/** Squirrel Eiserloh trauma² shake with pseudo-noise (not pure random). */
export function traumaShake(trauma: number, time: number, maxOffset = 18, maxAngle = 0.04) {
  const s = trauma * trauma;
  if (s <= 0.0001) return { x: 0, y: 0, rot: 0, s: 0 };
  const n1 = Math.sin(time * 61.3 + 1.7) * Math.cos(time * 47.1);
  const n2 = Math.sin(time * 53.7 + 3.1) * Math.cos(time * 71.9);
  const n3 = Math.sin(time * 43.2 + 0.9);
  return {
    x: n1 * maxOffset * s,
    y: n2 * maxOffset * s * 0.9,
    rot: n3 * maxAngle * s,
    s,
  };
}

export function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface Afterimage {
  x: number;
  y: number;
  ang: number;
  life: number;
  maxLife: number;
}

export interface Decal {
  x: number;
  y: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

/** Named slow-mo presets — duration real-time, peakScale sim rate at deepest */
export type SlowMoPreset = "lastStand" | "deathCam" | "bossKill" | "ult" | "perfect";

export const SLOWMO_PRESETS: Record<
  SlowMoPreset,
  { duration: number; peakScale: number; holdFrac: number }
> = {
  /** clutch 1 HP */
  lastStand: { duration: 0.58, peakScale: 0.3, holdFrac: 0.35 },
  /** death cam before revive */
  deathCam: { duration: 0.95, peakScale: 0.2, holdFrac: 0.4 },
  /** boss down punch */
  bossKill: { duration: 0.48, peakScale: 0.36, holdFrac: 0.3 },
  /** combo ult */
  ult: { duration: 0.28, peakScale: 0.42, holdFrac: 0.25 },
  /** perfect dodge */
  perfect: { duration: 0.18, peakScale: 0.5, holdFrac: 0.2 },
};

export interface JuiceState {
  trauma: number;
  hitStop: number;
  punchX: number;
  punchY: number;
  zoomPunch: number;
  /** real-time seconds remaining of slow-mo */
  slowMo: number;
  /** total duration of current effect (for ease curve) */
  slowMoMax: number;
  /** deepest time scale (e.g. 0.25) */
  slowMoPeak: number;
  /** 0..1 hold fraction before ease-out to 1 */
  slowMoHold: number;
  /** last computed sim scale (for audio / afterimage) */
  lastTimeScale: number;
  afterimages: Afterimage[];
  decals: Decal[];
}

export function createJuice(): JuiceState {
  return {
    trauma: 0,
    hitStop: 0,
    punchX: 0,
    punchY: 0,
    zoomPunch: 0,
    slowMo: 0,
    slowMoMax: 0,
    slowMoPeak: 0.35,
    slowMoHold: 0.35,
    lastTimeScale: 1,
    afterimages: [],
    decals: [],
  };
}

export function addTrauma(j: JuiceState, v: number) {
  const scale = getAnimPerf().traumaScale;
  j.trauma = clamp(j.trauma + v * scale, 0, 1);
}

export function addHitStop(j: JuiceState, t: number) {
  // Skip long freezes on low quality — hurts perceived FPS
  if (getAnimPerf().quality === "low") t *= 0.35;
  j.hitStop = Math.max(j.hitStop, t);
}

export function addPunch(j: JuiceState, x: number, y: number) {
  const s = getAnimPerf().traumaScale;
  j.punchX += x * s;
  j.punchY += y * s;
}

export function addZoomPunch(j: JuiceState, v: number) {
  if (getAnimPerf().quality === "low") return;
  j.zoomPunch = Math.max(j.zoomPunch, v * getAnimPerf().traumaScale);
}

/**
 * Start / extend slow-mo.
 * @param duration real-time seconds
 * @param peakScale sim rate at deepest (0.2 = strong bullet-time)
 * @param holdFrac fraction of effect spent at peak before ease-out to 1
 */
export function addSlowMo(
  j: JuiceState,
  duration: number,
  peakScale = 0.35,
  holdFrac = 0.35,
) {
  if (getAnimPerf().quality === "low") return;
  const d = Math.max(0.05, duration);
  // Keep strongest / longest if overlapping
  if (d >= j.slowMo) {
    j.slowMo = d;
    j.slowMoMax = d;
    j.slowMoPeak = clamp(peakScale, 0.12, 0.85);
    j.slowMoHold = clamp(holdFrac, 0.05, 0.7);
  } else {
    // shorter event: only deepen peak if more intense
    j.slowMoPeak = Math.min(j.slowMoPeak, clamp(peakScale, 0.12, 0.85));
  }
}

export function addSlowMoPreset(j: JuiceState, preset: SlowMoPreset) {
  const p = SLOWMO_PRESETS[preset];
  addSlowMo(j, p.duration, p.peakScale, p.holdFrac);
}

/**
 * Ease-out time scale: hold at peak, then cubic ease to 1.
 * progress u: 0 = start of effect, 1 = end
 */
export function computeSlowMoScale(j: JuiceState): number {
  if (j.slowMo <= 0 || j.slowMoMax <= 0) return 1;
  const u = 1 - j.slowMo / j.slowMoMax; // 0 → 1
  const hold = j.slowMoHold;
  if (u <= hold) return j.slowMoPeak;
  const t = (u - hold) / Math.max(0.001, 1 - hold);
  const e = easeOutCubic(clamp(t, 0, 1));
  return j.slowMoPeak + (1 - j.slowMoPeak) * e;
}

export function spawnAfterimage(j: JuiceState, x: number, y: number, ang: number, lifeMul = 1) {
  if (!getAnimPerf().afterimages) return;
  const baseCap = getAnimPerf().quality === "high" ? 10 : 4;
  const cap = j.lastTimeScale < 0.85 ? baseCap + 6 : baseCap;
  if (j.afterimages.length >= cap) {
    j.afterimages[0] = j.afterimages[j.afterimages.length - 1]!;
    j.afterimages.pop();
  }
  const life = 0.22 * lifeMul * (j.lastTimeScale < 0.85 ? 1.35 : 1);
  j.afterimages.push({ x, y, ang, life, maxLife: life });
}

export function spawnDecal(j: JuiceState, x: number, y: number, color: string, r = 10) {
  const cap = getAnimPerf().quality === "high" ? 48 : getAnimPerf().quality === "med" ? 24 : 12;
  if (j.decals.length >= cap) {
    j.decals[0] = j.decals[j.decals.length - 1]!;
    j.decals.pop();
  }
  // shorter life under load
  const life = getAnimPerf().quality === "high" ? 4.0 : 2.2;
  j.decals.push({
    x: x + (Math.random() - 0.5) * 8,
    y: y + (Math.random() - 0.5) * 8,
    r: r * (0.7 + Math.random() * 0.6),
    color,
    life,
    maxLife: life,
  });
}

/** Advance presentation juice; returns time scale for sim (1 = normal). */
export function updateJuice(j: JuiceState, dt: number): number {
  j.trauma = Math.max(0, j.trauma - dt * 1.65);
  j.punchX = expLerp(j.punchX, 0, 10, dt);
  j.punchY = expLerp(j.punchY, 0, 10, dt);
  j.zoomPunch = Math.max(0, j.zoomPunch - dt * 2.2);

  if (j.afterimages.length) {
    for (const a of j.afterimages) a.life -= dt;
    compactInPlace(j.afterimages, (a) => a.life > 0);
  }
  if (j.decals.length) {
    for (const d of j.decals) d.life -= dt;
    compactInPlace(j.decals, (d) => d.life > 0);
  }

  if (j.hitStop > 0) {
    j.hitStop -= dt;
    j.lastTimeScale = 0;
    return 0;
  }
  if (j.slowMo > 0) {
    j.slowMo = Math.max(0, j.slowMo - dt);
    const scale = computeSlowMoScale(j);
    j.lastTimeScale = scale;
    return scale;
  }
  j.slowMoMax = 0;
  j.lastTimeScale = 1;
  return 1;
}

/** Whether world is in bullet-time (for VFX / audio consumers) */
export function isSlowMoActive(j: JuiceState): boolean {
  return j.slowMo > 0 && j.lastTimeScale < 0.92;
}
