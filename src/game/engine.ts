/**
 * ============================================================================
 * REVOXEL NEON — GAME ENGINE (core product loop)
 * ============================================================================
 * FSM: title → pick_start → playing ⇄ levelup → clear → portal → next stage
 *       treasure every 3 · boss every 5 · revive ×1 free → summary → hub
 *
 * COMBAT: auto-aim nearest enemy + fire while moving (never stop-to-shoot).
 * META: hangar upgrades applied at createBasePlayer(meta.upgrades).
 * FEEL: juice trauma² / hitstop / slow-mo; analytics on KPI events.
 * BALANCE: see config.ts (STAGE_RULES, PLAYER_BASE, MONETIZATION).
 *
 * Unity port: GameFlowController + CombatSystem + SpawnSystem (no god-object).
 * ============================================================================
 */
import {
  ABILITIES,
  LEVEL_POOL,
  START_POOL,
  applyAbility,
  chapterForStage,
  createBasePlayer,
  xpForLevel,
} from "./abilities";
import { sfx, playBossStinger, setMusicMode, setMusicIntensity } from "./audio";
import {
  addHitStop,
  addPunch,
  addSlowMo,
  addTrauma,
  addZoomPunch,
  createJuice,
  spawnAfterimage,
  spawnDecal,
  updateJuice,
  addSlowMoPreset,
  type JuiceState,
} from "./juice";
import { applyWeaponToPlayer, equipWeapon, gradeForRun, loadMeta, saveMeta } from "./meta";
import {
  saveRunCheckpoint,
  loadRunCheckpoint,
  clearRunCheckpoint,
  enemyToSnap,
  checkpointLabel,
  type RunCheckpoint,
} from "./runSave";
import { tipForDeath, killerLabel } from "./systems/deathTips";
import { midRunPressureMul } from "./systems/p0p1p2Pack";
import { getBossLegend } from "./systems/bossLegends";
import {
  masteryLevelFromXp,
  masteryXpForKill,
  masteryXpForStageClear,
  weaponMasteryLabel,
} from "./systems/weaponMastery";
import { COMBO_ULT, addUltFromKill, clampMeter } from "./systems/comboUlt";
import {
  earlyStageEnemyMul,
  earlyStagePlayerDmgMul,
  staleRunCoinMul,
  nearBossStage,
  winMoreNextRun,
  consumeWinMore,
  dailyDungeonSeed,
} from "./systems/retentionPack";
import { preloadSprites } from "./sprites";
import {
  ENEMY_SHOT_PHYS,
  WALL_BROADPHASE_PAD,
  adaptiveSubsteps,
  angleDelta,
  physForStyle,
  physForWeapon,
} from "./projectiles";
import {
  ENEMY_LOADOUT,
  WEAPON_DEFS,
  enemyShotAngles,
  weaponShotAngles,
} from "./weapons";
import { ENEMY_DEFS, pickWaveKinds } from "./enemies";
import { spawnBossEncounter } from "./systems/bossSpawn";
import { BOSS_GLOBAL, bossForStage, getBossDef, bossSummonKind } from "./bosses";
import { pickChoicesWithPity, loadPity, type PityState } from "./systems/draftPity";
import { steerEnemy, aimLeadAngle, AI_PARAMS } from "./systems/enemyAi";
import { canSpawnPlayerBullet, canSpawnEnemyBullet, shouldCullPlayerBullets } from "./systems/combatBudget";
import { buildChapterRecap, shouldOfferRetire, weeklyCoinMul } from "./systems/stageDirector";
import {
  pickEliteMod,
  applyEliteModHp,
  eliteRegenPerSec,
  eliteRoomKinds,
  ELITE_COMBAT,
  clampEliteHit,
} from "./systems/eliteMods";
import {
  SL_P0,
  SL_P1,
  bossEnterHealAmount,
  evoReadyList,
  almostEligible,
  haptic,
} from "./systems/softLaunchPack";
import { assistTakenMul, applyPrestigeToMeta, ELITE_VFX } from "./systems/storeHitP012";
import { comfortClearHealMul, softCopy, styleModeOn } from "./systems/femaleAudiencePack";
import {
  storyChipForStage,
  chapterCardForStage,
  isChapterStart,
  layoutForStage,
  bossCardForStage,
} from "./systems/campaignProgression";
import {
  createEmoRuntime,
  emoOnStageClear,
  emoOnDeath,
  emoOnRevive,
  emoTick,
  emptyFingerprint,
  sampleFingerprint,
  compileRoomBias,
  enforceNoveltyFloor,
  recordDeathGhost,
  ghostsForStage,
  markovStoryChip,
  plantEcho,
  fairGreedOnPlay,
  fairGreedOnTilt,
  loadFairGreed,
  saveFairGreed,
  type EmoRuntime,
  type BuildFingerprint,
  type DeathGhost,
} from "./systems/topAlgoPack";
import { emitEnergy, loadEnergyState, type EnergyState } from "./systems/energyTokens";
import { plainCombatChip } from "./systems/algoUxP0";
import { firstClearBonus, boss1Milestone } from "./systems/compMonPack";
import {
  spawnEchoGhost,
  ECHO_DASH,
  modeForWeapon,
  warDeathCard,
  adaptiveRoomLine,
  scarFromDeath,
  addPilotScar,
  scarNames,
  rememberLayout,
  rememberedLayoutNote,
  type EchoGhost,
} from "./systems/notArcheroP0";
import {
  bossPersonalCounter,
  bossCardFromCounter,
  kineticCombatHint,
  kineticMilestoneToast,
} from "./systems/notArcheroP1";
import {
  shouldOfferSecondWind,
  SECOND_WIND,
  scoreEchoMoment,
  type EchoReplayMoment,
  saveNemesis,
  loadNemesis,
  nemesisFromDeath,
  shouldSpawnNemesis,
  nemesisStats,
  onNemesisKilled,
  type NemesisSave,
} from "./systems/top5GrowthPack";
import {
  bossSignatureTeach,
  shouldEchoMidRunToast,
  echoMidRunMessage,
  ECHO_MIDRUN,
} from "./systems/growthPack1234";
import {
  ostForStage,
  applyOstStemToMusic,
  modeVfxForWeapon,
  chapterKeyArtForStage,
  liveopsToday,
} from "./systems/growthRestPack";
import {
  computeThreatBudget,
  recordStageClearThreat,
  recordStageDeathThreat,
  memoryDirectorPlan,
  directorPickKind,
  type ThreatBudget,
  type StagePlan,
} from "./systems/reactorsR2R3R1";
import {
  styleFromThreatSamples,
  loadStyleProfile,
  applyStyleToPlan,
  createDrama,
  pushDrama,
  dramaRoomBias,
  plantDeathNode,
  weaponGraphBiasKinds,
  weaponAffinity,
  exhibitAlmost,
  createSilence,
  triggerSilence,
  tickSilence,
  silenceMusicIntensity,
  type DramaState,
  type SilenceBeat,
  type StyleProfile,
} from "./systems/omegaPack";
import {
  createEchoChord,
  pushEchoNote,
  tickEchoChord,
  echoChordLabel,
  shouldQuietRoom,
  QUIET_ROOM,
  bankRelic,
  styleCoachLine,
  shouldShowStyleCoach,
  markStyleCoach,
  threatWhisper,
  weaponMoodRing,
  moodRingHudLine,
  type EchoChordState,
} from "./systems/deep10Pack";
import {
  createHudJuice,
  requestHudJuice,
  tickHudJuice,
  createSilenceExit,
  observeSilence,
  playSilenceExitSting,
  farewellCopy,
  type HudJuiceState,
  type SilenceExit,
} from "./systems/megaNightPack";
import { buildMemoryDial, type MemoryDial } from "./systems/packAB";
import { chapterBeatForStage, chapterEliteHint, bossSpectacleFor } from "./systems/auditPackP012";
import { noteWeek1Run, bossSpectaclePlus, weaponMasteryLine } from "./systems/wishesPackV358";
import { chapterMechForStage, bossTeachForced, markBossTeachSeen } from "./systems/auditPlanV361";
import { C20 } from "./systems/cycle20Pack";
import {
  firstMinuteJuiceMessage,
  echoShowcaseHint,
  earlyBossTease,
  weaponIdentityFx,
} from "./systems/interestPackV364";
import {
  mutatorForStage,
  eliteIconFor,
  bestWeaponEvo,
  submitDailyRace,
  markSeasonBossWin,
  saveGhostPath,
  loadGhostPath,
  needsEchoOnboard,
  echoOnboardTrainingHint,
  weaponEvoProgress,
} from "./systems/futureSuccessV365";
import { loadThreatSamples } from "./systems/reactorsR2R3R1";
import {
  BOSS_SIGNATURE,
  frontForMeta,
  weeklyRuleRewrite,
  motifForBiome,
  AUDIO_LEITMOTIF,
  SURFACE_PASS,
} from "./systems/surfacePassP012";
import {
  createFeelRuntime,
  pickFrontLayout,
  frontEnemyMul,
  frontBanner,
  first60Coach,
  weaponSwapJuice,
  type FeelRuntime,
} from "./systems/evolveFeelPack";
import {
  buildEchoVolley,
  echoMasteryParams,
  echoVfxProfile,
  echoDpsTable,
} from "./systems/echoDeepPack";
import { HITSTOP, modeTeachBanner, echoDamageColor } from "./systems/sprintAPack";
import {
  QUANTUM,
  FEEL,
  killTraumaFor,
  hitstopScaled,
  echoFantasyMessage,
  createFlow,
  onFlowKill,
  tickFlow,
  flowSpeedMul,
  BOSS_SPEC,
  createCascade,
  onCascadeKill,
  tickCascade,
  ECHO_LEAP,
  trackLeap,
  type FlowState,
  type CascadeState,
} from "./systems/quantumLeapV366";
import {
  earlyStageHpMul,
  earlyStageIncomingMul,
  earlyStageSpawnMul,
  stageTeachLine,
  stageClearHealBoost,
  preferSkipDeathCam,
  stage1ArtRoom,
  trackLeak,
} from "./systems/retentionLeakV367";
import { C30_FX, c30SessionTrack, trackCycle } from "./systems/cycle30RevenuePath";
import { S20_FX, firstDeathCoachCopy, trackSprint } from "./systems/sprint20HonestPath";
import {
  artRoomForStage,
  weaponJuiceFor,
  weaponProjectileTint,
  roomAtmosphere,
} from "./systems/competitorGapP012V371";
import {
  createPerfectDash,
  tryConsumePerfectDash,
  perfectDashGhostOffsets,
  PERFECT_DASH,
  createCinemaReel,
  cinemaPush,
  cinemaFinalize,
  bankMemoryDebt,
  consumeMemoryDebt,
  type PerfectDashState,
  type EchoCinemaReel,
  type MemoryDebt,
  trackDemand,
} from "./systems/demandDetonationV372";
import {
  earlyStagePressureMul,
  shouldForceEchoCoach,
  ECHO_COACH,
  deathRetryPolicy,
  trackHorizon,
} from "./systems/horizonMetricsV375";
import {
  creativeBeatLine,
  shouldForceCreativeDash,
  shouldForcePerfectTeach,
  CREATIVE_FTUE,
  shareHookAfterWow,
  trackTierS,
} from "./systems/breakthroughTierSV377";
import {
  registerPerfect,
  loadMastery,
  packageRelayFromRun,
  saveSpecterRelay,
  consumeSpecterRelay,
  RELAY_ALLY,
  pulseRaceMul,
  trackMega,
} from "./systems/megaGrowthV379";
import { BOSS_TELE, bossPhaseBanner } from "./systems/sprintBPack";
import {
  pickArchetype,
  ARCHETYPES,
  sprintCPlayerDmgMul,
  sprintCEnemyHpMul,
  echoTintColor,
  hasKineticAura,
  ELITE_TELE,
} from "./systems/sprintCPack";
import { plantReturnHookAfterClear, isCrisisOptIn, featuredFrontId } from "./systems/sprintDPack";
import { getCrisisRules } from "./systems/weeklyCrisis";
import { COMP_LOOP } from "./systems/compLoop5";
import { FRICTION_FIX } from "./systems/frictionFix";
import { rogueEventForStage, getRogueEvent } from "./systems/rogueRooms";
import {
  buildChapterHub,
  buildQuickRunHub,
  advanceHub,
  hubComplete,
  currentHubNode,
  hubNodeStageFlags,
  type HubState,
  type RunMode,
} from "./systems/chapterHub";
import { bossPhaseAt, type BossPhaseId } from "./systems/bossPhases";
import { setBan } from "./systems/draftPity";
import { getWeeklyModifier } from "../lib/monetization/liveops";
import { kpiOnRunStart, kpiOnBossIntro, kpiOnBossKill, kpiOnStageClear, kpiOnDeath, kpiOnAdReward, kpiOnRevive, kpiOnLevelUp } from "../lib/analytics/kpiDash";
import { reportChallengeMetric, liveopsCoinMul, getTodaysSeasonEvent } from "../lib/monetization/liveops";
import {
  type ScenarioDef,
  type ScenarioId,
  type DifficultyState,
  createDifficulty,
  updateDifficultyOnClear,
  updateDifficultyOnDeath,
  pickScenario,
  layoutWalls,
  scenarioSpawnKinds,
  scenarioMessage,
  weeklyScenarioBias,
  mulberry32,
  daySeed,
} from "./scenarios";
import { SpatialHash, WallHash } from "./spatialHash";
import {
  makeCover,
  coverWallsFrom,
  solidCovers,
  damageCover,
  tickCovers,
  kindForBiome,
  bulletClearsHalfCover,
  isSoftCoverPierce,
  rollCoverLoot,
  SOFT_COVER_DMG_MUL,
  SOFT_COVER_CHIP_MUL,
  type CoverProp,
} from "./cover";
import { compactInPlace, countWhere } from "./cacheArrays";
import { ParticleSystem } from "./particleSystem";
import {
  CHAPTER,
  POWER_CAPS,
  MONETIZATION,
  PLAYER_BASE,
  ROOM,
  STAGE_RULES,
  DIFFICULTY,
  isBossStage,
  isTreasureStage,
} from "./config";
import {
  AnalyticsEvents,
  track,
  trackAbilityPick,
  trackAd,
  trackPlayerDeath,
  trackScenarioEnter,
  trackWeaponSwap,
  trackRevive,
  trackRunEnd,
  trackRunStart,
  trackStageClear,
} from "../lib/analytics";
import {
  EVOS,
  FTUE_COPY,
  applyProgress,
  detectArchetype,
  isEvoId,
  readyEvos,
  type EvoId,
  type FtueStep,
  type ProgressId,
} from "./progress";
import type {
  SupplyOffer,
  AbilityId,
  Bullet,
  Enemy,
  EnemyKind,
  Floater,
  GamePhase,
  HudSnapshot,
  MetaSave,
  OrbitBlade,
  Particle,
  Pickup,
  PlayerStats,
  ProgressPickId,
  Room,
  Vec2,
  Wall,
  WeaponId,
} from "./types";

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function len(x: number, y: number) {
  return Math.hypot(x, y);
}

function norm(x: number, y: number): Vec2 {
  const l = len(x, y) || 1;
  return { x: x / l, y: y / l };
}

function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(ax - bx, ay - by);
}

function circleRect(cx: number, cy: number, r: number, w: Wall) {
  const nx = clamp(cx, w.x, w.x + w.w);
  const ny = clamp(cy, w.y, w.y + w.h);
  return dist(cx, cy, nx, ny) < r;
}

function resolveCircleWall(cx: number, cy: number, r: number, walls: Wall[]): Vec2 {
  let x = cx;
  let y = cy;
  for (const w of walls) {
    if (!circleRect(x, y, r, w)) continue;
    const nearestX = clamp(x, w.x, w.x + w.w);
    const nearestY = clamp(y, w.y, w.y + w.h);
    let dx = x - nearestX;
    let dy = y - nearestY;
    if (dx === 0 && dy === 0) {
      const left = Math.abs(x - w.x);
      const right = Math.abs(x - (w.x + w.w));
      const top = Math.abs(y - w.y);
      const bottom = Math.abs(y - (w.y + w.h));
      const m = Math.min(left, right, top, bottom);
      if (m === left) x = w.x - r;
      else if (m === right) x = w.x + w.w + r;
      else if (m === top) y = w.y - r;
      else y = w.y + w.h + r;
      continue;
    }
    const d = Math.hypot(dx, dy) || 1;
    const push = r - d + 0.5;
    x += (dx / d) * push;
    y += (dy / d) * push;
  }
  return { x, y };
}

/** Layout walls + living cover boxes for collision */
function allSolidWalls(room: {
  walls: Wall[];
  coverWalls?: Wall[];
  covers?: CoverProp[];
}): Wall[] {
  const cover = room.covers?.length
    ? coverWallsFrom(room.covers)
    : room.coverWalls?.length
      ? room.coverWalls
      : [];
  return cover.length ? room.walls.concat(cover) : room.walls;
}

function rebuildWallHash(engine: {
  room: { walls: Wall[]; covers?: CoverProp[]; coverWalls?: Wall[]; w: number; h: number };
  wallHash: { rebuild: (w: Wall[], rw: number, rh: number) => void };
}) {
  engine.wallHash.rebuild(allSolidWalls(engine.room), engine.room.w, engine.room.h);
}

export class GameEngine {
  phase: GamePhase = "title";
  stage = 1;
  chapter = 1;
  /** Per-run RNG seed for scenarios */
  runSeed = (Math.random() * 1e9) | 0;
  recentScenarios: ScenarioId[] = [];
  difficulty: DifficultyState = createDifficulty();
  /** P1: "ELITE" banner seconds remaining */
  eliteBannerT = 0;
  /** P1 EVO ready banner */
  evoBannerT = 0;
  evoBannerName = "";
  evoBannerColor = "#ffd166";
  /** P1 almost-retry available this death */
  almostRetryAvailable = false;
  treasureHintT = 0;
  /** COMP_LOOP c1 */
  stageFirstKillPending = true;
  /** COMP_LOOP c4 */
  multiKillBannerT = 0;
  multiKillCount = 0;
  /** COMP_LOOP c2 */
  bossTelegraphT = 0;
  bossTelegraphX = 0;
  bossTelegraphY = 0;
  bossTelegraphR = 0;
  currentScenario: ScenarioDef | null = null;
  stageStartTime = 0;
  private stagePlayerDmgMul = 1;
  private stageTakenMul = 1;
  player: PlayerStats = createBasePlayer();
  draftPity: PityState = loadPity();
  currentBossId: string | null = null;
  _aiPack: { x: number; y: number; id: number }[] | null = null;
  runMode: RunMode = "standard";
  hubState: HubState | null = null;
  /** Rest node heal used */
  hubRestDone = false;
  chapterRecapOpen = false;
  recapBonus = 0;
  recapBossName = "";
  pityForcedLast = false;
  px = 0;
  py = 0;
  facing: Vec2 = { x: 0, y: -1 };
  fireCd = 0;
  laserCd = 0;
  room: Room = {
    walls: [],
    spawns: [],
    portal: null,
    w: ROOM.width,
    h: ROOM.height,
    theme: "neon",
    isTreasure: false,
  };
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  pickups: Pickup[] = [];
  floaters: Floater[] = [];
  private readonly fx = new ParticleSystem();
  /** View for render/HUD — dense active list from pool */
  get particles(): Particle[] {
    return this.fx.getActiveView();
  }
  orbits: OrbitBlade[] = [];
  owned = new Map<AbilityId, number>();
  killCount = 0;
  ultMeter = 0;
  perfectDodgeFlash = 0;
  lastStandUsed = false;
  /** Top5 #5 — one clutch draft under 15% HP */
  secondWindUsed = false;
  secondWindOpen = false;
  /** Top5 #1 — best echo moment this run */
  echoReplayBest: EchoReplayMoment | null = null;
  echoKillsWindow = 0;
  echoWindowTimer = 0;
  /** Top5 #2 — memory nemesis */
  nemesisSpawned = false;
  nemesisAlive = false;
  nemesisRef: NemesisSave | null = null;
  /** Growth #4 mid-run echo toast */
  echoMidRunToastT = 0;
  echoMidRunToastMsg = "";
  echoMidRunCd = 0;
  /** Growth #1 boss teach */
  bossTeachIcons: { id: string; icon: string; label: string; color: string }[] = [];
  bossTeachTip = "";
  /** Growth #10 OST stem label */
  ostLabel = "";
  ostColor = "#3dd9d4";
  /** Growth #7 chapter key art */
  chapterKeyArtName = "";
  chapterKeyArtBiome = "";
  chapterKeyArtAccent = "";
  /** R2 Adaptive Threat */
  threatBudget: ThreatBudget | null = null;
  threatLabel = "";
  damageDealtThisStage = 0;
  dashesThisStage = 0;
  stageStartedAt = 0;
  /** R1 Memory Director */
  stagePlan: StagePlan | null = null;
  memoryTitle = "";
  memoryBlurb = "";
  memoryAccent = "#3dd9d4";
  /** Ω R4/R5/Silence */
  dramaState: DramaState = createDrama();
  silenceBeat: SilenceBeat = createSilence();
  styleProfile: StyleProfile | null = null;
  styleLabel = "";
  dramaLabel = "";
  weaponTip = "";
  almostToast = "";
  almostToastT = 0;
  echoChord: EchoChordState = createEchoChord();
  echoChordLabel = "";
  quietRoom = false;
  styleCoach = "";
  styleCoachT = 0;
  threatWhisperLine = "";
  moodRingLine = "";
  reliquaryFlashT = 0;
  hudJuice: HudJuiceState = createHudJuice();
  silenceExit: SilenceExit = createSilenceExit();
  farewellLine = "";
  memoryDial: MemoryDial | null = null;




  deathKiller = "";
  deathTip = "";
  private lastHurtSource = "";
  private lastCheckpointAt = 0;
  bossRushBest = 0;
  bossRushIndex = 0;
  bossRushTotal = 3;
  trailerMode = false;
  crisisLabel = "";
  crisisColor = "";
  crisisBlurb = "";
  hazardCount = 0;
  masteryXpRun = 0;
  staleCoinMul = 1;
  winMoreActive = false;
  private runEnemyHpMul = 1;
  private runPlayerDmgMul = 1;
  canRevive = true;
  freeRevivesLeft = 1;
  adRevivesLeft = 1;
  /** Run-time when current boss fight started (for TTK) */
  bossFightStartedAt = 0;
  shake = 0;
  juice: JuiceState = createJuice();
  /** Quantum leap combat feel */
  flowState: FlowState = createFlow();
  cascadeState: CascadeState = createCascade();
  dashCountRun = 0;
  quantumSlowMoT = 0;
  quantumSlowScale = 1;
  ghostSamples: { t: number; x: number; y: number }[] = [];

  message = "";
  moveInput: Vec2 = { x: 0, y: 0 };
  cam: Vec2 = { x: 0, y: 0 };
  time = 0;
  clearTimer = 0;
  portalOpen = false;
  combo = 0;
  comboTimer = 0;
  muzzle = 0;
  damageFlash = 0;
  /** Weapon swap pop (0→1, decays) */
  weaponSwapAnim = 0;
  /** Full-screen scenario title card (seconds) */
  scenarioIntroT = 0;
  /** P0 chapter title card seconds */
  chapterCardT = 0;
  /** P0 boss name card seconds */
  bossCardT = 0;
  storyChip = "";
  chapterCardName = "";
  chapterCardBiome = "";
  chapterCardBlurb = "";
  chapterCardAccent = "";
  bossCardName = "";
  bossCardTitle = "";
  bossCardLine = "";
  bossCardAccent = "";
  bossCardPhases: string[] = [];
  bossCardPersonal = "";
  bossPhaseBannerT = 0;
  bossPhaseBannerTitle = "";
  bossPhaseBannerAccent = "";
  kineticHint = "";
  feel: FeelRuntime | null = null;
  first60Coach = "";
  fogVisionMul = 1;
  modeTeachShown = false;
  modeTeachT = 0;
  modeTeachTitle = "";
  modeTeachBlurb = "";
  /** Top-algo runtime */
  emo: EmoRuntime = createEmoRuntime();
  fingerprint: BuildFingerprint = emptyFingerprint();
  recentLayouts: string[] = [];
  algoGhosts: DeathGhost[] = [];
  algoBanner = "";
  algoBannerColor = "#94a3b8";
  algoNovelty = 0;
  algoReason = "";
  storyMood = "calm";
  damageTakenThisStage = 0;
  stageDashes = 0;
  energyState: EnergyState = typeof localStorage !== "undefined" ? loadEnergyState() : { energy: 0, tokens: 0, lifetimeEnergy: 0, lifetimeTokens: 0, lastTick: 0, charge: 0 };
  lastEnergyToast = "";
  lastMintedTokens = 0;
  echoGhosts: EchoGhost[] = [];
  perfectDashState: PerfectDashState = createPerfectDash();
  cinemaReel: EchoCinemaReel = createCinemaReel(1);
  activeMemoryDebt: MemoryDebt | null = null;
  perfectDashFlash = 0;
  horizonRunTime = 0;
  deathsThisSession = 0;
  horizonEaseLabel = "";
  echoCoachForced = false;
  creativeShareShown = false;
  justPerfectFlag = false;
  tierSPerfectTeach = false;
  demoEchoSpawned = false;
  specterAllyT = 0;
  perfectsThisRun = 0;
  masteryTitle = "";
  weaponShotCount = 0;
  warCardTitle = "";
  warCardSubtitle = "";
  warCardLine = "";
  warCardScars = "";
  deathGrade = "";
  deathShareLine = "";
  /** Medkit heal ring (0→1, decays) */
  healAnim = 0;
  /** Weapon accent color for swap FX */
  weaponSwapColor = "#2de2e6";
  runGrade = "D";
  private nextId = 1;
  petals: { x: number; y: number; s: number; sp: number; a: number }[] = [];
  private dirtyHud = true;
  private lastHud: HudSnapshot | null = null;
  private orbitHitCd = new Map<number, number>();
  meta: MetaSave = loadMeta();
  private chestClaimed = false;
  /** 0=idle closed, 0..1 opening, 1=open (supplies ready after) */
  chestOpenAnim = 0;
  chestOpening = false;
  chestOpenX = 0;
  chestOpenY = 0;
  private chestOpenSpawnedFx = false;
  /** Unlocked evolutions this run */
  unlockedEvos = new Set<EvoId>();
  /** First-session guided steps */
  ftueStep: FtueStep = "none";
  ftueMoved = false;
  /** Contextual offer after room clear (Archero 2 vendor pattern) */
  offerCoins = 0;
  private coinsAtStageStart = 0;
  /** 1 free ability reroll per run */
  rerollsLeft = 1;
  choices: ProgressPickId[] = [];
  supplies: SupplyOffer[] = [];
  /** Level-ups queued mid-fight → spent only at room clear / death restart */
  pendingLevelUps = 0;
  private clearAfterLevelUps = false;
  /** Spatial broadphase: rebuild enemies each bullet tick; walls on room build */
  private enemyHash = new SpatialHash(80);
  private wallHash = new WallHash(96);
  private hashQueryBuf: number[] = [];

  constructor() {
    preloadSprites();
    for (let i = 0; i < 48; i++) {
      this.petals.push({
        x: Math.random() * 800,
        y: Math.random() * 1200,
        s: 2 + Math.random() * 4,
        sp: 18 + Math.random() * 36,
        a: Math.random() * Math.PI * 2,
      });
    }
  }

  private uid() {
    return this.nextId++;
  }

  private markHud() {
    this.dirtyHud = true;
  }

  refreshMeta() {
    this.meta = loadMeta();
    this.markHud();
  }

  setMeta(meta: MetaSave) {
    meta = applyPrestigeToMeta(meta);
    this.meta = meta;
    saveMeta(meta);
    this.markHud();
  }

  goTitle() {
    setMusicMode("hub");
    this.phase = "title";
    this.message = "";
    this.enemies = [];
    this.bullets = [];
    this.choices = [];
    this.refreshMeta();
    this.markHud();
  }

