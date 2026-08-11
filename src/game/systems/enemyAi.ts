/**
 * Enemy AI parameter table + steering helpers.
 * Roles: chase, dash, kite (+sniper cover), strafe, lob, static.
 */
import type { Enemy, EnemyKind } from "../types";
import { ENEMY_DEFS, type EnemyAi } from "../enemies";

export type AiContext = {
  px: number;
  py: number;
  pvx: number;
  pvy: number;
  facingX: number;
  facingY: number;
  stage: number;
  dt: number;
  slow: number;
  pack: { x: number; y: number; id: number }[];
  coverPoints?: { x: number; y: number }[];
};

export type AiSteer = {
  x: number;
  y: number;
  action: NonNullable<Enemy["action"]>;
  faceX?: number;
  faceY?: number;
  tryDash?: boolean;
  tryMelee?: boolean;
  windupWant?: number;
};

export const AI_PARAMS = {
  separationRadius: 42,
  separationForce: 0.55,
  stageLeadBonus: 0.008,
  maxLead: 0.32,
  chase: {
    flankWeight: 0.38,
    closeFlank: 0.12,
    lead: 0.14,
    chargeRangeMin: 70,
    chargeRangeMax: 250,
    chargeBurst: 2.05,
  },
  dash: {
    rearDist: 75,
    rearBlendFar: 0.6,
    rearBlendNear: 0.22,
    dashRange: 210,
    dashCd: 2.4,
    dashSpeed: 3.1,
    windup: 0.28,
  },
  kite: {
    preferBand: 28,
    retreatMul: 1.15,
    approachMul: 0.95,
    strafeMul: 0.85,
    lead: 0.18,
  },
  strafe: {
    orbitSpeed: 3.1,
    pushMul: 0.45,
    sideMul: 1.05,
    lead: 0.12,
  },
  lob: {
    preferBand: 40,
    retreatMul: 1.05,
    approachMul: 0.7,
    sidestep: 0.55,
  },
  static: {
    microAim: 0.02,
  },
  /** Pack call: once per elite/shaman when allies low */
  packCall: {
    minAllies: 2,
    range: 220,
    cd: 8,
  },
} as const;

function norm(x: number, y: number) {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}
function len(x: number, y: number) {
  return Math.hypot(x, y);
}

export function separation(
  e: Enemy,
  pack: AiContext["pack"],
  radius = AI_PARAMS.separationRadius,
): { x: number; y: number } {
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (const o of pack) {
    if (o.id === e.id) continue;
    const dx = e.x - o.x;
    const dy = e.y - o.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.1 && d < radius) {
      const w = (radius - d) / radius;
      sx += (dx / d) * w;
      sy += (dy / d) * w;
      n++;
    }
  }
  if (!n) return { x: 0, y: 0 };
  return norm(sx, sy);
}

export function preferredDist(kind: EnemyKind): number {
  const def = ENEMY_DEFS[kind];
  if (!def) return 160;
  if (def.preferDist != null) return def.preferDist;
  return def.range * 0.45;
}

