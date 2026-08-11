/**
 * ART-2 projectile sprites · v3.44
 */
const PROJ_DIR = "/sprites/projectiles-v343/";
const cache = new Map<string, HTMLImageElement | null>();

const STYLE_MAP: Record<string, string> = {
  rail: "beam",
  prism: "beam",
  laser: "beam",
  cryo: "stream",
  vulcan: "stream",
  nova: "spray",
  pellet: "spray",
  scatter: "spray",
  thunder: "lock",
  hex: "lock",
  orb: "blast",
  plasma: "blast",
  flame: "blast",
  heavy: "blast",
  solar: "pierce",
  arrow: "enemy_arrow",
  bolt: "enemy_bolt",
  boss: "blast",
  swarm: "stream",
  claw: "enemy_arrow",
  acid: "pierce",
};

function load(name: string): HTMLImageElement | null {
  if (cache.has(name)) return cache.get(name)!;
  if (typeof Image === "undefined") return null;
  const img = new Image();
  img.src = `${PROJ_DIR}${name}.png?v=344`;
  cache.set(name, img);
  img.onerror = () => cache.set(name, null);
  return img;
}

export function getProjectileSprite(style?: string, fromPlayer?: boolean): HTMLImageElement | null {
  const key = STYLE_MAP[style || ""] || (fromPlayer ? "beam" : "enemy_bolt");
  const img = load(key);
  if (img && img.complete && img.naturalWidth > 0) return img;
  // trigger load
  load(key);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadArt2Projectiles(): void {
  for (const k of Object.values(STYLE_MAP)) load(k);
  for (const k of ["beam", "stream", "spray", "lock", "blast", "pierce", "enemy_arrow", "enemy_bolt"]) {
    load(k);
  }
}
