/**
 * Path B prop atlas — houses/flora/cover in same MagicaVoxel outline language as chars.
 */
import { ART_BIBLE } from "./artBible";
import type { BiomeKey } from "./visualStyle";

export type PropAtlasKey =
  | "house_meadow"
  | "house_snow"
  | "house_desert"
  | "house_stone"
  | "tree"
  | "pine_snow"
  | "cactus"
  | "crate"
  | "barrier"
  | "cover_rock";

const cache = new Map<string, HTMLCanvasElement>();
let built = false;

export function rebuildPropAtlas() {
  built = false;
  cache.clear();
  ensurePropAtlas();
}

const S = 128;
const V = 4;

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x * V, y * V, w * V, h * V);
}

function cube(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  light = "rgba(255,255,255,0.35)",
  dark = "rgba(0,0,0,0.28)",
) {
  ctx.fillStyle = base;
  ctx.fillRect(x * V, y * V, w * V, h * V);
  ctx.fillStyle = light;
  ctx.fillRect(x * V, y * V, w * V, Math.max(1, (h * V) / 5));
  ctx.fillRect(x * V, y * V, Math.max(1, (w * V) / 6), h * V);
  ctx.fillStyle = dark;
  ctx.fillRect(x * V, (y + h) * V - Math.max(1, (h * V) / 5), w * V, Math.max(1, (h * V) / 5));
  ctx.fillRect((x + w) * V - Math.max(1, (w * V) / 6), y * V, Math.max(1, (w * V) / 6), h * V);
}

function outline(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = S;
  out.height = S;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.filter = "brightness(0)";
  for (const [ox, oy] of [
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
    [2, 2],
    [-2, 2],
  ] as const) {
    ctx.drawImage(src, ox, oy);
  }
  ctx.restore();
  ctx.drawImage(src, 0, 0);
  return out;
}

