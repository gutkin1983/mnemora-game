/**
 * Male audience customization pack P0/P1/P2 · v3.28
 * Male-first skins · season weeks · trail aura · poses · weapon chrome · helm · armory
 */
import type { MetaSave, SkinId, WeaponId } from "../types";
import { SKIN_DEFS } from "../skins";
import { WEAPON_DEFS } from "../weapons";
import { prestigeTitleFor, applyPrestigeToMeta } from "./storeHitP012";

export const MALE_PACK = {
  version: "3.28.0",
  p0: ["male_tactical", "male_street", "male_cyber", "male_season_weeks"],
  p1: ["trail_aura_equip", "victory_poses", "weapon_chrome"],
  p2: ["helm_hair", "armory_wall", "share_variants"],
} as const;

export type TrailAuraId = "default" | "cyan" | "void" | "ember" | "tactical" | "cyber";
export type VictoryPoseId = "salute" | "flex" | "knife";
export type HelmStyleId = "none" | "helm" | "mask" | "visor";
export type HairStyleId = "default" | "spike" | "undercut" | "slick";
export type ShareVariantId = "tactical" | "fashion" | "prestige";

export const TRAIL_AURAS: Record<
  TrailAuraId,
  { id: TrailAuraId; label: string; color: string; unlock: "free" | "skin" | "prestige"; need?: SkinId | number }
> = {
  default: { id: "default", label: "Pilot Cyan", color: "#5cf2ff", unlock: "free" },
  cyan: { id: "cyan", label: "Ice Stream", color: "#7dd3fc", unlock: "free" },
  void: { id: "void", label: "Void Wake", color: "#a78bfa", unlock: "skin", need: "male_void" },
  ember: { id: "ember", label: "Ember Trail", color: "#fb923c", unlock: "skin", need: "male_apex" },
  tactical: { id: "tactical", label: "Ops Smoke", color: "#94a3b8", unlock: "skin", need: "male_tactical" },
  cyber: { id: "cyber", label: "Ronin Arc", color: "#22d3ee", unlock: "skin", need: "male_cyber" },
};

export const VICTORY_POSES: Record<
  VictoryPoseId,
  { id: VictoryPoseId; label: string; emoji: string; unlock: "free" | "coins" | "prestige"; cost?: number }
> = {
  salute: { id: "salute", label: "Salute", emoji: "🫡", unlock: "free" },
  flex: { id: "flex", label: "Flex", emoji: "💪", unlock: "coins", cost: 200 },
  knife: { id: "knife", label: "Knife Up", emoji: "🗡️", unlock: "prestige" },
};

export const HELM_STYLES: Record<HelmStyleId, { id: HelmStyleId; label: string }> = {
  none: { id: "none", label: "Open" },
  helm: { id: "helm", label: "Tactical Helm" },
  mask: { id: "mask", label: "Street Mask" },
  visor: { id: "visor", label: "Cyber Visor" },
};

export const HAIR_STYLES: Record<HairStyleId, { id: HairStyleId; label: string }> = {
  default: { id: "default", label: "Standard" },
  spike: { id: "spike", label: "Spike" },
  undercut: { id: "undercut", label: "Undercut" },
  slick: { id: "slick", label: "Slick" },
};

/** Male season weeks — alternate with female seasons */
export function getMaleSeasonLook(now = new Date()): {
  id: string;
  title: string;
  blurb: string;
  accent: string;
  featuredSkin: SkinId;
  daysLeft: number;
  isMaleWeek: boolean;
} {
  const start = Date.UTC(2026, 0, 1);
  const days = Math.floor((now.getTime() - start) / 86400000);
  const week = Math.floor(days / 7);
  const isMaleWeek = week % 2 === 1;
  const bi = Math.floor(days / 14);
  const themes = [
    {
      id: "ops_week",
      title: "Urban Ops Week",
      blurb: "Tactical black · male-first drop",
      accent: "#94a3b8",
      featuredSkin: "male_tactical" as SkinId,
    },
    {
      id: "street_week",
      title: "Street Phantom Week",
      blurb: "Hoodie flex · free ladder boost",
      accent: "#cbd5e1",
      featuredSkin: "male_street" as SkinId,
    },
    {
      id: "cyber_week",
      title: "Cyber Ronin Week",
      blurb: "Neon coat · arc trails",
      accent: "#22d3ee",
      featuredSkin: "male_cyber" as SkinId,
    },
    {
      id: "void_ops",
      title: "Void Ops Week",
      blurb: "Purple pilot prestige",
      accent: "#a78bfa",
      featuredSkin: "male_void" as SkinId,
    },
  ];
  const t = themes[bi % themes.length]!;
  return {
    ...t,
    daysLeft: 7 - (days % 7),
    isMaleWeek,
  };
}

