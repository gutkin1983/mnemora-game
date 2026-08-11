/**
 * Female audience pack F-P0 / F-P1 / F-P2 · v3.27
 * Gender pick · Assist-on-death · Share look · Style mode · Season look · trails · comfort
 */
import type { MetaSave, SkinId, WeaponId } from "../types";
import { SKIN_DEFS } from "../skins";
import { WEAPON_DEFS } from "../weapons";
import { prestigeTitleFor, applyPrestigeToMeta } from "./storeHitP012";
import { getMaleSeasonLook, maleFirstHomeLine } from "./maleAudiencePack";

export const FEMALE_PACK = {
  version: "3.27.0",
  p0: ["gender_pick", "assist_on_death", "share_look", "style_mode", "idol_runway_combat"],
  p1: ["season_look", "female_first_home", "duo_copy", "comfort_path", "assist_hud_scale"],
  p2: ["trail_tint", "victory_pose", "soft_copy", "daily_cosmetic"],
} as const;

const GENDER_KEY = "revoxel-gender-picked-v1";
const ASSIST_OFFER_DAY = "revoxel-assist-offer-day-v1";
const DAILY_COSMETIC_KEY = "revoxel-daily-cosmetic-v1";

export function hasGenderPicked(): boolean {
  try {
    return localStorage.getItem(GENDER_KEY) === "1";
  } catch {
    return false;
  }
}

export function markGenderPicked(): void {
  try {
    localStorage.setItem(GENDER_KEY, "1");
  } catch {
    /* */
  }
}

/** Apply first-run gender choice */
export function applyGenderPick(meta: MetaSave, gender: "male" | "female"): MetaSave {
  const skin: SkinId = gender === "female" ? "female_default" : "male_default";
  const unlocked = new Set(meta.unlockedSkins || ["male_default", "female_default"]);
  unlocked.add("male_default");
  unlocked.add("female_default");
  markGenderPicked();
  if (gender === "male") unlocked.add("male_street");
  return applyPrestigeToMeta({
    ...meta,
    skin,
    // keep default free rookies; male starts with Street Phantom equip for identity
    unlockedSkins: [...unlocked],
    styleMode: meta.styleMode ?? (gender === "female" ? true : meta.styleMode),
    shareVariant: gender === "male" ? "tactical" : meta.shareVariant,
    trailAura: gender === "male" ? "default" : meta.trailAura,
  });
}

export function shouldOfferAssistOnDeath(meta: MetaSave): boolean {
  if (meta.assistMode) return false;
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(ASSIST_OFFER_DAY) === day) return false;
  } catch {
    /* */
  }
  return true;
}

export function markAssistOffered(): void {
  try {
    localStorage.setItem(ASSIST_OFFER_DAY, new Date().toISOString().slice(0, 10));
  } catch {
    /* */
  }
}

export function acceptAssistOffer(meta: MetaSave): MetaSave {
  markAssistOffered();
  return { ...meta, assistMode: true, hudScale: Math.max(meta.hudScale ?? 1, 1.15) };
}

/** Style mode: softer combat chrome */
export function styleModeOn(meta: MetaSave | null | undefined): boolean {
  return !!meta?.styleMode;
}

export function softCopy(key: string, style: boolean): string {
  if (!style) return key;
  const map: Record<string, string> = {
    "ROOM CLEAR": "AREA SECURE",
    "ELITE ON FIELD": "TOUGH FOE",
    "ELITE CHALLENGE": "SKILL CHECK",
    FRAG: "CLEAR",
    "FIRST BLOOD": "FIRST CLEAR",
    "KILL STREAK": "COMBO STREAK",
    "TAP MEDKIT!": "HEAL UP!",
    "GUARDS!": "WATCH OUT!",
    "OPEN THE CHEST": "CLAIM REWARD",
    "Low HP · use medkit": "Low health · heal when ready",
  };
  return map[key] ?? key;
}

/** Season Look — 14-day fashion theme */
export function getSeasonLook(now = new Date()): {
  id: string;
  title: string;
  blurb: string;
  accent: string;
  featuredSkin: SkinId;
  daysLeft: number;
  genderFocus?: "male" | "female";
} {
  // Alternate weeks: male-first ops weeks
  const male = getMaleSeasonLook(now);
  if (male.isMaleWeek) {
    return {
      id: male.id,
      title: male.title,
      blurb: male.blurb,
      accent: male.accent,
      featuredSkin: male.featuredSkin,
      daysLeft: male.daysLeft,
      genderFocus: "male",
    };
  }
  const start = Date.UTC(2026, 0, 1);
  const days = Math.floor((now.getTime() - start) / 86400000);
  const biweek = Math.floor(days / 14);
  const themes = [
    {
      id: "sakura_run",
      title: "Sakura Runway",
      blurb: "Pink combat couture · 14-day look",
      accent: "#f9a8d4",
      featuredSkin: "female_sakura" as SkinId,
    },
    {
      id: "neon_idol",
      title: "Neon Idol Season",
      blurb: "Stage lights · collect the idol set",
      accent: "#e879f9",
      featuredSkin: "female_idol" as SkinId,
    },
    {
      id: "void_glow",
      title: "Void Glow",
      blurb: "Deep purple aura week",
      accent: "#c084fc",
      featuredSkin: "female_void" as SkinId,
    },
    {
      id: "gold_gala",
      title: "Gold Gala",
      blurb: "Couture gold protocol",
      accent: "#fbbf24",
      featuredSkin: "female_runway" as SkinId,
    },
  ];
  const t = themes[biweek % themes.length]!;
  const daysLeft = 14 - (days % 14);
  return { ...t, daysLeft, genderFocus: "female" as const };
}

