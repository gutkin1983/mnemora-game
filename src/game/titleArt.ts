/**
 * Title / home poster art — Option A stylized duo (same as combat heroes).
 */
import {
  ensureCharAtlas,
  getCharCanvas,
  type AnimFrame,
} from "./charAtlas";
import { ensurePropAtlas, getPropCanvas, type PropAtlasKey } from "./propAtlas";
import type { WeaponId } from "./types";

const urlCache = new Map<string, string>();
const TITLE_DUO_PNG = "/ui/title-duo-art1.png?v=3.43.0";

export function clearTitleArtCache(): void {
  urlCache.clear();
}

/**
 * Side-by-side male + female pilots — Option A combat look.
 * Prefer prebuilt HD duo PNG; fallback composite from option-a frames / atlas.
 */
export function getTitleDuoDataUrl(_frame: AnimFrame = "idle"): string {
  // Always use prebuilt matched M/F poster (same style + scale)
  return TITLE_DUO_PNG;
}

/** @deprecated use getTitleDuoDataUrl */
export function getTitlePosterDataUrl(
  _weaponId: WeaponId = "pulse_rail",
  _skinTint?: string,
  gender: "male" | "female" = "male",
): string {
  const key = `title_single_a2_${gender}`;
  if (urlCache.has(key)) return urlCache.get(key)!;
  const url =
    gender === "female"
      ? "/sprites/option-a/prod/hero_f_idle.png?v=363"
      : "/sprites/option-a/prod/hero_m_idle.png?v=363";
  urlCache.set(key, url);
  return url;
}

export function getTitlePropDataUrl(kind: PropAtlasKey | string): string {
  const key = `title_prop_${kind}`;
  if (urlCache.has(key)) return urlCache.get(key)!;
  if (typeof document === "undefined") return "";
  ensurePropAtlas();
  const src = getPropCanvas(kind as PropAtlasKey);
  if (!src) return "";
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, 160, 160);
  const url = c.toDataURL("image/png");
  urlCache.set(key, url);
  return url;
}

export function getTitleBossDataUrl(): string {
  const key = "title_boss_a2";
  if (urlCache.has(key)) return urlCache.get(key)!;
  const url = "/sprites/option-a/boss_idle.png?a2";
  urlCache.set(key, url);
  return url;
}


/** Single hero for hangar / equip flash */
export function getTitleHeroDataUrl(gender: "male" | "female" = "male"): string {
  return getTitlePosterDataUrl("pulse_rail", undefined, gender);
}


/** Compact biome tile for home strip */
export function getBiomeCardDataUrl(biome: string): string {
  const map: Record<string, string> = {
    japan: "/ui/biome_japan.png?p1",
    neon: "/ui/biome_neon.png?p1",
    factory: "/ui/biome_factory.png?p1",
    void: "/ui/biome_void.png?p1",
    meadow: "/maps/meadow_ground_art1.png?v=343",
    snow: "/ui/biome_neon.png?p1",
    desert: "/ui/biome_factory.png?p1",
    mountain: "/ui/biome_void.png?p1",
  };
  return map[biome] ?? map.japan;
}

/** ART-1 store key art */
export function getStoreKeyArtUrl(): string {
  return "/ui/store-key-art1.png?v=3.43.0";
}

