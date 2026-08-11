export type GamePhase =
  | "title"
  | "pick_start"
  | "playing"
  | "levelup"
  | "clear"
  | "clear_offer"
  | "stage_transition"
  | "treasure"
  | "boss_intro"
  | "revive"
  | "death_cam"
  | "gameover"
  | "summary"
  | "chapter_hub";

/** Supply drop prizes (treasure rooms) — not ability cards */
export type SupplyKind = "coins" | "medkit" | "shield" | "atk_chip" | "magnet_boost" | "weapon_trial";

export interface SupplyOffer {
  id: string;
  kind: SupplyKind;
  title: string;
  desc: string;
  value: number;
  color: string;
  icon: string;
}

export type AbilityId =
  | "multishot"
  | "diagonal"
  | "side"
  | "rear"
  | "ricochet"
  | "pierce"
  | "damage"
  | "attack_speed"
  | "max_hp"
  | "heal"
  | "freeze"
  | "poison"
  | "bolt"
  | "blaze"
  | "shield"
  | "magnet"
  | "crit"
  | "move_speed"
  | "orbit"
  | "death_bomb"
  | "laser"
  | "split"
  | "vampire"
  | "thorns"
  | "giant"
  | "lucky";

/** Progress pick can be base ability or evolution */
export type ProgressPickId = AbilityId | import("./progress").EvoId;

export type EnemyKind =
  | "runner"
  | "shooter"
  | "drone"
  | "turret"
  | "tank"
  | "elite"
  | "boss"
  | "grenadier"
  | "sniper"
  | "shaman"
  | "assassin"
  | "frost"
  | "pyro"
  | "brute"
  | "swarmling";

export type SkinId =
  | "male_default"
  | "female_default"
  | "male_scout"
  | "female_scout"
  | "male_sakura"
  | "female_sakura"
  | "male_gold"
  | "female_gold"
  | "male_void"
  | "female_void"
  | "male_apex"
  | "female_apex"
  | "male_idol"
  | "female_idol"
  | "male_runway"
  | "female_runway"
  | "male_tactical"
  | "male_street"
  | "male_cyber";

export type SkinGender = "male" | "female";
export type SkinCurrency = "free" | "coins" | "gems" | "iap";

export type WeaponId =
  | "pulse_rail"
  | "twin_blaster"
  | "cryo_lance"
  | "rail_cannon"
  | "nova_scatter"
  | "vulcan_smg"
  | "shard_shotgun"
  | "plasma_orb"
  | "thunder_rod"
  | "vortex_blade"
  | "acid_sprayer"
  | "flame_jet"
  | "prism_beam"
  | "hex_drone"
  | "solar_bow";

export interface Vec2 {
  x: number;
  y: number;
}

