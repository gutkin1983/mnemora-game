/**
 * Persona friction fix pack — tickets from PERSONA_AND_MARKETS_v3.16
 * Goal: eliminate or strongly reduce each friction item.
 */
export const FRICTION_TICKETS = [
  {
    id: "FRIC-1",
    title: "Female combat silhouette weak",
    personas: ["teen F", "women 22-30"],
    fix: "Distinct pink ring, larger draw, stronger hair/outline on hero_female",
  },
  {
    id: "FRIC-2",
    title: "Slow first power fantasy",
    personas: ["teen M", "core"],
    fix: "Faster early XP + kill XP boost stages 1–2",
  },
  {
    id: "FRIC-3",
    title: "Home cognitive overload",
    personas: ["parents", "casual F"],
    fix: "Compact liveops card; hide UA/dev noise; larger PLAY",
  },
  {
    id: "FRIC-4",
    title: "Daily/weekly easy to miss",
    personas: ["casual F", "parents"],
    fix: "Daily strip always top of compact card with bigger type",
  },
  {
    id: "FRIC-5",
    title: "Boss spike in short sessions",
    personas: ["parents 35-45"],
    fix: "First-clear soft mul on boss HP + early taken mul ease",
  },
  {
    id: "FRIC-6",
    title: "Free path must beat paid/ads",
    personas: ["parents", "western"],
    fix: "Revive sheet: FREE first, ad second, gems last + labels",
  },
  {
    id: "FRIC-7",
    title: "HUD density / small text",
    personas: ["senior", "tablet"],
    fix: "Larger combat HUD labels + reduced particle on low perf",
  },
  {
    id: "FRIC-8",
    title: "Combo/juice not loud enough",
    personas: ["teen M"],
    fix: "Stronger streak banner + trauma on multi-kill",
  },
] as const;

export const FRICTION_FIX = {
  /** FRIC-2 early XP */
  xpLv1: 22,
  xpLv2: 30,
  xpLv3: 42,
  earlyKillXpMul: 1.35, // stages 1-2
  /** FRIC-5 first boss / early soft */
  earlyTakenMul: 0.94,
  firstBossExtraSoft: 0.88, // if bestStage < 5
  s1Count: 5,
  /** FRIC-1 female draw */
  femaleHeroScale: 1.02,
  femaleRingColor: "rgba(249,168,212,0.75)",
  /** FRIC-8 streak */
  multiKillTrauma: 0.22,
  multiKillBannerSec: 1.35,
  /** FRIC-7 */
  hudLabelClass: "text-[12px] sm:text-[13px]",
} as const;
