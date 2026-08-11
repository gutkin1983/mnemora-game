/**
 * Unified MagicaVoxel visual language — Path B art upgrade.
 * Multi-layer floors, biome atmosphere, shared grade/outline.
 */
import { ART_BIBLE } from "./artBible";

export type BiomeKey = "japan" | "neon" | "factory" | "void";

export const STYLE = {
  cell: 16,
  outline: ART_BIBLE.outline.color,
  outlineWidth: ART_BIBLE.outline.width,
  grade: `contrast(${ART_BIBLE.grade.contrast}) saturate(${ART_BIBLE.grade.saturate}) brightness(${ART_BIBLE.grade.brightness}) drop-shadow(0 0 0.5px #1a1410)`,
  flashGrade: "brightness(2.4) saturate(0.25) contrast(1.1)",
  shadow: ART_BIBLE.shadow.color,
  propAlpha: 0.98,
  floorPixel: 12, // P0 denser painted tiles
} as const;

export const BIOME_VOXELS: Record<
  BiomeKey,
  {
    base: string;
    alt: string;
    dark: string;
    accent: string;
    dirt: string;
    detail: string;
    path: string;
  }
> = {
  japan: {
    base: "#6faf5a",
    alt: "#5f9a4c",
    dark: "#4a7a3a",
    accent: "#8fd46a",
    dirt: "#8a6a40",
    detail: "#a8d878",
    path: "#9a7a48",
  },
  neon: {
    base: "#d8e6f2",
    alt: "#c4d4e4",
    dark: "#9eb0c4",
    accent: "#eef6ff",
    dirt: "#a8b8c8",
    detail: "#f0f6fc",
    path: "#b8c4d0",
  },
  factory: {
    base: "#d2a060",
    alt: "#c09050",
    dark: "#a07038",
    accent: "#e0b878",
    dirt: "#8a6030",
    detail: "#ecc888",
    path: "#b88850",
  },
  void: {
    base: "#8a9098",
    alt: "#747a84",
    dark: "#585e66",
    accent: "#a8b0b8",
    dirt: "#4a5058",
    detail: "#b8c0c8",
    path: "#6a7078",
  },
};

const patternCache = new Map<string, CanvasPattern | HTMLCanvasElement>();

/** Multi-layer voxel floor — base tiles + organic clumps + path noise (not photo grass) */
export function getVoxelFloorSource(biome: BiomeKey): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = `floor_v3_${biome}`;
  const cached = patternCache.get(key);
  if (cached instanceof HTMLCanvasElement) return cached;

  const pal = BIOME_VOXELS[biome] ?? BIOME_VOXELS.japan;
  const S = 160;
  const cell = STYLE.floorPixel;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  const cols = S / cell;
  const rows = S / cell;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const n = ((x * 17 + y * 31 + x * y * 3) % 11) / 11;
      const path = ((x + y) % 7 === 0 || (x * 2 + y) % 9 === 0) && n < 0.45;
      let top = n > 0.78 ? pal.accent : n > 0.45 ? pal.base : n > 0.22 ? pal.alt : pal.dark;
      if (path) top = pal.path;
      if (n > 0.9) top = pal.detail;
      const px = x * cell;
      const py = y * cell;
      ctx.fillStyle = top;
      ctx.fillRect(px, py, cell, cell);
      // cube bevel
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(px, py, cell, 2);
      ctx.fillRect(px, py, 2, cell);
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(px, py + cell - 2, cell, 2);
      ctx.fillRect(px + cell - 2, py, 2, cell);
      // micro clutter
      if (n < 0.1) {
        ctx.fillStyle = pal.dirt;
        ctx.fillRect(px + 4, py + 5, 3, 3);
      }
      if (n > 0.85 && biome === "japan") {
        ctx.fillStyle = "rgba(200,230,120,0.35)";
        ctx.fillRect(px + 6, py + 4, 2, 2);
      }
      if (biome === "neon" && n > 0.7) {
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.fillRect(px + 3, py + 3, 4, 2);
      }
      if (biome === "factory" && n < 0.15) {
        ctx.fillStyle = "rgba(120,70,30,0.4)";
        ctx.fillRect(px + 2, py + 8, 8, 2);
      }
      if (biome === "void" && (x + y) % 5 === 0) {
        ctx.fillStyle = "rgba(180,190,200,0.15)";
        ctx.fillRect(px, py, cell, 1);
      }
      // P0: macro clumps (painted, not photo)
      if ((x + y * 3) % 11 === 0) {
        ctx.fillStyle = pal.dark + "99";
        ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        ctx.fillStyle = pal.accent;
        ctx.fillRect(px + 3, py + 3, 3, 3);
      }
      if (biome === "japan" && (x * y) % 13 === 0) {
        ctx.fillStyle = "rgba(255,220,100,0.15)";
        ctx.fillRect(px + 2, py + 2, 2, 2);
      }
    }
  }
  // edge vignette for depth
  const vig = ctx.createRadialGradient(S/2, S/2, S*0.2, S/2, S/2, S*0.7);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.12)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, S, S);
  // soft grid
  ctx.strokeStyle = "rgba(0,0,0,0.05)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= cols; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell + 0.5, 0);
    ctx.lineTo(i * cell + 0.5, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cell + 0.5);
    ctx.lineTo(S, i * cell + 0.5);
    ctx.stroke();
  }

  patternCache.set(key, c);
  return c;
}