export function trailAuraColor(meta: MetaSave | null | undefined, skinId?: string): string | null {
  const aura = (meta?.trailAura as TrailAuraId) || "default";
  if (aura !== "default" && TRAIL_AURAS[aura]) {
    return TRAIL_AURAS[aura].color;
  }
  // skin-tied chrome fallback
  if (skinId && SKIN_DEFS[skinId as SkinId]) {
    return SKIN_DEFS[skinId as SkinId].accent;
  }
  return null;
}

/** Weapon chrome color from equipped skin set */
export function weaponChromeForSkin(skinId: SkinId | string | undefined): {
  muzzle: string;
  trail: string;
  glow: string;
} {
  const def = skinId ? SKIN_DEFS[skinId as SkinId] : null;
  const accent = def?.accent || "#5cf2ff";
  const color = def?.color || "#2de2e6";
  // set bonuses
  if (skinId === "male_tactical" || skinId === "male_street") {
    return { muzzle: "#e2e8f0", trail: "#94a3b8", glow: "#64748b" };
  }
  if (skinId === "male_cyber") {
    return { muzzle: "#67e8f9", trail: "#22d3ee", glow: "#a5f3fc" };
  }
  if (skinId === "male_void" || skinId === "female_void") {
    return { muzzle: "#c4b5fd", trail: "#a78bfa", glow: "#7c3aed" };
  }
  if (skinId === "male_apex" || skinId === "female_apex") {
    return { muzzle: "#fdba74", trail: "#f97316", glow: "#fb923c" };
  }
  return { muzzle: accent, trail: color, glow: accent };
}

export function isTrailAuraUnlocked(meta: MetaSave, id: TrailAuraId): boolean {
  const a = TRAIL_AURAS[id];
  if (!a) return false;
  if (a.unlock === "free") return true;
  if (a.unlock === "skin" && a.need) {
    return (meta.unlockedSkins || []).includes(a.need as SkinId);
  }
  if (a.unlock === "prestige") {
    return (meta.prestigePts || 0) >= (typeof a.need === "number" ? a.need : 600);
  }
  return false;
}

export function isPoseUnlocked(meta: MetaSave, id: VictoryPoseId): boolean {
  const p = VICTORY_POSES[id];
  if (!p) return false;
  if (p.unlock === "free") return true;
  if (p.unlock === "prestige") return (meta.prestigePts || 0) >= 600;
  if (p.unlock === "coins") return (meta.unlockedPoses || []).includes(id);
  return (meta.unlockedPoses || []).includes(id);
}

export function buyVictoryPose(meta: MetaSave, id: VictoryPoseId): { ok: boolean; meta: MetaSave; toast: string } {
  const p = VICTORY_POSES[id];
  if (!p) return { ok: false, meta, toast: "Unknown pose" };
  if (isPoseUnlocked(meta, id) && p.unlock !== "coins") {
    return { ok: true, meta: { ...meta, victoryPose: id }, toast: `Pose · ${p.label}` };
  }
  if (p.unlock === "coins") {
    const cost = p.cost || 200;
    if ((meta.unlockedPoses || []).includes(id)) {
      return { ok: true, meta: { ...meta, victoryPose: id }, toast: `Pose · ${p.label}` };
    }
    if ((meta.bankCoins || 0) < cost) return { ok: false, meta, toast: "Need coins" };
    const unlocked = [...(meta.unlockedPoses || []), id];
    return {
      ok: true,
      meta: applyPrestigeToMeta({
        ...meta,
        bankCoins: meta.bankCoins - cost,
        unlockedPoses: unlocked,
        victoryPose: id,
      }),
      toast: `Unlocked pose · ${p.label}`,
    };
  }
  if (p.unlock === "prestige" && (meta.prestigePts || 0) < 600) {
    return { ok: false, meta, toast: "Need Prestige HUNTER+" };
  }
  return { ok: true, meta: { ...meta, victoryPose: id }, toast: `Pose · ${p.label}` };
}

