/**
 * ART-3 · Monetization & liveops surface · v3.45
 * Skins shop cards, kinetic cosmetics, liveops banners, death frame, store icon.
 */
export const ART3 = {
  version: "3.45.0",
  skinsDir: "/shop/skins_v3/",
  kineticDir: "/shop/kinetic_v3/",
  liveopsDir: "/ui/liveops/",
  deathFrame: "/ui/death-card-frame.png?v=345",
  appIcon: "/icons/app-icon-1024.png?v=345",
  featureGraphic: "/ui/feature-graphic.png?v=345",
} as const;

export type LiveopsBannerId = "crisis" | "fashion" | "boss_day" | "return_hook";

export const LIVEOPS_BANNERS: {
  id: LiveopsBannerId;
  title: string;
  src: string;
  kindMatch: string[];
}[] = [
  {
    id: "crisis",
    title: "CRISIS WEEK",
    src: `${ART3.liveopsDir}crisis.png?v=345`,
    kindMatch: ["crisis", "law", "hard", "boss"],
  },
  {
    id: "fashion",
    title: "FASHION DROP",
    src: `${ART3.liveopsDir}fashion.png?v=345`,
    kindMatch: ["skin", "fashion", "hero", "style"],
  },
  {
    id: "boss_day",
    title: "BOSS DAY",
    src: `${ART3.liveopsDir}boss_day.png?v=345`,
    kindMatch: ["boss", "overlord", "elite"],
  },
  {
    id: "return_hook",
    title: "RETURN HOOK",
    src: `${ART3.liveopsDir}return_hook.png?v=345`,
    kindMatch: ["return", "login", "gift", "hook", "coin", "gem"],
  },
];

export function liveopsBannerForDay(kind?: string, dayTitle?: string): string {
  const hay = `${kind || ""} ${dayTitle || ""}`.toLowerCase();
  for (const b of LIVEOPS_BANNERS) {
    if (b.kindMatch.some((k) => hay.includes(k))) return b.src;
  }
  // rotate by weekday
  const i = new Date().getDay() % LIVEOPS_BANNERS.length;
  return LIVEOPS_BANNERS[i]!.src;
}

export type KineticCosmeticId =
  | "trail"
  | "aura"
  | "war_frame"
  | "echo_ghost"
  | "streak"
  | "crystal";

export const KINETIC_COSMETICS: {
  id: KineticCosmeticId;
  name: string;
  blurb: string;
  src: string;
  currency: "coins" | "gems" | "iap";
  cost: number;
}[] = [
  {
    id: "trail",
    name: "Neon Trail",
    blurb: "Cyan motion wake",
    src: `${ART3.kineticDir}trail.png?v=345`,
    currency: "coins",
    cost: 400,
  },
  {
    id: "aura",
    name: "Void Aura",
    blurb: "Magenta pilot ring",
    src: `${ART3.kineticDir}aura.png?v=345`,
    currency: "gems",
    cost: 80,
  },
  {
    id: "war_frame",
    name: "War Card Frame",
    blurb: "Death share chrome",
    src: `${ART3.kineticDir}war_frame.png?v=345`,
    currency: "gems",
    cost: 120,
  },
  {
    id: "echo_ghost",
    name: "Echo Ghost",
    blurb: "Dash afterimage tint",
    src: `${ART3.kineticDir}echo_ghost.png?v=345`,
    currency: "coins",
    cost: 550,
  },
  {
    id: "streak",
    name: "Kill Streak Flames",
    blurb: "Combo fire FX",
    src: `${ART3.kineticDir}streak.png?v=345`,
    currency: "gems",
    cost: 100,
  },
  {
    id: "crystal",
    name: "Frost Crystal",
    blurb: "Cryo status gloss",
    src: `${ART3.kineticDir}crystal.png?v=345`,
    currency: "coins",
    cost: 300,
  },
];

export function skinShopUrl(id: string): string {
  return `${ART3.skinsDir}${id}.png?v=345`;
}

export function preloadArt3(): void {
  if (typeof Image === "undefined") return;
  const urls = [
    ART3.deathFrame,
    ART3.appIcon,
    ART3.featureGraphic,
    ...LIVEOPS_BANNERS.map((b) => b.src),
    ...KINETIC_COSMETICS.map((k) => k.src),
  ];
  for (const u of urls) {
    const img = new Image();
    img.decoding = "async";
    img.src = u;
  }
}
