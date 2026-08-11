/**
 * Unified MagicaVoxel art atlas + Path B char atlas (unique silhouettes).
 * Characters prefer procedural atlas → PNG fallback → bake.
 */

import { STYLE } from "./visualStyle";
import { drawBakedVoxel, getBakedVoxel, syncVoxelShaderQuality, bakeFromCanvas } from "./voxelShader";
import {
  ensureCharAtlas,
  getCharCanvas,
  charKeyForEnemy,
  charKeyForSprite,
  animFrameFromState,
  type CharAtlasKey,
  type AnimFrame,
} from "./charAtlas";
import {
  ensurePropAtlas,
  getPropCanvas,
  propKeyFromSprite,
} from "./propAtlas";
import { enemyDrawH } from "./artBible";
import { drawOptionASprite, preloadOptionASprites, OPTION_A } from "./optionASprites";

export type SpriteKey =
  | "hero"
  | "runner"
  | "shooter"
  | "turret"
  | "drone"
  | "tank"
  | "elite"
  | "boss"
  | "sakura"
  | "medkit"
  | "coin"
  | "crystal"
  | "shield_item"
  | "house_country"
  | "house_modern"
  | "house_meadow"
  | "house_snow"
  | "house_desert"
  | "house_stone"
  | "tree"
  | "pine_snow"
  | "cactus"
  | "crate"
  | "barrier";

export type FloorKey = "japan" | "neon" | "factory" | "void";

const urls: Record<SpriteKey, string> = {
  hero: "/sprites/hero.png",
  runner: "/sprites/runner.png",
  shooter: "/sprites/shooter.png",
  turret: "/sprites/turret.png",
  drone: "/sprites/drone.png",
  tank: "/sprites/tank.png",
  elite: "/sprites/elite.png",
  boss: "/sprites/boss.png",
  sakura: "/props/sakura.png",
  medkit: "/sprites/medkit.png",
  coin: "/sprites/coin.png",
  crystal: "/sprites/crystal.png",
  shield_item: "/sprites/shield_item.png",
  house_country: "/props/house-meadow.png",
  house_modern: "/props/house-meadow.png",
  house_meadow: "/props/house-meadow.png",
  house_snow: "/props/cabin-snow.png",
  house_desert: "/props/tent-desert.png",
  house_stone: "/props/house-stone.png",
  tree: "/props/tree.png",
  pine_snow: "/props/pine-snow.png",
  cactus: "/props/cactus.png",
  crate: "/props/crate.png",
  barrier: "/props/barrier.png",
};

/** Phase 0: photo floors quarantined — combat uses Path B voxel floors only */
const floorUrls: Record<FloorKey, string> = {
  japan: "",
  neon: "",
  factory: "",
  void: "",
};

export function themePropSet(theme: string): {
  houseA: SpriteKey;
  houseB: SpriteKey;
  flora: SpriteKey;
  cover: SpriteKey;
} {
  switch (theme) {
    case "neon":
      return { houseA: "house_snow", houseB: "house_snow", flora: "pine_snow", cover: "crate" };
    case "factory":
      return { houseA: "house_desert", houseB: "house_desert", flora: "cactus", cover: "crate" };
    case "void":
      return { houseA: "house_stone", houseB: "house_stone", flora: "tree", cover: "barrier" };
    case "japan":
    default:
      return { houseA: "house_meadow", houseB: "house_meadow", flora: "tree", cover: "crate" };
  }
}

const cache = new Map<SpriteKey, HTMLImageElement | null>();
const floorCache = new Map<FloorKey, HTMLImageElement | null>();
let started = false;

const VER = "v50-path-b-art";

