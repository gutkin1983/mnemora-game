/**
 * Pack A+B · Soft-launch ready + Desire leap · MNEMORA v3.55.0
 * A: home declutter · combat dial · soft KPI truth · return ritual · FTUE path
 * B: art desire leap (shop spotlight · silhouette · store frames)
 */
import { track } from "../../lib/analytics";
import { loadStyleProfile, loadMuseum, loadEcology } from "./omegaPack";
import { loadReliquary, ecologyWeather } from "./deep10Pack";
import {
  governHomeCards,
  nightMythLine,
  touchSessionStreak,
  streakEmberCopy,
  farewellCopy,
  fairTrustBadge,
  type HomeCardId,
} from "./megaNightPack";
import { evaluateSoftLaunch } from "../../lib/monetization/softLaunchV350";
import { getKpiSnapshot } from "../../lib/analytics/kpiDash";
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";

export const PACK_AB = {
  version: "3.55.0",
  codename: "soft-desire",
  parts: ["A_soft_launch", "B_desire"] as const,
} as const;

/* ─── A1 Home Declutter ─── */

/** Stricter governor: max 2 meta cards + myth always separate */
export function governHomeStrict(opts: {
  hasNemesis: boolean;
  hasRelics: boolean;
  hasMuseum: boolean;
  hasEcology: boolean;
  softLabel: string;
  styleKnown: boolean;
}): HomeCardId[] {
  const base = governHomeCards(opts);
  // Always keep myth + fair if present; cap others harder
  const priority: HomeCardId[] = ["myth", "fair", "return", "soft", "relics", "museum", "ecology", "style", "liveops"];
  const set = new Set(base);
  const out: HomeCardId[] = [];
  for (const id of priority) {
    if (!set.has(id) && id !== "myth" && id !== "fair") continue;
    if (id === "myth" || id === "fair") {
      out.push(id);
      continue;
    }
    if (set.has(id) && out.filter((x) => x !== "myth" && x !== "fair").length < 1) {
      out.push(id);
    }
  }
  // force soft only if YELLOW/RED
  if ((opts.softLabel === "YELLOW" || opts.softLabel === "RED") && !out.includes("soft")) {
    out.push("soft");
  }
  if (opts.hasNemesis && !out.includes("return")) {
    // swap style/ecology for return
    const drop = out.find((x) => x === "style" || x === "ecology" || x === "liveops");
    if (drop) out.splice(out.indexOf(drop), 1);
    out.push("return");
  }
  track("home_strict", { cards: out.join(",") });
  return out.slice(0, 4);
}

export function shouldShowLiveopsWeek(homeCards: string[]): boolean {
  // clutter killer: only if explicitly in cards (strict rarely includes liveops)
  return homeCards.includes("liveops");
}

export function homePrimaryStack(): {
  myth: string;
  fair: { label: string; sub: string };
  ember: string;
  emberDays: number;
  returnCta: string | null;
} {
  const st = touchSessionStreak();
  let nemesis = false;
  try {
    nemesis = !!JSON.parse(localStorage.getItem("mnemora_nemesis_v1") || "null");
  } catch {
    /* */
  }
  return {
    myth: nightMythLine(),
    fair: fairTrustBadge(),
    ember: streakEmberCopy(st),
    emberDays: st.days,
    returnCta: nemesis ? "NEMESIS WAITS · PLAY" : st.days >= 2 ? "EMBER BURNS · PLAY" : null,
  };
}

/* ─── A2 Combat Memory Dial ─── */

export type MemoryDial = {
  arc: number; // 0..1 drama/threat mix
  label: string;
  sub: string;
  color: string;
  mode: "calm" | "tension" | "clutch" | "silence";
};

export function buildMemoryDial(opts: {
  dramaScore?: number;
  threatForm?: number;
  threatLabel?: string;
  silenceActive?: boolean;
  quietRoom?: boolean;
  style?: string;
  whisper?: string;
  moodLine?: string;
}): MemoryDial {
  if (opts.silenceActive || opts.quietRoom) {
    return {
      arc: 0.15,
      label: "SILENCE",
      sub: opts.quietRoom ? "Quiet room" : "Hold breath",
      color: "#e0f2fe",
      mode: "silence",
    };
  }
  const drama = Math.min(1, (opts.dramaScore || 0) / 100);
  const threat = Math.min(1, Math.max(0, ((opts.threatForm || 0) + 3) / 6));
  const arc = Math.min(1, drama * 0.55 + threat * 0.45);
  let mode: MemoryDial["mode"] = "calm";
  let label = "STEADY";
  let color = "#3dd9d4";
  if (arc > 0.72) {
    mode = "clutch";
    label = "CLUTCH";
    color = "#f43f5e";
  } else if (arc > 0.4) {
    mode = "tension";
    label = "TENSION";
    color = "#fbbf24";
  }
  const sub =
    opts.whisper ||
    opts.moodLine ||
    opts.threatLabel ||
    (opts.style ? `Style · ${opts.style}` : "The run watches");
  return { arc, label, sub: sub.slice(0, 48), color, mode };
}

/* ─── A3 Soft KPI Truth ─── */

