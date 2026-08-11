/**
 * Boss phase VFX — identity-colored rings/fields per unique phase graph.
 * Path B sprint 3.
 */
import type { BossId } from "./bosses";
import { BOSS_DEFS } from "./bosses";
import type { BossPhaseId } from "./systems/bossPhases";

const PHASE_COLOR: Record<BossPhaseId, string> = {
  hunt: "#ff6b8a",
  strafe: "#94a3b8",
  artillery: "#fbbf24",
  charge: "#fb923c",
  freeze_field: "#7dd3fc",
  teleport: "#c084fc",
  sandstorm: "#e0b878",
  shock_ring: "#ff2d95",
  storm_pulse: "#5cf2ff",
  magma_erupt: "#fb923c",
  summon: "#a3e635",
};

const PHASE_LABEL: Record<BossPhaseId, string> = {
  hunt: "HUNT",
  strafe: "STRAFE",
  artillery: "BARRAGE",
  charge: "CHARGE",
  freeze_field: "FREEZE",
  teleport: "BLINK",
  sandstorm: "STORM",
  shock_ring: "SHOCK",
  storm_pulse: "STORM",
  magma_erupt: "MAGMA",
  summon: "SUMMON",
};

export function bossPhaseColor(phaseId?: string | null, bossId?: string | null): string {
  if (phaseId && phaseId in PHASE_COLOR) return PHASE_COLOR[phaseId as BossPhaseId];
  if (bossId && bossId in BOSS_DEFS) return BOSS_DEFS[bossId as BossId].tint;
  return "#ff2d95";
}

/** Ground + body aura for current boss phase */
export function drawBossPhaseVfx(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    radius: number;
    phaseId?: string | null;
    bossId?: string | null;
    tint?: string | null;
    time: number;
    quality: "high" | "med" | "low";
  },
) {
  if (opts.quality === "low") return;
  // OPT: med skips micro-particles (aura handled by bossAnimOpt)
  const light = opts.quality !== "high";
  const phase = (opts.phaseId ?? "hunt") as BossPhaseId;
  const col = bossPhaseColor(phase, opts.bossId);
  const base = opts.tint ?? col;
  const t = opts.time;
  const r = opts.radius;

  ctx.save();
  ctx.translate(opts.x, opts.y);

  // rotating outer ring
  const spin = t * (phase === "teleport" ? 5 : phase === "charge" ? 3.5 : 2.2);
  ctx.globalAlpha = 0.35 + Math.sin(t * 4) * 0.08;
  ctx.strokeStyle = col;
  ctx.lineWidth = phase === "shock_ring" || phase === "freeze_field" ? 3.5 : 2.2;
  ctx.setLineDash(phase === "teleport" ? [6, 8] : phase === "sandstorm" ? [3, 5] : []);
  ctx.beginPath();
  ctx.arc(0, 4, r + 14 + Math.sin(t * 3) * 3, spin, spin + Math.PI * 1.6);
  ctx.stroke();
  ctx.setLineDash([]);

  // phase-specific field
  if (phase === "freeze_field") {
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.arc(0, 0, r + 48 + Math.sin(t * 2) * 6, 0, Math.PI * 2);
    ctx.fill();
    // ice shards
    if (opts.quality === "high" && !light) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#e0f2fe";
      for (let i = 0; i < 6; i++) {
        const a = t * 1.5 + (i * Math.PI) / 3;
        const d = r + 28;
        ctx.fillRect(Math.cos(a) * d - 2, Math.sin(a) * d - 4, 4, 8);
      }
    }
  } else if (phase === "sandstorm") {
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#e0b878";
    ctx.beginPath();
    ctx.ellipse(0, 8, r + 40, r + 18, t * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (phase === "shock_ring") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 8);
    ctx.globalAlpha = 0.2 + pulse * 0.2;
    ctx.strokeStyle = base;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 4, r + 10 + pulse * 22, 0, Math.PI * 2);
    ctx.stroke();
  } else if (phase === "teleport") {
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#a78bfa";
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * 2.1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 22, Math.sin(a) * 12 - 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (phase === "charge") {
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r - 8, 0);
    ctx.lineTo(r + 18, 0);
    ctx.stroke();
  } else if (phase === "summon") {
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = t * 2 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r + 20), Math.sin(a) * (r + 20), 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (phase === "storm_pulse") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 10);
    ctx.globalAlpha = 0.22 + pulse * 0.2;
    ctx.strokeStyle = "#5cf2ff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 4, r + 8 + pulse * 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#a5f3fc";
    ctx.beginPath();
    ctx.arc(0, 4, r + 20 + pulse * 12, spin, spin + Math.PI);
    ctx.stroke();
  } else if (phase === "artillery") {
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(0, -r - 10, 6 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // label chip above boss
  if (opts.quality === "high" || opts.quality === "med") {
    ctx.globalAlpha = 0.9;
    ctx.font = "bold 9px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = col;
    ctx.fillText(PHASE_LABEL[phase] ?? phase.toUpperCase(), 0, -r - 28);
  }

  ctx.restore();
}
