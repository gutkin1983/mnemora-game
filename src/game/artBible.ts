/**
 * REVOXEL NEON — Art Bible v3.43 (ART-0 lock)
 *
 * Style: Neon Tactical Chibi (Option A+)
 * One visual language for hero, enemies, props, floors, UI chrome, shop.
 * Do NOT mix photo textures, flat vector, AAA diorama, or muddy purple voids.
 */

export const ART_BIBLE = {
  version: "3.45.0-art3",
  codename: "neon-tactical-chibi",

  /**
   * STYLE LOCK (ART-0) — non-negotiable
   */
  styleLock: {
    shopEqualsCombat: true,
    banPhotoFloors: true,
    banPhotorealShop: true,
    banMuddyPurpleGround: true,
    language: "stylized-neon-chibi",
    option: "A+",
    sheets: "/sprites/option-a/",
    artPass: "/sprites/art-pass-v343/",
    homePoster: "/ui/title-duo-art1.png",
    storeKey: "/ui/store-key-art1.png",
    weaponIcons: "/shop/weapons_v3/",
    outlinePx: 2,
    rimLight: "cyan-magenta",
    lightDirection: "top-left 10 o'clock",
    camera: "top-down 3/4 slight, room combat read",
  },

  /** Proportion grid — male & female MUST match */
  proportions: {
    /** cell unit in sprite space */
    unit: 8,
    hero: {
      totalH: 64, // world px target
      headH: 22,
      torsoH: 20,
      legsH: 18,
      feetH: 4,
      headWidth: 24,
      shoulderW: 28,
      /** head:body ratio ~ 1:1.9 chibi */
      headBodyRatio: 0.34,
      weaponHand: "right",
      facingDefault: "up-screen (combat north)",
    },
    enemy: {
      smallH: 36,
      midH: 48,
      largeH: 60,
      bossH: 96,
    },
    /** same silhouette envelope for M/F — only hair/chest/hip soft markers differ */
    genderDelta: {
      hairVolume: "female +10% hair mass",
      hip: "female +4% hip, male +4% shoulder",
      face: "same eye size, same jaw softness",
    },
  },

  /** Warm UI tokens (match styles.css) — no purple void */
  uiTokens: {
    bg: "#0c1210",
    surface: "#161f1c",
    surface2: "#1e2a26",
    accent: "#3dd9d4",
    primary: "#e85d8c",
    gold: "#ffd166",
    danger: "#ff4d6d",
    ok: "#4ade80",
    muted: "#8b9a94",
  },

  /** Combat palette — meadow first class */
  palette: {
    outline: "#1a1410",
    rimCyan: "#5cf2ff",
    rimMagenta: "#ff7eb6",
    skin: "#f0c8a0",
    skinShadow: "#d4a574",
    grassA: "#3d8b4a",
    grassB: "#2f6b3a",
    grassC: "#5cb86a",
    dirt: "#6b4f3a",
    path: "#c4a574",
    wood: "#8b5a3c",
    roof: "#c45c48",
    snow: "#e8f0f8",
    sand: "#e0c080",
    rift: "#2a1f48",
  },

  /** MagicaVoxel cell size in world px at 1× hero */
  voxelPx: 4,
  heroH: 62,
  enemyH: {
    runner: 48,
    swarmling: 36,
    assassin: 50,
    shooter: 52,
    sniper: 54,
    turret: 44,
    drone: 42,
    tank: 60,
    brute: 64,
    elite: 56,
    grenadier: 52,
    shaman: 54,
    frost: 52,
    pyro: 52,
    boss: 96,
  } as Record<string, number>,

  outline: {
    color: "#1a1410",
    alpha: 0.9,
    width: 2.4,
  },
  grade: {
    contrast: 1.12,
    saturate: 1.15,
    brightness: 1.04,
  },
  rim: {
    color: "#5cf2ff",
    alpha: 0.28,
    secondary: "#ff7eb6",
  },
  shadow: {
    color: "rgba(16,12,8,0.32)",
    scaleX: 0.42,
    scaleY: 0.14,
  },
  light: {
    heroBlob: "rgba(255, 236, 180, 0.22)",
    muzzle: "#fff4c0",
  },

  /** Biome kits — meadow is ART-1 reference */
  biomes: {
    meadow: {
      id: "meadow",
      ground: ["#3d8b4a", "#2f6b3a", "#5cb86a"],
      path: "#c4a574",
      props: ["oak", "bush", "fence", "cottage"],
      sky: "#87b8d8",
      dust: "#c8e6a0",
      accent: "#6faf5a",
      houseStyle: "country cottage soft roof",
    },
    peak: {
      id: "peak",
      ground: ["#8aa0b0", "#6a7a88", "#b0c0d0"],
      path: "#9a8a78",
      props: ["pine", "rock", "cabin"],
      sky: "#a8c0d8",
      dust: "#d0dce8",
      accent: "#7dd3fc",
      houseStyle: "alpine cabin",
    },
    dunes: {
      id: "dunes",
      ground: ["#e0c080", "#c4a060", "#f0d9a0"],
      path: "#b8956a",
      props: ["cactus", "tent", "ruin"],
      sky: "#f0d8a0",
      dust: "#f5e6c0",
      accent: "#fb923c",
      houseStyle: "desert tent / adobe",
    },
    rift: {
      id: "rift",
      ground: ["#2a1f48", "#1a1430", "#3d2a5c"],
      path: "#4a3a6a",
      props: ["crystal", "neon_pillar", "relay"],
      sky: "#1a1030",
      dust: "#a78bfa",
      accent: "#5cf2ff",
      houseStyle: "neon relay station",
    },
  },

  /** Legacy biome mood keys used by visualStyle (japan/neon/factory/void) */
  biomeMood: {
    japan: { dust: "#c8e6a0", sky: "#87b8d8", accent: "#6faf5a" },
    neon: { dust: "#d0e4f8", sky: "#b8cce0", accent: "#9eb8d4" },
    factory: { dust: "#e8c090", sky: "#d4a86a", accent: "#c09050" },
    void: { dust: "#a8b0b8", sky: "#6a7080", accent: "#747a84" },
  },

  /** Character palette — skin, armor, accent per faction */
  factions: {
    hero: { skin: "#f0c8a0", armor: "#3d5afe", accent: "#5cf2ff", trim: "#ffd166" },
    hero_f: { skin: "#f0c8a0", armor: "#7c3aed", accent: "#ff7eb6", trim: "#ffd166" },
    claw: { skin: "#c45c48", armor: "#5a3028", accent: "#ff6b4a", trim: "#e8c090" },
    archer: { skin: "#e0b898", armor: "#4a6741", accent: "#8fd46a", trim: "#d4e89a" },
    sniper: { skin: "#d8c8a8", armor: "#3d4a38", accent: "#fde047", trim: "#f5f5dc" },
    shade: { skin: "#8b7ab8", armor: "#2a1f48", accent: "#a78bfa", trim: "#c4b5fd" },
    turret: { skin: "#94a3b8", armor: "#475569", accent: "#38bdf8", trim: "#cbd5e1" },
    drone: { skin: "#7dd3fc", armor: "#0c4a6e", accent: "#22d3ee", trim: "#e0f2fe" },
    knight: { skin: "#c4b5a0", armor: "#64748b", accent: "#94a3b8", trim: "#e2e8f0" },
    brute: { skin: "#d97757", armor: "#7c2d12", accent: "#fb923c", trim: "#fdba74" },
    mage: { skin: "#e9d5ff", armor: "#581c87", accent: "#e879f9", trim: "#f0abfc" },
    bomber: { skin: "#fdba74", armor: "#9a3412", accent: "#f97316", trim: "#ffedd5" },
    shaman: { skin: "#c4b5fd", armor: "#4c1d95", accent: "#a855f7", trim: "#ddd6fe" },
    frost: { skin: "#bae6fd", armor: "#0e7490", accent: "#7dd3fc", trim: "#e0f2fe" },
    pyro: { skin: "#fecaca", armor: "#7f1d1d", accent: "#f87171", trim: "#fee2e2" },
    overlord: { skin: "#f9a8d4", armor: "#4a044e", accent: "#ff2d95", trim: "#ffd166" },
    shield: { skin: "#94a3b8", armor: "#475569", accent: "#cbd5e1", trim: "#e2e8f0" },
    mortar: { skin: "#fdba74", armor: "#9a3412", accent: "#fb923c", trim: "#ffedd5" },
    leech: { skin: "#f9a8d4", armor: "#9d174d", accent: "#f472b6", trim: "#fbcfe8" },
    splitter: { skin: "#bef264", armor: "#3f6212", accent: "#a3e635", trim: "#ecfccb" },
  },

  /** Weapon MODE visual language */
  weaponModes: {
    BEAM: { color: "#5cf2ff", shape: "thin long bolt", icon: "beam" },
    STREAM: { color: "#67e8f9", shape: "rapid dots", icon: "stream" },
    SPRAY: { color: "#fde047", shape: "cone pellets", icon: "spray" },
    LOCK: { color: "#a78bfa", shape: "homing spark", icon: "lock" },
    BLAST: { color: "#fb923c", shape: "fat orb", icon: "blast" },
    PIERCE: { color: "#f472b6", shape: "needle", icon: "pierce" },
  },

  /** ART-1 deliverable checklist */
  art1Deliverables: [
    "home_duo_male_female_same_proportion",
    "store_key_art_1080x1920",
    "meadow_tile_seamless",
    "meadow_cottage_prop",
    "weapon_icons_x8",
    "hero_m_idle_run_shoot",
    "hero_f_idle_run_shoot",
  ],

  /** References (study, do not copy) */
  references: [
    "Genre: hybridcasual room clarity (original art)",
    "Genre: weapon fantasy icons (original)",
    "AFK Journey — UI density (not combat style)",
    "NOT Fate War full 3D RTS",
  ],
} as const;

