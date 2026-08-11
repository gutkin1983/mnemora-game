/**
 * Sprint A · Surface & Combat Feel · v3.39
 * S1 Poster frame · S2 Echo VFX · S3 Mode teach · S5 Hitstop punch · Return Hooks rename
 */
export const SPRINT_A = {
  version: "3.39.0",
  tickets: ["S1_poster", "S2_echo_vfx", "S3_mode_teach", "S5_hitstop", "rename_return_hooks"],
} as const;

/** S5: stronger readable hitstop (seconds) */
export const HITSTOP = {
  normal: 0.032,
  elite: 0.07,
  boss: 0.16,
  bigHit: 0.045,
  crit: 0.06,
  echoKill: 0.04,
} as const;

/** S3: first mode teach copy */
export function modeTeachBanner(verb: string, tag: string): { title: string; blurb: string } {
  return {
    title: `MODE · ${verb}`,
    blurb: tag || "This weapon fights differently",
  };
}

/** S2: echo damage floater color */
export function echoDamageColor(weaponColor?: string): string {
  return weaponColor || "#67e8f9";
}

export const RETURN_HOOKS_LABEL = "RETURN HOOKS";
export const RETURN_HOOKS_SUB = "Come back for ripe rewards · not combat Echo Dash";