export interface AbilityDef {
  id: AbilityId;
  name: string;
  nameZh: string;
  desc: string;
  descZh: string;
  rarity: "common" | "rare" | "epic" | "legend";
  color: string;
  maxStacks: number;
  icon: string;
  tag: "offense" | "defense" | "utility" | "element";
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  damage: number;
  attackRate: number;
  bulletSpeed: number;
  moveSpeed: number;
  radius: number;
  multishot: number;
  diagonal: number;
  side: number;
  rear: number;
  ricochet: number;
  pierce: number;
  freeze: number;
  poison: number;
  bolt: number;
  blaze: number;
  shield: number;
  magnet: number;
  crit: number;
  orbit: number;
  deathBomb: number;
  laser: number;
  split: number;
  vampire: number;
  thorns: number;
  giant: number;
  lucky: number;
  xp: number;
  level: number;
  coins: number;
  invuln: number;
  dashCd: number;
  dashLeft: number;
  medkits: number;
  medkitCd: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  radius: number;
  shootCd: number;
  flash: number;
  freezeT: number;
  poisonT: number;
  poisonDps: number;
  blazeT: number;
  blazeDps: number;
  alive: boolean;
  isBoss: boolean;
  isElite: boolean;
  /** Audit P1 elite modifier id */
  eliteModId?: string;
  eliteModLabel?: string;
  eliteModColor?: string;
  eliteIcon?: string;
  eliteIconShort?: string;
  eliteRegen?: number;
  eliteSplit?: number;
  /** 0–1 incoming damage resist from elite mod (ARMOR/SHIELD) */
  eliteArmor?: number;
  /** P2 telegraph style id */
  eliteTelegraph?: string;
  archetypeId?: string;
  archetypeLabel?: string;
  archetypeColor?: string;
  frontalShield?: boolean;
  lobShots?: boolean;
  leechOnHit?: boolean;
  /** Boss identity id (overlord / frost_titan / …) */
  bossId?: string;
  bossTint?: string;
  bossName?: string;
  /** Active boss AI phase id for VFX */
  phaseId?: string;
  phase?: number;
  patternT?: number;
  pattern?: number;
  dashCd?: number;
  windup?: number;
  weaponTag?: string;
  /** Presentation / animation state (runtime) */
  animT?: number;
  walkCycle?: number;
  /** Facing angle toward player (rad) */
  face?: number;
  /** 0..1 shoot telegraph */
  atkTele?: number;
  /** 0..1 dash smear */
  dashAnim?: number;
  /** Squash-stretch punch */
  squash?: number;
  /** Instant speed for walk intensity */
  moveSpd?: number;
  /** Last frame pos for velocity */
  prevX?: number;
  prevY?: number;
  /** Attack flash ring after shot */
  muzzle?: number;
  /** AI action tag for VFX */
  action?: "idle" | "walk" | "windup" | "shoot" | "dash" | "strafe" | "charge";
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  life: number;
  fromPlayer: boolean;
  pierceLeft: number;
  ricochetLeft: number;
  freeze: number;
  poison: number;
  bolt: number;
  blaze: number;
  hitIds: Set<number>;
  alive: boolean;
  trail?: boolean;
  laser?: boolean;
  split?: number;
  /** Visual + physics family */
  style?: BulletStyle;
  ownerKind?: EnemyKind | "player";
  /** Physics runtime */
  drag?: number;
  gravity?: number;
  homing?: number;
  homingRange?: number;
  bounceRestitution?: number;
  knockback?: number;
  /** Soft cap for adaptive collision substeps */
  substepCap?: number;
  /** @deprecated use substepCap — kept for any lingering reads */
  substeps?: number;
  /** Spin for render (rad) */
  spin?: number;
  spinVel?: number;
}

export type BulletStyle =
  | "pulse"
  | "twin"
  | "cryo"
  | "rail"
  | "nova"
  | "laser"
  | "vulcan"
  | "pellet"
  | "plasma"
  | "thunder"
  | "boomerang"
  | "acid"
  | "flame"
  | "grenade"
  | "arrow"
  | "orb"
  | "heavy"
  | "bolt"
  | "prism"
  | "hex"
  | "solar"
  | "swarm"
  | "claw"
  | "boss";

export interface Pickup {
  id: number;
  x: number;
  y: number;
  kind: "coin" | "heart" | "xp" | "chest" | "crystal" | "shield";

  value: number;
  life: number;
  alive: boolean;
  bob: number;
}

export interface Floater {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
  scale: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: "square" | "spark" | "ring";
}

