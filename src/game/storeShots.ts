import { GAME_IDENTITY } from "./config";
/**
 * Store screenshot composition helpers (in-canvas banners for marketing stills).
 * Used by scripts/store-screenshots.mjs via window.__revoxelStoreShot
 */
export type StoreShotId =
  | "hero_combat"
  | "boss_clash"
  | "biomes"
  | "shop_desire"
  | "title";

export function drawStoreWatermark(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  caption: string,
) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, H - 56, W, 56);
  ctx.font = "bold 14px system-ui,sans-serif";
  ctx.fillStyle = "#5cf2ff";
  ctx.textAlign = "left";
  ctx.fillText(GAME_IDENTITY.title, 16, H - 28);
  ctx.font = "12px system-ui,sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(caption, 16, H - 12);
  ctx.restore();
}
