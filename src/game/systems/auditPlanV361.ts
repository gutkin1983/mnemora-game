/**
 * Audit Improvement Plan · Sprint Q+R · MNEMORA v3.61.0
 * HOME-QUIET-DEFAULT · CTA-STICKY · CARD-GOVERNOR-V2 · COMBAT-CHROME-MIN
 * BOSS-TEACH-FORCE · CHAPTER-ONE-MECH · HANGAR-FTUE · LISTING-IP-SAFE · STARTER-TIMING
 * PACK-FREEZE flag
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";
import { setQuietHome, preferQuietHome } from "./wishesPackV358";
import type { HomeCardId } from "./megaNightPack";

export const AUDIT_PLAN = {
  version: "3.61.0",
  codename: "sprint-qr",
  packFreeze: true,
  items: [
    "HOME-QUIET-DEFAULT",
    "CTA-STICKY",
    "CARD-GOVERNOR-V2",
    "COMBAT-CHROME-MIN",
    "BOSS-TEACH-FORCE",
    "CHAPTER-ONE-MECH",
    "HANGAR-FTUE",
    "LISTING-IP-SAFE",
    "STARTER-TIMING",
    "PACK-FREEZE",
  ] as const,
} as const;

const LS_NEW = "mnemora_new_user_v361";
const LS_HANGAR_FTUE = "mnemora_hangar_ftue_v361";
const LS_FIRST_BOSS_TEACH = "mnemora_first_boss_teach_v361";

/** P0: Quiet home default for new users (once) */
export function ensureQuietHomeDefault(): boolean {
  try {
    if (localStorage.getItem(LS_NEW) === "1") return preferQuietHome();
    localStorage.setItem(LS_NEW, "1");
    // only force if never set
    if (localStorage.getItem("mnemora_quiet_home_v1") == null) {
      setQuietHome(true);
      track("quiet_home_default", { on: 1 });
      return true;
    }
  } catch {
    /* */
  }
  return preferQuietHome();
}

/** P0: max 2 meta cards — ritual/return priority, drop noise */
export function governHomeV2(opts: {
  hasNemesis: boolean;
  hasRelics: boolean;
  hasMuseum: boolean;
  hasEcology: boolean;
  softLabel: string;
  styleKnown: boolean;
  week1Open?: boolean;
}): HomeCardId[] {
  const out: HomeCardId[] = [];
  // always fair badge as non-count? count fair+myth as chrome not cards
  out.push("myth");
  out.push("fair");

  // XOR: return/nemesis OR soft if yellow — max 1 extra
  if (opts.hasNemesis) {
    out.push("return");
  } else if (opts.softLabel === "YELLOW" || opts.softLabel === "RED") {
    out.push("soft");
  } else if (opts.week1Open) {
    // week1 is separate UI; don't add museum/ecology
  }

  // hard cap meta beyond myth/fair: only 1
  const meta = out.filter((x) => x !== "myth" && x !== "fair");
  const base: HomeCardId[] = ["myth", "fair"];
  if (meta[0]) base.push(meta[0]);
  track("home_gov_v2", { cards: base.join(",") });
  return base;
}

export function shouldShowWeek1Map(quiet: boolean, runs: number): boolean {
  // quiet: only if runs < 3 and not claimed all
  if (quiet && runs >= 5) return false;
  return true;
}

export function shouldShowSoftOpsStrip(quiet: boolean): boolean {
  // hide soft ops essay on quiet home
  return !quiet;
}

/* ─── Combat chrome min ─── */
export const COMBAT_CHROME = {
  showDial: true,
  showMastery: false, // hide under dial sub only if clutch
  showBossBanner: true,
  showChapterElite: false, // only first 3s of stage via message
  showJuiceBanner: false,
} as const;

/* ─── Boss teach force ─── */
export function bossTeachForced(stage: number, isBossIntro: boolean): {
  force: boolean;
  title: string;
  tele: string;
} {
  let first = false;
  try {
    first = localStorage.getItem(LS_FIRST_BOSS_TEACH) !== "1";
  } catch {
    first = true;
  }
  const force = isBossIntro && (first || stage <= 5);
  return {
    force,
    title: force ? "BOSS TEACH · READ THE ARC" : "",
    tele: force ? "Dash late through the slam · punish recovery · don't greed" : "",
  };
}

export function markBossTeachSeen(): void {
  try {
    localStorage.setItem(LS_FIRST_BOSS_TEACH, "1");
  } catch {
    /* */
  }
  track("boss_teach_seen", {});
}

/* ─── Chapter one mech ─── */
export type ChapterMech = {
  chapter: number;
  id: string;
  name: string;
  rule: string;
  eliteHint: string;
  color: string;
};

export const CHAPTER_MECHS: ChapterMech[] = [
  { chapter: 1, id: "thorn_lane", name: "Thorn Lanes", rule: "Edge grass slows you · stay center", eliteHint: "Thorn Warden shields at edges", color: "#86efac" },
  { chapter: 2, id: "heat_haze", name: "Heat Haze", rule: "Long-range shots blur · close the gap", eliteHint: "Sand Raider kites hard", color: "#fbbf24" },
  { chapter: 3, id: "frost_bite", name: "Frost Bite", rule: "Standing still freezes · keep moving", eliteHint: "Frost Marksman pins feet", color: "#7dd3fc" },
  { chapter: 4, id: "altitude", name: "Altitude", rule: "Heavy hits knock farther · brace dashes", eliteHint: "Ridge Brute slam radius+", color: "#fb923c" },
  { chapter: 5, id: "echo_warp", name: "Echo Warp", rule: "Your dash leaves a delayed blast", eliteHint: "Echo Specter copies dash", color: "#c084fc" },
];

export function chapterMechForStage(stage: number): ChapterMech {
  const ch = Math.max(1, Math.min(5, Math.ceil(stage / 5)));
  return CHAPTER_MECHS[ch - 1] || CHAPTER_MECHS[0]!;
}

/* ─── Hangar FTUE ─── */
export function hangarFtueActive(): boolean {
  try {
    return localStorage.getItem(LS_HANGAR_FTUE) !== "done";
  } catch {
    return true;
  }
}

export function markHangarFtueDone(): void {
  try {
    localStorage.setItem(LS_HANGAR_FTUE, "done");
  } catch {
    /* */
  }
  track("hangar_ftue_done", {});
}

export function hangarFtueCopy(): { title: string; body: string; cta: string } {
  return {
    title: "HANGAR FTUE",
    body: "Upgrade ONE path only today · Power stays fair · Looks never buy damage",
    cta: "GOT IT · SHOW UPGRADES",
  };
}

/* ─── Starter timing: only after stage 3 ─── */
export function canOfferStarter(meta: MetaSave): boolean {
  if (meta.starterPackBought) return false;
  const best = meta.bestStage || 0;
  if (best < 3) return false;
  if (meta.starterPackSeen && !meta.starterPackReofferPending) return false;
  return true;
}

/* ─── Listing IP-safe keywords ─── */
export const LISTING_KEYWORDS_SAFE = [
  "roguelike",
  "action",
  "one thumb",
  "echo",
  "fair cosmetics",
  "offline",
  "boss rush",
  "survivor",
  "arcade shooter",
  "short session",
] as const;

export function listingKeywordsLine(): string {
  return LISTING_KEYWORDS_SAFE.join(", ");
}

export function packFreezeActive(): boolean {
  return AUDIT_PLAN.packFreeze;
}
