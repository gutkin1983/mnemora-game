/**
 * 20× Audit→Improve cycles · MNEMORA v3.62.0
 * Each cycle = user/tech finding → top fix shipped.
 */
import { track } from "../../lib/analytics";

export const CYCLE20 = {
  version: "3.62.0",
  codename: "twenty-loops",
  cycles: [
    { n: 1, find: "FTUE PLAY not magnetic", fix: "play_pulse", title: "PLAY pulse + first-run arrow" },
    { n: 2, find: "Hero duo size mismatch feel", fix: "duo_parity", title: "Equal hero duo frame" },
    { n: 3, find: "Death screen CTA clutter", fix: "death_one_cta", title: "Death: one primary CTA" },
    { n: 4, find: "Coins sometimes feel slow", fix: "coin_magnet", title: "Coin magnet range +30%" },
    { n: 5, find: "Low HP not readable", fix: "low_hp_vignette", title: "Low HP red vignette" },
    { n: 6, find: "Kill feedback thin", fix: "streak_ping", title: "Kill-streak soft ping" },
    { n: 7, find: "Shop prices hard to scan", fix: "price_badges", title: "Shop price badge hierarchy" },
    { n: 8, find: "Motion sick users", fix: "motion_hint", title: "Reduce-motion first-run tip" },
    { n: 9, find: "Stage clear soft", fix: "clear_fanfare", title: "Stage clear flash strip" },
    { n: 10, find: "Map edge blue void", fix: "edge_fade", title: "Arena edge fade" },
    { n: 11, find: "Telegraphs low contrast", fix: "tele_contrast", title: "Enemy telegraph +contrast" },
    { n: 12, find: "Weapon switch silent", fix: "weapon_toast", title: "Weapon switch toast" },
    { n: 13, find: "Medkit mis-tap", fix: "medkit_guard", title: "Medkit double-tap guard" },
    { n: 14, find: "Dailies easy to miss", fix: "daily_pulse", title: "Daily claim pulse" },
    { n: 15, find: "Resume banner vague", fix: "resume_clear", title: "Resume checkpoint clarity" },
    { n: 16, find: "Dial color-only", fix: "dial_patterns", title: "Dial pattern + color" },
    { n: 17, find: "Boss HP thin", fix: "boss_hp_bar", title: "Boss HP bar thicker" },
    { n: 18, find: "Gender pick art bias", fix: "gender_equal", title: "Gender pick equal cards" },
    { n: 19, find: "Starter hard dismiss", fix: "starter_not_now", title: "Starter NOT NOW sticky" },
    { n: 20, find: "Low-end jank risk", fix: "auto_quality", title: "Auto quality on first run" },
  ] as const,
} as const;

export type CycleFixId = (typeof CYCLE20.cycles)[number]["fix"];

const LS = "mnemora_cycle20_done_v1";

export function loadCycleDone(): Set<string> {
  try {
    const a = JSON.parse(localStorage.getItem(LS) || "[]") as string[];
    return new Set(a);
  } catch {
    return new Set();
  }
}

export function markCycleDone(fix: string): void {
  const s = loadCycleDone();
  s.add(fix);
  try {
    localStorage.setItem(LS, JSON.stringify([...s]));
  } catch {
    /* */
  }
  track("cycle20_fix", { fix });
}

/* ─── Tunables applied by engine/render ─── */

export const C20 = {
  coinMagnetMul: 1.3,
  lowHpThreshold: 0.28,
  teleAlphaBoost: 0.22,
  bossHpBarScale: 1.45,
  edgeFadePx: 28,
  streakPingEvery: 5,
  medkitGuardMs: 420,
  clearFanfareMs: 900,
  playPulse: true,
  deathOneCta: true,
  priceBadges: true,
  dailyPulse: true,
  resumeClear: true,
  dialPatterns: true,
  genderEqual: true,
  starterNotNow: true,
  autoQuality: true,
  weaponToast: true,
  motionHint: true,
  duoParity: true,
} as const;

export function dialPattern(label: string): string {
  // color-blind safe marks
  const L = (label || "").toUpperCase();
  if (/CLUTCH|SILENCE/.test(L)) return "■■■";
  if (/TENSION|FURY/.test(L)) return "▲▲";
  if (/STEADY|FLOW/.test(L)) return "···";
  return "•";
}

export function priceBadge(tier: "soft" | "iap" | "owned" | "featured"): {
  cls: string;
  text: string;
} {
  switch (tier) {
    case "owned":
      return { cls: "bg-emerald-500/25 text-emerald-100 ring-emerald-400/40", text: "OWNED" };
    case "featured":
      return { cls: "bg-fuchsia-500/25 text-fuchsia-100 ring-fuchsia-400/40", text: "FEATURED" };
    case "iap":
      return { cls: "bg-amber-500/25 text-amber-100 ring-amber-400/40", text: "IAP" };
    default:
      return { cls: "bg-white/10 text-white/80 ring-white/20", text: "SOFT" };
  }
}

export function resumeCopy(stage: number): { title: string; body: string; cta: string } {
  return {
    title: "CHECKPOINT READY",
    body: `Continue stage ${stage} exactly where you left · progress kept`,
    cta: "RESUME RUN",
  };
}

export function deathPrimaryCta(): { primary: string; secondary: string } {
  return { primary: "PLAY AGAIN", secondary: "HOME" };
}

export function motionHintCopy(): string {
  return "Prefer less motion? UI Atelier → Reduce motion";
}

export function autoQualityTier(): "low" | "med" | "high" {
  try {
    const mem = (navigator as { deviceMemory?: number }).deviceMemory;
    const cores = navigator.hardwareConcurrency || 4;
    if (mem != null && mem <= 2) return "low";
    if (cores <= 4 || (mem != null && mem <= 4)) return "med";
    return "high";
  } catch {
    return "med";
  }
}

export function applyAutoQualityOnce(): "low" | "med" | "high" | null {
  try {
    if (localStorage.getItem("mnemora_auto_q_v1") === "1") return null;
    const q = autoQualityTier();
    localStorage.setItem("mnemora_auto_q_v1", "1");
    localStorage.setItem("revoxel-quality", q);
    track("auto_quality", { q });
    return q;
  } catch {
    return null;
  }
}

export function cycle20Checklist(): { n: number; title: string; fix: string }[] {
  return CYCLE20.cycles.map((c) => ({ n: c.n, title: c.title, fix: c.fix }));
}
