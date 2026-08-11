/**
 * Voxel "shader" optimizer — pre-bakes MagicaVoxel look into atlases.
 *
 * Problem: per-frame CSS filters + 6-pass outlines + shadows = mobile killer.
 * Solution: one offline bake per sprite key → single drawImage in the game loop.
 *
 * Quality tiers (from animPerf):
 *   high — outline + grade + rim baked
 *   med  — outline + grade, thinner
 *   low  — grade only, no outline bake
 */

import { getAnimPerf, type AnimQuality } from "./animPerf";
import { STYLE } from "./visualStyle";

export type BakeKind = "char" | "prop" | "item";

interface BakedSprite {
  canvas: HTMLCanvasElement;
  /** Content width/height in bake space */
  w: number;
  h: number;
  /** Feet anchor from bottom */
  feet: number;
  quality: AnimQuality;
  kind: BakeKind;
}

const bakeCache = new Map<string, BakedSprite>();
const inflight = new Set<string>();

/** Max bake height — keeps memory small, scales at draw */
const BAKE_H = 128;

function cacheKey(srcKey: string, kind: BakeKind, q: AnimQuality): string {
  return `${srcKey}|${kind}|${q}|v3-pathb`;
}

/**
 * Pixel-ish grade without CSS filter at runtime.
 * Runs once on bake canvas via filter (OK offline).
 */
function bakeFromImage(
  img: HTMLImageElement,
  kind: BakeKind,
  quality: AnimQuality,
): BakedSprite | null {
  if (!img.complete || img.naturalWidth < 1) return null;
  if (typeof document === "undefined") return null;

  const aspect = img.naturalWidth / img.naturalHeight;
  const h = BAKE_H;
  const w = Math.min(Math.round(h * aspect), kind === "prop" ? Math.round(h * 1.25) : Math.round(h * 1.2));
  const pad = quality === "low" ? 2 : 4;
  const cw = w + pad * 2;
  const ch = h + pad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { alpha: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "low";

  const dx = pad;
  const dy = pad;

  // Outline pass (baked once)
  if (quality !== "low") {
    const o = quality === "high" ? 2.2 : 1.6;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.filter = "brightness(0)";
    // 4-dir only on med, 4+diag on high (was 6 every frame)
    const offs: [number, number][] =
      quality === "high"
        ? [
            [o, 0],
            [-o, 0],
            [0, o],
            [0, -o],
            [o * 0.7, o * 0.7],
            [-o * 0.7, o * 0.7],
          ]
        : [
            [o, 0],
            [-o, 0],
            [0, o],
            [0, -o],
          ];
    for (const [ox, oy] of offs) {
      ctx.drawImage(img, dx + ox, dy + oy, w, h);
    }
    ctx.restore();
  }

  // Main grade — applied once into pixels
  ctx.save();
  if (kind === "prop") {
    ctx.filter = "contrast(1.06) saturate(0.95) brightness(0.98)";
  } else {
    ctx.filter = STYLE.grade;
  }
  ctx.drawImage(img, dx, dy, w, h);
  ctx.restore();

  // Rim light for characters only (high/med)
  if (kind === "char" && quality !== "low") {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = quality === "high" ? 0.14 : 0.1;
    const rg = ctx.createLinearGradient(0, dy, 0, dy + h * 0.42);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(dx, dy, w, h * 0.42);
    ctx.restore();
  }

  return {
    canvas,
    w: cw,
    h: ch,
    feet: pad,
    quality,
    kind,
  };
}

/** Bake from procedural canvas (Path B char atlas) */
export function bakeFromCanvas(
  srcKey: string,
  src: HTMLCanvasElement,
  kind: BakeKind,
): BakedSprite | null {
  if (typeof document === "undefined") return null;
  if (src.width < 1) return null;
  const q = getAnimPerf().quality;
  const key = cacheKey(srcKey, kind, q);
  const hit = bakeCache.get(key);
  if (hit) return hit;

  const aspect = src.width / src.height;
  const h = BAKE_H;
  const w = Math.min(Math.round(h * aspect), kind === "prop" ? Math.round(h * 1.25) : Math.round(h * 1.15));
  const pad = q === "low" ? 2 : 4;
  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { alpha: true })!;
  ctx.imageSmoothingEnabled = false;
  const dx = pad;
  const dy = pad;

  // Atlas already has outline — light re-grade only
  ctx.save();
  ctx.filter = kind === "char" ? STYLE.grade : "contrast(1.05) saturate(1.02)";
  ctx.drawImage(src, dx, dy, w, h);
  ctx.restore();

  if (kind === "char" && q === "high") {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.1;
    const rg = ctx.createLinearGradient(0, dy, 0, dy + h * 0.4);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(dx, dy, w, h * 0.4);
    ctx.restore();
  }

  const baked: BakedSprite = {
    canvas,
    w: cw,
    h: ch,
    feet: pad,
    quality: q,
    kind,
  };
  bakeCache.set(key, baked);
  if (bakeCache.size > 48) {
    const first = bakeCache.keys().next().value;
    if (first && first !== key) bakeCache.delete(first);
  }
  return baked;
}