export function preloadSprites() {
  if (started || typeof Image === "undefined") return;
  started = true;
  ensureCharAtlas();
  ensurePropAtlas();
  preloadOptionASprites();
  for (const key of Object.keys(urls) as SpriteKey[]) {
    const img = new Image();
    img.decoding = "async";
    img.src = `${urls[key]}?${VER}`;
    img.onload = () => {
      cache.set(key, img);
      const kind = CHAR_KEYS.has(key) ? "char" : PROP_KEYS.has(key) ? "prop" : "item";
      // Prefer atlas for characters
      const atlasKey = charKeyForSprite(key);
      const canvas = atlasKey ? getCharCanvas(atlasKey) : null;
      if (canvas) {
        bakeFromCanvas(key, canvas, kind);
      } else {
        getBakedVoxel(key, img, kind);
      }
    };
    img.onerror = () => {
      cache.set(key, null);
      const atlasKey = charKeyForSprite(key);
      const canvas = atlasKey ? getCharCanvas(atlasKey) : null;
      if (canvas) bakeFromCanvas(key, canvas, "char");
    };
    cache.set(key, null);
  }
  // Prebake all enemy atlas roles (including ones without PNG)
  const roles: CharAtlasKey[] = [
    "hero","runner","swarmling","assassin","shooter","sniper","turret",
    "drone","tank","brute","elite","grenadier","shaman","frost","pyro","boss",
  ];
  for (const role of roles) {
    for (const fr of ["idle","walk0","walk1","walk2","walk3","shoot"] as const) {
      const canvas = getCharCanvas(role, fr);
      if (canvas) bakeFromCanvas(`enemy_${role}|${fr}`, canvas, "char");
    }
  }
  for (const key of Object.keys(floorUrls) as FloorKey[]) {
    const img = new Image();
    img.decoding = "async";
    img.src = `${floorUrls[key]}?${VER}`;
    img.onload = () => floorCache.set(key, img);
    img.onerror = () => floorCache.set(key, null);
    floorCache.set(key, null);
  }
}

export function getFloorImage(_theme?: string): HTMLImageElement | null {
  // Phase 0 art quarantine — never return photo floors
  return null;
}

export function getSprite(key: SpriteKey): HTMLImageElement | null {
  if (!started) preloadSprites();
  const img = cache.get(key);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

const PROP_KEYS = new Set<SpriteKey>([
  "sakura",
  "house_country",
  "house_modern",
  "house_meadow",
  "house_snow",
  "house_desert",
  "house_stone",
  "tree",
  "pine_snow",
  "cactus",
  "crate",
  "barrier",
]);

const CHAR_KEYS = new Set<SpriteKey>([
  "hero",
  "runner",
  "shooter",
  "turret",
  "drone",
  "tank",
  "elite",
  "boss",
]);

/**
 * Draw character from Path B atlas (unique per role) or PNG bake.
 */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  key: SpriteKey,
  x: number,
  y: number,
  h: number,
  ang = 0,
  alpha = 1,
  flash = false,
  tint?: string | null,
  frame: AnimFrame = "idle",
  gender?: "male" | "female",
  skinId?: string,
) {
  syncVoxelShaderQuality();
  if (!started) preloadSprites();

  const isProp = PROP_KEYS.has(key);
  const isChar = CHAR_KEYS.has(key);
  const kind = isChar ? "char" : isProp ? "prop" : "item";
  const drawH = isProp ? h * 0.92 : h;
  const flip = isChar && Math.cos(ang) < -0.08;
  const a = alpha * (isProp ? STYLE.propAlpha : 1);

  // Option A stylized Archero sheets first (real art)
  if (isChar && OPTION_A.enabled) {
    if (
      drawOptionASprite(
        ctx, key, x, y, drawH, ang, a, flash, frame, gender, key,
        performance.now() / 1000, skinId,
      )
    ) {
      return true;
    }
  }

  // Characters: procedural atlas fallback
  if (isChar) {
    let atlasKey = charKeyForSprite(key);
    if (key === "hero" && gender === "female") atlasKey = "hero_female";
    const canvas = atlasKey ? getCharCanvas(atlasKey, frame) : null;
    if (canvas) {
      const baked = bakeFromCanvas(`${key}|${frame}`, canvas, "char");
      if (baked) {
        drawBakedVoxel(ctx, baked, x, y, drawH, flip, a, flash, tint, {
          prop: false,
          char: true,
        });
        return true;
      }
      // raw canvas blit
      const aspect = canvas.width / canvas.height;
      const w = Math.min(drawH * aspect, drawH * 1.15);
      ctx.save();
      ctx.translate(x, y);
      if (flip) ctx.scale(-1, 1);
      ctx.globalAlpha = a;
      ctx.imageSmoothingEnabled = false;
      if (flash) ctx.filter = STYLE.flashGrade;
      ctx.drawImage(canvas, -w / 2, -drawH + 3, w, drawH);
      ctx.restore();
      return true;
    }
  }

  // Path B prop atlas (unified outline with characters)
  if (isProp) {
    const pk = propKeyFromSprite(key);
    const pc = pk ? getPropCanvas(pk) : null;
    if (pc) {
      const baked = bakeFromCanvas(`prop_${pk}`, pc, "prop");
      if (baked) {
        drawBakedVoxel(ctx, baked, x, y, drawH, false, a, flash, tint, {
          prop: true,
          char: false,
        });
        return true;
      }
      const aspect = pc.width / pc.height;
      const w = Math.min(drawH * aspect, drawH * 1.35);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = a;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pc, -w / 2, -drawH + 3, w, drawH);
      ctx.restore();
      return true;
    }
  }

  const img = getSprite(key);
  if (!img) return false;

  const baked = getBakedVoxel(key, img, kind);
  if (baked) {
    drawBakedVoxel(ctx, baked, x, y, drawH, flip, a, flash, tint, {
      prop: isProp,
      char: isChar,
    });
    return true;
  }

  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const w = Math.min(drawH * aspect, drawH * 1.2);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = a;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, -w / 2, -drawH + 3, w, drawH);
  ctx.restore();
  return true;
}

