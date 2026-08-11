/**
 * Role-unique weapon silhouettes drawn on top of sprite
 * — readable enemy identity without full unique PNG per role.
 */
import type { Enemy } from "./types";

/** Draw weapon / role accent in world space (after sprite) */
export function drawEnemySilhouette(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  face: number,
  bob: number,
  h: number,
) {
  const x = e.x;
  const y = e.y + bob - h * 0.35;
  const handX = x + Math.cos(face) * (h * 0.22);
  const handY = y + Math.sin(face) * (h * 0.12);
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(face);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bossTint = e.bossTint;
  switch (e.kind) {
    case "runner":
    case "swarmling":
      // claws
      ctx.strokeStyle = "#e8e0d0";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.lineTo(12, -8);
      ctx.moveTo(2, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(2, 5);
      ctx.lineTo(12, 8);
      ctx.stroke();
      break;
    case "assassin":
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#2e1065";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(16, -3);
      ctx.lineTo(16, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case "shooter":
    case "sniper": {
      const long = e.kind === "sniper";
      ctx.fillStyle = long ? "#fde047" : "#94a3b8";
      ctx.fillRect(0, -2, long ? 22 : 14, 4);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(long ? 18 : 10, -3, 4, 6);
      if (long) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(30, 0);
        ctx.stroke();
      }
      break;
    }
    case "turret":
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(4, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(4, -3, 16, 6);
      break;
    case "drone":
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(6, -1.5, 10, 3);
      break;
    case "tank":
    case "brute":
      ctx.fillStyle = "#a8a29e";
      ctx.fillRect(-2, -6, 8, 12);
      ctx.fillStyle = "#78716c";
      ctx.fillRect(6, -4, 12, 8);
      break;
    case "grenadier":
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(10, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      break;
    case "frost":
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(8, -5);
      ctx.lineTo(14, 0);
      ctx.lineTo(8, 5);
      ctx.stroke();
      break;
    case "pyro":
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(8, -6);
      ctx.lineTo(12, 2);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case "shaman":
    case "elite":
      ctx.strokeStyle = e.kind === "elite" ? "#e879f9" : "#c084fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -10);
      ctx.lineTo(6, -14);
      ctx.stroke();
      ctx.fillStyle = "#f0abfc";
      ctx.beginPath();
      ctx.arc(0, -12, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "boss": {
      const c = bossTint ?? "#ff2d95";
      ctx.shadowColor = c;
      ctx.shadowBlur = 10;
      // Unique body mass per boss (identity silhouette)
      if (e.bossId === "frost_titan") {
        // wide ice plate armor
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.moveTo(-14, 10);
        ctx.lineTo(-18, -6);
        ctx.lineTo(-6, -16);
        ctx.lineTo(6, -16);
        ctx.lineTo(18, -6);
        ctx.lineTo(14, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(-10, -4, 20, 8);
        ctx.fillStyle = c;
        ctx.fillRect(0, -5, 20, 10);
        ctx.beginPath();
        ctx.moveTo(20, -8);
        ctx.lineTo(30, 0);
        ctx.lineTo(20, 8);
        ctx.fill();
      } else if (e.bossId === "sand_colossus") {
        // bulky block torso
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(-16, -12, 32, 26);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(-12, -18, 24, 8);
        ctx.fillStyle = c;
        ctx.fillRect(-2, -8, 14, 16);
        ctx.fillRect(12, -4, 16, 8);
      } else if (e.bossId === "void_wraith") {
        // tall spectral form
        ctx.fillStyle = "#2e1065";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c4b5fd";
        ctx.beginPath();
        ctx.ellipse(0, -10, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(24, 0);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
      } else {
        // overlord: crown + dual rail
        ctx.fillStyle = "#831843";
        ctx.beginPath();
        ctx.arc(0, 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(-10, -12);
        ctx.lineTo(-6, -20);
        ctx.lineTo(0, -14);
        ctx.lineTo(6, -20);
        ctx.lineTo(10, -12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = c;
        ctx.fillRect(0, -6, 18, 5);
        ctx.fillRect(0, 1, 18, 5);
        ctx.fillRect(16, -3, 8, 6);
      }
      ctx.shadowBlur = 0;
      break;
    }
    default:
      break;
  }
  ctx.restore();

  // Foot role badge for specials (tiny)
  if (e.kind === "sniper" || e.kind === "assassin" || e.isElite) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = e.kind === "sniper" ? "#fde047" : e.kind === "assassin" ? "#a78bfa" : "#e879f9";
    ctx.beginPath();
    ctx.arc(e.x, e.y + bob + 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
