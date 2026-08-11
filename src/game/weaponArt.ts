/**
 * Distinct weapon silhouettes for shop icons + hero hand overlay.
 * Canvas-drawn (no emoji) so each gun reads differently in combat & store.
 */
import type { WeaponId } from "./types";
import { WEAPON_DEFS } from "./weapons";

export type GunShape =
  | "rail"
  | "dual"
  | "lance"
  | "cannon"
  | "scatter"
  | "smg"
  | "shotgun"
  | "orb"
  | "rod"
  | "blade"
  | "sprayer"
  | "jet"
  | "prism"
  | "hex"
  | "bow";

export const WEAPON_SHAPE: Record<WeaponId, GunShape> = {
  pulse_rail: "rail",
  twin_blaster: "dual",
  cryo_lance: "lance",
  rail_cannon: "cannon",
  nova_scatter: "scatter",
  vulcan_smg: "smg",
  shard_shotgun: "shotgun",
  plasma_orb: "orb",
  thunder_rod: "rod",
  vortex_blade: "blade",
  acid_sprayer: "sprayer",
  flame_jet: "jet",
  prism_beam: "prism",
  hex_drone: "hex",
  solar_bow: "bow",
};

/** Power stars 1–5 from cost ladder (shop + HUD). */
export function weaponPowerStars(cost: number): number {
  if (cost <= 0) return 1;
  if (cost < 400) return 2;
  if (cost < 650) return 3;
  if (cost < 900) return 4;
  return 5;
}

export function weaponTierLabel(cost: number): string {
  const s = weaponPowerStars(cost);
  return ["", "I", "II", "III", "IV", "V"][s] ?? "I";
}

/** Shop / list icon → data URL (cached). */
const iconCache = new Map<string, string>();

export function getWeaponIconDataUrl(id: WeaponId, size = 96): string {
  const key = `${id}_${size}`;
  const hit = iconCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  drawWeaponIcon(ctx, id, size);
  const url = c.toDataURL("image/png");
  iconCache.set(key, url);
  return url;
}

