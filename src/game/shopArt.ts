/**
 * Shop product art — ART-1 weapon icons (v3) + skins v2 fallback.
 */
import type { SkinId, WeaponId } from "./types";

/** Map each weapon id → ART-1 icon slug */
const WEAPON_ICON_SLUG: Record<string, string> = {
  pulse_rail: "beam",
  twin_blaster: "stream",
  cryo_lance: "pierce",
  rail_cannon: "blast",
  nova_scatter: "spray",
  vulcan_smg: "stream",
  shard_shotgun: "spray",
  plasma_orb: "blast",
  thunder_rod: "lock",
  vortex_blade: "pierce",
  acid_sprayer: "spray",
  flame_jet: "blast",
  prism_beam: "beam",
  hex_drone: "lock",
  solar_bow: "crystal",
};

const weaponUrl = (id: WeaponId) => {
  const slug = WEAPON_ICON_SLUG[id] || "starter";
  return `/shop/weapons_v3/${slug}.png?v=343`;
};
const skinUrl = (id: SkinId) => `/shop/skins_v3/${id}.png?v=345`;

const okCache = new Map<string, boolean>();
const preloadStarted = new Set<string>();
const listeners = new Set<() => void>();

function preload(url: string): void {
  if (typeof Image === "undefined" || preloadStarted.has(url)) return;
  preloadStarted.add(url);
  const img = new Image();
  img.onload = () => {
    okCache.set(url, true);
    listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        /* */
      }
    });
  };
  img.onerror = () => okCache.set(url, false);
  img.src = url;
}

export function subscribeShopArt(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Unique staged product cards — ART-1 weapon icons */
export function getWeaponShopArt(id: WeaponId): string {
  const url = weaponUrl(id);
  preload(url);
  return url;
}

export function getSkinShopArt(id: SkinId): string {
  const url = skinUrl(id);
  preload(url);
  return url;
}

export function preloadShopArt(weaponIds: WeaponId[], skinIds: SkinId[]): void {
  for (const id of weaponIds) preload(weaponUrl(id));
  for (const id of skinIds) preload(skinUrl(id));
}

export function shopArtIsHd(_kind: "weapon" | "skin", _id: string): boolean {
  return true;
}
