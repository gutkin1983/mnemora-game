/**
 * Animation performance controller · v3.46.2
 * Adaptive quality from measured frame time.
 * State lives on globalThis so Vite dual-module graphs share one tier.
 */

export type AnimQuality = "high" | "med" | "low";

export interface AnimPerfState {
  quality: AnimQuality;
  frameMs: number;
  particleScale: number;
  afterimages: boolean;
  fancyRings: boolean;
  cssPulse: boolean;
  traumaScale: number;
  maxParticles: number;
  forceNoFilter: boolean;
  dashGhosts: boolean;
  trashLabels: boolean;
}

type G = {
  state: AnimPerfState;
  reducedMotion: boolean;
  emaMs: number;
  sampleN: number;
  holdFrames: number;
  started: boolean;
};

const GKEY = "__revoxel_anim_perf_v3462__";

function g(): G {
  const w = globalThis as unknown as Record<string, G | undefined>;
  if (!w[GKEY]) {
    w[GKEY] = {
      state: {
        quality: "high",
        frameMs: 16,
        particleScale: 1,
        afterimages: true,
        fancyRings: true,
        cssPulse: true,
        traumaScale: 1,
        maxParticles: 160,
        forceNoFilter: false,
        dashGhosts: true,
        trashLabels: true,
      },
      reducedMotion: false,
      emaMs: 16.7,
      sampleN: 0,
      holdFrames: 0,
      started: false,
    };
  }
  return w[GKEY]!;
}

function isMobileUa(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

export function initAnimPerf(): void {
  if (typeof window === "undefined") return;
  const gx = g();
  if (gx.started) return;
  gx.started = true;
  try {
    gx.reducedMotion = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  } catch {
    gx.reducedMotion = false;
  }
  if (gx.reducedMotion) {
    applyTier("low");
    return;
  }
  try {
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const cores = navigator.hardwareConcurrency || 8;
    if (mem != null && mem <= 2) applyTier("low");
    else if (isMobileUa() || cores <= 4) applyTier("med");
    else applyTier("high");
  } catch {
    if (isMobileUa()) applyTier("med");
  }
}

export function sampleFrameTime(dtSec: number): AnimQuality {
  const gx = g();
  const ms = Math.min(50, Math.max(4, dtSec * 1000));
  gx.emaMs = gx.emaMs * 0.9 + ms * 0.1;
  gx.state.frameMs = gx.emaMs;
  gx.sampleN++;
  if (gx.holdFrames > 0) {
    gx.holdFrames--;
    return gx.state.quality;
  }
  if (gx.sampleN % 24 === 0) {
    let next: AnimQuality = gx.state.quality;
    if (gx.reducedMotion || gx.emaMs > 29) next = "low";
    else if (gx.emaMs > 20.5) next = "med";
    else if (gx.emaMs < 17.2) next = "high";
    if (next !== gx.state.quality) {
      const rank = { low: 0, med: 1, high: 2 };
      if (rank[next] > rank[gx.state.quality] && gx.emaMs >= 17.0) {
        next = gx.state.quality;
      }
      if (next !== gx.state.quality) {
        applyTier(next);
        gx.holdFrames = 40;
      }
    }
  }
  return gx.state.quality;
}

function applyTier(q: AnimQuality): void {
  const gx = g();
  const state = gx.state;
  if (state.quality === q && gx.sampleN > 5) return;
  state.quality = q;
  if (q === "high") {
    state.particleScale = 1;
    state.afterimages = !gx.reducedMotion;
    state.fancyRings = true;
    state.cssPulse = !gx.reducedMotion;
    state.traumaScale = gx.reducedMotion ? 0.2 : 1;
    state.maxParticles = 160;
    state.forceNoFilter = false;
    state.dashGhosts = true;
    state.trashLabels = true;
  } else if (q === "med") {
    state.particleScale = 0.5;
    state.afterimages = false;
    state.fancyRings = false;
    state.cssPulse = !gx.reducedMotion;
    state.traumaScale = 0.55;
    state.maxParticles = 80;
    state.forceNoFilter = true;
    state.dashGhosts = false;
    state.trashLabels = true;
  } else {
    state.particleScale = 0.28;
    state.afterimages = false;
    state.fancyRings = false;
    state.cssPulse = false;
    state.traumaScale = 0.2;
    state.maxParticles = 48;
    state.forceNoFilter = true;
    state.dashGhosts = false;
    state.trashLabels = false;
  }
}

export function getAnimPerf(): Readonly<AnimPerfState> {
  return g().state;
}

export function scaleParticleCount(n: number): number {
  if (n <= 0) return 0;
  return Math.max(1, Math.round(n * g().state.particleScale));
}

export function setAnimQuality(q: AnimQuality): void {
  const gx = g();
  // force apply even if same (QA)
  gx.sampleN = 0;
  applyTier(q);
  gx.holdFrames = 48; // lock tier briefly so RAF sampler does not thrash QA/tests
}
