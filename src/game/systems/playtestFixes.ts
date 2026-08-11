/**
 * Playtest v3.28 recommendations P0/P1/P2 · v3.29
 * Shop gender memory · fast FTUE · assist HUD · male badge · session length · helm/hair VFX
 */
import type { MetaSave, SkinId } from "../types";
import { SKIN_DEFS } from "../skins";

export const PLAYTEST_FIX_PACK = {
  version: "3.29.0",
  p0: ["shop_gender_memory", "fast_first60"],
  p1: ["assist_large_hud", "male_featured_badge"],
  p2: ["session_length", "helm_hair_combat"],
} as const;

const SHOP_GENDER_KEY = "revoxel-shop-gender-v1";
const SESSION_LEN_KEY = "revoxel-session-len-v1";

export type ShopGenderPref = "all" | "female" | "male";
export type SessionLengthMin = 5 | 10 | 15;

export function loadShopGenderPref(meta?: MetaSave | null): ShopGenderPref {
  try {
    const raw = localStorage.getItem(SHOP_GENDER_KEY);
    if (raw === "male" || raw === "female" || raw === "all") return raw;
  } catch {
    /* */
  }
  // fallback from equipped skin
  if (meta?.skin && SKIN_DEFS[meta.skin as SkinId]) {
    return SKIN_DEFS[meta.skin as SkinId].gender === "female" ? "female" : "male";
  }
  return "male"; // default neutral after playtest (was forced female)
}

export function saveShopGenderPref(g: ShopGenderPref): void {
  try {
    localStorage.setItem(SHOP_GENDER_KEY, g);
  } catch {
    /* */
  }
}

/** P0: fewer home coach steps */
export const FAST_HOME_FTUE_STEPS = ["welcome", "play"] as const;

export const FAST_HOME_FTUE = {
  welcome: {
    title: "WELCOME PILOT",
    body: "Drag to move · auto-shoot · pick powers · beat Stage 5 boss. Fair shop, no gacha.",
    cta: "NEXT",
  },
  play: {
    title: "TAP PLAY",
    body: "First run is short. You can skip any tip. 5 / 10 / 15 min sessions on home.",
    cta: "LET'S GO",
  },
} as const;

/** In-run: collapse to 3 steps when fast FTUE */
export function fastFtueRunProgress(step: string): { i: number; n: number; label: string } {
  const order = ["move", "fight", "draft", "done"];
  const map: Record<string, string> = {
    move: "move",
    fight: "fight",
    draft: "draft",
    portal: "draft",
    boss_goal: "done",
    done: "done",
    none: "done",
  };
  const s = map[step] || "move";
  const i = Math.max(0, order.indexOf(s));
  const labels: Record<string, string> = {
    move: "Move",
    fight: "Fight",
    draft: "Power",
    done: "Done",
  };
  return {
    i: s === "done" ? 3 : Math.min(3, i + 1),
    n: 3,
    label: labels[s] || "Tip",
  };
}

/** P1: large HUD when assist or style or explicit */
export function effectiveHudScale(meta: MetaSave | null | undefined): number {
  const base = meta?.hudScale ?? 1;
  if (meta?.assistMode || meta?.styleMode) return Math.max(base, 1.15);
  return Math.max(0.9, Math.min(1.25, base));
}

export function loadSessionLength(): SessionLengthMin {
  try {
    const n = Number(localStorage.getItem(SESSION_LEN_KEY));
    if (n === 5 || n === 10 || n === 15) return n;
  } catch {
    /* */
  }
  return 10;
}

export function saveSessionLength(m: SessionLengthMin): void {
  try {
    localStorage.setItem(SESSION_LEN_KEY, String(m));
  } catch {
    /* */
  }
}

/** Soft time budget for banners (not hard kill) */
export function sessionSoftCapStages(len: SessionLengthMin): number {
  if (len === 5) return 3;
  if (len === 15) return 8;
  return 5;
}

export function sessionLenLabel(len: SessionLengthMin): string {
  return `${len} MIN`;
}

/** Male featured badge copy */
export function maleFeaturedBadge(title: string, daysLeft: number): {
  title: string;
  sub: string;
  accent: string;
} {
  return {
    title: `♂ MALE DROP · ${title.toUpperCase()}`,
    sub: `${daysLeft}d left · armory + trails`,
    accent: "#22d3ee",
  };
}

/** Helm/hair draw helpers for combat overlay */
export function drawHelmHairOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  helm?: string,
  hair?: string,
  alpha = 1,
): void {
  if ((!helm || helm === "none") && (!hair || hair === "default")) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang * 0.15);
  ctx.globalAlpha = alpha;
  // hair spikes behind
  if (hair === "spike") {
    ctx.fillStyle = "#1e293b";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 4, -18);
      ctx.lineTo(i * 4 + 2, -28);
      ctx.lineTo(i * 4 + 4, -18);
      ctx.fill();
    }
  } else if (hair === "undercut") {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-10, -20, 20, 6);
  } else if (hair === "slick") {
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.ellipse(0, -16, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // helm
  if (helm === "helm") {
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.arc(0, -14, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-12, -14, 24, 6);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-8, -12, 16, 4);
  } else if (helm === "mask") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-8, -10, 16, 8);
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(6, -8, 3, 3);
  } else if (helm === "visor") {
    ctx.fillStyle = "#22d3ee";
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillRect(-10, -12, 20, 5);
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, -12, 20, 5);
  }
  ctx.restore();
}
