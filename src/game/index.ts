/**
 * Public game module exports — engine integration entry.
 */

export { GameEngine } from "./engine";
export { createGameRuntime, pollDefaultControls } from "./engineBridge";
export type { GameRuntime, EngineHostHooks } from "./engineBridge";
export { useGameRuntime } from "./useGameRuntime";
export { installUnityHost, autoInstallUnityHost } from "./unityHost";
export { renderGame } from "./render";
export { GAME_IDENTITY } from "./config";
export { LORE } from "./lore";
export type { HudSnapshot, WeaponId, SkinId, GamePhase } from "./types";