export type SoftTruth = {
  label: string;
  score: number;
  green: boolean;
  sampleOk: boolean;
  uaNeeded: boolean;
  lines: string[];
  gatesOk: number;
  gatesTotal: number;
};

export function softKpiTruth(ua?: {
  cpi?: number;
  roasD7?: number;
  d1Rate?: number;
  d7Rate?: number;
}): SoftTruth {
  const v = evaluateSoftLaunch(ua);
  const kpi = getKpiSnapshot();
  const sampleOk = kpi.runs >= 50;
  const uaNeeded = ua?.cpi == null;
  const lines = [
    sampleOk ? `Sample OK · ${kpi.runs} runs` : `Need sample · ${kpi.runs}/50 runs`,
    `Boss S1 ${Math.round(kpi.bossReachS1Rate * 100)}% · session ${kpi.sessionMinAvg.toFixed(1)}m`,
    uaNeeded ? "Paste CPI/D1/D7 in /ops for green light" : `CPI $${ua?.cpi} · D7 ROAS ${ua?.roasD7 ?? "—"}`,
    ...v.nextActions.slice(0, 2),
  ];
  return {
    label: v.label,
    score: v.score,
    green: v.greenLight,
    sampleOk,
    uaNeeded,
    lines,
    gatesOk: v.gates.filter((g) => g.ok).length,
    gatesTotal: v.gates.length,
  };
}

/* ─── A4 Return Ritual ─── */

export type ReturnRitual = {
  title: string;
  body: string;
  cta: string;
  accent: string;
  priority: number;
};

export function buildReturnRitual(): ReturnRitual {
  const st = touchSessionStreak();
  const myth = nightMythLine();
  let nemesis: { name?: string } | null = null;
  try {
    nemesis = JSON.parse(localStorage.getItem("mnemora_nemesis_v1") || "null");
  } catch {
    /* */
  }
  const farewell = farewellCopy();
  const museum = loadMuseum()[0];

  if (nemesis) {
    return {
      title: "RETURN RITUAL · NEMESIS",
      body: `${myth} Your shadow waits.`,
      cta: "HUNT NEMESIS",
      accent: "#e85d8c",
      priority: 100,
    };
  }
  if (st.days >= 2) {
    return {
      title: `RETURN RITUAL · EMBER ×${st.days}`,
      body: `${streakEmberCopy(st)}. ${myth}`,
      cta: "FEED THE EMBER",
      accent: "#fb923c",
      priority: 90,
    };
  }
  if (museum) {
    return {
      title: "RETURN RITUAL · ALMOST",
      body: `Last almost: ${museum.label}. ${farewell}`,
      cta: "REWRITE IT",
      accent: "#a78bfa",
      priority: 70,
    };
  }
  return {
    title: "RETURN RITUAL · FIRST ECHO",
    body: myth,
    cta: "START THE RUN",
    accent: BRAND.color.accent,
    priority: 50,
  };
}

/* ─── A5 FTUE one-path ─── */

export const FTUE_PATH = {
  steps: [
    { id: "move", title: "Drag to move", body: "One thumb · auto-aim fires for you" },
    { id: "echo", title: "Dash = Echo", body: "Dash through bullets · leave a ghost shot" },
    { id: "draft", title: "Draft power", body: "Level up · pick one · rooms get meaner" },
    { id: "boss", title: "Boss teaches", body: "Learn the pattern · don't greed" },
  ],
  skipLabel: "I know this",
} as const;

/* ─── B Art Desire Leap ─── */

export const DESIRE_LEAP = {
  shopSpotlight: {
    title: "FEATURED LOOK",
    blurb: "The runway remembers who you became",
    heroMale: "/sprites/option-a/hero-male.png",
    heroFemale: "/sprites/option-a/hero-female.png",
    frame: "neon-tactical",
  },
  storeFrames: [
    { id: "hero", title: "THE RUN REMEMBERS YOU", sub: "One-thumb · Echo · Boss" },
    { id: "echo", title: "DASH BECOMES MEMORY", sub: "Ghost shots · clutch clears" },
    { id: "fair", title: "LOOKS ≠ POWER", sub: "Fair cosmetics · real skill" },
  ],
  silhouetteBoost: 1.12,
} as const;

export function desireSilhouetteAlpha(time: number, quality: "low" | "med" | "high"): number {
  if (quality === "low") return 0.03;
  const breathe = 0.5 + 0.5 * Math.sin(time * Math.PI);
  return 0.05 + breathe * 0.06;
}

export function paintStoreFrame(kind: "hero" | "echo" | "fair"): string {
  const frame = DESIRE_LEAP.storeFrames.find((f) => f.id === kind) || DESIRE_LEAP.storeFrames[0]!;
  const W = 1200;
  const H = 675;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0c1210");
  g.addColorStop(0.5, "#123040");
  g.addColorStop(1, "#1a1030");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 28px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title, 64, 80);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 64px Orbitron, system-ui, sans-serif";
  ctx.fillText(frame.title, 64, 280);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(frame.sub, 64, 340);
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.tagline + " · " + PACK_AB.version, 64, 620);
  track("store_frame", { kind });
  return c.toDataURL("image/png");
}

export function packABSummary(): string {
  return `PACK A+B ${PACK_AB.version} · soft-desire`;
}