/** Draw enemy by kind — uses full role atlas (sniper ≠ shooter tint) */
export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  h: number,
  ang = 0,
  alpha = 1,
  flash = false,
  tint?: string | null,
  frame: AnimFrame = "idle",
  bossPhase = 0,
) {
  syncVoxelShaderQuality();
  // Option A stylized sheets (Archero-class)
  if (OPTION_A.enabled) {
    const drawH0 = h || enemyDrawH(kind);
    if (
      drawOptionASprite(
        ctx, kind, x, y, drawH0, ang, alpha, flash, frame, undefined, kind,
        performance.now() / 1000, undefined, bossPhase,
      )
    ) {
      return true;
    }
  }
  ensureCharAtlas();
  const atlasKey = charKeyForEnemy(kind);
  const canvas = getCharCanvas(atlasKey, frame);
  const drawH = h || enemyDrawH(kind);
  const flip = Math.cos(ang) < -0.08;
  if (canvas) {
    const bakeKey = `enemy_${atlasKey}|${frame}`;
    const baked = bakeFromCanvas(bakeKey, canvas, "char");
    if (baked) {
      drawBakedVoxel(ctx, baked, x, y, drawH, flip, alpha, flash, tint, {
        prop: false,
        char: true,
      });
      return true;
    }
    const aspect = canvas.width / canvas.height;
    const w = Math.min(drawH * aspect, drawH * 1.15);
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    if (flash) ctx.filter = STYLE.flashGrade;
    ctx.drawImage(canvas, -w / 2, -drawH + 3, w, drawH);
    ctx.restore();
    return true;
  }
  // fallback PNG role
  return drawSprite(ctx, enemySpriteKey(kind), x, y, drawH, ang, alpha, flash, tint);
}

export function enemySpriteKey(kind: string): SpriteKey {
  switch (kind) {
    case "runner":
    case "swarmling":
    case "assassin":
      return "runner";
    case "shooter":
    case "sniper":
    case "grenadier":
      return "shooter";
    case "turret":
      return "turret";
    case "drone":
    case "frost":
    case "pyro":
    case "shaman":
      return "drone";
    case "tank":
    case "brute":
      return "tank";
    case "elite":
      return "elite";
    case "boss":
      return "boss";
    default:
      return "runner";
  }
}

export function enemyRoleLabel(kind: string): string {
  switch (kind) {
    case "runner":
      return "CLAW";
    case "swarmling":
      return "MITE";
    case "assassin":
      return "SHADE";
    case "shooter":
      return "ARCHER";
    case "turret":
      return "TURRET";
    case "drone":
      return "DRONE";
    case "tank":
      return "KNIGHT";
    case "brute":
      return "BRUTE";
    case "elite":
      return "MAGE";
    case "boss":
      return "OVERLORD";
    case "grenadier":
      return "BOMBER";
    case "sniper":
      return "SNIPER";
    case "shaman":
      return "SHAMAN";
    case "frost":
      return "FROST";
    case "pyro":
      return "PYRO";
    default:
      return kind.toUpperCase();
  }
}

/** Soft role tint — atlas already unique; light accent only */
export function enemyTint(kind: string): string | null {
  switch (kind) {
    case "assassin":
      return "#a78bfa";
    case "sniper":
      return "#fde047";
    case "frost":
      return "#7dd3fc";
    case "pyro":
    case "grenadier":
      return "#fb923c";
    case "brute":
      return "#f97316";
    case "swarmling":
      return "#86efac";
    case "shaman":
      return "#c084fc";
    case "elite":
      return "#e879f9";
    case "boss":
      return "#ff2d95";
    default:
      return null;
  }
}

export { animFrameFromState } from "./charAtlas";
export type { AnimFrame } from "./charAtlas";
