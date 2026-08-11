/**
 * React integration hook for REVOXEL NEON engine.
 * Use this instead of raw `new GameEngine()` in UI hosts.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { createGameRuntime, pollDefaultControls, type GameRuntime } from "./engineBridge";
import type { HudSnapshot } from "./types";

export function useGameRuntime() {
  const runtimeRef = useRef<GameRuntime | null>(null);
  if (!runtimeRef.current) {
    runtimeRef.current = createGameRuntime();
  }
  const runtime = runtimeRef.current;

  const [hud, setHud] = useState<HudSnapshot>(() => runtime.peekHud());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  // Bind canvas + game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    runtime.bindCanvas(canvas);
    if (canvas?.parentElement) {
      const ro = new ResizeObserver((entries) => {
        const cr = entries[0]?.contentRect;
        if (cr) runtime.resize(cr.width, cr.height);
      });
      ro.observe(canvas.parentElement);
      const rect = canvas.parentElement.getBoundingClientRect();
      runtime.resize(rect.width, rect.height);
      return () => {
        ro.disconnect();
        runtime.bindCanvas(null);
      };
    }
    return () => runtime.bindCanvas(null);
  }, [runtime]);

  useEffect(() => {
    lastRef.current = performance.now();
    const loop = (now: number) => {
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      pollDefaultControls(runtime, keysRef.current);
      runtime.tick(dt);
      runtime.draw();
      const next = runtime.getHud();
      setHud((prev) => (hudChanged(prev, next) ? next : prev));
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [runtime]);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      runtime.unlock();
      if (e.code === "Space") {
        e.preventDefault();
        runtime.tryDash();
      }
      if (e.code === "KeyQ") runtime.tryCycleWeapon(-1);
      if (e.code === "KeyE" || e.code === "KeyR") runtime.tryCycleWeapon(1);
      if (e.code === "KeyF" || e.code === "KeyC") runtime.tryUseMedkit();
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
          e.code,
        )
      ) {
        // release handled by poll
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [runtime]);

  useEffect(() => () => runtime.destroy(), [runtime]);

  const onPointerMove = useCallback(
    (nx: number, ny: number) => {
      runtime.unlock();
      runtime.setMove(nx, ny);
    },
    [runtime],
  );

  const onPointerEnd = useCallback(() => {
    runtime.setMove(0, 0);
  }, [runtime]);

  return {
    runtime,
    engine: runtime.engine,
    hud,
    setHud,
    canvasRef,
    onPointerMove,
    onPointerEnd,
    unlock: runtime.unlock,
    startRun: runtime.startRun,
    goTitle: runtime.goTitle,
  };
}

function hudChanged(a: HudSnapshot, b: HudSnapshot) {
  return (
    a.phase !== b.phase ||
    a.stage !== b.stage ||
    a.hp !== b.hp ||
    a.xp !== b.xp ||
    a.coins !== b.coins ||
    a.killCount !== b.killCount ||
    a.enemiesLeft !== b.enemiesLeft ||
    a.message !== b.message ||
    a.weapon !== b.weapon ||
    a.medkits !== b.medkits ||
    a.scenarioTitle !== b.scenarioTitle ||
    a.choices.join() !== b.choices.join() ||
    a.chestOpening !== b.chestOpening ||
    Math.abs((a.chestOpenAnim ?? 0) - (b.chestOpenAnim ?? 0)) >= 0.02 ||
    a.offerOpen !== b.offerOpen ||
    a.rerollsLeft !== b.rerollsLeft
  );
}