/** Comfort path: extra clear heal when assist or style */
export function comfortClearHealMul(meta: MetaSave | null | undefined, stage: number): number {
  if (stage < 6) return 1;
  if (meta?.assistMode || meta?.styleMode) return stage >= 8 ? 1.35 : 1.2;
  return 1;
}

/** Trail tint from equipped skin */
export function skinTrailColor(skinId: SkinId | string | undefined): string | null {
  if (!skinId) return null;
  const def = SKIN_DEFS[skinId as SkinId];
  return def?.accent ?? def?.color ?? null;
}

/** Daily free cosmetic chip — palette stick (cosmetic only, free skin rotate) */
export function claimDailyCosmetic(meta: MetaSave, now = new Date()): {
  ok: boolean;
  meta: MetaSave;
  toast: string;
} {
  const day = now.toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(DAILY_COSMETIC_KEY) === day) {
      return { ok: false, meta, toast: "Daily look already claimed" };
    }
  } catch {
    /* */
  }
  const freeLadder: SkinId[] = [
    "female_scout",
    "male_scout",
    "female_sakura",
    "male_sakura",
  ];
  const idx = Math.floor(now.getTime() / 86400000) % freeLadder.length;
  const skin = freeLadder[idx]!;
  const unlocked = new Set(meta.unlockedSkins || []);
  const already = unlocked.has(skin);
  unlocked.add(skin);
  try {
    localStorage.setItem(DAILY_COSMETIC_KEY, day);
  } catch {
    /* */
  }
  const next = applyPrestigeToMeta({
    ...meta,
    unlockedSkins: [...unlocked],
    bankCoins: (meta.bankCoins || 0) + (already ? 25 : 0),
  });
  return {
    ok: true,
    meta: next,
    toast: already ? `Daily look · +25₿ (owned ${skin})` : `Daily look unlocked · ${skin.replace(/_/g, " ")}`,
  };
}

/** Share my look — canvas PNG data URL */
export function buildShareLookDataUrl(input: {
  skinId: SkinId;
  weaponId: WeaponId;
  prestigePts?: number;
  bestStage?: number;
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

  // bg gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1a1028");
  g.addColorStop(0.5, "#0f172a");
  g.addColorStop(1, "#0c1220");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // accent frame
  ctx.strokeStyle = skin?.accent || "#f9a8d4";
  ctx.lineWidth = 12;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 64px system-ui,sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MY LOOK", W / 2, 140);

  ctx.fillStyle = skin?.color || "#5cf2ff";
  ctx.font = "bold 52px system-ui,sans-serif";
  ctx.fillText((skin?.name || "Pilot").toUpperCase(), W / 2, 230);

  // silhouette circle
  ctx.fillStyle = skin?.glow || "rgba(249,168,212,0.4)";
  ctx.beginPath();
  ctx.arc(W / 2, 560, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin?.color || "#5cf2ff";
  ctx.beginPath();
  ctx.arc(W / 2, 560, 160, 0, Math.PI * 2);
  ctx.fill();
  // simple pilot glyph
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(W / 2, 500, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(W / 2 - 50, 560, 100, 140);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "36px system-ui,sans-serif";
  ctx.fillText(gun?.name || "Weapon", W / 2, 860);
  ctx.fillStyle = title.color;
  ctx.font = "bold 44px system-ui,sans-serif";
  ctx.fillText(title.label, W / 2, 940);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "32px system-ui,sans-serif";
  ctx.fillText(`Best stage ${input.bestStage ?? 0}`, W / 2, 1000);
  ctx.fillStyle = "#f9a8d4";
  ctx.font = "bold 28px system-ui,sans-serif";
  ctx.fillText("MNEMORA · #MyLook", W / 2, 1120);

  return c.toDataURL("image/png");
}

export function duoPackBlurb(): string {
  return "Runway Duo · You + friend pilots · cosmetics only, same power";
}

export function femaleFirstHomeLine(seasonTitle: string, genderFocus?: "male" | "female"): string {
  if (genderFocus === "male") return maleFirstHomeLine(seasonTitle);
  return `♀ Featured · ${seasonTitle}`;
}