  startRun(mode: RunMode = "standard") {
    try { c30SessionTrack(); trackCycle(7, "pass", "ab_session"); } catch { /* */ }

    setMusicMode("combat");
    setMusicIntensity(0.25);
    this.refreshMeta();
    this.runSeed = ((Math.random() * 1e9) | 0) ^ (daySeed() * 17);
    this.recentScenarios = [];
    this.difficulty = createDifficulty();
    this.currentScenario = null;
    this.player = applyWeaponToPlayer(
      createBasePlayer(this.meta.upgrades),
      this.meta.weapon,
      this.masteryLevelFor(this.meta.weapon),
    );
    this.owned.clear();
    this.unlockedEvos.clear();
    this.runMode = mode;
    if (mode === "daily") {
      this.runSeed = dailyDungeonSeed();
    }
    this.hubRestDone = false;
    if (mode === "chapter") {
      this.hubState = buildChapterHub(1, 1);
      this.stage = 1;
      this.chapter = 1;
    } else if (mode === "quick") {
      this.hubState = buildQuickRunHub(1);
      this.stage = 1;
      this.chapter = 1;
    } else if (mode === "practice") {
      this.hubState = null;
      this.stage = 5;
      this.chapter = 1;
    } else {
      this.hubState = null;
      this.stage = 1;
      this.chapter = 1;
    }
    this.killCount = 0;
    this.lastStandUsed = false;
    this.secondWindUsed = false;
    this.secondWindOpen = false;
    this.echoReplayBest = null;
    this.echoKillsWindow = 0;
    this.echoWindowTimer = 0;
    this.nemesisSpawned = false;
    this.nemesisAlive = false;
    this.nemesisRef = loadNemesis();
    this.echoMidRunToastT = 0;
    this.echoMidRunToastMsg = "";
    this.echoMidRunCd = 0;
    this.bossTeachIcons = [];
    this.bossTeachTip = "";


    this.ultMeter = 0;
    this.deathKiller = "";
    this.deathTip = "";
    this.clearCheckpoint();
    this.staleCoinMul = 1;
    {
      const wm = consumeWinMore(this.meta);
      this.meta = wm.meta;
      this.winMoreActive = wm.active;
      this.runPlayerDmgMul = wm.playerDmgMul;
      this.runEnemyHpMul = wm.enemyHpMul;
      saveMeta(this.meta);
    }
    this.combo = 0;
    this.comboTimer = 0;
    this.emo = createEmoRuntime();
    this.fingerprint = emptyFingerprint();
    try {
      this.feel = createFeelRuntime(this.meta);
      this.modeTeachShown = false;
      this.modeTeachT = 0;
      const front = frontForMeta(this.meta);
      const fb = frontBanner(front.id);
      this.crisisLabel = getCrisisRules().label;
      this.crisisBlurb = getCrisisRules().blurb;
      this.crisisColor = getCrisisRules().color;
      (this as any).audioMotif = motifForBiome(front.id);
      this.message = fb.title;
      this.algoBanner = fb.title;
      this.algoBannerColor = fb.color;
      this.fogVisionMul = this.feel.fogMul;
    } catch { /* */ }
    try {
      this.energyState = loadEnergyState();
      const res = emitEnergy(this.energyState, "session_start");
      this.energyState = res.state;
    } catch { /* */ }
    this.recentLayouts = [];
    this.algoGhosts = [];
    this.damageTakenThisStage = 0;
    this.damageDealtThisStage = 0;
    this.dashesThisStage = 0;
    this.stageStartedAt = this.time;
    try {
      this.threatBudget = computeThreatBudget({
        baseMul: this.difficulty.mul,
        live: {
          stage: this.stage,
          damageTakenStage: 0,
          damageDealtStage: 0,
          stageTime: 0,
          dashes: 0,
          playerHpRatio: this.player.hp / Math.max(1, this.player.maxHp),
        },
      });
      this.threatLabel = this.threatBudget.label;
      this.stagePlan = memoryDirectorPlan({
        stage: this.stage,
        meta: this.meta,
        lastDeathKiller: this.deathKiller,
        runSeed: this.runSeed,
      });
      this.memoryTitle = this.stagePlan.title;
      this.memoryBlurb = this.stagePlan.blurb;
      this.memoryAccent = this.stagePlan.accent;
      // Deep10 P4 quiet room + P6 coach + P8 whisper + P3 mood
      try {
        this.quietRoom = shouldQuietRoom(this.stage, this.runSeed);
        if (this.quietRoom) {
          this.silenceBeat = triggerSilence(this.silenceBeat, "drama", QUIET_ROOM.silenceSec);
          this.message = QUIET_ROOM.banner;
          this.hudJuice = requestHudJuice(this.hudJuice, "banner", QUIET_ROOM.banner, 1.6, 3);
          this.addFloater(this.px, this.py - 40, QUIET_ROOM.banner, "#e0f2fe", 1.3);
        }
        if (this.styleProfile && shouldShowStyleCoach(this.styleProfile.style)) {
          this.styleCoach = styleCoachLine(this.styleProfile.style);
          this.styleCoachT = 4.5;
          this.hudJuice = requestHudJuice(this.hudJuice, "banner", this.styleCoach, 4.0, 2);
          markStyleCoach(this.styleProfile.style);
        }
        this.threatWhisperLine = threatWhisper(this.threatLabel, this.threatBudget?.form ?? 0);
        this.moodRingLine = moodRingHudLine(weaponMoodRing(String(this.meta.weapon || ""), this.time));
      } catch { /* */ }
      if (this.stage > 2 && this.stagePlan.focus !== "balanced") {
        this.message = this.stagePlan.title;
      }
    } catch { /* */ }

    this.damageDealtThisStage = 0;
    this.dashesThisStage = 0;
    this.threatBudget = computeThreatBudget({ baseMul: this.difficulty.mul });
    this.dramaState = createDrama();
    this.echoChord = createEchoChord();
    this.echoChordLabel = "";
    this.quietRoom = false;
    this.styleCoach = "";
    this.styleCoachT = 0;
    this.reliquaryFlashT = 0;

    this.silenceBeat = createSilence();
    try {
      this.styleProfile = loadStyleProfile() || styleFromThreatSamples(loadThreatSamples());
      this.styleLabel = this.styleProfile.style;
    } catch { this.styleProfile = null; }
    this.dramaLabel = "";
    this.almostToastT = 0;

    this.threatLabel = this.threatBudget.label;
    this.stagePlan = null;
    this.memoryTitle = "";
    this.memoryBlurb = "";

    this.stageDashes = 0;
    this.echoGhosts = [];
    this.perfectDashState = createPerfectDash();
    this.horizonRunTime = 0;
    this.echoCoachForced = false;
    this.creativeShareShown = false;
    this.justPerfectFlag = false;
    this.tierSPerfectTeach = false;
    this.demoEchoSpawned = false;
    this.perfectsThisRun = 0;
    this.specterAllyT = 0;
    try {
      const m = loadMastery();
      this.masteryTitle = m.title;
    } catch { this.masteryTitle = ""; }
    // Specter Relay ally — fair timed ghost, not permanent power
    try {
      const relay = consumeSpecterRelay();
      if (relay) {
        this.specterAllyT = RELAY_ALLY.durationSec;
        this.message = RELAY_ALLY.label;
        this.addFloater(this.px, this.py - 36, "SPECTER ALLY", "#f0abfc", 1.2);
        trackMega("ally_start", { from: relay.from });
      }
    } catch { /* */ }
    this.horizonEaseLabel = "";
    this.cinemaReel = createCinemaReel(this.stage || 1);
    this.perfectDashFlash = 0;
    this.flowState = createFlow();
    this.cascadeState = createCascade();
    this.dashCountRun = 0;
    this.quantumSlowMoT = 0;
    this.quantumSlowScale = 1;

    this.weaponShotCount = 0;
    this.canRevive = true;
    this.freeRevivesLeft = MONETIZATION.freeRevivesPerRun ?? 1;
    this.adRevivesLeft = 1;
    this.bossFightStartedAt = 0;
    this.rerollsLeft = 1;
    this.offerCoins = 0;
    this.pendingLevelUps = 0;
    this.clearAfterLevelUps = false;
    this.ftueMoved = false;
    // FTUE: first session only (meta.tutorialDone)
    this.ftueStep = this.meta.tutorialDone ? "none" : "move";
    this.choices = this.buildChoices(START_POOL, 3, true);
    this.floaters = [];
    this.fx.clear();
    this.orbits = [];
    this.orbitHitCd.clear();
    this.juice = createJuice();
    this.hudJuice = createHudJuice();
    this.damageFlash = 0;
    this.laserCd = 0;
    this.chestClaimed = false;
    this.chestOpening = false;
    this.chestOpenAnim = 0;
    this.chestOpenSpawnedFx = false;
    this.stageFirstKillPending = true;
    this.multiKillCount = 0;
    this.bossTelegraphT = 0;
    this.meta = {
      ...this.meta,
      totalRuns: this.meta.totalRuns + 1,
    };
    saveMeta(this.meta);
    // Build real stage-1 map under draft (kills gray empty flash)
    try {
      this.beginStage(this.stage, { preview: true });
    } catch {
      this.phase = "pick_start";
    }
    this.phase = "pick_start";
    this.choices = this.choices.length ? this.choices : this.buildChoices(START_POOL, 3, true);
    this.message = this.ftueStep === "move" ? "PICK POWER · GO" : "CHOOSE START POWER";
    // P0 fast first-60s: auto-start with first card when sessionLen 5 or totalRuns<=1
    try {
      const sl = Number((this.meta as { sessionLength?: number }).sessionLength || 10);
      const fast = sl === 5 || (this.meta.totalRuns || 0) <= 1;
      if (fast && this.choices[0]) {
        // defer to next tick so UI can paint once
        const pick = this.choices[1] || this.choices[0];
        queueMicrotask(() => {
          if (this.phase === "pick_start" && this.choices.length) {
            this.selectAbility(pick);
          }
        });
      }
    } catch { /* */ }
    sfx.click();
    this.markHud();
    const power =
      this.meta.upgrades.atk +
      this.meta.upgrades.hp +
      this.meta.upgrades.crit +
      this.meta.upgrades.luck +
      this.meta.upgrades.speed;
    kpiOnRunStart();
    this.meta = applyPrestigeToMeta(this.meta);
    saveMeta(this.meta);
    trackRunStart({
      metaPower: power,
      skin: this.meta.skin,
      totalRuns: this.meta.totalRuns,
      bestStage: this.meta.bestStage,
    });
  }

  /** Build 3-card draft; inject ready EVO as gold first card (Survivor-style fantasy) */
  private buildChoices(pool: AbilityId[], count = 3, start = false): ProgressPickId[] {
    const { picks: base, pity, forcedRare } = pickChoicesWithPity(this.owned, pool, count, this.draftPity);
    this.draftPity = pity;
    this.pityForcedLast = forcedRare;
    const ready = readyEvos(this.owned, this.unlockedEvos);
    if (!start && ready.length > 0) {
      const evo = ready[Math.floor(Math.random() * ready.length)]!;
      return [evo, ...base.slice(0, Math.max(0, count - 1))];
    }
    return base;
  }

  rerollChoices() {
    if (this.rerollsLeft <= 0) return;
    if (this.phase !== "levelup" && this.phase !== "pick_start") return;
    this.rerollsLeft -= 1;
    const pool = this.phase === "pick_start" ? START_POOL : LEVEL_POOL;
    this.choices = this.buildChoices(pool, 3, this.phase === "pick_start");
    sfx.click();
    track(AnalyticsEvents.ABILITY_PICK, { ability_id: "reroll", stage: this.stage, level: this.player.level });
    this.markHud();
  }

  selectAbility(id: ProgressPickId) {
    const phaseBefore = this.phase;
    if (isEvoId(id)) {
      this.player = applyProgress(this.player, id);
      this.unlockedEvos.add(id);
      this.rebuildOrbits();
      sfx.levelUp();
      this.addTrauma(0.45);
      this.burst(this.px, this.py, EVOS[id].color, 28, "spark");
      this.addFloater(this.px, this.py - 36, "EVO!", EVOS[id].color, 1.4);
      this.evoBannerT = 0;
      try { haptic("success"); } catch { /* */ }
      trackAbilityPick({
        id,
        rarity: "legend",
        stage: this.stage,
        level: this.player.level,
        phase: phaseBefore,
        stacks: 1,
      });
    } else {
      const stacks = (this.owned.get(id) ?? 0) + 1;
      this.player = applyAbility(this.player, id);
      this.owned.set(id, stacks);
      this.rebuildOrbits();
      sfx.levelUp();
      trackAbilityPick({
        id,
        rarity: ABILITIES[id].rarity,
        stage: this.stage,
        level: this.player.level,
        phase: phaseBefore,
        stacks,
      });
    }
    if (this.phase === "pick_start" || phaseBefore === "pick_start") {
      if (this.ftueStep === "move" || this.ftueStep === "draft") {
        this.ftueStep = "move";
        this.message = FTUE_COPY.move.en;
      }
      // Room already built in preview — spawn combat without rebuilding (no gray blink)
      if (this.room && this.room.w > 0 && this.stage >= 1 && this.enemies.every((e) => !e.alive) && !this.room.isTreasure) {
        const scenario = this.currentScenario;
        this.spawnWave(this.stage, scenario ?? undefined, {});
      try {
        const stem = ostForStage(this.stage);
        applyOstStemToMusic(stem, { setMusicMode, setMusicIntensity });
        this.ostLabel = stem.label;
        this.ostColor = stem.padColor;
        const ka = chapterKeyArtForStage(this.stage);
        this.chapterKeyArtName = ka.name;
        this.chapterKeyArtBiome = ka.biome;
        this.chapterKeyArtAccent = ka.accent;
        try {
          const mech = chapterMechForStage(this.stage);
          const mut = mutatorForStage(this.stage);
          this.message = `${mut.icon} ${mut.name}: ${mut.rule}`;
          (this as { chapterMechRule?: string }).chapterMechRule = mut.rule;
          (this as { chapterMechName?: string }).chapterMechName = `${mut.icon} ${mut.name}`;
          (this as { mutatorIcon?: string }).mutatorIcon = mut.icon;
        } catch { /* */ }
        try {
          const beat = chapterBeatForStage(this.stage);
          this.ostLabel = beat.ostHint || this.ostLabel;
          if (this.stage % 5 === 1 || this.stage <= 2) {
            this.message = `${beat.biome.toUpperCase()} · ${beat.eliteName}`;
          }
          (this as { chapterEliteHint?: string }).chapterEliteHint = chapterEliteHint(this.stage);
        } catch { /* */ }
      } catch { /* */ }
      this.trySpawnMemoryNemesis();
        this.phase = "playing";
      try {
        if (needsEchoOnboard() && this.stage === 1) {
          this.message = echoOnboardTrainingHint();
        }
      } catch { /* */ }
        this.cam.x = this.room.w * 0.5;
        this.cam.y = this.room.h * 0.5;
        this.scenarioIntroT = 1.25; // USP-3 title card when combat starts
        if (this.currentScenario?.id === "last_stand_drill") {
          this.player.hp = Math.max(1, Math.round(this.player.maxHp * 0.45));
          this.message = "DRILL · SURVIVE LOW HP";
        }
        this.message = this.ftueStep === "move" ? FTUE_COPY.move.en : "";
        setMusicMode("combat");
      } else {
        this.beginStage(this.stage || 1);
      }
    } else if (this.phase === "levelup") {
      this.secondWindOpen = false;
      this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
      if (this.pendingLevelUps > 0) {
        this.openLevelUpDraft();
        this.markHud();
        return;
      }
      // After queued drafts: finish clear flow or resume fight
      if (this.clearAfterLevelUps) {
        this.clearAfterLevelUps = false;
        this.finishClearOfferPhase();
      } else {
        this.phase = "playing";
        this.message = "";
      }
    } else if (this.phase === "treasure") {
      this.phase = "playing";
      this.message = "";
      if (this.room.isTreasure && this.enemies.every((e) => !e.alive)) {
        this.enterClearFlow();
      }
    }
    this.choices = [];
    this.markHud();
  }

  /** Room clear → draft pending levels → offer → portal */
  private enterClearFlow() {
    this.bullets = [];
    this.fx.clear();
    this.vacuumLoot();
    try {
      this.grantWeaponMasteryXp(masteryXpForStageClear(this.stage));
    } catch {
      /* */
    }
    // Room-clear XP bank (1 draft opportunity per room typically)
    this.gainXp(28 + this.stage * 8, false);
    if (this.pendingLevelUps > 0) {
      this.clearAfterLevelUps = true;
      this.openLevelUpDraft();
      return;
    }
    this.finishClearOfferPhase();
  }

  private openLevelUpDraft() {
    if (this.ftueStep === "fight" && this.stage === 1) {
      // P0: stay on fight briefly then push echo teach (draft handled by levelup UI)
      this.message = this.message || "DASH for Echo";
      this.ftueStep = "draft";
      this.message = FTUE_COPY.draft.en;
    }
    this.phase = "levelup";
    this.choices = this.buildChoices(LEVEL_POOL, 3, false);
    this.message = this.pendingLevelUps > 1 ? `LEVEL UP · ${this.pendingLevelUps} left` : "LEVEL UP";
    // P1 draft fanfare
    this.burst(this.px, this.py, "#ffd166", 22, "spark");
    this.burst(this.px, this.py - 20, "#5cf2ff", 12, "ring");
    addHitStop(this.juice, 0.05);
    addZoomPunch(this.juice, 0.08);
    this.addTrauma(0.22);
    sfx.levelUp();
    kpiOnLevelUp(this.player.level, this.stage);
    track(AnalyticsEvents.LEVEL_UP, {
      level: this.player.level,
      stage: this.stage,
      pending: this.pendingLevelUps,
    });
    this.markHud();
  }

