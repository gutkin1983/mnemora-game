/**
 * Cinematic boss intro plate — full-screen readable climax moment (Path B sprint 2).
 */
import { ART_BIBLE } from "./artBible";
import { getCharCanvas } from "./charAtlas";
import type { BossId } from "./bosses";
import { BOSS_DEFS } from "./bosses";

export function drawBossIntroPlate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: {
    bossId?: string | null;
    bossName?: string;
    progress: number; // remaining ratio 1→0
    time: number;
  },
) {
  const p = Math.max(0, Math.min(1, opts.progress));
  // ease: flash in, hold, fade
  const appear = p > 0.85 ? (1 - p) / 0.15 : p < 0.15 ? p / 0.15 : 1;
  const alpha = Math.max(0, Math.min(1, appear));
  if (alpha < 0.02) return;

  const def = opts.bossId && opts.bossId in BOSS_DEFS ? BOSS_DEFS[opts.bossId as BossId] : null;
  const name = opts.bossName || def?.name || "OVERLORD";
  const tint = def?.tint ?? ART_BIBLE.factions.overlord.accent;
  const tag = def?.title || def?.introLine || "STAGE BOSS";

  ctx.save();
  ctx.globalAlpha = alpha;

  // dark cinematic bars
  ctx.fillStyle = "rgba(6,8,14,0.72)";
  ctx.fillRect(0, 0, W, H);
  const barH = Math.min(H * 0.14, 90);
  ctx.fillStyle = "#0a0c12";
  ctx.fillRect(0, 0, W, barH);
  ctx.fillRect(0, H - barH, W, barH);

  // accent lines
  ctx.fillStyle = tint;
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillRect(0, barH - 3, W, 3);
  ctx.fillRect(0, H - barH, W, 3);
  ctx.globalAlpha = alpha;

  // boss portrait
  const canvas = getCharCanvas("boss", "idle");
  const ph = Math.min(H * 0.42, 280);
  const pw = ph;
  const px = W / 2;
  const py = H * 0.48;

  // glow
  const g = ctx.createRadialGradient(px, py - ph * 0.2, 10, px, py - ph * 0.2, ph * 0.7);
  g.addColorStop(0, `${tint}66`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py - ph * 0.15, ph * 0.65, 0, Math.PI * 2);
  ctx.fill();

  if (canvas) {
    ctx.imageSmoothingEnabled = false;
    const bob = Math.sin(opts.time * 3) * 4;
    ctx.drawImage(canvas, px - pw / 2, py - ph + bob, pw, ph);
  } else {
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(px, py - 40, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // WARNING chip
  ctx.font = "bold 11px system-ui,sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff4d6d";
  ctx.letterSpacing = "0.35em";
  ctx.fillText("⚠ BOSS ENCOUNTER", px, barH + 28);

  // name
  ctx.font = `bold ${Math.min(36, W * 0.08)}px system-ui,sans-serif`;
  ctx.fillStyle = "#fff8f0";
  ctx.shadowColor = tint;
  ctx.shadowBlur = 18;
  ctx.fillText(name.toUpperCase(), px, H - barH - 52);
  ctx.shadowBlur = 0;

  // tagline
  ctx.font = "600 13px system-ui,sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.fillText(tag, px, H - barH - 28);

  // progress bar (intro timer)
  const bw = Math.min(W * 0.5, 220);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(px - bw / 2, H - barH - 12, bw, 4);
  ctx.fillStyle = tint;
  ctx.fillRect(px - bw / 2, H - barH - 12, bw * (1 - p), 4);

  ctx.restore();
}