export function drawWeaponIcon(
  ctx: CanvasRenderingContext2D,
  id: WeaponId,
  size: number,
): void {
  const def = WEAPON_DEFS[id];
  const color = def?.color ?? "#5cf2ff";
  const shape = WEAPON_SHAPE[id] ?? "rail";
  ctx.clearRect(0, 0, size, size);

  // plate
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#1a2230");
  g.addColorStop(1, "#0c1018");
  ctx.fillStyle = g;
  round(ctx, 4, 4, size - 8, size - 8, size * 0.18);
  ctx.fill();
  ctx.strokeStyle = color + "99";
  ctx.lineWidth = 2;
  round(ctx, 4, 4, size - 8, size - 8, size * 0.18);
  ctx.stroke();

  ctx.save();
  ctx.translate(size * 0.5, size * 0.55);
  ctx.scale(size / 64, size / 64);
  drawGunShape(ctx, shape, color, 1);
  ctx.restore();

  // power pips
  const stars = weaponPowerStars(def?.cost ?? 0);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < stars ? color : "#2a3344";
    ctx.beginPath();
    ctx.arc(10 + i * 8, size - 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * In-world rifle overlay aimed with facing angle.
 * Each shape is intentionally different length/profile.
 */
export function drawHeroWeapon(
  ctx: CanvasRenderingContext2D,
  id: WeaponId,
  ang: number,
  handX: number,
  handY: number,
  alpha: number,
  muzzleFlash: number,
): void {
  const def = WEAPON_DEFS[id];
  const color = def?.color ?? "#5cf2ff";
  const shape = WEAPON_SHAPE[id] ?? "rail";
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(ang);
  ctx.globalAlpha = alpha;
  drawGunShape(ctx, shape, color, 1.55); // P0 larger hand weapon
  if (muzzleFlash > 0) {
    const tip = muzzleTipX(shape) * 1.55;
    ctx.fillStyle = "#fff8c8";
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(tip, 0, 3 + muzzleFlash * 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function muzzleTipX(shape: GunShape): number {
  switch (shape) {
    case "cannon":
      return 36;
    case "lance":
      return 40;
    case "shotgun":
      return 28;
    case "smg":
      return 26;
    case "dual":
      return 24;
    case "orb":
      return 22;
    case "rod":
      return 34;
    case "blade":
      return 30;
    case "sprayer":
      return 26;
    case "prism":
    case "hex":
    case "bow":
    case "jet":
      return 24;
    case "scatter":
      return 28;
    case "rail":
    default:
      return 32;
  }
}

/** Local space gun: origin at grip, barrel +X */
function drawGunShape(
  ctx: CanvasRenderingContext2D,
  shape: GunShape,
  color: string,
  s: number,
): void {
  ctx.save();
  ctx.scale(s, s);
  const body = "#2a3344";
  const body2 = "#3d4a63";

  const grip = () => {
    ctx.fillStyle = "#1a2030";
    ctx.fillRect(-8, -2, 10, 7);
  };

  switch (shape) {
    case "rail": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -3, 14, 6);
      ctx.fillStyle = body2;
      ctx.fillRect(10, -2.5, 12, 5);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillRect(20, -1.5, 14, 3);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(6, -4.5, 4, 2);
      break;
    }
    case "dual": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -7, 16, 4);
      ctx.fillRect(-2, 3, 16, 4);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      ctx.fillRect(12, -6.5, 12, 3);
      ctx.fillRect(12, 3.5, 12, 3);
      ctx.shadowBlur = 0;
      break;
    }
    case "lance": {
      grip();
      ctx.fillStyle = body2;
      ctx.fillRect(-2, -2.5, 22, 5);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.lineTo(38, 0);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#a8e6ff";
      ctx.fillRect(8, -4, 6, 2);
      break;
    }
    case "cannon": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-4, -5, 18, 10);
      ctx.fillStyle = body2;
      ctx.beginPath();
      ctx.arc(16, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillRect(20, -3, 16, 6);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(4, -6, 5, 2);
      break;
    }
    case "scatter": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -3, 12, 6);
      ctx.fillStyle = color;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.rotate(i * 0.22);
        ctx.fillRect(8, -1.5, 16, 3);
        ctx.restore();
      }
      break;
    }
    case "smg": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -2.5, 18, 5);
      ctx.fillStyle = "#1a2030";
      ctx.fillRect(2, 3, 10, 4); // mag
      ctx.fillStyle = color;
      ctx.fillRect(14, -1.5, 12, 3);
      ctx.fillRect(6, -4, 8, 2);
      break;
    }
    case "shotgun": {
      grip();
      ctx.fillStyle = body2;
      ctx.fillRect(-2, -4, 14, 8);
      ctx.fillStyle = body;
      ctx.fillRect(10, -3.5, 12, 7);
      ctx.fillStyle = color;
      ctx.fillRect(20, -2.5, 10, 5);
      ctx.fillStyle = "#fb923c";
      ctx.fillRect(8, -5.5, 4, 2);
      break;
    }
    case "orb": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -2, 10, 4);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(16, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f3e8ff";
      ctx.beginPath();
      ctx.arc(14, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }
    case "rod": {
      grip();
      ctx.fillStyle = body2;
      ctx.fillRect(-2, -2, 14, 4);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(16, -4);
      ctx.lineTo(22, 2);
      ctx.lineTo(30, -2);
      ctx.lineTo(36, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }
    case "blade": {
      grip();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(18, -10, 32, 0);
      ctx.quadraticCurveTo(18, 10, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.globalAlpha *= 0.5;
      ctx.fillRect(4, -1, 12, 2);
      break;
    }
    case "sprayer": {
      grip();
      ctx.fillStyle = body;
      ctx.fillRect(-2, -3, 12, 6);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(8, -4);
      ctx.lineTo(24, -8);
      ctx.lineTo(24, 8);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.globalAlpha *= 0.85;
      ctx.fill();
      break;
    }
    case "prism":
    case "hex":
    case "bow":
    case "jet": {
      grip();
      ctx.fillStyle = body2;
      ctx.fillRect(-2, -3, 14, 6);
      const flame = ctx.createLinearGradient(10, 0, 28, 0);
      flame.addColorStop(0, "#fde68a");
      flame.addColorStop(0.5, color);
      flame.addColorStop(1, "rgba(249,115,22,0.2)");
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(10, -5);
      ctx.lineTo(28, 0);
      ctx.lineTo(10, 5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default:
      grip();
      ctx.fillStyle = color;
      ctx.fillRect(0, -2, 20, 4);
  }
  ctx.restore();
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