function paint(key: PropAtlasKey): HTMLCanvasElement {
  const raw = document.createElement("canvas");
  raw.width = S;
  raw.height = S;
  const ctx = raw.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  switch (key) {
    case "house_meadow": {
      // country cottage — denser Path B craft
      cube(ctx, 5, 15, 22, 11, "#c4a574", "#e8d4a8", "#6a5030");
      // foundation
      cube(ctx, 4, 25, 24, 2, "#8a7a60", "#a89878", "#4a4030");
      // roof overhang
      cube(ctx, 3, 9, 26, 7, "#8b3a2a", "#c45c48", "#4a1810");
      cube(ctx, 2, 8, 28, 2, "#6a2818", "#a04030", "#3a1008");
      // door + frame
      cube(ctx, 13, 18, 5, 8, "#5a3a20", "#8a6040", "#2a1810");
      px(ctx, 16, 22, 1, 1, "#ffd166");
      // windows with panes
      cube(ctx, 8, 17, 4, 4, "#7dd3fc", "#e0f2fe", "#0e7490");
      cube(ctx, 20, 17, 4, 4, "#7dd3fc", "#e0f2fe", "#0e7490");
      px(ctx, 9, 18, 1, 2, "#0e7490");
      px(ctx, 21, 18, 1, 2, "#0e7490");
      // chimney + smoke tip
      cube(ctx, 22, 5, 4, 6, "#7a5a48", "#a08070", "#3a2818");
      px(ctx, 23, 4, 2, 1, "#c8d0d8");
      // flower boxes
      cube(ctx, 7, 21, 3, 1, "#3d8b40", "#6faf5a", "#1a4a20");
      cube(ctx, 22, 21, 3, 1, "#3d8b40", "#6faf5a", "#1a4a20");
      break;
    }
    case "house_snow": {
      cube(ctx, 6, 14, 20, 12, "#d8e0e8", "#f0f4f8", "#8a98a8");
      cube(ctx, 4, 8, 24, 7, "#94a3b8", "#cbd5e1", "#475569");
      cube(ctx, 14, 18, 4, 8, "#64748b", "#94a3b8", "#334155");
      cube(ctx, 9, 16, 3, 3, "#bae6fd", "#e0f2fe", "#0369a1");
      // snow cap
      cube(ctx, 3, 7, 26, 2, "#f8fafc", "#ffffff", "#cbd5e1");
      break;
    }
    case "house_desert": {
      // tent
      cube(ctx, 8, 12, 16, 14, "#d4a574", "#e8c090", "#8a6030");
      // peak
      for (let i = 0; i < 8; i++) {
        cube(ctx, 8 + i, 12 - i, 16 - i * 2, 1, "#c09050", "#e0b878", "#6a4020");
      }
      cube(ctx, 14, 18, 4, 8, "#8a5030", "#b07040", "#4a2810");
      // poles
      cube(ctx, 7, 10, 1, 16, "#6a4020", "#8a6030", "#3a2010");
      cube(ctx, 24, 10, 1, 16, "#6a4020", "#8a6030", "#3a2010");
      break;
    }
    case "house_stone": {
      cube(ctx, 6, 12, 20, 14, "#8a9098", "#b0b8c0", "#4a5058");
      cube(ctx, 4, 8, 24, 5, "#6a7078", "#989ea8", "#3a4048");
      cube(ctx, 14, 18, 4, 8, "#3a4048", "#5a6068", "#1a2028");
      cube(ctx, 9, 15, 3, 3, "#fbbf24", "#fde68a", "#b45309");
      cube(ctx, 20, 15, 3, 3, "#fbbf24", "#fde68a", "#b45309");
      break;
    }
    case "tree": {
      cube(ctx, 14, 20, 4, 8, "#6a4420", "#8a6030", "#3a2010");
      cube(ctx, 13, 18, 6, 3, "#5a3820", "#7a5030", "#2a1808");
      cube(ctx, 7, 13, 18, 9, "#2d6a30", "#4a9a48", "#1a3a20");
      cube(ctx, 9, 7, 14, 8, "#3d8b40", "#6faf5a", "#1a4a20");
      cube(ctx, 11, 2, 10, 7, "#4a9a48", "#8fd46a", "#2a5a28");
      cube(ctx, 13, 0, 6, 4, "#5aaa50", "#a0e070", "#2a6a28");
      // highlight leaves
      px(ctx, 12, 5, 2, 2, "#b8f080");
      px(ctx, 18, 10, 2, 1, "#b8f080");
      break;
    }
    case "pine_snow": {
      cube(ctx, 14, 22, 4, 6, "#5a4030", "#7a5840", "#2a1810");
      cube(ctx, 8, 14, 16, 10, "#2d5a3a", "#4a8a58", "#1a3a28");
      cube(ctx, 10, 8, 12, 8, "#3a6a48", "#5a9a68", "#1a4a30");
      cube(ctx, 12, 3, 8, 7, "#2d5a3a", "#4a8a58", "#1a3a28");
      cube(ctx, 7, 13, 18, 2, "#f0f4f8", "#ffffff", "#c0c8d0");
      cube(ctx, 9, 7, 14, 2, "#f0f4f8", "#ffffff", "#c0c8d0");
      break;
    }
    case "cactus": {
      cube(ctx, 13, 10, 5, 16, "#3d8b4a", "#6faf5a", "#1a4a28");
      cube(ctx, 8, 14, 5, 3, "#3d8b4a", "#6faf5a", "#1a4a28");
      cube(ctx, 8, 12, 3, 5, "#3d8b4a", "#6faf5a", "#1a4a28");
      cube(ctx, 18, 16, 5, 3, "#3d8b4a", "#6faf5a", "#1a4a28");
      cube(ctx, 20, 14, 3, 5, "#3d8b4a", "#6faf5a", "#1a4a28");
      break;
    }
    case "crate": {
      cube(ctx, 8, 12, 16, 14, "#a87840", "#d4a060", "#5a3818");
      // planks
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(8 * V, (12 + i * 3.5) * V);
        ctx.lineTo(24 * V, (12 + i * 3.5) * V);
        ctx.stroke();
      }
      cube(ctx, 7, 11, 18, 2, "#8a6030", "#c09050", "#4a3010");
      break;
    }
    case "barrier": {
      cube(ctx, 6, 16, 20, 6, "#6a7078", "#a0a8b0", "#3a4048");
      cube(ctx, 8, 12, 4, 10, "#8a9098", "#c0c8d0", "#4a5058");
      cube(ctx, 20, 12, 4, 10, "#8a9098", "#c0c8d0", "#4a5058");
      cube(ctx, 14, 10, 4, 12, "#ffd166", "#ffe9a8", "#a08030");
      break;
    }
    case "cover_rock": {
      cube(ctx, 8, 16, 16, 8, "#7a8088", "#a8b0b8", "#3a4048");
      cube(ctx, 10, 12, 12, 6, "#8a9098", "#b8c0c8", "#4a5058");
      cube(ctx, 12, 10, 8, 4, "#9aa0a8", "#c8d0d8", "#5a6068");
      break;
    }
  }

  // shared bottom shadow plate
  ctx.fillStyle = ART_BIBLE.shadow.color;
  ctx.beginPath();
  ctx.ellipse(S / 2, S - 10, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  return outline(raw);
}

export function ensurePropAtlas(): void {
  if (built || typeof document === "undefined") return;
  built = true;
  const keys: PropAtlasKey[] = [
    "house_meadow",
    "house_snow",
    "house_desert",
    "house_stone",
    "tree",
    "pine_snow",
    "cactus",
    "crate",
    "barrier",
    "cover_rock",
  ];
  for (const k of keys) cache.set(k, paint(k));
}

export function getPropCanvas(key: PropAtlasKey): HTMLCanvasElement | null {
  ensurePropAtlas();
  return cache.get(key) ?? null;
}

export function propKeyFromSprite(spriteKey: string): PropAtlasKey | null {
  const map: Record<string, PropAtlasKey> = {
    house_meadow: "house_meadow",
    house_country: "house_meadow",
    house_modern: "house_meadow",
    house_snow: "house_snow",
    house_desert: "house_desert",
    house_stone: "house_stone",
    tree: "tree",
    pine_snow: "pine_snow",
    cactus: "cactus",
    crate: "crate",
    barrier: "barrier",
  };
  return map[spriteKey] ?? null;
}

export function coverPropForBiome(biome: BiomeKey): PropAtlasKey {
  switch (biome) {
    case "neon":
      return "crate";
    case "factory":
      return "crate";
    case "void":
      return "cover_rock";
    default:
      return "cover_rock";
  }
}
