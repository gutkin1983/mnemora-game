/**
 * ART-0/ART-1 pass · v3.43 — paths + preload helpers
 */
import { ART_BIBLE } from "../artBible";

export const ART_PASS = {
  version: "3.43.0",
  bible: ART_BIBLE.version,
  homeDuo: "/ui/title-duo-art1.png?v=3.43.0",
  storeKey: "/ui/store-key-art1.png?v=3.43.0",
  meadowGround: "/maps/meadow_ground_art1.png?v=3.43.0",
  cottage: "/props/cottage_art1.png?v=3.43.0",
  heroM: "/sprites/option-a/hero_m_idle.png?v=343",
  heroF: "/sprites/option-a/hero_f_idle.png?v=343",
  weaponsDir: "/shop/weapons_v3/",
} as const;

export function preloadArtPass(): void {
  if (typeof Image === "undefined") return;
  for (const url of [
    ART_PASS.homeDuo,
    ART_PASS.storeKey,
    ART_PASS.meadowGround,
    ART_PASS.cottage,
    ART_PASS.heroM,
    ART_PASS.heroF,
  ]) {
    const img = new Image();
    img.src = url;
  }
}