export function claimMaleStreetLadder(meta: MetaSave): { ok: boolean; meta: MetaSave; toast: string } {
  const unlocked = new Set(meta.unlockedSkins || []);
  if (unlocked.has("male_street")) {
    return { ok: false, meta, toast: "Street Phantom already owned" };
  }
  unlocked.add("male_street");
  return {
    ok: true,
    meta: applyPrestigeToMeta({ ...meta, unlockedSkins: [...unlocked] }),
    toast: "Unlocked · Street Phantom M",
  };
}

export function maleFirstHomeLine(title: string): string {
  return `♂ Featured · ${title}`;
}

export function armoryOwnedMale(meta: MetaSave): SkinId[] {
  return (meta.unlockedSkins || []).filter((id) => id.startsWith("male_")) as SkinId[];
}

/** Share look variants */
export function buildMaleShareDataUrl(input: {
  skinId: SkinId;
  weaponId: WeaponId;
  prestigePts?: number;
  bestStage?: number;
  variant?: ShareVariantId;
  pose?: VictoryPoseId;
  helm?: HelmStyleId;
}): string {
  if (typeof document === "undefined") return "";
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const skin = SKIN_DEFS[input.skinId];
  const gun = WEAPON_DEFS[input.weaponId];
  const title = prestigeTitleFor(input.prestigePts || 0);
  const variant = input.variant || "tactical";
  const pose = VICTORY_POSES[input.pose || "salute"];

  const bg =
    variant === "fashion"
      ? ["#1a1028", "#2a1540", "#0f172a"]
      : variant === "prestige"
        ? ["#1c1917", "#292524", "#0c0a09"]
        : ["#0f172a", "#1e293b", "#020617"];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, bg[0]!);
  g.addColorStop(0.5, bg[1]!);
  g.addColorStop(1, bg[2]!);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = skin?.accent || "#5cf2ff";
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 56px system-ui,sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(variant === "fashion" ? "MY LOOK" : variant === "prestige" ? "ACE CARD" : "OPS CARD", W / 2, 130);

  ctx.fillStyle = skin?.color || "#2de2e6";
  ctx.font = "bold 48px system-ui,sans-serif";
  ctx.fillText((skin?.name || "Pilot").toUpperCase(), W / 2, 210);

  ctx.fillStyle = skin?.glow || "rgba(45,226,230,0.35)";
  ctx.beginPath();
  ctx.arc(W / 2, 560, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin?.color || "#2de2e6";
  ctx.beginPath();
  ctx.arc(W / 2, 560, 170, 0, Math.PI * 2);
  ctx.fill();
  // body glyph
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(W / 2, 500, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(W / 2 - 55, 555, 110, 150);
  // helm overlay hint
  if (input.helm && input.helm !== "none") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(W / 2 - 50, 460, 100, 40);
  }

  ctx.font = "64px system-ui";
  ctx.fillText(pose?.emoji || "🫡", W / 2, 780);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "36px system-ui,sans-serif";
  ctx.fillText(gun?.name || "Weapon", W / 2, 860);
  ctx.fillStyle = title.color;
  ctx.font = "bold 44px system-ui,sans-serif";
  ctx.fillText(title.label, W / 2, 940);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "30px system-ui,sans-serif";
  ctx.fillText(`Best stage ${input.bestStage ?? 0} · ${input.helm || "open"} helm`, W / 2, 1000);
  ctx.fillStyle = "#5cf2ff";
  ctx.font = "bold 28px system-ui,sans-serif";
  ctx.fillText("MNEMORA · #OpsCard", W / 2, 1140);

  return c.toDataURL("image/png");
}
