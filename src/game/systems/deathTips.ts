/**
 * Death recap tips — actionable, weapon-aware (P1).
 */
export function tipForDeath(ctx: {
  killer: string;
  stage: number;
  isBoss: boolean;
  hpWasLow: boolean;
  hazard?: boolean;
  weapon?: string;
}): string {
  const k = (ctx.killer || "").toLowerCase();
  const w = (ctx.weapon || "").toLowerCase();

  if (ctx.hazard || k.includes("hazard"))
    return "Hazards burn — step out of orange / blue zones";
  if (ctx.isBoss || k.includes("boss"))
    return "Boss: rim color = phase · stand in the green safe wedge";
  if (k.includes("elite"))
    return "Elites: kite, focus one, dash their burst";
  if (k.includes("bullet") || k.includes("shot") || k.includes("sniper") || k.includes("turret")) {
    if (w.includes("shotgun") || w.includes("flame"))
      return "Close-range gun lost at distance — swap to Rail / Twin mid-run";
    return "Perfect-dash the first 0.12s of a bullet wave";
  }
  if (k.includes("tank") || k.includes("brute")) {
    if (w.includes("vulcan") || w.includes("pulse"))
      return "Tanks melt to Rail pierce or Flame/Acid DoT — cycle weapons";
    return "Focus tanks with pierce / DoT, kite the rest";
  }
  if (k.includes("qa") || k.includes("harness"))
    return "Clutch: Last Stand once · then Free / Ad / Gem revive";
  if (w.includes("shotgun") && ctx.stage >= 3)
    return "Shotgun needs face range — dash in, or swap for mid-range";
  if (w.includes("plasma") || w.includes("cryo"))
    return "Smart guns need time — keep kiting while orbs/ice work";
  if (ctx.stage <= 2)
    return "Move while auto-firing · dash through shots";
  if (ctx.stage <= 5)
    return "Use KIT before packs · DASH is your main defense";
  if (ctx.hpWasLow)
    return "Heal earlier — KIT or hearts before the next wave";
  return "Strafe · DASH · cycle weapons for the room rule";
}

export function killerLabel(kind: string): string {
  if (!kind) return "Unknown threat";
  return kind.replace(/_/g, " ").toUpperCase();
}
