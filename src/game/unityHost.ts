/**
 * Unity WebView host — exposes GameRuntime on window.__revoxelRuntime
 * and posts HUD/phase to native via window.__revoxelPost.
 *
 * Import once from app entry when building for Unity WebView embed:
 *   import { installUnityHost } from "./game/unityHost";
 *   installUnityHost();
 */

import { createGameRuntime, type GameRuntime } from "./engineBridge";
import type { HudSnapshot } from "./types";

declare global {
  interface Window {
    __revoxelRuntime?: GameRuntime;
    __revoxelPost?: (json: string) => void;
    __revoxelUnityReady?: boolean;
    webkit?: { messageHandlers?: Record<string, { postMessage: (m: unknown) => void }> };
    vuplex?: { postMessage: (m: string) => void };
    Unity?: { call: (m: string) => void };
  }
}

function postToNative(json: string) {
  try {
    if (typeof window.__revoxelPost === "function") {
      window.__revoxelPost(json);
      return;
    }
    if (window.vuplex?.postMessage) {
      window.vuplex.postMessage(json);
      return;
    }
    if (window.webkit?.messageHandlers?.revoxel) {
      window.webkit.messageHandlers.revoxel.postMessage(json);
      return;
    }
    if (window.Unity?.call) {
      window.Unity.call(json);
    }
  } catch {
    /* native not present */
  }
}

/** Install singleton runtime for Unity WebView bridge. */
export function installUnityHost(): GameRuntime {
  if (window.__revoxelRuntime) return window.__revoxelRuntime;

  let lastPhase = "";
  const runtime = createGameRuntime({
    onPhaseChange: (phase, prev) => {
      postToNative(JSON.stringify({ type: "phase", phase, prev }));
    },
    onHud: (hud: HudSnapshot) => {
      // throttle: host also polls; send lightweight on phase-sensitive fields
      if (hud.phase !== lastPhase) {
        lastPhase = hud.phase;
        postToNative(
          JSON.stringify({
            type: "hud",
            payload: JSON.stringify(hud),
          }),
        );
      }
    },
    onUnlocked: () => postToNative(JSON.stringify({ type: "unlocked" })),
  });

  window.__revoxelRuntime = runtime;
  window.__revoxelUnityReady = true;
  postToNative(JSON.stringify({ type: "ready", version: "1.2.0" }));
  return runtime;
}

/** Auto-install if query ?unity=1 or hash #unity */
export function autoInstallUnityHost() {
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(window.location.search);
  if (q.get("unity") === "1" || window.location.hash.includes("unity")) {
    installUnityHost();
  }
}
