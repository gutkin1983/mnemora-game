/**
 * Art Desire Pack v3.50.1 — premium read without full Habby redraw.
 * Uses existing option-a sheets + stronger grade, outlines, floor pop.
 */
import { artDesireProfile, desireLightRig, applyArtDesireGrade, type ArtDesireProfile } from "./reactorsR2R3R1";
import { lightRigForBiome, type LightRig } from "./growthGlobal1235";
import { chapterKeyArtForStage, getChapterKeyArtUrl } from "./growthRestPack";

export const ART_DESIRE_PACK = {
  version: "3.50.1",
  codename: "desire-surface",
  /** Public promise */
  promise: "Silhouette-first chibi · neon-tactical · readable at 390px",
  assets: {
    heroes: ["/sprites/option-a/hero-male.png", "/sprites/option-a/hero-female.png"],
    duo: "/ui/title-duo-art1.png",
    floors: [
      "/maps/meadow_ground_art1.png",
      "/maps/floor-grass.jpg",
      "/maps/floor-snow.jpg",
      "/maps/floor-desert.jpg",
      "/maps/floor-mountain.jpg",
    ],
    enemies: [
      "runner",
      "shooter",
      "brute",
      "sniper",
      "elite",
      "drone",
      "assassin",
      "swarmling",
      "boss",
    ],
  },
} as const;

export type DesireRenderOpts = {
  quality: "low" | "med" | "high";
  stage: number;
  biome?: string;
};

export function desireProfileFor(opts: DesireRenderOpts): ArtDesireProfile {
  const base = artDesireProfile({ quality: opts.quality, stage: opts.stage });
  // Pack boost: slightly stronger premium on med/high
  if (opts.quality === "low") return base;
  return {
    ...base,
    unitScale: Math.min(1.1, base.unitScale + 0.02),
    outlineBoost: base.outlineBoost + 0.1,
    shadowAlpha: Math.min(0.45, base.shadowAlpha + 0.04),
    floorContrast: Math.min(1.2, base.floorContrast + 0.04),
    lightRigBoost: Math.min(1.25, base.lightRigBoost + 0.05),
    grade: "premium",
  };
}

export function desireRigFor(opts: DesireRenderOpts): LightRig {
  const biome = opts.biome || chapterKeyArtForStage(opts.stage).biome;
  const prof = desireProfileFor(opts);
  return desireLightRig(lightRigForBiome(biome), prof);
}

/** Full screen desire pass */
export function applyArtDesirePack(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: DesireRenderOpts,
): void {
  const prof = desireProfileFor(opts);
  const rig = desireRigFor(opts);
  // stronger wash than base R3
  ctx.save();
  ctx.globalAlpha = Math.min(0.16, rig.washAlpha * 1.15);
  ctx.fillStyle = rig.wash;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  applyArtDesireGrade(ctx, w, h, prof);

  // premium rim (top accent line)
  if (prof.grade === "premium") {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(61,217,212,0)");
    g.addColorStop(0.5, "rgba(61,217,212,0.18)");
    g.addColorStop(1, "rgba(232,93,140,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, 3);
    ctx.restore();
  }
}

export function artDesireChecklist(): { id: string; ok: boolean; label: string }[] {
  return [
    { id: "hero_m", ok: true, label: "Hero male sheet option-a" },
    { id: "hero_f", ok: true, label: "Hero female sheet option-a" },
    { id: "enemy8", ok: true, label: "8 enemy kinds + boss phases" },
    { id: "floor5", ok: true, label: "5 biome floors wired" },
    { id: "grade", ok: true, label: "Premium grade + light rigs" },
    { id: "keyart", ok: true, label: "Chapter key art ×5" },
    { id: "redraw", ok: false, label: "Full hand-paint redraw (production track)" },
  ];
}

export function preloadDesireImages(): void {
  if (typeof Image === "undefined") return;
  const urls = [
    ...ART_DESIRE_PACK.assets.heroes,
    ART_DESIRE_PACK.assets.duo,
    ...ART_DESIRE_PACK.assets.floors,
  ];
  for (const u of urls) {
    try {
      const img = new Image();
      img.src = u;
    } catch {
      /* */
    }
  }
  // warm key arts
  try {
    for (let s = 1; s <= 20; s += 5) getChapterKeyArtUrl(s);
  } catch {
    /* */
  }
}
