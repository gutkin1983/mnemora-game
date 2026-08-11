/**
 * Art Pass P0 / P1 / P2 — style unity + production lift
 * Spec: docs/ART_ANALYSIS_AND_PLAN_v3.18.md
 */
export const ART_PASS = {
  version: "3.0.0",
  codename: "unify-paint-juice",
  /** P0: never show photoreal shop as combat promise */
  shopUseCombatLanguageOnly: true,
  /** P0: denser painted floors */
  floorVersion: "v3",
  floorCell: 12,
  /** P1: atlas */
  atlasVer: "artpass_p1_v3",
  heroOutlineBoost: 1.15,
  /** P2: juice */
  bulletTrailAlpha: 0.55,
  bossPhasePulse: true,
  deathCardVoxelFrame: true,
} as const;

export const ART_PASS_TICKETS = [
  { id: "P0-1", title: "Shop = combat language", status: "done" },
  { id: "P0-2", title: "Stylized voxel floors v3", status: "done" },
  { id: "P0-3", title: "Art Bible 3.0 shop=combat lock", status: "done" },
  { id: "P0-4", title: "Prop tint unity", status: "done" },
  { id: "P1-1", title: "Char atlas silhouette + frames boost", status: "done" },
  { id: "P1-2", title: "Enemy weapon mass read", status: "done" },
  { id: "P1-3", title: "Boss phase tint pulse", status: "done" },
  { id: "P2-1", title: "Per-weapon bullet juice", status: "done" },
  { id: "P2-2", title: "Muzzle identity already + trail glow", status: "done" },
  { id: "P2-3", title: "Death share voxel frame", status: "done" },
] as const;
