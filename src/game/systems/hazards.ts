/**
 * Room hazards — session variety (Deep Analysis P0.3 / A5 lite).
 */
export type HazardKind = "ember" | "frost" | "static";

export type HazardZone = {
  id: number;
  kind: HazardKind;
  x: number;
  y: number;
  r: number;
  dps: number;
  pulse: number;
  alive: boolean;
};

const COLORS: Record<HazardKind, string> = {
  ember: "#fb923c",
  frost: "#7dd3fc",
  static: "#c084fc",
};

export function hazardColor(kind: HazardKind): string {
  return COLORS[kind];
}

/** Spawn 0–3 zones based on stage + theme hint */
export function spawnHazardsForStage(
  stage: number,
  roomW: number,
  roomH: number,
  uid: () => number,
  isBoss: boolean,
): HazardZone[] {
  if (stage <= 1 || isBoss) return [];
  const n = stage >= 8 ? 3 : stage >= 4 ? 2 : 1;
  const kinds: HazardKind[] =
    stage % 3 === 0 ? ["frost", "ember", "static"] : stage % 2 === 0 ? ["ember", "static"] : ["frost", "ember"];
  const out: HazardZone[] = [];
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length]!;
    const margin = 90;
    out.push({
      id: uid(),
      kind,
      x: margin + Math.random() * (roomW - margin * 2),
      y: margin + Math.random() * (roomH - margin * 2),
      r: 42 + Math.random() * 28,
      dps: kind === "ember" ? 14 : kind === "frost" ? 8 : 11,
      pulse: Math.random() * Math.PI * 2,
      alive: true,
    });
  }
  return out;
}

/** Tick hazards; returns damage this frame to apply to player if standing in zone */
export function tickHazards(
  zones: HazardZone[],
  dt: number,
  px: number,
  py: number,
  pr: number,
): { damage: number; slow: number; kind: HazardKind | null } {
  let damage = 0;
  let slow = 0;
  let kind: HazardKind | null = null;
  for (const z of zones) {
    if (!z.alive) continue;
    z.pulse += dt * 3;
    const dx = px - z.x;
    const dy = py - z.y;
    if (dx * dx + dy * dy <= (z.r + pr) * (z.r + pr)) {
      damage += z.dps * dt;
      if (z.kind === "frost") slow = Math.max(slow, 0.35);
      if (z.kind === "static") slow = Math.max(slow, 0.15);
      kind = z.kind;
    }
  }
  return { damage, slow, kind };
}