export type FactionKey = keyof typeof ART_BIBLE.factions;
export type BiomeId = keyof typeof ART_BIBLE.biomes;

/** World-px draw height for enemy kind */
export function enemyDrawH(kind: string): number {
  const map = ART_BIBLE.enemyH as Record<string, number>;
  return map[kind] ?? map.runner ?? 48;
}

export function factionForEnemy(kind: string): FactionKey {
  switch (kind) {
    case "runner":
    case "swarmling":
      return "claw";
    case "shooter":
      return "archer";
    case "sniper":
      return "sniper";
    case "assassin":
      return "shade";
    case "turret":
      return "turret";
    case "drone":
      return "drone";
    case "tank":
      return "knight";
    case "brute":
      return "brute";
    case "grenadier":
      return "bomber";
    case "shaman":
      return "shaman";
    case "frost":
      return "frost";
    case "pyro":
      return "pyro";
    case "boss":
    case "elite":
      return "overlord";
    default:
      return "claw";
  }
}

export function biomeTokens(id?: string) {
  const k = (id || "meadow") as BiomeId;
  return ART_BIBLE.biomes[k] || ART_BIBLE.biomes.meadow;
}

/** CSS variables string for design tokens */
export function artBibleCssVars(): string {
  const u = ART_BIBLE.uiTokens;
  const p = ART_BIBLE.palette;
  return [
    `--art-bg:${u.bg}`,
    `--art-surface:${u.surface}`,
    `--art-accent:${u.accent}`,
    `--art-primary:${u.primary}`,
    `--art-gold:${u.gold}`,
    `--art-outline:${p.outline}`,
    `--art-rim:${p.rimCyan}`,
    `--art-grass:${p.grassA}`,
  ].join(";");
}