/** Get or schedule bake. Returns null until image ready. */
export function getBakedVoxel(
  srcKey: string,
  img: HTMLImageElement,
  kind: BakeKind,
): BakedSprite | null {
  const q = getAnimPerf().quality;
  const key = cacheKey(srcKey, kind, q);
  const hit = bakeCache.get(key);
  if (hit) return hit;

  if (!img.complete || img.naturalWidth < 1) return null;
  if (inflight.has(key)) return bakeCache.get(key) ?? null;

  inflight.add(key);
  // Sync bake is fine — once per key/quality (~dozen sprites)
  const baked = bakeFromImage(img, kind, q);
  inflight.delete(key);
  if (baked) {
    bakeCache.set(key, baked);
    // Drop other quality variants if > 24 entries (memory)
    if (bakeCache.size > 36) {
      const first = bakeCache.keys().next().value;
      if (first && first !== key) bakeCache.delete(first);
    }
  }
  return baked;
}

/**
 * Fast path draw: 1× drawImage of baked atlas + cheap shadow (no filter).
 */
export function drawBakedVoxel(
  ctx: CanvasRenderingContext2D,
  baked: BakedSprite,
  x: number,
  y: number,
  drawH: number,
  flipX: boolean,
  alpha: number,
  flash: boolean,
  tint?: string | null,
  opts?: { prop?: boolean; char?: boolean },
): void {
  const scale = drawH / (baked.h - baked.feet * 2 || baked.h);
  const dw = baked.w * scale;
  const dh = baked.h * scale;
  const q = getAnimPerf().quality;

  ctx.save();
  ctx.translate(x, y);
  if (flipX) ctx.scale(-1, 1);

  // Contact shadow — skip ellipse path on low (simple rect-ish)
  if (q !== "low") {
    ctx.fillStyle = STYLE.shadow;
    ctx.beginPath();
    ctx.ellipse(0, 3, dw * (opts?.prop ? 0.26 : 0.3), Math.max(3, drawH * 0.04), 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(18,14,10,0.18)";
    ctx.fillRect(-dw * 0.22, 1, dw * 0.44, 3);
  }

  const dx = -dw / 2;
  const dy = -drawH + 3 - baked.feet * scale;

  ctx.imageSmoothingEnabled = false; // chunky voxels
  ctx.globalAlpha = alpha;

  if (flash) {
    // Only flash uses runtime filter (rare)
    ctx.filter = STYLE.flashGrade;
    ctx.drawImage(baked.canvas, dx, dy, dw, dh);
    ctx.filter = "none";
  } else {
    // No shadowBlur on atlas (was expensive) — baked looks solid
    ctx.drawImage(baked.canvas, dx, dy, dw, dh);
  }

  if (tint && !flash && q !== "low") {
    // Cheap tint: multiply via source-atop only if tint set
    ctx.save();
    ctx.beginPath();
    ctx.rect(dx, dy, dw, dh);
    ctx.clip();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = alpha * (opts?.prop ? 0.08 : opts?.char ? 0.16 : 0.12);
    ctx.fillStyle = tint;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
  }

  if (opts?.char && q === "high") {
    ctx.globalAlpha = alpha * 0.22;
    ctx.strokeStyle = "rgba(20,14,10,0.3)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, dw * 0.2, 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/** Invalidate bakes when quality tier changes */
let lastQ: AnimQuality | null = null;
export function syncVoxelShaderQuality(): void {
  const q = getAnimPerf().quality;
  if (lastQ === q) return;
  lastQ = q;
  // Keep old bakes; getBakedVoxel keys include quality so no stale draws
}

export function voxelShaderStats() {
  return { baked: bakeCache.size, bakeH: BAKE_H };
}
