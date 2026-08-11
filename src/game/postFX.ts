/**
 * Lightweight screen post-process for Path B premium look.
 * Vignette + subtle warmth — no full-frame blur (mobile safe).
 */
import type { AnimQuality } from "./animPerf";

export function drawScreenPostFX(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: {
    quality: AnimQuality;
    damageFlash?: number;
    boss?: boolean;
    time?: number;
  },
) {
  if (opts.quality === "low") {
    if (opts.damageFlash && opts.damageFlash > 0) {
      ctx.fillStyle = `rgba(255,40,60,${0.16 * opts.damageFlash})`;
      ctx.fillRect(0, 0, W, H);
    }
    return;
  }

  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(0.65, "rgba(0,0,0,0.04)");
  v.addColorStop(1, "rgba(12,8,6,0.28)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  // warm top grade
  if (opts.quality === "high") {
    const warm = ctx.createLinearGradient(0, 0, 0, H * 0.35);
    warm.addColorStop(0, "rgba(255, 220, 160, 0.05)");
    warm.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, W, H * 0.35);
  }

  // boss danger edge + PUSH85 rim bloom
  if (opts.boss) {
    const t = opts.time ?? 0;
    const pulse = 0.1 + Math.sin(t * 3) * 0.04;
    const e = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
    e.addColorStop(0, "rgba(0,0,0,0)");
    e.addColorStop(1, `rgba(180,20,60,${pulse})`);
    ctx.fillStyle = e;
    ctx.fillRect(0, 0, W, H);
    // soft gold rim (premium read)
    const rim = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, Math.min(W, H) * 0.55);
    rim.addColorStop(0, "rgba(255,209,102,0.06)");
    rim.addColorStop(0.5, "rgba(255,100,150,0.03)");
    rim.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, W, H);
  }

  // PUSH85 high-quality subtle scan warmth (not full blur)
  if (opts.quality === "high") {
    ctx.fillStyle = "rgba(255,248,230,0.018)";
    ctx.fillRect(0, 0, W, H);
  }

  if (opts.damageFlash && opts.damageFlash > 0) {
    ctx.fillStyle = `rgba(255,40,60,${0.18 * opts.damageFlash})`;
    ctx.fillRect(0, 0, W, H);
  }
}
