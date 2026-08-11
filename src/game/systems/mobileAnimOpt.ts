/**
 * Mobile animation optimization · v3.46.2
 * Complements animPerf with device heuristics + draw-path guards.
 */
import { getAnimPerf, type AnimQuality } from "../animPerf";
import type { AnimFrame } from "../charAtlas";

export const MOBILE_ANIM = {
  version: "3.46.2",
  /** prefer med start on phones */
  defaultMobileTier: "med" as AnimQuality,
  /** DPR caps by tier */
  dprCap: { high: 2, med: 1.5, low: 1.25 } as const,
  /** walk phases by tier */
  walkPhases: { high: 4, med: 4, low: 2 } as const,
} as const;

let isMobileCached: boolean | null = null;

export function detectMobileDevice(): boolean {
  if (isMobileCached != null) return isMobileCached;
  if (typeof navigator === "undefined") {
    isMobileCached = false;
    return false;
  }
  const ua = navigator.userAgent || "";
  const coarse =
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(pointer: coarse)").matches;
  const small =
    typeof window !== "undefined" &&
    Math.min(window.innerWidth, window.innerHeight) <= 500;
  isMobileCached =
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (coarse && small);
  return isMobileCached;
}

/** Heuristic: low RAM / few cores → start conservative */
export function suggestStartQuality(): AnimQuality {
  if (typeof navigator === "undefined") return "high";
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return "low";
    }
  } catch {
    /* */
  }
  const cores = (navigator as Navigator & { hardwareConcurrency?: number })
    .hardwareConcurrency;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const mobile = detectMobileDevice();
  if (mem != null && mem <= 2) return "low";
  if (cores != null && cores <= 4 && mobile) return "med";
  if (mobile) return MOBILE_ANIM.defaultMobileTier;
  return "high";
}

export function maxDprForQuality(q?: AnimQuality): number {
  const quality = q ?? getAnimPerf().quality;
  const cap = MOBILE_ANIM.dprCap[quality];
  if (typeof window === "undefined") return cap;
  const raw = window.devicePixelRatio || 1;
  // iPad soft cap even on high
  const tablet = window.innerWidth >= 768 ? Math.min(cap, 1.75) : cap;
  return Math.min(raw, tablet);
}

/** Map walk cycle to frame count based on quality (low = 2-step cheaper) */
export function walkFrameFromCycle(walkCycle: number, quality?: AnimQuality): AnimFrame {
  const q = quality ?? getAnimPerf().quality;
  const phases = MOBILE_ANIM.walkPhases[q];
  if (phases <= 2) {
    return (["walk0", "walk1"] as AnimFrame[])[Math.floor(walkCycle * 1.15) % 2];
  }
  return (["walk0", "walk1", "walk2", "walk3"] as AnimFrame[])[
    Math.floor(walkCycle * 1.25) % 4
  ];
}

export function allowCanvasFilter(): boolean {
  return getAnimPerf().quality === "high" && !getAnimPerf().forceNoFilter;
}

export function allowShadowBlur(): boolean {
  // shadowBlur is the #1 mobile GPU tax in this renderer
  return getAnimPerf().quality === "high" && getAnimPerf().fancyRings;
}

export function spriteSmoothingQuality(): ImageSmoothingQuality {
  const q = getAnimPerf().quality;
  if (q === "high") return "high";
  if (q === "med") return "medium";
  return "low";
}

/** Skip secondary strokes (skin rings, labels) on low */
export function allowSecondaryStrokes(): boolean {
  return getAnimPerf().quality !== "low";
}

export function mobileAnimDevLine(): string {
  const p = getAnimPerf();
  return `MOBILE ANIM ${MOBILE_ANIM.version} · q=${p.quality} · ${p.frameMs.toFixed(1)}ms · dpr≤${maxDprForQuality()} · walk${MOBILE_ANIM.walkPhases[p.quality]} · blur=${allowShadowBlur() ? "on" : "off"} · mobile=${detectMobileDevice()}`;
}
