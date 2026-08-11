/**
 * ART-B · True 4-frame walk + shoot pass · v3.46.1
 * Heroes M/F · runner · shooter · sniper/swarmling aliases
 */
export const ART_PASS_B = {
  version: "3.46.1",
  frames: ["idle", "walk0", "walk1", "walk2", "walk3", "shoot"] as const,
  roles: ["hero_m", "hero_f", "runner", "shooter", "sniper", "swarmling"] as const,
  note: "Replaces 2-phase shear walk with full cycle sheets",
} as const;