export interface Wall {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Room {
  walls: Wall[];
  spawns: Vec2[];
  portal: Vec2 | null;
  w: number;
  h: number;
  theme: "japan" | "neon" | "factory" | "void" | "harbor" | "crypt";
  isTreasure: boolean;
  scenarioId?: string;
  scenarioTitle?: string;
  scenarioColor?: string;
  layoutId?: string;
  /** Sniper / kite cover anchors */
  coverPoints?: Vec2[];
  /** @deprecated use covers — kept for AI sync */
  coverWalls?: Wall[];
  /** Destructible cover props (sprint 5) */
  covers?: import("./cover").CoverProp[];
}

export interface OrbitBlade {
  angle: number;
  radius: number;
  damage: number;
}

export interface MetaUpgrades {
  atk: number;
  hp: number;
  crit: number;
  luck: number;
  speed: number;
}

export interface MetaSave {
  version: number;
  bankCoins: number;
  bestStage: number;
  maxCombo: number;
  totalKills: number;
  totalRuns: number;
  upgrades: MetaUpgrades;
  skin: SkinId;
  unlockedSkins: SkinId[];
  echoTrail?: string;
  unlockedTrails?: string[];
  weapon: WeaponId;
  unlockedWeapons: WeaponId[];
  dailyClaimDay: string;
  dailyStreak: number;
  /** D7 hook: claimed day-3 chest this streak */
  streakClaimed3?: boolean;
  /** D7 hook: claimed day-7 chest this streak */
  streakClaimed7?: boolean;
  bpXp: number;
  tutorialDone: boolean;
  /** Premium currency (IAP) */
  gems: number;
  removeAds: boolean;
  bpPremium: boolean;
  /** Daily challenge progress keys claimed */
  dailyChallengeClaims: string[];
  bpClaimedFree: number[];
  bpClaimedPremium: number[];
  /** Consumable medkits from BP / liveops (hangar inventory) */
  bankMedkits: number;
  /** Store-hit: soft rate prompt after stage 5 once */
  ratePromptShown?: boolean;
  /** SH-1 first boss celebration claimed */
  firstBossBonusClaimed?: boolean;
  /** Best bosses cleared in a single Boss Rush (0–3) */
  bossRushBest?: number;
  bossRushClears?: number;
  /** Weapon id → mastery XP */
  weaponMastery?: Partial<Record<WeaponId, number>>;
  /** Unlocked permanent relics */
  relics?: string[];
  /** Login calendar progress */
  calendarDay?: number;
  calendarClaimDay?: string;
  /** Active loadout 0..2 */
  loadoutSlot?: number;
  loadouts?: { name: string; prefer: string[] }[];
  /** Starter pack purchased / dismissed */
  starterPackSeen?: boolean;
  starterPackBought?: boolean;
  /** A+C: allow one re-offer after dismiss */
  starterPackReofferPending?: boolean;
  firstClearBonusClaimed?: boolean;
  boss1MilestoneClaimed?: boolean;
  pilotScars?: string[];
  rememberedLayouts?: string[];
  echoDashCount?: number;
  selectedFront?: string;
  kineticCosmetics?: string[];
  kineticActive?: string;
  /** Last calendar day user opened/claimed (yyyy-m-d) */
  lastActiveDay?: string;
  /** Comeback chest claimed day */
  comebackClaimDay?: string;
  /** Miss-one-day streak shields remaining */
  streakShieldCharges?: number;
  /** Soft buff charges after near-boss death */
  winMoreCharges?: number;
  /** Chapter star claims / rewards claimed */
  chapterStarClaimed?: number[];
  /** Daily dungeon last seed claimed */
  dailyDungeonDay?: string;
  /** Best stage in daily dungeon today */
  dailyDungeonBest?: number;
  /** P0: Assist mode — softer taken damage */
  assistMode?: boolean;
  /** P1: HUD scale 0.9 | 1 | 1.15 */
  hudScale?: number;
  /** P1: declutter combat chrome */
  hudCompact?: boolean;
  /** P0: prestige rank points (lifetime) */
  prestigePts?: number;
  /** P0: prestige title id */
  prestigeTitle?: string;
  /** P1: claimed weekly event skin season key */
  weeklySkinClaimKey?: string;
  /** Female pack: softer HUD/copy */
  styleMode?: boolean;
  /** Gender pick done (also localStorage) */
  genderPicked?: boolean;
  /** Male pack cosmetics */
  trailAura?: string;
  victoryPose?: string;
  unlockedPoses?: string[];
  helmStyle?: string;
  hairStyle?: string;
  shareVariant?: string;
  /** Preferred session minutes 5|10|15 */
  sessionLength?: number;
  /** UI Custom pack */
  uiTheme?: string;
  uiDensity?: string;
  uiHand?: string;
  uiAccent?: string;
  uiReduceMotion?: boolean;
  uiLargeText?: boolean;
  uiContrast?: string;
}





export interface HudSnapshot {
  phase: GamePhase;
  stage: number;
  chapter: number;
  chapterName: string;
  chapterNameZh: string;
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  coins: number;
  bankCoins: number;
  gems: number;
  bestStage: number;
  killCount: number;
  combo: number;
  maxCombo: number;
  shield: number;
  enemiesLeft: number;
  isBoss: boolean;
  isTreasure: boolean;
  abilities: { id: AbilityId; stacks: number }[];
  choices: ProgressPickId[];
  choiceIsEvo: boolean[];
  /** Treasure supply drops (non-ability prizes) */
  supplies: SupplyOffer[];
  message: string;
  canRevive: boolean;
  freeReviveAvailable: boolean;
  adReviveAvailable: boolean;
  reviveTimer: number;
  shake: number;
  runCoins: number;
  runGrade: string;
  dashReady: boolean;
  damageFlash: number;
  bpXp: number;
  dailyStreak: number;
  upgrades: MetaUpgrades;
  skin: SkinId;
  unlockedSkins: SkinId[];
  echoTrail?: string;
  unlockedTrails?: string[];
  weapon: WeaponId;
  unlockedWeapons: WeaponId[];
  medkits: number;
  medkitReady: boolean;
  tutorialDone: boolean;
  totalKills: number;
  totalRuns: number;
  /** FTUE */
  ftueStep: import("./progress").FtueStep;
  ftueActive: boolean;
  /** Clear room offer */
  offerCoins: number;
  offerOpen: boolean;
  chestOpening: boolean;
  chestOpenAnim: number;
  scenarioId: string;
  scenarioTitle: string;
  scenarioBlurb: string;
  scenarioColor: string;
  difficultyMul: number;
  /** End-run build identity */
  archetypeId: string;
  archetypeName: string;
  archetypeNameZh: string;
  archetypeColor: string;
  evoCount: number;
  rerollsLeft: number;
  /** Draft pity UI */
  pityStreak: number;
  pityForced: boolean;
  banUsed: boolean;
  banId: string | null;
  /** Featured weekly scenario chip */
  weeklyLabel: string;
  weeklyDesc: string;
  /** Chapter recap after boss clear (before continue) */
  chapterRecap: boolean;
  recapBonus: number;
  recapBossName: string;
  /** Soft mon honesty */
  hangarCombatCap: number;
  /** Can retire after boss */
  canRetire: boolean;
  runMode: "standard" | "quick" | "chapter" | "boss_rush" | "daily" | "practice";
  hubNodes: {
    id: string;
    index: number;
    kind: string;
    stage: number;
    label: string;
    blurb: string;
    color: string;
    cleared: boolean;
    locked: boolean;
    current: boolean;
  }[];
  hubCursor: number;
  hubChapter: number;
  /** Roadmap combat */
  ultMeter: number;
  ultReady: boolean;
  perfectDodgeFlash: number;
  masteryLevel: number;
  masteryXp: number;
  bossLegendTitle: string;
  bossLegendTip: string;
  bossLegendColor: string;
  relicCount: number;
  trailerMode: boolean;
  crisisLabel: string;
  crisisColor: string;
  crisisBlurb: string;
  hazardCount: number;
  bossRushIndex: number;
  bossRushTotal: number;
  bossRushBest: number;
  deathKiller: string;
  deathTip: string;
  lastStandUsed: boolean;
  gemReviveCost: number;
  gemReviveAvailable: boolean;
  deathCamActive: boolean;
  /** USP: scenario title card timer (seconds left) */
  scenarioIntroT: number;
  /** P0 campaign chapter title card */
  chapterCardT?: number;
  chapterCardName?: string;
  chapterCardBiome?: string;
  chapterCardBlurb?: string;
  chapterCardAccent?: string;
  /** P0 boss name card */
  bossCardT?: number;
  bossCardName?: string;
  bossCardTitle?: string;
  bossCardLine?: string;
  bossCardAccent?: string;
  bossCardPhases?: string[];
  storyChip?: string;
  emoState?: string;
  emoBanner?: string;
  emoColor?: string;
  algoNovelty?: number;
  algoReason?: string;
  fpHash?: string;
  algoGhosts?: { x: number; y: number; stage: number; label: string; age: number }[];
  kineticEnergy?: number;
  kineticTokens?: number;
  kineticCharge?: number;
  kineticToast?: string;
  plainChip?: { line: string; color: string };
  warCardTitle?: string;
  warCardSubtitle?: string;
  warCardLine?: string;
  warCardScars?: string;
  weaponModeVerb?: string;
  weaponModeTag?: string;
  echoDashActive?: boolean;
  secondWindOpen?: boolean;
  echoReplayReady?: boolean;
  echoReplayBest?: {
    stage: number;
    weapon: string;
    killsDuringEcho: number;
    combo: number;
    mastery: number;
    ts: number;
  } | null;
  nemesisAlive?: boolean;
  bossTeachIcons?: { id: string; icon: string; label: string; color: string }[];
  bossTeachTip?: string;
  echoMidRunToastT?: number;
  echoMidRunToastMsg?: string;
  ostLabel?: string;
  ostColor?: string;
  chapterKeyArtName?: string;
  chapterKeyArtBiome?: string;
  chapterKeyArtAccent?: string;
  liveopsTodayTitle?: string;
  threatLabel?: string;
  threatForm?: number;
  threatHpMul?: number;
  memoryTitle?: string;
  memoryBlurb?: string;
  memoryAccent?: string;
  memoryFocus?: string;
  styleLabel?: string;
  styleBlurb?: string;
  styleAccent?: string;
  dramaScore?: number;
  dramaLabel?: string;
  silenceActive?: boolean;
  silenceT?: number;
  weaponTip?: string;
  almostToast?: string;
  echoChordLabel?: string;
  echoChordBloom?: number;
  quietRoom?: boolean;
  styleCoach?: string;
  threatWhisper?: string;
  moodRingLine?: string;
  reliquaryFlash?: boolean;
  juiceBanner?: string;
  juiceWhisper?: string;
  juiceToast?: string;
  farewellLine?: string;
  memoryDialLabel?: string;
  memoryDialSub?: string;
  memoryDialColor?: string;
  memoryDialArc?: number;
  chapterEliteHint?: string;
  bossSpectacleTitle?: string;
  bossSpectacleTele?: string;
  weaponMasteryLine?: string;
  echoUspChip?: string;
  chapterMechName?: string;
  chapterMechRule?: string;
  lowHpWarn?: boolean;
  cycle20?: boolean;
  weaponFxTrail?: string;
  weaponFxLabel?: string;
  weaponEvoLine?: string;
  mutatorIcon?: string;
  flowLabel?: string;
  flowStacks?: number;
  cascadeCount?: number;
  quantumArena?: boolean;
  artRoomBanner?: string;
  roomBanner?: string;
  roomEdge?: string;
  weaponJuiceLabel?: string;
  perfectDashLeft?: number;
  horizonEaseLabel?: string;
  creativeFtueLine?: string;
  justPerfectFlag?: boolean;
  masteryTitle?: string;
  specterAllyT?: number;
  perfectsThisRun?: number;
  pulseRaceMul?: number;
  shareHook?: { show: boolean; title: string; body: string; cta: string; reason: string } | null;
  echoCoachLine?: string;
  deathCoachLine?: string;
  deathRetryCta?: string;
  deathSuppressOffer?: boolean;
  perfectDashFlash?: number;
  cinemaGrade?: string;
  memoryDebtActive?: boolean;
  memoryDebtName?: string;
  stageTeach?: string;
  c30Line?: string;
  lowHpKit?: boolean;
  deathCoach?: { title: string; body: string; cta: string } | null;
  honestNotReady?: boolean;
  echoMastery?: number;
  echoLife?: number;
  pilotScarsHud?: string[];
  rememberedNote?: string;
  bossCardPersonal?: string;
  bossPhaseBannerT?: number;
  bossPhaseBannerTitle?: string;
  bossPhaseBannerAccent?: string;
  kineticHint?: string;
  fantasyLine?: string;
  surfaceTagline?: string;
  ruleLaw?: string;
  frontName?: string;
  first60Coach?: string;
  fogVisionMul?: number;
  orbitBanned?: boolean;
  lawBlurb?: string;
  /** P1: elite threat banner timer */
  eliteBannerT: number;
  evoBannerT: number;
  evoBannerName: string;
  evoBannerColor: string;
  almostRetryAvailable: boolean;
  treasureHintT: number;
  bossHpRatio: number;
  bossEnraged: boolean;
  bossPhaseName: string;
  multiKillBannerT: number;
  multiKillCount: number;
  bossTelegraphT: number;
  bossTelegraphX: number;
  bossTelegraphY: number;
  bossTelegraphR: number;
  /** USP: weapon display name + traits */
  weaponName: string;
  weaponTraits: string[];
  weaponColor: string;
  weaponSwapAnim: number;
  modeTeachT?: number;
  modeTeachTitle?: string;
  modeTeachBlurb?: string;
  /** USP: death share grade */
  deathGrade: string;
  deathShareLine: string;
}