const meadowImgCache: { img: HTMLImageElement | null; ready: boolean } = {
  img: null,
  ready: false,
};

function getMeadowArtFloor(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof Image === "undefined") return null;
  if (!meadowImgCache.img) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      meadowImgCache.ready = true;
    };
    img.src = "/maps/meadow_ground_art1.png?v=343";
    meadowImgCache.img = img;
  }
  if (!meadowImgCache.ready || !meadowImgCache.img?.complete) return null;
  try {
    const pat = ctx.createPattern(meadowImgCache.img, "repeat");
    if (pat && "setTransform" in pat) {
      const m = new DOMMatrix();
      m.a = 0.55;
      m.d = 0.55;
      pat.setTransform(m);
    }
    return pat;
  } catch {
    return null;
  }
}

export function getVoxelFloorPattern(
  ctx: CanvasRenderingContext2D,
  biome: BiomeKey,
): CanvasPattern | null {
  // ART-1 meadow painted ground
  if (biome === "japan" || biome === "neon") {
    const art = getMeadowArtFloor(ctx);
    if (art) return art;
  }
  const src = getVoxelFloorSource(biome);
  if (!src) return null;
  const pat = ctx.createPattern(src, "repeat");
  if (pat && "setTransform" in pat) {
    const m = new DOMMatrix();
    m.a = 1.2;
    m.d = 1.2;
    pat.setTransform(m);
  }
  return pat;
}

/** Far parallax wash (hills / haze) — painted cubes, not photo */
export function drawBiomeParallax(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  biome: BiomeKey,
  time: number,
) {
  const mood = ART_BIBLE.biomeMood[biome];
  // sky band above arena
  const sky = ctx.createLinearGradient(x, y, x, y + MARGIN_SAFE(h));
  sky.addColorStop(0, mood.sky);
  sky.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, Math.min(h * 0.35, 180));
  ctx.globalAlpha = 1;

  // distant cube hills
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = mood.accent;
  const baseY = y + 40 + Math.sin(time * 0.2) * 2;
  for (let i = 0; i < 8; i++) {
    const hx = x + (i / 8) * w + 20;
    const hh = 28 + ((i * 17) % 24);
    ctx.fillRect(hx, baseY - hh * 0.3, 36, hh);
  }
  ctx.globalAlpha = 1;
}

function MARGIN_SAFE(h: number) {
  return Math.min(h * 0.28, 160);
}

export function drawBiomeWash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  biome: BiomeKey,
) {
  const mood = ART_BIBLE.biomeMood[biome];
  ctx.fillStyle = "rgba(0,0,0,0.04)";
  ctx.fillRect(x, y, w, h);
  const v = ctx.createRadialGradient(
    x + w / 2,
    y + h / 2,
    h * 0.2,
    x + w / 2,
    y + h / 2,
    h * 0.75,
  );
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(0.7, "rgba(20,14,10,0.06)");
  v.addColorStop(1, "rgba(20,14,10,0.2)");
  ctx.fillStyle = v;
  ctx.fillRect(x, y, w, h);
  // warm corner light
  const g = ctx.createRadialGradient(x + w * 0.2, y + h * 0.15, 10, x + w * 0.2, y + h * 0.15, w * 0.45);
  g.addColorStop(0, `${mood.dust}22`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Biome ambient motes (leaves / snow / dust / ash) */
export function drawBiomeMotes(
  ctx: CanvasRenderingContext2D,
  roomW: number,
  roomH: number,
  biome: BiomeKey,
  time: number,
  quality: "high" | "med" | "low",
) {
  if (quality === "low") return;
  const n = quality === "high" ? 22 : 12;
  const mood = ART_BIBLE.biomeMood[biome];
  ctx.fillStyle = mood.dust;
  for (let i = 0; i < n; i++) {
    const speed = 12 + (i % 5) * 4;
    const px = ((i * 97 + time * speed) % (roomW + 280)) - 140;
    const py = ((i * 53 + time * (speed * 0.6)) % (roomH + 160)) - 80;
    const r = 1.2 + (i % 3) * 0.6;
    ctx.globalAlpha = 0.2 + (i % 4) * 0.06;
    ctx.beginPath();
    if (biome === "japan") {
      // leaf diamond
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time + i);
      ctx.fillRect(-r, -r * 0.4, r * 2, r * 0.8);
      ctx.restore();
    } else {
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function biomeFromTheme(theme?: string): BiomeKey {
  if (theme === "neon" || theme === "factory" || theme === "void" || theme === "japan") return theme;
  return "japan";
}

/** Soft elliptical ground shadow under unit feet */
export function drawUnitShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha = 1,
) {
  ctx.save();
  ctx.fillStyle = ART_BIBLE.shadow.color;
  ctx.globalAlpha = 0.85 * alpha;
  ctx.beginPath();
  ctx.ellipse(
    x,
    y + 4,
    radius * ART_BIBLE.shadow.scaleX * 2.4,
    radius * ART_BIBLE.shadow.scaleY * 2.4,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();
}

/** Hero personal light blob */
export function drawHeroLight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pulse = 1,
) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 48 * pulse);
  g.addColorStop(0, ART_BIBLE.light.heroBlob);
  g.addColorStop(1, "rgba(255,236,180,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y + 6, 48 * pulse, 0, Math.PI * 2);
  ctx.fill();
}
