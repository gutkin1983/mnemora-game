/**
 * MNEMORA motion logo + splash timing + store frame helpers
 */
import { BRAND } from "./brand";
import { GAME_IDENTITY } from "./config";

export const SPLASH = {
  minMs: 1400,
  maxMs: 3200,
  storageSkip: "mnemora-splash-seen-v1",
  tagline: BRAND.tagline,
  loading: "Loading pilot systems…",
} as const;

/** Store screenshot outer frame (App Store / Play) */
export const STORE_FRAME = {
  width: 1242,
  height: 2688, // classic 6.5" portrait
  pad: 72,
  barH: 120,
  radius: 64,
  colors: {
    bg: BRAND.color.bg,
    edge: BRAND.color.accent,
    edge2: BRAND.color.primary,
    gold: BRAND.color.gold,
    fg: BRAND.color.fg,
    muted: BRAND.color.muted,
  },
  captions: {
    home: "THE RUN REMEMBERS YOU",
    combat: "ECHO DASH · ONE THUMB",
    boss: "BOSS PHASES · READ THE TELLS",
    shop: "LOOKS ONLY · NO P2W",
    death: "WAR DEATH CARDS · SHARE",
    bp: "SEASON PASS · 30 TIERS",
  },
} as const;

export type StoreShotKind = keyof typeof STORE_FRAME.captions;

/**
 * Draw branded frame around an existing screenshot (ImageBitmap / HTMLImageElement / canvas).
 * Returns data URL PNG.
 */
export function paintStoreFrame(
  source: CanvasImageSource,
  kind: StoreShotKind = "home",
  opts?: { caption?: string; showLogo?: boolean },
): string {
  const W = STORE_FRAME.width;
  const H = STORE_FRAME.height;
  const pad = STORE_FRAME.pad;
  const barH = STORE_FRAME.barH;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background gradient brand
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0a1010");
  g.addColorStop(0.45, STORE_FRAME.colors.bg);
  g.addColorStop(1, "#121a28");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Accent glow orbs
  const orb = (x: number, y: number, r: number, c: string) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, c);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  orb(W * 0.15, H * 0.12, 280, "rgba(61,217,212,0.18)");
  orb(W * 0.85, H * 0.88, 320, "rgba(232,93,140,0.14)");

  // Top brand bar
  ctx.fillStyle = "rgba(22,31,28,0.92)";
  ctx.fillRect(0, 0, W, barH);
  ctx.fillStyle = STORE_FRAME.colors.edge;
  ctx.fillRect(0, barH - 3, W * 0.55, 3);
  ctx.fillStyle = STORE_FRAME.colors.edge2;
  ctx.fillRect(W * 0.55, barH - 3, W * 0.45, 3);

  ctx.fillStyle = STORE_FRAME.colors.fg;
  ctx.font = "800 42px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(GAME_IDENTITY.title, pad, 68);

  const caption = opts?.caption ?? STORE_FRAME.captions[kind];
  ctx.fillStyle = STORE_FRAME.colors.muted;
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(caption, W - pad, 64);

  // Device frame rect
  const x = pad;
  const y = barH + pad * 0.55;
  const rw = W - pad * 2;
  const rh = H - y - pad - 100;
  const r = STORE_FRAME.radius;

  // Outer glow stroke
  ctx.save();
  ctx.shadowColor = "rgba(61,217,212,0.45)";
  ctx.shadowBlur = 28;
  roundRect(ctx, x - 4, y - 4, rw + 8, rh + 8, r + 6);
  ctx.strokeStyle = "rgba(61,217,212,0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Clip screenshot into rounded rect
  ctx.save();
  roundRect(ctx, x, y, rw, rh, r);
  ctx.clip();
  // cover-fit source
  const sw = "width" in source && typeof (source as HTMLImageElement).width === "number"
    ? (source as HTMLImageElement).naturalWidth || (source as HTMLImageElement).width
    : W;
  const sh = "height" in source && typeof (source as HTMLImageElement).height === "number"
    ? (source as HTMLImageElement).naturalHeight || (source as HTMLImageElement).height
    : H;
  // better: use canvas dimensions if canvas
  let srcW = 390;
  let srcH = 844;
  if (source instanceof HTMLCanvasElement) {
    srcW = source.width;
    srcH = source.height;
  } else if (source instanceof HTMLImageElement) {
    srcW = source.naturalWidth || source.width;
    srcH = source.naturalHeight || source.height;
  }
  const scale = Math.max(rw / srcW, rh / srcH);
  const dw = srcW * scale;
  const dh = srcH * scale;
  const dx = x + (rw - dw) / 2;
  const dy = y + (rh - dh) / 2;
  ctx.drawImage(source as CanvasImageSource, dx, dy, dw, dh);
  ctx.restore();

  // Frame border
  roundRect(ctx, x, y, rw, rh, r);
  ctx.strokeStyle = "rgba(242,245,240,0.2)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bottom tagline bar
  ctx.fillStyle = "rgba(12,18,16,0.9)";
  ctx.fillRect(0, H - 88, W, 88);
  ctx.fillStyle = STORE_FRAME.colors.gold;
  ctx.font = "700 28px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(BRAND.tagline.toUpperCase(), W / 2, H - 38);

  // corner accents
  ctx.strokeStyle = STORE_FRAME.colors.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad, H - 100);
  ctx.lineTo(pad + 40, H - 100);
  ctx.moveTo(W - pad - 40, H - 100);
  ctx.lineTo(W - pad, H - 100);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

function roundRect(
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

/** Generate solid brand endcard (motion logo final frame) as data URL */
export function paintMotionEndcard(): string {
  const W = 1080;
  const H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0c1210");
  g.addColorStop(1, "#152028");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // trails
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(61,217,212,0.12)" : "rgba(232,93,140,0.1)";
    ctx.lineWidth = 18 - i;
    ctx.beginPath();
    ctx.moveTo(W * 0.2 + i * 12, H * 0.25);
    ctx.quadraticCurveTo(W * 0.5, H * 0.45 + i * 8, W * 0.78 - i * 10, H * 0.62);
    ctx.stroke();
  }

  ctx.fillStyle = BRAND.color.fg;
  ctx.font = "800 96px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(GAME_IDENTITY.title, W / 2, H * 0.48);

  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(BRAND.tagline.toUpperCase(), W / 2, H * 0.48 + 56);

  ctx.fillStyle = BRAND.color.gold;
  ctx.font = "800 36px Orbitron, system-ui, sans-serif";
  ctx.fillText("PLAY FREE", W / 2, H * 0.62);

  return c.toDataURL("image/png");
}