  private finishClearOfferPhase() {
    const gained = Math.max(0, this.player.coins - this.coinsAtStageStart);
    this.offerCoins = Math.max(8, Math.round((gained * 0.55 || (6 + this.stage * 2.5)) * COMP_LOOP.c3.stageClearBonusCoinsMul * liveopsCoinMul() * 1.1)); // C10
    try {
      const ev = getTodaysSeasonEvent();
      if (ev && ev.coinMul > 1.05) {
        this.addFloater(this.px, this.py - 28, ev.title, "#ffd166", 1.05);
      }
    } catch { /* */ }
    const bossClear = isBossStage(this.stage);
    if (bossClear) {
      const bonus = CHAPTER.climaxBonusCoins + this.chapter * 20;
      this.player.coins += bonus;
      this.offerCoins += Math.round(bonus * 0.25);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * CHAPTER.climaxHealPct));
      this.message = `CHAPTER ${this.chapter} CLEAR · +${bonus} ₿`;
      this.chapterRecapOpen = true;
      this.recapBonus = Math.round(bonus * weeklyCoinMul());
      this.recapBossName = this.currentBossId ? getBossDef(this.currentBossId).name : "BOSS";
      this.player.coins += Math.max(0, this.recapBonus - bonus); // weekly mul delta
      reportChallengeMetric("bosses", 1, "add");
    }
    if ((this as { _treasurePending?: boolean })._treasurePending) {
      (this as { _treasurePending?: boolean })._treasurePending = false;
      this.phase = "treasure";
      this.message = "✦ CHEST UNLOCKED · walk to open";
      this.addFloater(this.px, this.py - 40, "OPEN CHEST", "#ffd166", 1.2);
      this.portalOpen = false;
      this.clearTimer = 0;
      this.burst(this.px, this.py, "#ffd166", 16);
      sfx.clear();
      this.markHud();
      return;
    }
    this.phase = "clear_offer";
    this.portalOpen = false;
    this.clearTimer = 12;
    this.message = softCopy("ROOM CLEAR", styleModeOn(this.meta));
    {
      const clearSec = Math.max(0.1, this.time - this.stageStartTime);
      const hpRatio = this.player.hp / Math.max(1, this.player.maxHp);
      this.difficulty = updateDifficultyOnClear(this.difficulty, {
        clearSec,
        hpRatio,
        stage: this.stage,
      });
      try {
        this.threatBudget = recordStageClearThreat({
          stage: this.stage,
          clearSec,
          damageTaken: this.damageTakenThisStage,
          damageDealt: this.damageDealtThisStage,
          hpRatioEnd: hpRatio,
          dashes: this.stageDashes || this.dashesThisStage,
          kills: this.killCount,
        });
        this.threatLabel = this.threatBudget.label;
        this.threatWhisperLine = threatWhisper(this.threatLabel, this.threatBudget.form);
        // R4 style refresh + museum almosts
        this.styleProfile = styleFromThreatSamples(loadThreatSamples());
        this.styleLabel = this.styleProfile.style;
        if (this.damageTakenThisStage <= 0) {
          this.dramaState = pushDrama(this.dramaState, { kind: "no_hit_clear", t: this.time });
          exhibitAlmost({
            kind: "no_hit",
            stage: this.stage,
            label: "GHOST CLEAR",
            detail: "No damage taken",
            score: 80,
          });
          this.almostToast = "MUSEUM · GHOST CLEAR";
          this.almostToastT = 2.4;
          bankRelic("GHOST CLEAR");
          this.reliquaryFlashT = 2.0;
        } else if (hpRatio < 0.15) {
          exhibitAlmost({
            kind: "near_death_clear",
            stage: this.stage,
            label: "ALMOST DIED",
            detail: `Cleared at ${Math.round(hpRatio * 100)}% HP`,
            score: 70 + Math.round((0.15 - hpRatio) * 100),
          });
          this.almostToast = "MUSEUM · ALMOST";
          this.almostToastT = 2.4;
          bankRelic("ALMOST DIED");
          this.reliquaryFlashT = 2.0;
        }
      } catch { /* */ }
      try {
        this.emo = emoOnStageClear(this.emo, {
          clearSec,
          hpRatio,
          coins: this.player.coins,
          damageTaken: this.damageTakenThisStage,
        });
        const story = markovStoryChip({
          emo: this.emo.state,
          isBoss: this.stage % 5 === 0,
          noHit: this.damageTakenThisStage <= 0,
          clearFast: clearSec < 22,
        });
        this.storyMood = story.mood;
        this.storyChip = story.line;
        this.algoBanner = this.emo.banner || story.line;
        this.algoBannerColor = this.emo.color;
        plantEcho({ stagesCleared: this.stage, emo: this.emo.state });
        {
          if (this.damageTakenThisStage <= 0) {
          this.meta = addPilotScar(this.meta, "scar_nohit");
          saveMeta(this.meta);
        }
        const bonus = firstClearBonus(this.meta, this.stage);
          if (bonus) {
            this.meta = { ...this.meta, ...bonus } as typeof this.meta;
            saveMeta(this.meta);
            try { this.addFloater(this.px, this.py - 60, "FIRST CLEAR +40₿", "#fbbf24", 1.1); } catch { /* */ }
          }
          const ms = boss1Milestone(this.meta, this.stage);
          if (ms.toast) {
            this.meta = ms.meta;
            saveMeta(this.meta);
            this.message = ms.toast;
            try { this.addFloater(this.px, this.py - 70, "BOSS 1 REWARD", "#34d399", 1.3); } catch { /* */ }
          }
        }
        saveFairGreed(fairGreedOnPlay(loadFairGreed(), clearSec / 60));
        {
          const noHit = this.damageTakenThisStage <= 0;
          const boss = this.stage % 5 === 0;
          let ev: import("./systems/energyTokens").EnergyEvent = boss ? "boss_clear" : noHit ? "stage_clear_nohit" : "stage_clear";
          const res = emitEnergy(this.energyState, ev);
          this.energyState = res.state;
          this.lastMintedTokens = res.minted;
          if (res.minted > 0) {
            this.lastEnergyToast = kineticMilestoneToast(res.minted, res.gained) || `+${res.minted} ◆T`;
            this.message = this.message || this.lastEnergyToast;
            this.addFloater?.(this.px, this.py - 50, `+${res.minted} ◆T`, "#a78bfa", 1.2);
          } else if (res.gained > 0) {
            this.lastEnergyToast = kineticMilestoneToast(0, res.gained) || `+${res.gained}⚡`;
            this.kineticHint = kineticCombatHint(this.energyState);
            this.addFloater?.(this.px, this.py - 36, `+${res.gained} ⚡`, "#67e8f9", 0.9);
          }
        }
      } catch { /* */ }
    }
    this.player.hp = Math.min(
      this.player.maxHp,
      this.player.hp + Math.round(this.player.maxHp * (STAGE_RULES.clearHealPct + stageClearHealBoost(this.stage) + C30_FX.clearHealBonus) * comfortClearHealMul(this.meta, this.stage)),
    );
    sfx.clear();
    addZoomPunch(this.juice, 0.1);
    addTrauma(this.juice, 0.25);
    this.burst(this.px, this.py, "#3dff9a", 22);
    trackStageClear({
      stage: this.stage,
      hpPct: this.player.hp / Math.max(1, this.player.maxHp),
      kills: this.killCount,
      coins: this.player.coins,
      isBossStage: isBossStage(this.stage),
    });
    kpiOnStageClear(this.stage);
    if (
      this.ftueStep === "fight" ||
      this.ftueStep === "move" ||
      this.ftueStep === "draft"
    ) {
      this.ftueStep = "portal";
      this.message = FTUE_COPY.portal.en;
    } else if (this.ftueStep === "portal" && this.stage >= 1 && this.stage < 5) {
      this.ftueStep = "boss_goal";
      this.message = FTUE_COPY.boss_goal.en;
    }

    // C1: early weapon ladder — reduce "one gun forever" friction
    if (this.stage >= 2 && this.meta) {
      const uw = (this.meta.unlockedWeapons ?? ["pulse_rail"]) as import("./types").WeaponId[];
      if (!uw.includes("twin_blaster")) {
        this.meta.unlockedWeapons = [...uw, "twin_blaster" as import("./types").WeaponId];
        this.addFloater(this.px, this.py - 60, "UNLOCKED · TWIN BLASTER", "#5dff9a", 1.25);
        try { sfx.levelUp(); } catch { try { sfx.clear(); } catch { /* */ } }
      }
    }
    if (this.stage >= 4 && this.meta) {
      const uw = (this.meta.unlockedWeapons ?? []) as import("./types").WeaponId[];
      if (!uw.includes("vulcan_smg")) {
        this.meta.unlockedWeapons = [...new Set([...uw, "vulcan_smg" as import("./types").WeaponId])];
        this.addFloater(this.px, this.py - 70, "UNLOCKED · VULCAN SMG", "#a3e635", 1.2);
      }
    }
    this.markHud();
  }

  claimClearOffer(double: boolean) {
    if (this.phase !== "clear_offer") return;
    if (double) {
      this.player.coins += this.offerCoins;
      this.addFloater(this.px, this.py - 40, `+${this.offerCoins} ₿`, "#ffd166", 1.3);
      sfx.coin();
      kpiOnAdReward();
      trackAd({ placement: "clear_double_coins", kind: "reward", stage: this.stage });
    } else {
      trackAd({ placement: "clear_double_coins", kind: "impression", stage: this.stage });
    }
    this.portalOpen = false;
    sfx.portal();
    // Phase 1: do not mark FTUE done until first boss (see beginStage boss_intro)
    if (this.ftueStep === "portal") {
      this.ftueStep = "boss_goal";
      this.message = FTUE_COPY.boss_goal.en;
    }
    this.advanceAfterClear();
  }

  /** Standard: next stage. Chapter/Quick: return to hub map. */
  private advanceAfterClear() {
    if (this.runMode === "standard" || !this.hubState) {
      this.beginStage(this.stage + 1);
      return;
    }
    this.hubState = advanceHub(this.hubState);
    if (hubComplete(this.hubState)) {
      this.gameOver();
      this.message =
        this.runMode === "quick" ? "QUICK RUN CLEAR" : `CHAPTER ${this.hubState.chapter} COMPLETE`;
      this.markHud();
      return;
    }
    this.phase = "chapter_hub";
    this.message = "CHAPTER MAP · choose next node";
    this.enemies = [];
    this.bullets = [];
    this.markHud();
  }

  enterHubNode(index?: number) {
    if (this.phase !== "chapter_hub" || !this.hubState) return;
    const idx = index ?? this.hubState.cursor;
    const node = this.hubState.nodes[idx];
    if (!node || (node.locked && !node.current)) return;
    // only allow current or cleared? allow current unlocked
    if (node.locked) return;
    this.hubState = {
      ...this.hubState,
      cursor: idx,
      nodes: this.hubState.nodes.map((n, i) => ({
        ...n,
        current: i === idx,
      })),
    };
    const flags = hubNodeStageFlags(node);
    if (flags.isRest) {
      this.player.hp = Math.min(
        this.player.maxHp,
        this.player.hp + Math.round(this.player.maxHp * 0.4),
      );
      this.player.medkits = Math.min(5, (this.player.medkits ?? 0) + 1);
      this.hubState = advanceHub(this.hubState);
      this.message = "REST · +HP +medkit";
      sfx.pickup();
      if (hubComplete(this.hubState)) {
        this.gameOver();
        return;
      }
      this.markHud();
      return;
    }
    this.beginStage(node.stage, {
      forceBoss: flags.forceBoss,
      forceTreasure: flags.forceTreasure,
      forceElite: flags.forceElite,
    });
  }

  /** UI / timeout — advance to next stage immediately */
  confirmStageTransition() {
    if (this.phase === "clear_offer") {
      this.claimClearOffer(false);
      return;
    }
    if (this.phase !== "stage_transition" && this.phase !== "clear") return;
    sfx.portal();
    if (this.ftueStep === "portal") {
      this.ftueStep = "boss_goal";
      this.message = FTUE_COPY.boss_goal.en;
    }
    this.advanceAfterClear();
  }

  private rebuildOrbits() {
    this.orbits = [];
    const orbitCount = this.feel?.orbitBanned ? 0 : this.player.orbit;
    for (let i = 0; i < orbitCount; i++) {
      this.orbits.push({
        angle: (i / Math.max(1, this.player.orbit)) * Math.PI * 2,
        radius: 48 + i * 6,
        damage: Math.round(this.player.damage * 0.55),
      });
    }
  }

  tryUlt(): boolean {
    if (this.phase !== "playing") return false;
    const cost = (COMBO_ULT as { cost?: number }).cost ?? 1;
    if (this.ultMeter < cost - 0.001) {
      this.message = "ULT CHARGING";
      this.markHud();
      return false;
    }
    this.ultMeter = 0;
    let hits = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.hp -= Math.round(this.player.damage * 2.2);
      e.flash = 0.2;
      hits++;
      if (e.hp <= 0) this.killEnemy(e);
    }
    this.player.invuln = Math.max(this.player.invuln, 0.45);
    try { addSlowMoPreset(this.juice, "ult"); } catch { /* */ }
    this.burst(this.px, this.py, "#ffd166", 40);
    this.message = hits > 0 ? `ULT NOVA · ${hits}` : "ULT NOVA";
    sfx.levelUp();
    this.markHud();
    return true;
  }

  /** Echo Deep: pattern + mastery + stage DPS budget */
  private updateEchoGhosts(d: number) {
    if (this.echoWindowTimer > 0) this.echoWindowTimer = Math.max(0, this.echoWindowTimer - d);
    if (this.echoMidRunToastT > 0) this.echoMidRunToastT = Math.max(0, this.echoMidRunToastT - d);
    if (this.echoMidRunCd > 0) this.echoMidRunCd = Math.max(0, this.echoMidRunCd - d);
    if (this.almostToastT > 0) this.almostToastT = Math.max(0, this.almostToastT - d);
    if (this.styleCoachT > 0) this.styleCoachT = Math.max(0, this.styleCoachT - d);
    if (this.reliquaryFlashT > 0) this.reliquaryFlashT = Math.max(0, this.reliquaryFlashT - d);
    this.echoChord = tickEchoChord(this.echoChord, d);
    this.echoChordLabel = echoChordLabel(this.echoChord);
    try {
      this.moodRingLine = moodRingHudLine(weaponMoodRing(String(this.meta.weapon || ""), this.time));
    } catch { /* */ }
    {
      const was = this.silenceBeat.active;
      this.silenceBeat = tickSilence(this.silenceBeat, d);
      this.silenceExit = observeSilence(was, this.silenceBeat.active, this.silenceExit);
      if (this.silenceExit.fire) {
        try { playSilenceExitSting(); } catch { /* */ }
        this.hudJuice = requestHudJuice(this.hudJuice, "whisper", "…breath returns", 1.2, 2);
      }
      if (this.silenceBeat.active) {
        try { setMusicIntensity(silenceMusicIntensity(this.silenceBeat, 0.4)); } catch { /* */ }
      } else if (was) {
        try { setMusicIntensity(0.45); } catch { /* */ }
      }
    }
    this.hudJuice = tickHudJuice(this.hudJuice, d);
    try {
      this.memoryDial = buildMemoryDial({
        dramaScore: this.dramaState?.score,
        threatForm: this.threatBudget?.form,
        threatLabel: this.threatLabel,
        silenceActive: this.silenceBeat?.active,
        quietRoom: this.quietRoom,
        style: this.styleProfile?.style,
        whisper: this.hudJuice?.whisper || this.threatWhisperLine,
        moodLine: this.moodRingLine,
      });
    } catch { /* */ }

    if (!this.echoGhosts.length) return;
    const next: EchoGhost[] = [];
    for (const g of this.echoGhosts) {
      g.life -= d;
      g.fireCd -= d;
      if (g.life <= 0) continue;
      if (g.fireCd <= 0 && this.phase === "playing") {
        g.fireCd = g.fireInterval || ECHO_DASH.fireInterval;
        try {
          const aim = this.nearestEnemy(g.x, g.y, 420);
          let baseAng = Math.atan2(g.facingY, g.facingX);
          if (aim) baseAng = Math.atan2(aim.y - g.y, aim.x - g.x);
          const weaponId = g.weaponId || this.meta.weapon;
          const mLv = g.masteryLv ?? this.masteryLevelFor(weaponId as any);
          const volley = buildEchoVolley({
            weaponId: String(weaponId),
            masteryLv: mLv,
            playerDamage: this.player.damage || 10,
            bulletSpeed: this.player.bulletSpeed || 420,
            stage: this.stage,
            doubleEcho: !!g.doubleEcho,
            baseAng,
          });
          const baseSpd = (this.player.bulletSpeed || 420);
          for (const s of volley.shots as any[]) {
            const ang = s.ang;
            const spd = baseSpd * (s.speedMul || 0.9);
            this.bullets.push({
              id: this.uid(),
              x: g.x + Math.cos(ang) * 8,
              y: g.y + Math.sin(ang) * 8,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              damage: s.damage || 1,
              radius: s.radius || 5,
              life: 0.85,
              fromPlayer: true,
              pierceLeft: s.pierce || 0,
              ricochetLeft: 0,
              freeze: 0,
              poison: 0,
              bolt: 0,
              blaze: 0,
              hitIds: new Set(),
              alive: true,
              trail: true,
              style: (s.style || "pulse") as any,
              ownerKind: "player",
              fromEcho: true,
              echoColor: g.color,
              homing: s.homing || 0,
              knockback: s.knockback || 0,
            } as any);
          }
          const sparks = volley.vfx.spark || 6;
          this.burst(g.x, g.y, g.color || volley.vfx.color, sparks, "spark");
          // pulse ring marker
          this.burst(g.x, g.y, "#e0f2fe", 3, "spark");
        } catch { /* */ }
      }
      next.push(g);
    }
    this.echoGhosts = next;
  }

  tryDash() {
    if (this.phase !== "playing" && this.phase !== "clear") return;
    // Perfect double-tap may pierce dash CD (once/run)
    let isPerfect = false;
    try {
      const pr = tryConsumePerfectDash(this.perfectDashState);
      this.perfectDashState = pr.state;
      isPerfect = pr.isPerfect;
    } catch { /* */ }
    if (!isPerfect && (this.player.dashCd > 0 || this.player.dashLeft > 0)) return;
    const dir =
      len(this.moveInput.x, this.moveInput.y) > 0.1
        ? this.moveInput
        : this.facing;
    // P0 Echo Dash: leave firing ghost at dash origin
    try {
      const wid = this.meta.weapon;
      const mLv = this.masteryLevelFor(wid);
      const mpar = echoMasteryParams(mLv);
      const vfx = echoVfxProfile(String(wid));
      const wcol = isPerfect ? PERFECT_DASH.color : echoTintColor(this.meta, vfx.color || ECHO_DASH.color);
      const law = this.feel?.law || getCrisisRules().rewrite || weeklyRuleRewrite();
      const isDouble = !!(law.doubleEcho || this.feel?.doubleEcho);
      let extra = {
        life: mpar.life * (isPerfect ? PERFECT_DASH.lifeMul : 1),
        fireInterval: mpar.fireInterval * (isPerfect ? PERFECT_DASH.fireIntervalMul : 1),
        weaponId: String(wid),
        masteryLv: mLv,
        label: isPerfect ? "PERFECT" : vfx.label,
        style: vfx.style,
        doubleEcho: isDouble || isPerfect,
      };
      this.dashCountRun = (this.dashCountRun || 0) + 1;
      // Quantum: first dash longer ghost life
      if (this.dashCountRun === 1 && !isPerfect) {
        extra = { ...extra, life: (extra.life || 1) * ECHO_LEAP.firstDashLifeMul };
      }
      if (isPerfect) {
        this.justPerfectFlag = true;
        this.perfectsThisRun = (this.perfectsThisRun || 0) + 1;
        this.message = CREATIVE_FTUE.perfectPayoff;
        trackTierS("perfect_landed");
        try {
          const m = registerPerfect(loadMastery());
          this.masteryTitle = m.title;
          this.addFloater(this.px, this.py - 56, m.title.toUpperCase(), "#fbbf24", 1.0);
          const relay = packageRelayFromRun({
            perfects: this.perfectsThisRun,
            stage: this.stage,
            kills: this.killCount || 0,
          });
          saveSpecterRelay(relay);
          trackMega("perfect_relay_seed");
        } catch { /* */ }
        const offs = perfectDashGhostOffsets(dir.x || this.facing.x, dir.y || this.facing.y);
        for (const o of offs) {
          this.echoGhosts.push(
            spawnEchoGhost(this.px + o.ox, this.py + o.oy, o.fx, o.fy, wcol, extra),
          );
        }
        this.message = PERFECT_DASH.label;
        this.addTrauma(0.45);
        addZoomPunch(this.juice, 0.12);
        this.addFloater(this.px, this.py - 56, "PERFECT DASH", wcol, 1.4);
        this.perfectDashFlash = 0.55;
        this.player.invuln = Math.max(this.player.invuln, PLAYER_BASE.dashInvuln + PERFECT_DASH.invulnBonus);
        this.cinemaReel = cinemaPush(this.cinemaReel, { kind: "perfect", x: this.px, y: this.py, label: "PERFECT", color: wcol });
        trackDemand("perfect_dash", { stage: this.stage });
        this.burst(this.px, this.py, wcol, 36, "spark");
      } else {
      this.echoGhosts.push(
        spawnEchoGhost(this.px, this.py, dir.x || this.facing.x, dir.y || this.facing.y, wcol, extra),
      );
      this.cinemaReel = cinemaPush(this.cinemaReel, { kind: "dash", x: this.px, y: this.py, color: wcol });
      }
      if (this.dashCountRun === 1 && !isPerfect) {
        this.message = ECHO_LEAP.firstDashMsg;
        this.addTrauma(0.2);
        addZoomPunch(this.juice, 0.07);
        this.addFloater(this.px, this.py - 48, "FIRST ECHO", wcol, 1.2);
        trackLeap("first_echo", { stage: this.stage });
      }
      try {
        if (isDouble) {
          if (this.feel) this.feel.teachEcho = false;
          this.echoGhosts.push(
            spawnEchoGhost(
              this.px - (dir.x || 0) * 18,
              this.py - (dir.y || 0) * 18,
              dir.x || this.facing.x,
              dir.y || this.facing.y,
              wcol,
              extra,
            ),
          );
        }
      } catch { /* */ }
      try {
        this.addFloater(this.px, this.py - 36, `ECHO ${vfx.label}${mLv > 0 ? ` M${mLv}` : ""}`, wcol, 0.55);
      } catch { /* */ }
      while (this.echoGhosts.length > 4) this.echoGhosts.shift();
      this.meta = { ...this.meta, echoDashCount: (this.meta.echoDashCount || 0) + 1 };
      this.echoWindowTimer = 1.35;
      this.echoKillsWindow = 0;

      // P0 FTUE #26/#29 — teach Echo on first dash
      if (this.ftueStep === "fight" || this.ftueStep === "draft" || this.ftueStep === "portal") {
        this.ftueStep = "echo";
        this.message = "ECHO LIVE · ghost shoots";
      } else if (this.ftueStep === "echo") {
        this.ftueStep = "done";
        this.meta = { ...this.meta, tutorialDone: true };
      }
      try {
        (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("echo_use", {
          stage: this.stage,
          weapon: String(this.meta.weapon),
        });
      } catch { /* */ }
      if ((this.meta.echoDashCount || 0) >= 5 && !(this.meta.pilotScars || []).includes("scar_echo")) {
        this.meta = addPilotScar(this.meta, "scar_echo");
        saveMeta(this.meta);
      }
    } catch { /* */ }
    this.player.dashLeft = PLAYER_BASE.dashDuration;
    this.player.dashCd = PLAYER_BASE.dashCooldown;
    this.facing = { ...dir };
    this.player.invuln = Math.max(this.player.invuln, PLAYER_BASE.dashInvuln);
    const ang = Math.atan2(dir.y, dir.x);
    for (let i = 0; i < 6; i++) spawnAfterimage(this.juice, this.px - dir.x * i * 10, this.py - dir.y * i * 10, ang);
    // S2: strong spawn flash
    this.burst(this.px, this.py, "#e0f2fe", 22, "spark");
    this.burst(this.px, this.py, "#5cf2ff", 18, "spark");
    try { addZoomPunch(this.juice, 0.04); addHitStop(this.juice, 0.02); } catch { /* */ }
    sfx.dash();
    this.markHud();
  }

  /** Mid-run: cycle owned weapons (Q / button). Rebuilds combat stats safely. */
  tryCycleWeapon(dir = 1): boolean {
    if (this.phase !== "playing" && this.phase !== "clear" && this.phase !== "treasure") {
      return false;
    }
    // P0: short swap lock so weapon identity can be read
    if (this.weaponSwapAnim > 0.55) {
      return false;
    }
    const list = this.meta.unlockedWeapons?.length
      ? this.meta.unlockedWeapons
      : (["pulse_rail"] as WeaponId[]);
    if (list.length < 2) {
      this.message = "ONLY 1 WEAPON · unlock more in Shop";
      this.markHud();
      return false;
    }
    const cur = list.indexOf(this.meta.weapon);
    const next = list[(cur + (dir >= 0 ? 1 : list.length - 1)) % list.length]!;
    this.swapWeaponInRun(next);
    return true;
  }

  /** Equip a specific unlocked weapon mid-run */
  swapWeaponInRun(id: WeaponId): boolean {
    if (!this.meta.unlockedWeapons.includes(id) && id !== "pulse_rail") return false;
    if (this.meta.weapon === id) return false;
    const prevHp = this.player.hp;
    const prevMax = this.player.maxHp;
    const ratio = prevMax > 0 ? prevHp / prevMax : 1;
    const keep = {
      xp: this.player.xp,
      level: this.player.level,
      coins: this.player.coins,
      invuln: this.player.invuln,
      dashCd: this.player.dashCd,
      dashLeft: this.player.dashLeft,
      medkits: this.player.medkits ?? 0,
      medkitCd: this.player.medkitCd ?? 0,
      shield: this.player.shield,
    };
    // rebuild: hangar base → abilities → weapon
    let p = createBasePlayer(this.meta.upgrades);
    for (const [abId, stacks] of this.owned) {
      for (let i = 0; i < stacks; i++) p = applyAbility(p, abId);
    }
    // re-apply evo effects lightly via progress if needed — abilities only for now
    p = applyWeaponToPlayer(p, id, this.masteryLevelFor(id));
    p.xp = keep.xp;
    p.level = keep.level;
    p.coins = keep.coins;
    p.invuln = keep.invuln;
    p.dashCd = keep.dashCd;
    p.dashLeft = keep.dashLeft;
    p.medkits = keep.medkits;
    p.medkitCd = keep.medkitCd;
    p.shield = keep.shield;
    p.hp = Math.max(1, Math.round(p.maxHp * ratio));
    this.player = p;
    this.meta = equipWeapon(this.meta, id);
    this.rebuildOrbits();
    this.fireCd = 0.12;
    try {
      trackWeaponSwap({ weapon: id, stage: this.stage, mastery: this.masteryLevelFor(id) });
    } catch { /* */ }
    const wname = WEAPON_DEFS[id]?.name ?? id;
    const traits = (WEAPON_DEFS[id]?.traits ?? []).slice(0, 2).join(" · ");
    this.message = traits ? `⚔ ${wname} · ${traits}` : `⚔ ${wname}`;
    this.weaponSwapAnim = SL_P0.weaponSwapBannerSec;
    try {
      const mode = modeForWeapon(this.meta.weapon);
      const j = weaponSwapJuice(mode.verb, WEAPON_DEFS[this.meta.weapon]?.color || "#5cf2ff");
      this.addFloater(this.px, this.py - 48, j.text, j.color, 0.9);
      if (this.feel) this.feel.teachMode = false;
      // S3: first mode teach of run
      if (!this.modeTeachShown) {
        this.modeTeachShown = true;
        const t = modeTeachBanner(mode.verb, mode.tag);
        this.modeTeachTitle = t.title;
        this.modeTeachBlurb = t.blurb;
        this.modeTeachT = 1.35;
        this.message = t.title;
        try {
          (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("mode_swap", {
            weapon: String(this.meta.weapon),
            verb: mode.verb,
            stage: this.stage,
          });
        } catch { /* */ }
      }
    } catch { /* */ }
    this.weaponSwapColor = WEAPON_DEFS[id]?.color ?? "#2de2e6";
    this.addFloater(this.px, this.py - 44, wname, this.weaponSwapColor, 1.1);
    this.burst(this.px, this.py, this.weaponSwapColor, 18, "spark");
    this.fx.fountain(this.px, this.py - 8, this.weaponSwapColor, 10);
    addZoomPunch(this.juice, 0.06);
    this.addTrauma(0.12);
    sfx.levelUp();
    this.markHud();
    return true;
  }

  /** Mid-run consumable heal */
  tryUseMedkit(): boolean {
    if (this.phase !== "playing" && this.phase !== "clear") return false;
    // C13 medkit double-tap guard uses existing cd floor
    if ((this.player.medkitCd ?? 0) > 0) {
      this.message = "MEDKIT COOLING…";
      this.markHud();
      return false;
    }
    if ((this.player.medkits ?? 0) <= 0) {
      this.message = "NO MEDKITS · pick up hearts";
      this.markHud();
      return false;
    }
    if (this.player.hp >= this.player.maxHp) {
      this.message = "HP FULL";
      this.markHud();
      return false;
    }
    this.player.medkits -= 1;
    const heal = Math.round(this.player.maxHp * 0.4);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.player.medkitCd = Math.max(2.5, (C20.medkitGuardMs || 420) / 1000 + 2.0);
    this.player.invuln = Math.max(this.player.invuln, 0.35);
    this.healAnim = 1;
    this.addFloater(this.px, this.py - 28, `+${heal} HP`, "#3dff9a", 1.2);
    this.burst(this.px, this.py, "#3dff9a", 22, "spark");
    this.fx.fountain(this.px, this.py - 6, "#86efac", 12);
    this.fx.fountain(this.px, this.py - 10, "#3dff9a", 8, 1.0, 40, 100);
    addZoomPunch(this.juice, 0.05);
    this.message = `MEDKIT · ${this.player.medkits} left`;
    sfx.pickup();
    this.markHud();
    return true;
  }

  beginStage(
    stage: number,
    opts?: {
      forceBoss?: boolean;
      forceTreasure?: boolean;
      forceElite?: boolean;
      /** Build room for pick_start without combat (no gray empty frame) */
      preview?: boolean;
    },
  ) {
    this.stage = stage;
    const ch = chapterForStage(stage);
    this.chapter = ch.id;
    this.phase = opts?.preview ? "pick_start" : "playing";
    try {
      if (!opts?.preview) {
        const teach = stageTeachLine(this.stage, { dashed: this.dashCountRun > 0, kills: this.killCount });
        if (teach) this.message = teach;
        const art = artRoomForStage(this.stage);
        this.message = art.banner;
        try {
          const ease = earlyStagePressureMul(this.stage, this.meta.totalRuns || 0);
          this.horizonEaseLabel = ease.label;
          this.runEnemyHpMul = (this.runEnemyHpMul || 1) * ease.enemyHp;
          (this as { runEnemyDmgMul?: number }).runEnemyDmgMul = ease.enemyDmg;
          (this as { horizonMagnetMul?: number }).horizonMagnetMul = ease.magnet;
          if (this.stage <= 3) {
            this.message = `${art.banner} · ${ease.label}`;
          }
          trackHorizon("stage_ease", { stage: this.stage, hp: ease.enemyHp });
        } catch { /* */ }
        try {
          if (!opts?.preview && this.stage === 1) {
            const debt = consumeMemoryDebt();
            if (debt) {
              this.activeMemoryDebt = debt;
              this.message = `DEBT · ${debt.roomName}`;
              this.runEnemyHpMul = (this.runEnemyHpMul || 1) * debt.enemyMul;
              trackDemand("debt_room", { from: debt.fromStage });
            }
          }
        } catch { /* */ }
        (this as { artRoomEdge?: string }).artRoomEdge = art.edge;
        try { (this as { roomGround?: string }).roomGround = art.ground; } catch { /* */ }
      }
    } catch { /* */ }
    (this as GameEngine & { _stageOpts?: typeof opts })._stageOpts = opts;
    this.portalOpen = false;
    this.clearTimer = 0;
    this.chestClaimed = false;
    this.chestOpening = false;
    this.chestOpenAnim = 0;
    this.chestOpenSpawnedFx = false;
    this.coinsAtStageStart = this.player.coins;
    this.stageStartTime = this.time;
    this.difficulty.damageTakenStage = 0;

    // Scenario pick — novelty + boss/treasure anchors + top-algo A²/emo
    let scenario = pickScenario(
      stage,
      this.runSeed,
      this.recentScenarios,
      weeklyScenarioBias(),
    );
    // Build fingerprint bias + emo + novelty floor (skip pure boss/treasure anchors)
    try {
      const fpBias = compileRoomBias(this.fingerprint);
      const isAnchor = stage % 5 === 0 || (stage > 1 && stage % 3 === 0);
      if (!isAnchor) {
        const enforced = enforceNoveltyFloor({
          layout: (scenario.layout as any) || "pillars",
          scenario,
          recentLayouts: this.recentLayouts,
          recentScenarios: this.recentScenarios,
          fpBias,
          emo: this.emo,
          stage,
        });
        scenario = enforced.scenario;
        this.algoNovelty = enforced.novelty;
        this.algoReason = enforced.reason;
        if (enforced.forced && enforced.reason) {
          this.algoBanner = enforced.reason.startsWith("emo")
            ? this.emo.banner || enforced.reason
            : `A² · ${enforced.reason}`;
          this.algoBannerColor = this.emo.color || "#5cf2ff";
        }
        // stash preferred layout override
        (this as any)._algoLayoutOverride = enforced.layout;
      } else {
        (this as any)._algoLayoutOverride = null;
        this.algoReason = "";
      }
    } catch {
      (this as any)._algoLayoutOverride = null;
    }
    this.currentScenario = scenario;
    try {
      trackScenarioEnter({
        stage: this.stage,
        scenario_id: scenario?.id ?? "standard",
        scenario_title: scenario?.title ?? "",
        is_boss: scenario?.isBoss ? 1 : 0,
        is_treasure: scenario?.isTreasure ? 1 : 0,
      });
    } catch { /* */ }

    this.recentScenarios = [...this.recentScenarios.slice(-4), scenario.id];
    this.stagePlayerDmgMul =
      (scenario.playerDmgMul ?? 1) *
      earlyStagePlayerDmgMul(stage) *
      (this.runPlayerDmgMul || 1);
    const earlyTaken = stage <= 2 ? DIFFICULTY.earlyTakenMul : stage <= 4 ? 1.02 : 1.05;
    this.stageTakenMul = (scenario.playerTakenMul ?? 1) * earlyTaken * (this.runEnemyHpMul > 0 && this.runEnemyHpMul < 1 ? 0.95 : 1);
    // C1: spike soft — stages 8+ less oneshot chains
    if (stage >= 8) this.stageTakenMul *= 0.88;
    if (stage >= 10) this.stageTakenMul *= 0.92;
    // Emotional state soft modifiers
    this.stageTakenMul *= this.emo.takenMul || 1;
    this.stageTakenMul *= earlyStageIncomingMul(stage);
    this.stageTakenMul *= S20_FX.midRunIncoming(stage);

    this.stagePlayerDmgMul *= this.emo.dmgMul || 1;
    this.stagePlayerDmgMul *= sprintCPlayerDmgMul(stage);
    try {
      if (!this.feel) this.feel = createFeelRuntime(this.meta);
      this.modeTeachShown = false;
      this.modeTeachT = 0;
      const fe = frontEnemyMul(this.feel.frontId);
      this.stageTakenMul *= fe.dmg;
      // stash for spawn
      (this as any)._frontEnemyHp = fe.hp;
      (this as any)._frontEnemySpd = fe.speed;
      this.fogVisionMul = this.feel.fogMul;
    } catch { /* */ }
    this.damageTakenThisStage = 0;
    this.damageDealtThisStage = 0;
    this.dashesThisStage = 0;
    this.stageDashes = 0;
    this.stageStartedAt = this.time;
    this.echoGhosts = [];
    this.weaponShotCount = 0;
    // R2 + R1 reactors at stage start
    try {
      this.threatBudget = computeThreatBudget({
        baseMul: this.difficulty.mul,
        live: {
          stage,
          damageTakenStage: 0,
          damageDealtStage: 0,
          stageTime: 0,
          dashes: 0,
          playerHpRatio: this.player.hp / Math.max(1, this.player.maxHp),
        },
      });
      this.threatLabel = this.threatBudget.label;
      this.stagePlan = memoryDirectorPlan({
        stage,
        meta: this.meta,
        lastDeathKiller: this.deathKiller,
        runSeed: this.runSeed,
      });
      try {
        this.styleProfile = loadStyleProfile() || this.styleProfile;
        if (this.styleProfile) {
          this.stagePlan = applyStyleToPlan(this.stagePlan, this.styleProfile.style);
          this.styleLabel = this.styleProfile.style;
        }
        const aff = weaponAffinity(String(this.meta.weapon || ""));
        this.weaponTip = aff.tip;
      } catch { /* */ }
      this.memoryTitle = this.stagePlan.title;
      this.memoryBlurb = this.stagePlan.blurb;
      this.memoryAccent = this.stagePlan.accent;
      // Deep10 P4 quiet room + P6 coach + P8 whisper + P3 mood
      try {
        this.quietRoom = shouldQuietRoom(stage, this.runSeed);
        if (this.quietRoom) {
          this.silenceBeat = triggerSilence(this.silenceBeat, "drama", QUIET_ROOM.silenceSec);
          this.message = QUIET_ROOM.banner;
          this.hudJuice = requestHudJuice(this.hudJuice, "banner", QUIET_ROOM.banner, 1.6, 3);
          this.addFloater(this.px, this.py - 40, QUIET_ROOM.banner, "#e0f2fe", 1.3);
        }
        if (this.styleProfile && shouldShowStyleCoach(this.styleProfile.style)) {
          this.styleCoach = styleCoachLine(this.styleProfile.style);
          this.styleCoachT = 4.5;
          this.hudJuice = requestHudJuice(this.hudJuice, "banner", this.styleCoach, 4.0, 2);
          markStyleCoach(this.styleProfile.style);
        }
        this.threatWhisperLine = threatWhisper(this.threatLabel, this.threatBudget?.form ?? 0);
        this.moodRingLine = moodRingHudLine(weaponMoodRing(String(this.meta.weapon || ""), this.time));
      } catch { /* */ }
    } catch { /* */ }
    if (this.emo.banner) {
      this.algoBanner = this.emo.banner;
      this.algoBannerColor = this.emo.color;
    }

    const stageOpts = (this as GameEngine & { _stageOpts?: { forceBoss?: boolean; forceTreasure?: boolean; forceElite?: boolean } })._stageOpts;
    const isTreasure = !!scenario.isTreasure || isTreasureStage(stage) || !!stageOpts?.forceTreasure;
    const forceBoss = !!stageOpts?.forceBoss;
    this.buildRoom(stage, isTreasure, scenario);
    this.px = this.room.w / 2;
    this.py = this.room.h * 0.78;
    this.facing = { x: 0, y: -1 };
    this.bullets = [];
    this.pickups = [];
    this.floaters = [];
    this.fx.clear();
    this.rebuildOrbits();
    this.supplies = [];
    this.offerCoins = 0;

    // Lock camera to arena center immediately (static map)
    this.cam.x = this.room.w * 0.5;
    this.cam.y = this.room.h * 0.5;
    if (!opts?.preview) {
      this.scenarioIntroT = 1.35;
      this.storyChip = storyChipForStage(stage);
      const card = chapterCardForStage(stage);
      this.chapterCardName = card.name;
      this.chapterCardBiome = card.biome;
      this.chapterCardBlurb = card.blurb;
      this.chapterCardAccent = card.accent;
      if (isChapterStart(stage)) {
        this.chapterCardT = 1.6;
      } else {
        this.chapterCardT = 0;
      }
      const isBossRoom = scenario.isBoss || stage % 5 === 0;
      if (isBossRoom) {
        const bid = this.currentBossId || bossForStage(stage).id;
        this.currentBossId = bid;
        const counter = bossPersonalCounter(bid, this.meta);
        const card = bossCardFromCounter(counter);
        this.bossCardT = 2.4;
        this.bossCardName = card.name;
        this.bossCardTitle = card.title;
        this.bossCardLine = card.line;
        this.bossCardAccent = card.accent;
        this.bossCardPhases = card.phases;
        this.bossCardPersonal = card.personal;
        const sig = BOSS_SIGNATURE[bid];
        if (sig) {
          this.bossCardLine = `${sig.phase} · ${card.line}`;
          this.bossCardPersonal = `${sig.line} — ${card.personal}`;
          try {
            (this as any).audioMotif = sig.sfx;
          } catch { /* */ }
        }
      } else {
        this.bossCardT = 0;
        this.bossCardName = "";
        this.bossCardPersonal = "";
      }
    }
    if (!opts?.preview && this.currentScenario?.id === "last_stand_drill") {
      this.player.hp = Math.max(1, Math.round(this.player.maxHp * 0.45));
    }

    if (!opts?.preview && stage === 1) {
      this.message = "DASH = ECHO · weapons have MODES";
      this.first60Coach = "DASH · leave an ECHO that shoots";
    }
    if (opts?.preview) {
      // Show the real stage map under loadout draft — no enemies yet
      this.enemies = [];
      this.bullets = [];
      this.pickups = [];
      this.message = "CHOOSE START POWER";
      this.phase = "pick_start";
      this.markHud();
      return;
    }

    if (isTreasure) {
      this.message = this.storyChip || "✦ TREASURE · clear guards · open chest";
      this.spawnTreasure();
      // C1: chest guardians — room never feels empty / AFK
      {
        const gx = this.room.w / 2;
        const gy = this.room.h * 0.38;
        for (const [dx, kind] of [[-90, "runner"], [90, "shooter"]] as const) {
          const g = this.spawnEnemy(kind, gx + dx, gy, false, false);
          g.hp = g.maxHp = Math.round(28 + stage * 4);
          g.damage = Math.max(6, Math.round(g.damage * 0.7));
          g.speed *= 0.85;
          this.enemies.push(g);
        }
        this.addFloater(gx, gy - 40, "GUARDS!", "#ff8a3d", 1.1);
      }
      this.phase = "playing"; // fight then open (treasure phase when clear)
      this.clearTimer = 0;
      this.treasureHintT = SL_P0.treasureHintSec;
      this.px = this.room.w / 2;
      this.py = this.room.h * SL_P0.treasureSpawnYFrac;
      this.addFloater(this.room.w / 2, this.room.h * 0.5, "OPEN THE CHEST", "#ffd166", 1.35);
      this.burst(this.room.w / 2, this.room.h * SL_P0.treasureChestYFrac, "#ffd166", 12);
      // stash flag: when enemies dead → treasure phase
      (this as { _treasurePending?: boolean })._treasurePending = true;
    } else {
      this.message = this.storyChip
        ? `${this.storyChip} · ${scenarioMessage(scenario, stage)}`
        : scenarioMessage(scenario, stage);
      this.spawnWave(stage, scenario, {
        forceBoss,
        forceElite:
          !!stageOpts?.forceElite ||
          !!this.emo.forceElite ||
          scenario.id === "twin_rulers" ||
          scenario.id === "elite_gauntlet",
      });
      if (scenario.isBoss || isBossStage(stage) || forceBoss) {
        this.phase = "boss_intro";
        try {
          const bt = bossTeachForced(this.stage, true);
          if (bt.force) {
            this.bossTeachTip = bt.tele;
            this.message = bt.title;
            markBossTeachSeen();
          }
        } catch { /* */ }
        this.clearTimer = STAGE_RULES.bossIntroSeconds;
        this.bossFightStartedAt = this.time;
        // P0: fair boss entry — soft heal if drained
        {
          const prep = bossEnterHealAmount(this.player.hp, this.player.maxHp);
          if (prep.healed > 0) {
            this.player.hp = prep.hp;
            this.addFloater(this.px, this.py - 40, `+${prep.healed} HP`, "#3dff9a", 1.2);
            this.burst(this.px, this.py, "#3dff9a", 16);
            if (prep.message) this.message = prep.message;
            try { haptic("success"); } catch { /* */ }
          }
          if (prep.grantMedkit) {
            this.player.medkits = (this.player.medkits ?? 0) + 1;
            this.addFloater(this.px, this.py - 56, "+1 MEDKIT", "#3dff9a", 1.05);
          }
        }
        setMusicMode("boss");
        setMusicIntensity(0.55);
        sfx.boss();
        {
          const bid = this.currentBossId ?? bossForStage(stage).id;
          this.currentBossId = bid;
          try {
            const teach = bossSignatureTeach(bid);
            this.bossTeachIcons = teach.icons;
            this.bossTeachTip = teach.silentLine;
            // ensure at least ~1.2s silent teach window
            this.clearTimer = Math.max(this.clearTimer, teach.holdSec + 0.35);
          } catch { /* */ }
          kpiOnBossIntro(stage, bid);
          try { playBossStinger(); } catch { /* */ }
          this.silenceBeat = triggerSilence(this.silenceBeat, "boss", 1.2);
          this.dramaState = pushDrama(this.dramaState, { kind: "boss_teach", t: this.time });
          try { setMusicIntensity(silenceMusicIntensity(this.silenceBeat, 0.55)); } catch { /* */ }
          track(AnalyticsEvents.BOSS_INTRO, { stage, scenario: scenario.id, boss_id: bid });
          // Phase 1 FTUE funnel: first boss = tutorial complete
          if (this.ftueStep !== "none" && this.ftueStep !== "done") {
            this.ftueStep = "done";
            this.meta = { ...this.meta, tutorialDone: true };
            saveMeta(this.meta);
            track(AnalyticsEvents.TUTORIAL_COMPLETE, { stage, boss_id: bid });
          }
        }
      } else {
        setMusicMode("combat");
        setMusicIntensity(Math.min(1, 0.2 + stage * 0.04));
      }
    }
    // P2 rogue room flavor
    const rogueId = rogueEventForStage(stage);
    const rogue = getRogueEvent(rogueId);
    if (rogue && !scenario.isBoss) {
      if (rogue.healPct) {
        this.player.hp = Math.min(
          this.player.maxHp,
          this.player.hp + Math.round(this.player.maxHp * rogue.healPct),
        );
      }
      if (rogue.coinReward) {
        this.player.coins += rogue.coinReward;
      }
      // Don't clobber elite threat banner message (P0/P1)
      if (this.eliteBannerT <= 0 && !this.enemies.some((x) => x.isElite && x.alive)) {
        this.message = rogue.title;
      } else if (rogue.eliteBias) {
        // Avoid "ELITE CHALLENGE · ELITE CHALLENGE"
        if (!/ELITE/i.test(this.message || "")) {
          this.message = rogue.title;
        }
      }
    }
    track(AnalyticsEvents.STAGE_ENTER, {
      stage,
      chapter: this.chapter,
      treasure: isTreasure ? 1 : 0,
      boss: scenario.isBoss || isBossStage(stage) || forceBoss ? 1 : 0,
      scenario: scenario.id,
      difficulty: Number(this.difficulty.mul.toFixed(2)),
    });
    if (this.ftueStep === "move" && stage === 1) {
      this.message = FTUE_COPY.move.en;
    } else if (this.ftueStep === "fight" && stage === 1) {
      this.message = FTUE_COPY.fight.en;
    }
    this.markHud();
  }

  private buildRoom(stage: number, treasure: boolean, scenario?: ScenarioDef | null) {
    const w = ROOM.width;
    const h = ROOM.height;
    const t = ROOM.wallThickness;
    const theme = chapterForStage(stage).theme;
    const sc = scenario ?? this.currentScenario;
    let layout = layoutForStage(stage, sc?.layout, treasure);
    const layOver = (this as any)._algoLayoutOverride as string | null | undefined;
    try {
      if (!this.feel) this.feel = createFeelRuntime(this.meta);
      this.modeTeachShown = false;
      this.modeTeachT = 0;
      if (!treasure && stage % 5 !== 0) {
        layout = pickFrontLayout(
          this.feel.frontId,
          stage,
          this.recentLayouts,
          layOver || null,
        ) as any;
      } else if (layOver && !treasure && stage % 5 !== 0) {
        layout = layOver as any;
      }
    } catch {
      if (layOver && !treasure && stage % 5 !== 0) layout = layOver as any;
    }
    this.recentLayouts = [...this.recentLayouts.slice(-5), layout];
    try {
      this.meta = rememberLayout(this.meta, layout);
    } catch { /* */ }
    const rng = mulberry32(this.runSeed + stage * 131 + daySeed());
    const walls = layoutWalls(layout as any, w, h, t, rng);

    const spawns: Vec2[] = [];
    const ambush = sc?.id === "ambush";
    for (let i = 0; i < 16; i++) {
      const yBias = ambush ? 0.35 + rng() * 0.4 : 0.52;
      spawns.push({
        x: 90 + rng() * (w - 180),
        y: 90 + rng() * (h * yBias),
      });
    }
    // Cover points near walls for sniper/kite AI
    const coverPoints: { x: number; y: number }[] = [];
    for (const wall of walls) {
      if (coverPoints.length >= 8) break;
      // mid-edge of wall facing arena center
      const cx = wall.x + wall.w / 2;
      const cy = wall.y + wall.h / 2;
      const toward = { x: w / 2 - cx, y: h / 2 - cy };
      const len = Math.hypot(toward.x, toward.y) || 1;
      coverPoints.push({
        x: clamp(cx + (toward.x / len) * 28, 50, w - 50),
        y: clamp(cy + (toward.y / len) * 28, 50, h - 50),
      });
    }
    if (coverPoints.length < 3) {
      coverPoints.push({ x: 80, y: 120 }, { x: w - 80, y: 120 }, { x: 80, y: h - 140 }, { x: w - 80, y: h - 140 });
    }
    // Sprint 5: destructible half/full cover
    const covers: CoverProp[] = coverPoints.map((pt, i) => {
      const { kind, height } = kindForBiome(theme, i);
      return makeCover(pt.x, pt.y, kind, height, i);
    });
    const coverWalls = coverWallsFrom(covers);
    this.room = {
      walls,
      spawns,
      portal: { x: w / 2, y: 95 },
      w,
      h,
      theme,
      isTreasure: treasure,
      scenarioId: sc?.id,
      scenarioTitle: sc?.title,
      scenarioColor: sc?.color,
      layoutId: layout,
      coverPoints,
      coverWalls,
      covers,
    };
    this.wallHash.rebuild(allSolidWalls(this.room), w, h);
    this.enemyHash.configure(0, 0, w, h);
    try {
      this.algoGhosts = ghostsForStage(stage, w, h, this.runSeed);
    } catch {
      this.algoGhosts = [];
    }
  }

  private spawnTreasure() {
    this.enemies = [];
    // Big world chest — opens only when hero walks close
    this.pickups.push({
      id: this.uid(),
      x: this.room.w / 2,
      y: this.room.h * 0.42,
      kind: "chest",
      value: 1,
      life: 999,
      alive: true,
      bob: 0,
    });
    // Decorative coin jar next to chest (visual only — not a separate claim)
    this.pickups.push({
      id: this.uid(),
      x: this.room.w / 2 + 52,
      y: this.room.h * 0.44,
      kind: "crystal",
      value: 0,
      life: 999,
      alive: true,
      bob: 1.2,
    });
  }


  /** Top5 #2 Memory Nemesis — shadow of your last death */
  private trySpawnMemoryNemesis() {
    try {
      const n = this.nemesisRef || loadNemesis();
      if (!shouldSpawnNemesis(this.stage, n, this.nemesisSpawned) || !n) return;
      if (this.stage % 5 === 0) return;
      this.nemesisSpawned = true;
      this.nemesisAlive = true;
      this.nemesisRef = n;
      const st = nemesisStats(n, this.stage);
      const sp = this.room?.spawns?.[0] || { x: (this.room?.w ?? 360) * 0.5, y: 200 };
      const e = this.spawnEnemy("runner", sp.x, sp.y, false, true);
      e.hp = e.maxHp = st.hp;
      e.damage = st.damage;
      e.speed = st.speed;
      (e as { isNemesis?: boolean }).isNemesis = true;
      e.archetypeColor = st.color;
      this.enemies.push(e);
      this.message = "MEMORY NEMESIS · defeat your past self";
      this.addFloater(e.x, e.y - 30, "NEMESIS", st.color, 1.5);
      try {
        (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("nemesis_spawn", {
          stage: this.stage,
          from: n.stage,
        });
      } catch { /* */ }
    } catch { /* */ }
  }

  private spawnEnemy(
    kind: EnemyKind,
    x: number,
    y: number,
    isBoss = false,
    isElite = false,
  ): Enemy {
    const scale = (1 + (this.stage - 1) * DIFFICULTY.hpPerStage) * midRunPressureMul(this.stage) * earlyStageHpMul(this.stage);
    const b = ENEMY_DEFS[kind] ?? ENEMY_DEFS.runner;
    const eliteFlag = !isBoss && (isElite || kind === "elite");
    // P1: mods only when truly elite
    const mod = eliteFlag
      ? pickEliteMod(this.stage, kind, { isElite: true, rng: () => Math.random() })
      : null;
    let hp = Math.round(b.hp * scale * (isBoss ? 1.4 : 1) * (eliteFlag ? 1.7 : 1));
    hp = applyEliteModHp(hp, mod);
    const frontHp = (this as any)._frontEnemyHp as number | undefined;
    const frontSpd = (this as any)._frontEnemySpd as number | undefined;
    if (frontHp && frontHp !== 1) hp = Math.round(hp * frontHp);
    hp = Math.round(hp * sprintCEnemyHpMul(this.stage));
    const speedMul = (eliteFlag ? 1.1 : 1) * (mod?.speedMul ?? 1) * (frontSpd || 1);
    const dmgMul = (eliteFlag ? ELITE_COMBAT.bodyDmgMul : 1) * (mod?.dmgMul ?? 1);
    const regen = eliteFlag ? eliteRegenPerSec(hp, mod) : 0;
    // Teach stage: first elite softer hits
    const teachSoft =
      eliteFlag && this.stage === DIFFICULTY.eliteTeachStage
        ? ELITE_COMBAT.teachDmgMul
        : 1;
    let bodyDmg = Math.round(
      b.damage * (1 + this.stage * DIFFICULTY.dmgPerStage) * dmgMul * teachSoft,
    );
    if (eliteFlag) {
      // Soft-cap vs current player maxHP so contact never one-shots fair builds
      const refHp = Math.max(100, this.player?.maxHp ?? PLAYER_BASE.maxHp);
      bodyDmg = clampEliteHit(bodyDmg, refHp);
    }
    // C1 archetype
    let arch: (typeof ARCHETYPES)[keyof typeof ARCHETYPES] | null = null;
    let speedMul2 = speedMul;
    try {
      if (!isBoss) {
        const front = (this.meta as { selectedFront?: string }).selectedFront;
        const archId = pickArchetype(this.stage, front);
        if (archId) {
          arch = ARCHETYPES[archId];
          hp = Math.round(hp * arch.hpMul);
          bodyDmg = Math.round(bodyDmg * arch.dmgMul);
          speedMul2 *= arch.speedMul;
        }
      }
    } catch { /* */ }
    // R2 threat budget (clamped)
    try {
      const tb = this.threatBudget || computeThreatBudget({ baseMul: this.difficulty.mul });
      this.threatBudget = tb;
      hp = Math.round(hp * tb.hpMul);
      bodyDmg = Math.round(bodyDmg * tb.dmgMul);
    } catch { /* */ }
    return {
      id: this.uid(),
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      damage: bodyDmg,
      speed: b.speed * speedMul2,
      radius: b.radius * (eliteFlag ? 1.12 : 1) * (arch?.frontalShield ? 1.08 : 1),
      shootCd: 0.35 + Math.random() * 0.55,
      flash: 0,
      freezeT: 0,
      poisonT: 0,
      poisonDps: 0,
      blazeT: 0,
      blazeDps: 0,
      alive: true,
      isBoss,
      isElite: eliteFlag,
      eliteModId: mod?.id,
      eliteModLabel: mod?.label,
      eliteModColor: mod?.color || eliteIconFor(mod?.id).color,
      eliteIcon: eliteIconFor(mod?.id).icon,
      eliteIconShort: eliteIconFor(mod?.id).short,
      eliteRegen: regen || undefined,
      eliteArmor: mod?.damageResist,
      eliteTelegraph: mod?.telegraph || (arch ? "focus" : undefined),
      archetypeId: arch?.id,
      archetypeLabel: arch?.label,
      archetypeColor: arch?.color,
      frontalShield: arch?.frontalShield,
      lobShots: arch?.lobShots,
      leechOnHit: arch?.leechOnHit,
      eliteSplit: arch?.splitOnDeath ? 2 : mod?.splitOnDeath ? 2 : undefined,
      phase: 0,
      dashCd: kind === "assassin" ? 0.4 + Math.random() : 0,
      windup: eliteFlag
        ? ELITE_TELE[(mod?.id as keyof typeof ELITE_TELE) || "default"] || ELITE_TELE.default
        : arch
          ? arch.teleSec
          : 0,
      weaponTag: b.weapon,
      animT: Math.random() * 10,
      walkCycle: 0,
      face: -Math.PI / 2,
      atkTele: 0,
      dashAnim: 0,
      squash: 0,
      moveSpd: 0,
      prevX: x,
      prevY: y,
      muzzle: 0,
      action: "idle",
    };
  }

  private spawnWave(stage: number, scenario?: ScenarioDef | null, waveOpts?: { forceBoss?: boolean; forceElite?: boolean }) {
    this.enemies = [];
    this.eliteBannerT = 0;
    const sc = scenario ?? this.currentScenario ?? pickScenario(stage, this.runSeed, this.recentScenarios);
    const diff =
      this.difficulty.mul *
      earlyStageEnemyMul(stage) *
      (this.runEnemyHpMul || 1);
    const rng = mulberry32(this.runSeed ^ (stage * 7919));

    if (sc.isBoss || stage % 5 === 0 || waveOpts?.forceBoss) {
      const enc = spawnBossEncounter(stage, this.room, sc, diff, rng, (k, x, y, isBoss, isElite) => this.spawnEnemy(k, x, y, isBoss, isElite));
      this.enemies.push(enc.boss, ...enc.escorts);
      this.message = enc.identity.introLine;
      this.currentBossId = enc.identity.id;
      return;
    }

    // Stage 1: teach move+dash, but 2–3 hits to kill — not one-shot tutorial
    if (stage === 1) {
      const n = DIFFICULTY.s1Count;
      for (let i = 0; i < n; i++) {
        const x = 120 + i * ((this.room.w - 240) / Math.max(1, n - 1)) + (rng() - 0.5) * 12;
        const y = 360 + (i % 2) * 70 + (rng() - 0.5) * 20;
        const e = this.spawnEnemy(i === n - 1 ? "shooter" : "runner", x, y);
        e.hp = e.maxHp = Math.round(DIFFICULTY.s1Hp * (i === n - 1 ? 1.1 : 1) * diff);
        e.speed = DIFFICULTY.s1Speed * (i === n - 1 ? 0.7 : 1);
        e.damage = Math.max(8, Math.round(e.damage * DIFFICULTY.s1DmgMul * diff));
        this.enemies.push(e);
      }
      return;
    }
    // Stage 2: mixed pack (no free soft layout)
    if (stage === 2) {
      const pack: Array<"runner" | "shooter" | "swarmling"> = [
        "runner", "runner", "shooter", "runner", "swarmling", "shooter",
      ];
      for (let i = 0; i < pack.length; i++) {
        const s = this.room.spawns[i % this.room.spawns.length]!;
        const e = this.spawnEnemy(pack[i]!, s.x + (rng() - 0.5) * 40, s.y + (rng() - 0.5) * 40);
        e.hp = e.maxHp = Math.round(e.hp * diff * (sc.enemyHpMul || 1));
        e.damage = Math.round(e.damage * diff * (sc.enemyDmgMul || 1));
        e.speed *= (sc.enemySpeedMul || 1);
        this.enemies.push(e);
      }
      return;
    }

    // P0: elite room from hub forceElite OR rogue eliteBias
    const rogue = getRogueEvent(rogueEventForStage(stage));
    const eliteRoom = !!(waveOpts?.forceElite || rogue?.eliteBias);
    // P2: stage 4 always teaches first elite
    const teachElite = stage === DIFFICULTY.eliteTeachStage && !eliteRoom;

    let baseCount = Math.min(
      DIFFICULTY.countBase + Math.floor(stage * DIFFICULTY.countPerStage),
      DIFFICULTY.countCap,
    );
    if (eliteRoom) {
      // denser skill-check pack
      baseCount = Math.min(DIFFICULTY.countCap, Math.round(baseCount * 0.85) + 1);
    }
    const count = Math.max(3, Math.round(baseCount * (sc.enemyCountMul || 1) * earlyStageSpawnMul(this.stage)));
    let kinds = scenarioSpawnKinds(sc, stage, count, rng);
    // C1: never empty combat room
    if (!kinds.length) {
      kinds = pickWaveKinds(stage, Math.max(3, count));
    }
    while (kinds.length < Math.max(3, Math.min(count, 4))) {
      kinds.push(pickWaveKinds(stage, 1)[0] ?? "runner");
    }
    // C8: force at least 2 roles mid-run
    if (stage >= 3 && kinds.length >= 4) {
      const uniq = new Set(kinds);
      if (uniq.size < 2) {
        kinds[1] = stage >= 5 ? "sniper" : "shooter";
        kinds[2] = "runner";
      }
    }

    // Force elite-class kinds into pack for elite rooms
    if (eliteRoom) {
      const forceN = Math.min(2, count);
      for (let i = 0; i < forceN; i++) {
        kinds[i] = eliteRoomKinds(stage, rng);
      }
    }

    // Guaranteed elite flags (slots), then random promote mid-run
    let eliteSlots = eliteRoom ? Math.min(2, count) : teachElite ? 1 : 0;

    // R2 density + R1 director kind bias
    try {
      const tb = this.threatBudget;
      if (tb && tb.densityMul > 1.02 && kinds.length >= 3 && kinds.length < 14) {
        const extra = Math.min(2, Math.floor((tb.densityMul - 1) * 8));
        for (let n = 0; n < extra; n++) kinds.push(kinds[n % kinds.length]!);
      }
      if (tb && tb.eliteWeight > 1.05) {
        // soft promote one random non-swarm to elite candidate later via chance bump
        (this as any)._threatEliteBoost = tb.eliteWeight;
      } else (this as any)._threatEliteBoost = 1;
      const plan = this.stagePlan;
      if (plan && plan.focus !== "balanced" && this.stage > 2) {
        for (let i = 0; i < kinds.length; i++) {
          kinds[i] = directorPickKind(kinds as string[], plan, rng) as typeof kinds[number];
        }
      }
    } catch { /* */ }
    for (let i = 0; i < kinds.length; i++) {
      const s = this.room.spawns[i % this.room.spawns.length]!;
      let kind = kinds[i]!;
      let elite = kind === "elite";
      if (!elite && kind !== "swarmling" && eliteSlots > 0) {
        elite = true;
        eliteSlots -= 1;
      } else if (
        !elite &&
        kind !== "swarmling" &&
        stage >= DIFFICULTY.eliteFromStage &&
        rng() < DIFFICULTY.eliteChance * ((this as any)._threatEliteBoost || 1)
      ) {
        elite = true;
      }

      let x = s.x + (rng() - 0.5) * 50;
      let y = s.y + (rng() - 0.5) * 50;
      if (sc.id === "ambush") y = Math.min(this.room.h * 0.62, y + 80);
      if (Math.hypot(x - this.px, y - this.py) < 140) y = Math.min(y, this.room.h * 0.42);
      const e = this.spawnEnemy(kind, x, y, false, elite);
      let hpMul = diff * (sc.enemyHpMul || 1);
      let dmgMul = diff * (sc.enemyDmgMul || 1);
      // P0: elite room — tankier pack, controlled dmg (ELITE_COMBAT)
      if (eliteRoom) {
        hpMul *= e.isElite ? ELITE_COMBAT.roomEliteHpMul : ELITE_COMBAT.roomPackHpMul;
        dmgMul *= e.isElite ? ELITE_COMBAT.roomEliteDmgMul : ELITE_COMBAT.roomPackDmgMul;
      }
      e.hp = e.maxHp = Math.round(e.hp * hpMul);
      // recompute vamp regen after final maxHp
      if (e.isElite && e.eliteModId === "vampiric") {
        e.eliteRegen = Math.max(2, e.maxHp * 0.035);
      }
      e.damage = Math.round(e.damage * dmgMul);
      if (e.isElite) {
        e.damage = clampEliteHit(e.damage, Math.max(100, this.player.maxHp));
      }
      e.speed *= (sc.enemySpeedMul || 1) * (0.96 + diff * 0.04);
      this.enemies.push(e);
    }

    // Ensure teach/force slots filled if swarmling ate them
    const elites = this.enemies.filter((x) => x.isElite);
    const need = eliteRoom ? 2 : teachElite ? 1 : 0;
    if (elites.length < need) {
      for (const e of this.enemies) {
        if (elites.length >= need) break;
        if (e.isElite || e.kind === "swarmling") continue;
        e.isElite = true;
        e.hp = e.maxHp = Math.round(e.maxHp * 1.7);
        const mod = pickEliteMod(stage, e.kind, { isElite: true, rng });
        if (mod) {
          e.hp = e.maxHp = applyEliteModHp(e.hp, mod);
          e.eliteModId = mod.id;
          e.eliteModLabel = mod.label;
          e.eliteModColor = mod.color;
          e.eliteSplit = mod.splitOnDeath;
          e.eliteArmor = mod.damageResist;
          e.eliteTelegraph = mod.telegraph;
          e.eliteRegen = eliteRegenPerSec(e.maxHp, mod) || undefined;
          e.speed *= mod.speedMul;
          e.damage = Math.round(e.damage * mod.dmgMul);
          e.damage = clampEliteHit(e.damage, Math.max(100, this.player.maxHp));
        }
        e.radius *= 1.12;
        elites.push(e);
      }
    }

    // P1: elite banner + sting when any elite present
    if (this.enemies.some((x) => x.isElite)) {
      this.eliteBannerT = 1.35;
      this.silenceBeat = triggerSilence(this.silenceBeat, "elite", 0.95);
      try { setMusicIntensity(silenceMusicIntensity(this.silenceBeat, 0.35)); } catch { /* */ }
      this.addTrauma(COMP_LOOP.c4.eliteSpawnTrauma);
      try { addZoomPunch(this.juice, 0.06); haptic("heavy"); } catch { /* */ }
      this.markHud();
      const labels = [
        ...new Set(
          this.enemies
            .filter((x) => x.isElite && x.eliteModLabel)
            .map((x) => x.eliteModLabel!),
        ),
      ];
      this.message =
        eliteRoom
          ? `ELITE CHALLENGE${labels.length ? " · " + labels.join("/") : ""}`
          : teachElite
            ? "FIRST ELITE · focus fire · kite"
            : labels.length
              ? `ELITE · ${labels.join(" · ")}`
              : "ELITE ON FIELD";
      try {
        sfx.warn();
      } catch {
        /* */
      }
    }
    this.trySpawnMemoryNemesis();
  }

  setMoveInput(x: number, y: number) {
    const l = len(x, y);
    if (l < 0.12) {
      this.moveInput = { x: 0, y: 0 };
      return;
    }
    this.moveInput = { x: x / l, y: y / l };
    if (this.ftueStep === "move" && !this.ftueMoved && l >= 0.12) {
      this.ftueMoved = true;
      this.ftueStep = "fight";
      this.message = FTUE_COPY.fight.en;
      this.markHud();
    }
  }

  private addFloater(x: number, y: number, text: string, color: string, scale = 1) {
    this.floaters.push({
      id: this.uid(),
      x: x + (Math.random() - 0.5) * 10,
      y,
      text,
      color,
      life: 0.75,
      maxLife: 0.75,
      vy: -48 - Math.random() * 24,
      scale,
    });
  }

  private burst(
    x: number,
    y: number,
    color: string,
    n = 8,
    kind: Particle["kind"] = "spark",
  ) {
    this.fx.loadHint = this.enemies.length + this.bullets.length + (this.fx.count >> 1);
    this.fx.burst(x, y, color, n, kind);
  }

  private addTrauma(v: number) {
    addTrauma(this.juice, v);
  }

  private damagePlayer(amount: number, fromX: number, fromY: number, source = "foe") {
    if (this.player.invuln > 0 || this.phase !== "playing") return;
    this.lastHurtSource = source;
    if (this.player.shield > 0) {
      this.player.shield -= 1;
      this.player.invuln = 0.65;
      this.addTrauma(0.35);
      this.addFloater(this.px, this.py - 20, "SHIELD", "#7c5cff", 1.1);
      this.burst(this.px, this.py, "#7c5cff", 12);
      sfx.hit();
      this.markHud();
      return;
    }
    const taken = Math.max(1, Math.round(amount * this.stageTakenMul * assistTakenMul(this.meta)));
    this.player.hp -= taken;
    try {
      for (const en of this.enemies) {
        if (!en.alive || !en.leechOnHit) continue;
        if (Math.hypot(en.x - this.px, en.y - this.py) < 160) {
          en.hp = Math.min(en.maxHp, en.hp + Math.round(taken * 0.35));
          this.burst(en.x, en.y, en.archetypeColor || "#f472b6", 6, "spark");
          break;
        }
      }
    } catch { /* */ }
    this.damageTakenThisStage += taken;
    try {
      const hr = this.player.hp / Math.max(1, this.player.maxHp);
      if (hr > 0 && hr < 0.18) {
        this.dramaState = pushDrama(this.dramaState, { kind: "near_death", t: this.time, hpRatio: hr });
        this.dramaLabel = this.dramaState.lastLabel;
      }
    } catch { /* */ }
    if (
      this.player.hp > 0 &&
      this.player.hp < this.player.maxHp * 0.35 &&
      (this.meta?.bankMedkits ?? 0) > 0 &&
      !(this as { _medHint?: boolean })._medHint
    ) {
      (this as { _medHint?: boolean })._medHint = true;
      this.addFloater(this.px, this.py - 55, "TAP MEDKIT!", "#4ade80", 1.2);
      this.message = "Low HP · use medkit";
    }
    // Top5 #5 Second Wind draft
    if (
      shouldOfferSecondWind({
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        used: this.secondWindUsed,
        phase: this.phase,
      })
    ) {
      this.secondWindUsed = true;
      this.secondWindOpen = true;
      this.phase = "levelup";
      this.choices = this.buildChoices(LEVEL_POOL, 3, false);
      this.message = SECOND_WIND.banner + " · clutch pick";
      this.dramaState = pushDrama(this.dramaState, { kind: "second_wind", t: this.time });
      this.dramaLabel = this.dramaState.lastLabel;
      try {
        exhibitAlmost({
          kind: "second_wind",
          stage: this.stage,
          label: "SECOND WIND",
          detail: "Clutch under 15% HP",
          score: 72,
        });
        this.almostToast = "MUSEUM · SECOND WIND";
        this.almostToastT = 2.2;
            this.hudJuice = requestHudJuice(this.hudJuice, "toast", this.almostToast, 2.0, 2);
        bankRelic("SECOND WIND");
        this.reliquaryFlashT = 2.0;
      } catch { /* */ }
      this.addFloater(this.px, this.py - 48, "SECOND WIND", "#ffd166", 1.4);
      this.player.invuln = Math.max(this.player.invuln, 1.2);
      try {
        (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("second_wind_offer", {
          stage: this.stage,
          hp: this.player.hp,
        });
      } catch { /* */ }
    }
    this.difficulty.damageTakenStage += taken;
    this.player.invuln = 0.6;
    this.addTrauma(0.55);
    addHitStop(this.juice, 0.055);
    addPunch(this.juice, (this.px - fromX) * 0.02, (this.py - fromY) * 0.02);
    this.damageFlash = 0.28;
    this.combo = 0;
    this.addFloater(this.px, this.py - 18, `-${taken}`, "#ff4d6d", 1.15);
    this.burst(this.px, this.py, "#ff2d95", 14);
    sfx.hurt();

    // Thorns reflect
    if (this.player.thorns > 0) {
      const reflect = Math.round(taken * 0.4 * this.player.thorns);
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (dist(e.x, e.y, this.px, this.py) < e.radius + this.player.radius + 24) {
          e.hp -= reflect;
          e.flash = 0.12; e.squash = Math.max(e.squash ?? 0, 0.45);
          this.addFloater(e.x, e.y - 10, `-${reflect}`, "#a8ff60", 0.9);
          if (e.hp <= 0) this.killEnemy(e);
        }
      }
    }

    const d = norm(this.px - fromX, this.py - fromY);
    this.px += ((this as { _flowSpd?: number })._flowSpd || 1) * d.x * 20;
    this.py += d.y * 20;
    const p = resolveCircleWall(this.px, this.py, this.player.radius, allSolidWalls(this.room));
    this.px = p.x;
    this.py = p.y;
    if (this.player.hp <= 0) {
      if (!this.lastStandUsed) {
        this.lastStandUsed = true;
        this.player.hp = 1;
        this.player.invuln = (STAGE_RULES as { lastStandInvulnSeconds?: number }).lastStandInvulnSeconds ?? 1.85;
        this.message = "LAST STAND!";
        this.addFloater(this.px, this.py - 40, "LAST STAND", "#ffd166", 1.5);
        this.burst(this.px, this.py, "#ffd166", 28);
        try { addSlowMoPreset(this.juice, "lastStand"); } catch { /* */ }
        this.markHud();
        return;
      }
      this.player.hp = 0;
      this.deathKiller = killerLabel(this.lastHurtSource || "foe");
      try {
        this.threatBudget = recordStageDeathThreat({
          stage: this.stage,
          damageTaken: this.damageTakenThisStage,
          damageDealt: this.damageDealtThisStage,
          dashes: this.stageDashes || this.dashesThisStage,
          kills: this.killCount,
          clearSec: Math.max(0.1, this.time - this.stageStartTime),
        });
        this.threatLabel = this.threatBudget.label;
        plantDeathNode({
          killer: this.deathKiller || this.lastHurtSource || "foe",
          stage: this.stage,
          isBoss: this.stage % 5 === 0 || !!this.currentBossId,
        });
        this.styleProfile = styleFromThreatSamples(loadThreatSamples());
        this.styleLabel = this.styleProfile.style;
      } catch { /* */ }
      this.deathTip = tipForDeath({
        killer: this.lastHurtSource,
        stage: this.stage,
        isBoss: this.stage % 5 === 0 || !!this.currentBossId,
        hpWasLow: true,
        hazard: this.lastHurtSource === "hazard",
        weapon: this.meta.weapon,
      });
      this.difficulty = updateDifficultyOnDeath(this.difficulty);
      const build = [...this.owned.entries()]
        .map(([k, v]) => `${k}:${v}`)
        .sort()
        .join(",");
      kpiOnDeath(this.stage);
      const gemCost = (MONETIZATION as { gemReviveCost?: number }).gemReviveCost ?? 40;
      this.canRevive =
        this.freeRevivesLeft > 0 ||
        this.adRevivesLeft > 0 ||
        (this.meta.gems ?? 0) >= gemCost;
      trackPlayerDeath({
        stage: this.stage,
        level: this.player.level,
        kills: this.killCount,
        build,
        canRevive: this.canRevive,
        freeReviveAvailable: this.freeRevivesLeft > 0,
        adReviveAvailable: this.adRevivesLeft > 0,
      });
      this.player.invuln = 99;
      try {
        this.emo = emoOnDeath(this.emo, this.time);
        recordDeathGhost({
          x: this.px,
          y: this.py,
          stage: this.stage,
          killer: this.deathKiller || "foe",
        });
        const fg = fairGreedOnTilt(loadFairGreed());
        saveFairGreed(fg);
        this.algoBanner = this.emo.banner;
        this.algoBannerColor = this.emo.color;
      } catch { /* */ }
      // Top5 #2 save nemesis for next runs
      try {
        saveNemesis(
          nemesisFromDeath({
            stage: this.stage,
            weapon: this.meta.weapon,
            skin: this.meta.skin,
            kills: this.killCount,
          }),
        );
      } catch { /* */ }
      this.farewellLine = farewellCopy();
      try {
        this.cinemaReel = cinemaFinalize(this.cinemaReel, this.stage, this.killCount);
        this.cinemaReel = cinemaPush(this.cinemaReel, { kind: "death", x: this.px, y: this.py });
        bankMemoryDebt(this.stage, this.killCount, this.deathKiller || this.lastHurtSource || "foe");
        trackDemand("cinema_death", { stage: this.stage, grade: this.cinemaReel.grade });
      } catch { /* */ }
      this.deathsThisSession = (this.deathsThisSession || 0) + 1;
      try {
        const pol = deathRetryPolicy(this.meta, this.deathsThisSession);
        (this as { deathCoachLine?: string }).deathCoachLine = pol.coach;
        (this as { deathRetryCta?: string }).deathRetryCta = pol.cta;
        (this as { deathSuppressOffer?: boolean }).deathSuppressOffer = pol.suppressOffer;
        trackHorizon("death_policy", { n: this.deathsThisSession, suppress: pol.suppressOffer });
      } catch { /* */ }
      this.phase = "death_cam";
      {
        const baseCam = (STAGE_RULES as { deathCamSeconds?: number }).deathCamSeconds ?? 1.35;
        this.clearTimer = preferSkipDeathCam() ? Math.min(C30_FX.deathCamMax, baseCam * 0.25) : baseCam;
      }
      {
        const coach = firstDeathCoachCopy(this.stage, this.killCount);
        this.message = (this.meta.totalRuns || 0) <= 1 ? coach.title : "DOWN…";
        if ((this.meta.totalRuns || 0) <= 2) {
          try { (this as { deathCoachBody?: string }).deathCoachBody = coach.body; } catch { /* */ }
        }
      }
      // USP-1: death grade + share line
      {
        const s = this.stage;
        const k = this.killCount;
        const g =
          s >= 15 ? "S" : s >= 10 ? "A" : s >= 6 ? "B" : s >= 3 ? "C" : "D";
        this.deathGrade = g;
        const scar = scarFromDeath(this.deathKiller, s, s % 5 === 0 || !!this.currentBossId);
        this.meta = addPilotScar(this.meta, scar);
        saveMeta(this.meta);
        const card = warDeathCard({
          stage: s,
          kills: k,
          grade: g,
          killer: this.deathKiller || "FOE",
          tip: this.deathTip || "",
          weapon: WEAPON_DEFS[this.meta.weapon]?.name || String(this.meta.weapon),
          scars: scarNames(this.meta),
          emo: this.emo?.state,
          version: "3.34",
        });
        this.warCardTitle = card.title;
        this.warCardSubtitle = card.subtitle;
        this.warCardLine = card.line;
        this.warCardScars = card.scarsLine;
        this.deathShareLine = card.shareLine;
      }
      try { addSlowMoPreset(this.juice, "deathCam"); } catch { /* */ }
      this.burst(this.px, this.py, "#ff2d95", 36);
      this.captureCheckpoint("auto");
      // P1: almost-retry if late stage / boss approach
      this.almostRetryAvailable = almostEligible(
        this.stage,
        this.stage % 5 === 0 || !!this.currentBossId,
      );
      try { haptic("error"); } catch { /* */ }
    }
    this.markHud();
  }

  /** P1: one-tap almost-retry — resume near death stage with soft HP */
  almostRetry(): boolean {
    if (!this.almostRetryAvailable) return false;
    if (this.phase !== "death_cam" && this.phase !== "revive" && this.phase !== "gameover") {
      return false;
    }
    this.almostRetryAvailable = false;
    this.player.hp = Math.round(this.player.maxHp * SL_P1.almostRetryHpRatio);
    try {
      this.emo = emoOnRevive(this.emo);
      this.algoBanner = this.emo.banner;
      this.algoBannerColor = this.emo.color;
      this.meta = addPilotScar(this.meta, "scar_comeback");
      saveMeta(this.meta);
    } catch { /* */ }
    this.player.invuln = SL_P1.almostRetryInvuln;
    this.player.shield = Math.max(this.player.shield, 1);
    this.phase = "playing";
    this.message = SL_P1.almostLabel;
    this.clearTimer = 1.2;
    this.bullets = this.bullets.filter((b) => b.fromPlayer);
    this.burst(this.px, this.py, "#ffd166", 24);
    this.addFloater(this.px, this.py - 48, "ALMOST!", "#ffd166", 1.4);
    try { haptic("success"); } catch { /* */ }
    sfx.pickup();
    this.markHud();
    return true;
  }

  revive(free: boolean) {
    if (this.phase !== "revive") return;
    kpiOnRevive(free);
    if (free) {
      if (this.freeRevivesLeft <= 0) return;
      this.freeRevivesLeft -= 1;
    } else {
      if (this.adRevivesLeft <= 0) return;
      this.adRevivesLeft -= 1;
      kpiOnAdReward();
    }
    this.canRevive = this.freeRevivesLeft > 0 || this.adRevivesLeft > 0;
    this.player.hp = Math.round(this.player.maxHp * STAGE_RULES.reviveHpPct);
    try {
      this.emo = emoOnRevive(this.emo);
      this.algoBanner = this.emo.banner;
      this.algoBannerColor = this.emo.color;
      this.meta = addPilotScar(this.meta, "scar_comeback");
      saveMeta(this.meta);
    } catch { /* */ }
    this.player.invuln = STAGE_RULES.reviveInvulnSeconds;
    this.phase = "playing";
    this.message = free ? "REVIVED ×1" : "AD REVIVE";
    this.clearTimer = 0.9;
    this.burst(this.px, this.py, "#3dff9a", 20);
    sfx.pickup();
    trackRevive({ free, stage: this.stage, source: free ? "free" : "ad" });
    if (!free) trackAd({ placement: "revive_paid", kind: "reward", stage: this.stage });
    this.markHud();
  }

  declineRevive() {
    this.clearCheckpoint();
    this.gameOver();
  }

  reviveWithGems(): boolean {
    if (this.phase !== "revive") return false;
    const cost = (MONETIZATION as { gemReviveCost?: number }).gemReviveCost ?? 40;
    if ((this.meta.gems ?? 0) < cost) {
      this.message = "NEED GEMS";
      this.markHud();
      return false;
    }
    this.meta = { ...this.meta, gems: (this.meta.gems ?? 0) - cost };
    saveMeta(this.meta);
    this.player.hp = Math.round(
      this.player.maxHp * ((MONETIZATION as { gemReviveHpPct?: number }).gemReviveHpPct ?? 0.55),
    );
    this.player.invuln = STAGE_RULES.reviveInvulnSeconds;
    this.phase = "playing";
    this.message = `GEM REVIVE · -${cost}◆`;
    this.clearTimer = 0.9;
    this.burst(this.px, this.py, "#c4b5fd", 24);
    sfx.pickup();
    this.markHud();
    return true;
  }

  qaForceLethal(source = "qa_harness"): void {
    // Allow from draft overlays so harness can always assert death pipeline
    if (this.phase === "title" || this.phase === "summary" || this.phase === "gameover") return;
    this.phase = "playing";
    this.choices = [];
    this.player.shield = 0;
    this.player.invuln = 0;
    this.damagePlayer(this.player.maxHp * 4 + 50, this.px - 20, this.py - 20, source);
  }

  qaForceDeathSkipLastStand(source = "qa_harness"): void {
    if (this.phase === "title" || this.phase === "summary" || this.phase === "gameover") return;
    this.phase = "playing";
    this.choices = [];
    this.lastStandUsed = true;
    this.player.shield = 0;
    this.player.invuln = 0;
    this.damagePlayer(this.player.maxHp * 4 + 50, this.px - 20, this.py - 20, source);
  }

  captureCheckpoint(reason = "auto"): boolean {
    if (
      this.phase === "title" ||
      this.phase === "summary" ||
      this.phase === "gameover" ||
      this.phase === "death_cam" ||
      this.phase === "revive"
    )
      return false;
    const now = Date.now();
    if (reason === "auto" && now - this.lastCheckpointAt < 2500) return false;
    this.lastCheckpointAt = now;
    const enemies = this.enemies
      .map((e) => enemyToSnap(e))
      .filter((x): x is NonNullable<typeof x> => !!x)
      .slice(0, 40);
    const cp: RunCheckpoint = {
      v: 1,
      savedAt: now,
      runMode: this.runMode as RunCheckpoint["runMode"],
      phase: this.phase === "boss_intro" ? "playing" : this.phase,
      stage: this.stage,
      chapter: this.chapter,
      runSeed: this.runSeed,
      killCount: this.killCount,
      combo: this.combo,
      maxCombo: this.meta.maxCombo,
      player: { ...this.player },
      px: this.px,
      py: this.py,
      weapon: this.meta.weapon,
      owned: [...this.owned.entries()] as [string, number][],
      unlockedEvos: [...this.unlockedEvos],
      pendingLevelUps: this.pendingLevelUps,
      choices: [...this.choices],
      freeRevivesLeft: this.freeRevivesLeft,
      adRevivesLeft: this.adRevivesLeft,
      lastStandUsed: this.lastStandUsed,
      ultMeter: this.ultMeter,
      bossRushIndex: this.bossRushIndex,
      bossRushTotal: this.bossRushTotal,
      currentBossId: this.currentBossId,
      ftueStep: this.ftueStep,
      enemies,
      label: "",
    };
    cp.label = checkpointLabel(cp);
    saveRunCheckpoint(cp);
    if (reason === "manual") this.message = "PROGRESS SAVED";
    return true;
  }

  hasCheckpoint(): boolean {
    return !!loadRunCheckpoint();
  }

  peekCheckpoint() {
    return loadRunCheckpoint();
  }

  clearCheckpoint() {
    clearRunCheckpoint();
  }

  resumeCheckpoint(): boolean {
    const cp = loadRunCheckpoint();
    if (!cp) return false;
    this.meta = loadMeta();
    try {
      this.meta = equipWeapon(this.meta, cp.weapon);
    } catch {
      /* */
    }
    this.runMode = cp.runMode as typeof this.runMode;
    this.runSeed = cp.runSeed;
    this.stage = Math.max(1, cp.stage);
    this.chapter = Math.max(1, cp.chapter);
    this.freeRevivesLeft = cp.freeRevivesLeft;
    this.adRevivesLeft = cp.adRevivesLeft;
    this.lastStandUsed = !!cp.lastStandUsed;
    this.bullets = [];
    this.pickups = [];
    this.floaters = [];
    this.fx.clear();
    try {
      this.beginStage(this.stage);
    } catch {
      /* */
    }
    this.player = { ...cp.player };
    this.px = cp.px;
    this.py = cp.py;
    this.owned = new Map(cp.owned as [import("./types").AbilityId, number][]);
    this.pendingLevelUps = cp.pendingLevelUps;
    this.choices = [...(cp.choices || [])];
    this.killCount = cp.killCount;
    this.combo = cp.combo;
    this.ultMeter = cp.ultMeter;
    this.player.invuln = Math.max(1.25, this.player.invuln || 0);
    this.staleCoinMul = staleRunCoinMul(cp.savedAt);
    if (cp.enemies?.length) {
      this.enemies = [];
      let id = 1;
      for (const s of cp.enemies) {
        this.enemies.push({
          id: id++,
          kind: s.kind,
          x: s.x,
          y: s.y,
          vx: 0,
          vy: 0,
          hp: Math.max(1, s.hp),
          maxHp: Math.max(1, s.maxHp),
          damage: s.isBoss ? 22 : s.isElite ? 16 : 10,
          speed: s.isBoss ? 40 : 70,
          radius: s.isBoss ? 36 : s.isElite ? 20 : 14,
          shootCd: 0.6,
          flash: 0,
          freezeT: 0,
          poisonT: 0,
          poisonDps: 0,
          blazeT: 0,
          blazeDps: 0,
          alive: true,
          isBoss: s.isBoss,
          isElite: s.isElite,
          eliteModId: s.eliteModId,
          eliteModLabel: s.eliteModLabel,
          eliteModColor: s.eliteModColor,
          bossId: s.bossId,
          bossName: s.bossName,
          phase: s.phase ?? 0,
        });
      }
    }
    if (cp.phase === "levelup" && this.choices.length) {
      this.phase = "levelup";
      this.message = "RESUMED · PICK POWER";
    } else if (cp.phase === "clear" || cp.phase === "clear_offer") {
      this.phase = "clear";
      try { if (this.stage % 5 === 0) markSeasonBossWin(); } catch { /* */ }
      try {
        if (this.stage % 5 === 0) {
          this.message = BOSS_SPEC.defeatMsg;
          this.quantumSlowMoT = BOSS_SPEC.defeatSlowMo;
          this.quantumSlowScale = 0.4;
          this.addTrauma(0.5);
          addZoomPunch(this.juice, 0.12);
          trackLeap("boss_spectacle", { stage: this.stage });
        }
      } catch { /* */ }
      this.message = "RESUMED · ROOM CLEAR";
    } else if (cp.phase === "pick_start") {
      this.phase = "pick_start";
      this.message = "RESUMED · CHOOSE START";
    } else {
      this.phase = "playing";
      this.message = this.staleCoinMul > 1 ? "RESUMED · +10% COIN BONUS" : "RUN RESUMED";
    }
    sfx.click();
    this.markHud();
    return true;
  }


  /** Soft monetization demo: +50% run coins for "ad" */
  claimAdBonus() {
    if (this.phase !== "summary" && this.phase !== "gameover") return;
    const bonus = Math.round(this.player.coins * MONETIZATION.adCoinBonusPct);
    this.player.coins += bonus;
    this.meta = {
      ...this.meta,
      bankCoins: this.meta.bankCoins + bonus,
      bpXp: this.meta.bpXp + MONETIZATION.adBpXpBonus,
    };
    saveMeta(this.meta);
    this.addFloater(this.px, this.py - 40, `+${bonus} ₿`, "#ffd166", 1.3);
    sfx.coin();
    trackAd({ placement: "double_coins", kind: "impression", stage: this.stage });
    trackAd({ placement: "double_coins", kind: "reward", stage: this.stage });
    this.markHud();
  }

  private gameOver() {
    this.clearCheckpoint();
    if (nearBossStage(this.stage)) {
      this.meta = winMoreNextRun(this.meta);
      saveMeta(this.meta);
    }
    // daily dungeon best
    if (this.runMode === "daily") {
      const day = `${new Date().getFullYear()}-${new Date().getMonth() + 1}-${new Date().getDate()}`;
      const best = Math.max(this.meta.dailyDungeonBest ?? 0, this.stage);
      this.meta = { ...this.meta, dailyDungeonDay: day, dailyDungeonBest: best };
      saveMeta(this.meta);
    }
    this.runGrade = gradeForRun(this.stage, this.killCount, this.combo);
    const bankGain = this.player.coins;
    this.meta = {
      ...this.meta,
      bankCoins: this.meta.bankCoins + bankGain,
      bestStage: Math.max(this.meta.bestStage, this.stage),
      maxCombo: Math.max(this.meta.maxCombo, this.combo, this.meta.maxCombo),
      totalKills: this.meta.totalKills + this.killCount,
      bpXp: this.meta.bpXp + Math.min(40, this.stage * 3 + Math.floor(this.killCount / 5)),
    };
    saveMeta(this.meta);
    this.phase = "summary";
      try {
        submitDailyRace({ stage: this.stage, kills: this.killCount, grade: this.runGrade || "D" });
        const gh = (this as { ghostSamples?: { t: number; x: number; y: number }[] }).ghostSamples;
        if (gh?.length) saveGhostPath(gh);
      } catch { /* */ }
    this.message = "RUN COMPLETE";
    sfx.gameOver();
    trackRunEnd({
      stage: this.stage,
      coins: this.player.coins,
      grade: this.runGrade,
      kills: this.killCount,
      maxCombo: this.combo,
      level: this.player.level,
      banked: bankGain,
    });
    this.markHud();
  }

  private gainXp(amount: number, allowInterrupt = false) {
    const mul = 1 + this.player.lucky * 0.2 + this.meta.upgrades.luck * 0.05;
    // FRIC-2: early stage kill XP boost
    let xpMul = mul;
    if (this.stage <= 2) xpMul *= FRICTION_FIX.earlyKillXpMul;
    this.player.xp += Math.round(amount * xpMul);
    while (this.player.xp >= xpForLevel(this.player.level)) {
      this.player.xp -= xpForLevel(this.player.level);
      this.player.level += 1;
      this.pendingLevelUps += 1;
      // Never pop draft mid-shot — queue for room clear (or explicit allowInterrupt for edge cases)
      if (allowInterrupt && this.phase === "playing" && this.pendingLevelUps === 1) {
        // still queue only — no mid-combat menu
      }
      this.markHud();
    }
  }

  private killEnemy(e: Enemy) {
    try { this.cinemaReel = cinemaPush(this.cinemaReel, { kind: "kill", x: e.x, y: e.y }); } catch { /* */ }

    if (!e.alive) return;
    e.alive = false;
    try {
      this.ultMeter = addUltFromKill(this.ultMeter, this.combo);
    } catch { /* */ }
    this.killCount += 1;
      // season boss progress if last kill was boss - checked elsewhere
      try {
        const prev = this.killCount - 1;
        const juice = firstMinuteJuiceMessage({
          runTime: this.time || 0,
          killCount: this.killCount,
          prevKills: prev,
        });
        if (juice) this.message = juice;
        else if (this.killCount > 0 && this.killCount % (C20.streakPingEvery || 5) === 0) {
          this.message = `STREAK · ${this.killCount}`;
        }
      } catch { /* */ }
    // Top5 #1 echo kill track
    if ((e as { isNemesis?: boolean }).isNemesis) {
      this.nemesisAlive = false;
      if (this.nemesisRef) {
        this.meta = onNemesisKilled(this.meta, this.nemesisRef);
        saveMeta(this.meta);
        this.addFloater(e.x, e.y - 40, "PAST LAID TO REST", "#a78bfa", 1.6);
        this.player.coins += 40;
        this.message = "Nemesis down · memory free";
      }
    }
    if (this.echoWindowTimer > 0) {
      this.echoKillsWindow += 1;
      const moment: EchoReplayMoment = {
        stage: this.stage,
        weapon: String(WEAPON_DEFS[this.meta.weapon]?.name || this.meta.weapon),
        killsDuringEcho: this.echoKillsWindow,
        combo: this.combo,
        mastery: this.masteryLevelFor(this.meta.weapon),
        ts: Date.now(),
      };
      if (!this.echoReplayBest || scoreEchoMoment(moment) >= scoreEchoMoment(this.echoReplayBest)) {
        this.echoReplayBest = moment;
      }
      // Growth #4 mid-run toast
      if (
        shouldEchoMidRunToast({
          killsInWindow: this.echoKillsWindow,
          toastCd: this.echoMidRunCd,
          alreadyBest: true,
        })
      ) {
        this.echoMidRunToastT = ECHO_MIDRUN.toastSec;
        this.echoMidRunToastMsg = echoMidRunMessage(this.echoKillsWindow);
        this.echoChord = pushEchoNote(this.echoChord, this.echoKillsWindow);
        this.echoChordLabel = echoChordLabel(this.echoChord);
        if (this.echoChord.bloomT > 0) {
          this.dramaState = pushDrama(this.dramaState, {
            kind: "multi_echo",
            t: this.time,
            kills: this.echoKillsWindow,
          });
          this.addFloater(this.px, this.py - 70, this.echoChordLabel, "#3dd9d4", 1.4);
        }
        this.dramaState = pushDrama(this.dramaState, {
          kind: "multi_echo",
          t: this.time,
          kills: this.echoKillsWindow,
        });
        this.dramaLabel = this.dramaState.lastLabel;
        if (this.echoKillsWindow >= 4) {
          try {
            exhibitAlmost({
              kind: "echo_frenzy",
              stage: this.stage,
              label: "ECHO FRENZY",
              detail: `${this.echoKillsWindow} kills in ghost window`,
              score: Math.min(99, 40 + this.echoKillsWindow * 8),
            });
            this.almostToast = "MUSEUM · ECHO FRENZY";
            this.almostToastT = 2.2;
            this.hudJuice = requestHudJuice(this.hudJuice, "toast", this.almostToast, 2.0, 2);
            bankRelic("ECHO FRENZY");
            this.reliquaryFlashT = 2.0;
          } catch { /* */ }
        }
        this.echoMidRunCd = ECHO_MIDRUN.cooldownSec;
        this.addFloater(this.px, this.py - 50, this.echoMidRunToastMsg, "#3dd9d4", 1.3);
        try {
          (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("echo_midrun_toast", {
            kills: this.echoKillsWindow,
            stage: this.stage,
          });
        } catch { /* */ }
      }
    }

      try {
        if (e?.isElite || e?.isBoss) {
          const res = emitEnergy(this.energyState, e.isBoss ? "boss_clear" : "elite_kill", e.isBoss ? 0.35 : 1);
          this.energyState = res.state;
          if (res.minted) this.lastMintedTokens = res.minted;
        } else if (this.killCount > 0 && this.killCount % 10 === 0) {
          const res = emitEnergy(this.energyState, "kill_10");
          this.energyState = res.state;
        }
      } catch { /* */ }
    // COMP_LOOP c1: first kill of stage — wow juice
    if (this.stageFirstKillPending && !e.isBoss) {
      this.stageFirstKillPending = false;
      this.addTrauma(COMP_LOOP.c1.firstKillTrauma);
      try {
        addHitStop(this.juice, COMP_LOOP.c1.firstKillHitStop);
        addZoomPunch(this.juice, 0.07);
      } catch { /* */ }
      this.addFloater(e.x, e.y - 36, "FIRST BLOOD", "#ffd166", 1.4);
      this.burst(e.x, e.y, "#ffd166", 28, "spark");
      try { haptic("medium"); } catch { /* */ }
    }
    // COMP_LOOP c4: multi-kill banner
    this.multiKillCount += 1;
    if (this.multiKillCount > 0 && this.multiKillCount % COMP_LOOP.c4.multiKillBannerEvery === 0) {
      // FRIC-8 louder streak juice
      this.multiKillBannerT = FRICTION_FIX.multiKillBannerSec;
      this.addTrauma(FRICTION_FIX.multiKillTrauma);
      try { addZoomPunch(this.juice, 0.06); haptic("medium"); } catch { /* */ }
      this.burst(this.px, this.py, "#5cf2ff", 18, "spark");
      this.addFloater(this.px, this.py - 52, `×${this.multiKillCount} STREAK`, "#5cf2ff", 1.45);
      this.message = `KILL STREAK ×${this.multiKillCount}`;
    }
    // COMP_LOOP c5: every 10 kills celebration
    if (this.killCount > 0 && this.killCount % COMP_LOOP.c5.decaKillCelebration === 0) {
      this.burst(this.px, this.py, "#ffd166", 22, "spark");
      this.addFloater(this.px, this.py - 60, `${this.killCount} KILLS`, "#ffd166", 1.2);
      try { haptic("success"); } catch { /* */ }
    }
    // COMP_LOOP c4: elite death punch
    if (e.isElite) {
      this.addTrauma(COMP_LOOP.c4.eliteSpawnTrauma * 0.7);
      try { addZoomPunch(this.juice, 0.05); } catch { /* */ }
    }
    // P0: weapon mastery XP (persists on meta)
    try {
      this.grantWeaponMasteryXp(masteryXpForKill(this.meta.weapon, !!e.isElite, !!e.isBoss));
    } catch {
      /* */
    }
    reportChallengeMetric("kills", 1, "add");
    this.combo += 1;
    this.comboTimer = 2.5;
    if (this.combo > this.meta.maxCombo) {
      this.meta = { ...this.meta, maxCombo: this.combo };
    }
    this.addTrauma(e.isBoss ? 0.78 : e.isElite ? 0.38 : 0.22);
    {
      const hs = e.isBoss ? HITSTOP.boss : e.isElite ? HITSTOP.elite : HITSTOP.normal;
      addHitStop(this.juice, hitstopScaled(hs));
      this.addTrauma(killTraumaFor(!!e.isBoss, !!e.isElite));
      try {
        if (e.isBoss) addZoomPunch(this.juice, FEEL.zoomBoss);
        else if (e.isElite) addZoomPunch(this.juice, FEEL.zoomElite);
      } catch { /* */ }
      // cascade multi-kill
      try {
        const cas = onCascadeKill(this.cascadeState);
        this.cascadeState = cas.state;
        if (cas.bonusCoins > 0) this.player.coins += cas.bonusCoins;
        if (cas.label) {
          this.addFloater(e.x, e.y - 36, cas.label, "#fbbf24", 1.25);
          this.message = cas.label;
        }
      } catch { /* */ }
      // flow state
      try {
        this.flowState = onFlowKill(this.flowState, this.combo);
        if (this.flowState.active && this.flowState.stacks >= 2) {
          this.addFloater(this.px, this.py - 60, this.flowState.label, "#5cf2ff", 1.1);
        }
      } catch { /* */ }
      // clutch slow-mo
      try {
        if (this.player.hp / Math.max(1, this.player.maxHp) < 0.25) {
          this.quantumSlowMoT = FEEL.clutchSlowMo;
          this.quantumSlowScale = FEEL.clutchSlowScale;
          this.addFloater(this.px, this.py - 80, "CLUTCH", "#fb7185", 1.3);
        }
      } catch { /* */ }
      // first blood
      if (this.killCount === 1) {
        addHitStop(this.juice, FEEL.firstBloodHitstop);
        this.addTrauma(0.18);
      }
    }
    addZoomPunch(this.juice, e.isBoss ? 0.12 : e.isElite ? 0.05 : 0.025);
    if (e.isBoss) addSlowMo(this.juice, 0.45);
    spawnDecal(this.juice, e.x, e.y, e.isBoss ? "#ffd16655" : e.isElite ? "#ff8a3d55" : "#2de2e644", e.radius * 0.9);
    this.burst(
      e.x,
      e.y,
      e.isBoss ? "#ffd166" : e.isElite ? "#ff8a3d" : "#2de2e6",
      e.isBoss ? 36 : e.isElite ? 20 : 12,
    );
    sfx.kill();
    if ((e.eliteSplit ?? 0) > 0) {
      const n = e.eliteSplit!;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random();
        const child = this.spawnEnemy(
          "swarmling",
          e.x + Math.cos(ang) * 28,
          e.y + Math.sin(ang) * 28,
          false,
          false,
        );
        child.hp = child.maxHp = Math.max(8, Math.round(e.maxHp * 0.18));
        child.eliteSplit = 0;
        this.enemies.push(child);
      }
      this.addFloater(e.x, e.y - 20, "SPLIT!", e.eliteModColor || "#a78bfa", 1.1);
    }
    if (e.isBoss) {
      const ttk =
        this.bossFightStartedAt > 0
          ? Math.round((this.time - this.bossFightStartedAt) * 10) / 10
          : 0;
      const bid = e.bossId ?? this.currentBossId ?? "overlord";
      kpiOnBossKill(this.stage, bid, ttk);
      track(AnalyticsEvents.BOSS_KILL, {
        stage: this.stage,
        kills: this.killCount,
        level: this.player.level,
        boss_id: bid,
        boss_ttk_sec: ttk,
        ttk_in_gate:
          ttk >= BOSS_GLOBAL.ttkTargetMin && ttk <= BOSS_GLOBAL.ttkTargetMax ? 1 : 0,
      });
      this.bossFightStartedAt = 0;
    }
    // P1: louder combo fanfare at milestones
    if (this.combo >= 3 && (this.combo === 3 || this.combo % 5 === 0)) {
      try { this.addTrauma(FEEL.comboTrauma); } catch { /* */ }
      if (this.combo % 10 === 0) { this.player.coins += 4; } // C5
      const big = this.combo >= 10;
      this.addFloater(
        e.x,
        e.y - 28,
        `COMBO ×${this.combo}`,
        big ? "#ff2d95" : "#ffd166",
        big ? 1.55 : 1.3,
      );
      addHitStop(this.juice, big ? 0.06 : 0.035);
      addZoomPunch(this.juice, big ? 0.08 : 0.04);
      this.addTrauma(big ? 0.28 : 0.14);
      if (big) sfx.crit();
      else if (this.combo % 5 === 0) sfx.kill();
    }

    if (this.player.vampire > 0) {
      const heal = Math.round(this.player.maxHp * 0.03 * this.player.vampire);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.addFloater(this.px, this.py - 24, `+${heal}`, "#ff4d6d", 0.85);
    }

    if (this.player.deathBomb > 0) {
      const r = 70 + this.player.deathBomb * 20;
      this.burst(e.x, e.y, "#ff8a3d", 16, "spark");
      for (const o of this.enemies) {
        if (!o.alive || o.id === e.id) continue;
        if (dist(e.x, e.y, o.x, o.y) < r) {
          o.hp -= Math.round(this.player.damage * 0.7 * this.player.deathBomb);
          o.flash = 0.12;
          if (o.hp <= 0) this.killEnemy(o);
        }
      }
    }

    const luckMul = 1 + this.player.lucky * 0.2 + this.meta.upgrades.luck * 0.05;
    const coins = Math.round(
      (e.isBoss ? (getBossDef(e.bossId ?? this.currentBossId).coinBonus + this.stage * 2) : e.isElite ? 8 : 2 + Math.floor(Math.random() * 3)) * luckMul,
    );
    const coinN = Math.min(coins, 12);
    for (let i = 0; i < coinN; i++) {
      this.pickups.push({
        id: this.uid(),
        x: e.x + (Math.random() - 0.5) * 36,
        y: e.y + (Math.random() - 0.5) * 36,
        kind: "coin",
        value: 1,
        life: 22,
        alive: true,
        bob: Math.random() * Math.PI * 2,
      });
    }
    // Medkit (heart) — more visible on elites/boss, scales with stage threat
    const heartChance = 0.18 + this.player.lucky * 0.06 + (e.isElite ? 0.25 : 0) + (e.isBoss ? 0.7 : 0);
    if (Math.random() < heartChance) {
      this.pickups.push({
        id: this.uid(),
        x: e.x + (Math.random() - 0.5) * 18,
        y: e.y + (Math.random() - 0.5) * 18,
        kind: "heart",
        value: Math.round(this.player.maxHp * (e.isBoss ? 0.28 : e.isElite ? 0.18 : 0.12)),
        life: 20,
        alive: true,
        bob: 0,
      });
    }
    // Crystal bonus — temp damage amp (stage 3+)
    if (this.stage >= 3 && Math.random() < 0.08 + this.player.lucky * 0.03) {
      this.pickups.push({
        id: this.uid(),
        x: e.x + 12,
        y: e.y - 10,
        kind: "crystal",
        value: 1,
        life: 10,
        alive: true,
        bob: Math.random() * 2,
      });
    }
    // Shield bubble — short invuln (elite/boss or rare)
    if ((e.isElite || e.isBoss || Math.random() < 0.05) && Math.random() < 0.35) {
      this.pickups.push({
        id: this.uid(),
        x: e.x - 14,
        y: e.y - 6,
        kind: "shield",
        value: 1.6 + (e.isBoss ? 1.2 : 0),
        life: 10,
        alive: true,
        bob: 1,
      });
    }
    const xpMul = (1 + Math.min(0.5, this.combo * 0.02)) * luckMul;
    let xpAmt = Math.round((e.isBoss ? getBossDef(e.bossId ?? this.currentBossId).xpBonus : e.isElite ? 18 : 12 + Math.floor(this.stage * 0.55)) * xpMul);
    if (this.stage === 1 && !e.isBoss) xpAmt = Math.round(xpAmt * 1.85);
    this.gainXp(xpAmt);
    // XP already banked — skip leftover cyan orbs that hung on map
    this.markHud();
  }


  /** Current mastery level for a weapon (meta-backed). */
  private masteryLevelFor(weapon?: import("./types").WeaponId): number {
    const w = weapon ?? this.meta.weapon;
    const xp = (this.meta.weaponMastery ?? {})[w] ?? 0;
    return masteryLevelFromXp(xp);
  }

  private grantWeaponMasteryXp(amount: number) {
    if (amount <= 0) return;
    const w = this.meta.weapon;
    const prev = { ...(this.meta.weaponMastery ?? {}) };
    const before = prev[w] ?? 0;
    const after = before + amount;
    prev[w] = after;
    this.meta = { ...this.meta, weaponMastery: prev };
    this.masteryXpRun += amount;
    try {
      saveMeta(this.meta);
    } catch {
      /* */
    }
    const lv0 = masteryLevelFromXp(before);
    const lv1 = masteryLevelFromXp(after);
    if (lv1 > lv0) {
      this.addFloater(this.px, this.py - 48, `MASTERY L${lv1}`, "#ffd166", 1.3);
      this.message = `⚔ Mastery L${lv1}`;
    }
  }

  private playerBulletStyle(): import("./types").BulletStyle {
    if (this.player.laser > 0 && this.laserCd < 0.05) return "laser";
    const def = WEAPON_DEFS[this.meta.weapon];
    if (def) return def.style;
    if (this.player.freeze > 0) return "cryo";
    if (this.player.blaze > 0) return "nova";
    return "pulse";
  }

  private enemyBulletStyle(kind: Enemy["kind"]): import("./types").BulletStyle {
    return ENEMY_LOADOUT[kind]?.style ?? "claw";
  }

  private firePlayer() {
    if (!this.allowPlayerBullet()) return;
    const target = this.nearestEnemy(this.px, this.py, 560);
    let dir = this.facing;
    if (target) {
      dir = norm(target.x - this.px, target.y - this.py);
      this.facing = dir;
    } else if (len(this.moveInput.x, this.moveInput.y) > 0.1) {
      dir = { ...this.moveInput };
      this.facing = dir;
    }

    const style = this.playerBulletStyle();
    const wPhys = physForWeapon(this.meta.weapon);
    const sPhys = physForStyle(style);
    const p = {
      speedMul: wPhys.speedMul,
      life: sPhys.life,
      radius: sPhys.radius,
      drag: sPhys.drag,
      gravity: sPhys.gravity,
      homing: sPhys.homing,
      homingRange: sPhys.homingRange,
      bounceRestitution: Math.max(wPhys.bounceRestitution, sPhys.bounceRestitution),
      knockback: sPhys.knockback,
      substepCap: Math.max(wPhys.substepCap, sPhys.substepCap),
      trail: sPhys.trail || wPhys.trail,
      dmgMul: wPhys.dmgMul,
    };

    const wdef = WEAPON_DEFS[this.meta.weapon];
    const wMode = modeForWeapon(this.meta.weapon);
    this.weaponShotCount = (this.weaponShotCount || 0) + 1;
    const shots: { ang: number; dmgMul: number }[] = weaponShotAngles(wdef?.pattern ?? "single");
    // ability stack patterns on top of weapon pattern
    for (let i = 0; i < this.player.multishot; i++) shots.push({ ang: 0, dmgMul: 0.82 });
    for (let i = 0; i < this.player.diagonal; i++) {
      shots.push({ ang: Math.PI / 4, dmgMul: 0.78 }, { ang: -Math.PI / 4, dmgMul: 0.78 });
    }
    for (let i = 0; i < this.player.side; i++) {
      shots.push({ ang: Math.PI / 2, dmgMul: 0.72 }, { ang: -Math.PI / 2, dmgMul: 0.72 });
    }
    for (let i = 0; i < this.player.rear; i++) shots.push({ ang: Math.PI, dmgMul: 0.68 });

    let multiIndex = 0;
    const giant = this.player.giant;
    const baseSpd = this.player.bulletSpeed * p.speedMul * wMode.speedMul;
    // weapon mode jitter (unique spray feel)
    const weaponJitter =
      wMode.spreadJitter ||
      (this.meta.weapon === "vulcan_smg" ? 0.09 : this.meta.weapon === "flame_jet" ? 0.12 : 0);
    for (const s of shots) {
      let baseAng = Math.atan2(dir.y, dir.x) + s.ang;
      if (weaponJitter) baseAng += (Math.random() - 0.5) * weaponJitter;
      if (s.ang === 0 && multiIndex > 0) {
        const spread = (multiIndex % 2 === 0 ? 1 : -1) * 0.12 * Math.ceil(multiIndex / 2);
        baseAng += spread;
        multiIndex++;
      } else if (s.ang === 0) {
        multiIndex++;
      }
      const dx = Math.cos(baseAng);
      const dy = Math.sin(baseAng);
      let dmg = Math.round(this.player.damage * s.dmgMul * p.dmgMul * this.stagePlayerDmgMul);
      if (this.combo >= 10) dmg = Math.round(dmg * 1.1);
      const isCrit = Math.random() < this.player.crit;
      if (isCrit) {
        dmg = Math.round(dmg * 1.9);
        sfx.crit();
      }
      this.bullets.push({
        id: this.uid(),
        x: this.px + dx * 22,
        y: this.py + dy * 22 - 8,
        vx: dx * baseSpd,
        vy: dy * baseSpd,
        damage: dmg,
        radius: ((isCrit ? p.radius + 1.5 : p.radius) + giant * 1.6) * wMode.bulletScale,
        life: p.life,
        fromPlayer: true,
        pierceLeft: this.player.pierce + (style === "rail" ? 1 : 0) + wMode.pierce,
        ricochetLeft: this.player.ricochet,
        freeze: this.player.freeze + (style === "cryo" ? 1 : 0),
        poison: this.player.poison + (style === "acid" ? 1 : 0),
        bolt: this.player.bolt + (style === "thunder" ? 1 : 0),
        blaze: this.player.blaze + (style === "nova" || style === "prism" || style === "hex" || style === "solar" || style === "flame" ? 1 : 0),
        hitIds: new Set(),
        alive: true,
        trail: p.trail,
        split: this.player.split,
        style,
        ownerKind: "player",
        drag: p.drag,
        gravity: p.gravity,
        homing: Math.max(p.homing || 0, wMode.homing),
        homingRange: p.homingRange,
        bounceRestitution: p.bounceRestitution,
        knockback: (p.knockback || 0) * (isCrit ? 1.35 : 1) * (1 + wMode.knockback),
        substepCap: p.substepCap,
        spin: 0,
        spinVel: style === "nova" || style === "cryo" ? 8 : style === "twin" ? 4 : 0,
      });
      if (isCrit) this.addFloater(this.px + dx * 30, this.py + dy * 30, "CRIT!", "#ffd166", 1.2);
    }
    this.muzzle = 0.06;
    try {
      const j = weaponJuiceFor(this.meta.weapon);
      this.burst(this.px + dir.x * 22, this.py + dir.y * 22 - 6, j.muzzle, 5, "spark");
    } catch { /* */ }
    // Weapon mode secondary pulse
    if (wMode.secondary !== "none" && this.weaponShotCount % Math.max(1, wMode.secondaryEvery) === 0) {
      const col = wdef?.color ?? "#5cf2ff";
      if (wMode.secondary === "shockwave") this.burst(this.px, this.py, col, 16, "spark");
      else if (wMode.secondary === "freeze_ring") this.burst(this.px, this.py, "#7ecbff", 12, "spark");
      else if (wMode.secondary === "ember") this.burst(this.px, this.py, "#fb923c", 8, "spark");
      else if (wMode.secondary === "split_spark") this.burst(this.px, this.py, col, 10, "spark");
      else if (wMode.secondary === "rail_line") this.burst(this.px, this.py, col, 14, "spark");
    }
    // T3: hero weapon secondary muzzle FX
    {
      const w = this.meta.weapon;
      const col = WEAPON_DEFS[w]?.color ?? "#5cf2ff";
      const mx = this.px + dir.x * 26;
      const my = this.py + dir.y * 26 - 6;
      if (w === "rail_cannon" || w === "pulse_rail") {
        this.burst(mx, my, col, 12, "spark");
        this.fx.fountain(mx, my, "#ffd166", 6, 1.1, 50, 120);
        try { addZoomPunch(this.juice, 0.03); } catch { /* */ }
      } else if (w === "cryo_lance") {
        this.burst(mx, my, "#7ecbff", 10, "spark");
        this.fx.fountain(this.px, this.py - 8, "#bae6fd", 6, 0.9, 30, 80);
      } else if (w === "shard_shotgun") {
        this.burst(mx, my, "#fb923c", 18, "spark");
        this.addTrauma(0.07);
      } else if (w === "thunder_rod") {
        this.burst(mx, my, "#fde047", 12, "spark");
        this.fx.fountain(this.px, this.py - 10, "#fef08a", 7, 1.0, 40, 100);
      } else if (w === "twin_blaster") {
        this.burst(mx, my - 5, col, 6, "spark");
        this.burst(mx, my + 5, col, 6, "spark");
      } else if (w === "acid_sprayer") {
        this.burst(mx, my, "#a8ff60", 9, "spark");
      } else if (w === "flame_jet" || w === "nova_scatter") {
        this.burst(mx, my, "#ff8a3d", 11, "spark");
        this.addTrauma(0.04);
      } else if (w === "plasma_orb") {
        this.burst(mx, my, "#c084fc", 10, "spark");
      } else if (w === "vulcan_smg") {
        this.burst(mx, my, col, 5, "spark");
      } else if (w === "vortex_blade") {
        this.burst(mx, my, "#a78bfa", 10, "spark");
        this.fx.fountain(mx, my, col, 5, 0.8, 40, 90);
      } else {
        this.burst(mx, my, col, 7, "spark");
      }
      try { haptic("light"); } catch { /* */ }
    }
    sfx.shoot(this.meta.weapon);
  }

  private fireLaser() {
    if (this.player.laser <= 0) return;
    const target = this.nearestEnemy(this.px, this.py, 600);
    if (!target) return;
    const dir = norm(target.x - this.px, target.y - this.py);
    const dmg = Math.round(this.player.damage * (1.4 + this.player.laser * 0.4));
    const lp = physForStyle("laser");
    this.bullets.push({
      id: this.uid(),
      x: this.px + dir.x * 20,
      y: this.py + dir.y * 20 - 8,
      vx: dir.x * this.player.bulletSpeed * lp.speedMul,
      vy: dir.y * this.player.bulletSpeed * lp.speedMul,
      damage: dmg,
      radius: lp.radius + this.player.laser * 2,
      life: lp.life,
      fromPlayer: true,
      pierceLeft: 12,
      ricochetLeft: 0,
      freeze: this.player.freeze,
      poison: 0,
      bolt: 0,
      blaze: this.player.blaze,
      hitIds: new Set(),
      alive: true,
      trail: true,
      laser: true,
      style: "laser",
      ownerKind: "player",
      drag: 0,
      gravity: 0,
      homing: 0,
      homingRange: 0,
      bounceRestitution: 0,
      knockback: lp.knockback,
      substepCap: lp.substepCap,
    });
    this.muzzle = 0.1;
    this.addTrauma(0.15);
    sfx.laser();
  }

  private nearestEnemy(x: number, y: number, maxD: number, exclude?: Set<number>): Enemy | null {
    // Enemy count is small (≤20) — linear is correct & cache-friendly for aim/homing.
    // Spatial hash is reserved for high-fanout bullet × body tests.
    let best: Enemy | null = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (exclude?.has(e.id)) continue;
      const d = dist(x, y, e.x, e.y);
      if (d > maxD) continue;
      let bonus = 0;
      if (e.isBoss || e.kind === "boss") bonus = 90;
      else if (e.isElite || e.kind === "elite") bonus = 55;
      else if (e.kind === "sniper" || e.kind === "grenadier" || e.kind === "shaman") bonus = 35;
      else if (e.kind === "turret" || e.kind === "brute") bonus = 20;
      const score = d - bonus;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  /** Rebuild enemy spatial hash once per bullet update (O(m) insert) */
  private rebuildEnemyHash() {
    this.enemyHash.clear();
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]!;
      if (!e.alive) continue;
      this.enemyHash.insert(e.id, e.x, e.y, e.radius, i);
    }
  }

  private hurtEnemy(e: Enemy, b: Bullet) {
    if (b.hitIds.has(e.id)) return;
    b.hitIds.add(e.id);
    let dmg = b.damage;
    // P1: elite armor / shield resist
    if (e.isElite && (e.eliteArmor ?? 0) > 0 && b.fromPlayer) {
      dmg = Math.max(1, Math.round(dmg * (1 - Math.min(0.45, e.eliteArmor!))));
    }
    // C1 shield wall: frontal damage resist
    if (e.frontalShield && b.fromPlayer) {
      const toE = Math.atan2(e.y - (b as any).y, e.x - (b as any).x);
      const face = e.face ?? -Math.PI / 2;
      let diff = Math.abs(toE - face);
      while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);
      if (diff < 1.1) dmg = Math.max(1, Math.round(dmg * 0.45));
    }
    // C1 leech heal enemy on their contact handled in damagePlayer
    if (e.isBoss && b.fromPlayer) {
      dmg = Math.max(1, Math.round(dmg * BOSS_GLOBAL.incomingDmgMul));
      // enrage armor: slightly more damage when low so fight ends cleanly
      const ratio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
      if (ratio < 0.2) dmg = Math.round(dmg * BOSS_GLOBAL.lowHpIncomingMul);
    }
    e.hp -= dmg;
    if (b.fromPlayer) this.damageDealtThisStage += dmg;
    e.flash = 0.1;
    const big = b.damage > this.player.damage * 1.35 || b.laser || !!(b as { crit?: boolean }).crit;
    const isCrit = !!(b as { crit?: boolean }).crit || b.damage > this.player.damage * 1.6;
    // P0 hit juice
    try {
      addHitStop(this.juice, isCrit ? HITSTOP.crit : big ? HITSTOP.bigHit : HITSTOP.normal);
      if (isCrit || big) addZoomPunch(this.juice, isCrit ? SL_P0.critZoom : 0.04);
      this.addTrauma((isCrit ? 0.28 : big ? 0.18 : 0.1) * (isCrit ? SL_P0.critTraumaMul : SL_P0.bigHitTraumaMul));
      if (isCrit) haptic("medium");
      else if (big) haptic("light");
    } catch { /* */ }
    const fromEcho = !!(b as { fromEcho?: boolean }).fromEcho;
    const echoCol = (b as { echoColor?: string }).echoColor || echoDamageColor();
    this.addFloater(
      e.x,
      e.y - e.radius,
      isCrit ? `CRIT -${dmg}` : fromEcho ? `E -${dmg}` : `-${dmg}`,
      isCrit ? "#ffd166" : fromEcho ? echoCol : big ? "#ffe08a" : "#ffffff",
      isCrit ? 1.35 : fromEcho ? 1.15 : big ? 1.2 : 1.05,
    );
    if (isCrit) e.flash = 0.16;
    if (fromEcho) {
      try { addHitStop(this.juice, HITSTOP.echoKill); } catch { /* */ }
      this.burst(e.x, e.y, echoCol, 7, "spark");
    } else {
      this.burst(e.x, e.y, b.laser ? "#ff2d95" : "#2de2e6", b.laser ? 8 : 5);
    }
    sfx.hit();
    // Impact knockback (style mass from projectiles.ts)
    if ((b.knockback ?? 0) > 0 && !e.isBoss) {
      const n = norm(e.x - b.x, e.y - b.y);
      const force = (b.knockback ?? 0) * (e.isElite ? 0.55 : 1) * 0.04;
      e.x += n.x * force * 18;
      e.y += n.y * force * 18;
      e.x = clamp(e.x, 36, this.room.w - 36);
      e.y = clamp(e.y, 36, this.room.h - 36);
    }
    if (b.freeze > 0) e.freezeT = Math.max(e.freezeT, 0.75 + b.freeze * 0.28);
    if (b.poison > 0) {
      e.poisonT = 2.4;
      e.poisonDps = this.player.damage * 0.22 * b.poison; // P1: DoT less oppressive with multi-gun
    }
    if (b.blaze > 0) {
      e.blazeT = 2;
      e.blazeDps = this.player.damage * 0.26 * b.blaze;
    }
    if (b.bolt > 0) {
      const next = this.nearestEnemy(e.x, e.y, 170 + b.bolt * 35, b.hitIds);
      if (next) {
        const boltDmg = Math.round(b.damage * 0.55);
        next.hp -= boltDmg;
        next.flash = 0.1;
        this.addFloater(next.x, next.y - 10, `-${boltDmg}`, "#b8f3ff");
        this.burst(next.x, next.y, "#b8f3ff", 6, "spark");
        if (next.hp <= 0) this.killEnemy(next);
      }
    }

    // Split on hit
    if (b.split && b.split > 0 && !b.laser) {
      for (let i = 0; i < b.split; i++) {
        const ang = Math.atan2(b.vy, b.vx) + (i - (b.split - 1) / 2) * 0.55;
        const sp = len(b.vx, b.vy) * 0.75;
        this.bullets.push({
          id: this.uid(),
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          damage: Math.round(b.damage * 0.45),
          radius: b.radius * 0.7,
          life: 0.45,
          fromPlayer: true,
          pierceLeft: 0,
          ricochetLeft: 0,
          freeze: b.freeze,
          poison: 0,
          bolt: 0,
          blaze: 0,
          hitIds: new Set([e.id]),
          alive: true,
          trail: false,
          split: 0,
          style: b.style ?? "pulse",
          ownerKind: "player",
          drag: (b.drag ?? 0) + 0.08,
          gravity: b.gravity ?? 0,
          homing: 0,
          homingRange: 0,
          bounceRestitution: b.bounceRestitution ?? 0.7,
          knockback: (b.knockback ?? 20) * 0.5,
          substepCap: 2,
        });
      }
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
      b.alive = b.pierceLeft > 0;
      if (b.pierceLeft > 0) b.pierceLeft -= 1;
    } else if (b.ricochetLeft > 0) {
      const next = this.nearestEnemy(e.x, e.y, 210, b.hitIds);
      if (next) {
        const d = norm(next.x - b.x, next.y - b.y);
        const sp = len(b.vx, b.vy);
        b.vx = d.x * sp;
        b.vy = d.y * sp;
        b.ricochetLeft -= 1;
        b.damage = Math.round(b.damage * 0.85);
      } else if (b.pierceLeft <= 0) {
        b.alive = false;
      }
    } else if (b.pierceLeft > 0) {
      b.pierceLeft -= 1;
    } else {
      b.alive = false;
    }
  }

  private startChestOpen(x: number, y: number) {
    if (this.chestOpening || this.chestClaimed) return;
    this.chestOpening = true;
    this.chestOpenAnim = 0;
    this.chestOpenX = x;
    this.chestOpenY = y;
    this.chestOpenSpawnedFx = false;
    this.message = "OPENING CHEST…";
    sfx.chest();
    this.addTrauma(0.35);
    this.burst(x, y - 8, "#ffd166", 18, "spark");
    this.markHud();
  }

  private updateChestOpen(d: number) {
    if (!this.chestOpening) return;
    // ~0.95s open animation
    this.chestOpenAnim = Math.min(1, this.chestOpenAnim + d / 0.95);
    const a = this.chestOpenAnim;
    // mid burst when lid halfway
    if (a >= 0.45 && !this.chestOpenSpawnedFx) {
      this.chestOpenSpawnedFx = true;
      this.burst(this.chestOpenX, this.chestOpenY - 16, "#ffd166", 36, "spark");
      this.burst(this.chestOpenX, this.chestOpenY - 20, "#fff3b0", 20, "spark");
      this.addTrauma(0.4);
      addZoomPunch(this.juice, 0.08);
      this.fx.fountain(this.chestOpenX, this.chestOpenY - 10, "#ffd166", 8);
      this.fx.fountain(this.chestOpenX, this.chestOpenY - 12, "#fff3b0", 4, 1.0, 60, 140);
    }
    // keep chest pickup visible for drawing open state
    for (const p of this.pickups) {
      if (p.kind === "chest") {
        p.bob += d * 2;
        p.alive = true;
      }
    }
    if (a >= 1) {
      this.chestOpening = false;
      this.openChest();
    }
    this.markHud();
  }

  private openChest() {
    if (this.chestClaimed) return;
    this.chestClaimed = true;
    this.chestOpenAnim = 1;
    this.choices = [];
    this.supplies = this.buildSupplyOffers();
    this.phase = "treasure";
    this.message = "TREASURE!";
    const bonus = 8 + this.stage * 2;
    this.player.coins += bonus;
    this.burst(this.chestOpenX || this.room.w / 2, (this.chestOpenY || this.room.h * 0.42) - 12, "#ffd166", 28);
    this.addFloater(
      this.chestOpenX || this.room.w / 2,
      (this.chestOpenY || this.room.h * 0.42) - 36,
      `+${bonus} ₿`,
      "#ffd166",
      1.25,
    );
    // hide jar after open
    for (const q of this.pickups) {
      if (q.kind === "crystal" && q.value === 0) q.alive = false;
    }
    this.markHud();
  }

  /** Treasure prizes: real loot, not another ability card draft */
  private buildSupplyOffers(): SupplyOffer[] {
    const st = this.stage;
    const pool: SupplyOffer[] = [
      {
        id: "coins",
        kind: "coins",
        title: "Coin Cache",
        desc: `Instant ₿${40 + st * 12}`,
        value: 40 + st * 12,
        color: "#ffd166",
        icon: "₿",
      },
      {
        id: "medkit",
        kind: "medkit",
        title: "Nano Medkit",
        desc: "Restore 50% HP",
        value: 0.5,
        color: "#3dff7a",
        icon: "+",
      },
      {
        id: "shield",
        kind: "shield",
        title: "Hard Shield",
        desc: "Full shield + i-frames",
        value: 4,
        color: "#7ecbff",
        icon: "◈",
      },
      {
        id: "atk",
        kind: "atk_chip",
        title: "Overclock Chip",
        desc: "+18% ATK this run",
        value: 1.18,
        color: "#ff6b4d",
        icon: "▲",
      },
      {
        id: "magnet",
        kind: "magnet_boost",
        title: "Loot Magnet",
        desc: "Bigger pull radius",
        value: 1.6,
        color: "#c084fc",
        icon: "◎",
      },
      {
        id: "weapon_trial",
        kind: "weapon_trial",
        title: "Weapon Trial",
        desc: "Temp equip next locked gun this run",
        value: 1,
        color: "#5cf2ff",
        icon: "⚔",
      },
    ];
    // shuffle pick 3
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    return pool.slice(0, 3);
  }

  selectSupply(id: string) {
    if (this.phase !== "treasure") return;
    const offer = this.supplies.find((s) => s.id === id);
    if (!offer) return;
    if (offer.kind === "coins") {
      this.player.coins += offer.value;
      this.addFloater(this.px, this.py - 28, `+${offer.value} ₿`, "#ffd166", 1.3);
      sfx.coin();
    } else if (offer.kind === "medkit") {
      const heal = Math.round(this.player.maxHp * offer.value);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.addFloater(this.px, this.py - 28, `+${heal} HP`, "#3dff7a", 1.2);
      sfx.pickup();
    } else if (offer.kind === "shield") {
      this.player.shield = Math.max(this.player.shield, 2);
      this.player.invuln = Math.max(this.player.invuln, offer.value);
      this.addFloater(this.px, this.py - 28, "SHIELD", "#7ecbff", 1.2);
      sfx.pickup();
    } else if (offer.kind === "atk_chip") {
      this.player.damage = Math.round(this.player.damage * offer.value);
      this.addFloater(this.px, this.py - 28, "ATK +18%", "#ff6b4d", 1.25);
      sfx.upgrade();
    } else if (offer.kind === "magnet_boost") {
      this.player.magnet = Math.max(this.player.magnet, 1) * offer.value;
      this.addFloater(this.px, this.py - 28, "MAGNET", "#c084fc", 1.2);
      sfx.upgrade();
    } else if (offer.kind === "weapon_trial") {
      const locked = (Object.keys(WEAPON_DEFS) as WeaponId[]).filter(
        (id) => !this.meta.unlockedWeapons.includes(id),
      );
      if (locked.length) {
        const pick = locked[Math.floor(Math.random() * locked.length)]!;
        // Temporary trial: equip without permanent unlock
        const prevList = this.meta.unlockedWeapons;
        this.meta = { ...this.meta, unlockedWeapons: [...prevList, pick], weapon: pick };
        this.swapWeaponInRun(pick);
        this.meta = { ...this.meta, unlockedWeapons: prevList, weapon: pick };
        this.addFloater(this.px, this.py - 28, `TRIAL ${WEAPON_DEFS[pick].name}`, "#5cf2ff", 1.3);
        sfx.upgrade();
      } else {
        this.player.coins += 30;
        this.addFloater(this.px, this.py - 28, "+30 ₿", "#ffd166", 1.2);
        sfx.coin();
      }
    }
    this.supplies = [];
    this.phase = "playing";
    this.message = "";
    this.burst(this.px, this.py, offer.color, 20, "spark");
    this.addTrauma(0.35);
    if (this.room.isTreasure && this.enemies.every((e) => !e.alive)) {
      this.enterClearFlow();
    }
    this.markHud();
  }

  /** Tier S — player opened share / dismissed */
  ackShareHook(shared: boolean) {
    this.creativeShareShown = true;
    this.justPerfectFlag = false;
    trackTierS(shared ? "share_open" : "share_dismiss");
  }

  update(dt: number) {
    let rawDt = Math.min(dt, 0.05);
    // Quantum clutch / boss slow-mo (feel only)
    try {
      if (this.quantumSlowMoT > 0) {
        rawDt *= this.quantumSlowScale || 0.45;
        this.quantumSlowMoT = Math.max(0, this.quantumSlowMoT - dt);
      }
    } catch { /* */ }
    this.time += rawDt;
    try {
      (this as { _flowSpd?: number })._flowSpd = flowSpeedMul(this.flowState);
    } catch { (this as { _flowSpd?: number })._flowSpd = 1; }
    this.muzzle = Math.max(0, this.muzzle - rawDt);
    this.damageFlash = Math.max(0, this.damageFlash - rawDt);
    this.weaponSwapAnim = Math.max(0, this.weaponSwapAnim - rawDt / 0.45);
    this.modeTeachT = Math.max(0, this.modeTeachT - rawDt);
    this.scenarioIntroT = Math.max(0, this.scenarioIntroT - rawDt);
    try {
      this.updateEchoGhosts(rawDt);
    } catch { /* */ }
    // Tier S + Horizon: creative-native FTUE (ad = first 12s)
    try {
      if (this.phase === "playing") {
        this.horizonRunTime = (this.horizonRunTime || 0) + rawDt;
        if (this.specterAllyT > 0) {
          this.specterAllyT = Math.max(0, this.specterAllyT - rawDt);
          // keep a bonus echo ghost presence while ally timer runs
          if (this.specterAllyT > 0 && (this.echoGhosts?.length || 0) < 2 && (this.time * 10 | 0) % 25 === 0) {
            try {
              const wcol = "#f0abfc";
              this.echoGhosts.push(spawnEchoGhost(this.px - 28, this.py, this.facing.x, this.facing.y, wcol, { life: 2.4, label: "SPECTER" }));
            } catch { /* */ }
          }
        }
        if (this.perfectDashFlash > 0) this.perfectDashFlash = Math.max(0, this.perfectDashFlash - rawDt);
        const rt = this.horizonRunTime || 0;
        const dashes = this.dashCountRun || 0;
        // Creative beat lines on S1 first 12s
        if (this.stage === 1 && rt < CREATIVE_FTUE.windowSec + 2) {
          const beat = creativeBeatLine(rt);
          if (!this.message || /MOVE|AUTO-FIRE|DASH|GHOST|ECHO|PERFECT/i.test(this.message) || this.message.length < 6) {
            this.message = beat;
          }
        }
        if (shouldForceCreativeDash(rt, dashes, this.stage) && !this.echoCoachForced) {
          this.echoCoachForced = true;
          this.message = CREATIVE_FTUE.beats[2].line;
          this.addFloater(this.px, this.py - 40, "DASH = ECHO", "#5cf2ff", 1.15);
          trackTierS("force_dash", { t: rt });
          if (!this.demoEchoSpawned) {
            this.demoEchoSpawned = true;
            try {
              this.echoGhosts.push(spawnEchoGhost(this.px - 30, this.py, this.facing.x || 0, this.facing.y || -1, "#5cf2ff", { life: 3.5, label: "DEMO ECHO" }));
              this.addFloater(this.px, this.py - 50, "THIS IS YOUR ECHO", "#5cf2ff", 1.3);
            } catch { /* */ }
          }
          trackHorizon("echo_coach_force", { t: rt });
        }
        const pRem = this.perfectDashState?.remaining ?? 0;
        if (
          shouldForcePerfectTeach({
            stage: this.stage,
            runTime: rt,
            dashCount: dashes,
            perfectUsed: pRem < 1 && dashes > 0,
            perfectRemaining: pRem,
          }) && !this.tierSPerfectTeach
        ) {
          this.tierSPerfectTeach = true;
          this.message = CREATIVE_FTUE.perfectTeach;
          this.addFloater(this.px, this.py - 48, "DOUBLE-TAP", "#f0abfc", 1.2);
          trackTierS("perfect_teach", { t: rt });
        }
      }
    } catch { /* */ }
    try {
      this.emo = emoTick(this.emo, rawDt);
      if (this.phase === "playing") {
        let nearest = 400;
        for (const en of this.enemies) {
          if (!en.alive) continue;
          const d = Math.hypot(en.x - this.px, en.y - this.py);
          if (d < nearest) nearest = d;
        }
        const dashed = (this.player.dashLeft || 0) > 0;
        if (dashed) this.stageDashes++;
        this.fingerprint = sampleFingerprint({
          weaponId: String(this.meta.weapon || "pulse_rail"),
          moveSpd: Math.hypot(this.moveInput?.x || 0, this.moveInput?.y || 0),
          dashed,
          orbits: this.orbits?.length || 0,
          critChance: (this.player as { critChance?: number }).critChance || 0.1,
          distToNearest: nearest,
          dt: rawDt,
          prev: this.fingerprint,
        });
      }
    } catch { /* */ }
    this.chapterCardT = Math.max(0, this.chapterCardT - rawDt);
    this.bossCardT = Math.max(0, this.bossCardT - rawDt);
    this.bossPhaseBannerT = Math.max(0, this.bossPhaseBannerT - rawDt);
    if (this.eliteBannerT > 0) this.eliteBannerT = Math.max(0, this.eliteBannerT - rawDt);
    if (this.evoBannerT > 0) this.evoBannerT = Math.max(0, this.evoBannerT - rawDt);
    if (this.treasureHintT > 0) this.treasureHintT = Math.max(0, this.treasureHintT - rawDt);
    if (this.multiKillBannerT > 0) this.multiKillBannerT = Math.max(0, this.multiKillBannerT - rawDt);
    if (this.bossTelegraphT > 0) this.bossTelegraphT = Math.max(0, this.bossTelegraphT - rawDt);
    // multi-kill decays if no kills for a bit — reset count slowly
    if (this.multiKillBannerT <= 0 && this.multiKillCount > 0 && this.phase === "playing") {
      // soft decay handled by not resetting on timer; reset on stage start only
    }
    this.healAnim = Math.max(0, this.healAnim - rawDt / 0.55);
    const scale = updateJuice(this.juice, rawDt);
    this.shake = this.juice.trauma * this.juice.trauma;
    if (scale <= 0) return;
    const d = rawDt * scale;

    for (const p of this.petals) {
      p.y += p.sp * d;
      p.x += Math.sin(this.time + p.a) * 16 * d;
      if (p.y > this.room.h + 20) {
        p.y = -10;
        p.x = Math.random() * this.room.w;
      }
    }

    if (this.phase === "boss_intro") {
      this.clearTimer -= d;
      if (this.clearTimer <= 0) {
        this.phase = "playing";
        this.message = "";
        this.markHud();
      }
      return;
    }

    if (this.phase === "clear_offer") {
      this.clearTimer -= d;
      this.updateMovement(d, true);
      this.vacuumLoot();
      this.bullets = [];
      this.updateParticles(d);
      this.updateCam(d);
      // auto-skip offer after timeout (don't block FTUE forever)
      if (this.clearTimer <= 0) this.claimClearOffer(false);
      this.markHud();
      return;
    }

    if (this.phase === "clear") {
      // Legacy portal path — auto-advance immediately (portal walk removed)
      this.confirmStageTransition();
      return;
    }

    if (this.phase === "stage_transition") {
      this.clearTimer -= d;
      this.bullets = [];
      this.updateParticles(d);
      this.updateCam(d);
      if (this.clearTimer <= 0) {
        this.confirmStageTransition();
        return;
      }
      this.markHud();
      return;
    }

    if (this.phase === "death_cam") {
      this.clearTimer -= d;
      this.markHud();
      if (this.clearTimer <= 0) {
        const gemCost = (MONETIZATION as { gemReviveCost?: number }).gemReviveCost ?? 40;
        this.canRevive =
          this.freeRevivesLeft > 0 ||
          this.adRevivesLeft > 0 ||
          (this.meta.gems ?? 0) >= gemCost;
        if (this.canRevive) {
          this.phase = "revive";
          this.message = "REVIVE?";
          this.clearTimer = STAGE_RULES.reviveOfferSeconds;
        } else {
          this.gameOver();
        }
      }
      return;
    }

    if (this.phase === "revive") {
      this.clearTimer -= d;
      this.markHud();
      if (this.clearTimer <= 0) this.gameOver();
      return;
    }

    // Treasure wait before chest open still allows move
    if (this.phase === "treasure" && this.supplies.length > 0) {
      // Keep open chest visible behind prize UI
      this.updateParticles(d);
      this.updateCam(d);
      this.markHud();
      return;
    }

    if (this.phase === "treasure" && this.supplies.length === 0 && this.choices.length === 0) {
      this.updateMovement(d, true);
      this.player.dashCd = Math.max(0, this.player.dashCd - d);
      // Opening animation takes priority
      if (this.chestOpening) {
        this.updateChestOpen(d);
        this.updateCam(d);
        this.updateParticles(d);
        return;
      }
      // Open only when hero walks up to chest
      const CHEST_TOUCH = 78;
      for (const p of this.pickups) {
        if (p.kind === "chest" && p.alive) {
          p.bob += d * 3;
          const near = dist(p.x, p.y, this.px, this.py) < CHEST_TOUCH;
          if (near && !this.chestOpening && !this.chestClaimed) {
            this.startChestOpen(p.x, p.y);
            track(AnalyticsEvents.TREASURE_OPEN, { stage: this.stage, open: "walkup" });
            break;
          }
        }
      }
      if (!this.chestOpening && !this.chestClaimed) {
        this.message = "✦ WALK TO THE CHEST";
      }
      this.updateCam(d);
      this.updateParticles(d);
      return;
    }

    if (this.phase !== "playing") return;

    if (this.combo > 0) {
      this.comboTimer -= d;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.markHud();
      }
    }

    this.updateMovement(d, false);
    this.player.invuln = Math.max(0, this.player.invuln - d);
    this.player.dashCd = Math.max(0, this.player.dashCd - d);
    this.player.medkitCd = Math.max(0, (this.player.medkitCd ?? 0) - d);

    // Orbits
    for (const o of this.orbits) {
      o.angle += d * (2.8 + this.player.orbit * 0.35);
      o.damage = Math.round(this.player.damage * 0.55);
      const bx = this.px + Math.cos(o.angle) * o.radius;
      const by = this.py + Math.sin(o.angle) * o.radius;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (dist(bx, by, e.x, e.y) < e.radius + 10) {
          const key = e.id;
          const cd = this.orbitHitCd.get(key) ?? 0;
          if (cd > 0) continue;
          this.orbitHitCd.set(key, 0.12);
          e.hp -= o.damage;
          e.flash = 0.05;
          this.addFloater(e.x, e.y - 8, `-${o.damage}`, "#ff2d95", 0.85);
          if (e.hp <= 0) this.killEnemy(e);
        }
      }
    }
    for (const [id, t] of [...this.orbitHitCd.entries()]) {
      const nt = t - d;
      if (nt <= 0) this.orbitHitCd.delete(id);
      else this.orbitHitCd.set(id, nt);
    }

    this.fireCd -= d;
    if (this.fireCd <= 0) {
      this.firePlayer();
      this.fireCd = 1 / this.player.attackRate;
    }
    if (this.player.laser > 0) {
      this.laserCd -= d;
      if (this.laserCd <= 0) {
        this.fireLaser();
        this.laserCd = 2.8 / this.player.laser;
      }
    }

    this.updateEnemies(d);
    this.updateBullets(d);
    tickCovers(this.room.covers, d);
    this.interestHintsTick();
    this.updatePickups(d);

    if (this.phase === "playing" && this.enemies.every((e) => !e.alive) && (!this.room.isTreasure || (this as { _treasurePending?: boolean })._treasurePending)) {
      this.enterClearFlow();
    }

    // Compact dead entities in-place (no new array / GC)
    compactInPlace(this.enemies, (e) => e.alive);
    compactInPlace(this.bullets, (b) => b.alive);
    compactInPlace(this.pickups, (p) => p.alive);
    this.updateParticles(d);
    this.updateCam(d);
  }

  private updateMovement(d: number, allowDash: boolean) {
    let mx = this.moveInput.x;
    let my = this.moveInput.y;
    let speed = this.player.moveSpeed;
    if (this.player.dashLeft > 0) {
      this.player.dashLeft -= d;
      speed = this.player.moveSpeed * 3.6;
      mx = this.facing.x;
      my = this.facing.y;
      // Afterimages: every ~3rd frame equivalent, and only if quality allows
      if (Math.random() < 0.22) {
        spawnAfterimage(this.juice, this.px, this.py, Math.atan2(this.facing.y, this.facing.x));
      }
    } else if (!allowDash && len(mx, my) < 0.01) {
      // idle
    }
    if (len(mx, my) > 0 || this.player.dashLeft > 0) {
      this.px += mx * speed * d;
      this.py += my * speed * d;
      // Facing: combat aim > move. Never face feet-direction while shooting upward.
      if (this.player.dashLeft <= 0) {
        const aim = this.nearestEnemy(this.px, this.py, 560);
        if (aim) {
          this.facing = norm(aim.x - this.px, aim.y - this.py);
        } else if (len(this.moveInput.x, this.moveInput.y) > 0.05) {
          this.facing = { ...this.moveInput };
        }
      }
    }
    this.px = clamp(this.px, 40, this.room.w - 40);
    this.py = clamp(this.py, 40, this.room.h - 40);
    const resolved = resolveCircleWall(this.px, this.py, this.player.radius, allSolidWalls(this.room));
    this.px = resolved.x;
    this.py = resolved.y;
  }

  private updateCam(_d: number) {
    // Static arena — map never pans with hero (no blue edge sliding)
    this.cam.x = this.room.w * 0.5;
    this.cam.y = this.room.h * 0.5;
  }

  private updateParticles(d: number) {
    for (const f of this.floaters) {
      f.life -= d;
      f.y += f.vy * d;
    }
    compactInPlace(this.floaters, (f) => f.life > 0);
    this.fx.loadHint = this.enemies.length + this.bullets.length;
    this.fx.update(d);
  }

  private updateEnemies(d: number) {
    this._aiPack = null;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.freezeT > 0) e.freezeT -= d;
      if (e.poisonT > 0) {
        e.poisonT -= d;
        e.hp -= e.poisonDps * d;
        if (e.hp <= 0) this.killEnemy(e);
      }
      if (e.blazeT > 0) {
        e.blazeT -= d;
        e.hp -= e.blazeDps * d;
        if (e.hp <= 0) this.killEnemy(e);
      }
      if ((e.eliteRegen ?? 0) > 0 && e.hp > 0 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.eliteRegen! * d);
      }
      if (!e.alive) continue;

      // —— anim clocks ——
      e.animT = (e.animT ?? 0) + d;
      e.flash = Math.max(0, e.flash - d);
      e.squash = Math.max(0, (e.squash ?? 0) - d * 4.5);
      e.dashAnim = Math.max(0, (e.dashAnim ?? 0) - d * 2.8);
      e.muzzle = Math.max(0, (e.muzzle ?? 0) - d * 6);
      e.atkTele = Math.max(0, (e.atkTele ?? 0) - d * 1.8);
      if (e.dashCd != null && e.dashCd > 0) e.dashCd -= d;
      if (e.windup != null && e.windup > 0) e.windup -= d;

      // Pack call buff: shaman/elite finished windup → ally speed
      if ((e.kind === "shaman" || e.kind === "elite") && (e.windup ?? 0) <= 0 && (e as Enemy & { _packArmed?: boolean })._packArmed) {
        (e as Enemy & { _packArmed?: boolean })._packArmed = false;
        e.dashCd = AI_PARAMS.packCall.cd;
        for (const o of this.enemies) {
          if (!o.alive || o.id === e.id) continue;
          if (dist(o.x, o.y, e.x, e.y) < AI_PARAMS.packCall.range) {
            (o as Enemy & { packBuffT?: number }).packBuffT = 3;
            o.speed *= 1.15;
          }
        }
        this.message = "PACK RALLY";
        this.burst(e.x, e.y, "#e879f9", 12, "spark");
        sfx.warn();
      }
      if ((e.windup ?? 0) > 0.01 && (e.kind === "shaman" || e.kind === "elite")) {
        (e as Enemy & { _packArmed?: boolean })._packArmed = true;
      }
      // tick pack buff
      const pb = (e as Enemy & { packBuffT?: number }).packBuffT;
      if (pb != null && pb > 0) {
        (e as Enemy & { packBuffT?: number }).packBuffT = pb - d;
        if ((e as Enemy & { packBuffT?: number }).packBuffT! <= 0) {
          e.speed /= 1.15;
        }
      }

      const def = ENEMY_DEFS[e.kind];
      const slow = e.freezeT > 0 ? 0.38 : 1;
      const toP = norm(this.px - e.x, this.py - e.y);
      const dtpReal = dist(this.px, this.py, e.x, e.y);
      const ai = def?.ai ?? "chase";
      e.face = Math.atan2(toP.y, toP.x);

      const ox = e.x;
      const oy = e.y;
      let action: NonNullable<Enemy["action"]> = "idle";

      // Hold still while windup aiming (readable telegraph)
      const winding = (e.windup ?? 0) > 0;

      if (!winding) {
        if (ai === "boss") {
          const bp = getBossDef(e.bossId ?? this.currentBossId);
          e.phase = (e.phase ?? 0) + d;
          e.patternT = (e.patternT ?? 0) + d;
          const hpRatio = e.hp / Math.max(1, e.maxHp);
          const enrage = hpRatio < bp.enrageHp;
          const rage2 = hpRatio < bp.rage2Hp;
          const cycle = rage2 ? bp.cycleRage2 : enrage ? bp.cycleEnrage : bp.cycleNormal;
          const phaseId = bossPhaseAt(e.bossId ?? this.currentBossId, e.phase ?? 0, cycle);
          const pat =
            phaseId === "hunt" || phaseId === "shock_ring" || phaseId === "storm_pulse"
              ? 0
              : phaseId === "strafe" || phaseId === "freeze_field" || phaseId === "sandstorm"
                ? 1
                : phaseId === "artillery" || phaseId === "summon" || phaseId === "teleport"
                  ? 2
                  : 3;
          e.pattern = pat;
          (e as Enemy & { phaseId?: string }).phaseId = phaseId;

          // Unique phase graphs
          if (phaseId === "freeze_field" && (e.dashCd ?? 0) <= 0) {
            e.dashCd = 2.2;
            e.atkTele = 1;
            this.message = "❄ FREEZE FIELD";
            // radial freeze bolts
            for (let i = 0; i < 10; i++) {
              const ang = (i / 10) * Math.PI * 2 + (e.phase ?? 0);
              if (!this.allowEnemyBullet()) break;
              this.bullets.push({
                id: this.uid(), x: e.x, y: e.y,
                vx: Math.cos(ang) * 140, vy: Math.sin(ang) * 140,
                damage: Math.round(e.damage * 0.55), radius: 5, life: 1.8,
                fromPlayer: false, pierceLeft: 0, ricochetLeft: 0,
                freeze: 1.4, poison: 0, bolt: 0, blaze: 0,
                hitIds: new Set(), alive: true, style: "cryo", ownerKind: "boss", trail: true,
              });
            }
            this.burst(e.x, e.y, "#7dd3fc", 18, "spark");
          } else if (phaseId === "teleport" && (e.dashCd ?? 0) <= 0) {
            e.dashCd = 1.8;
            const a = Math.random() * Math.PI * 2;
            e.x = clamp(this.px + Math.cos(a) * 160, 60, this.room.w - 60);
            e.y = clamp(this.py + Math.sin(a) * 160, 60, this.room.h - 60);
            e.dashAnim = 1;
            this.burst(e.x, e.y, "#a78bfa", 14, "spark");
            this.message = "◈ VOID STEP";
            sfx.dash();
          } else if (phaseId === "sandstorm" && (e.dashCd ?? 0) <= 0) {
            e.dashCd = 2.5;
            this.message = "砂 SANDSTORM";
            for (let i = 0; i < 14; i++) {
              const ang = Math.random() * Math.PI * 2;
              if (!this.allowEnemyBullet()) break;
              this.bullets.push({
                id: this.uid(), x: e.x, y: e.y,
                vx: Math.cos(ang) * (90 + Math.random() * 80),
                vy: Math.sin(ang) * (90 + Math.random() * 80),
                damage: Math.round(e.damage * 0.4), radius: 4, life: 1.4,
                fromPlayer: false, pierceLeft: 0, ricochetLeft: 0,
                freeze: 0, poison: 0, bolt: 0, blaze: 0.5,
                hitIds: new Set(), alive: true, style: "flame", ownerKind: "boss", trail: true,
              });
            }
          } else if ((phaseId === "shock_ring" || phaseId === "storm_pulse") && (e.dashCd ?? 0) <= 0 && dtpReal < 200) {
            e.dashCd = 2.0;
            e.atkTele = 1;
            this.message = "⚡ SHOCK RING";
            for (let i = 0; i < 12; i++) {
              const ang = (i / 12) * Math.PI * 2;
              if (!this.allowEnemyBullet()) break;
              this.bullets.push({
                id: this.uid(), x: e.x, y: e.y,
                vx: Math.cos(ang) * 200, vy: Math.sin(ang) * 200,
                damage: Math.round(e.damage * 0.7), radius: 5, life: 1.2,
                fromPlayer: false, pierceLeft: 0, ricochetLeft: 0,
                freeze: 0, poison: 0, bolt: 1, blaze: 0,
                hitIds: new Set(), alive: true, style: "bolt", ownerKind: "boss", trail: true,
              });
            }
          }

          if (enrage && !(e as Enemy & { _enraged?: boolean })._enraged) {
            (e as Enemy & { _enraged?: boolean })._enraged = true;
            sfx.bossEnrage();
            this.message = bp.enrageLine;
            this.addTrauma(0.55 + COMP_LOOP.c2.enrageScreenFlash * 0.2);
            e.speed *= 1.12;
            this.damageFlash = Math.max(this.damageFlash, COMP_LOOP.c2.enrageScreenFlash);
            this.addFloater(e.x, e.y - 60, "ENRAGED", "#ff2d55", 1.5);
            try { haptic("heavy"); addZoomPunch(this.juice, 0.08); } catch { /* */ }
          }
          const lead = bp.leadBase + (enrage ? bp.leadEnrage : 0);
          const pred = norm(this.px + this.moveInput.x * this.player.moveSpeed * lead - e.x, this.py + this.moveInput.y * this.player.moveSpeed * lead - e.y);
          if (pat === 0 || (enrage && pat !== 2)) {
            const sp = e.speed * (enrage ? bp.enrageHuntMul : bp.huntSpeedMul) * (rage2 ? bp.rage2HuntMul : 1);
            e.x += pred.x * sp * slow * d;
            e.y += pred.y * sp * slow * d;
            action = enrage ? "charge" : "walk";
            if (dtpReal < bp.slamRange && (e.dashCd ?? 0) <= 0) {
              e.dashCd = enrage ? bp.slamCdEnrage : bp.slamCd;
              // COMP_LOOP c2: slam telegraph ring
              this.bossTelegraphT = Math.max(COMP_LOOP.c2.slamTelegraphSec, BOSS_TELE.warnSec);
              this.bossTelegraphX = e.x;
              this.bossTelegraphY = e.y;
              this.bossTelegraphR = bp.slamHitRange * COMP_LOOP.c2.slamTelegraphRangeMul;
              this.addFloater(e.x, e.y - e.radius - 20, "SLAM!", bp.tint || "#ff2d55", 1.1);
              e.dashAnim = 1; e.squash = 0.7; e.atkTele = 1;
              this.addTrauma(0.65); addHitStop(this.juice, 0.04); sfx.bossSlam();
              this.burst(e.x, e.y, bp.tint, 22, "spark");
              if (dtpReal < bp.slamHitRange) this.damagePlayer(Math.round(e.damage * bp.slamDmgMul), e.x, e.y);
              for (let i = 0; i < bp.shockwaveCount; i++) {
                const ang = (i / bp.shockwaveCount) * Math.PI * 2;
                this.bullets.push({ id: this.uid(), x: e.x, y: e.y, vx: Math.cos(ang) * bp.shockwaveSpeed, vy: Math.sin(ang) * bp.shockwaveSpeed, damage: Math.round(e.damage * bp.shockwaveDmgMul), radius: 6, life: 1.55, fromPlayer: false, pierceLeft: 0, ricochetLeft: 0, freeze: bp.freeze, poison: bp.poison, bolt: bp.bolt, blaze: bp.blaze, hitIds: new Set(), alive: true, style: bp.style, ownerKind: "boss", trail: true });
              }
              action = "dash";
            }
          } else if (pat === 1) {
            const side = { x: -pred.y, y: pred.x };
            const orbit = Math.sin((e.phase ?? 0) * 2.2);
            e.x += (pred.x * 0.35 + side.x * orbit) * e.speed * 1.25 * slow * d;
            e.y += (pred.y * 0.35 + side.y * orbit) * e.speed * 1.25 * slow * d;
            action = "strafe";
          } else if (pat === 2) {
            e.x += pred.x * e.speed * 0.15 * slow * d;
            e.y += pred.y * e.speed * 0.15 * slow * d;
            action = "windup";
            e.atkTele = Math.max(e.atkTele ?? 0, 0.85);
            const aliveEscort = this.enemies.filter((o) => o.alive && !o.isBoss).length;
            const need = enrage ? bp.escortEnrageMin : bp.escortMin;
            if (aliveEscort < need && (e.dashCd ?? 0) <= 0) {
              e.dashCd = bp.summonCd;
              const sk = bossSummonKind(bp, this.stage);
              const n = enrage ? bp.summonCountEnrage : bp.summonCount;
              for (let i = 0; i < n; i++) {
                const a = this.time * 3 + i * 2.1;
                const minion = this.spawnEnemy(sk as EnemyKind, e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70);
                minion.hp = minion.maxHp = Math.round(minion.hp * 0.75);
                this.enemies.push(minion);
              }
              this.message = bp.summonLine; sfx.warn(); this.burst(e.x, e.y, bp.tint, 16, "spark");
            }
          } else {
            e.x += pred.x * e.speed * bp.chargeSpeedMul * slow * d;
            e.y += pred.y * e.speed * bp.chargeSpeedMul * slow * d;
            action = "charge";
          }
          setMusicIntensity(enrage ? 0.9 : 0.55 + (1 - hpRatio) * 0.3);
          // S4 phase banner on phase id change (use graph phaseId)
          try {
            if (phaseId && (this as any)._lastBossPhaseId !== phaseId) {
              (this as any)._lastBossPhaseId = phaseId;
              const label = String(phaseId).replace(/_/g, " ").toUpperCase();
              const ban = bossPhaseBanner(label, bp.tint || this.bossCardAccent || "#ff2d95");
              this.bossPhaseBannerT = BOSS_TELE.labelHold;
              this.bossPhaseBannerTitle = ban.title;
              this.bossPhaseBannerAccent = ban.accent;
              this.bossTelegraphT = Math.max(this.bossTelegraphT || 0, BOSS_TELE.warnSec * 0.85);
              this.bossTelegraphX = e.x;
              this.bossTelegraphY = e.y;
              this.bossTelegraphR = BOSS_TELE.slamR;
              this.addFloater(e.x, e.y - e.radius - 30, ban.title, ban.accent, 1.2);
              try { addHitStop(this.juice, 0.06); addZoomPunch(this.juice, 0.05); } catch { /* */ }
            }
          } catch { /* */ }
        } else {
          if (!this._aiPack) {
            this._aiPack = this.enemies.filter((o) => o.alive).map((o) => ({ x: o.x, y: o.y, id: o.id }));
          }
          const steer = steerEnemy(e, {
            px: this.px, py: this.py,
            pvx: this.moveInput.x * this.player.moveSpeed,
            pvy: this.moveInput.y * this.player.moveSpeed,
            facingX: this.facing.x, facingY: this.facing.y,
            stage: this.stage, dt: d, slow, pack: this._aiPack,
            coverPoints: this.room.coverPoints,
          });
          if (steer.windupWant && (e.windup ?? 0) <= 0) {
            e.windup = steer.windupWant; e.atkTele = 1; action = "windup"; sfx.warn();
          } else if (steer.tryDash) {
            e.dashCd = AI_PARAMS.dash.dashCd; e.dashAnim = 1; e.flash = 0.12; e.squash = 0.55;
            this.burst(e.x, e.y, "#a78bfa", 8, "spark"); e.shootCd = 0; action = "dash"; sfx.dash();
            e.x += steer.x * e.speed * slow * d; e.y += steer.y * e.speed * slow * d;
          } else {
            e.x += steer.x * e.speed * slow * d; e.y += steer.y * e.speed * slow * d;
            action = steer.action;
            if (action === "charge") e.squash = Math.max(e.squash ?? 0, 0.35);
          }
          if (steer.faceX != null && steer.faceY != null) e.face = Math.atan2(steer.faceY, steer.faceX);
        }
      } else {
        action = "windup";
        e.atkTele = Math.max(e.atkTele ?? 0, 0.7);
      }

      const er = resolveCircleWall(e.x, e.y, e.radius, allSolidWalls(this.room));
      e.x = clamp(er.x, 40, this.room.w - 40);
      e.y = clamp(er.y, 40, this.room.h - 40);

      // velocity → walk cycle
      const mdx = e.x - ox;
      const mdy = e.y - oy;
      e.moveSpd = Math.hypot(mdx, mdy) / Math.max(d, 0.0001);
      // Advance walk only when moving — prevents idle "jerk"
      if (e.moveSpd > 10) {
        e.walkCycle = ((e.walkCycle ?? 0) + d * 8.5) % 100;
      }
      // Keep shoot pose briefly after fire
      if ((e.muzzle ?? 0) > 0) {
        e.muzzle = Math.max(0, (e.muzzle ?? 0) - d);
        if ((e.muzzle ?? 0) > 0.04) e.action = "shoot";
      }
      e.prevX = e.x;
      e.prevY = e.y;
      if (e.moveSpd > 20 && action === "idle") action = "walk";
      e.action = action;

      for (const o of this.enemies) {
        if (!o.alive || o.id === e.id) continue;
        const dd = dist(e.x, e.y, o.x, o.y);
        const minD = e.radius + o.radius;
        if (dd <= 0) continue;
        if (dd < minD) {
          const push = (minD - dd) * 0.55;
          const n = norm(e.x - o.x, e.y - o.y);
          e.x += n.x * push;
          e.y += n.y * push;
        } else if (dd < minD * 2.2) {
          const n = norm(e.x - o.x, e.y - o.y);
          const soft = (1 - dd / (minD * 2.2)) * 28 * d;
          e.x += n.x * soft;
          e.y += n.y * soft;
        }
      }

      if (dtpReal < e.radius + this.player.radius - 2) {
        const touch = e.isElite
          ? clampEliteHit(e.damage, this.player.maxHp)
          : e.damage;
        this.damagePlayer(touch, e.x, e.y, e.isElite ? "elite" : e.kind);
      }

      const loadout = ENEMY_LOADOUT[e.kind];
      const canShoot = !!(loadout && loadout.range > 0 && loadout.pattern !== "none");
      if (canShoot && loadout) {
        e.shootCd -= d;
        if (e.shootCd <= 0 && dtpReal < loadout.range) {
          // Telegraph for sniper / turret / boss / grenadier before shot
          const needsTele =
            e.kind === "sniper" ||
            e.kind === "turret" ||
            e.kind === "boss" ||
            e.kind === "grenadier" ||
            e.kind === "elite" ||
            e.kind === "frost";
          if (needsTele && (e.windup ?? 0) <= 0 && (e.atkTele ?? 0) < 0.15) {
            e.windup = e.kind === "sniper" ? 0.45 : e.kind === "boss" ? 0.35 : 0.28;
            e.atkTele = 1;
            e.action = "windup";
            e.shootCd = 0.02; // re-check next frames
            continue;
          }
          if ((e.windup ?? 0) > 0) {
            e.action = "windup";
            continue;
          }

          e.shootCd = loadout.shootCd * (e.isElite ? ELITE_COMBAT.fireCdMul : 1) * 1.08;
          e.muzzle = Math.max(e.muzzle ?? 0, 0.18);
          e.action = "shoot";
          e.squash = Math.max(e.squash ?? 0, 0.35);
          let pattern = loadout.pattern;
          let style = loadout.style;
          if (e.kind === "boss") {
            const hpRatio = e.hp / e.maxHp;
            const pat = e.pattern ?? 0;
            if (hpRatio < 0.2) {
              pattern = "nova6";
              style = "boss";
              e.shootCd = 0.55;
            } else if (hpRatio < 0.4 || pat === 2) {
              pattern = "ring8";
              style = "boss";
              e.shootCd = 0.95;
            } else if (hpRatio < 0.65 || pat === 1) {
              pattern = "spiral4";
              style = "nova";
              e.shootCd = 0.55;
            } else {
              pattern = "fan5";
              style = "boss";
              e.shootCd = 0.42;
            }
          }
          if (e.isElite && e.kind !== "boss") {
            // P2: mod-flavored shot upgrades
            const mod = e.eliteModId;
            if (mod === "hasted" && pattern === "single") pattern = "burst2";
            else if (mod === "armored" && Math.random() < 0.35) pattern = "spread3";
            else if (mod === "shielded" && Math.random() < 0.3) pattern = "arc2";
            else if (mod === "splitting" && Math.random() < 0.4) pattern = "spread3";
            else if (mod === "vampiric" && Math.random() < 0.3) pattern = "burst2";
            else if (Math.random() < 0.28 && pattern === "single") pattern = "spread3";
            // haste elites shoot even faster
            if (mod === "hasted") e.shootCd *= ELITE_COMBAT.hasteFireCdMul;
            if (mod === "armored") e.shootCd *= ELITE_COMBAT.armorFireCdMul;
          }
          const ep = ENEMY_SHOT_PHYS[e.kind] ?? physForStyle(style);
          const spd =
            ep.speedAbs ??
            (e.kind === "sniper" ? 420 : e.kind === "boss" ? 280 : 230);
          // Lead target — smarter aim (sniper/boss lead harder)
          const leadSec =
            e.kind === "sniper" ? 0.28 : e.kind === "boss" ? 0.22 : e.kind === "turret" ? 0.18 : 0.12;
          const tpx = this.px + this.moveInput.x * this.player.moveSpeed * leadSec;
          const tpy = this.py + this.moveInput.y * this.player.moveSpeed * leadSec;
          const baseAng = Math.atan2(tpy - e.y, tpx - e.x);
          const angs = enemyShotAngles(pattern, baseAng, this.time);
          e.muzzle = 0.18;
          e.squash = Math.max(e.squash ?? 0, 0.4);
          e.action = "shoot";
          e.atkTele = 0.25;
          sfx.enemyShoot(e.kind);
          for (const ang0 of angs) {
            let ang = ang0;
            // tighter accuracy for elite threats
            if (e.kind !== "turret" && e.kind !== "sniper" && e.kind !== "boss") {
              ang += (Math.random() - 0.5) * 0.04;
            }
            this.bullets.push({
              id: this.uid(),
              x: e.x + Math.cos(ang) * (e.radius * 0.65),
              y: e.y + Math.sin(ang) * (e.radius * 0.65),
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              damage: (() => {
                let d = Math.round(
                  e.damage *
                    ep.dmgMul *
                    (e.kind === "sniper" ? 1.3 : e.kind === "brute" ? 0.55 : 1) *
                    (e.isElite ? ELITE_COMBAT.bulletDmgMul : 1) *
                    ((this as { runEnemyDmgMul?: number }).runEnemyDmgMul || 1),
                );
                if (e.isElite) d = clampEliteHit(d, this.player.maxHp);
                return d;
              })(),
              radius: ep.radius * (e.kind === "swarmling" ? 0.85 : 1),
              life: ep.life,
              fromPlayer: false,
              pierceLeft: e.kind === "sniper" ? 1 : 0,
              ricochetLeft: 0,
              freeze: loadout.freeze ?? 0,
              poison: loadout.poison ?? 0,
              bolt: loadout.bolt ?? 0,
              blaze: loadout.blaze ?? 0,
              hitIds: new Set(),
              alive: true,
              style,
              ownerKind: e.kind,
              trail: ep.trail,
              drag: ep.drag,
              gravity: ep.gravity,
              homing: ep.homing,
              homingRange: ep.homingRange,
              bounceRestitution: ep.bounceRestitution,
              knockback: ep.knockback,
              substepCap: ep.substepCap,
              spin: 0,
              spinVel:
                style === "orb" || style === "plasma"
                  ? 6
                  : style === "grenade"
                    ? 4
                    : style === "flame"
                      ? 3
                      : 2,
            });
          }
        }
      }
    }
  }

  /** Gate enemy bullet spawns */
  private allowEnemyBullet(): boolean {
    return canSpawnEnemyBullet(countWhere(this.bullets, (b) => b.alive && !b.fromPlayer));
  }
  private allowPlayerBullet(): boolean {
    return canSpawnPlayerBullet(countWhere(this.bullets, (b) => b.alive && b.fromPlayer));
  }

  private spawnCoverLoot(c: CoverProp) {
    if (c.looted) return;
    c.looted = true;
    const loot = rollCoverLoot(c.kind);
    for (let i = 0; i < loot.coins; i++) {
      const ang = (i / Math.max(1, loot.coins)) * Math.PI * 2 + Math.random() * 0.4;
      this.pickups.push({
        id: this.uid(),
        x: c.x + Math.cos(ang) * (10 + i * 3),
        y: c.y + Math.sin(ang) * (8 + i * 2),
        kind: "coin",
        value: 1,
        life: 12,
        bob: Math.random() * 10,
        alive: true,
      });
    }
    if (loot.heart) {
      this.pickups.push({
        id: this.uid(),
        x: c.x,
        y: c.y - 12,
        kind: "heart",
        value: Math.round(this.player.maxHp * 0.14),
        life: 14,
        bob: 1,
        alive: true,
      });
    }
    if (loot.shield) {
      this.pickups.push({
        id: this.uid(),
        x: c.x + 12,
        y: c.y - 8,
        kind: "shield",
        value: 1,
        life: 14,
        bob: 2,
        alive: true,
      });
    }
    if (loot.gem) {
      this.pickups.push({
        id: this.uid(),
        x: c.x - 10,
        y: c.y - 10,
        kind: "crystal",
        value: 1,
        life: 16,
        bob: 3,
        alive: true,
      });
    }
    this.burst(c.x, c.y, "#ffd166", 12, "spark");
    sfx.coin();
  }

  private updateBullets(d: number) {
    // Cap huge frame hitches so we never explode substep work
    const dt = Math.min(d, 0.05);
    const walls = allSolidWalls(this.room);

    // Spatial hash: enemies once per frame; walls static after room build
    this.rebuildEnemyHash();
    const eHash = this.enemyHash;
    const wHash = this.wallHash;
    const qbuf = this.hashQueryBuf;

    for (const b of this.bullets) {
      if (!b.alive) continue;

      const drag = b.drag ?? 0;
      const grav = b.gravity ?? 0;
      const homing = b.homing ?? 0;
      const hRange = b.homingRange ?? 0;
      const rest = b.bounceRestitution ?? 0.85;
      const cap = b.substepCap ?? b.substeps ?? 2;

      // --- Forces once per frame ---
      if (homing > 0 && hRange > 0) {
        let tx = 0;
        let ty = 0;
        let found = false;
        if (b.fromPlayer) {
          const t = this.nearestEnemy(b.x, b.y, hRange, b.hitIds);
          if (t) {
            tx = t.x;
            ty = t.y;
            found = true;
          }
        } else {
          const dd = dist(b.x, b.y, this.px, this.py);
          if (dd < hRange) {
            tx = this.px;
            ty = this.py;
            found = true;
          }
        }
        if (found) {
          const desired = Math.atan2(ty - b.y, tx - b.x);
          const cur = Math.atan2(b.vy, b.vx);
          const turn = angleDelta(cur, desired);
          const maxTurn = homing * dt;
          const applied = clamp(turn, -maxTurn, maxTurn);
          const sp = len(b.vx, b.vy);
          const na = cur + applied;
          b.vx = Math.cos(na) * sp;
          b.vy = Math.sin(na) * sp;
        }
      }

      if (grav !== 0) b.vy += grav * dt;

      if (drag > 0) {
        const keep = Math.max(0, 1 - drag * dt);
        b.vx *= keep;
        b.vy *= keep;
      }

      if (b.spinVel) b.spin = (b.spin ?? 0) + b.spinVel * dt;

      const speed = len(b.vx, b.vy);
      const steps = adaptiveSubsteps(speed, dt, cap);
      const step = dt / steps;

      for (let s = 0; s < steps; s++) {
        if (!b.alive) break;

        b.x += b.vx * step;
        b.y += b.vy * step;

        // Walls + destructible cover via spatial hash
        // walls[] = layout walls + solid covers (same order as wallHash)
        if (!b.laser && walls.length > 0) {
          const layoutN = this.room.walls.length;
          const living = solidCovers(this.room.covers);
          const cand = wHash.query(b.x, b.y, b.radius + WALL_BROADPHASE_PAD);
          for (let wi = 0; wi < cand.length; wi++) {
            const idx = cand[wi]!;
            const w = walls[idx]!;
            if (!circleRect(b.x, b.y, b.radius, w)) continue;

            const coverHit =
              idx >= layoutN ? living[idx - layoutN] : undefined;

            // Half-height: high lobs pass free
            if (
              coverHit &&
              coverHit.height === "half" &&
              bulletClearsHalfCover(b.style, b.laser)
            ) {
              continue;
            }

            const cx = clamp(b.x, w.x, w.x + w.w);
            const cy = clamp(b.y, w.y, w.y + w.h);

            if (coverHit) {
              const baseDmg = (b.damage ?? 18) * (b.fromPlayer ? 1 : 0.7);
              const soft = isSoftCoverPierce(
                coverHit,
                b.style,
                b.laser,
                (b as { softPierced?: boolean }).softPierced,
              );

              if (soft) {
                // Sprint 6 soft-cover: chip + pierce at ×0.5 damage
                const res = damageCover(coverHit, baseDmg * SOFT_COVER_CHIP_MUL);
                this.burst(b.x, b.y, "#cbd5e1", 3, "spark");
                b.damage = (b.damage ?? 18) * SOFT_COVER_DMG_MUL;
                (b as { softPierced?: boolean }).softPierced = true;
                if (res.destroyed) {
                  this.room.coverWalls = coverWallsFrom(this.room.covers);
                  this.wallHash.rebuild(allSolidWalls(this.room), this.room.w, this.room.h);
                  this.spawnCoverLoot(coverHit);
                  sfx.hit();
                }
                continue; // bullet keeps going
              }

              // Hard stop (full cover or already soft-pierced)
              const res = damageCover(coverHit, baseDmg);
              this.burst(
                b.x,
                b.y,
                coverHit.kind === "crate" ? "#c09050" : "#94a3b8",
                res.destroyed ? 10 : 4,
                "spark",
              );
              if (res.destroyed) {
                this.burst(coverHit.x, coverHit.y, "#ffd166", 14, "spark");
                this.room.coverWalls = coverWallsFrom(this.room.covers);
                this.wallHash.rebuild(allSolidWalls(this.room), this.room.w, this.room.h);
                this.spawnCoverLoot(coverHit);
                sfx.hit();
              }
              b.alive = false;
              break;
            }

            if (b.fromPlayer && b.ricochetLeft > 0) {
              if (Math.abs(b.x - cx) > Math.abs(b.y - cy)) b.vx *= -rest;
              else b.vy *= -rest;
              b.ricochetLeft -= 1;
              b.x += b.vx * step * 1.5;
              b.y += b.vy * step * 1.5;
              this.burst(b.x, b.y, "#b8f3ff", 2, "spark");
            } else {
              b.alive = false;
              this.burst(b.x, b.y, b.fromPlayer ? "#2de2e6" : "#ff4d6d", 3);
            }
            break;
          }
        }

        if (!b.alive) break;

        // Hits: only enemies in neighboring cells
        if (b.fromPlayer) {
          const hits = eHash.query(b.x, b.y, b.radius + 48, qbuf);
          for (let hi = 0; hi < hits.length; hi++) {
            const slot = hits[hi]!;
            const e = this.enemies[eHash.indices[slot]!]!;
            if (!e || !e.alive || b.hitIds.has(e.id)) continue;
            // prefer packed SoA coords for first reject (hot cache line)
            const er = eHash.rs[slot]!;
            const rr = b.radius + er;
            const dx = b.x - eHash.xs[slot]!;
            const dy = b.y - eHash.ys[slot]!;
            if (dx * dx + dy * dy < rr * rr) {
              this.hurtEnemy(e, b);
              if (!b.alive) break;
            }
          }
        } else {
          const rr = b.radius + this.player.radius;
          const dx = b.x - this.px;
          const dy = b.y - this.py;
          if (dx * dx + dy * dy < rr * rr) {
            b.alive = false;
            this.damagePlayer(b.damage, b.x, b.y, b.fromPlayer ? "player" : "bullet");
            const kb = (b.knockback ?? 20) * 0.015;
            const n = norm(this.px - b.x, this.py - b.y);
            this.px += n.x * kb * 40;
            this.py += n.y * kb * 40;
          }
        }
      }

      b.life -= dt;
      if (
        b.life <= 0 ||
        b.x < -40 ||
        b.y < -40 ||
        b.x > this.room.w + 40 ||
        b.y > this.room.h + 40
      ) {
        b.alive = false;
      }
    }
  }

  
  private interestHintsTick() {
    try {
      if (this.phase === "playing" && this.player.maxHp > 0) {
        const ratio = this.player.hp / this.player.maxHp;
        if (ratio > 0 && ratio <= C30_FX.lowHpPct && (this.player.medkits || 0) > 0) {
          if (!this.message || this.message.length < 4 || /HP|KIT|med/i.test(this.message)) {
            this.message = "LOW HP · TAP KIT";
          }
        }
      }
    } catch { /* */ }

    try {
      this.cascadeState = tickCascade(this.cascadeState, 1 / 60);
      this.flowState = tickFlow(this.flowState, 1 / 60);
      if (this.quantumSlowMoT > 0) this.quantumSlowMoT = Math.max(0, this.quantumSlowMoT - 1/60);
      const ef = echoFantasyMessage({
        dashCount: this.dashCountRun,
        echoKills: this.echoKillsWindow || 0,
        time: this.time || 0,
      });
      if (ef && this.phase === "playing" && this.stage === 1) {
        if (!this.message || /DASH|ECHO|ghost/i.test(this.message) || this.message.length < 4) {
          this.message = ef;
        }
      }
    } catch { /* */ }

    try {
      if (this.phase !== "playing") return;
      const echoUsed = (this.echoGhosts?.length ?? 0) > 0 || (this as { echoKillsWindow?: number }).echoKillsWindow! > 0;
      const eh = echoShowcaseHint(this.stage, this.time || 0, !!echoUsed);
      if (eh && (!this.message || this.message.length < 4)) this.message = eh;
      const bt = earlyBossTease(this.stage, this.time || 0, this.killCount);
      if (bt && this.killCount >= 4 && (!this.message || /STREAK|FIRST|ON FIRE/i.test(this.message))) {
        // prefer boss tease once per stage window
        if (!(this as { _bossTeaseShown?: boolean })._bossTeaseShown) {
          this.message = bt;
          (this as { _bossTeaseShown?: boolean })._bossTeaseShown = true;
        }
      }
    } catch { /* */ }
  }

  private updatePickups(d: number) {
    const baseMag = Math.max(280, PLAYER_BASE.magnetBase * 5 + this.player.magnet * 110) * (C20.coinMagnetMul || 1) * S20_FX.magnetMul(this.stage) * ((this as { horizonMagnetMul?: number }).horizonMagnetMul || 1);
    const coinMag = Math.max(baseMag, Math.hypot(this.room.w, this.room.h));
    const pull = (640 + this.player.magnet * 180) * (C20.coinMagnetMul || 1);
    const collectR = this.player.radius + 40;

    for (const p of this.pickups) {
      if (!p.alive) continue;
      if (p.kind === "chest") continue;
      if (p.kind === "crystal" && p.value === 0) {
        p.bob += d * 2;
        continue;
      }

      p.life -= d;
      p.bob += d * 4;

      if (p.life <= 0) {
        if (p.kind === "xp") {
          p.alive = false;
          continue;
        }
        this.collectPickup(p);
        continue;
      }

      const dx = this.px - p.x;
      const dy = this.py - p.y;
      const dd = Math.hypot(dx, dy) || 0.0001;
      const mag = p.kind === "coin" || p.kind === "heart" || p.kind === "shield" ? coinMag : baseMag;

      if (dd < mag) {
        const haste = dd < 90 ? 2.1 : dd < 160 ? 1.45 : 1;
        let step = pull * haste * d;
        if (step >= dd || dd < collectR) {
          this.collectPickup(p);
          continue;
        }
        p.x += (dx / dd) * step;
        p.y += (dy / dd) * step;
      }

      if (dist(p.x, p.y, this.px, this.py) < collectR) {
        this.collectPickup(p);
      }
    }
  }

  private collectPickup(p: Pickup) {
    if (!p.alive) return;
    if (p.kind === "crystal" && p.value === 0) return;
    if (p.kind === "chest") return;
    p.alive = false;
    if (p.kind === "coin") {
      const v = Math.max(1, Math.round(p.value * (this.staleCoinMul || 1)));
      this.player.coins += v;
      sfx.coin();
      this.addFloater(this.px, this.py - 18, `+${v} ₿`, "#ffd166", 0.8);
    } else if (p.kind === "heart") {
      // Partial heal + bank medkit stock (cap 5) for manual use
      const room = this.player.maxHp - this.player.hp;
      const healNow = Math.min(room, Math.max(1, Math.round(p.value * 0.55)));
      if (healNow > 0) {
        this.player.hp += healNow;
        this.addFloater(this.px, this.py - 22, `+${healNow} HP`, "#3dff9a", 1);
      }
      const stock = this.player.medkits ?? 0;
      if (stock < 5 && (room <= healNow || Math.random() < 0.55 || p.value >= this.player.maxHp * 0.2)) {
        this.player.medkits = stock + 1;
        this.addFloater(this.px, this.py - 36, "+1 MEDKIT", "#86efac", 0.95);
      }
      sfx.pickup();
    } else if (p.kind === "xp") {
      this.gainXp(p.value);
    } else if (p.kind === "crystal") {
      this.player.damage = Math.round(this.player.damage * 1.1);
      this.addFloater(this.px, this.py - 28, "ATK UP", "#5cf2ff", 1.1);
      this.message = "✦ CRYSTAL POWER";
      sfx.pickup();
    } else if (p.kind === "shield") {
      this.player.invuln = Math.max(this.player.invuln, p.value);
      this.player.shield = Math.max(this.player.shield, 1);
      this.addFloater(this.px, this.py - 26, "SHIELD", "#7ecbff", 1.05);
      this.message = "◈ SHIELD ONLINE";
      sfx.pickup();
    }
    this.markHud();
  }

  /** Call on room clear — vacuum remaining loot into inventory */
  private vacuumLoot() {
    for (const p of this.pickups) {
      if (!p.alive || p.kind === "chest") continue;
      if (p.kind === "crystal" && p.value === 0) continue;
      this.collectPickup(p);
    }
  }


  /** Ban one ability for rest of run (draft quality of life) */
  banAbilityChoice(id: import("./types").AbilityId) {
    this.draftPity = setBan(this.draftPity, id);
    this.markHud();
  }

  /** After boss clear — bank run and return to hub (short session exit) */
  retireRun() {
    if (this.phase !== "clear_offer" || !shouldOfferRetire(this.stage)) return;
    this.chapterRecapOpen = false;
    this.gameOver();
    this.message = "CHAPTER RETIRE · BANKED";
    this.markHud();
  }

  dismissChapterRecap() {
    this.chapterRecapOpen = false;
    this.markHud();
  }

  getHud(): HudSnapshot {
    if (!this.dirtyHud && this.lastHud) return this.lastHud;
    const ch = chapterForStage(this.stage);
    this.lastHud = {
      phase: this.phase,
      stage: this.stage,
      chapter: this.chapter,
      chapterName: ch.name,
      chapterNameZh: ch.nameZh,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      xp: this.player.xp,
      xpNeed: xpForLevel(this.player.level),
      level: this.player.level,
      coins: this.player.coins,
      bankCoins: this.meta.bankCoins,
      gems: this.meta.gems ?? 0,
      bestStage: this.meta.bestStage,
      killCount: this.killCount,
      combo: this.combo,
      maxCombo: this.meta.maxCombo,
      shield: this.player.shield,
      enemiesLeft: countWhere(this.enemies, (e) => e.alive),
      isBoss: this.stage % 5 === 0 && !this.room.isTreasure,
      isTreasure: this.room.isTreasure,
      abilities: [...this.owned.entries()].map(([id, stacks]) => ({ id, stacks })),
      choices: this.choices,
      choiceIsEvo: this.choices.map((c) => isEvoId(c)),
      supplies: this.supplies,
      message: this.message,
      canRevive: this.canRevive,
      freeReviveAvailable: this.freeRevivesLeft > 0,
      adReviveAvailable: this.adRevivesLeft > 0,
      reviveTimer: this.phase === "revive" ? this.clearTimer : 0,
      shake: this.shake,
      runCoins: this.player.coins,
      runGrade: this.runGrade,
      dashReady: this.player.dashCd <= 0,
      damageFlash: this.damageFlash,
      bpXp: this.meta.bpXp,
      dailyStreak: this.meta.dailyStreak,
      upgrades: this.meta.upgrades,
      skin: this.meta.skin,
      unlockedSkins: this.meta.unlockedSkins,
      weapon: this.meta.weapon,
      unlockedWeapons: this.meta.unlockedWeapons,
      medkits: this.player.medkits ?? 0,
      medkitReady: (this.player.medkitCd ?? 0) <= 0 && (this.player.medkits ?? 0) > 0,
      tutorialDone: this.meta.tutorialDone,
      totalKills: this.meta.totalKills,
      totalRuns: this.meta.totalRuns,
      ftueStep: this.ftueStep,
      ftueActive: this.ftueStep !== "none" && this.ftueStep !== "done",
      offerCoins: this.offerCoins,
      offerOpen: this.phase === "clear_offer",
      chestOpening: this.chestOpening,
      chestOpenAnim: this.chestOpenAnim,
      scenarioId: this.currentScenario?.id ?? this.room.scenarioId ?? "standard",
      scenarioTitle: this.currentScenario?.title ?? this.room.scenarioTitle ?? "STREET SWEEP",
      scenarioBlurb: this.currentScenario?.blurb ?? "",
      scenarioColor: this.currentScenario?.color ?? this.room.scenarioColor ?? "#5cf2ff",
      difficultyMul: this.difficulty.mul,
      archetypeId: detectArchetype(this.owned, this.unlockedEvos).id,
      archetypeName: detectArchetype(this.owned, this.unlockedEvos).name,
      archetypeNameZh: detectArchetype(this.owned, this.unlockedEvos).nameZh,
      archetypeColor: detectArchetype(this.owned, this.unlockedEvos).color,
      evoCount: this.unlockedEvos.size,
      rerollsLeft: this.rerollsLeft,
      pityStreak: this.draftPity.commonStreak,
      pityForced: this.pityForcedLast,
      banUsed: !!this.draftPity.banUsed,
      banId: this.draftPity.banId ?? null,
      weeklyLabel: getWeeklyModifier().label,
      weeklyDesc: getWeeklyModifier().desc,
      chapterRecap: this.chapterRecapOpen,
      recapBonus: this.recapBonus,
      recapBossName: this.recapBossName,
      hangarCombatCap: POWER_CAPS.hangarRankCombat,
      canRetire: this.phase === "clear_offer" && shouldOfferRetire(this.stage),
      runMode: this.runMode,
      hubNodes: this.hubState?.nodes ?? [],
      hubCursor: this.hubState?.cursor ?? 0,
      hubChapter: this.hubState?.chapter ?? this.chapter,
      ultMeter: this.ultMeter,
      ultReady: this.ultMeter >= ((COMBO_ULT as { cost?: number }).cost ?? 1) - 0.001,
      perfectDodgeFlash: this.perfectDodgeFlash,
      masteryLevel: (() => {
        try {
          const xp = (this.meta.weaponMastery ?? {})[this.meta.weapon] ?? 0;
          return masteryLevelFromXp(xp);
        } catch { return 0; }
      })(),
      masteryXp: (this.meta.weaponMastery ?? {})[this.meta.weapon] ?? 0,
      bossLegendTitle: (() => {
        try {
          if (!(this.phase === "boss_intro" || this.enemies.some((e) => e.alive && e.isBoss))) return "";
          return getBossLegend(this.currentBossId).title;
        } catch { return ""; }
      })(),
      bossLegendTip: (() => {
        try {
          if (!(this.phase === "boss_intro" || this.enemies.some((e) => e.alive && e.isBoss))) return "";
          const L = getBossLegend(this.currentBossId);
          return `${L.epithet} · ${L.tip}`;
        } catch { return ""; }
      })(),
      bossLegendColor: (() => {
        try {
          return getBossLegend(this.currentBossId).color;
        } catch { return "#ffd166"; }
      })(),
      relicCount: (this.meta.relics ?? []).length,
      trailerMode: this.trailerMode,
      crisisLabel: this.crisisLabel,
      crisisColor: this.crisisColor,
      crisisBlurb: this.crisisBlurb,
      hazardCount: this.hazardCount,
      bossRushIndex: this.bossRushIndex,
      bossRushTotal: this.bossRushTotal,
      bossRushBest: this.meta.bossRushBest ?? 0,
      deathKiller: this.deathKiller,
      deathTip: this.deathTip,
      lastStandUsed: this.lastStandUsed,
      gemReviveCost: (MONETIZATION as { gemReviveCost?: number }).gemReviveCost ?? 40,
      gemReviveAvailable:
        this.phase === "revive" &&
        (this.meta.gems ?? 0) >= ((MONETIZATION as { gemReviveCost?: number }).gemReviveCost ?? 40),
      deathCamActive: this.phase === "death_cam",
      scenarioIntroT: this.scenarioIntroT,
      chapterCardT: this.chapterCardT,
      bossCardT: this.bossCardT,
      storyChip: this.storyChip,
      emoState: this.emo?.state,
      emoBanner: this.algoBanner || this.emo?.banner,
      emoColor: this.algoBannerColor || this.emo?.color,
      algoNovelty: this.algoNovelty,
      algoReason: this.algoReason,
      fpHash: this.fingerprint?.hash,
      algoGhosts: this.algoGhosts,
      kineticEnergy: this.energyState?.energy ?? 0,
      kineticTokens: this.energyState?.tokens ?? 0,
      kineticCharge: this.energyState?.charge ?? 0,
      kineticToast: this.lastEnergyToast,
      warCardTitle: this.warCardTitle,
      warCardSubtitle: this.warCardSubtitle,
      warCardLine: this.warCardLine,
      warCardScars: this.warCardScars,
      weaponModeVerb: modeForWeapon(this.meta.weapon).verb,
      weaponModeTag: modeForWeapon(this.meta.weapon).tag,
      secondWindOpen: this.secondWindOpen,
      bossTeachIcons: this.phase === "boss_intro" ? this.bossTeachIcons : [],
      bossTeachTip: this.phase === "boss_intro" ? this.bossTeachTip : "",
      echoMidRunToastT: this.echoMidRunToastT,
      echoMidRunToastMsg: this.echoMidRunToastMsg,
      ostLabel: this.ostLabel,
      ostColor: this.ostColor,
      chapterKeyArtName: this.chapterKeyArtName,
      chapterKeyArtBiome: this.chapterKeyArtBiome,
      chapterKeyArtAccent: this.chapterKeyArtAccent,
      liveopsTodayTitle: (() => { try { return liveopsToday().title; } catch { return ""; } })(),
      threatLabel: this.threatLabel,
      threatForm: this.threatBudget?.form ?? 0,
      threatHpMul: this.threatBudget?.hpMul ?? 1,
      memoryTitle: this.memoryTitle,
      memoryBlurb: this.memoryBlurb,
      memoryAccent: this.memoryAccent,
      memoryFocus: this.stagePlan?.focus ?? "balanced",
      styleLabel: this.styleLabel,
      styleBlurb: this.styleProfile?.blurb ?? "",
      styleAccent: this.styleProfile?.accent ?? "#a78bfa",
      dramaScore: Math.round(this.dramaState?.score ?? 0),
      dramaLabel: this.dramaLabel || this.dramaState?.lastLabel || "",
      silenceActive: !!(this.silenceBeat?.active),
      silenceT: this.silenceBeat?.t ?? 0,
      weaponTip: this.weaponTip,
      almostToast: this.almostToastT > 0 ? this.almostToast : "",
      echoChordLabel: this.echoChordLabel,
      echoChordBloom: this.echoChord?.bloomT ?? 0,
      quietRoom: this.quietRoom,
      styleCoach: this.styleCoachT > 0 ? this.styleCoach : "",
      threatWhisper: this.threatWhisperLine,
      moodRingLine: this.moodRingLine,
      reliquaryFlash: this.reliquaryFlashT > 0,
      juiceBanner: this.hudJuice?.banner || "",
      juiceWhisper: this.hudJuice?.whisper || "",
      juiceToast: this.hudJuice?.toast || "",
      farewellLine: this.farewellLine,
      memoryDialLabel: this.memoryDial?.label,
      memoryDialSub: this.memoryDial?.sub,
      memoryDialColor: this.memoryDial?.color,
      memoryDialArc: this.memoryDial?.arc,
      weaponMasteryLine: (() => { try { return weaponMasteryLine(this.meta); } catch { return ""; } })(),
      chapterMechName: (() => { try { return chapterMechForStage(this.stage).name; } catch { return ""; } })(),
      chapterMechRule: (() => { try { return chapterMechForStage(this.stage).rule; } catch { return ""; } })(),
      lowHpWarn: this.player.hp / Math.max(1, this.player.maxHp) <= (C20.lowHpThreshold || 0.28),
      weaponFxLabel: (() => { try { return weaponIdentityFx((this.player as { weaponId?: string; weapon?: string }).weaponId || (this.player as { weaponId?: string; weapon?: string }).weapon || (this as { weaponId?: string }).weaponId).label; } catch { return "Arm"; } })(),
      weaponEvoLine: (() => { try { return bestWeaponEvo(String((this as { weaponId?: string }).weaponId || "pistol"), this.meta).name; } catch { return ""; } })(),
      weaponFxTrail: (() => { try { return bestWeaponEvo(String((this as { weaponId?: string }).weaponId || "pistol"), this.meta).trail; } catch { return "#5cf2ff"; } })(),
      mutatorIcon: (() => { try { return mutatorForStage(this.stage).icon; } catch { return ""; } })(),
      flowLabel: this.flowState?.active ? this.flowState.label : "",
      flowStacks: this.flowState?.stacks || 0,
      cascadeCount: this.cascadeState?.count || 0,
      quantumArena: true,
      c30Line: "C30/30",
      deathCoach: (() => { try { return firstDeathCoachCopy(this.stage, this.killCount); } catch { return null; } })(),
      honestNotReady: true,
      lowHpKit: (() => { try { return this.phase === "playing" && this.player.hp / Math.max(1,this.player.maxHp) <= C30_FX.lowHpPct && (this.player.medkits||0) > 0; } catch { return false; } })(),
      roomBanner: (() => { try { return artRoomForStage(this.stage).banner; } catch { return ""; } })(),
      roomEdge: (() => { try { return artRoomForStage(this.stage).edge; } catch { return ""; } })(),
      horizonEaseLabel: this.horizonEaseLabel || "",
      creativeFtueLine: this.stage === 1 && (this.horizonRunTime || 0) < 14 ? creativeBeatLine(this.horizonRunTime || 0) : "",
      shareHook: (() => {
        try {
          const h = shareHookAfterWow({
            justPerfect: !!this.justPerfectFlag,
            echoKills: this.echoKillsWindow || 0,
            firstStageClear: false,
            alreadySharedThisRun: !!this.creativeShareShown,
          });
          return h;
        } catch { return null; }
      })(),
      justPerfectFlag: !!this.justPerfectFlag,
      masteryTitle: this.masteryTitle || "",
      specterAllyT: this.specterAllyT || 0,
      perfectsThisRun: this.perfectsThisRun || 0,
      pulseRaceMul: pulseRaceMul(),
      echoCoachLine: this.echoCoachForced && (this.dashCountRun || 0) === 0 ? ECHO_COACH.line : "",
      deathCoachLine: (this as { deathCoachLine?: string }).deathCoachLine || "",
      deathRetryCta: (this as { deathRetryCta?: string }).deathRetryCta || "PLAY AGAIN",
      deathSuppressOffer: !!(this as { deathSuppressOffer?: boolean }).deathSuppressOffer,
      perfectDashLeft: this.perfectDashState?.remaining ?? 0,
      perfectDashFlash: this.perfectDashFlash || 0,
      cinemaGrade: this.cinemaReel?.grade || "",
      memoryDebtActive: !!this.activeMemoryDebt,
      memoryDebtName: this.activeMemoryDebt?.roomName || "",
      weaponJuiceLabel: (() => { try { return weaponJuiceFor(this.meta.weapon).label; } catch { return ""; } })(),
      artRoomBanner: (() => { try { const a = stage1ArtRoom(this.stage); return a.active ? a.banner : ""; } catch { return ""; } })(),
      stageTeach: (() => { try { return stageTeachLine(this.stage, { dashed: (this.dashCountRun||0)>0, kills: this.killCount }) || ""; } catch { return ""; } })(),




      cycle20: true,


      echoUspChip: "ECHO",

      chapterEliteHint: chapterEliteHint(this.stage),
      bossSpectacleTitle: (() => {
        try {
          const boss = this.enemies.find((e) => e.isBoss || e.kind === "boss");
          if (!boss) return "";
          try {
            const spx = bossSpectaclePlus({
              phase: (boss as { bossPhase?: number }).bossPhase,
              hpRatio: boss.hp / Math.max(1, boss.maxHp || boss.hp),
              time: this.time,
            });
            return spx.title;
          } catch { /* fallthrough */ }
          const sp = bossSpectacleFor({
            phase: (boss as { bossPhase?: number }).bossPhase,
            hpRatio: boss.hp / Math.max(1, boss.maxHp || boss.hp),
            teachTip: this.bossTeachTip,
            time: this.time,
          });
          return sp.title;
        } catch { return ""; }
      })(),
      bossSpectacleTele: (() => {
        try {
          const boss = this.enemies.find((e) => e.isBoss || e.kind === "boss");
          if (!boss) return "";
          return bossSpectacleFor({
            phase: (boss as { bossPhase?: number }).bossPhase,
            hpRatio: boss.hp / Math.max(1, boss.maxHp || boss.hp),
            teachTip: this.bossTeachTip,
            time: this.time,
          }).telegraph;
        } catch { return ""; }
      })(),







      echoReplayReady: !!(this.echoReplayBest && this.echoReplayBest.killsDuringEcho >= 2),
      echoReplayBest: this.echoReplayBest,
      nemesisAlive: this.nemesisAlive,
      echoDashActive: this.echoGhosts.length > 0,
      echoMastery: this.masteryLevelFor(this.meta.weapon),
      echoLife: echoMasteryParams(this.masteryLevelFor(this.meta.weapon)).life,
      pilotScarsHud: scarNames(this.meta).slice(-4),
      rememberedNote: rememberedLayoutNote(this.meta, this.room?.layoutId),
      plainChip: adaptiveRoomLine({
        emoState: this.emo?.state,
        emoBanner: this.algoBanner || this.emo?.banner,
        algoReason: this.algoReason,
      }),
      chapterCardName: this.chapterCardName,
      chapterCardBiome: this.chapterCardBiome,
      chapterCardBlurb: this.chapterCardBlurb,
      chapterCardAccent: this.chapterCardAccent,
      bossCardName: this.bossCardName,
      bossCardPersonal: this.bossCardPersonal,
      bossPhaseBannerT: this.bossPhaseBannerT,
      bossPhaseBannerTitle: this.bossPhaseBannerTitle,
      bossPhaseBannerAccent: this.bossPhaseBannerAccent,
      kineticHint: this.kineticHint || kineticCombatHint(this.energyState),
      fantasyLine: SURFACE_PASS.fantasy,
      surfaceTagline: SURFACE_PASS.tagline,
      ruleLaw: (getCrisisRules().rewrite || weeklyRuleRewrite()).label,
      frontName: frontForMeta(this.meta).name,
      first60Coach: this.first60Coach,
      fogVisionMul: this.fogVisionMul,
      orbitBanned: !!this.feel?.orbitBanned,
      lawBlurb: this.feel?.law.blurb,
      bossCardTitle: this.bossCardTitle,
      bossCardLine: this.bossCardLine,
      bossCardAccent: this.bossCardAccent,
      bossCardPhases: this.bossCardPhases,
      eliteBannerT: this.eliteBannerT,
      evoBannerT: this.evoBannerT,
      evoBannerName: this.evoBannerName,
      evoBannerColor: this.evoBannerColor,
      almostRetryAvailable: this.almostRetryAvailable,
      treasureHintT: this.treasureHintT,
      bossHpRatio: (() => {
        const b = this.enemies.find((x) => x.alive && x.isBoss);
        return b && b.maxHp > 0 ? b.hp / b.maxHp : 0;
      })(),
      bossEnraged: (() => {
        const b = this.enemies.find((x) => x.alive && x.isBoss);
        return !!(b as { _enraged?: boolean } | undefined)?._enraged;
      })(),
      multiKillBannerT: this.multiKillBannerT,
      multiKillCount: this.multiKillCount,
      bossTelegraphT: this.bossTelegraphT,
      bossTelegraphX: this.bossTelegraphX,
      bossTelegraphY: this.bossTelegraphY,
      bossTelegraphR: this.bossTelegraphR,
      bossPhaseName: (() => {
        const b = this.enemies.find((x) => x.alive && x.isBoss);
        return (b as { phaseId?: string } | undefined)?.phaseId ?? "";
      })(),
      weaponName: WEAPON_DEFS[this.meta.weapon]?.name ?? this.meta.weapon,
      weaponTraits: [...(WEAPON_DEFS[this.meta.weapon]?.traits ?? [])],
      weaponColor: WEAPON_DEFS[this.meta.weapon]?.color ?? "#5cf2ff",
      weaponSwapAnim: this.weaponSwapAnim,
      modeTeachT: this.modeTeachT,
      modeTeachTitle: this.modeTeachTitle,
      modeTeachBlurb: this.modeTeachBlurb,
      deathGrade: this.deathGrade,
      deathShareLine: this.deathShareLine || `REVOXEL · Stage ${this.stage} · ${this.deathKiller}`,
    };
    this.dirtyHud = false;
    return this.lastHud!;
  }

  peekHud(): HudSnapshot {
    this.dirtyHud = true;
    return this.getHud();
  }

  getRenderState() {
    return {
      room: this.room,
      px: this.px,
      py: this.py,
      facing: this.facing,
      player: this.player,
      enemies: this.enemies,
      bullets: this.bullets,
      pickups: this.pickups,
      floaters: this.floaters,
      particles: this.particles,
      particleSys: this.fx,
      petals: this.petals,
      orbits: this.orbits,
      cam: this.cam,
      portalOpen: this.portalOpen,
      time: this.time,
      invuln: this.player.invuln,
      shake: this.shake,
      phase: this.phase,
      muzzle: this.muzzle,
      combo: this.combo,
      skin: this.meta.skin,
      weapon: this.meta.weapon,
      damageFlash: this.damageFlash,
      dashLeft: this.player.dashLeft,
      juice: this.juice,
      chestOpenAnim: this.chestOpenAnim,
      chestOpenX: this.chestOpenX,
      chestOpenY: this.chestOpenY,
      chestOpening: this.chestOpening,
      weaponSwapAnim: this.weaponSwapAnim,
      modeTeachT: this.modeTeachT,
      modeTeachTitle: this.modeTeachTitle,
      modeTeachBlurb: this.modeTeachBlurb,
      weaponSwapColor: this.weaponSwapColor,
      healAnim: this.healAnim,
      moveInput: this.moveInput,
      clearTimer: this.clearTimer,
      currentBossId: this.currentBossId,
      bossTelegraphT: this.bossTelegraphT,
      bossTelegraphX: this.bossTelegraphX,
      bossTelegraphY: this.bossTelegraphY,
      bossTelegraphR: this.bossTelegraphR,
    };
  }
}

export { ABILITIES };
