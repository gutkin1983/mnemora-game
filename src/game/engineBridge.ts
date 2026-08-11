/**
 * Engine integration bridge — single entry for host apps (Web / Capacitor / Unity-port notes).
 *
 * Host responsibilities:
 *  1. createGameRuntime() once
 *  2. bindCanvas(canvas) on mount
 *  3. each frame: runtime.tick(dt) then runtime.draw()
 *  4. forward input via setMove / tryDash / tryCycleWeapon / tryUseMedkit
 *  5. read hud via getHud() for React overlays
 *
 * The engine itself is pure TS (no DOM except canvas draw).
 * Analytics / ads / IAP stay outside — call host callbacks.
 */

import { GameEngine } from "./engine";
import { renderGame } from "./render";
import { unlockAudio, setMusicMode, setMusicIntensity, sfx } from "./audio";
import { initAnimPerf, sampleFrameTime } from "./animPerf";
import { initAnalytics, track, AnalyticsEvents } from "../lib/analytics";
import type { HudSnapshot, ProgressPickId, SkinId, WeaponId } from "./types";

export type EngineHostHooks = {
  onHud?: (hud: HudSnapshot) => void;
  onPhaseChange?: (phase: string, prev: string) => void;
  /** Called once after first user gesture (audio + analytics consent path) */
  onUnlocked?: () => void;
};

export type GameRuntime = {
  engine: GameEngine;
  /** Call from first pointer/key — unlocks WebAudio + inits analytics */
  unlock: () => void;
  bindCanvas: (canvas: HTMLCanvasElement | null) => void;
  /** Fixed-step friendly tick (seconds) */
  tick: (dt: number) => void;
  /** Draw current frame to bound canvas */
  draw: () => void;
  getHud: () => HudSnapshot;
  peekHud: () => HudSnapshot;
  setMove: (x: number, y: number) => void;
  tryDash: () => void;
  tryCycleWeapon: (dir?: 1 | -1) => void;
  tryUseMedkit: () => void;
  startRun: () => void;
  goTitle: () => void;
  selectAbility: (id: ProgressPickId) => void;
  /** Dispose rAF helpers if any */
  destroy: () => void;
  /** DPR-aware canvas resize */
  resize: (cssW: number, cssH: number) => void;
};

export function createGameRuntime(hooks: EngineHostHooks = {}): GameRuntime {
  const engine = new GameEngine();
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let unlocked = false;
  let lastPhase = engine.phase;
  let destroyed = false;
  let lastDpr = 1;
  let lastCssW = 0;
  let lastCssH = 0;

  initAnimPerf();

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    unlockAudio();
    try {
      initAnalytics();
    } catch {
      /* analytics optional in offline */
    }
    track(AnalyticsEvents.APP_OPEN, { source: "engine_bridge" });
    hooks.onUnlocked?.();
  };

  const bindCanvas = (el: HTMLCanvasElement | null) => {
    canvas = el;
    ctx = el ? el.getContext("2d", { alpha: false, desynchronized: true }) : null;
    if (el && ctx) {
      // crisp pixels for voxel look
      ctx.imageSmoothingEnabled = false;
    }
  };

  const resize = (cssW: number, cssH: number) => {
    if (!canvas) return;
    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
    lastDpr = dpr;
    lastCssW = cssW;
    lastCssH = cssH;
    const w = Math.max(1, Math.floor(cssW * dpr));
    const h = Math.max(1, Math.floor(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  };

  const tick = (dt: number) => {
    if (destroyed) return;
    const clamped = Math.min(0.05, Math.max(0, dt));
    sampleFrameTime(clamped * 1000);
    engine.update(clamped);
    if (engine.phase !== lastPhase) {
      hooks.onPhaseChange?.(engine.phase, lastPhase);
      lastPhase = engine.phase;
    }
    hooks.onHud?.(engine.getHud());
  };

  const draw = () => {
    if (destroyed || !canvas || !ctx) return;
    renderGame(ctx, engine, lastCssW || canvas.clientWidth, lastCssH || canvas.clientHeight, lastDpr);
  };

  return {
    engine,
    unlock,
    bindCanvas,
    tick,
    draw,
    getHud: () => engine.getHud(),
    peekHud: () => engine.peekHud(),
    setMove: (x, y) => engine.setMoveInput(x, y),
    tryDash: () => engine.tryDash(),
    tryCycleWeapon: (dir = 1) => engine.tryCycleWeapon(dir),
    tryUseMedkit: () => engine.tryUseMedkit(),
    startRun: () => {
      unlock();
      engine.startRun();
      setMusicMode("combat");
      setMusicIntensity(0.25);
      sfx.click();
    },
    goTitle: () => {
      engine.goTitle();
      setMusicMode("hub");
    },
    selectAbility: (id) => engine.selectAbility(id),
    destroy: () => {
      destroyed = true;
      canvas = null;
      ctx = null;
      engine.setMoveInput(0, 0);
    },
    resize,
  };
}

/** Optional: map gamepad + keyboard once per frame from host */
export function pollDefaultControls(
  runtime: GameRuntime,
  keys: Set<string>,
  gamepadIndex = 0,
) {
  let mx = 0;
  let my = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;

  const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : null;
  const pad = pads?.[gamepadIndex];
  if (pad) {
    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    if (Math.hypot(ax, ay) > 0.18) {
      mx = ax;
      my = ay;
    }
    if (pad.buttons[0]?.pressed || pad.buttons[5]?.pressed) runtime.tryDash();
    if (pad.buttons[2]?.pressed) runtime.tryUseMedkit();
    if (pad.buttons[3]?.pressed) runtime.tryCycleWeapon(1);
  }

  const len = Math.hypot(mx, my);
  if (len > 1) {
    mx /= len;
    my /= len;
  }
  runtime.setMove(mx, my);
}

export type { GameEngine, HudSnapshot, SkinId, WeaponId };
