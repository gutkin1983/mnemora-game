/**
 * Feature gap matrix ×30 · genre leaders / our product (internal matrix)
 * Product reference for roadmap — not runtime gameplay.
 */
export type GapMark = "Y" | "P" | "N";
export type GapPriority = "P0" | "P1" | "P2" | "Skip" | "—";

export type FeatureGapRow = {
  id: number;
  feature: string;
  a2: GapMark;
  sk: GapMark;
  rv: GapMark;
  rvNote: string;
  priority: GapPriority;
  action: string;
};

export const FEATURE_GAP_MATRIX_30: FeatureGapRow[] = [
  { id: 1, feature: "Room / stage combat loop", a2: "Y", sk: "Y", rv: "Y", rvNote: "Core engine", priority: "—", action: "Maintain" },
  { id: 2, feature: "One-thumb / auto-aim clarity", a2: "Y", sk: "Y", rv: "Y", rvNote: "Auto aim + modes", priority: "P1", action: "Telegraph + FTUE aim" },
  { id: 3, feature: "Stop-to-shoot grammar", a2: "Y", sk: "P", rv: "P", rvNote: "Move+shoot hybrid", priority: "P1", action: "Optional stance test" },
  { id: 4, feature: "In-run power draft", a2: "Y", sk: "P", rv: "Y", rvNote: "levelup picks + pity", priority: "P1", action: "Surface pity UI" },
  { id: 5, feature: "Weapon variety", a2: "Y", sk: "Y", rv: "P", rvNote: "Weapons + MODES", priority: "P1", action: "+4–6 weapons" },
  { id: 6, feature: "Weapon upgrade path", a2: "Y", sk: "Y", rv: "P", rvNote: "Hangar + mastery", priority: "P1", action: "Mastery HUD" },
  { id: 7, feature: "Hero roster", a2: "P", sk: "Y", rv: "P", rvNote: "M/F skins not classes", priority: "P2", action: "Skins-as-heroes copy" },
  { id: 8, feature: "M/F fashion skin lanes", a2: "P", sk: "P", rv: "Y", rvNote: "ART-3 skins_v3", priority: "P0", action: "Runway liveops" },
  { id: 9, feature: "Boss phases + telegraphs", a2: "Y", sk: "Y", rv: "Y", rvNote: "bossPhases + anim opt", priority: "P1", action: "VO/SFX pack" },
  { id: 10, feature: "Elite modifiers", a2: "Y", sk: "P", rv: "Y", rvNote: "eliteMods", priority: "P1", action: "More silhouettes" },
  { id: 11, feature: "Chapter / campaign map", a2: "Y", sk: "P", rv: "Y", rvNote: "chapterHub", priority: "P1", action: "Biome key art" },
  { id: 12, feature: "Daily missions", a2: "Y", sk: "Y", rv: "P", rvNote: "login + liveops day", priority: "P0", action: "3 dailies on home" },
  { id: 13, feature: "Battle Pass track", a2: "Y", sk: "Y", rv: "P", rvNote: "bp_premium + battlePass.ts", priority: "P0", action: "30-tier UI" },
  { id: 14, feature: "Liveops events", a2: "Y", sk: "Y", rv: "P", rvNote: "crisis + banners", priority: "P0", action: "90d calendar" },
  { id: 15, feature: "Login / return rewards", a2: "Y", sk: "Y", rv: "Y", rvNote: "loginCalendar + hooks", priority: "—", action: "Push polish" },
  { id: 16, feature: "Rewarded ads optional", a2: "Y", sk: "Y", rv: "Y", rvNote: "Fair-Greed ads", priority: "—", action: "+1 placement careful" },
  { id: 17, feature: "Remove-ads IAP", a2: "Y", sk: "Y", rv: "Y", rvNote: "remove_ads SKU", priority: "—", action: "Price localize" },
  { id: 18, feature: "Starter pack", a2: "Y", sk: "P", rv: "Y", rvNote: "Boss1 starter fixed", priority: "P0", action: "Measure CVR" },
  { id: 19, feature: "Progress / gear P2W", a2: "Y", sk: "P", rv: "N", rvNote: "Cosmetics-only combat", priority: "Skip", action: "Do not add" },
  { id: 20, feature: "Cosmetic gacha crates", a2: "P", sk: "Y", rv: "N", rvNote: "Direct buy", priority: "P2", action: "Optional crate later" },
  { id: 21, feature: "Co-op multiplayer", a2: "N", sk: "Y", rv: "N", rvNote: "SP only", priority: "Skip", action: "Share cards instead" },
  { id: 22, feature: "PvP arena", a2: "N", sk: "N", rv: "N", rvNote: "—", priority: "Skip", action: "Out of scope" },
  { id: 23, feature: "Guilds / clans", a2: "P", sk: "P", rv: "N", rvNote: "—", priority: "P2", action: "Async later" },
  { id: 24, feature: "Leaderboards", a2: "Y", sk: "P", rv: "N", rvNote: "Not first-class", priority: "P1", action: "Weekly boss board" },
  { id: 25, feature: "Shareable death / run cards", a2: "P", sk: "P", rv: "Y", rvNote: "deathShareCard ART-3", priority: "P0", action: "UA creatives" },
  { id: 26, feature: "Signature skill (Echo Dash)", a2: "P", sk: "Y", rv: "Y", rvNote: "echoDeepPack", priority: "P0", action: "FTUE + mastery UI" },
  { id: 27, feature: "Weapon MODES", a2: "P", sk: "P", rv: "Y", rvNote: "MODE system + icons", priority: "P1", action: "Deeper MODE VFX" },
  { id: 28, feature: "Relics / run items", a2: "Y", sk: "Y", rv: "Y", rvNote: "relicVault", priority: "P1", action: "Relic codex" },
  { id: 29, feature: "FTUE under 60s", a2: "Y", sk: "P", rv: "P", rvNote: "ftueHome", priority: "P0", action: "First kill <45s" },
  { id: 30, feature: "Creator / community program", a2: "P", sk: "Y", rv: "N", rvNote: "—", priority: "P2", action: "Death-card challenge" },
];

export function featureGapSummary() {
  const y = FEATURE_GAP_MATRIX_30.filter((r) => r.rv === "Y").length;
  const p = FEATURE_GAP_MATRIX_30.filter((r) => r.rv === "P").length;
  const n = FEATURE_GAP_MATRIX_30.filter((r) => r.rv === "N").length;
  const p0 = FEATURE_GAP_MATRIX_30.filter((r) => r.priority === "P0");
  return {
    version: "3.46.2",
    total: 30,
    rvY: y,
    rvP: p,
    rvN: n,
    p0Count: p0.length,
    p0Ids: p0.map((r) => r.id),
    leadIds: FEATURE_GAP_MATRIX_30.filter((r) => r.rv === "Y" && (r.a2 !== "Y" || r.sk !== "Y")).map((r) => r.id),
  };
}

export function featureGapDevPanel(): string {
  const s = featureGapSummary();
  return [
    `FEATURE GAP 30 · v${s.version}`,
    `RV Y ${s.rvY} · P ${s.rvP} · N ${s.rvN}`,
    `P0: #${s.p0Ids.join(",")}`,
    `Leads: #${s.leadIds.join(",")}`,
  ].join("\n");
}