export function steerEnemy(e: Enemy, ctx: AiContext): AiSteer {
  const def = ENEMY_DEFS[e.kind];
  const ai: EnemyAi = def?.ai ?? "chase";
  const dtp = len(ctx.px - e.x, ctx.py - e.y);
  const toP = norm(ctx.px - e.x, ctx.py - e.y);
  const stageLead = Math.min(AI_PARAMS.maxLead, AI_PARAMS.stageLeadBonus * ctx.stage);
  const sep = separation(e, ctx.pack);
  const sepW = AI_PARAMS.separationForce;

  if ((e.windup ?? 0) > 0) {
    return { x: 0, y: 0, action: "windup", faceX: toP.x, faceY: toP.y };
  }

  if (ai === "chase") {
    const p = AI_PARAMS.chase;
    const sideSign = e.id % 2 === 0 ? 1 : -1;
    const side = { x: -toP.y * sideSign, y: toP.x * sideSign };
    const flank = dtp > 90 ? p.flankWeight : p.closeFlank;
    const leadT = p.lead + stageLead;
    const pred = norm(ctx.px + ctx.pvx * leadT - e.x, ctx.py + ctx.pvy * leadT - e.y);
    let mx = pred.x * (1 - flank) + side.x * flank + sep.x * sepW;
    let my = pred.y * (1 - flank) + side.y * flank + sep.y * sepW;
    let action: AiSteer["action"] = "walk";
    if ((e.kind === "tank" || e.kind === "brute") && dtp < p.chargeRangeMax && dtp > p.chargeRangeMin) {
      const pulse = ((e.animT ?? 0) * 1.25 + e.id * 0.37) % 2.6;
      if (pulse < 0.45) {
        return { x: pred.x * p.chargeBurst, y: pred.y * p.chargeBurst, action: "charge", faceX: pred.x, faceY: pred.y };
      }
    }
    if (e.kind === "swarmling") {
      const ang = e.id * 1.7 + (e.animT ?? 0) * 2;
      mx = toP.x * 0.7 + Math.cos(ang) * 0.5 + sep.x * 0.8;
      my = toP.y * 0.7 + Math.sin(ang) * 0.5 + sep.y * 0.8;
    }
    const m = norm(mx, my);
    return { x: m.x, y: m.y, action, faceX: toP.x, faceY: toP.y };
  }

  if (ai === "dash") {
    const p = AI_PARAMS.dash;
    const rear = norm(-ctx.facingX, -ctx.facingY);
    const toRear = norm(ctx.px + rear.x * p.rearDist - e.x, ctx.py + rear.y * p.rearDist - e.y);
    const blend = dtp > 150 ? p.rearBlendFar : p.rearBlendNear;
    let mx = toP.x * (1 - blend) + toRear.x * blend + sep.x * sepW;
    let my = toP.y * (1 - blend) + toRear.y * blend + sep.y * sepW;
    if (dtp < p.dashRange && dtp > 50 && (e.dashCd ?? 0) <= 0) {
      return {
        x: 0, y: 0, action: "windup", faceX: toP.x, faceY: toP.y, windupWant: p.windup,
      };
    }
    // After windup ends, engine sets tryDash via dash path — if windup just finished, dash
    if ((e.dashCd ?? 0) <= 0 && dtp < p.dashRange && (e.atkTele ?? 0) > 0.5) {
      return { x: toP.x * p.dashSpeed, y: toP.y * p.dashSpeed, action: "dash", faceX: toP.x, faceY: toP.y, tryDash: true };
    }
    const m = norm(mx, my);
    return { x: m.x, y: m.y, action: "walk", faceX: toP.x, faceY: toP.y };
  }

  if (ai === "kite") {
    const p = AI_PARAMS.kite;
    const prefer = preferredDist(e.kind);
    const leadT = p.lead + stageLead * 0.5;
    const pred = norm(ctx.px + ctx.pvx * leadT - e.x, ctx.py + ctx.pvy * leadT - e.y);
    const sideSign = e.id % 2 === 0 ? 1 : -1;
    const side = { x: -pred.y * sideSign, y: pred.x * sideSign };
    let mx = 0;
    let my = 0;
    let action: AiSteer["action"] = "strafe";

    // Sniper cover-seek: nearest cover point, else edge bias
    if (e.kind === "sniper" && dtp < prefer + 50) {
      let cx = e.x < 360 ? 80 : 640;
      let cy = e.y < 550 ? 120 : 900;
      if (ctx.coverPoints?.length) {
        let best = Infinity;
        for (const c of ctx.coverPoints) {
          const dd = Math.hypot(c.x - e.x, c.y - e.y);
          if (dd < best) { best = dd; cx = c.x; cy = c.y; }
        }
      }
      const toC = norm(cx - e.x, cy - e.y);
      mx = toC.x * 0.75 - pred.x * 0.35 + side.x * 0.25 + sep.x * sepW;
      my = toC.y * 0.75 - pred.y * 0.35 + side.y * 0.25 + sep.y * sepW;
      const m = norm(mx, my);
      return { x: m.x, y: m.y, action: "walk", faceX: pred.x, faceY: pred.y };
    }

    if (dtp < prefer - p.preferBand) {
      mx = -pred.x * p.retreatMul + side.x * p.strafeMul + sep.x * sepW;
      my = -pred.y * p.retreatMul + side.y * p.strafeMul + sep.y * sepW;
      action = "walk";
    } else if (dtp > prefer + p.preferBand) {
      mx = pred.x * p.approachMul + side.x * 0.4 + sep.x * sepW;
      my = pred.y * p.approachMul + side.y * 0.4 + sep.y * sepW;
      action = "walk";
    } else {
      const orbit = Math.sin((e.animT ?? 0) * 2.4 + e.id);
      mx = side.x * (0.9 + orbit * 0.3) + sep.x * sepW;
      my = side.y * (0.9 + orbit * 0.3) + sep.y * sepW;
      action = "strafe";
    }
    const m = norm(mx, my);
    return { x: m.x, y: m.y, action, faceX: pred.x, faceY: pred.y };
  }

  if (ai === "strafe") {
    const p = AI_PARAMS.strafe;
    const side = { x: -toP.y, y: toP.x };
    const orbit = Math.sin((e.animT ?? 0) * p.orbitSpeed + e.id);
    const leadT = p.lead + stageLead * 0.4;
    const pred = norm(ctx.px + ctx.pvx * leadT - e.x, ctx.py + ctx.pvy * leadT - e.y);
    let mx = pred.x * p.pushMul + side.x * orbit * p.sideMul + sep.x * sepW;
    let my = pred.y * p.pushMul + side.y * orbit * p.sideMul + sep.y * sepW;
    const prefer = preferredDist(e.kind);
    if (dtp < prefer * 0.7) {
      mx -= toP.x * 0.6;
      my -= toP.y * 0.6;
    }
    // Shaman pack call telegraph — stand still briefly
    if (e.kind === "shaman" || e.kind === "elite") {
      const allies = ctx.pack.filter((o) => o.id !== e.id && Math.hypot(o.x - e.x, o.y - e.y) < AI_PARAMS.packCall.range).length;
      if (allies < AI_PARAMS.packCall.minAllies && (e.dashCd ?? 0) <= 0) {
        // signal engine via windup for call (engine can spawn on windup end for shaman)
        return { x: 0, y: 0, action: "windup", faceX: toP.x, faceY: toP.y, windupWant: 0.35 };
      }
    }
    const m = norm(mx, my);
    return { x: m.x, y: m.y, action: "strafe", faceX: toP.x, faceY: toP.y };
  }

  if (ai === "lob") {
    const p = AI_PARAMS.lob;
    const prefer = preferredDist(e.kind) || 260;
    const sideSign = e.id % 2 === 0 ? 1 : -1;
    const side = { x: -toP.y * sideSign, y: toP.x * sideSign };
    let mx: number;
    let my: number;
    if (dtp < prefer - p.preferBand) {
      mx = -toP.x * p.retreatMul + side.x * p.sidestep;
      my = -toP.y * p.retreatMul + side.y * p.sidestep;
    } else if (dtp > prefer + p.preferBand) {
      mx = toP.x * p.approachMul + side.x * 0.3;
      my = toP.y * p.approachMul + side.y * 0.3;
    } else {
      mx = side.x * p.sidestep + sep.x * sepW;
      my = side.y * p.sidestep + sep.y * sepW;
    }
    const m = norm(mx, my);
    return { x: m.x, y: m.y, action: "walk", faceX: toP.x, faceY: toP.y };
  }

  if (ai === "static") {
    const sway = Math.sin((e.animT ?? 0) * 1.5 + e.id) * AI_PARAMS.static.microAim;
    return { x: 0, y: 0, action: "idle", faceX: toP.x + sway, faceY: toP.y };
  }

  if (ai === "boss") {
    return { x: 0, y: 0, action: "idle", faceX: toP.x, faceY: toP.y };
  }

  return { x: toP.x, y: toP.y, action: "walk", faceX: toP.x, faceY: toP.y };
}

export function aimLeadAngle(
  fromX: number,
  fromY: number,
  px: number,
  py: number,
  pvx: number,
  pvy: number,
  bulletSpeed: number,
  leadSec: number,
): number {
  const dist = Math.hypot(px - fromX, py - fromY);
  const t = Math.min(0.45, dist / Math.max(120, bulletSpeed)) + leadSec * 0.5;
  return Math.atan2(py + pvy * t - fromY, px + pvx * t - fromX);
}
