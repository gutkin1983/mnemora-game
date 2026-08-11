import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Coins,
  Flame,
  Gem,
  Home,
  Play,
  Settings2,
  ShoppingBag,
  Swords,
  Target,
  Trophy,
  Wrench,
  Zap,
} from "lucide-react";
import { GameEngine } from "./engine";
import { unlockAudio, sfx } from "./audio";
import { renderGame } from "./render";
import { initAnimPerf, sampleFrameTime, getAnimPerf } from "./animPerf";
import { maxDprForQuality } from "./systems/mobileAnimOpt";
import { ABILITIES } from "./abilities";
import {
  canClaimCalendar,
  canClaimDaily,
  claimDaily,
  claimLoginCalendar,
  claimBattlePassTier,
  claimChapterStarReward,
  tryClaimComeback,
  markActiveToday,
  nextHangarGoal,
  nextStreakTeaser,
  peekComeback,
  saveMeta,
  streakProgress,
  upgradeCost,
  buyUpgrade,
  buySkin,
  buyWeapon,
  SKINS,
  WEAPONS,
  UPGRADE_DEFS,
  UPGRADE_MAX,
  type UpgradeKey,
} from "./meta";
import { bpTierFromXp } from "./systems/battlePass";
import { trackDeathShare } from "../lib/analytics";
// firebase kpi extras re-exported from index

import {
  allChapterStars,
  dailyDungeonLabel,
  buildShareCard,
  shareOrCopy,
  sessionReturnGoal,
} from "./systems/retentionPack";
import { BP_TRACK, BP_MAX_TIER, BP_SEASON_NAME, bpNextXp } from "./systems/battlePass";
import {
  dailyStripModel,
  claimOneDaily,
  claimAllDailies,
  liveopsTodayChip,
  bpHomeStrip,
  echoMasteryHud,
  ECHO_FTUE,
  FTUE_P0_FAST,
  P0_GAP,
} from "./systems/p0GapPack";
import { monReadinessLine, probeNativeMonetization } from "../lib/monetization/nativeBridge";
import { runMonQaSmoke } from "../lib/monetization/monQaSmoke";
import { clearMonQaPass, isDeviceMonProofed } from "./storeReadiness";
import { startNativeServices, hapticImpact, hapticNotification } from "../lib/native";
import { FTUE_COPY, isEvoId, progressLabel } from "./progress";
import {
  getTitleDuoDataUrl,
  getTitleHeroDataUrl,
  getTitlePropDataUrl,
  getBiomeCardDataUrl,
  getTitleBossDataUrl,
  clearTitleArtCache,
} from "./titleArt";
import { ensureCharAtlas, getCharCanvas, rebuildCharAtlas, type AnimFrame } from "./charAtlas";
import { rebuildPropAtlas } from "./propAtlas";
import { getAbilityIconDataUrl } from "./abilityIcons";
import { storeHitHeadline, storeHitScore } from "./storeReadiness";
import { getBossLegend } from "./systems/bossLegends";
import { xpToNext, weaponMasteryLabel } from "./systems/weaponMastery";
import { RELIC_DEFS } from "./systems/relicVault";
import { DEFAULT_LOADOUTS } from "./systems/loadouts";
import { LOGIN_CALENDAR } from "./systems/loginCalendar";
import { planDefaultReturnPushes } from "../lib/native/push";
import { installCrashReporting } from "../lib/analytics/crash";
import { BRAND } from "./brand";
import { SPLASH, paintStoreFrame, paintMotionEndcard, type StoreShotKind } from "./brandMotion";
import {
  SPLASH_BRAND,
  modalAllows,
  type ModalFamily,
  paintEchoReplayCard,
  echoReplayShareText,
  shouldPromptEchoReplay,
  SECOND_WIND,
  TOP5_GROWTH,
} from "./systems/top5GrowthPack";
import {
  GROWTH_1234,
  bossSignatureTeach,
  computeFairMeter,
  currentRunwayWeek,
  loadRunway,
  submitRunwayLook,
  claimRunwayBonus,
  paintRunwayCard,
  skinDisplayName,
  ECHO_MIDRUN,
} from "./systems/growthPack1234";
import {
  GROWTH_REST,
  liveopsToday,
  liveopsWeekBoard,
  liveopsDensityLine,
  getChapterKeyArtUrl,
  chapterKeyArtForStage,
  CHAPTER_KEYART,
  todaysWhisper,
  shouldShowWhisper,
  claimWhisper,
  whisperDayKey,
  homeCtaPriority,
  modeVfxForWeapon,
  ostForStage,
} from "./systems/growthRestPack";
import {
  GROWTH_GLOBAL_1235,
  shouldShowReturnRibbon,
  computeReturnRibbon,
  markRibbonSeen,
  touchLastOpen,
  paintPostcard,
  postcardShareText,
  scarEvolutionList,
  dominantScarVisual,
  scarPowerClaim,
  lightRigForStage,
} from "./systems/growthGlobal1235";
import { REACTORS, computeThreatBudget, memoryDirectorPlan } from "./systems/reactorsR2R3R1";
import {
  OMEGA,
  loadEcology,
  ecologySummary,
  loadMuseum,
  paintAlmostCard,
  loadStyleProfile,
  weaponAffinity,
} from "./systems/omegaPack";
import {
  DEEP10,
  buildConstellation,
  ecologyWeather,
  loadReliquary,
  paintOpsShareCard,
} from "./systems/deep10Pack";
import {
  MEGA_NIGHT,
  nightMythLine,
  governHomeCards,
  fairTrustBadge,
  farewellCopy,
  touchSessionStreak,
  streakEmberCopy,
} from "./systems/megaNightPack";
import {
  PACK_AB,
  governHomeStrict,
  shouldShowLiveopsWeek,
  homePrimaryStack,
  buildReturnRitual,
  softKpiTruth,
  DESIRE_LEAP,
  FTUE_PATH,
} from "./systems/packAB";
import { AUDIT_PACK, chapterBeatForStage, UA_RUNBOOK } from "./systems/auditPackP012";
import {
  UI_CUSTOM,
  UI_THEMES,
  UI_DENSITY,
  UI_ACCENTS,
  HUD_SCALES,
  loadUiCustom,
  applyUiCustom,
  patchMetaFromUi,
  type UiCustomState,
  type UiThemeId,
  type UiDensity,
} from "./systems/uiCustomPack";
import {
  WISHES_PACK,
  WEEK1_GOALS,
  loadWeek1,
  week1VisibleGoals,
  claimWeek1Goal,
  noteWeek1Shop,
  echoUspHomeBlurb,
  ECHO_USP,
  FEMALE_RUNWAY,
  detectSoftMarket,
  localStarterPackCopy,
  preferQuietHome,
  setQuietHome,
  paintAsoPostcard,
  weaponMasteryLine,
  bossSpectaclePlus,
} from "./systems/wishesPackV358";
import {
  ART_STORE,
  TURNTABLE_CYCLE,
  turntableFrameAt,
  fashionDropHeroUrl,
  fashionDropEnemyUrl,
  paintStoreScreenshot,
  paintAsoLoopStrip,
  ENEMY_CAST_ORDER,
} from "./systems/artStoreSprint";
import {
  SOFT_OPS,
  STORE_LISTING_EN,
  softMarketBoard,
  soft14DayPlan,
  softOpsHomeLine,
  softOpsSummary,
  storeListingMarkdown,
  SOFT_SMOKE,
} from "./systems/softOpsV360";
import {
  AUDIT_PLAN,
  ensureQuietHomeDefault,
  governHomeV2,
  shouldShowWeek1Map,
  shouldShowSoftOpsStrip,
  COMBAT_CHROME,
  hangarFtueActive,
  markHangarFtueDone,
  hangarFtueCopy,
  canOfferStarter,
  chapterMechForStage,
  bossTeachForced,
} from "./systems/auditPlanV361";
import {
  CYCLE20,
  C20,
  dialPattern,
  priceBadge,
  resumeCopy,
  deathPrimaryCta,
  motionHintCopy,
  applyAutoQualityOnce,
  markCycleDone,
} from "./systems/cycle20Pack";
import { VAL_LIFT, PROD_ART, ASO_VIDEO } from "./systems/valuationLiftV363";
import {
  INTEREST_PACK,
  interestHookLines,
  desireShopSlice,
  casualHomeMode,
  fairChip,
  shareClipReady,
  sessionGoalChip,
  weaponSwitchToast,
  trackInterest,
} from "./systems/interestPackV364";
import {
  FUTURE_SUCCESS,
  needsEchoOnboard,
  markEchoOnboardDone,
  echoOnboardSteps,
  currentSeasonBoss,
  seasonBossState,
  claimSeasonCosmetic,
  dailyRaceCard,
  loadRaceLb,
  weaponEvoProgress,
  weaponEvoHudLine,
  ghostRaceLabel,
  cosmeticBpSeason,
  copyClipExport,
  mutatorForStage,
  ART_SLICE,
} from "./systems/futureSuccessV365";
import {
  QUANTUM,
  quantumHomeCopy,
  quantumHomeBudget,
  deathPsychology,
  leapChecklist,
} from "./systems/quantumLeapV366";
import {
  RETENTION_LEAK,
  deathOneTapCopy,
  showDailyRaceHome,
  dailyRaceHomePush,
  sessionGoalTwoMin,
  raceRemindShouldShow,
  markRaceRemindSeen,
  raceRemindCopy,
  trackLeak,
  stage1ArtRoom,
} from "./systems/retentionLeakV367";
import {
  REVENUE_PATH,
  pathScenarios,
  currentReadiness,
  revenueHomeStrip,
  topOfferForMeta,
  offersForMeta,
  postRunOfferEligible,
  assignAbArm,
  getAbArm,
  improveLoop,
  trackRevenue,
  REVENUE_OFFERS,
} from "./systems/revenuePathV368";
import {
  CYCLE30,
  cycle30Backlog,
  c30HudBits,
  c30ReadinessGate,
  c30SelfTest,
  C30_FX,
} from "./systems/cycle30RevenuePath";
import {
  SPRINT20,
  currentHonestScore,
  homeHonestStrip,
  antiClaimBanner,
  softPhRedFlags,
  firstDeathCoachCopy,
  sprintSelfTest,
  HARD_GAPS,
} from "./systems/sprint20HonestPath";
import {
  COMP_GAP,
  softPhD1Gates,
  softPhReadyPct,
  echo10sCreative,
  echoCreativeShareText,
  weeklyLiveops,
  fairConvertOffer,
  gapHomeStrip,
  loadRaceBoard,
  submitRaceScore,
  raceShareCaption,
  asyncSocialCard,
  artRoomForStage,
  trackGap,
} from "./systems/competitorGapP012V371";
import {
  DEMAND,
  demandHomeStrip,
  cinemaShareText,
  paintEchoCinemaCard,
  cinemaFinalize,
  memoryDebtHomeCard,
  ghostDuelCard,
  resolveGhostDuel,
  weeklyGhostRival,
  buildEchoSignature,
  paintEchoSignatureCard,
  signatureShareText,
  PERFECT_DASH,
  trackDemand,
} from "./systems/demandDetonationV372";
import {
  PHASES,
  phasesHomeStrip,
  phaseTaskBoard,
  phaseProgress,
  evaluateGates,
  bootstrapPhaseA,
  loadKpiSnapshot,
  saveKpiSnapshot,
  opsWeekPlan,
  SOFT_GEO_ORDER,
  SCALE_GEO_ORDER,
  loadMonRemote,
  revenueGapToTarget,
  trackPhase,
  isFeatureFrozen,
} from "./systems/phasesAtoEV373";
import {
  HORIZON,
  modelHorizonGates,
  distanceToMainGoal,
  trackHorizon,
} from "./systems/horizonMetricsV375";
import {
  TASKS_05,
  evaluateTasks05,
  tasks05Progress,
  loadKpiSheet,
  trackTasks05,
} from "./systems/tasks0to5V376";
import {
  TIER_S,
  trailDesireHome,
  monthlyRunRateModel,
  trackTierS,
} from "./systems/breakthroughTierSV377";
import {
  APPROACH,
  evaluateApproachGates,
  approachProgress,
  approachOffer,
  trackApproach,
} from "./systems/approachNextV378";
import {
  MEGA,
  megaHomeStrip,
  masteryHomeCard,
  loadMastery,
  viralSharePayload,
  pulseHourNow,
  ANTI_CLONE,
  megaGrowthLevers,
  packageRelayFromRun,
  saveSpecterRelay,
  trackMega,
} from "./systems/megaGrowthV379";
import { evaluateSoftLaunch, softLaunchPitchLine } from "../lib/monetization/softLaunchV350";
import { preloadDesireImages } from "./systems/artDesirePackV350";
import { GAME_IDENTITY, STAGE_RULES } from "./config";
import { chapterStarSummary, haptic } from "./systems/softLaunchPack";
import { getCrisisRules } from "./systems/weeklyCrisis";
import { COMP_LOOP, COMP_LOOP_SCORES } from "./systems/compLoop5";
import { PUSH85, UA_CREATIVE_ANGLES } from "./systems/push85";
import { FRICTION_FIX } from "./systems/frictionFix";
import {
  HOME_FTUE_STEPS,
  homeFtueCopy,
  isHomeFtueDone,
  markHomeFtueDone,
  ftueRunProgress,
  type HomeFtueStep,
} from "./systems/ftueHome";
import { ART_PASS } from "./systems/artPassP012";
import { renderDeathShareCard, downloadDataUrl } from "./deathShareCard";
import {
  kpiOnSessionStart,
  kpiOnDailyClaim,
  kpiOnHangarUpgrade,
  getKpiSnapshot,
  kpiEmitSnapshot,
  formatKpiDashboard,
  type KpiSnapshot,
} from "../lib/analytics/kpiDash";
import { getUaRetentionReport, simulateUaReturn, emitUaSnapshot } from "../lib/analytics/uaCohort";
import {
  IAP_CATALOG,
  getDailyChallenges,
  getSeasonInfo,
  getTodaysSeasonEvent,
  loadChallengeProgress,
  liveopsCoinMul,
  getWeeklyModifier,
  initAds,
  purchaseProduct,
  restorePurchases as restoreStorePurchases,
  showRewardedAd,
  trackLiveopsImpression,
  trackRetentionPulse,
  getKpiDashboardCopy,
} from "../lib/monetization";
import { getWeaponIconDataUrl, weaponPowerStars } from "./weaponArt";
import { ALL_WEAPON_IDS, WEAPON_DEFS } from "./weapons";
import { ALL_SKIN_IDS, SKIN_DEFS, getSkinIconDataUrl, skinPriceLabel } from "./skins";
import { getSkinShopArt, getWeaponShopArt, preloadShopArt } from "./shopArt";
import {
  claimWeeklyEventSkin,
  weeklyEventSkin,
  prestigeTitleFor,
  applyPrestigeToMeta,
  MON_PROOF_CHECKLIST,
  buildShareMomentText,
  STORE_HIT_P012,
} from "./systems/storeHitP012";
import {
  hasGenderPicked,
  applyGenderPick,
  shouldOfferAssistOnDeath,
  acceptAssistOffer,
  markAssistOffered,
  getSeasonLook,
  claimDailyCosmetic,
  buildShareLookDataUrl,
  duoPackBlurb,
  femaleFirstHomeLine,
  FEMALE_PACK,
} from "./systems/femaleAudiencePack";
import {
  TRAIL_AURAS,
  VICTORY_POSES,
  HELM_STYLES,
  HAIR_STYLES,
  isTrailAuraUnlocked,
  buyVictoryPose,
  claimMaleStreetLadder,
  armoryOwnedMale,
  buildMaleShareDataUrl,
  type TrailAuraId,
  type VictoryPoseId,
  type HelmStyleId,
  type HairStyleId,
  type ShareVariantId,
} from "./systems/maleAudiencePack";
import {
  loadShopGenderPref,
  saveShopGenderPref,
  effectiveHudScale,
  loadSessionLength,
  saveSessionLength,
  sessionLenLabel,
  maleFeaturedBadge,
  type ShopGenderPref,
  type SessionLengthMin,
} from "./systems/playtestFixes";
import {
  topDesireCards,
  ripeEchoes,
  pendingEchoes,
  claimEcho,
  echoEta,
  loadFairGreed,
  fairGreedOnShopDwell,
  fairGreedOnIapView,
  saveFairGreed,
  monOfferBias,
  TOP_ALGO_PACK,
} from "./systems/topAlgoPack";
import { plainCombatChip, plainEmoLabel } from "./systems/algoUxP0";
import {
  loadEnergyState,
  saveEnergyState,
  energyHud,
  tokensToCoins,
  emitEnergy,
  ENERGY_TOKEN,
} from "./systems/energyTokens";
import {
  monLadderSorted,
  homeMonStrip,
  monHonestFooter,
  flashWeeklyOffer,
  buyTokenTrail,
  TOKEN_TRAIL_COST,
  shouldShowStarter,
} from "./systems/compMonPack";
import { SCAR_DEFS, modeForWeapon } from "./systems/notArcheroP0";
import { pilotDossier, dossierScore } from "./systems/notArcheroP1";
import {
  SURFACE_PASS,
  FRONTS,
  pickFront,
  frontForMeta,
  todayLiveops,
  buildLiveops30,
  UA_CREATIVES,
  HANGAR_SURFACE,
  hangarDisplayNote,
  weeklyRuleRewrite,
} from "./systems/surfacePassP012";
import { RETURN_HOOKS_LABEL, RETURN_HOOKS_SUB, SPRINT_A } from "./systems/sprintAPack";
import {
  FRONT_VISUAL,
  frontVisual,
  shopWeaponModeLine,
  STARTER_SHOWCASE,
  hangarIdentityCopy,
  SPRINT_B,
} from "./systems/sprintBPack";
import {
  KINETIC_SINKS,
  buyKineticSink,
  hasWarCardGold,
  type KineticSinkId,
  ttkDesignTable,
  SPRINT_C,
} from "./systems/sprintCPack";
import {
  claimLiveopsDay,
  canClaimLiveopsDay,
  setCrisisOptIn,
  isCrisisOptIn,
  crisisLawChip,
  featuredFrontId,
  scarQuestProgress,
  liveopsWeekStrip,
  claimReturnHook,
  plantReturnHookAfterClear,
  SPRINT_D,
} from "./systems/sprintDPack";
import { resolveHomePoster, getArchetypeBadgeDataUrl } from "./systems/artPackV342";
import { preloadArtPass, ART_PASS as ART_PASS_V343 } from "./systems/artPassV343";
import { preloadArt2Projectiles } from "./systems/art2Projectiles";
import { preloadBossAnim } from "./systems/bossAnimOpt";
import {
  preloadArt3,
  liveopsBannerForDay,
  KINETIC_COSMETICS,
  ART3,
} from "./systems/art3Pack";
import {
  starterEligible,
  monFunnelTrack,
  monFunnelDevPanel,
  SOFT_LAUNCH,
  starterShowcaseAligned,
} from "../lib/monetization/softLaunchPack";
import {
  softTrack,
  softOnSessionStart,
  softSetCountryHint,
  softCountryReport,
  softKpiDevPanel,
  SOFT_COUNTRY,
} from "../lib/analytics/softCountryKpi";
import { playBgmBed } from "./audioBeds";

import type { IapProductId } from "../lib/monetization/iap";
import type { HudSnapshot, ProgressPickId, SkinId, WeaponId } from "./types";
import {
  AnalyticsEvents,
  // kpi wired via kpiDash
  initAnalytics,
  pushKpiSnapshotToFirebase,
  maybePushKpiSnapshot,
  firebaseKpiStatus,
  ga4SetupChecklist,
  Ga4,
  audienceSetupChecklist,
  syncGa4Audiences,
  evaluateAudienceMembership,


  setAnalyticsConsent,
  track,
  trackHangarUpgrade,
  trackScreen,
  trackSkinUnlock,
} from "../lib/analytics";
// firebase kpi extras re-exported from index
// death share track re-export used below;

type Screen = "home" | "hangar" | "shop" | "bp" | "play" | "legal";

function useEngine() {
  const ref = useRef<GameEngine | null>(null);
  if (!ref.current) ref.current = new GameEngine();
  return ref.current;
}

function hudEqual(a: HudSnapshot, b: HudSnapshot) {
  return (
    a.phase === b.phase &&
    a.chestOpening === b.chestOpening &&
    Math.abs((a.chestOpenAnim ?? 0) - (b.chestOpenAnim ?? 0)) < 0.02 &&
    a.stage === b.stage &&
    a.hp === b.hp &&
    a.xp === b.xp &&
    a.level === b.level &&
    a.coins === b.coins &&
    a.bankCoins === b.bankCoins &&
    a.killCount === b.killCount &&
    a.combo === b.combo &&
    a.shield === b.shield &&
    a.enemiesLeft === b.enemiesLeft &&
    a.message === b.message &&
    a.canRevive === b.canRevive &&
    a.freeReviveAvailable === b.freeReviveAvailable &&
    a.adReviveAvailable === b.adReviveAvailable &&
    a.scenarioTitle === b.scenarioTitle &&
    a.difficultyMul === b.difficultyMul &&
    a.dashReady === b.dashReady &&
    a.ultMeter === b.ultMeter &&
    a.ultReady === b.ultReady &&
    a.deathCamActive === b.deathCamActive &&
    Math.abs((a.scenarioIntroT ?? 0) - (b.scenarioIntroT ?? 0)) < 0.05 &&
    a.weapon === b.weapon &&
    a.deathGrade === b.deathGrade &&
    a.gemReviveAvailable === b.gemReviveAvailable &&
    a.crisisLabel === b.crisisLabel &&
    a.hazardCount === b.hazardCount &&
    a.weapon === b.weapon &&
    a.medkits === b.medkits &&
    a.medkitReady === b.medkitReady &&
    Math.floor(a.reviveTimer) === Math.floor(b.reviveTimer) &&
    a.choices.join() === b.choices.join() &&
    (a.supplies?.map((s) => s.id).join() ?? '') === (b.supplies?.map((s) => s.id).join() ?? '') &&
    a.abilities.map((x) => `${x.id}:${x.stacks}`).join() ===
      b.abilities.map((x) => `${x.id}:${x.stacks}`).join() &&
    a.runGrade === b.runGrade &&
    a.bpXp === b.bpXp &&
    a.skin === b.skin &&
    a.ftueStep === b.ftueStep &&
    a.offerOpen === b.offerOpen &&
    a.offerCoins === b.offerCoins &&
    a.rerollsLeft === b.rerollsLeft &&
    a.archetypeId === b.archetypeId &&
    a.evoCount === b.evoCount
  );
}

export function GameApp() {
  const engine = useEngine();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => engine.peekHud());
  /** P0-1: always false on SSR/first paint — load localStorage after mount */
  const [booted, setBooted] = useState(false);
  const [echoReplayUrl, setEchoReplayUrl] = useState<string | null>(null);
  const [echoReplayText, setEchoReplayText] = useState("");
  const [runwayCardUrl, setRunwayCardUrl] = useState<string | null>(null);
  const [showFairInfo, setShowFairInfo] = useState(false);
  const [showCrewWhisper, setShowCrewWhisper] = useState(false);
  const [crewWhisperLine, setCrewWhisperLine] = useState<{ from: string; line: string } | null>(null);
  const [chapterPosterUrl, setChapterPosterUrl] = useState<string | null>(null);
  const [returnRibbon, setReturnRibbon] = useState<null | ReturnType<typeof computeReturnRibbon>>(null);
  const [postcardUrl, setPostcardUrl] = useState<string | null>(null);
  const [museumCardUrl, setMuseumCardUrl] = useState<string | null>(null);
  const [showEcology, setShowEcology] = useState(false);
  const homeCards = ((): string[] => {
    try {
      return governHomeV2({
        week1Open: true,
        hasNemesis: !!JSON.parse(localStorage.getItem("mnemora_nemesis_v1") || "null"),
        hasRelics: loadReliquary().length > 0,
        hasMuseum: loadMuseum().length > 0,
        hasEcology: loadEcology().length > 0,
        softLabel: evaluateSoftLaunch().label,
        styleKnown: !!loadStyleProfile(),
      }) as string[];
    } catch {
      return ["myth", "fair", "soft"];
    }
  })();






  // Splash auto-advance (motion logo playtime)
  useEffect(() => {
    try { preloadDesireImages(); } catch { /* */ }
  }, []);

  useEffect(() => {
    if (booted) return;
    const t = window.setTimeout(() => setBooted(true), SPLASH.minMs + 400);
    return () => window.clearTimeout(t);
  }, [booted]);
  

  const [continueLabel, setContinueLabel] = useState<string | null>(null);
  const [comebackBanner, setComebackBanner] = useState<string | null>(null);
  const [shareHint, setShareHint] = useState<string | null>(null);
  const [privacyOk, setPrivacyOk] = useState(false);
  const [showGenderPick, setShowGenderPick] = useState(false);
  const [assistOffer, setAssistOffer] = useState(false);
  const [victoryPose, setVictoryPose] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  // Growth #9 Crew Whisper 1/day
  useEffect(() => {
    if (screen !== "home" || !booted) return;
    if (!shouldShowWhisper()) return;
    try {
      const w = claimWhisper();
      setCrewWhisperLine({ from: w.from, line: w.line });
      setShowCrewWhisper(true);
    } catch { /* */ }
  }, [screen, booted]);

  // Growth Global #1 Return Ribbon + touch session
  useEffect(() => {
    if (!booted) return;
    try {
      if (shouldShowReturnRibbon()) {
        setReturnRibbon(computeReturnRibbon());
      }
    } catch { /* */ }
    return () => {
      try { touchLastOpen(); } catch { /* */ }
    };
  }, [booted]);

  // Growth Global #2 Postcard on summary
  useEffect(() => {
    if (hud.phase !== "summary" && hud.phase !== "stage_transition") return;
    if (postcardUrl) return;
    if ((hud.stage || 0) < 2) return;
    try {
      const url = paintPostcard({
        stage: hud.stage,
        grade: hud.runGrade || "B",
        kills: hud.killCount,
        weapon: WEAPONS[hud.weapon]?.name,
        scars: (engine.meta.pilotScars || []).slice(-3).map(String),
      });
      setPostcardUrl(url);
    } catch { /* */ }
  }, [hud.phase, hud.stage, hud.runGrade, hud.killCount, postcardUrl]);


  // Top5 #1 Echo Replay prompt after strong run peak
  useEffect(() => {
    if (hud.phase !== "summary" && hud.phase !== "gameover" && hud.phase !== "death_cam") return;
    const best = (hud as { echoReplayBest?: import("./systems/top5GrowthPack").EchoReplayMoment | null }).echoReplayBest;
    if (!shouldPromptEchoReplay(best || null) || !best) return;
    if (echoReplayUrl) return;
    try {
      const url = paintEchoReplayCard(best);
      setEchoReplayUrl(url);
      setEchoReplayText(echoReplayShareText(best));
      try {
        (window as unknown as { __softTrack?: (e: string, p?: object) => void }).__softTrack?.("echo_replay_prompt", {
          kills: best.killsDuringEcho,
          stage: best.stage,
        });
      } catch { /* */ }
    } catch { /* */ }
  }, [hud.phase, hud.stage, echoReplayUrl]);

  /** P0: shop opens on skins with gender filter */
  const [shopTab, setShopTab] = useState<"skins" | "weapons" | "iap">("skins");
  const [shopGender, setShopGender] = useState<"all" | "female" | "male">(() => loadShopGenderPref());
  const [echoOnboardStep, setEchoOnboardStep] = useState(0);
  const [showEchoOnboard, setShowEchoOnboard] = useState(() => {
    try { return needsEchoOnboard(); } catch { return false; }
  });
  const [abArm] = useState(() => { try { return assignAbArm(); } catch { return "control"; } });
  const [showPostRunOffer, setShowPostRunOffer] = useState(false);
  const [showEchoCreative, setShowEchoCreative] = useState(false);
  const [showRaceBoard, setShowRaceBoard] = useState(false);
  const [showLiveops, setShowLiveops] = useState(false);
  const [showCinema, setShowCinema] = useState(false);
  const [cinemaUrl, setCinemaUrl] = useState<string | null>(null);
  const [showDuel, setShowDuel] = useState(false);
  const [duelResult, setDuelResult] = useState<null | { won: boolean; youScore: number; foeScore: number; foeName: string; line: string }>(null);
  const [showSignature, setShowSignature] = useState(false);
  const [showPhases, setShowPhases] = useState(false);
  const [showOpsHome, setShowOpsHome] = useState(false);
  const [opsTap, setOpsTap] = useState(0);
  const [phaseBoot, setPhaseBoot] = useState<string>("…");
  const [sigUrl, setSigUrl] = useState<string | null>(null);
  const [showRaceRemind, setShowRaceRemind] = useState(() => {
    try { return raceRemindShouldShow(); } catch { return false; }
  });
  const [sessionLen, setSessionLen] = useState<SessionLengthMin>(() => loadSessionLength());
  const [tryOnSkin, setTryOnSkin] = useState<import("./types").SkinId | null>(null);
  const [titleBoss, setTitleBoss] = useState("");
  const [simpleHud, setSimpleHud] = useState(true); // Surface P0: compressed HUD default
  const [streakParty, setStreakParty] = useState<null | {
    streak: number;
    reward: number;
    milestone: number;
    gems: number;
    medkits: number;
  }>(null);
  const [showKpi, setShowKpi] = useState(false);
  const [homeOpsOpen, setHomeOpsOpen] = useState(false);
  const [showUiCustom, setShowUiCustom] = useState(false);
  const [week1Tick, setWeek1Tick] = useState(0);
  const quietHome = (() => { try { return ensureQuietHomeDefault(); } catch { return preferQuietHome(); } })();
  const casual = casualHomeMode(quietHome, engine.meta.totalRuns || 0);
  const softMarket = detectSoftMarket();
  const localPack = localStarterPackCopy(softMarket);
  const [uiCustom, setUiCustom] = useState<UiCustomState>(() => {
    try { return loadUiCustom(engine.meta); } catch { return loadUiCustom(); }
  });
  const [homeFtueStep, setHomeFtueStep] = useState<HomeFtueStep | null>(null);
  const [showRatePrompt, setShowRatePrompt] = useState(false);
  const [showStarterPack, setShowStarterPack] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarJuice, setCalendarJuice] = useState(false);
  const [showMonChecklist, setShowMonChecklist] = useState(false);
  const [turntableFrame, setTurntableFrame] = useState<"idle" | "walk0" | "walk1" | "walk2" | "walk3" | "shoot">("idle");
  const [kpiSnap, setKpiSnap] = useState<KpiSnapshot | null>(null);
  const [skinPreview, setSkinPreview] = useState<null | { id: string; name: string; url: string }>(null);
  const [titleArt, setTitleArt] = useState({
    hero: "", // dual atlas only — never PNG fallback
    house: "",
    tree: "",
    crate: "",
    meadow: "",
    snow: "",
    desert: "",
    highland: "",
    pMeadow: "/props/house-meadow.png",
    pSnow: "/props/cabin-snow.png",
    pDesert: "/props/tent-desert.png",
    pStone: "/props/house-stone.png",
  });
  // Hydration-safe boot: first paint is identical on server/client (booted=false shell).
  // Only after mount do we read localStorage / refresh meta-driven UI.
  useEffect(() => {
    try {
      setPrivacyOk(localStorage.getItem("revoxel-privacy-v1") === "1");
      try {
        if (localStorage.getItem("revoxel-privacy-v1") === "1" && !hasGenderPicked()) setShowGenderPick(true);
      } catch { /* */ }
      setSimpleHud(localStorage.getItem("revoxel-simple-hud") === "1");
      try { ensureQuietHomeDefault(); } catch { /* */ }
      try { applyAutoQualityOnce(); } catch { /* */ }
      try {
        if (!localStorage.getItem("mnemora_motion_hint_v1")) {
          localStorage.setItem("mnemora_motion_hint_v1", "1");
          setTimeout(() => setToast(motionHintCopy()), 1800);
          markCycleDone("motion_hint");
        }
      } catch { /* */ }
      try {
        const u = loadUiCustom(engine.meta);
        setUiCustom(u);
        applyUiCustom(u);
      } catch { /* */ }
    } catch {
      /* */
    }
    try {
      engine.refreshMeta();
    } catch {
      /* */
    }
    try {
      const cp = engine.peekCheckpoint?.();
      setContinueLabel(cp?.label ?? null);
    } catch {
      setContinueLabel(null);
    }
    try {
      // Comeback BEFORE touching lastActiveDay
      const cb = peekComeback(engine.meta);
      if (cb.eligible) setComebackBanner(cb.label);
      else {
        const m = markActiveToday(engine.meta);
        engine.setMeta(m);
      }
    } catch {
      /* */
    }
    setBooted(true);
    try {
      setHud({ ...engine.peekHud() });
    } catch {
      /* */
    }
  }, [engine]);


  // ART-STORE fashion turntable cycle
  useEffect(() => {
    if (screen !== "shop" && screen !== "home") return;
    const id = window.setInterval(() => {
      setTurntableFrame(turntableFrameAt(performance.now()));
    }, 160);
    return () => clearInterval(id);
  }, [screen]);

  // UI Customization apply
  useEffect(() => {
    try { applyUiCustom(uiCustom); } catch { /* */ }
  }, [uiCustom]);

  // iOS failsafe: never leave boot shell forever if an effect stalls
  useEffect(() => {
    const t = window.setTimeout(() => {
      setBooted((b) => (b ? b : true));
    }, 1800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem("revoxel-privacy-v1") === "1") {
          kpiOnSessionStart();
                  void pushKpiSnapshotToFirebase("consent");
          softOnSessionStart();
          (window as unknown as { __softTrack?: typeof softTrack }).__softTrack = softTrack;
          try {
            const lang = navigator.language || "";
            if (/id/i.test(lang)) softSetCountryHint("ID");
            else if (/pt/i.test(lang)) softSetCountryHint("BR");
            else if (/tr/i.test(lang)) softSetCountryHint("TR");
            else if (/es/i.test(lang)) softSetCountryHint("MX");
            else if (/en-PH|fil/i.test(lang)) softSetCountryHint("PH");
          } catch { /* */ }
        }
      try { runMonQaSmoke(); /* PUSH85 mon auto soft gate */ } catch { /* */ }
      // home-ftue-init
      try {
        if (!isHomeFtueDone()) setHomeFtueStep("welcome");
      } catch { /* */ }
    } catch {
      /* */
    }
    clearTitleArtCache();
    setTitleArt({
      hero: resolveHomePoster(getTitleDuoDataUrl("idle")),
      house: getTitlePropDataUrl("house_meadow"),
      tree: getTitlePropDataUrl("tree"),
      crate: getTitlePropDataUrl("crate"),
      meadow: getBiomeCardDataUrl("japan"),
      snow: getBiomeCardDataUrl("neon"),
      desert: getBiomeCardDataUrl("factory"),
      highland: getBiomeCardDataUrl("void"),
      pMeadow: getTitlePropDataUrl("house_meadow"),
      pSnow: getTitlePropDataUrl("house_snow"),
      pDesert: getTitlePropDataUrl("house_desert"),
      pStone: getTitlePropDataUrl("house_stone"),
    });
    setTitleBoss(getTitleBossDataUrl());
  }, []);

  
  // Female F5: offer Assist once/day on death / revive
  useEffect(() => {
    if (hud.phase === "death_cam" || hud.phase === "gameover" || hud.phase === "revive") {
      if (shouldOfferAssistOnDeath(engine.meta)) setAssistOffer(true);
    } else if (hud.phase === "playing" || hud.phase === "title" || hud.phase === "summary") {
      setAssistOffer(false);
    }
  }, [hud.phase]);

  // Victory pose flash on clear_offer
  useEffect(() => {
    if (hud.phase === "clear_offer" || hud.phase === "treasure") {
      setVictoryPose(true);
      const t = window.setTimeout(() => setVictoryPose(false), 1200);
      return () => clearTimeout(t);
    }
  }, [hud.phase]);

  // Dual pilots idle/walk — same atlas frames for male + female (no poster swap)
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (hud.phase !== "title" && screen !== "home") return;
    ensureCharAtlas();
    const frames: AnimFrame[] = ["idle", "walk0", "walk1", "walk2", "walk3", "walk0", "idle"];
    let i = 0;
    const tick = () => {
      const fr = frames[i % frames.length]!;
      i++;
      setTitleArt((prev) => ({ ...prev, hero: resolveHomePoster(getTitleDuoDataUrl(fr)) }));
    };
    tick();
    const id = window.setInterval(tick, 180);
    return () => window.clearInterval(id);
  }, [hud.phase, screen]);

  // P2-4 hangar pilot turntable
  useEffect(() => {
    if (screen !== "hangar") return;
    const frames: Array<"idle" | "walk0" | "walk1" | "walk2"> = ["idle", "walk0", "walk1", "walk2"];
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % frames.length;
      setTurntableFrame(frames[i]!);
    }, 200);
    return () => clearInterval(id);
  }, [screen]);

  const [toast, setToast] = useState("");
  const stickRef = useRef<{ active: boolean; ox: number; oy: number; id: number | null }>({
    active: false,
    ox: 0,
    oy: 0,
    id: null,
  });
  const [stick, setStick] = useState({ x: 0, y: 0, show: false, bx: 0, by: 0 });
  const keys = useRef(new Set<string>());
  const hudRef = useRef(hud);
  hudRef.current = hud;
  const lastTap = useRef(0);

  // A+C soft-launch: starter after Boss1 / eligibility (fixed gate)
  useEffect(() => {
    if (!starterEligible(engine.meta)) return;
    const clearPh =
      hud.phase === "clear" ||
      hud.phase === "clear_offer" ||
      hud.phase === "gameover" ||
      hud.phase === "treasure";
    // Also fire on home return after Boss1 so offer is not lost mid-loop
    const homePh = hud.phase === "title" || hud.phase === "chapter_hub";
    if (!clearPh && !homePh) return;
    const bossCtx =
      !!engine.meta.boss1MilestoneClaimed ||
      (hud.stage > 0 && hud.stage % 5 === 0) ||
      (engine.meta.bestStage ?? 0) >= 5 ||
      (engine.meta.totalRuns ?? 0) >= 3;
    if (!bossCtx) return;
    const tmr = window.setTimeout(() => {
      if (canOfferStarter(engine.meta)) setShowStarterPack(true);
      monFunnelTrack("starter_view", {
        stage: hud.stage,
        source: clearPh ? "clear_modal" : "home_return",
      });
      monFunnelTrack("iap_view", { sku: "starter_pack", source: "starter_modal" });
    }, SOFT_LAUNCH.starterDelayMs);
    return () => clearTimeout(tmr);
  }, [
    hud.phase,
    hud.stage,
    engine.meta.boss1MilestoneClaimed,
    engine.meta.starterPackSeen,
    engine.meta.starterPackBought,
    engine.meta.starterPackReofferPending,
    engine.meta.bestStage,
    engine.meta.totalRuns,
  ]);

  // SH-1 store-hit: soft rate prompt after stage ≥5 once
  useEffect(() => {
    if (hud.phase !== "clear" && hud.phase !== "clear_offer" && hud.phase !== "stage_transition") return;
    if (hud.stage < 5) return;
    if (engine.meta.ratePromptShown) return;
    const tmr = window.setTimeout(() => setShowRatePrompt(true), 900);
    return () => clearTimeout(tmr);
  }, [hud.phase, hud.stage]);

  // Firebase Analytics (no-op debug if env not set)
  useEffect(() => {
    const consent =
      typeof localStorage !== "undefined" &&
      localStorage.getItem("revoxel-privacy-v1") === "1";
    void startNativeServices();
    installCrashReporting();
    void initAnalytics({
      locale: "en",
      build: GAME_IDENTITY.version,
      consent: consent ? true : false,
    }).then(() => {
      if (consent) {
        void pushKpiSnapshotToFirebase("boot");
        try {
          const st = firebaseKpiStatus();
          if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
            console.info("[firebase-kpi]", st.line);
          }
          (window as unknown as { __REVOXEL_FB_KPI__?: typeof firebaseKpiStatus }).__REVOXEL_FB_KPI__ =
            firebaseKpiStatus;
        } catch { /* */ }
      }
    });
    void initAds();
    try {
      preloadArtPass();
      preloadArt2Projectiles();
      preloadBossAnim();
      preloadArt3();
    } catch { /* */ }
    trackRetentionPulse();
    trackLiveopsImpression();
  }, []);

  // Save mid-run progress on background / tab hide
  useEffect(() => {
    const persist = () => {
      try {
        engine.setMoveInput(0, 0);
        engine.captureCheckpoint("auto");
      } catch {
        /* */
      }
    };
    const onVis = () => {
      if (document.hidden) persist();
    };
    const onHide = () => persist();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
    };
  }, [engine]);

  useEffect(() => {
    trackScreen(screen, { locale: "en" });
  }, [screen]);

  const syncHud = useCallback(() => {
    setHud({ ...engine.peekHud() });
    try {
      const cp = engine.peekCheckpoint?.();
      setContinueLabel(cp?.label ?? null);
    } catch {
      /* */
    }
  }, [engine]);

  const commitUiCustom = useCallback((next: UiCustomState) => {
    setUiCustom(next);
    try { applyUiCustom(next); } catch { /* */ }
    try {
      const m = patchMetaFromUi(engine.meta, next);
      engine.setMeta(m);
      saveMeta(m);
      setHud({ ...engine.peekHud() });
    } catch { /* */ }
  }, [engine]);


  const resumeRun = () => {
    unlockAudio();
    const ok = engine.resumeCheckpoint();
    if (ok) {
      setScreen("play");
      syncHud();
      setToast("Run resumed");
      sfx.click();
    } else {
      setContinueLabel(null);
      setToast("No save found");
    }
  };

  // QA harness (after syncHud)
  useEffect(() => {
    (window as unknown as { __MNEMORA_BRAND__?: Record<string, unknown> }).__MNEMORA_BRAND__ = {
      paintStoreFrame,
      paintMotionEndcard,
      brand: BRAND,
      splash: SPLASH,
    };
    (window as unknown as { __REVOXEL_QA__?: Record<string, unknown> }).__REVOXEL_QA__ = {
      engine,
      syncHud,
      forceLethal: () => {
        engine.qaForceLethal("qa_harness");
        syncHud();
      },
      forceDeath: () => {
        engine.qaForceDeathSkipLastStand("qa_harness");
        syncHud();
      },
      monSmoke: () => runMonQaSmoke(),
      peek: () => engine.peekHud(),
      showStarterPack: () => {
        if (canOfferStarter(engine.meta)) setShowStarterPack(true);
        monFunnelTrack("starter_view", { source: "qa" });
      },
    };
    return () => {
      try {
        delete (window as unknown as { __REVOXEL_QA__?: unknown }).__REVOXEL_QA__;
      } catch {
        /* */
      }
    };
  }, [engine, syncHud]);


  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  useEffect(() => {
    if (!booted) return; // canvas only exists after boot shell unmounts
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    // iOS Safari: alpha:false + desynchronized helps avoid black canvas
    const ctx =
      canvas.getContext("2d", { alpha: false, desynchronized: true } as CanvasRenderingContext2DSettings) ||
      canvas.getContext("2d");
    if (!ctx) return;
    canvas.setAttribute("data-engine", "canvas2d-room-shooter");

    let raf = 0;
    let last = performance.now();
    let alive = true;
    let hudAcc = 0;
    let padAcc = 0;
    let cachedW = 0;
    let cachedH = 0;
    initAnimPerf();

    const pickDpr = () => maxDprForQuality(getAnimPerf().quality);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = pickDpr();
      // Fallbacks when iOS reports 0 during first layout / rotate
      const w = Math.max(1, Math.floor(rect.width || window.innerWidth || 390));
      const h = Math.max(1, Math.floor(rect.height || window.innerHeight || 844));
      cachedW = w;
      cachedH = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      // Reset transform each resize (iOS quirk)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();
    // Double-rAF: wait for iOS visual viewport after orientation
    requestAnimationFrame(() => requestAnimationFrame(resize));
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    try {
      window.visualViewport?.addEventListener("resize", resize);
    } catch {
      /* */
    }

    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sampleFrameTime(dt);

      let mx = 0;
      let my = 0;
      if (keys.current.has("KeyW") || keys.current.has("ArrowUp")) my -= 1;
      if (keys.current.has("KeyS") || keys.current.has("ArrowDown")) my += 1;
      if (keys.current.has("KeyA") || keys.current.has("ArrowLeft")) mx -= 1;
      if (keys.current.has("KeyD") || keys.current.has("ArrowRight")) mx += 1;
      if (!stickRef.current.active) {
        // Gamepad poll every other frame — cuts navigator tax on mobile
        padAcc += dt;
        if (padAcc >= 0.032) {
          padAcc = 0;
          try {
            const pads = navigator.getGamepads?.() ?? [];
            for (const pad of pads) {
              if (!pad) continue;
              const lx = pad.axes[0] ?? 0;
              const ly = pad.axes[1] ?? 0;
              const m = Math.hypot(lx, ly);
              const dz = 0.18;
              if (m >= dz) {
                const scale = ((m - dz) / (1 - dz)) / m;
                mx = lx * scale;
                my = ly * scale;
              }
              if (pad.buttons[0]?.pressed || pad.buttons[5]?.pressed) engine.tryDash();
              if (pad.buttons[2]?.pressed) engine.tryUseMedkit();
              if (pad.buttons[3]?.pressed) engine.tryCycleWeapon(1);
              break;
            }
          } catch { /* ignore */ }
        }
        engine.setMoveInput(mx, my);
      }
      engine.update(dt);
      const dpr = pickDpr();
      renderGame(ctx, engine, cachedW || wrap.clientWidth || window.innerWidth, cachedH || wrap.clientHeight || window.innerHeight, dpr);
      hudAcc += dt;
      // HUD less often on low quality
      const hudInterval = getAnimPerf().quality === "low" ? 0.14 : 0.08;
      if (hudAcc >= hudInterval) {
        hudAcc = 0;
        const next = engine.getHud();
        if (!hudEqual(hudRef.current, next)) setHud({ ...next });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      try {
        window.visualViewport?.removeEventListener("resize", resize);
      } catch {
        /* */
      }
    };
  }, [engine, booted]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current.add(e.code);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === "Space") {
        unlockAudio();
        engine.tryDash();
        syncHud();
      }
      if (e.code === "KeyQ" || e.code === "KeyX") {
        unlockAudio();
        engine.tryCycleWeapon(1);
        syncHud();
      }
      if (e.code === "KeyE" || e.code === "KeyC") {
        unlockAudio();
        engine.tryUseMedkit();
        syncHud();
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [engine, syncHud]);

  // Keep screen in sync with engine phase
  useEffect(() => {
    if (hud.phase === "title" && screen === "play") setScreen("home");
    if (
      hud.phase !== "title" &&
      hud.phase !== "summary" &&
      screen !== "play" &&
      (hud.phase === "playing" ||
        hud.phase === "pick_start" ||
        hud.phase === "levelup" ||
        hud.phase === "clear" ||
        hud.phase === "stage_transition" ||
        hud.phase === "clear_offer" ||
        hud.phase === "boss_intro" ||
        hud.phase === "revive" ||
        hud.phase === "death_cam" ||
        hud.phase === "treasure")
    ) {
      setScreen("play");
    }
  }, [hud.phase, screen]);

  const onPointerDown = (e: React.PointerEvent) => {
    unlockAudio();
    if (hud.phase !== "playing" && hud.phase !== "clear" && hud.phase !== "boss_intro" && hud.phase !== "treasure")
      return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y < 72) return;

    // double-tap dash
    const now = performance.now();
    if (now - lastTap.current < 280) {
      engine.tryDash();
      syncHud();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }

    stickRef.current = { active: true, ox: x, oy: y, id: e.pointerId };
    setStick({ x: 0, y: 0, show: true, bx: x, by: y });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!stickRef.current.active || stickRef.current.id !== e.pointerId) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - stickRef.current.ox;
    const dy = y - stickRef.current.oy;
    const max = 56;
    const l = Math.hypot(dx, dy);
    const nx = l > max ? (dx / l) * max : dx;
    const ny = l > max ? (dy / l) * max : dy;
    engine.setMoveInput(nx / max, ny / max);
    setStick({ x: nx, y: ny, show: true, bx: stickRef.current.ox, by: stickRef.current.oy });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (stickRef.current.id !== e.pointerId && stickRef.current.id !== null) return;
    stickRef.current = { active: false, ox: 0, oy: 0, id: null };
    engine.setMoveInput(0, 0);
    setStick({ x: 0, y: 0, show: false, bx: 0, by: 0 });
  };

  const pick = (id: ProgressPickId) => {
    unlockAudio();
    engine.selectAbility(id);
    syncHud();
  };

  const t = (en: string, _zh?: string) => en;

  
  // POST_RUN_OFFER_EFFECT
  useEffect(() => {
    try {
      if (
        (hud.phase === "summary" || hud.phase === "gameover") &&
        postRunOfferEligible(engine.meta, hud.stage || 1) &&
        topOfferForMeta(engine.meta)
      ) {
        const t = window.setTimeout(() => setShowPostRunOffer(true), 600);
        return () => clearTimeout(t);
      }
      if (hud.phase === "playing" || hud.phase === "title") setShowPostRunOffer(false);
    } catch { /* */ }
  }, [hud.phase, hud.stage]);

  
  // CINEMA_AUTO_EFFECT — share moment on death
  useEffect(() => {
    try {
      if (hud.phase === "gameover" || hud.phase === "death_cam") {
        const reel = cinemaFinalize(
          (engine as any).cinemaReel || { stage: hud.stage || 1, kills: hud.killCount || 0, dashes: 0, perfects: 0, beats: [], grade: "C", tagline: DEMAND.fantasy },
          hud.stage || 1,
          hud.killCount || 0,
        );
        const url = paintEchoCinemaCard(reel);
        if (url) setCinemaUrl(url);
      }
    } catch { /* */ }
  }, [hud.phase, hud.stage, hud.killCount]);

  useEffect(() => {
    let alive = true;
    bootstrapPhaseA().then((r) => {
      if (!alive) return;
      setPhaseBoot(`${r.platform} · freeze ${r.freeze ? "ON" : "OFF"} · ads ${r.ads ? "y" : "n"}`);
      trackPhase("boot", r);
    }).catch(() => setPhaseBoot("boot err"));
  }, []);

  const startPlay = (mode: "standard" | "quick" | "chapter" | "boss_rush" | "daily" | "practice" = "standard") => {
    // sync session length + assist HUD
    try {
      const next = {
        ...engine.meta,
        sessionLength: sessionLen,
        hudScale: effectiveHudScale({ ...engine.meta, sessionLength: sessionLen }),
      };
      engine.setMeta(next);
      saveMeta(next);
    } catch { /* */ }

    unlockAudio();
    sfx.click();
    softTrack("first_play");
    try { softTrack("session_end"); } catch { /* */ }
    engine.startRun(mode);
    if (engine.winMoreActive) setToast("WIN-MORE · +ATK this run");
    if (mode === "daily") setToast(dailyDungeonLabel() + " · seeded run");
    if (mode === "practice") setToast("BOSS DRILL · stage 5");
    setScreen("play");
    syncHud();
  };

  const doUpgrade = (key: UpgradeKey) => {
    unlockAudio();
    const cost = upgradeCost(key, engine.meta.upgrades[key]);
    const next = buyUpgrade(engine.meta, key);
    if (!next) {
      showToast(t("Need more coins", "金币不足"));
      return;
    }
    engine.setMeta(next);
    sfx.upgrade();
    kpiOnHangarUpgrade(key, engine.meta.upgrades[key] ?? 0);
    trackHangarUpgrade({
      key,
      rank: next.upgrades[key],
      cost,
      bankLeft: next.bankCoins,
    });
    syncHud();
    showToast(t("Upgraded!", "强化成功！"));
  };

  const shareDeathRecap = async () => {
    const text =
      hud.deathShareLine ||
      `${GAME_IDENTITY.title} · ${hud.deathGrade || "D"}-rank · Downed by ${hud.deathKiller || "FOE"}\n💡 ${hud.deathTip || "Keep moving"}\nStage ${hud.stage} · ${hud.killCount} kills · ${GAME_IDENTITY.version}`;
    const dataUrl = renderDeathShareCard({
      grade: hud.deathGrade || "D",
      killer: hud.deathKiller || "FOE",
      tip: hud.deathTip || "Strafe · DASH · focus fire",
      stage: hud.stage,
      kills: hud.killCount,
      combo: hud.maxCombo,
      version: GAME_IDENTITY.version,
      weapon: hud.weaponName || hud.weapon,
    });
    try {
      trackDeathShare({
        stage: hud.stage,
        grade: hud.deathGrade || "",
        killer: hud.deathKiller || "",
        has_image: dataUrl ? 1 : 0,
      });
    } catch {
      /* */
    }
    try {
      if (dataUrl && navigator.share && typeof File !== "undefined") {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `neon-echo-death-${hud.stage}.png`, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: GAME_IDENTITY.title, text, files: [file] });
          setShareHint("Death card shared");
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: GAME_IDENTITY.title, text });
        setShareHint("Shared");
        return;
      }
      if (dataUrl) {
        downloadDataUrl(dataUrl, `neon-echo-death-s${hud.stage}.png`);
        setShareHint("Death card image saved");
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareHint("Death card text copied");
      } else {
        setShareHint(text.slice(0, 80));
      }
    } catch {
      if (dataUrl) {
        try {
          downloadDataUrl(dataUrl, `neon-echo-death-s${hud.stage}.png`);
          setShareHint("Death card image saved");
        } catch {
          setShareHint("Share cancelled");
        }
      } else setShareHint("Share cancelled");
    }
  };

  const applySkinVisuals = (skin: SkinId) => {
    const def = SKIN_DEFS[skin];
    const gender = def?.gender === "female" ? "female" : "male";
    rebuildCharAtlas();
    clearTitleArtCache();
    setTitleArt((prev) => ({ ...prev, hero: resolveHomePoster(getTitleDuoDataUrl("idle")) }));
    setSkinPreview({
      id: skin,
      name: def?.name ?? skin,
      url: getSkinShopArt(skin) || getSkinIconDataUrl(skin, 160),
    });
    window.setTimeout(() => setSkinPreview(null), 1600);
  };

  const doSkin = async (skin: SkinId) => {
    unlockAudio();
    const def = SKIN_DEFS[skin];
    if (!def) return;
    if (def.currency === "iap" && def.iapId) {
      const res = await purchaseProduct(engine.meta, def.iapId as IapProductId);
      if (res.ok && res.meta) {
        engine.setMeta(res.meta);
        sfx.upgrade();
        trackSkinUnlock({ id: skin, cost: 0 });
        syncHud();
        applySkinVisuals(skin);
        showToast(`Unlocked ${def.name}`);
      } else {
        showToast(res.error || "Purchase failed");
      }
      return;
    }
    const next = buySkin(engine.meta, skin);
    if (!next) {
      if (def.currency === "gems") showToast("Need more gems ◆");
      else showToast(t("Need more coins", "金币不足"));
      return;
    }
    engine.setMeta(next);
    sfx.upgrade();
    trackSkinUnlock({ id: skin, cost: def.cost });
    syncHud();
    applySkinVisuals(skin);
  };

  const doWeapon = (weapon: WeaponId) => {
    unlockAudio();
    const def = WEAPON_DEFS[weapon];
    if (!engine.meta.unlockedWeapons.includes(weapon) && engine.meta.bestStage < def.unlockStageHint) {
      showToast(`Reach stage ${def.unlockStageHint} to unlock`);
      return;
    }
    const next = buyWeapon(engine.meta, weapon);
    if (!next) {
      showToast("Need more coins or stage lock");
      return;
    }
    engine.setMeta(next);
    sfx.upgrade();
    syncHud();
    showToast(next.weapon === weapon ? `${def.name} ready` : "Equipped");
  };

  const doBpClaim = () => {
    unlockAudio();
    const tier = bpTierFromXp(engine.meta.bpXp);
    if (tier < 1) { showToast("Earn BP XP in runs / hangar"); return; }
    const next = claimBattlePassTier(engine.meta, tier);
    if (!next) { showToast("Nothing to claim"); return; }
    engine.setMeta(next);
    sfx.coin();
    syncHud();
    showToast(`BP tier ${tier} claimed`);
  };

  const doDaily = () => {
    unlockAudio();
    const res = claimDaily(engine.meta);
    if (!res.reward) {
      showToast(t("Already claimed", "今日已领取"));
      return;
    }
    engine.setMeta(res.meta);
    sfx.coin();
    sfx.levelUp();
    track(AnalyticsEvents.DAILY_CLAIM, {
      reward: res.reward,
      streak: res.meta.dailyStreak,
      milestone: res.milestone,
    });
    kpiOnDailyClaim(res.meta.dailyStreak, res.reward, res.milestone);
    planDefaultReturnPushes({
      canClaimDaily: false,
      streak: res.meta.dailyStreak,
    });
    syncHud();
    setStreakParty({
      streak: res.meta.dailyStreak,
      reward: res.reward,
      milestone: res.milestone,
      gems: res.milestoneGems,
      medkits: res.milestoneMedkits,
    });
    showToast(
      res.milestone
        ? `Day-${res.milestone} chest! +${res.reward} ₿`
        : t(`Daily +${res.reward} ₿`, `每日奖励 +${res.reward} ₿`),
    );
  };

  // Top5 #3 modal governor — active families this frame
  const modalActive: ModalFamily[] = [
    !booted ? "boot_splash" : "none",
    !privacyOk ? "privacy" : "none",
    showGenderPick ? "gender" : "none",
    homeFtueStep && homeFtueStep !== "done" ? "home_ftue" : "none",
    ["levelup", "revive", "clear_offer", "boss_intro", "treasure", "pick_start", "death_cam"].includes(hud.phase)
      ? "run_modal"
      : "none",
    showStarterPack || echoReplayUrl ? "mon_modal" : "none",
  ];
  const canHomeFtue = modalAllows("home_ftue", modalActive);
  const canMonModal = modalAllows("mon_modal", modalActive);
  const canRunModal = modalAllows("run_modal", modalActive);
  const ctaPri = homeCtaPriority({
    hasPendingClaim: false,
    hasStarter: showStarterPack,
    ftueActive: !!(homeFtueStep && homeFtueStep !== "done"),
  });


  const inRun =
    screen === "play" &&
    hud.phase !== "title" &&
    hud.phase !== "summary";

  // Hydration boot shell — MNEMORA motion logo splash
  if (!booted) {
    return (
      <div
        className="mnemora-splash"
        data-hydrated="0"
        data-brand-splash="1"
        style={{ minHeight: "100dvh" }}
        onClick={() => setBooted(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setBooted(true);
        }}
      >
        <img
          src={BRAND.assets.markSvg}
          alt=""
          width={96}
          height={96}
          className="mnemora-mark-spin relative z-[1]"
          draggable={false}
        />
        <div className="mnemora-word relative z-[1]">{GAME_IDENTITY.title}</div>
        <div className="mnemora-tag relative z-[1]">{SPLASH_BRAND.phonetic}</div>
        <div className="relative z-[1] rounded-full bg-white/10 px-3 py-1 text-[9px] font-black tracking-[0.18em] text-accent ring-1 ring-accent/30">
          {SPLASH_BRAND.genreChip}
        </div>
        <div className="mnemora-tag relative z-[1] opacity-90">{SPLASH_BRAND.tagline}</div>
        <div className="mnemora-bar relative z-[1]" aria-hidden>
          <i />
        </div>
        <p className="relative z-[1] mt-2 text-center text-[11px] font-semibold tracking-wide text-white/55">
          {SPLASH.loading}
        </p>
        <button
          type="button"
          className="relative z-[1] mt-5 min-h-11 rounded-xl bg-accent px-6 text-sm font-bold text-bg ring-1 ring-accent/40"
          onClick={(e) => {
            e.stopPropagation();
            setBooted(true);
          }}
        >
          TAP TO ENTER
        </button>
      </div>
    );
  }

  const hangarGoal = nextHangarGoal(engine.meta);
  /** P0 shop: featured pilot for current gender tab */
  const featuredSkinId = (() => {
    const list = ALL_SKIN_IDS.filter((id) => {
      if (shopGender === "all") return true;
      return SKIN_DEFS[id].gender === shopGender;
    });
    const pref = list.find((id) => SKIN_DEFS[id].currency === "gems" || SKIN_DEFS[id].currency === "iap")
      ?? list.find((id) => id.includes("sakura") || id.includes("apex"))
      ?? list[0];
    return pref ?? "female_default";
  })();
  const streakInfo = streakProgress(engine.meta);
  const bpLevel = Math.floor(hud.bpXp / 100) + 1;
  const bpProgress = hud.bpXp % 100;
  /** P1: stages until next boss from best progress / current */
  const stagesToBoss = (() => {
    const every = STAGE_RULES.bossEvery;
    const ref = Math.max(1, hud.bestStage || 1);
    const mod = ref % every;
    return mod === 0 ? every : every - mod;
  })();
  const nextBossStage = (() => {
    const every = STAGE_RULES.bossEvery;
    const ref = Math.max(0, hud.bestStage || 0);
    return Math.ceil((ref + 1) / every) * every;
  })();
  const toggleSimpleHud = () => {
    setSimpleHud((v) => {
      const n = !v;
      try {
        localStorage.setItem("revoxel-simple-hud", n ? "1" : "0");
      } catch {
        /* */
      }
      showToast(n ? "Simple HUD on" : "Full HUD on");
      return n;
    });
  };
  const shareRunCard = async () => {
    const text = `${GAME_IDENTITY.title} · ${hud.runGrade || "RUN"} · Stage ${hud.stage} · ${hud.killCount} kills · Combo ${hud.maxCombo} · ${hud.archetypeName || "Build"}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareHint("Copied!");
        showToast("Share card copied");
      } else {
        setShareHint(text);
        showToast("Share text ready");
      }
    } catch {
      setShareHint(text);
    }
    sfx.click();
  };

  return (
    <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-bg text-fg" data-hydrated="1" style={{ minHeight: "100dvh" }}>
      <div
        ref={wrapRef}
        className="absolute inset-0 touch-none bg-[#5a8f48]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* In-run HUD */}
      {inRun &&
        (hud.phase === "playing" ||
          hud.phase === "clear" ||
          hud.phase === "stage_transition" ||
          hud.phase === "clear_offer" ||
          hud.phase === "boss_intro" ||
          hud.phase === "levelup" ||
          hud.phase === "treasure") && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <div className="mx-auto flex max-w-lg items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted">
                  <span className="rounded-md bg-surface-2 px-2 py-0.5 text-accent">LV.{hud.level}</span>
                  <span className="truncate font-bold text-fg">
                    STAGE {hud.stage}
                    {!simpleHud && <> · {hud.chapterName}</>}
                  </span>
                  {!simpleHud && hud.scenarioTitle && (
                    <span
                      className="max-w-[11rem] truncate rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wide ring-1"
                      style={{
                        color: hud.scenarioColor || "#5cf2ff",
                        background: `${hud.scenarioColor || "#5cf2ff"}22`,
                        borderColor: `${hud.scenarioColor || "#5cf2ff"}55`,
                      }}
                      title={hud.scenarioBlurb}
                    >
                      {hud.scenarioTitle}
                    </span>
                  )}
                  {!simpleHud && hud.difficultyMul != null && Math.abs(hud.difficultyMul - 1) > 0.04 && (
                    <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">
                      {hud.difficultyMul > 1 ? "▲" : "▼"}
                      {hud.difficultyMul.toFixed(2)}x
                    </span>
                  )}
                  {hud.isBoss && (
                    <span className="animate-pulse rounded-md bg-primary/25 px-2 py-0.5 text-primary">
                      BOSS
                    </span>
                  )}
                  {!simpleHud && hud.isTreasure && (
                    <span className="rounded-md bg-gold/20 px-2 py-0.5 text-gold">
                      {t("TREASURE", "宝箱房")}
                    </span>
                  )}
                  {hud.enemiesLeft > 0 && hud.phase === "playing" && (
                    <span className="rounded-md bg-surface-2 px-2 py-0.5">
                      {t("Left", "剩余")} {hud.enemiesLeft}
                    </span>
                  )}
                  {/* P1 in-run boss countdown */}
                  {!hud.isBoss && hud.phase === "playing" && (
                    <span className="rounded-md bg-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-200 ring-1 ring-rose-400/40">
                      Boss in {hud.stage % STAGE_RULES.bossEvery === 0 ? STAGE_RULES.bossEvery : STAGE_RULES.bossEvery - (hud.stage % STAGE_RULES.bossEvery)}
                    </span>
                  )}
                </div>
                <div
                  className={`overflow-hidden rounded-full bg-surface-2 ring-1 ring-border ${
                    simpleHud ? "h-3.5" : "h-2.5"
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-danger via-primary to-gold transition-[width] duration-150"
                    style={{ width: `${Math.max(0, (hud.hp / hud.maxHp) * 100)}%` }}
                  />
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-150"
                    style={{ width: `${Math.max(0, (hud.xp / hud.xpNeed) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="rounded-xl bg-surface/85 px-2.5 py-1.5 text-right text-xs backdrop-blur-md ring-1 ring-border">
                <div className="font-display text-base font-bold text-gold">₿ {hud.coins}</div>
                <div className="text-muted">
                  {t("Kills", "击杀")} {hud.killCount}
                </div>
                {!simpleHud && (
                  <div className="max-w-[7.5rem] truncate text-[10px] text-accent">
                    {WEAPONS[hud.weapon]?.name ?? "Pulse Rail"}
                  </div>
                )}
                {!simpleHud && (
                  <div className="text-[10px] text-success">+ {hud.medkits ?? 0} med</div>
                )}
                {hud.shield > 0 && (
                  <div className="text-accent">
                    {t("Shield", "护盾")} ×{hud.shield}
                  </div>
                )}
              </div>
            </div>

            {hud.abilities.length > 0 && !simpleHud && (
              <div className="mx-auto mt-2 flex max-w-lg flex-wrap gap-1">
                {hud.abilities.slice(0, 10).map((a) => {
                  const def = ABILITIES[a.id];
                  return (
                    <span
                      key={a.id}
                      className="inline-flex items-center gap-0.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] ring-1 ring-border"
                      style={{ color: def.color }}
                    >
                      {def.icon}
                      {a.stacks > 1 ? `×${a.stacks}` : ""}
                    </span>
                  );
                })}
              </div>
            )}

            {hud.phase === "clear" && (
              <div className="mt-3 text-center">
                <span className="inline-block rounded-xl bg-amber-400 px-5 py-2 font-display text-base font-extrabold text-bg shadow-lg">
                  NEXT LEVEL
                </span>
              </div>
            )}

            {hud.combo >= 3 && (
              <div className="mt-3 text-center">
                <span
                  key={hud.combo}
                  className="message-pop inline-block rounded-2xl px-5 py-2 font-display font-extrabold tracking-wide shadow-[0_0_28px_rgba(255,209,102,0.45)] ring-2"
                  style={{
                    fontSize: hud.combo >= 10 ? "1.35rem" : "1.1rem",
                    color: hud.combo >= 10 ? "#ff2d95" : "#ffd166",
                    background:
                      hud.combo >= 10
                        ? "rgba(255,45,149,0.2)"
                        : "rgba(255,209,102,0.18)",
                    borderColor:
                      hud.combo >= 10
                        ? "rgba(255,45,149,0.7)"
                        : "rgba(255,209,102,0.55)",
                  }}
                >
                  COMBO ×{hud.combo}
                  {hud.combo >= 10 ? " 🔥" : ""}
                </span>
              </div>
            )}

            {hud.phase === "playing" && (
            <div className="pointer-events-none absolute left-1/2 top-[max(0.5rem,env(safe-area-inset-top))] z-30 w-[min(220px,56vw)] -translate-x-1/2">
              <div className="flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-1 ring-1 ring-white/15 backdrop-blur">
                <span className={`text-[9px] font-extrabold ${hud.ultReady ? "text-gold animate-pulse" : "text-white/70"}`}>
                  ULT
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${hud.ultReady ? "bg-gold" : "bg-gradient-to-r from-fuchsia-500 to-amber-300"}`}
                    style={{ width: `${Math.round((hud.ultMeter || 0) * 100)}%` }}
                  />
                </div>
                {hud.hazardCount > 0 && (
                  <span className="text-[8px] font-bold text-orange-300">⚠{hud.hazardCount}</span>
                )}
                {hud.runMode === "boss_rush" && (
                  <span className="text-[8px] font-extrabold text-rose-300">
                    R{ (hud.bossRushIndex ?? 0) + 1 }/{hud.bossRushTotal ?? 3}
                  </span>
                )}
              </div>
            </div>
          )}
          {hud.phase === "playing" && (hud.perfectDodgeFlash ?? 0) > 0 && (
            <div
              className="pointer-events-none absolute inset-0 z-24"
              style={{
                boxShadow: "inset 0 0 80px rgba(255,209,102,0.55)",
                opacity: Math.min(1, (hud.perfectDodgeFlash || 0) * 3),
              }}
            />
          )}
          {hud.phase === "playing" && hud.hp / Math.max(1, hud.maxHp) < 0.28 && (
            <div className="low-hp-vignette" aria-hidden />
          )}
            {hud.message && (
              <div className="mt-2 text-center">
                <span
                  key={hud.message}
                  className="message-pop inline-block rounded-full bg-surface/90 px-4 py-1.5 font-display text-xs font-bold tracking-wider text-fg shadow-lg ring-1 ring-accent/40 backdrop-blur"
                >
                  {hud.message}
                </span>
              </div>
            )}
          </div>
        )}

      {/* M0 combat HUD: PRIMARY DASH · ULT | secondary KIT · WPN */}
      {inRun &&
        (hud.phase === "playing" ||
          hud.phase === "clear" ||
          hud.phase === "treasure") && (
        <div
          className="pointer-events-none absolute bottom-[max(5.25rem,env(safe-area-inset-bottom))] right-2 z-20 flex flex-col items-end gap-2"
          data-testid="combat-cluster" aria-label="Combat controls DASH ULT KIT WPN"
        >
          {/* Secondary row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="btn-kit"
              className={`combat-btn pointer-events-auto flex h-12 w-12 flex-col items-center justify-center rounded-full font-display text-[10px] font-extrabold ring-2 backdrop-blur-md ${
                hud.medkitReady && (hud.medkits ?? 0) > 0 && hud.hp < hud.maxHp
                  ? "combat-btn-ready bg-success/35 text-success ring-success/70"
                  : "bg-surface/70 text-muted ring-border"
              }`}
              onClick={(e) => {
                e.stopPropagation();
                unlockAudio();
                engine.tryUseMedkit();
                syncHud();
              }}
              aria-label="KIT medkit"
            >
              <span className="text-sm leading-none">+</span>
              <span>KIT</span>
            </button>
            <button
              type="button"
              data-testid="btn-wpn"
              className={`combat-btn pointer-events-auto flex h-12 w-12 flex-col items-center justify-center rounded-full font-display text-[10px] font-extrabold ring-2 backdrop-blur-md ${
                (hud.unlockedWeapons?.length ?? 1) > 1
                  ? "combat-btn-ready combat-wpn-pulse bg-primary/35 text-primary ring-primary/60"
                  : "bg-surface/70 text-muted ring-border"
              }`}
              onClick={(e) => {
                e.stopPropagation();
                unlockAudio();
                engine.tryCycleWeapon(1);
                syncHud();
              }}
              aria-label="WPN weapon"
            >
              <span className="text-sm leading-none">⚔</span>
              <span>WPN</span>
            </button>
          </div>
          {/* Primary row — DASH + ULT larger */}
          <div className="flex items-end gap-2.5">
            <button
              type="button"
              data-testid="btn-ult"
              className={`combat-btn pointer-events-auto flex h-[4.25rem] w-[4.25rem] flex-col items-center justify-center rounded-full font-display text-[11px] font-extrabold ring-2 backdrop-blur-md ${
                hud.ultReady
                  ? "combat-btn-ready combat-ult-ready bg-gold/90 text-bg ring-gold shadow-[0_0_22px_rgba(255,209,102,0.55)]"
                  : "bg-surface/85 text-muted ring-white/25"
              }`}
              onClick={() => {
                unlockAudio();
                engine.tryUlt();
                syncHud();
                void hapticImpact("heavy");
              }}
              aria-label="ULT ultimate"
            >
              <span className="text-xl leading-none">✹</span>
              <span>ULT</span>
              <span className="mt-0.5 h-1 w-11 overflow-hidden rounded-full bg-black/40">
                <span
                  className="block h-full bg-gold"
                  style={{ width: `${Math.round((hud.ultMeter || 0) * 100)}%` }}
                />
              </span>
            </button>
            <button
              type="button"
              data-testid="btn-dash"
              className={`combat-btn pointer-events-auto flex h-[4.75rem] w-[4.75rem] flex-col items-center justify-center rounded-full font-display text-xs font-extrabold ring-2 backdrop-blur-md ${
                hud.stage === 1 && (hud.perfectsThisRun || 0) === 0
                  ? "combat-btn-ready animate-pulse bg-cyan-400 text-slate-900 ring-white shadow-[0_0_28px_rgba(34,211,238,0.7)]"
                  : hud.dashReady
                  ? "combat-btn-ready bg-accent/30 text-accent ring-accent/70 shadow-[0_0_24px_rgba(45,226,230,0.45)]"
                  : "bg-surface/70 text-muted ring-border"
              }`}
              onClick={(e) => {
                e.stopPropagation();
                unlockAudio();
                engine.tryDash();
                // S1 teach: quick second tap window for Perfect
                if (hud.stage === 1 && (hud.perfectsThisRun || 0) === 0) {
                  window.setTimeout(() => {
                    try { engine.tryDash(); syncHud(); } catch { /* */ }
                  }, 80);
                }
                syncHud();
              }}
              aria-label="DASH dodge spawn echo"
            >
              <span className="text-2xl leading-none">»</span>
              <span>{hud.stage === 1 && (hud.perfectsThisRun || 0) === 0 ? "ECHO" : "DASH"}</span>
            </button>
          </div>
        </div>
      )}

      {stick.show && (
        <div
          className="pointer-events-none absolute z-10 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/40 bg-surface/30 backdrop-blur-sm"
          style={{ left: stick.bx, top: stick.by }}
        >
          <div
            className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/85 shadow-[0_0_20px_rgba(45,226,230,0.5)]"
            style={{ transform: `translate(calc(-50% + ${stick.x}px), calc(-50% + ${stick.y}px))` }}
          />
        </div>
      )}

      {/* HOME HUB — premium title + biome strip */}

      {/* P0 Privacy — bottom sheet, does NOT black out the title poster */}
      {booted && !privacyOk && (
        <div className="pointer-events-none absolute inset-0 z-[80] flex items-end justify-center">
          <div className="pointer-events-auto w-full max-w-md rounded-t-3xl bg-surface/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.45)] ring-1 ring-border backdrop-blur-md">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="title-section">PRIVACY</div>
                <h2 className="title-modal mt-0.5">One tap to play</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  On-device save · optional analytics. No account.{" "}
                  <button type="button" className="text-accent underline" onClick={() => setScreen("legal")}>
                    Privacy & terms
                  </button>
                </p>
              </div>
              <button
                type="button"
                className="min-h-12 shrink-0 rounded-xl bg-accent px-5 py-3 font-display text-sm font-bold text-bg active:scale-[0.98]"
                onClick={() => {
                  try {
                    localStorage.setItem("revoxel-privacy-v1", "1");
                    if (!hasGenderPicked()) setShowGenderPick(true);
                  } catch {
                    /* */
                  }
                  setPrivacyOk(true);
                  void setAnalyticsConsent(true);
                  kpiOnSessionStart();
                  void pushKpiSnapshotToFirebase("consent");
                  unlockAudio();
                  sfx.click();
                }}
              >
                GOT IT
              </button>
            </div>
          </div>
        </div>
      )}

      
      {/* Female F2: first-run gender pick */}
      {showGenderPick && privacyOk && (
        <div className="absolute inset-0 z-[80] flex flex-col items-center justify-center bg-bg/95 px-6 backdrop-blur-md">
          <div className="title-screen mb-2 text-center">CHOOSE YOUR PILOT</div>
          <p className="mb-6 max-w-sm text-center text-sm text-muted">Same power · cosmetics only · change anytime in Shop</p>
          <div className="flex w-full max-w-md gap-3">
            <button
              type="button"
              className="flex min-h-[9rem] flex-1 flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-b from-sky-500/30 to-surface py-4 ring-2 ring-cyan-400/50 active:scale-[0.98]"
              onClick={() => {
                unlockAudio(); sfx.click();
                markCycleDone("gender_equal"); const next = applyGenderPick(engine.meta, "male");
                engine.setMeta(next); saveMeta(next); setShowGenderPick(false); setShopGender("male"); saveShopGenderPref("male"); setToast("Pilot · Male"); syncHud(); markCycleDone("gender_equal");
              }}
            >
              <span className="text-3xl">♂</span>
              <span className="font-display text-lg font-black text-cyan-200">MALE</span>
            </button>
            <button
              type="button"
              className="flex min-h-[9rem] flex-1 flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-b from-pink-500/35 to-surface py-4 ring-2 ring-pink-400/55 active:scale-[0.98]"
              onClick={() => {
                unlockAudio(); sfx.click();
                const next = applyGenderPick(engine.meta, "female");
                engine.setMeta(next); saveMeta(next); setShowGenderPick(false); setShopGender(loadShopGenderPref(engine.meta)); saveShopGenderPref("female"); setToast("Pilot · Female"); syncHud();
                try {
                  if (!localStorage.getItem("mnemora_soft_rose_ftue")) {
                    localStorage.setItem("mnemora_soft_rose_ftue", "1");
                    commitUiCustom({ ...uiCustom, theme: "soft_rose", accent: UI_THEMES.soft_rose.accent });
                  }
                } catch { /* */ }
              }}
            >
              <span className="text-3xl">♀</span>
              <span className="font-display text-lg font-black text-pink-200">FEMALE</span>
            </button>
          </div>
        </div>
      )}

      
      
      
      
      
      {/* PHASES A→E PANEL */}
      {showPhases && (
        <div className="absolute inset-0 z-[92] flex items-end justify-center bg-black/80 p-3 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface p-4 ring-2 ring-emerald-400/40">
            <div className="text-[10px] font-black tracking-[0.2em] text-emerald-300">REVENUE PATH · A→E</div>
            <div className="mt-1 text-lg font-black text-fg">Real tasks · not feature thrash</div>
            <div className="text-[11px] text-muted">Freeze {isFeatureFrozen() ? "ON" : "OFF"} · $500k needs ~60k DAU × $0.28</div>

            {(() => {
              const prog = phaseProgress();
              const gates = evaluateGates();
              const kpi = loadKpiSnapshot();
              const gap = revenueGapToTarget(kpi.monthlyRevEst || 0);
              const mon = loadMonRemote();
              return (
                <>
                  <div className="mt-3 grid grid-cols-5 gap-1">
                    {(["A","B","C","D","E"] as const).map((ph) => (
                      <div key={ph} className="rounded-lg bg-black/40 p-1.5 text-center ring-1 ring-white/10">
                        <div className="text-[10px] font-black text-emerald-200">{ph}</div>
                        <div className="text-[12px] font-black text-fg">{prog[ph].pct}%</div>
                        <div className="text-[8px] text-muted">{prog[ph].done}/{prog[ph].total}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 space-y-1">
                    {gates.map((g) => (
                      <div key={g.phase} className={`rounded-lg px-2 py-1 text-[10px] font-bold ${g.go ? "bg-emerald-950/50 text-emerald-200" : "bg-rose-950/40 text-rose-200"}`}>
                        {g.phase} {g.go ? "GO" : "NO-GO"} · {g.reason}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl bg-black/35 p-2 ring-1 ring-white/10">
                    <div className="text-[9px] font-black text-amber-300">LIVE KPI (paste from GA4)</div>
                    <div className="mt-1 text-[10px] text-muted">{gap.line}</div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {[
                        ["d1", "D1 %", 40],
                        ["d7", "D7 %", 15],
                        ["arpdau", "ARPDAU $", 0.12],
                        ["dau", "DAU", 0],
                        ["cpi", "CPI $", 0.2],
                      ].map(([k, lab, def]) => (
                        <button
                          key={k as string}
                          type="button"
                          className="min-h-9 rounded-lg bg-white/10 px-2 text-[9px] font-bold text-white"
                          onClick={() => {
                            const raw = window.prompt(`Enter ${lab}`, String(def));
                            if (raw == null) return;
                            const n = Number(raw);
                            if (Number.isNaN(n)) return;
                            const patch: Record<string, number> = {};
                            if (k === "d1" || k === "d7") patch[k as string] = n > 1 ? n / 100 : n;
                            else patch[k as string] = n;
                            saveKpiSnapshot(patch);
                            trackPhase("kpi_edit", patch);
                            setToast("KPI saved");
                          }}
                        >
                          {lab}
                        </button>
                      ))}
                    </div>
                    <div className="mt-1 text-[9px] text-fg">
                      D1 {kpi.d1 != null ? `${Math.round(kpi.d1 * 100)}%` : "—"} · D7 {kpi.d7 != null ? `${Math.round(kpi.d7 * 100)}%` : "—"} · ARPDAU {kpi.arpdau ?? "—"} · DAU {kpi.dau ?? "—"} · est/mo ${kpi.monthlyRevEst ?? 0}
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-[9px] font-black text-cyan-300">SOFT GEO · {SOFT_GEO_ORDER.join(" → ")}</div>
                    <div className="text-[9px] font-black text-cyan-300/80">SCALE · {SCALE_GEO_ORDER.join(" → ")}</div>
                  </div>
                  <div className="mt-2 rounded-xl bg-black/30 p-2">
                    <div className="text-[9px] font-black text-white/70">MON REMOTE</div>
                    <div className="text-[10px] text-muted">min runs {mon.starterMinRuns} · stage {mon.starterMinStage} · power IAP {String(mon.powerIapAllowed)} · rewarded-only {String(mon.rewardedOnly)}</div>
                  </div>
                  <div className="mt-2">
                    <div className="text-[9px] font-black text-violet-300">OPS WEEK</div>
                    <ul className="mt-1 space-y-0.5">
                      {opsWeekPlan().map((o) => (
                        <li key={o.day} className="text-[10px] text-fg/90"><span className="font-black text-violet-200">{o.day}</span> · {o.task} <span className="text-muted">({o.owner})</span></li>
                      ))}
                    </ul>
                  </div>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-[9px] font-black text-muted">ALL TASKS</summary>
                    <ul className="mt-1 max-h-48 space-y-0.5 overflow-y-auto">
                      {phaseTaskBoard().map((t) => (
                        <li key={t.id} className={`text-[10px] ${t.done ? "text-emerald-300" : "text-rose-200"}`}>
                          {t.done ? "✓" : "○"} {t.id} {t.title} <span className="text-muted">[{t.kind}] {t.note}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </>
              );
            })()}

            <button type="button" className="mt-3 min-h-11 w-full rounded-xl bg-emerald-500 text-sm font-black text-slate-900" onClick={() => setShowPhases(false)}>CLOSE</button>
          </div>
        </div>
      )}

      {/* ECHO CINEMA MODAL */}
      {showCinema && (
        <div className="absolute inset-0 z-[90] flex items-end justify-center bg-black/80 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-surface p-4 ring-2 ring-cyan-400/50">
            <div className="text-[10px] font-black tracking-[0.2em] text-cyan-300">ECHO CINEMA</div>
            <div className="mt-1 text-lg font-black text-fg">Your run as a constellation</div>
            <div className="text-[11px] text-muted">Shareable · not a gear flex · ghost memory</div>
            {cinemaUrl ? (
              <img src={cinemaUrl} alt="Echo Cinema" className="mt-3 w-full rounded-2xl ring-1 ring-white/10" />
            ) : (
              <div className="mt-3 rounded-2xl bg-black/40 p-6 text-center text-sm text-muted">Play a run · die or clear · cinema fills with dashes & kills</div>
            )}
            <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-cyan-400 text-sm font-black text-slate-900" onClick={async () => {
              unlockAudio(); sfx.click();
              try {
                const reel = cinemaFinalize((engine as any).cinemaReel || { stage: engine.meta.bestStage || 1, kills: engine.meta.totalKills || 0, dashes: engine.meta.echoDashCount || 0, perfects: 0, beats: [], grade: "B", tagline: DEMAND.fantasy }, engine.meta.bestStage || 1, engine.meta.totalKills || 0);
                const text = cinemaShareText(reel);
                if (cinemaUrl && navigator.share) {
                  const res = await fetch(cinemaUrl);
                  const blob = await res.blob();
                  const file = new File([blob], "echo-cinema.png", { type: "image/png" });
                  await navigator.share({ title: "MNEMORA Echo Cinema", text, files: [file] }).catch(async () => {
                    await navigator.clipboard.writeText(text);
                    setToast("Cinema caption copied");
                  });
                } else {
                  await navigator.clipboard.writeText(text);
                  setToast("Cinema caption copied");
                }
                trackDemand("cinema_share");
              } catch { setToast("Share ready"); }
            }}>SHARE CINEMA</button>
            <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowCinema(false)}>CLOSE</button>
          </div>
        </div>
      )}

      {/* GHOST DUEL MODAL */}
      {showDuel && (
        <div className="absolute inset-0 z-[90] flex items-end justify-center bg-black/80 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-fuchsia-400/45">
            {(() => {
              const d = ghostDuelCard();
              const r = weeklyGhostRival();
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em] text-fuchsia-300">{d.title}</div>
                  <div className="mt-1 text-lg font-black text-fg">{d.rival}</div>
                  <div className="text-[11px] text-muted">{d.blurb}</div>
                  <div className="mt-2 text-[10px] text-white/70">Pattern · {r.dashPattern.length} dashes · agg {r.aggressiveness}</div>
                  {duelResult && (
                    <div className={`mt-3 rounded-xl px-3 py-2 ring-1 ${duelResult.won ? "bg-emerald-950/50 ring-emerald-400/40" : "bg-rose-950/50 ring-rose-400/40"}`}>
                      <div className="text-[12px] font-black text-fg">{duelResult.won ? "YOU WIN" : "RIVAL WINS"} · {duelResult.youScore} vs {duelResult.foeScore}</div>
                      <div className="text-[11px] text-muted">{duelResult.line}</div>
                    </div>
                  )}
                  <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-fuchsia-400 text-sm font-black text-slate-900" onClick={() => {
                    unlockAudio(); sfx.click();
                    const res = resolveGhostDuel(engine.meta);
                    setDuelResult(res);
                    trackDemand("duel_resolve", { won: res.won });
                  }}>{d.cta}</button>
                  <button type="button" className="mt-2 min-h-11 w-full rounded-xl bg-primary text-sm font-black text-white" onClick={() => { setShowDuel(false); startPlay("standard"); }}>TRAIN ECHOES · PLAY</button>
                  <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowDuel(false)}>CLOSE</button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ECHO SIGNATURE MODAL */}
      {showSignature && (
        <div className="absolute inset-0 z-[90] flex items-end justify-center bg-black/80 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-surface p-4 ring-2 ring-violet-400/45">
            <div className="text-[10px] font-black tracking-[0.2em] text-violet-300">ECHO SIGNATURE</div>
            <div className="mt-1 text-lg font-black text-fg">Rhythm is your skin</div>
            <div className="text-[11px] text-muted">Earned from dashes · never bought power</div>
            {sigUrl && <img src={sigUrl} alt="Echo Signature" className="mt-3 w-full rounded-2xl ring-1 ring-white/10" />}
            <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-violet-400 text-sm font-black text-slate-900" onClick={async () => {
              unlockAudio(); sfx.click();
              const sig = buildEchoSignature(engine.meta);
              const text = signatureShareText(sig);
              try {
                if (sigUrl && navigator.share) {
                  const res = await fetch(sigUrl);
                  const blob = await res.blob();
                  await navigator.share({ title: "My Echo Signature", text, files: [new File([blob], "echo-sig.png", { type: "image/png" })] }).catch(async () => {
                    await navigator.clipboard.writeText(text);
                    setToast("Signature caption copied");
                  });
                } else {
                  await navigator.clipboard.writeText(text);
                  setToast("Signature caption copied");
                }
                trackDemand("signature_share");
              } catch { setToast("Signature ready"); }
            }}>SHARE SIGNATURE</button>
            <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowSignature(false)}>CLOSE</button>
          </div>
        </div>
      )}

      {/* P0 ECHO 10s CREATIVE */}
      {showEchoCreative && screen === "home" && (
        <div className="absolute inset-0 z-[86] flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div className="max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-surface p-4 ring-2 ring-cyan-400/50">
            {(() => {
              const c = echo10sCreative();
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em] text-cyan-300">{c.title}</div>
                  <div className="mt-1 text-lg font-black text-fg">UA creative · {c.duration}</div>
                  <ol className="mt-3 space-y-2">
                    {c.beats.map((b) => (
                      <li key={b.t} className="rounded-xl bg-black/30 px-2.5 py-1.5 ring-1 ring-white/10">
                        <div className="text-[9px] font-black text-cyan-200">{b.t}</div>
                        <div className="text-[11px] font-bold text-fg">{b.line}</div>
                        <div className="text-[9px] text-muted">{b.visual}</div>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-2 text-[11px] font-bold text-emerald-200">{c.endCard}</div>
                  <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-cyan-400 text-sm font-black text-slate-900" onClick={async () => {
                    unlockAudio(); sfx.click();
                    const text = echoCreativeShareText();
                    try { await navigator.clipboard.writeText(text); setToast("Creative brief copied"); } catch { setToast(text.slice(0, 80)); }
                    trackGap("echo_10s_copy");
                  }}>COPY BRIEF</button>
                  <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowEchoCreative(false)}>CLOSE</button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* P1 WEEKLY LIVEOPS */}
      {showLiveops && screen === "home" && (
        <div className="absolute inset-0 z-[86] flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-white/20">
            {(() => {
              const w = weeklyLiveops();
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em]" style={{ color: w.accent }}>{w.weekId}</div>
                  <div className="mt-1 text-xl font-black text-fg">{w.title}</div>
                  <div className="text-[12px] text-muted">{w.theme}</div>
                  <div className="mt-3 rounded-xl bg-black/30 px-3 py-2 ring-1 ring-white/10">
                    <div className="text-[10px] font-black text-white/70">REWARD</div>
                    <div className="text-[14px] font-black text-fg">{w.reward}</div>
                    <div className="text-[10px] font-bold text-emerald-300">{w.fair}</div>
                  </div>
                  <div className="mt-2 text-[11px] text-muted">{w.daysLeft} days left · ops-light weekly cadence vs A2 events</div>
                  <button type="button" className="mt-3 min-h-12 w-full rounded-2xl text-sm font-black text-slate-900" style={{ background: w.accent }} onClick={() => { unlockAudio(); sfx.click(); setShowLiveops(false); setShopTab("skins"); setScreen("shop"); trackGap("liveops_shop"); }}>CLAIM LOOK PATH</button>
                  <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowLiveops(false)}>CLOSE</button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* P2 ASYNC RACE BOARD */}
      {showRaceBoard && screen === "home" && (
        <div className="absolute inset-0 z-[86] flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-amber-400/40">
            {(() => {
              const social = asyncSocialCard();
              const board = loadRaceBoard();
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em] text-amber-300">{social.title}</div>
                  <div className="mt-1 text-[12px] text-muted">{social.blurb}</div>
                  <ul className="mt-3 space-y-1">
                    {board.map((r, i) => (
                      <li key={i} className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] ${r.me ? "bg-amber-500/20 ring-1 ring-amber-400/40" : "bg-black/30"}`}>
                        <span className="font-black text-fg">{i + 1}. {r.name}</span>
                        <span className="font-bold text-muted">S{r.stage} · {r.kills}k</span>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-amber-400 text-sm font-black text-slate-900" onClick={() => {
                    unlockAudio(); sfx.click();
                    const stage = engine.meta.bestStage || 1;
                    const kills = engine.meta.totalKills || 0;
                    submitRaceScore({ name: "YOU", stage, kills });
                    const cap = raceShareCaption(stage, kills);
                    navigator.clipboard?.writeText(cap).catch(() => {});
                    setToast("Score on board · caption copied");
                    trackGap("race_share");
                  }}>SUBMIT MY BEST + SHARE</button>
                  <button type="button" className="mt-2 min-h-11 w-full rounded-xl bg-primary text-sm font-black text-white" onClick={() => { setShowRaceBoard(false); startPlay("daily"); }}>PLAY DAILY SEED</button>
                  <button type="button" className="mt-2 min-h-10 w-full text-xs font-bold text-muted" onClick={() => setShowRaceBoard(false)}>CLOSE</button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* POST RUN FAIR OFFER */}
      {showPostRunOffer && inRun && (hud.phase === "summary" || hud.phase === "gameover") && (() => {
        const offer = topOfferForMeta(engine.meta);
        if (!offer) return null;
        return (
          <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/65 p-4 sm:items-center">
            <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-emerald-400/40">
              <div className="text-[10px] font-black tracking-[0.2em] text-emerald-300">FAIR OFFER · LOOKS ≠ POWER</div>
              <div className="mt-1 text-lg font-black text-fg">{offer.title} · ${offer.priceUsd}</div>
              <div className="mt-1 text-[12px] text-muted">{offer.blurb}</div>
              <ul className="mt-2 space-y-1 text-[11px] text-fg/90">
                {offer.contents.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
              <div className="mt-2 text-[10px] font-bold text-emerald-200/90">{offer.fairTag} · never buys damage</div>
              <button
                type="button"
                className="mt-3 min-h-12 w-full rounded-2xl bg-emerald-400 text-sm font-black text-slate-900"
                onClick={() => {
                  unlockAudio(); sfx.click();
                  trackRevenue("post_run_offer_open", { id: offer.id });
                  setShowPostRunOffer(false);
                  setShopTab("iap");
                  setScreen("shop");
                  try { (engine as { phase?: string }).phase = "title"; } catch { /* */ }
                  syncHud();
                }}
              >
                VIEW IN SHOP
              </button>
              <button
                type="button"
                className="mt-2 min-h-11 w-full rounded-xl bg-primary text-sm font-black text-white"
                onClick={() => {
                  unlockAudio(); sfx.click();
                  setShowPostRunOffer(false);
                  trackRevenue("post_run_play_again");
                  startPlay("standard");
                }}
              >
                PLAY AGAIN
              </button>
              <button
                type="button"
                className="mt-2 min-h-10 w-full text-xs font-bold text-muted"
                onClick={() => { setShowPostRunOffer(false); trackRevenue("post_run_offer_dismiss"); }}
              >
                NOT NOW
              </button>
            </div>
          </div>
        );
      })()}

      {/* P2 RACE REMIND MODAL */}
      {showRaceRemind && screen === "home" && showDailyRaceHome(engine.meta) && (
        <div className="absolute inset-0 z-[84] flex items-end justify-center bg-black/70 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-amber-950 to-surface p-4 ring-2 ring-amber-400/50">
            {(() => {
              const r = raceRemindCopy();
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em] text-amber-300">{r.title}</div>
                  <div className="mt-2 text-base font-black text-fg">{r.body}</div>
                  <button
                    type="button"
                    className="mt-4 min-h-12 w-full rounded-2xl bg-amber-400 text-sm font-black text-slate-900"
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      markRaceRemindSeen();
                      setShowRaceRemind(false);
                      trackLeak("race_remind_enter");
                      startPlay("daily");
                    }}
                  >
                    {r.cta}
                  </button>
                  <button
                    type="button"
                    className="mt-2 min-h-10 w-full rounded-xl bg-white/10 text-xs font-bold text-white/80"
                    onClick={() => { markRaceRemindSeen(); setShowRaceRemind(false); }}
                  >
                    LATER
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* FUTURE: ECHO ONBOARD MODAL */}
      {showEchoOnboard && screen === "home" && (
        <div className="absolute inset-0 z-[85] flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-cyan-400/50">
            {(() => {
              const steps = echoOnboardSteps();
              const s = steps[Math.min(echoOnboardStep, steps.length - 1)]!;
              return (
                <>
                  <div className="text-[10px] font-black tracking-[0.2em] text-cyan-300">
                    {s.title} · {s.n}/{steps.length}
                  </div>
                  <div className="mt-2 text-base font-black text-fg">{s.body}</div>
                  <div className="mt-1 text-[11px] text-muted">USP · dash leaves a ghost that keeps shooting</div>
                  <button
                    type="button"
                    className="mt-4 min-h-12 w-full rounded-2xl bg-cyan-400 text-sm font-black text-slate-900"
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      if (echoOnboardStep >= steps.length - 1) {
                        markEchoOnboardDone();
                        setShowEchoOnboard(false);
                        startPlay("standard");
                      } else setEchoOnboardStep((n) => n + 1);
                    }}
                  >
                    {s.cta}
                  </button>
                  <button
                    type="button"
                    className="mt-2 min-h-10 w-full rounded-xl bg-white/10 text-xs font-bold text-white/80"
                    onClick={() => { markEchoOnboardDone(); setShowEchoOnboard(false); }}
                  >
                    SKIP FOR NOW
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

              
              
      {(screen === "home" || hud.phase === "title") &&
        screen !== "hangar" &&
        screen !== "shop" &&
        screen !== "bp" &&
        screen !== "legal" &&
        hud.phase === "title" && (
          <div className="absolute inset-0 z-20 flex flex-col overflow-hidden home-v2">
            {/* Atmosphere — meadow stage, less noise */}
            <div className="absolute inset-0 bg-[linear-gradient(165deg,#6eb6e8_0%,#8ecf72_38%,#3f7a38_78%,#0c1210_100%)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.14),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,#0c1210_0%,transparent_55%)]" />
            {titleArt.house ? (
              <img src={titleArt.house} alt="" className="pointer-events-none absolute bottom-[22%] left-[-12%] h-28 w-auto opacity-70 select-none sm:h-32" draggable={false} />
            ) : null}
            {titleArt.tree ? (
              <img src={titleArt.tree} alt="" className="pointer-events-none absolute bottom-[26%] right-[-8%] h-32 w-auto opacity-70 select-none sm:h-36" draggable={false} />
            ) : null}

            {/* TOP BAR */}
            <header className="relative z-[2] flex items-center justify-between gap-2 px-4 pt-[max(0.6rem,env(safe-area-inset-top))]">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 rounded-full bg-bg/75 px-3 py-1.5 text-sm font-bold text-gold ring-1 ring-border backdrop-blur-md">
                  <span className="opacity-80">₿</span> {hud.bankCoins}
                </div>
                <div className="flex items-center gap-1 rounded-full bg-bg/75 px-3 py-1.5 text-sm font-bold text-accent ring-1 ring-border backdrop-blur-md">
                  <span className="opacity-80">◆</span> {engine.meta.gems ?? 0}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {canClaimDaily(engine.meta) && (
                  <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold text-bg shadow-[0_0_16px_rgba(255,209,102,0.45)]">
                    DAILY
                  </span>
                )}
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-bg/60 text-muted ring-1 ring-border backdrop-blur-md active:scale-95"
                  aria-label="Build info"
                  onClick={() => {
                    unlockAudio();
                    setShowMonChecklist(true);
                    sfx.click();
                  }}
                >
                  <Settings2 className="h-4 w-4" strokeWidth={2.25} />
                </button>
              </div>
            </header>

            {/* SCROLLABLE MID */}
            <div className="relative z-[1] flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-4 pb-2">
              {/* Brand */}
              <div className="mt-1 text-center">
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={BRAND.assets.markSvg}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 drop-shadow-[0_0_18px_rgba(61,217,212,0.45)]"
                    draggable={false}
                  />
                  <h1 className="title-hero title-hero-lg leading-none tracking-tight">{GAME_IDENTITY.titleShort}</h1>
                </div>
                <div className="mt-1 text-center text-[12px] font-black tracking-[0.22em] text-cyan-200">
                  {SURFACE_PASS.fantasy}
                </div>
                <div className="mx-auto mt-1 max-w-[20rem] text-center text-[10px] leading-snug text-muted">
                  {SURFACE_PASS.tagline}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
                  <span className="title-badge">NEON</span>
                  <span className="rounded-full bg-bg/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fg/80 ring-1 ring-border">
                    Auto-shoot · Draft · Boss
                  </span>
                </div>
              </div>

              {/* HERO STAGE — Sprint A poster */}
              <div className="relative mx-auto mt-3 w-full max-w-[340px]">
                <div className="pointer-events-none absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br from-cyan-400/40 via-fuchsia-500/25 to-amber-400/30 blur-[2px]" />
                <div className="relative overflow-hidden rounded-[1.6rem] bg-surface/40 shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-2 ring-cyan-300/45">
                  <div className="absolute inset-0 bg-[linear-gradient(165deg,#0c4a6e_0%,#14532d_42%,#1e1b4b_100%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(92,242,255,0.22),transparent_55%)]" />
                  <div className="absolute left-3 top-3 z-[3] rounded-full bg-black/50 px-2.5 py-1 text-[9px] font-black tracking-[0.18em] text-cyan-200 ring-1 ring-cyan-300/40">
                    {ECHO_USP.homeLine}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg/95 via-bg/40 to-transparent" />
                  <div className="relative flex min-h-[236px] items-end justify-center pt-8 sm:min-h-[268px]">
                    <div className="absolute bottom-9 h-14 w-48 rounded-[100%] bg-cyan-400/20 blur-xl" />
                    <div className="absolute bottom-8 h-12 w-40 rounded-[100%] bg-black/50 blur-md" />
                    {titleArt.hero ? (
                      <img
                        src={titleArt.hero}
                        alt="Male and female pilots" data-duo-parity="1"
                        className="relative z-[1] h-[min(248px,56vw)] w-auto max-w-[96%] select-none object-contain drop-shadow-[0_12px_32px_rgba(34,211,238,0.35)]"
                        style={{ imageRendering: "auto" }}
                        draggable={false}
                      />
                    ) : null}

                    {/* Boss teaser card */}
                    <div className="absolute right-2.5 top-2.5 z-[2] flex items-center gap-2 rounded-2xl bg-bg/85 px-2.5 py-1.5 ring-1 ring-primary/40 backdrop-blur-md">
                      {titleBoss ? (
                        <img src={titleBoss} alt="" className="h-9 w-9" style={{ imageRendering: "pixelated" }} />
                      ) : (
                        <Target className="h-5 w-5 text-primary" />
                      )}
                      <div className="text-left leading-tight">
                        <div className="text-[9px] font-bold tracking-wider text-primary">NEXT BOSS</div>
                        <div className="text-xs font-extrabold text-fg">Stage {nextBossStage}</div>
                        <div className="text-[10px] text-muted">{stagesToBoss} rooms away</div>
                      </div>
                    </div>

                    {/* Gender + best */}
                    <div className="absolute bottom-3 left-0 right-0 z-[2] flex justify-center gap-1.5 px-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-bg/80 px-2.5 py-1 text-[10px] font-bold text-cyan-200 ring-1 ring-cyan-400/35">
                        ♂ Male
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-bg/80 px-2.5 py-1 text-[10px] font-bold text-pink-200 ring-1 ring-pink-400/35">
                        ♀ Female
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-bg/80 px-2.5 py-1 text-[10px] font-bold text-gold ring-1 ring-gold/35">
                        Best {hud.bestStage}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ONE status strip — dailies mini + free play + season */}
              <div className="mx-auto mt-3 w-full max-w-sm">
                {(() => {
                  const dailies = getDailyChallenges();
                  const prog = loadChallengeProgress();
                  const season = getSeasonInfo();
                  const crisis = getCrisisRules();
                  const doneN = dailies.filter((ch) => (prog.values[ch.id] ?? 0) >= ch.target).length;
                  return (
                    <div className="rounded-2xl bg-bg/70 p-3 ring-1 ring-border backdrop-blur-md">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-gold">
                          <Flame className="h-3.5 w-3.5" />
                          DAILY {doneN}/{dailies.length}
                        </div>
                        <div className="text-[10px] font-bold text-muted">
                          {season.theme} · W{season.week}
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {dailyStripModel(engine.meta.bankCoins || 0).rows.map((ch) => {
                          const pct = ch.pct;
                          return (
                            <button
                              type="button"
                              key={ch.id}
                              className={`rounded-xl px-1.5 py-1.5 ring-1 active:scale-95 ${
                                ch.claimable
                                  ? "bg-emerald-500/20 ring-emerald-400/50"
                                  : ch.claimed
                                    ? "bg-gold/10 ring-gold/30"
                                    : "bg-surface/80 ring-border"
                              }`}
                              title={ch.claimable ? `Tap claim +${ch.rewardCoins}₿` : ch.desc}
                              onClick={() => {
                                if (!ch.claimable) {
                                  setToast(ch.desc);
                                  return;
                                }
                                unlockAudio();
                                const r = claimOneDaily(ch.id, engine.meta.bankCoins || 0);
                                if (r.ok) {
                                  engine.meta = { ...engine.meta, bankCoins: r.bankCoins };
                                  saveMeta(engine.meta);
                                  sfx.coin();
                                  setToast(`Daily · +${r.reward}₿`);
                                  syncHud();
                                }
                              }}
                            >
                              <div className="truncate text-center text-[10px] font-bold text-fg/90">
                                {ch.claimed ? "✓ " : ch.claimable ? "CLAIM " : ""}
                                {ch.title}
                              </div>
                              <div
                                className="mt-0.5 text-center text-xs font-black tabular-nums"
                                style={{
                                  color: ch.claimed
                                    ? "var(--color-gold, #ffd166)"
                                    : ch.done
                                      ? "#3dff9a"
                                      : "var(--color-accent, #5cf2ff)",
                                }}
                              >
                                {ch.value}/{ch.target}
                              </div>
                              <div className="mt-1 h-1 overflow-hidden rounded-full bg-black/40">
                                <div
                                  className="h-full rounded-full bg-accent"
                                  style={{ width: `${pct}%`, opacity: ch.done ? 1 : 0.75 }}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold">
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-200 ring-1 ring-emerald-400/30">
                          Free play · no energy
                        </span>
                        <span
                          className="rounded-full bg-black/30 px-2 py-0.5 ring-1 ring-white/10"
                          style={{ color: crisis.color }}
                        >
                          {crisis.label.replace("CRISIS · ", "").replace("WEEKLY · ", "W·")}
                        </span>
                        <span className="rounded-full bg-black/30 px-2 py-0.5 text-amber-100/90 ring-1 ring-white/10">
                          🔥{streakInfo.streak}
                        </span>
                      </div>
                      {/* Mini BP · P0 #13 · 30 tiers */}
                      <div className="mt-2">
                        <button
                          type="button"
                          className="mb-0.5 flex w-full items-center justify-between text-[9px] font-bold text-muted active:opacity-80"
                          onClick={() => {
                            unlockAudio();
                            setScreen("bp");
                          }}
                        >
                          <span className="text-gold">{BP_SEASON_NAME}</span>
                          <span>
                            {bpHomeStrip(engine.meta.bpXp || 0).label} · OPEN
                          </span>
                        </button>
                        <div className="flex gap-0.5">
                          {BP_TRACK.slice(0, 15).map((t) => {
                            const unlocked = (engine.meta.bpXp || 0) >= t.xpNeed;
                            const claimed = (engine.meta.bpClaimedFree || []).includes(t.tier);
                            return (
                              <div
                                key={t.tier}
                                className="h-1.5 flex-1 rounded-full"
                                style={{
                                  background: claimed
                                    ? "#ffd166"
                                    : unlocked
                                      ? "#5cf2ff"
                                      : "rgba(255,255,255,0.12)",
                                }}
                              />
                            );
                          })}
                        </div>
                        <div className="mt-1.5 flex gap-1.5">
                          <button
                            type="button"
                            className="min-h-8 flex-1 animate-pulse rounded-lg bg-emerald-500/25 text-[9px] font-black text-emerald-100 ring-1 ring-emerald-400/40 active:scale-95"
                            onClick={() => {
                              unlockAudio();
                              markCycleDone("daily_pulse");
                              const r = claimAllDailies(engine.meta.bankCoins || 0);
                              if (r.ok) {
                                engine.meta = { ...engine.meta, bankCoins: r.bankCoins };
                                saveMeta(engine.meta);
                                sfx.coin();
                                setToast(`Dailies · +${r.total}₿ (${r.n})`);
                                syncHud();
                              } else setToast("No daily ready — play a run");
                            }}
                          >
                            CLAIM DAILIES
                          </button>
                          <button
                            type="button"
                            className="min-h-8 flex-1 rounded-lg bg-gold/20 text-[9px] font-black text-gold ring-1 ring-gold/40 active:scale-95"
                            onClick={() => {
                              unlockAudio();
                              setScreen("bp");
                            }}
                          >
                            BATTLE PASS
                          </button>
                        </div>
                        {(() => {
                          const chip = liveopsTodayChip();
                          return (
                            <div
                              className="mt-1.5 rounded-lg px-2 py-1 text-center text-[9px] font-bold ring-1 ring-white/10"
                              style={{ color: chip.color, background: "rgba(0,0,0,0.25)" }}
                            >
                              LIVEOPS · {chip.label}
                              <span className="block text-[8px] font-semibold opacity-80">{chip.sub}</span>
                            </div>
                          );
                        })()}

                                  {(() => {
                          const w = currentRunwayWeek();
                          return (
                            <div className="mt-1.5 rounded-lg bg-primary/15 px-2 py-1 text-center text-[9px] font-bold text-primary ring-1 ring-primary/30">
                              RUNWAY · {w.theme}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Growth #6 liveops density board — declutter */}
              {shouldShowLiveopsWeek(homeCards) && (
              <div className="mx-1 mt-2 rounded-2xl bg-black/30 p-2 ring-1 ring-border">
                <div className="flex items-center justify-between px-1">
                  <div className="text-[9px] font-black tracking-[0.18em] text-violet-200">LIVEOPS WEEK</div>
                  <div className="text-[8px] font-bold text-muted">{liveopsDensityLine()}</div>
                </div>
                <div className="mt-1.5 flex gap-1 overflow-x-auto pb-0.5">
                  {liveopsWeekBoard().map((e) => {
                    const today = liveopsToday().id === e.id;
                    return (
                      <div
                        key={e.id}
                        className={`min-w-[4.5rem] shrink-0 rounded-lg px-1.5 py-1 ring-1 ${
                          today ? "bg-white/10 ring-accent/50" : "bg-black/20 ring-white/5"
                        }`}
                      >
                        <div className="text-[8px] font-black" style={{ color: e.color }}>
                          {today ? "TODAY" : e.title.split(" ")[0]}
                        </div>
                        <div className="text-[9px] font-bold text-fg leading-tight">{e.title.replace(/^(Crisis|Fashion|Boss|Echo|Scar|Draft|Sunday)\s+/i, "")}</div>
                        <div className="text-[8px] text-muted">{e.reward}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {homeCards.includes("style") && (() => {
                const st = loadStyleProfile();
                if (!st) return null;
                return (
                  <div className="mx-1 mt-1.5 flex items-center justify-between rounded-xl bg-black/30 px-2 py-1.5 ring-1 ring-white/10">
                    <div>
                      <div className="text-[8px] font-black tracking-widest text-muted">STYLE · R4</div>
                      <div className="text-[11px] font-black uppercase" style={{ color: st.accent }}>{st.style}</div>
                    </div>
                    <div className="max-w-[60%] text-right text-[9px] text-muted">{st.blurb}</div>
                  </div>
                );
              })()}

              
              
              
              
              
              
              {/* legacy echo blurb reduced */}
              <div className="sr-only">{echoUspHomeBlurb(engine.meta)}</div>

              {/* QUANTUM HOME CONVERSION */}
              {(() => {
                const q = quantumHomeCopy(engine.meta);
                const b = quantumHomeBudget(engine.meta.totalRuns || 0);
                return (
                  <div className="mx-1 mt-1 overflow-hidden rounded-3xl bg-gradient-to-b from-cyan-950/90 via-slate-950/95 to-black p-3 ring-2 ring-cyan-400/40 shadow-[0_0_40px_rgba(34,211,238,0.15)]">
                    <div className="text-[9px] font-black tracking-[0.28em] text-cyan-300">{q.kicker} · {QUANTUM.codename}</div>
                    <div className="mt-1 font-display text-[22px] font-black leading-[1.1] tracking-tight text-white">
                      {q.headline}
                    </div>
                    <div className="mt-1 text-[12px] font-semibold leading-snug text-cyan-100/85">{q.sub}</div>
                    <button
                      type="button"
                      className="mt-3 min-h-14 w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-[15px] font-black tracking-wide text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.45)] active:scale-[0.98]"
                      onClick={() => {
                        unlockAudio();
                        sfx.click();
                        if (showEchoOnboard) {
                          setShowEchoOnboard(true);
                        } else {
                          startPlay("standard");
                        }
                      }}
                    >
                      {q.cta}
                    </button>
                    <div className="mt-1.5 text-center text-[10px] font-bold text-white/50">{q.secondary}</div>
                    {!b.hideFutureDetail && (
                      <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[8px] font-black text-white/60">
                        <div className="rounded-lg bg-white/5 py-1">ECHO</div>
                        <div className="rounded-lg bg-white/5 py-1">FAIR</div>
                        <div className="rounded-lg bg-white/5 py-1">SKILL</div>
                      </div>
                    )}
                  </div>
                );
              })()}


              {/* FUTURE SUCCESS strips */}
              {(showDailyRaceHome(engine.meta) || (engine.meta.totalRuns || 0) >= 1) && (() => {
                const season = currentSeasonBoss();
                const race = dailyRaceCard();
                const evo = weaponEvoHudLine(engine.meta);
                const bp = cosmeticBpSeason();
                return (
                  <div className="mx-1 mt-1 space-y-1.5">
                    <div className="rounded-xl bg-violet-950/45 px-2.5 py-1.5 ring-1 ring-violet-400/35">
                      <div className="flex items-center justify-between">
                        <div className="text-[8px] font-black tracking-[0.18em] text-violet-300">SEASON BOSS</div>
                        <div className="text-[9px] font-bold" style={{ color: season.accent }}>{season.name}</div>
                      </div>
                      <div className="text-[10px] text-white/75">{season.blurb}</div>
                      <div className="text-[9px] text-emerald-200/90">Reward: {season.cosmeticReward}</div>
                      {seasonBossState().canClaim && (
                        <button
                          type="button"
                          className="mt-1 min-h-9 w-full rounded-lg bg-violet-400/90 text-[10px] font-black text-slate-900"
                          onClick={() => {
                            unlockAudio(); sfx.coin();
                            const r = claimSeasonCosmetic();
                            setToast(r.ok ? `Claimed · ${r.reward}` : "Win season boss first");
                          }}
                        >
                          CLAIM COSMETIC
                        </button>
                      )}
                    </div>
                    <div className="rounded-xl bg-amber-950/40 px-2.5 py-1.5 ring-1 ring-amber-400/30">
                      <div className="text-[8px] font-black tracking-[0.18em] text-amber-300">{race.title}</div>
                      <div className="text-[10px] font-bold text-fg">{race.best}</div>
                      <div className="text-[9px] text-muted">{race.blurb}</div>
                      <button
                        type="button"
                        className="mt-1 min-h-9 w-full rounded-lg bg-amber-400/90 text-[10px] font-black text-slate-900"
                        onClick={() => { unlockAudio(); sfx.click(); startPlay("daily"); }}
                      >
                        {dailyRaceHomePush().cta}
                      </button>
                    </div>
                    <div className="rounded-xl bg-cyan-950/35 px-2.5 py-1.5 ring-1 ring-cyan-400/25">
                      <div className="text-[8px] font-black tracking-[0.18em] text-cyan-300">WEAPON EVO · PLAY-EARNED</div>
                      <div className="text-[10px] font-bold text-fg">{evo}</div>
                      <div className="text-[9px] text-muted">{ghostRaceLabel()} · {bp.track}</div>
                    </div>
                  </div>
                );
              })()}

              
              
              
              
              
              
              {/* H0 PLAYER HOME — clean. Ops behind toggle. */}
              {(() => {
                const debt = memoryDebtHomeCard();
                const ao = approachOffer(engine.meta);
                const offer = ao
                  ? { sku: ao.sku, price: ao.price, title: ao.title, reason: ao.body, fair: "Looks ≠ Power" }
                  : fairConvertOffer(engine.meta);
                const g = sessionGoalTwoMin(engine.meta);
                const best = engine.meta.bestStage || 0;
                const runs = engine.meta.totalRuns || 0;
                return (
                  <div className="mx-1 mt-1 space-y-2">
                    <div className="rounded-2xl bg-gradient-to-br from-cyan-950/50 to-slate-950/80 px-3 py-2.5 ring-1 ring-cyan-400/30">
                      <div className="text-[9px] font-black tracking-[0.2em] text-cyan-300">MNEMORA · {MEGA.codename}</div>
                      <div className="mt-0.5 text-[15px] font-black text-fg">Dash · your echo keeps shooting</div>
                      <div className="mt-1 flex gap-3 text-[11px] font-bold text-muted">
                        <span>Best S{best}</span>
                        <span>{runs} runs</span>
                        <span className="text-emerald-300/90">Looks ≠ Power</span>
                      </div>
                    </div>
                    {(() => {
                      const mg = megaHomeStrip(engine.meta);
                      const pulse = pulseHourNow();
                      const prest = masteryHomeCard(loadMastery());
                      return (
                        <div className="space-y-1.5">
                          <div className="rounded-xl bg-fuchsia-950/40 px-3 py-2 ring-1 ring-fuchsia-400/35">
                            <div className="text-[8px] font-black tracking-[0.16em] text-fuchsia-300">MEGA EDGE</div>
                            <div className="text-[11px] font-bold text-fg">{mg.edge}</div>
                            <div className="text-[9px] text-muted">{ANTI_CLONE.growth}</div>
                          </div>
                          <div className="flex gap-1.5">
                            <div className="min-h-12 flex-1 rounded-xl bg-amber-950/35 px-2 py-1.5 ring-1 ring-amber-400/30">
                              <div className="text-[8px] font-black text-amber-300">{prest.title}</div>
                              <div className="text-[9px] font-bold text-fg">{prest.progress}</div>
                            </div>
                            <div className={`min-h-12 flex-1 rounded-xl px-2 py-1.5 ring-1 ${pulse.active ? "bg-rose-600/40 ring-rose-300/50 animate-pulse" : "bg-white/5 ring-white/15"}`}>
                              <div className="text-[8px] font-black text-rose-200">{pulse.label}</div>
                              <div className="text-[9px] font-bold text-fg">{pulse.mulLabel}</div>
                            </div>
                          </div>
                          <div className="rounded-lg bg-black/35 px-2 py-1 text-[9px] text-cyan-100/90">{mg.relay}</div>
                        </div>
                      );
                    })()}

                    {debt.show && (
                      <button type="button" className="flex min-h-12 w-full items-center justify-between rounded-xl bg-rose-950/45 px-3 py-2 text-left ring-1 ring-rose-400/35" onClick={() => { unlockAudio(); sfx.click(); trackDemand("debt_play"); startPlay("standard"); }}>
                        <div>
                          <div className="text-[8px] font-black tracking-wider text-rose-300">{debt.title}</div>
                          <div className="text-[11px] font-bold text-fg">{debt.body}</div>
                        </div>
                        <span className="text-[10px] font-black text-rose-100">GO</span>
                      </button>
                    )}

                    <button type="button" className="flex min-h-12 w-full items-center justify-between rounded-xl bg-amber-950/35 px-3 py-2 text-left ring-1 ring-amber-400/30" onClick={() => {
                      unlockAudio(); sfx.click(); trackLeak("session_goal_tap", { action: g.action });
                      if (g.action === "daily") startPlay("daily");
                      else if (g.action === "hangar") setScreen("hangar");
                      else startPlay("standard");
                    }}>
                      <div>
                        <div className="text-[8px] font-black tracking-[0.16em] text-amber-300">{g.title}</div>
                        <div className="text-[12px] font-black text-fg">{g.goal}</div>
                      </div>
                      <div className="text-[10px] font-black text-amber-200">{g.progress}</div>
                    </button>

                    {offer && (
                      <button type="button" className="flex min-h-11 w-full items-center justify-between rounded-xl bg-emerald-950/35 px-3 py-2 text-left ring-1 ring-emerald-400/30" onClick={() => { unlockAudio(); sfx.click(); trackGap("fair_convert", { sku: offer.sku }); setShopTab("iap"); setScreen("shop"); }}>
                        <div>
                          <div className="text-[8px] font-black text-emerald-300">OFFER · {offer.price}</div>
                          <div className="text-[12px] font-black text-fg">{offer.title}</div>
                          <div className="text-[9px] text-muted">{offer.fair}</div>
                        </div>
                        <span className="text-[10px] font-black">SHOP</span>
                      </button>
                    )}

                    <div className="flex gap-1.5">
                      <button type="button" className="min-h-10 flex-1 rounded-xl bg-white/10 text-[10px] font-black text-white/90" onClick={() => { unlockAudio(); sfx.click(); setShowRaceBoard(true); }}>RACE</button>
                      <button type="button" className="min-h-10 flex-1 rounded-xl bg-white/10 text-[10px] font-black text-white/90" onClick={() => { unlockAudio(); sfx.click(); setShowCinema(true); }}>CINEMA</button>
                      <button type="button" className="min-h-10 flex-1 rounded-xl bg-white/10 text-[10px] font-black text-white/90" onClick={() => { unlockAudio(); sfx.click(); setScreen("shop"); }}>SHOP</button>
                    </div>

                    <button type="button" className="w-full text-center text-[8px] font-bold tracking-wider text-muted/70" onClick={() => {
                      const n = opsTap + 1;
                      setOpsTap(n);
                      if (n >= 5) { setShowOpsHome((v) => !v); setOpsTap(0); unlockAudio(); sfx.click(); }
                    }}>
                      {showOpsHome ? "OPS ON · tap to hide" : "·"}
                    </button>

                    {showOpsHome && (
                      <div className="space-y-1.5 rounded-xl bg-black/50 p-2 ring-1 ring-white/15">
                        <div className="text-[8px] font-black tracking-wider text-rose-300">OPS / TEAM ONLY — not player default</div>
                        {(() => {
                          const p = tasks05Progress();
                          return (
                            <div className="rounded-lg bg-emerald-950/40 px-2 py-1.5 ring-1 ring-emerald-400/30">
                              <div className="text-[8px] font-black text-emerald-300">TASKS 0–5 · {TASKS_05.codename} · {p.pct}%</div>
                              <ul className="mt-1 space-y-0.5">
                                {evaluateTasks05().map((t) => (
                                  <li key={t.id} className={`text-[9px] font-bold ${t.done ? "text-emerald-300" : "text-amber-200"}`}>
                                    {t.done ? "✓" : "○"} {t.id} {t.epic} {t.title}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })()}
                        {(() => {
                          const ap = approachProgress();
                          const gates = evaluateApproachGates();
                          return (
                            <div className="rounded-lg bg-slate-950/80 px-2 py-1.5 ring-1 ring-amber-400/35">
                              <div className="text-[8px] font-black text-amber-300">GATES · {APPROACH.codename} · {ap.pct}% · {ap.proximity}% of $500k/mo</div>
                              <ul className="mt-1 space-y-0.5">
                                {gates.map((g) => (
                                  <li key={g.id} className={`text-[9px] font-bold ${g.pass ? "text-emerald-300" : "text-white/70"}`}>
                                    {g.pass ? "✓" : "○"} {g.id} {g.title}
                                  </li>
                                ))}
                              </ul>
                              {ap.nextGate && <div className="mt-1 text-[8px] text-rose-200">Next · {ap.nextGate.id}: {ap.nextGate.next}</div>}
                            </div>
                          );
                        })()}
                        <button type="button" className="min-h-9 w-full rounded-lg bg-emerald-600 text-[10px] font-black" onClick={() => setShowPhases(true)}>PHASES A→E</button>
                        <button type="button" className="min-h-9 w-full rounded-lg bg-cyan-700 text-[10px] font-black" onClick={() => setShowEchoCreative(true)}>ECHO 10s BRIEF</button>
                        <button type="button" className="min-h-9 w-full rounded-lg bg-fuchsia-700 text-[10px] font-black" onClick={() => setShowDuel(true)}>GHOST DUEL</button>
                        <button type="button" className="min-h-9 w-full rounded-lg bg-violet-700 text-[10px] font-black" onClick={() => {
                          const sig = buildEchoSignature(engine.meta);
                          setSigUrl(paintEchoSignatureCard(sig, engine.meta) || null);
                          setShowSignature(true);
                        }}>SIGNATURE</button>
                        <button type="button" className="min-h-9 w-full rounded-lg bg-amber-700 text-[10px] font-black" onClick={() => setShowLiveops(true)}>WEEKLY LIVEOPS</button>
                        <details className="rounded-lg bg-black/40 px-2 py-1">
                          <summary className="cursor-pointer text-[9px] font-black text-muted">SOFT PH FLAGS</summary>
                          <ul className="mt-1 space-y-0.5">
                            {softPhRedFlags().map((f) => (
                              <li key={f.id} className={`text-[10px] font-bold ${f.ok ? "text-emerald-300" : "text-rose-300"}`}>
                                {f.ok ? "✓" : "✗"} {f.label}
                              </li>
                            ))}
                          </ul>
                        </details>
                        <div className="text-[9px] text-muted">Boot · {phaseBoot}</div>
                        <div className="text-[9px] text-rose-200">{antiClaimBanner().title}: still far from $500k without live users</div>
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* P0 CTA-STICKY — always above fold dock */}
            <div className="pointer-events-none sticky bottom-0 z-30 -mx-0 mt-2 bg-gradient-to-t from-bg via-bg/95 to-transparent px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-6">
              <button
                type="button"
                className="pointer-events-auto flex min-h-14 w-full max-w-md mx-auto items-center justify-center rounded-2xl bg-primary text-base font-black text-white shadow-lg shadow-primary/30 ring-2 ring-white/20 active:scale-[0.98] animate-pulse"
                onClick={() => { unlockAudio(); sfx.click(); startPlay("standard"); markCycleDone("play_pulse"); }}
              >
                PLAY · FEEL THE ECHO
              </button>
              <div className="pointer-events-none mx-auto mt-1 max-w-md text-center text-[9px] font-bold text-emerald-200/80">
                Looks ≠ Power · double-tap DASH once/run for Perfect
              </div>
            </div>

            </div>{/* end SCROLLABLE MID */}

            {/* BOTTOM DOCK — primary actions always visible */}
            <footer className="relative z-[3] mx-auto w-full max-w-md space-y-2 border-t border-border/40 bg-gradient-to-t from-bg via-bg/95 to-bg/80 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md">
              {/* Retention teaser — D1/D7 return reason */}
              {(() => {
                const t = nextStreakTeaser(engine.meta);
                return (
                  <div className="mx-auto mb-2 flex max-w-md items-center justify-between gap-2 rounded-2xl bg-emerald-950/50 px-3 py-2 ring-1 ring-emerald-400/30">
                    <div className="min-w-0 text-left">
                      <div className="text-[9px] font-bold tracking-wider text-emerald-300">COME BACK REWARD</div>
                      <div className="truncate text-[11px] font-semibold text-fg/90">{t.label}</div>
                    </div>
                    <div className="shrink-0 text-sm font-black text-gold">~{t.coins}₿</div>
                  </div>
                );
              })()}
              <div className="mx-auto mb-2 max-w-md rounded-2xl bg-surface/70 px-3 py-2 text-left ring-1 ring-border">
                <div className="text-[9px] font-bold tracking-wider text-accent">TODAY GOAL</div>
                <div className="text-[11px] font-semibold text-fg/90">{sessionReturnGoal(engine.meta)}</div>
              </div>
              {comebackBanner && (
                <button
                  type="button"
                  className="min-h-11 w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 to-violet-600 py-2.5 text-xs font-extrabold text-white shadow-[0_0_20px_rgba(192,132,252,0.4)]"
                  onClick={() => {
                    const res = tryClaimComeback(engine.meta);
                    if (res.coins > 0) {
                      engine.setMeta(res.meta);
                      setComebackBanner(null);
                      setToast(res.label);
                      sfx.coin();
                      syncHud();
                    }
                  }}
                >
                  🎁 {comebackBanner}
                </button>
              )}
              {continueLabel && (
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 font-display text-sm font-extrabold text-bg shadow-[0_0_24px_rgba(255,180,50,0.4)] ring-2 ring-amber-200/40 active:scale-[0.98]"
                  onClick={() => resumeRun()}
                >
                  <Play className="h-4 w-4 fill-current" /> CONTINUE · {continueLabel}
                </button>
              )}


              {/* P0 home footer declutter — prestige only in More */}
              {homeOpsOpen && (<>
              {/* P0/P1: Prestige + weekly fashion + assist */}
              {(() => {
                const m = applyPrestigeToMeta(engine.meta);
                const title = prestigeTitleFor(m.prestigePts || 0);
                const wk = weeklyEventSkin();
                return (
                  <div className="mx-auto mb-2 max-w-md space-y-2">
                    <div className="flex items-center justify-between rounded-2xl bg-surface/80 px-3 py-2 ring-1 ring-border">
                      <div className="text-left">
                        <div className="text-[9px] font-bold tracking-wider text-muted">PRESTIGE</div>
                        <div className="text-sm font-black" style={{ color: title.color }}>{title.label}</div>
                      </div>
                      <div className="text-right text-[11px] text-muted">{m.prestigePts || 0} pts</div>
                    </div>
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center justify-between rounded-2xl bg-gradient-to-r from-pink-600/80 to-violet-600/80 px-3 py-2 text-left ring-1 ring-pink-300/30"
                      onClick={() => {
                        unlockAudio();
                        sfx.click();
                        const res = claimWeeklyEventSkin(engine.meta);
                        engine.setMeta(res.meta);
                        setToast(res.toast);
                        if (res.ok) sfx.coin();
                        syncHud();
                      }}
                    >
                      <div>
                        <div className="text-[9px] font-bold tracking-wider text-pink-100">WEEKLY FASHION</div>
                        <div className="text-[11px] font-semibold text-white">{wk.title} · {wk.skinId.replace(/_/g, " ")}</div>
                      </div>
                      <span className="text-xs font-black text-white">CLAIM</span>
                    </button>
                    {(() => {
                      const sl = getSeasonLook();
                      const male = sl.genderFocus === "male";
                      const badge = male ? maleFeaturedBadge(sl.title, sl.daysLeft) : null;
                      return (
                        <div
                          className={`rounded-2xl px-3 py-2 ring-2 ${male ? "shadow-[0_0_20px_rgba(34,211,238,0.35)]" : ""}`}
                          style={{ background: (badge?.accent || sl.accent) + "28", borderColor: badge?.accent || sl.accent }}
                        >
                          <div className="text-[10px] font-black tracking-wider" style={{ color: badge?.accent || sl.accent }}>
                            {badge ? badge.title : femaleFirstHomeLine(sl.title, sl.genderFocus)}
                          </div>
                          <div className="text-[11px] font-semibold text-fg/90">
                            {male ? badge?.sub : `${sl.blurb} · ${sl.daysLeft}d left`}
                          </div>
                        </div>
                      );
                    })()}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="min-h-10 flex-1 rounded-xl bg-pink-500/20 py-2 text-[10px] font-bold text-pink-100 ring-1 ring-pink-400/40"
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const res = claimDailyCosmetic(engine.meta);
                          engine.setMeta(res.meta); saveMeta(res.meta); setToast(res.toast); if (res.ok) sfx.coin(); syncHud();
                        }}
                      >
                        DAILY LOOK
                      </button>
                      <button
                        type="button"
                        className={`min-h-10 flex-1 rounded-xl py-2 text-[10px] font-bold ring-1 ${engine.meta.styleMode ? "bg-pink-500/30 text-pink-100 ring-pink-400/40" : "bg-surface text-muted ring-border"}`}
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const next = { ...engine.meta, styleMode: !engine.meta.styleMode };
                          if (next.styleMode) next.hudScale = Math.max(next.hudScale ?? 1, 1.1);
                          engine.setMeta(next); saveMeta(next); setToast(next.styleMode ? "STYLE MODE ON" : "STYLE MODE OFF"); syncHud();
                        }}
                      >
                        {engine.meta.styleMode ? "STYLE · ON" : "STYLE · OFF"}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="min-h-10 w-full rounded-xl bg-surface py-2 text-[10px] font-bold text-fg ring-1 ring-border"
                      onClick={() => {
                        unlockAudio(); sfx.click();
                        try {
                          const male = String(engine.meta.skin).startsWith("male_");
                          const url = male
                            ? buildMaleShareDataUrl({
                                skinId: engine.meta.skin,
                                weaponId: engine.meta.weapon,
                                prestigePts: engine.meta.prestigePts,
                                bestStage: engine.meta.bestStage,
                                variant: (engine.meta.shareVariant as ShareVariantId) || "tactical",
                                pose: (engine.meta.victoryPose as VictoryPoseId) || "salute",
                                helm: (engine.meta.helmStyle as HelmStyleId) || "none",
                              })
                            : buildShareLookDataUrl({
                                skinId: engine.meta.skin,
                                weaponId: engine.meta.weapon,
                                prestigePts: engine.meta.prestigePts,
                                bestStage: engine.meta.bestStage,
                              });
                          if (url) {
                            const a = document.createElement("a");
                            a.href = url; a.download = male ? "neon-echo-ops-card.png" : "neon-echo-my-look.png"; a.click();
                            setToast(male ? "OPS CARD saved" : "MY LOOK saved");
                          }
                          if (navigator.share) {
                            void navigator.share({ title: GAME_IDENTITY.title, text: `My pilot · ${GAME_IDENTITY.title}` }).catch(() => {});
                          }
                        } catch { setToast("Share look ready"); }
                      }}
                    >
                      SHARE MY LOOK
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={`min-h-10 flex-1 rounded-xl py-2 text-[10px] font-bold ring-1 ${engine.meta.assistMode ? "bg-emerald-500/30 text-emerald-200 ring-emerald-400/40" : "bg-surface text-muted ring-border"}`}
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const next = { ...engine.meta, assistMode: !engine.meta.assistMode };
                          engine.setMeta(next); saveMeta(next); setToast(next.assistMode ? "ASSIST ON · −18% damage taken" : "ASSIST OFF"); syncHud();
                        }}
                      >
                        {engine.meta.assistMode ? "ASSIST · ON" : "ASSIST · OFF"}
                      </button>
                      <button
                        type="button"
                        className="min-h-10 flex-1 rounded-xl bg-surface py-2 text-[10px] font-bold text-muted ring-1 ring-border"
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const scales = [0.9, 1, 1.15];
                          const cur = engine.meta.hudScale ?? 1;
                          const i = scales.findIndex((s) => Math.abs(s - cur) < 0.01);
                          const nextS = scales[(i + 1) % scales.length]!;
                          const next = { ...engine.meta, hudScale: nextS, hudCompact: nextS < 1 };
                          engine.setMeta(next); saveMeta(next); setToast(`HUD SCALE ${nextS}`); syncHud();
                        }}
                      >
                        HUD · {engine.meta.hudScale ?? 1}×
                      </button>
                    </div>
                  </div>
                );
              })()}

                            {/* Front + liveops — declutter */}
              <div className="mx-4 mb-2 max-w-md self-center">
                <div className="mb-1 text-[9px] font-black tracking-wider text-muted">CHOOSE FRONT</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {FRONTS.map((f) => {
                    const on = frontForMeta(engine.meta).id === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className="overflow-hidden rounded-xl text-left ring-1"
                        style={{
                          background: on ? f.accent + "33" : "rgba(0,0,0,0.25)",
                          borderColor: on ? f.accent : "rgba(255,255,255,0.08)",
                        }}
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const next = pickFront(engine.meta, f.id);
                          engine.setMeta(next); saveMeta(next); syncHud();
                          setToast(`${f.name} selected`);
                        }}
                      >
                        <div
                          className="flex h-8 items-end justify-between px-2 pt-1"
                          style={{
                            background: `linear-gradient(180deg, ${frontVisual(f.id).sky} 0%, ${frontVisual(f.id).ground}55 100%)`,
                          }}
                        >
                          <span className="text-base leading-none">{frontVisual(f.id).emoji}</span>
                          <span className="mb-0.5 text-[8px] font-bold text-white/80">{frontVisual(f.id).motif}</span>
                        </div>
                        <div className="px-2 py-1.5">
                          <div className="text-[10px] font-black" style={{ color: f.accent }}>{f.name}</div>
                          <div className="text-[8px] text-muted">{f.blurb}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              {(() => {
                const day = todayLiveops();
                const law = weeklyRuleRewrite();
                const chip = crisisLawChip();
                const week = liveopsWeekStrip();
                const can = canClaimLiveopsDay();
                const feat = featuredFrontId();
                return (
                  <div className="mx-4 mb-2 max-w-md self-center rounded-2xl bg-black/40 p-2.5 ring-1 ring-amber-400/25">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[9px] font-black tracking-wider text-amber-200">LIVEOPS · DAY {day.day}</div>
                      <div className="text-[8px] font-bold" style={{ color: law.color }}>{law.label}</div>
                    </div>
                    <img
                      src={liveopsBannerForDay(day.kind, day.title)}
                      alt=""
                      className="mt-1.5 h-14 w-full rounded-xl object-cover ring-1 ring-white/10"
                      draggable={false}
                    />
                    <div className="mt-0.5 text-[11px] font-bold text-fg">{day.title}</div>
                    <div className="text-[9px] text-muted">{day.reward}</div>
                    <div className="mt-1.5 flex gap-1 overflow-x-auto pb-0.5">
                      {week.map((d) => (
                        <div
                          key={d.day}
                          className={`min-w-[2.1rem] rounded-lg px-1 py-1 text-center text-[8px] ring-1 ${
                            d.day === day.day ? "bg-amber-400/30 ring-amber-300 text-amber-50" : "bg-black/30 ring-white/10 text-muted"
                          }`}
                        >
                          <div className="font-black">D{d.day}</div>
                          <div>{d.kind[0].toUpperCase()}</div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-1.5">
                      <button
                        type="button"
                        disabled={!can}
                        className="min-h-9 flex-1 rounded-xl bg-amber-400/90 text-[10px] font-black text-slate-900 disabled:opacity-40"
                        onClick={() => {
                          unlockAudio(); sfx.coin();
                          const res = claimLiveopsDay(engine.meta);
                          if (res.ok) {
                            engine.setMeta(res.meta); saveMeta(res.meta);
                            softTrack("liveops_claim", { day: res.day.day, kind: res.day.kind });
                            setToast(res.toast); syncHud();
                          } else setToast(res.toast);
                        }}
                      >
                        {can ? "CLAIM TODAY" : "CLAIMED"}
                      </button>
                      <button
                        type="button"
                        className="min-h-9 flex-1 rounded-xl text-[10px] font-black ring-1"
                        style={{
                          background: chip.active ? chip.color + "44" : "rgba(0,0,0,0.3)",
                          borderColor: chip.color,
                          color: chip.active ? "#fff" : "rgba(255,255,255,0.7)",
                        }}
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          const next = !isCrisisOptIn();
                          setCrisisOptIn(next);
                          try {
                            void import("../lib/analytics/ga4CustomEvents").then(({ Ga4 }) => {
                              Ga4.crisisOptin({ active: next ? 1 : 0, law: chip.label });
                            });
                          } catch { /* */ }
                          setToast(next ? "Crisis run ON · LAW active" : "Crisis run OFF");
                          syncHud();
                        }}
                      >
                        {chip.active ? "CRISIS ON" : "CRISIS OPT-IN"}
                      </button>
                    </div>
                    <div className="mt-1 text-[8px] text-muted">Featured front today · {feat} · kinetic bonus on clear</div>
                    <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
                      {KINETIC_COSMETICS.map((k) => (
                        <div
                          key={k.id}
                          className="min-w-[3.4rem] rounded-xl bg-black/35 p-1 text-center ring-1 ring-white/10"
                          title={k.blurb}
                        >
                          <img src={k.src} alt="" className="mx-auto h-9 w-9 object-contain" draggable={false} />
                          <div className="mt-0.5 text-[7px] font-bold text-fg/90 leading-tight">{k.name.split(" ")[0]}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              </>)}

              {(() => {
                const strip = homeMonStrip(engine.meta);
                return (
                  <button
                    type="button"
                    className="mx-4 mb-2 flex w-[calc(100%-2rem)] max-w-md items-center justify-between self-center rounded-2xl px-3 py-2.5 text-left ring-1"
                    style={{ background: strip.accent + "22", borderColor: strip.accent + "88" }}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      setShopTab("iap");
                      softTrack("shop_open"); softTrack("iap_view"); setScreen("shop"); try { noteWeek1Shop(); } catch { /* */ }; monFunnelTrack("shop_open"); // soft iap surface
                    }}
                  >
                    <div>
                      <div className="text-[9px] font-black tracking-wider" style={{ color: strip.accent }}>{strip.title}</div>
                      <div className="text-[10px] text-fg/90">{strip.sub}</div>
                    </div>
                    <span className="rounded-lg px-2 py-1 text-[10px] font-black text-slate-900" style={{ background: strip.accent }}>{strip.cta}</span>
                  </button>
                );
              })()}

              {/* P0 Fair-Greed trust chip on home */}
              {(() => {
                const fg = loadFairGreed();
                const bias = monOfferBias(fg);
                const label = bias === "hide_iap" ? "Soft only" : bias === "flash_iap" ? "Offers open" : "Soft first";
                return (
                  <div className="mx-4 mb-2 flex items-center justify-between rounded-2xl bg-emerald-950/40 px-3 py-2 ring-1 ring-emerald-500/30">
                    <div>
                      <div className="text-[9px] font-black tracking-wider text-emerald-200">FAIR TRUST</div>
                      <div className="text-[10px] text-emerald-50/90">Play fair · {label}</div>
                    </div>
                    <div className="text-right text-[10px] font-bold text-emerald-100">
                      {Math.round(fg.fair)} · {Math.round(fg.greed)}
                      <div className="text-[8px] font-medium text-emerald-200/60">fair · pressure</div>
                    </div>
                  </div>
                );
              })()}

              {(() => {
                const d = pilotDossier(engine.meta);
                const score = dossierScore(engine.meta);
                return (
                  <button
                    type="button"
                    className="mx-4 mb-2 w-[calc(100%-2rem)] max-w-md self-center rounded-2xl bg-gradient-to-r from-cyan-950/60 to-violet-950/50 p-2.5 text-left ring-1 ring-cyan-400/30"
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      setScreen("hangar");
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[9px] font-black tracking-wider text-cyan-300">PILOT DOSSIER</div>
                        <div className="text-[12px] font-black text-fg">{d.callsign} · {d.rank}</div>
                        <div className="text-[9px] text-muted">Score {score} · ◆{d.kinetic.tokens} · {d.scars.length} scars</div>
                      </div>
                      <span className="rounded-lg bg-cyan-400/90 px-2 py-1 text-[10px] font-black text-slate-900">OPEN</span>
                    </div>
                  </button>
                );
              })()}

              {/* Pilot scars dossier */}
              {(engine.meta.pilotScars || []).length > 0 && (
                <div className="mx-4 mb-2 rounded-2xl bg-rose-950/35 p-2.5 ring-1 ring-rose-400/30">
                  <div className="text-[9px] font-black tracking-wider text-rose-200">PILOT SCARS · THE RUN REMEMBERS</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(engine.meta.pilotScars || []).slice(-6).map((id: string) => {
                      const d = SCAR_DEFS[id as keyof typeof SCAR_DEFS];
                      return (
                        <span key={id} className="rounded-full bg-black/40 px-2 py-0.5 text-[9px] font-bold text-rose-50 ring-1 ring-rose-400/25">
                          {d?.icon || "·"} {d?.name || id}
                        </span>
                      );
                    })}
                  </div>
                  {(engine.meta.rememberedLayouts || []).length > 0 && (
                    <div className="mt-1 text-[8px] text-rose-100/50">
                      {(engine.meta.rememberedLayouts || []).length} grounds remembered
                    </div>
                  )}
                </div>
              )}

              {/* P0 Kinetic energy → tokens */}
              {(() => {
                const es = loadEnergyState();
                const h = energyHud(es);
                return (
                  <div className="mx-4 mb-2 rounded-2xl bg-violet-950/45 p-2.5 ring-1 ring-violet-400/35">
                    <div className="flex items-center justify-between">
                      <div className="text-[9px] font-black tracking-wider text-violet-200">KINETIC · MAIN ECONOMY</div>
                      <div className="text-[11px] font-black text-violet-100">{h.tokens} ◆T</div>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/40 ring-1 ring-violet-500/20">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{ width: `${h.chargePct}%` }} />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[9px] text-violet-100/75">
                      <span>{h.energy} ⚡ · next token in {h.nextIn}</span>
                      <button
                        type="button"
                        className="rounded-lg bg-violet-500/30 px-2 py-0.5 font-bold text-violet-50 ring-1 ring-violet-300/40"
                        onClick={() => {
                          unlockAudio(); sfx.coin();
                          const res = tokensToCoins(loadEnergyState(), engine.meta, 1);
                          if (res.ok) {
                            engine.setMeta(res.meta); saveMeta(res.meta);
                            setToast(res.toast); syncHud();
                          } else setToast(res.toast);
                        }}
                      >
                        1T → 25₿
                      </button>
                    </div>
                    <div className="mt-0.5 text-[8px] text-violet-200/50">{h.blurb}</div>
                  </div>
                );
              })()}

              {/* Top-algo: Temporal Contagion echoes */}
              {(() => {
                const ripe = ripeEchoes();
                const pend = pendingEchoes();
                if (!ripe.length && !pend.length) return null;
                return (
                  <div className="mx-4 mb-2 rounded-2xl bg-violet-950/50 p-2.5 ring-1 ring-violet-400/30">
                    <div className="text-[9px] font-black tracking-wider text-violet-200">{RETURN_HOOKS_LABEL}</div>
                    <div className="text-[8px] text-violet-200/50">{RETURN_HOOKS_SUB}</div>
                    {ripe.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className="mt-1.5 flex min-h-11 w-full items-center justify-between rounded-xl bg-gradient-to-r from-violet-500/35 to-emerald-500/25 px-3 text-left ring-2 ring-emerald-300/50 shadow-[0_0_20px_rgba(52,211,153,0.25)]"
                        onClick={() => {
                          unlockAudio(); sfx.coin(); sfx.levelUp();
                          const res = claimReturnHook(e.id, engine.meta);
                          engine.setMeta(res.meta); saveMeta(res.meta);
                          softTrack("return_hook_claim");
                          setToast(res.toast); syncHud();
                        }}
                      >
                        <span className="text-[10px] font-bold text-violet-50">🎁 {e.label}</span>
                        <span className="animate-pulse text-[9px] font-black text-emerald-200">CLAIM</span>
                      </button>
                    ))}
                    {pend.slice(0, 2).map((e) => (
                      <div key={e.id} className="mt-1 flex justify-between px-1 text-[9px] text-violet-200/70">
                        <span>{e.label}</span>
                        <span>{echoEta(e)}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {(() => {
                const q = scarQuestProgress(engine.meta);
                return (
                  <div className="mx-4 mb-2 max-w-md self-center rounded-2xl bg-rose-950/40 p-2.5 ring-1 ring-rose-400/30">
                    <div className="flex items-center justify-between">
                      <div className="text-[9px] font-black tracking-wider text-rose-200">D7 QUEST · {q.title}</div>
                      <div className="text-[10px] font-black text-rose-50">{q.progress}/{q.goal}</div>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                      <div className="h-full bg-rose-400" style={{ width: `${(q.progress / q.goal) * 100}%` }} />
                    </div>
                    <div className="mt-1 text-[9px] text-muted">{q.done ? "✓ " + q.reward : q.reward}</div>
                  </div>
                );
              })()}
              {/* P2: session length preset */}
              <div className="mx-auto mb-2 flex max-w-md gap-2">
                {([5, 10, 15] as SessionLengthMin[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`min-h-9 flex-1 rounded-xl text-[10px] font-extrabold ring-1 ${sessionLen === m ? "bg-cyan-500/30 text-cyan-100 ring-cyan-400/50" : "bg-surface text-muted ring-border"}`}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      setSessionLen(m);
                      saveSessionLength(m);
                      const next = { ...engine.meta, sessionLength: m };
                      engine.setMeta(next); saveMeta(next);
                      setToast(`Session · ${sessionLenLabel(m)}`);
                      syncHud();
                    }}
                  >
                    {sessionLenLabel(m)}
                  </button>
                ))}
              </div>
<button
                type="button"
                className="title-play flex min-h-[3.5rem] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 py-3.5 text-lg font-black text-slate-900 shadow-[0_12px_40px_rgba(61,217,212,0.55)] active:scale-[0.98]"
                onClick={() => startPlay("standard")}
              >
                <Play className="h-5 w-5 fill-current" strokeWidth={2.5} />
                PLAY FREE
              </button>

              {canClaimDaily(engine.meta) && (
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 py-2.5 text-sm font-extrabold text-bg shadow-[0_0_18px_rgba(255,200,50,0.45)]"
                  onClick={() => {
                    const res = claimDaily(engine.meta);
                    engine.setMeta(res.meta);
                    setToast(
                      res.milestone
                        ? `Daily +${res.reward}₿ · Day-${res.milestone} chest!`
                        : `Daily +${res.reward}₿ · streak ${res.meta.dailyStreak}`,
                    );
                    kpiOnDailyClaim(res.meta.dailyStreak, res.reward, res.milestone);
                    sfx.coin();
                    syncHud();
                  }}
                >
                  <Flame className="h-4 w-4" /> CLAIM DAILY · 🔥{(engine.meta.dailyStreak || 0) + 1}
                </button>
              )}

              {/* Mode row — secondary */}
              <div className="grid grid-cols-4 gap-1.5">
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-surface/90 text-[9px] font-extrabold text-fg ring-1 ring-border active:scale-95" onClick={() => startPlay("chapter")}>
                  <Swords className="h-4 w-4 text-accent" />
                  CHAPTER
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-900/50 text-[9px] font-extrabold text-emerald-100 ring-1 ring-emerald-500/35 active:scale-95" onClick={() => startPlay("quick")}>
                  <Zap className="h-4 w-4" />
                  5-MIN
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-rose-900/45 text-[9px] font-extrabold text-rose-100 ring-1 ring-rose-400/35 active:scale-95" onClick={() => startPlay("boss_rush")}>
                  <Target className="h-4 w-4" />
                  RUSH
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-cyan-950/60 text-[9px] font-extrabold text-cyan-100 ring-1 ring-cyan-500/35 active:scale-95" onClick={() => startPlay("daily")}>
                  <CalendarDays className="h-4 w-4" />
                  {dailyDungeonLabel().slice(0, 8)}
                </button>
              </div>

              {/* Meta nav */}
              <div className="grid grid-cols-4 gap-1.5">
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-surface py-1.5 text-[10px] font-bold text-fg ring-1 ring-border active:scale-95" onClick={doDaily}>
                  <Flame className={`h-4 w-4 ${canClaimDaily(engine.meta) ? "text-gold" : "text-muted"}`} />
                  {canClaimDaily(engine.meta) ? "CLAIM" : engine.meta.dailyStreak > 0 ? `🔥${engine.meta.dailyStreak}` : "DAILY"}
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-surface py-1.5 text-[10px] font-bold text-fg ring-1 ring-border active:scale-95" onClick={() => { unlockAudio(); sfx.click(); setScreen("bp"); }}>
                  <Trophy className="h-4 w-4 text-gold" />
                  BP
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-surface py-1.5 text-[10px] font-bold text-fg ring-1 ring-border active:scale-95" onClick={() => { unlockAudio(); sfx.click(); engine.refreshMeta(); syncHud(); setScreen("hangar"); }}>
                  <Wrench className="h-4 w-4 text-accent" />
                  HANGAR
                </button>
                <button type="button" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-surface py-1.5 text-[10px] font-bold text-fg ring-1 ring-border active:scale-95" onClick={() => { unlockAudio(); sfx.click(); setShopTab("skins"); setShopGender(loadShopGenderPref(engine.meta)); setScreen("shop");
                  // C7: first shop visit bonus
                  if (!(engine.meta as { _shopBonus?: boolean })._shopBonus) {
                    (engine.meta as { _shopBonus?: boolean })._shopBonus = true;
                    engine.meta.bankCoins += 80;
                    saveMeta(engine.meta);
                    setToast("SHOP WELCOME · +80₿");
                  }; }}>
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  SHOP
                </button>
              </div>

              {/* Collapsed extras */}
                            <button
                type="button"
                className="mx-4 mb-1.5 flex w-[calc(100%-2rem)] max-w-md items-center justify-between self-center rounded-2xl bg-surface/80 px-3 py-2.5 ring-1 ring-border"
                onClick={() => {
                  unlockAudio(); sfx.click();
                  setShowUiCustom(true);
                }}
              >
                <div className="text-left">
                  <div className="text-[10px] font-black tracking-widest text-accent">UI ATELIER</div>
                  <div className="text-[9px] text-muted">{UI_THEMES[uiCustom.theme]?.name} · {uiCustom.density} · {uiCustom.hudScale}×</div>
                </div>
                <Settings2 className="h-4 w-4 text-muted" />
              </button>
<button
                type="button"
                className="flex w-full items-center justify-between rounded-xl bg-bg/50 px-3 py-2.5 text-left ring-1 ring-border"
                onClick={() => {
                  unlockAudio();
                  setHomeOpsOpen((v) => !v);
                  sfx.click();
                }}
              >
                <span className="text-[11px] font-bold text-muted">
                  {homeOpsOpen ? "Hide more" : "More · calendar · fronts · prestige"}
                </span>
                {homeOpsOpen ? <ChevronUp className="h-4 w-4 text-muted" /> : <ChevronDown className="h-4 w-4 text-muted" />}
              </button>
              {homeOpsOpen && (
                <div className="space-y-2 rounded-2xl bg-bg/80 p-2.5 ring-1 ring-border">
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-surface text-xs font-bold text-fg ring-1 ring-border"
                    onClick={() => { unlockAudio(); setShowCalendar(true); sfx.click(); }}
                  >
                    <CalendarDays className="h-4 w-4" /> 14-DAY LOGIN
                  </button>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-500/20 text-xs font-bold text-fuchsia-100 ring-1 ring-fuchsia-400/40"
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      try {
                        const url = paintAsoPostcard({
                          stage: engine.meta.bestStage || 1,
                          grade: "S",
                          kills: engine.meta.totalKills || 0,
                        });
                        setPostcardUrl(url);
                        setToast("ASO postcard ready · share");
                      } catch { setToast("Postcard failed"); }
                    }}
                  >
                    ASO POSTCARD
                  </button>
                  
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-500/20 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40"
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      try {
                        void navigator.clipboard.writeText(storeListingMarkdown());
                        setToast("Store listing EN copied");
                      } catch {
                        setToast("Copy failed — see /ops");
                      }
                    }}
                  >
                    COPY LISTING EN
                  </button>
<div className="rounded-xl bg-black/30 p-2 ring-1 ring-accent/30">
                    <div className="text-[9px] font-black tracking-widest text-accent">STORE SHOTS · ART-STORE</div>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {(["hero_duo", "echo_combat", "fair_runway"] as const).map((id) => (
                        <button
                          key={id}
                          type="button"
                          className="min-h-10 rounded-lg bg-white/10 text-[9px] font-bold capitalize"
                          onClick={() => {
                            unlockAudio(); sfx.click();
                            void paintStoreScreenshot(id).then((url) => {
                              setPostcardUrl(url);
                              setToast(`Store · ${id}`);
                            });
                          }}
                        >
                          {id.replace(/_/g, " ")}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="min-h-10 rounded-lg bg-accent/25 text-[9px] font-black text-accent"
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          void paintAsoLoopStrip().then((url) => {
                            setPostcardUrl(url);
                            setToast("ASO loop strip ready");
                          });
                        }}
                      >
                        ASO LOOP 3-BEAT
                      </button>
                    </div>
                  </div>


                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-rose-950/50 text-xs font-bold text-rose-100 ring-1 ring-rose-500/30"
                    onClick={() => startPlay("practice")}
                  >
                    <Target className="h-4 w-4" /> BOSS DRILL
                  </button>
                  {hangarGoal && (
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-xl bg-accent/15 px-3 py-2.5 text-left ring-1 ring-accent/30"
                      onClick={() => {
                        unlockAudio();
                        sfx.click();
                        engine.refreshMeta();
                        syncHud();
                        setScreen("hangar");
                      }}
                    >
                      <Wrench className="h-4 w-4 shrink-0 text-accent" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] font-bold text-accent">NEXT UPGRADE</div>
                        <div className="truncate text-xs font-bold text-fg">
                          {hangarGoal.name} → R{hangarGoal.rank + 1}
                        </div>
                      </div>
                      <span className="text-[10px] font-extrabold text-gold">
                        {hangarGoal.affordable ? "GO" : `₿${hangarGoal.cost}`}
                      </span>
                    </button>
                  )}
                  <div className="rounded-xl bg-amber-500/10 px-3 py-2 ring-1 ring-amber-400/25">
                    <div className="text-[9px] font-bold text-amber-200">WEEKLY · ×{getWeeklyModifier().coinMul ?? 1}</div>
                    <div className="text-xs font-bold text-fg">{getWeeklyModifier().label}</div>
                  </div>
                </div>
              )}
            </footer>
          </div>
        )}

      
      {screen === "legal" && (
        <div className="absolute inset-0 z-40 flex flex-col bg-bg/98 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
          <div className="flex items-center justify-between">
            <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setScreen("home")}>
              ← Back
            </button>
            <div className="title-screen">LEGAL</div>
            <div className="w-12" />
          </div>
          <div className="mt-4 flex-1 space-y-4 overflow-y-auto pb-10 text-sm text-muted">
            <div>
              <div className="font-display text-fg">Privacy</div>
              <p className="mt-1 leading-relaxed">
                Progress is stored locally on your device. Optional analytics events (session start, stage clear,
                shop purchase) are sent only when Firebase is configured by the publisher. No personal profile is required.
              </p>
            </div>
            <div>
              <div className="font-display text-fg">Ads & purchases</div>
              <p className="mt-1 leading-relaxed">
                Soft-launch build uses demo reward claims for double coins / revive. Production requires AdMob /
                Unity Ads + App Store / Play Billing wiring. Cosmetics and weapons are soft-currency only.
              </p>
            </div>
            <div>
              <div className="font-display text-fg">Support</div>
              <p className="mt-1 leading-relaxed">
                {GAME_IDENTITY.title} v{GAME_IDENTITY.version} ({GAME_IDENTITY.build}). {SURFACE_PASS.fantasy}.
                <div className="mt-3 text-left">
                  <div className="text-[10px] font-black tracking-wider text-cyan-300">UA CREATIVES (P0)</div>
                  {UA_CREATIVES.map((c) => (
                    <div key={c.id} className="mt-1.5 rounded-lg bg-black/30 p-2 ring-1 ring-border">
                      <div className="text-[10px] font-black text-fg">{c.cta}</div>
                      <div className="text-[9px] text-muted">{c.hook}</div>
                      <div className="text-[8px] text-muted/70">{c.beat}</div>
                    </div>
                  ))}
                </div>
                Genre: {SURFACE_PASS.genrePublic}.
              </p>
              <p className="mt-2">
                <a className="text-accent underline" href="/privacy.html" target="_blank" rel="noreferrer">Privacy Policy</a>
                {" · "}
                <a className="text-accent underline" href="/support.html" target="_blank" rel="noreferrer">Support</a>
                {" · "}
                <a className="text-accent underline" href="/terms.html" target="_blank" rel="noreferrer">Terms</a>
              </p>
              <p className="mt-3 text-[10px] text-muted">{getKpiDashboardCopy()}</p>
            </div>
          </div>
        </div>
      )}

      {/* HANGAR */}
      {screen === "hangar" && (
        <div className="absolute inset-0 z-30 flex flex-col bg-bg/95 backdrop-blur-md">
          <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <button
              type="button"
              className="min-h-11 rounded-xl px-3 text-sm text-muted"
              onClick={() => setScreen("home")}
            >
              ← {t("Back", "返回")}
            </button>
            <div className="title-screen">{t("HANGAR", "机库强化")}</div>
          <div className="mx-4 mb-2 rounded-xl bg-emerald-950/50 px-3 py-1.5 ring-1 ring-emerald-400/35">
            <div className="text-[10px] font-black text-emerald-300">{fairChip().label}</div>
            <div className="text-[9px] text-emerald-100/80">{fairChip().sub}</div>
          </div>
          <div className="mb-2 rounded-xl bg-amber-500/10 px-3 py-2 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/30">
            {HANGAR_SURFACE.powerNote}
          </div>

          {/* Growth #3 Fair Meter */}
          {(() => {
            const fm = computeFairMeter(engine.meta);
            return (
              <div className="mx-4 mb-3 rounded-2xl bg-emerald-950/40 p-3 ring-1 ring-emerald-400/35">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-2 text-left"
                  onClick={() => setShowFairInfo((v) => !v)}
                >
                  <div>
                    <div className="text-[9px] font-black tracking-[0.2em] text-emerald-300">{fm.label}</div>
                    <div className="mt-0.5 text-[11px] font-bold text-fg">{fm.sub}</div>
                  </div>
                  <div className="font-display text-2xl font-black text-emerald-300">{fm.playPower}</div>
                </button>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/40">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                    style={{ width: `${fm.playPower}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[9px] font-bold text-muted">
                  <span>PLAY POWER</span>
                  <span className="text-emerald-200/80">LOOKS {fm.cosmeticPower}% · never combat</span>
                </div>
                {showFairInfo && (
                  <p className="mt-2 text-[10px] leading-snug text-emerald-100/85">{fm.trustLine}</p>
                )}
              </div>
            );
          })()}

{/* Global #3 Scar Evolution — look only */}
          {(() => {
            const scars = scarEvolutionList(engine.meta);
            const dom = dominantScarVisual(engine.meta);
            if (!scars.length) return (
              <div className="mx-4 mb-3 rounded-2xl bg-black/25 px-3 py-2 text-[10px] text-muted ring-1 ring-border">
                No scars yet · die with style · looks only
              </div>
            );
            return (
              <div className="mx-4 mb-3 rounded-2xl bg-rose-950/30 p-3 ring-1 ring-rose-400/30">
                <div className="flex items-center justify-between">
                  <div className="text-[9px] font-black tracking-[0.2em] text-rose-300">SCAR EVOLUTION</div>
                  {dom && (
                    <div className="rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ color: dom.rimColor, background: "rgba(0,0,0,0.35)" }}>
                      {dom.glyph} {dom.name}
                    </div>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {scars.map((s) => (
                    <span
                      key={s.id}
                      title={s.slot}
                      className="rounded-full px-2 py-1 text-[10px] font-bold ring-1"
                      style={{ color: s.rimColor, borderColor: s.rimColor + "66", background: "rgba(0,0,0,0.35)" }}
                    >
                      {s.glyph} {s.name}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[9px] text-rose-100/70">{scarPowerClaim()}</p>
              </div>
            );
          })()}

          <div className="mb-2 max-h-28 overflow-y-auto rounded-xl bg-black/25 p-2 ring-1 ring-border">
            <div className="text-[9px] font-black tracking-wider text-violet-200">30-DAY LIVEOPS</div>
            {buildLiveops30().filter((d) => d.day % 5 === 0 || d.kind === "hero").map((d) => (
              <div key={d.day} className="mt-1 flex justify-between gap-2 text-[9px] text-muted">
                <span>D{d.day} {d.title}</span>
                <span className="shrink-0 text-fg/80">{d.reward}</span>
              </div>
            ))}
          </div>
          {(() => {
            const d = pilotDossier(engine.meta);
            const score = dossierScore(engine.meta);
            return (
              <div className="mx-1 mb-3 rounded-2xl bg-gradient-to-br from-cyan-950/50 to-violet-950/40 p-3 ring-1 ring-cyan-400/35">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-black tracking-[0.25em] text-cyan-300">PILOT DOSSIER</div>
                    <div className="font-display text-lg font-black text-fg">{d.callsign}</div>
                    <div className="text-[11px] font-bold text-violet-200">{d.rank} · SCORE {score}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-black text-violet-100">◆{d.kinetic.tokens}</div>
                    <div className="text-[9px] text-cyan-200/80">{d.kinetic.energy}⚡</div>
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-muted">{d.weaponLine}</div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {d.stats.map((s) => (
                    <div key={s.label} className="rounded-lg bg-black/30 px-1.5 py-1 text-center ring-1 ring-white/5">
                      <div className="text-[8px] font-bold text-muted">{s.label}</div>
                      <div className="text-[11px] font-black" style={{ color: s.accent }}>{s.value}</div>
                    </div>
                  ))}
                </div>
                {d.scars.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {d.scars.slice(-8).map((s) => (
                      <span key={s.id} title={s.blurb} className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[9px] font-bold text-rose-100 ring-1 ring-rose-400/30">
                        {s.icon} {s.name}
                      </span>
                    ))}
                  </div>
                )}
                {d.grounds.length > 0 && (
                  <div className="mt-1.5 text-[9px] text-emerald-200/70">
                    Grounds: {d.grounds.join(" · ")}
                  </div>
                )}
                <div className="mt-2 text-[10px] italic text-cyan-100/80">“{d.motto}”</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/40">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{ width: `${d.kinetic.chargePct}%` }} />
                </div>
                <div className="mt-0.5 text-[8px] text-violet-200/60">Kinetic charge {d.kinetic.chargePct}% · next token in {d.kinetic.nextIn}⚡</div>
              </div>
            );
          })()}
            <div className="text-right text-xs leading-tight">
              <div className="font-bold text-gold">₿ {hud.bankCoins}</div>
              <div className="font-bold text-sky-300">◆ {hud.gems ?? 0}</div>
            </div>
          </div>
          <p className="px-4 pb-2 text-center text-xs text-muted">
            Identity first · combat power soft-capped · kinetic & looks scale desire.
          </p>
          <div className="mx-4 mb-3 rounded-2xl bg-surface p-3 ring-1 ring-border">
            <div className="text-[9px] font-bold tracking-wider text-accent">PRESTIGE WALL</div>
            {(() => {
              const m = applyPrestigeToMeta(engine.meta);
              const title = prestigeTitleFor(m.prestigePts || 0);
              return (
                <div className="mt-1 flex items-center justify-between">
                  <div className="font-display text-lg font-black" style={{ color: title.color }}>{title.label}</div>
                  <div className="text-xs text-muted">{m.prestigePts || 0} pts · best {m.bestStage}</div>
                </div>
              );
            })()}
            <div className="mt-2 flex flex-wrap gap-1">
              {["rookie","pilot","hunter","ace","legend","mythic"].map((id) => (
                <span key={id} className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${engine.meta.prestigeTitle === id ? "bg-accent/30 text-accent" : "bg-bg text-muted"}`}>{id.toUpperCase()}</span>
              ))}
            </div>
          </div>
          
          {/* Male P2: Armory wall + customizer */}
          <div className="mx-4 mb-3 rounded-2xl bg-surface p-3 ring-1 ring-border">
            <div className="text-[9px] font-bold tracking-wider text-cyan-300">♂ ARMORY WALL</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {armoryOwnedMale(engine.meta).map((id) => {
                const sk = SKIN_DEFS[id];
                const on = engine.meta.skin === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`rounded-lg px-2 py-1 text-[9px] font-bold ring-1 ${on ? "bg-cyan-500/30 text-cyan-100 ring-cyan-400/50" : "bg-bg text-muted ring-border"}`}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      const next = { ...engine.meta, skin: id };
                      engine.setMeta(next); saveMeta(next); setToast(`Equipped · ${sk?.name || id}`); syncHud();
                    }}
                  >
                    {(sk?.name || id).replace(/ M$/, "").slice(0, 14)}
                  </button>
                );
              })}
              {armoryOwnedMale(engine.meta).length === 0 && (
                <span className="text-[10px] text-muted">Unlock male pilots in Shop</span>
              )}
            </div>
            <button
              type="button"
              className="mt-2 min-h-9 w-full rounded-xl bg-slate-700/50 py-1.5 text-[10px] font-bold text-slate-100 ring-1 ring-slate-500/40"
              onClick={() => {
                const res = claimMaleStreetLadder(engine.meta);
                engine.setMeta(res.meta); saveMeta(res.meta); setToast(res.toast); if (res.ok) sfx.coin(); syncHud();
              }}
            >
              CLAIM STREET PHANTOM (FREE)
            </button>
            <button
              type="button"
              className="mt-2 min-h-9 w-full rounded-xl bg-violet-700/40 py-1.5 text-[10px] font-bold text-violet-50 ring-1 ring-violet-400/40"
              onClick={() => {
                unlockAudio(); sfx.coin();
                const res = buyTokenTrail(engine.meta);
                if (res.ok) {
                  engine.setMeta(res.meta); saveMeta(res.meta);
                  setToast(res.toast); syncHud();
                } else setToast(res.toast);
              }}
            >
              ◆T SINK · CYBER TRAIL ({TOKEN_TRAIL_COST} tokens)
            </button>
            <div className="mt-3 text-[9px] font-black tracking-wider text-violet-200">KINETIC COSMETICS · ◆T SINKS</div>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              {(Object.keys(KINETIC_SINKS) as KineticSinkId[]).map((id) => {
                const d = KINETIC_SINKS[id];
                const owned = (engine.meta.kineticCosmetics || []).includes(id);
                const on = engine.meta.kineticActive === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className="flex min-h-10 items-center justify-between rounded-xl px-2.5 text-left ring-1"
                    style={{
                      background: on ? d.color + "33" : "rgba(0,0,0,0.25)",
                      borderColor: on ? d.color : "rgba(255,255,255,0.08)",
                    }}
                    onClick={() => {
                      unlockAudio(); sfx.coin();
                      const res = buyKineticSink(engine.meta, id);
                      engine.setMeta(res.meta);
                      saveMeta(res.meta);
                      if (res.ok) engine.energyState = res.energy;
                      setToast(res.toast);
                      syncHud();
                    }}
                  >
                    <div>
                      <div className="text-[10px] font-black" style={{ color: d.color }}>{d.name}</div>
                      <div className="text-[8px] text-muted">{d.blurb}</div>
                    </div>
                    <span className="text-[9px] font-black text-violet-100">
                      {on ? "ON" : owned ? "EQUIP" : `◆${d.cost}`}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <div className="mb-1 text-[8px] font-bold text-muted">TRAIL AURA</div>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(TRAIL_AURAS) as TrailAuraId[]).map((id) => {
                    const a = TRAIL_AURAS[id];
                    const unlocked = isTrailAuraUnlocked(engine.meta, id);
                    const on = (engine.meta.trailAura || "default") === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!unlocked}
                        className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${on ? "ring-2" : "opacity-80"} ${unlocked ? "" : "opacity-40"}`}
                        style={{ background: a.color + "33", color: a.color, outlineColor: a.color }}
                        onClick={() => {
                          if (!unlocked) return;
                          const next = { ...engine.meta, trailAura: id };
                          engine.setMeta(next); saveMeta(next); setToast(`Trail · ${a.label}`); syncHud();
                        }}
                      >
                        {a.label.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="mb-1 text-[8px] font-bold text-muted">VICTORY POSE</div>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(VICTORY_POSES) as VictoryPoseId[]).map((id) => {
                    const p = VICTORY_POSES[id];
                    const on = (engine.meta.victoryPose || "salute") === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`rounded px-1.5 py-0.5 text-[10px] ${on ? "bg-amber-500/30 ring-1 ring-amber-400" : "bg-bg ring-1 ring-border"}`}
                        onClick={() => {
                          const res = buyVictoryPose(engine.meta, id);
                          engine.setMeta(res.meta); saveMeta(res.meta); setToast(res.toast); syncHud();
                        }}
                      >
                        {p.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <div className="mb-1 text-[8px] font-bold text-muted">HELM</div>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(HELM_STYLES) as HelmStyleId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${(engine.meta.helmStyle || "none") === id ? "bg-cyan-500/30 text-cyan-100" : "bg-bg text-muted"} ring-1 ring-border`}
                      onClick={() => {
                        const next = { ...engine.meta, helmStyle: id };
                        engine.setMeta(next); saveMeta(next); setToast(`Helm · ${HELM_STYLES[id].label}`); syncHud();
                      }}
                    >
                      {HELM_STYLES[id].label.split(" ").pop()}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 text-[8px] font-bold text-muted">HAIR</div>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(HAIR_STYLES) as HairStyleId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${(engine.meta.hairStyle || "default") === id ? "bg-cyan-500/30 text-cyan-100" : "bg-bg text-muted"} ring-1 ring-border`}
                      onClick={() => {
                        const next = { ...engine.meta, hairStyle: id };
                        engine.setMeta(next); saveMeta(next); setToast(`Hair · ${HAIR_STYLES[id].label}`); syncHud();
                      }}
                    >
                      {HAIR_STYLES[id].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-2">
              <div className="mb-1 text-[8px] font-bold text-muted">SHARE FRAME</div>
              <div className="flex gap-1">
                {(["tactical", "fashion", "prestige"] as ShareVariantId[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`min-h-8 flex-1 rounded-lg text-[8px] font-bold uppercase ${(engine.meta.shareVariant || "tactical") === v ? "bg-cyan-600 text-white" : "bg-bg text-muted ring-1 ring-border"}`}
                    onClick={() => {
                      const next = { ...engine.meta, shareVariant: v };
                      engine.setMeta(next); saveMeta(next); setToast(`Share · ${v}`); syncHud();
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <details className="mx-4 mb-3 rounded-2xl bg-surface/80 p-3 ring-1 ring-border">
            <summary className="cursor-pointer text-[10px] font-bold tracking-wider text-muted">DEVICE MON PROOF (soft launch)</summary>
            <ul className="mt-2 space-y-1 text-left text-[10px] text-fg/80">
              {MON_PROOF_CHECKLIST.map((c) => (
                <li key={c.id}>☐ {c.label}</li>
              ))}
            </ul>
          </details>

          <div className="mx-4 mb-3 flex items-center gap-3 rounded-2xl bg-surface p-3 ring-1 ring-border">
            <div className="shop-stage shop-stage-glow flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl">
              {(() => {
                try {
                  ensureCharAtlas();
                  const g = SKINS[hud.skin]?.gender === "female" ? "female" : "male";
                  const c = getCharCanvas(g === "female" ? "hero_female" : "hero", turntableFrame);
                  if (!c) return null;
                  return (
                    <img
                      src={c.toDataURL("image/png")}
                      alt="Pilot"
                      className="h-16 w-16"
                      style={{ imageRendering: "pixelated" }}
                    />
                  );
                } catch {
                  return null;
                }
              })()}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="title-section">PILOT TURNTABLE</div>
              <div className="font-display text-sm font-bold text-fg">
                {(hud.skin || "pilot").replace(/_/g, " ")}
              </div>
              <div className="text-[10px] text-muted">Idle cycle · equip skins in Shop</div>
              <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] text-muted">
                  {hangarIdentityCopy().statsLabel}
                </span>
                <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-100/80">
                  soft ATK R{Math.min(6, hud.upgrades.atk)}
                </span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] text-emerald-100/80">
                  soft HP R{Math.min(6, hud.upgrades.hp)}
                </span>
              </div>
            </div>
          </div>
                    <div className="mx-4 mb-3 rounded-2xl bg-surface p-3 ring-1 ring-border">
            <div className="title-section">WEAPON MASTERY</div>
            <div className="mt-1 font-display text-sm font-bold text-fg">
              {weaponMasteryLabel(hud.weapon, (engine.meta.weaponMastery ?? {})[hud.weapon] ?? 0)}
            </div>
            {(() => {
              const xp = (engine.meta.weaponMastery ?? {})[hud.weapon] ?? 0;
              const info = xpToNext(xp);
              return (
                <div className="mt-2">
                  <div className="h-2 overflow-hidden rounded-full bg-black/40">
                    <div className="h-full bg-accent" style={{ width: `${Math.round(info.pct * 100)}%` }} />
                  </div>
                  <div className="mt-1 text-[10px] text-muted">
                    M{info.level}/5 · {info.need ? `${info.have}/${info.need} XP` : "MAX"}
                  </div>
                </div>
              );
            })()}
            <div className="mt-3 title-section">RELIC VAULT · {hud.relicCount}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {(engine.meta.relics ?? []).length === 0 ? (
                <span className="text-[10px] text-muted">Beat bosses to claim relics</span>
              ) : (
                (engine.meta.relics ?? []).map((id) => {
                  const r = RELIC_DEFS[id as keyof typeof RELIC_DEFS];
                  return (
                    <span
                      key={id}
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold ring-1"
                      style={{ color: r?.color, borderColor: r?.color }}
                    >
                      {r?.name ?? id}
                    </span>
                  );
                })
              )}
            </div>
            <div className="mt-3 title-section">LOADOUT BIAS</div>
            <div className="mt-1 flex gap-1">
              {DEFAULT_LOADOUTS.map((lo, i) => (
                <button
                  key={lo.name}
                  type="button"
                  className={`flex-1 rounded-lg py-1.5 text-[10px] font-bold ring-1 ${
                    (engine.meta.loadoutSlot ?? 0) === i
                      ? "bg-accent/30 text-accent ring-accent"
                      : "bg-surface-2 text-muted ring-border"
                  }`}
                  onClick={() => {
                    engine.meta = { ...engine.meta, loadoutSlot: i };
                    saveMeta(engine.meta);
                    syncHud();
                  }}
                >
                  {lo.name}
                </button>
              ))}
            </div>
          </div>
<div className="flex-1 space-y-2 overflow-y-auto px-4 pb-8">
            {(Object.keys(UPGRADE_DEFS) as UpgradeKey[]).map((key) => {
              const def = UPGRADE_DEFS[key];
              const rank = hud.upgrades[key];
              const cost = upgradeCost(key, rank);
              const maxed = rank >= UPGRADE_MAX;
              return (
                <div
                  key={key}
                  className="flex items-center gap-3 rounded-2xl bg-surface p-3 ring-1 ring-border"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-2 font-display text-sm font-bold text-accent">
                    {rank}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-bold">
                      {def.name}
                    </div>
                    <div className="text-xs text-muted">
                      {def.desc}
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${(rank / UPGRADE_MAX) * 100}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={maxed}
                    className="min-h-11 shrink-0 rounded-xl bg-primary/90 px-3 py-2 text-xs font-bold disabled:bg-surface-2 disabled:text-muted"
                    onClick={() => doUpgrade(key)}
                  >
                    {maxed ? "MAX" : `₿ ${cost}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI soft-launch dashboard */}
      {showKpi && (
        <div className="absolute inset-x-3 bottom-24 z-[70] rounded-2xl bg-slate-950/95 p-3 text-left ring-1 ring-cyan-400/40">
          <div className="text-[9px] font-black tracking-wider text-cyan-300">SOFT COUNTRY KPI · {SOFT_COUNTRY.markets.join(" / ")}</div>
          <div className="mt-1 text-[9px] font-bold text-amber-200">{firebaseKpiStatus().line}</div>
          <div className="mt-1 text-[9px] text-emerald-200/90">
            GA4 custom · {ga4SetupChecklist().events} events · {ga4SetupChecklist().conversions.length} conversions
          </div>
          <div className="mt-1 text-[9px] text-pink-200/90">
            Audiences · {audienceSetupChecklist().total} recipes · in:{" "}
            {evaluateAudienceMembership().members.slice(0, 5).join(", ") || "—"}
          </div>
          <pre className="mt-1 whitespace-pre-wrap text-[10px] text-cyan-50/90">{softKpiDevPanel()}</pre>
          <pre className="mt-1 whitespace-pre-wrap text-[10px] text-amber-100/90">{monFunnelDevPanel()}</pre>
          <div className="mt-1 text-[8px] text-muted">{SOFT_LAUNCH.codename} · {SOFT_LAUNCH.watchDays}d watch</div>
          <button
            type="button"
            className="mt-2 min-h-9 w-full rounded-lg bg-cyan-500/30 text-[10px] font-black text-cyan-50 ring-1 ring-cyan-300/40"
            onClick={() => {
              void pushKpiSnapshotToFirebase("manual_panel");
              void syncGa4Audiences("manual_panel");
              setToast("KPI + audiences → Firebase");
            }}
          >
            PUSH KPI SNAPSHOT TO FIREBASE
          </button>
        </div>
      )}
      {showKpi && kpiSnap && (
        <div className="absolute inset-0 z-[95] flex items-end justify-center bg-black/70 px-4 pb-8 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-surface p-5 ring-1 ring-cyan-400/40">
            <div className="title-section">SOFT-LAUNCH KPI</div>
            <div className="title-modal mt-1">Retention funnel</div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-left text-xs">
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">Runs</div>
                <div className="font-display text-xl font-bold">{kpiSnap.runs}</div>
              </div>
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">Boss reach S1</div>
                <div className={`font-display text-xl font-bold ${kpiSnap.gates.bossReachOk ? "text-emerald-300" : "text-rose-300"}`}>
                  {Math.round(kpiSnap.bossReachS1Rate * 100)}%
                </div>
              </div>
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">Draft / run</div>
                <div className="font-display text-xl font-bold">{kpiSnap.draftRate.toFixed(2)}</div>
              </div>
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">Revive rate</div>
                <div className="font-display text-xl font-bold">{Math.round(kpiSnap.deathReviveRate * 100)}%</div>
              </div>
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">Session avg</div>
                <div className="font-display text-xl font-bold">{kpiSnap.sessionMinAvg.toFixed(1)}m</div>
              </div>
              <div className="rounded-xl bg-black/30 p-2">
                <div className="text-muted">D1 / D7 events</div>
                <div className="font-display text-xl font-bold">
                  {kpiSnap.day1Returns} / {kpiSnap.day7Returns}
                </div>
              </div>
            </div>
            {(() => {
              const ua = getUaRetentionReport();
              return (
                <div className="mt-3 rounded-2xl bg-cyan-500/10 p-3 ring-1 ring-cyan-400/30">
                  <div className="title-section">UA RETENTION</div>
                  <div className="mt-1 grid grid-cols-2 gap-2 text-xs">
                    <div>D1 rate <b className={ua.gates.d1Ok ? "text-emerald-300" : "text-rose-300"}>{Math.round(ua.d1Rate * 100)}%</b></div>
                    <div>D7 rate <b className={ua.gates.d7Ok === false ? "text-rose-300" : "text-emerald-300"}>{Math.round(ua.d7Rate * 100)}%</b></div>
                    <div>Soft UA <b className={ua.gates.readyForSoftUa ? "text-emerald-300" : "text-amber-300"}>{ua.gates.readyForSoftUa ? "GO" : "HOLD"}</b></div>
                    <div>Returns <b>{ua.returnDayCount}d</b></div>
                  </div>
                  <p className="mt-2 text-[10px] text-muted">{ua.line}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="min-h-9 flex-1 rounded-lg bg-white/10 text-[10px] font-bold" onClick={() => { simulateUaReturn(1); setKpiSnap(getKpiSnapshot()); setToast("Simulated D1 return"); emitUaSnapshot(); }}>Sim D1</button>
                    <button type="button" className="min-h-9 flex-1 rounded-lg bg-white/10 text-[10px] font-bold" onClick={() => { simulateUaReturn(7); setKpiSnap(getKpiSnapshot()); setToast("Simulated D7 return"); emitUaSnapshot(); }}>Sim D7</button>
                  </div>
                </div>
              );
            })()}
            <p className="mt-3 text-[10px] leading-relaxed text-muted">{kpiSnap.line}</p>
            <p className="mt-1 text-[10px] text-muted">
              {(() => {
                  const fg = loadFairGreed();
                  const bias = monOfferBias(fg);
                  return (
                    <div className="mb-2 rounded-xl bg-surface p-2 text-[9px] ring-1 ring-border">
                      <div className="font-black tracking-wider text-muted">FAIR-GREED MON</div>
                      <div className="mt-0.5 text-fg">Fair {Math.round(fg.fair)} · Greed {Math.round(fg.greed)} · {bias}</div>
                      <div className="text-muted">Hard IAP only when Fair≥35 & Greed≥25 (tilt-safe)</div>
                    </div>
                  );
                })()}
                Gates: boss≥35% · session 3–8m · measure before paid UA · device mon for scale
            </p>
            <button
              type="button"
              className="mt-4 min-h-11 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-bg"
              onClick={() => setShowKpi(false)}
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      {/* P2 Daily streak celebration */}
      {streakParty && (
        <div className="absolute inset-0 z-[90] flex items-center justify-center bg-black/60 px-6 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-amber-500/30 via-surface to-surface p-6 text-center ring-2 ring-gold/50 shadow-[0_0_48px_rgba(255,209,102,0.35)]">
            <div className="title-section title-section-gold">DAILY STREAK</div>
            <div className="mt-2 font-display text-5xl font-extrabold text-gold message-pop">
              ×{streakParty.streak}
            </div>
            <div className="mt-1 text-sm font-bold text-fg">
              {streakParty.milestone
                ? `Day-${streakParty.milestone} CHEST unlocked`
                : "Day streak · keep it alive"}
            </div>
            <div className="mt-4 font-display text-2xl font-extrabold text-white">
              +{streakParty.reward} ₿
            </div>
            {(streakParty.gems > 0 || streakParty.medkits > 0) && (
              <div className="mt-1 text-sm font-bold text-cyan-200">
                {streakParty.gems > 0 ? `+${streakParty.gems} ◆  ` : ""}
                {streakParty.medkits > 0 ? `+${streakParty.medkits} med` : ""}
              </div>
            )}
            <div className="mt-1 text-xs text-muted">
              {streakParty.milestone === 7
                ? "Mega chest · big BP XP"
                : streakParty.milestone === 3
                  ? "Mid-week chest · keep going to Day 7"
                  : "+20 BP XP banked"}
            </div>
            <div className="mx-auto mt-4 flex justify-center gap-1">
              {Array.from({ length: Math.min(10, streakParty.streak) }).map((_, i) => (
                <span
                  key={i}
                  className="inline-block h-2 w-2 rounded-full bg-gold"
                  style={{ animationDelay: `${i * 60}ms` }}
                />
              ))}
            </div>
            <button
                type="button"
                className="mb-2 min-h-10 w-full rounded-xl bg-white/10 text-xs font-bold text-white ring-1 ring-white/20"
                onClick={async () => {
                  const text = buildShareCard({
                    stage: hud.stage,
                    kills: hud.killCount,
                    grade: hud.runGrade,
                    killer: hud.deathKiller,
                    mode: hud.runMode,
                  });
                  const r = await shareOrCopy(text);
                  setShareHint(r === "shared" ? "Shared!" : r === "copied" ? "Copied link text" : "Share failed");
                  setToast(r === "failed" ? "Share unavailable" : "Thanks for sharing!");
                }}
              >
                SHARE RUN ↗
              </button>
              {shareHint && <p className="mb-1 text-center text-[10px] text-muted">{shareHint}</p>}
              <button
              type="button"
              className="mt-5 min-h-12 w-full rounded-xl bg-gold py-3 font-display text-sm font-extrabold text-bg active:scale-[0.98]"
              onClick={() => {
                setStreakParty(null);
                sfx.click();
              }}
            >
              NICE · CONTINUE
            </button>
          </div>
        </div>
      )}

      {/* P2 Skin equip preview */}
      {skinPreview && (
        <div className="pointer-events-none absolute inset-0 z-[85] flex items-center justify-center">
          <div className="message-pop flex flex-col items-center rounded-3xl bg-black/75 px-8 py-6 ring-2 ring-accent/50 backdrop-blur-md">
            <img
              src={skinPreview.url}
              alt={skinPreview.name}
              className="h-28 w-28 rounded-2xl object-cover ring-2 ring-white/30"
              style={{ imageRendering: "pixelated" }}
            />
            <div className="mt-3 font-display text-lg font-extrabold text-white">
              {skinPreview.name}
            </div>
            <div className="text-[11px] font-bold tracking-wider text-accent">EQUIPPED</div>
          </div>
        </div>
      )}

      {/* SHOP v2 — home-aligned polish */}
      {screen === "shop" && (
        <div className="absolute inset-0 z-30 flex flex-col bg-bg">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(61,217,212,0.12),transparent_50%)]" />
          <header className="relative z-[1] flex items-center justify-between gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <button
              type="button"
              className="flex min-h-11 items-center gap-1 rounded-xl bg-surface px-3 text-sm font-bold text-muted ring-1 ring-border active:scale-95"
              onClick={() => {
                setScreen("home");
                // resume home ftue after shop peek
                if (homeFtueStep === "shop") {
                  setHomeFtueStep("play");
                }
              }}
            >
              ← Home
            </button>
            <div className="text-center">
              <div className="title-screen leading-none">SHOP</div>
              <div className="mt-0.5 text-[10px] font-bold text-muted">Fair prices · no gacha</div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <div className="rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-gold ring-1 ring-border">
                ₿ {hud.bankCoins}
              </div>
              <div className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-bold text-accent ring-1 ring-border">
                ◆ {engine.meta.gems ?? 0}
              </div>
            </div>
          </header>

            {/* P0 DESIRE-SHOP-SLICE */}
            <div className="relative z-[1] mx-3 mb-2 rounded-2xl bg-gradient-to-br from-fuchsia-950/50 to-black/40 p-2.5 ring-1 ring-fuchsia-400/30">
              <div className="text-[8px] font-black tracking-[0.2em] text-fuchsia-300">DESIRE · MUST-HAVE</div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {desireShopSlice(shopGender === "female" || (shopGender !== "male" && (engine.meta as { gender?: string }).gender === "female") ? "female" : "male").map((d) => (
                  <div key={d.id} className="rounded-xl bg-black/40 p-2 ring-1 ring-white/10">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[8px] font-black" style={{ color: d.accent }}>{d.tag}</span>
                      <span className="text-[8px] font-bold text-white/50">{d.priceLabel}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-black text-fg">{d.name}</div>
                    <div className="text-[9px] leading-snug text-muted">{d.blurb}</div>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 text-center text-[9px] font-bold text-emerald-200/90">{fairChip().label} · {fairChip().sub}</div>
            </div>

          {/* Main tabs + icons */}
          <div className="relative z-[1] mx-4 mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1 ring-1 ring-border">
            {([
              ["skins", "SKINS", ShoppingBag],
              ["weapons", "GUNS", Swords],
              ["iap", "STORE", Trophy],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  shopTab === id ? "bg-accent text-bg shadow-md" : "text-muted"
                }`}
                onClick={() => setShopTab(id)}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                {label}
              </button>
            ))}
          </div>
          {shopTab === "skins" && (
            <div className="relative z-[1] mx-4 mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-bg/80 p-1 ring-1 ring-border">
              {([
                ["female", "♀ Female", "bg-pink-500 text-white"],
                ["male", "♂ Male", "bg-cyan-600 text-white"],
                ["all", "All", "bg-primary text-fg"],
              ] as const).map(([id, label, activeCls]) => (
                <button
                  key={id}
                  type="button"
                  className={`min-h-10 rounded-xl text-[11px] font-extrabold ${
                    shopGender === id ? activeCls : "text-muted"
                  }`}
                  onClick={() => { setShopGender(id); saveShopGenderPref(id); }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <p className="relative z-[1] px-4 py-2 text-center text-[11px] font-semibold text-muted">
            {shopTab === "skins"
              ? "Pilots are cosmetics — equip updates combat look"
              : shopTab === "weapons"
                ? "Each gun has unique feel · power soft-capped"
                : "IAP packs · sandbox on web · real on device"}
          </p>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-8">
          
          <div className="mx-3 mb-2 rounded-2xl bg-amber-950/40 p-3 ring-1 ring-amber-400/35">
            <div className="flex items-center justify-between">
              <div className={`rounded px-1.5 py-0.5 text-[9px] font-black tracking-widest ring-1 ${priceBadge("iap").cls}`}>{localPack.badge}</div>
              <div className="text-[12px] font-black text-gold">{localPack.priceLabel}</div>
            </div>
            <div className="mt-0.5 text-[12px] font-bold text-fg">{localPack.title}</div>
            <div className="text-[10px] text-muted">{localPack.value}</div>
            <ul className="mt-1 space-y-0.5 text-[9px] text-white/65">
              {localPack.bullets.map((b) => (
                <li key={b}>· {b}</li>
              ))}
            </ul>
          </div>

          
          {/* ART-STORE Fashion Turntable + Cast */}
          <div className="mx-3 mb-2 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 to-fuchsia-950/40 ring-2 ring-accent/35">
            <div className="flex items-center justify-between px-3 pt-2">
              <div className="text-[9px] font-black tracking-[0.2em] text-accent">FASHION TURNTABLE · {ART_STORE.version}</div>
              <div className="text-[8px] font-bold text-muted">{turntableFrame.toUpperCase()}</div>
            </div>
            <div className="flex items-end justify-center gap-3 px-3 pb-2 pt-1">
              <img
                src={fashionDropHeroUrl("male", turntableFrame)}
                alt="Male pilot"
                className="h-28 w-auto object-contain drop-shadow-[0_0_12px_rgba(61,217,212,0.45)]"
                draggable={false}
              />
              <img
                src={fashionDropHeroUrl("female", turntableFrame)}
                alt="Female pilot"
                className="h-32 w-auto object-contain drop-shadow-[0_0_14px_rgba(232,93,140,0.5)]"
                draggable={false}
              />
            </div>
            <div className="flex gap-1 overflow-x-auto px-2 pb-2">
              {ENEMY_CAST_ORDER.slice(0, 6).map((k) => (
                <div key={k} className="flex min-w-[3.2rem] flex-col items-center rounded-lg bg-black/35 p-1 ring-1 ring-white/10">
                  <img src={fashionDropEnemyUrl(k, turntableFrame === "shoot" ? "shoot" : turntableFrame.startsWith("walk") ? "walk0" : "idle")} alt={k} className="h-10 w-10 object-contain" draggable={false} />
                  <div className="text-[7px] font-bold capitalize text-muted">{k}</div>
                </div>
              ))}
            </div>
          </div>

          {/* B Shop Featured Look */}
          <div className="mx-3 mb-2 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-950/60 to-fuchsia-950/50 ring-2 ring-cyan-400/30">
            <div className="flex items-center gap-3 p-3">
              <div className="relative h-20 w-20 shrink-0">
                <img src={FEMALE_RUNWAY.featuredMale} alt="" className="absolute left-0 top-0 h-16 w-12 object-contain drop-shadow-lg" draggable={false} />
                <img src={FEMALE_RUNWAY.featuredFemale} alt="" className="absolute right-0 bottom-0 h-16 w-12 object-contain drop-shadow-lg" draggable={false} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-black tracking-[0.2em] text-cyan-300">{FEMALE_RUNWAY.title}</div>
                <div className="text-[12px] font-bold text-fg">{FEMALE_RUNWAY.blurb}</div>
                <div className="mt-1 text-[10px] text-muted">{FEMALE_RUNWAY.softRoseHint} · Looks ≠ Power</div>
              </div>
            </div>
          </div>

{/* Growth #2 weekly runway */}
            {(() => {
              const w = currentRunwayWeek();
              const saved = loadRunway();
              const sameWeek = saved?.weekKey === w.weekKey;
              return (
                <div className="mb-3 rounded-2xl bg-gradient-to-r from-pink-950/50 to-cyan-950/40 p-3 ring-1 ring-primary/35">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[9px] font-black tracking-[0.2em] text-primary">FASHION RUNWAY LIVE</div>
                      <div className="font-display text-sm font-black text-fg">{w.theme}</div>
                      <div className="text-[10px] text-muted">{w.desc} · +{w.bonusGems}◆</div>
                    </div>
                    <div className="text-[9px] font-bold text-cyan-200">{w.weekKey}</div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      className="min-h-10 flex-1 rounded-xl bg-primary/90 text-[11px] font-extrabold text-white active:scale-95"
                      onClick={() => {
                        unlockAudio();
                        const skin = engine.meta.skin;
                        submitRunwayLook(skin);
                        const url = paintRunwayCard({
                          skinId: skin,
                          skinName: skinDisplayName(skin),
                          theme: w.theme,
                          weekKey: w.weekKey,
                        });
                        setRunwayCardUrl(url);
                        setToast(`Runway · ${w.theme}`);
                      }}
                    >
                      {sameWeek && saved?.submitted ? "UPDATE LOOK" : "ENTER LOOK"}
                    </button>
                    <button
                      type="button"
                      className="min-h-10 flex-1 rounded-xl bg-gold/20 text-[11px] font-extrabold text-gold ring-1 ring-gold/40 active:scale-95"
                      onClick={() => {
                        unlockAudio();
                        const r = claimRunwayBonus(engine.meta);
                        if (r.ok) {
                          engine.setMeta(r.meta);
                          setToast(`Runway bonus +${r.gems}◆`);
                          syncHud();
                        } else setToast("Submit a look first");
                      }}
                    >
                      CLAIM +{w.bonusGems}◆
                    </button>
                  </div>
                </div>
              );
            })()}

            {shopTab === "skins" && (
              <div className="shop-featured shop-stage shop-stage-glow shop-lust mb-3 overflow-hidden rounded-3xl p-0 ring-2 ring-gold/50 shadow-[0_0_40px_rgba(255,209,102,0.25)]">
                {(() => {
                  const id = featuredSkinId as import("./types").SkinId;
                  const sk = SKIN_DEFS[id];
                  if (!sk) return null;
                  const owned = hud.unlockedSkins.includes(id);
                  const active = hud.skin === id;
                  return (
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-900/40 via-transparent to-cyan-900/30" />
                      <div className="relative flex flex-col items-center gap-3 p-4 sm:flex-row sm:items-end">
                        <div className="shop-featured-art shop-lust-idle relative h-40 w-40 shrink-0 overflow-hidden rounded-[1.5rem] ring-2 ring-white/30 shadow-[0_0_32px_rgba(255,45,149,0.35)]">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          <img
                            src={getSkinShopArt(id)}
                            alt={sk.name}
                            className="h-full w-full object-cover object-top"
                            style={{ imageRendering: "pixelated" }}
                            draggable={false}
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-rose-500/90 px-2 py-0.5 text-[9px] font-extrabold text-white">
                            SAME AS COMBAT
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 text-center sm:text-left">
                          <div className="text-[10px] font-extrabold tracking-[0.16em] text-gold">COMBAT LOOK · IN GAME</div>
                          <div className="title-modal mt-1">{sk.name}</div>
                          <div className="mt-1 text-sm font-semibold text-white/85">{sk.blurb}</div>
                          <div className="mt-1 text-xs font-bold text-gold">
                            {owned ? "In hangar" : skinPriceLabel(sk)} · {sk.gender === "female" ? "♀ Pilot" : "♂ Pilot"}
                          </div>
                          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <button
                              type="button"
                              className="shop-btn min-h-11 rounded-xl bg-gold px-5 py-2.5 text-xs font-extrabold text-bg shadow-[0_0_20px_rgba(255,209,102,0.4)] active:scale-[0.98]"
                              onClick={() => void doSkin(id)}
                            >
                              {active ? "✓ EQUIPPED" : owned ? "EQUIP PREVIEW" : sk.currency === "iap" ? "UNLOCK $" : "GET LOOK"}
                            </button>
                            <button
                              type="button"
                              className="min-h-11 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/25"
                              onClick={() => {
                                setTryOnSkin(id);
                                applySkinVisuals(id);
                                sfx.click();
                              }}
                            >
                              TRY ON
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
            {shopTab === "weapons" && (
            <div>
              
            
              <div className="title-section mb-2">WEAPONS · BY TIER</div>
              <div className="space-y-2">
                {ALL_WEAPON_IDS.map((id) => {
                  const def = WEAPON_DEFS[id];
                  const w = WEAPONS[id];
                  const owned = (hud.unlockedWeapons ?? ["pulse_rail"]).includes(id);
                  const stageLocked = !owned && hud.bestStage < def.unlockStageHint;
                  const active = hud.weapon === id;
                  const stars = weaponPowerStars(def.cost);
                  return (
                    <div
                      key={id}
                      className={`shop-card flex items-center gap-3 rounded-2xl bg-gradient-to-r from-surface via-surface to-surface-2/80 p-3 ring-1 ${
                        active
                          ? "ring-accent/70 shadow-[0_0_24px_rgba(45,226,230,0.15)]"
                          : "ring-border/80 hover:ring-accent/40"
                      }`}
                      style={
                        {
                          ["--shop-glow" as string]: def.color,
                        } as React.CSSProperties
                      }
                    >
                      <div
                        className="shop-card-art shop-stage relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl ring-2"
                        style={{
                          borderColor: def.color,
                          boxShadow: `0 0 20px ${def.color}55, inset 0 0 0 1px rgba(255,255,255,0.08)`,
                        }}
                      >
                        <img
                          src={getWeaponShopArt(id)}
                          alt={def.name}
                          className="relative z-[1] h-full w-full object-contain p-1"
                          draggable={false}
                          onError={(e) => {
                            const el = e.currentTarget;
                            const fallback = getWeaponIconDataUrl(id, 128);
                            if (fallback) el.src = fallback;
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent"
                        />
                        <div
                          className="absolute bottom-1 left-1 rounded px-1 text-[8px] font-extrabold tracking-wide text-white/95"
                          style={{ background: `${def.color}cc` }}
                        >
                          T{def.power}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-sm font-bold">{def.name}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[9px] font-bold text-gold">
                            T{def.power}
                          </span>
                        </div>
                        <div className="mt-0.5 flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span
                              key={i}
                              className="inline-block h-1.5 w-1.5 rounded-full"
                              style={{ background: i < stars ? def.color : "#2a3344" }}
                            />
                          ))}
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted">{def.blurb}</div>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {(() => {
                            const m = shopWeaponModeLine(id);
                            return (
                              <span
                                className="rounded-md px-1.5 py-0.5 text-[9px] font-black tracking-wide text-slate-900"
                                style={{ background: m.color }}
                              >
                                MODE · {m.verb}
                              </span>
                            );
                          })()}
                          {def.traits.map((t) => (
                            <span
                              key={t}
                              className="rounded-md px-1.5 py-0.5 text-[9px] font-semibold"
                              style={{ background: `${def.color}22`, color: def.color }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <div className="mt-0.5 text-[10px] font-semibold" style={{ color: def.color }}>
                          {shopWeaponModeLine(id).tag} · {shopWeaponModeLine(id).desire}
                        </div>
                        <div className="mt-0.5 text-xs text-gold">
                          {owned ? "Owned" : stageLocked ? `🔒 Stage ${def.unlockStageHint}+` : `₿ ${def.cost}`}
                          {" · "}
                          feel×{(def.dmgMul * (1 + (def.power - 1) * 0.04)).toFixed(2)} · ROF×
                          {def.fireRateMul.toFixed(2)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`shop-btn min-h-11 shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-extrabold shadow-sm ${
                          active
                            ? "bg-success/20 text-success ring-1 ring-success/40"
                            : owned
                              ? "bg-accent text-bg"
                              : "bg-primary text-fg"
                        }`}
                        disabled={stageLocked}
                        onClick={() => doWeapon(id)}
                      >
                        {active ? "EQUIPPED" : owned ? "EQUIP" : "BUY"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            )}
            {shopTab === "iap" && (
            <>
            <div className="mx-1 mb-2 rounded-2xl bg-emerald-950/40 p-2.5 ring-1 ring-emerald-400/30">
              <div className="text-[9px] font-black tracking-wider text-emerald-300">REVENUE LADDER · FAIR ONLY</div>
              <div className="mt-1 space-y-1.5">
                {REVENUE_OFFERS.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-xl bg-black/30 px-2 py-1.5 ring-1 ring-white/10">
                    <div>
                      <div className="text-[11px] font-black text-fg">{o.title}</div>
                      <div className="text-[9px] text-muted">{o.fairTag} · {o.blurb}</div>
                    </div>
                    <div className="text-[11px] font-black" style={{ color: o.accent }}>${o.priceUsd}</div>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 text-[8px] text-muted">Skins never grant ATK/HP · path to $500k–$1M is scale + desire, not P2W</div>
            </div>

            <div>
              <div className="title-section title-section-gold mb-2">STORE · IAP</div>
              <div className="mb-4 space-y-2">
                {/* Weekly featured */}
                {(() => {
                  const w = flashWeeklyOffer();
                  const owned = (engine.meta.unlockedSkins || []).includes(w.skinId);
                  return (
                    <div className="mb-3 rounded-2xl p-3 ring-1" style={{ background: w.accent + "18", borderColor: w.accent + "66" }}>
                      <div className="text-[9px] font-black tracking-wider" style={{ color: w.accent }}>WEEKLY OFFER · {w.daysLeft}d</div>
                      <div className="mt-0.5 font-display text-base font-black text-fg">{w.title}</div>
                      <div className="text-[11px] text-muted">{w.blurb} · {w.priceNote}</div>
                      <button
                        type="button"
                        className="mt-2 min-h-10 w-full rounded-xl text-[11px] font-black text-slate-900"
                        style={{ background: w.accent }}
                        onClick={() => {
                          unlockAudio(); sfx.click();
                          if (owned) {
                            const next = { ...engine.meta, skin: w.skinId };
                            engine.setMeta(next); saveMeta(next); setToast("Equipped weekly look"); syncHud();
                          } else {
                            setShopTab("skins");
                            setTryOnSkin(w.skinId);
                          }
                        }}
                      >
                        {owned ? "EQUIP FEATURED" : "VIEW LOOK"}
                      </button>
                    </div>
                  );
                })()}
                <div className="mb-2 text-[9px] font-bold text-muted">{monHonestFooter()}</div>
                {monLadderSorted(engine.meta).map((lane) => {
                  const p = IAP_CATALOG.find((x) => x.id === lane.productId);
                  if (!p) return null;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="shop-iap flex w-full items-center gap-3 rounded-xl bg-surface p-3 text-left ring-1 ring-gold/30"
                      onClick={async () => {
                        unlockAudio();
                        if (p.id === "starter_pack" && !shouldShowStarter(engine.meta)) {
                          setToast("Clear Boss 1 or 3 runs to unlock Starter");
                          return;
                        }
                        const res = await purchaseProduct(engine.meta, p.id as IapProductId);
                        if (res.ok && res.meta) {
                          engine.setMeta(res.meta);
                          saveMeta(res.meta);
                          syncHud();
                          setToast(`Purchased ${p.title}`);
                        } else {
                          setToast(res.error || "Purchase failed");
                        }
                      }}
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold/20 font-display text-sm font-bold text-gold">
                        ${p.priceUsd}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <div className="font-display text-sm font-bold text-fg">{p.title}</div>
                          {lane.badge && (
                            <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[8px] font-black text-emerald-200">
                              {lane.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted">{p.blurb}</div>
                        <div className="text-[9px] text-muted/80">{lane.fairNote}</div>
                      </div>
                      <div className="text-[10px] font-bold text-gold">BUY</div>
                    </button>
                  );
                })}
              </div>
              <p className="mb-2 text-[10px] font-semibold text-pink-200/90">{duoPackBlurb()}</p>
              <p className="mb-3 text-[10px] text-muted">
                Sandbox IAP on web · StoreKit / Play Billing on native build
              </p>
              <button
                type="button"
                className="mb-3 min-h-11 w-full rounded-xl bg-surface-2 py-2.5 text-xs font-bold text-fg ring-1 ring-border"
                onClick={() => {
                  void (async () => {
                    unlockAudio();
                    sfx.click();
                    try {
                      const r = await restoreStorePurchases(engine.meta);
                      if (r.ok) {
                        engine.meta = r.meta;
                        saveMeta(engine.meta);
                        setToast("Purchases restored");
                      } else {
                        setToast(r.error ?? "Restore unavailable on web");
                      }
                    } catch {
                      setToast("Restore failed");
                    }
                  })();
                }}
              >
                RESTORE PURCHASES
              </button>
            </div>
            </>
            )}
            {shopTab === "skins" && (
            <div>
              <div className="title-section mb-2">
                PILOTS · {shopGender === "female" ? "FEMALE" : shopGender === "male" ? "MALE" : "ALL"}
                </div>
                {(() => {
                  const cards = topDesireCards(engine.meta, 3);
                  if (!cards.length) return null;
                  return (
                    <div className="mb-3 rounded-2xl bg-cyan-950/40 p-2.5 ring-1 ring-cyan-400/30">
                      <div className="mb-1.5 text-[9px] font-black tracking-wider text-cyan-200">FOR YOU · DESIRE GRAPH</div>
                      <div className="flex flex-col gap-1.5">
                        {cards.map((c) => {
                          const def = SKIN_DEFS[c.id];
                          return (
                            <button
                              key={c.id}
                              type="button"
                              className="flex min-h-11 items-center justify-between rounded-xl bg-bg/80 px-2.5 ring-1 ring-border"
                              onClick={() => {
                                unlockAudio(); sfx.click();
                                try {
                                  saveFairGreed(fairGreedOnShopDwell(loadFairGreed(), 2));
                                  emitEnergy(loadEnergyState(), "desire_try");
                                } catch { /* */ }
                                const owned = (engine.meta.unlockedSkins || []).includes(c.id);
                                if (owned) {
                                  const next = { ...engine.meta, skin: c.id };
                                  engine.setMeta(next); saveMeta(next);
                                  setToast(`Equipped · ${def?.name || c.id}`);
                                  syncHud();
                                } else {
                                  // deep-link: open try-on → GET/BUY
                                  setTryOnSkin(c.id);
                                  setToast(`${def?.name || c.id} · ${c.reason}`);
                                }
                              }}
                            >
                              <span className="text-left">
                                <span className="block text-[11px] font-bold text-fg">{def?.name || c.id}</span>
                                <span className="text-[9px] text-muted">{c.reason} · score {c.score.toFixed(2)}</span>
                              </span>
                              <span className="text-[9px] font-black" style={{ color: def?.accent || "#5cf2ff" }}>
                                {(engine.meta.unlockedSkins || []).includes(c.id) ? "EQUIP" : "TRY"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                <div className="hidden">PILOTS · {shopGender === "female" ? "FEMALE" : shopGender === "male" ? "MALE" : "ALL"}
              </div>
              <p className="mb-2 text-[10px] text-muted">
                Free · ₿ · ◆ · $. Cosmetics only — equip updates combat look.
              </p>
              {(["free", "coins", "gems", "iap"] as const).map((lane) => {
                const list = ALL_SKIN_IDS.filter((id) => {
                  if (SKIN_DEFS[id].currency !== lane) return false;
                  if (shopGender === "all") return true;
                  return SKIN_DEFS[id].gender === shopGender;
                });
                if (!list.length) return null;
                const laneLabel =
                  lane === "free"
                    ? "FREE STARTERS"
                    : lane === "coins"
                      ? "COIN SKINS"
                      : lane === "gems"
                        ? "GEM SKINS"
                        : "PREMIUM ($)";
                return (
                  <div key={lane} className="mb-4">
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-muted">{laneLabel}</div>
                    <div className="space-y-2">
                      {list.map((id) => {
                        const sk = SKIN_DEFS[id];
                        const owned = hud.unlockedSkins.includes(id);
                        const active = hud.skin === id;
                        return (
                          <div
                            key={id}
                            className={`shop-card flex items-center gap-3 rounded-2xl bg-surface p-3 ring-1 ${
                              active ? "ring-accent/50" : "ring-border hover:ring-accent/35"
                            }`}
                          >
                            <div
                              className="shop-card-art shop-stage relative h-[4.75rem] w-[4.75rem] shrink-0 overflow-hidden rounded-2xl ring-2"
                              style={{
                                borderColor: sk.color,
                                boxShadow: `0 0 22px ${sk.color}50, inset 0 0 0 1px rgba(255,255,255,0.1)`,
                              }}
                            >
                              <img
                                src={getSkinShopArt(id)}
                                alt={sk.name}
                                className="relative z-[1] h-full w-full object-cover object-top"
                                draggable={false}
                                onError={(e) => {
                                  const el = e.currentTarget;
                                  const fallback = getSkinIconDataUrl(id, 128);
                                  if (fallback) el.src = fallback;
                                }}
                              />
                              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
                              <div className="absolute bottom-1 right-1 rounded bg-black/55 px-1 text-[8px] font-bold text-white/90">
                                {sk.gender === "male" ? "♂" : "♀"}
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-display text-sm font-bold">{sk.name}</span>
                                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[9px] font-bold text-fg/80">
                                  {sk.gender === "male" ? "♂ M" : "♀ F"}
                                </span>
                              </div>
                              <div className="text-[11px] text-muted">{sk.blurb}</div>
                              <div className="text-xs text-gold">
                                {owned ? "Owned" : skinPriceLabel(sk)}
                              </div>
                              <button
                                type="button"
                                className="mt-1 text-[10px] font-bold text-accent underline"
                                onClick={() => setTryOnSkin(id)}
                              >
                                TRY ON
                              </button>
                            </div>
                            <button
                              type="button"
                              className={`shop-btn min-h-11 shrink-0 rounded-xl px-3 py-2 text-xs font-bold ${
                                active
                                  ? "bg-success/20 text-success ring-1 ring-success/40"
                                  : "bg-primary text-fg"
                              }`}
                              onClick={() => void doSkin(id)}
                            >
                              {active ? "EQUIPPED" : owned ? "EQUIP" : sk.currency === "iap" ? "BUY $" : "BUY"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </div>
      )}

      
      
      
      
      {/* Global #1 Return Ribbon */}
      {returnRibbon && screen === "home" && (
        <div className="absolute inset-x-0 top-[max(3.5rem,env(safe-area-inset-top))] z-40 flex justify-center px-3">
          <div
            className="w-full max-w-sm rounded-2xl p-3 ring-2 shadow-xl backdrop-blur-md"
            style={{
              background: "rgba(20,12,40,0.92)",
              borderColor: returnRibbon.accent,
              boxShadow: `0 0 28px ${returnRibbon.accent}55`,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[9px] font-black tracking-[0.2em]" style={{ color: returnRibbon.accent }}>
                  RETURN RIBBON · {returnRibbon.hoursAway}h away
                </div>
                <div className="font-display text-base font-black text-fg">{returnRibbon.title}</div>
                <p className="mt-0.5 text-[12px] text-muted">{returnRibbon.line}</p>
              </div>
              <button
                type="button"
                className="min-h-10 shrink-0 rounded-xl px-3 text-xs font-extrabold text-bg"
                style={{ background: returnRibbon.accent }}
                onClick={() => {
                  markRibbonSeen();
                  setReturnRibbon(null);
                  unlockAudio();
                  sfx.click();
                }}
              >
                I'M READY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Growth #9 Crew Whisper */}
      {showCrewWhisper && crewWhisperLine && screen === "home" && (
        <div className="absolute inset-x-0 bottom-[max(5.5rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
          <div className="w-full max-w-sm rounded-2xl bg-violet-950/95 p-3 ring-2 ring-violet-400/40 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[9px] font-black tracking-[0.2em] text-violet-300">CREW WHISPER</div>
                <div className="text-[11px] font-bold text-violet-100">{crewWhisperLine.from}</div>
                <p className="mt-1 text-[12px] leading-snug text-fg">{crewWhisperLine.line}</p>
              </div>
              <button
                type="button"
                className="min-h-9 shrink-0 rounded-xl bg-white/10 px-3 text-xs font-bold text-fg"
                onClick={() => setShowCrewWhisper(false)}
              >
                GOT IT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Growth #2 Fashion Runway modal card */}
      {runwayCardUrl && (
        <div className="absolute inset-0 z-[56] flex items-end justify-center bg-bg/70 px-4 pb-8 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-surface ring-2 ring-primary/40">
            <div className="bg-gradient-to-r from-primary/30 to-accent/20 px-4 py-2 text-center text-[10px] font-black tracking-[0.2em] text-primary">
              FASHION RUNWAY LIVE
            </div>
            <img src={runwayCardUrl} alt="Runway" className="max-h-80 w-full object-contain bg-black/40" />
            <div className="flex gap-2 p-4">
              <button type="button" className="min-h-11 flex-1 rounded-xl bg-white/10 font-bold text-fg ring-1 ring-border" onClick={() => setRunwayCardUrl(null)}>CLOSE</button>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl bg-primary font-extrabold text-white"
                onClick={async () => {
                  try {
                    const res = await fetch(runwayCardUrl);
                    const blob = await res.blob();
                    const file = new File([blob], "mnemora-runway.png", { type: "image/png" });
                    if (navigator.share) await navigator.share({ title: GAME_IDENTITY.title, text: "My runway look", files: [file] });
                    else { const a = document.createElement("a"); a.href = runwayCardUrl; a.download = "mnemora-runway.png"; a.click(); }
                  } catch { /* */ }
                  setRunwayCardUrl(null);
                }}
              >SHARE LOOK</button>
            </div>
          </div>
        </div>
      )}

      
      
      {museumCardUrl && (
        <div className="absolute inset-0 z-[55] flex items-end justify-center bg-bg/65 px-4 pb-8 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-surface ring-2 ring-rose-400/40">
            <div className="bg-rose-500/20 px-4 py-2 text-center text-[10px] font-black tracking-[0.2em] text-rose-200">MUSEUM OF ALMOST</div>
            <img src={museumCardUrl} alt="Almost" className="max-h-72 w-full object-contain bg-black/40" />
            <button type="button" className="m-4 min-h-11 w-[calc(100%-2rem)] rounded-xl bg-white/10 font-bold text-fg ring-1 ring-border" onClick={() => setMuseumCardUrl(null)}>CLOSE</button>
          </div>
        </div>
      )}

      {/* Global #2 Postcard UA */}
      {postcardUrl && (hud.phase === "summary" || hud.phase === "stage_transition") && (
        <div className="absolute inset-0 z-[54] flex items-end justify-center bg-bg/60 px-4 pb-8 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-surface ring-2 ring-gold/40">
            <div className="bg-gradient-to-r from-gold/30 to-accent/20 px-4 py-2 text-center text-[10px] font-black tracking-[0.2em] text-gold">
              MEMORY POSTCARD
            </div>
            <img src={postcardUrl} alt="Postcard" className="max-h-72 w-full object-contain bg-black/40" />
            <div className="flex gap-2 p-4">
              <button type="button" className="min-h-11 flex-1 rounded-xl bg-white/10 font-bold text-fg ring-1 ring-border" onClick={() => setPostcardUrl(null)}>LATER</button>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl bg-gold font-extrabold text-bg"
                onClick={async () => {
                  unlockAudio();
                  try {
                    const text = postcardShareText({
                      stage: hud.stage,
                      grade: hud.runGrade || "B",
                      kills: hud.killCount,
                    });
                    const res = await fetch(postcardUrl);
                    const blob = await res.blob();
                    const file = new File([blob], "mnemora-postcard.png", { type: "image/png" });
                    if (navigator.share) await navigator.share({ title: GAME_IDENTITY.title, text, files: [file] });
                    else {
                      await navigator.clipboard.writeText(text);
                      setToast("Postcard link copied");
                    }
                  } catch {
                    try {
                      await navigator.clipboard.writeText(postcardShareText({ stage: hud.stage, grade: hud.runGrade || "B", kills: hud.killCount }));
                      setToast("Postcard text copied");
                    } catch { /* */ }
                  }
                  setPostcardUrl(null);
                }}
              >SHARE POSTCARD</button>
            </div>
          </div>
        </div>
      )}

      {/* Top5 #1 Echo Replay Card */}
      {echoReplayUrl && (hud.phase === "summary" || hud.phase === "gameover" || hud.phase === "death_cam") && (
        <div className="absolute inset-0 z-[55] flex items-end justify-center bg-bg/70 px-4 pb-8 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-surface ring-2 ring-accent/40 shadow-[0_0_40px_rgba(61,217,212,0.2)]">
            <div className="bg-gradient-to-r from-accent/30 to-primary/30 px-4 py-2 text-center text-[10px] font-black tracking-[0.2em] text-accent">
              ECHO REPLAY · MEMORY CARD
            </div>
            <img src={echoReplayUrl} alt="Echo Replay" className="max-h-72 w-full object-contain bg-black/40" />
            <p className="px-4 py-2 text-center text-[11px] text-muted">{echoReplayText.split("\n")[1]}</p>
            <div className="flex gap-2 p-4 pt-1">
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl bg-white/10 text-sm font-bold text-fg ring-1 ring-border"
                onClick={() => setEchoReplayUrl(null)}
              >
                CLOSE
              </button>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl bg-accent text-sm font-extrabold text-bg"
                onClick={async () => {
                  unlockAudio();
                  try {
                    const res = await fetch(echoReplayUrl);
                    const blob = await res.blob();
                    const file = new File([blob], "mnemora-echo-replay.png", { type: "image/png" });
                    if (navigator.share) {
                      await navigator.share({ title: GAME_IDENTITY.title, text: echoReplayText, files: [file] });
                    } else {
                      const a = document.createElement("a");
                      a.href = echoReplayUrl;
                      a.download = "mnemora-echo-replay.png";
                      a.click();
                    }
                  } catch {
                    try {
                      await navigator.clipboard.writeText(echoReplayText);
                      setToast("Echo replay copied");
                    } catch { /* */ }
                  }
                  setEchoReplayUrl(null);
                }}
              >
                SHARE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BATTLE PASS — full 20-tier track */}
      
      {/* P1 TRY ON fullscreen */}
      {tryOnSkin && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-end bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 to-bg ring-2 ring-accent/40">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(61,217,212,0.2),transparent_60%)]" />
            <button
              type="button"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/50 px-3 py-1 text-sm font-bold text-white"
              onClick={() => setTryOnSkin(null)}
            >
              ✕
            </button>
            <div className="relative flex flex-col items-center px-6 pb-6 pt-10">
              <div className="text-[10px] font-bold tracking-widest text-accent">TRY ON · COMBAT LOOK</div>
              <img
                src={getSkinShopArt(tryOnSkin)}
                alt={SKIN_DEFS[tryOnSkin]?.name}
                className="mt-3 h-56 w-56 object-contain drop-shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
                draggable={false}
              />
              <div className="mt-2 font-display text-xl font-black text-fg">{SKIN_DEFS[tryOnSkin]?.name}</div>
              <div className="text-sm text-muted">{SKIN_DEFS[tryOnSkin]?.blurb}</div>
              <div className="mt-1 text-xs text-gold">{skinPriceLabel(SKIN_DEFS[tryOnSkin]!)}</div>
              <div className="mt-5 flex w-full gap-2">
                <button
                  type="button"
                  className="min-h-12 flex-1 rounded-2xl bg-white/10 text-sm font-bold text-white ring-1 ring-white/20"
                  onClick={() => setTryOnSkin(null)}
                >
                  CLOSE
                </button>
                <button
                  type="button"
                  className="min-h-12 flex-1 rounded-2xl bg-gold text-sm font-extrabold text-bg"
                  onClick={() => {
                    void doSkin(tryOnSkin);
                    setTryOnSkin(null);
                  }}
                >
                  {hud.unlockedSkins.includes(tryOnSkin) ? "EQUIP" : "GET"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {screen === "bp" && (
        <div className="absolute inset-0 z-30 flex flex-col bg-bg/95 backdrop-blur-md">
          <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <button
              type="button"
              className="min-h-11 rounded-xl px-3 text-sm text-muted"
              onClick={() => setScreen("home")}
            >
              ← Back
            </button>
            <div className="title-screen">SEASON PASS · 30</div>
            <button
              type="button"
              className="min-h-11 rounded-xl px-2 text-xs font-bold text-gold"
              onClick={() => { unlockAudio(); sfx.click(); setScreen("bp"); }}
            >
              CLAIM
            </button>
          </div>
          <div className="px-4 py-3">
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-gold"
                style={{
                  width: `${Math.min(100, (hud.bpXp / Math.max(1, (bpTierFromXp(hud.bpXp) + 1) * 25)) * 100)}%`,
                }}
              />
            </div>
            <p className="mt-2 text-center text-xs text-muted">
              XP {hud.bpXp} · {BP_SEASON_NAME} · Free + Premium skins T10/20/30
            </p>
            <p className="text-center text-[10px] text-white/40">
              {probeNativeMonetization().readyForStore
                ? "Store mon ready"
                : `Gaps: ${probeNativeMonetization().missing.slice(0, 2).join(" · ") || "web preview"}`}
            </p>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-8">
            {BP_TRACK.map((tier) => {
              const unlocked = hud.bpXp >= tier.xpNeed;
              const freeClaimed = (engine.meta.bpClaimedFree ?? []).includes(tier.tier);
              const premClaimed = (engine.meta.bpClaimedPremium ?? []).includes(tier.tier);
              return (
                <div
                  key={tier.tier}
                  className={`flex items-center gap-2 rounded-xl p-3 ring-1 ${
                    unlocked ? "bg-surface ring-accent/30" : "bg-surface/50 ring-border"
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 font-display text-sm font-bold text-gold">
                    {tier.tier}
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-fg">
                      Free: ₿{tier.free.coins ?? 0}
                      {(tier.free.gems ?? 0) > 0 ? ` · ◆${tier.free.gems}` : ""}
                      {(tier.free.medkits ?? 0) > 0 ? ` · ✚${tier.free.medkits}` : ""}
                    </div>
                    <div className="text-muted">
                      Prem: ₿{tier.premium.coins ?? 0}
                      {(tier.premium.gems ?? 0) > 0 ? ` · ◆${tier.premium.gems}` : ""}
                      {tier.premium.skinId ? ` · unlock ${tier.premium.skinId}` : ""}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-muted">
                      {freeClaimed ? "Free ✓" : unlocked ? "Ready" : "🔒"}
                    </span>
                    <span className="text-[10px] text-gold">
                      {premClaimed ? "Prem ✓" : engine.meta.bpPremium ? (unlocked ? "Ready" : "🔒") : "IAP"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="min-h-9 rounded-lg bg-primary px-2 text-[10px] font-bold disabled:opacity-40"
                    disabled={!unlocked}
                    onClick={() => {
                      unlockAudio();
                      const next = claimBattlePassTier(engine.meta, tier.tier);
                      if (next && (next.bankMedkits ?? 0) > (engine.meta.bankMedkits ?? 0)) {
                        showToast(`+medkit · bank ✚${next.bankMedkits}`);
                      }
                      if (!next) showToast("Nothing to claim");
                      else {
                        engine.setMeta(next);
                        sfx.coin();
                        syncHud();
                        showToast(`Tier ${tier.tier} claimed`);
                      }
                    }}
                  >
                    GET
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHAPTER / QUICK HUB MAP */}
      {hud.phase === "chapter_hub" && (
        <div className="absolute inset-0 z-30 flex flex-col bg-bg/80 px-4 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md">
          <div className="text-center">
            <div className="title-section">
              {hud.runMode === "quick" ? "5-MIN RUN" : `CHAPTER ${hud.hubChapter}`}
            </div>
            <div className="title-modal title-modal-lg mt-1">CHOOSE NEXT NODE</div>
            <p className="mt-1 text-xs text-white/60">Clear in order · rest heals · boss ends the map</p>
          </div>
          <div className="mx-auto mt-6 flex w-full max-w-md flex-1 flex-col gap-3 overflow-y-auto pb-8">
            {(hud.hubNodes ?? []).map((n) => (
              <button
                key={n.id}
                type="button"
                disabled={n.locked || n.cleared}
                className={`flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition active:scale-[0.99] disabled:opacity-45 ${
                  n.current ? "bg-surface ring-2" : "bg-surface/70 ring-border"
                }`}
                style={{
                  borderColor: n.current ? n.color : undefined,
                  boxShadow: n.current ? `0 0 24px ${n.color}55` : undefined,
                }}
                onClick={() => {
                  unlockAudio();
                  engine.enterHubNode(n.index);
                  syncHud();
                }}
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl font-display text-sm font-black text-bg"
                  style={{ background: n.color }}
                >
                  {n.kind === "boss" ? "B" : n.index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-bold text-fg">{n.label}</div>
                  <div className="text-xs text-muted">{n.blurb} · stage {n.stage}</div>
                </div>
                <div className="text-xs font-bold" style={{ color: n.color }}>
                  {n.cleared ? "✓" : n.locked ? "🔒" : n.current ? "GO" : "·"}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}



      {/* HOME FTUE coach — first open, ~60s path to PLAY */}
      {canHomeFtue && homeFtueStep &&
        homeFtueStep !== "done" &&
        (screen === "home" || hud.phase === "title") &&
        screen !== "shop" &&
        screen !== "hangar" &&
        screen !== "bp" && (
        <div className="absolute inset-0 z-[45] flex items-end justify-center bg-bg/55 px-4 pb-[max(6.5rem,env(safe-area-inset-bottom))] pt-8 backdrop-blur-[3px] sm:items-center sm:pb-8">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-5 text-center shadow-2xl ring-2 ring-accent/40">
            {(() => {
              const step = homeFtueStep;
              const copy = homeFtueCopy(step);
              const idx = Math.max(0, HOME_FTUE_STEPS.indexOf(step as (typeof HOME_FTUE_STEPS)[number]));
              return (
                <>
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-accent">
                    QUICK START · {idx + 1}/{HOME_FTUE_STEPS.length}
                  </div>
                  <div className="mt-2 flex justify-center gap-1">
                    {HOME_FTUE_STEPS.map((s, i) => (
                      <div
                        key={s}
                        className="h-1.5 w-8 rounded-full"
                        style={{
                          background: i <= idx ? "var(--color-accent, #5cf2ff)" : "rgba(255,255,255,0.12)",
                        }}
                      />
                    ))}
                  </div>
                  <div className="title-modal mt-3 text-xl">{copy.title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{copy.body}</p>
                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      type="button"
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-300 to-cyan-300 font-display text-sm font-extrabold text-slate-900 active:scale-[0.98]"
                      onClick={() => {
                        unlockAudio();
                        sfx.click();
                        const order = HOME_FTUE_STEPS;
                        const i = order.indexOf(step as (typeof order)[number]);
                        if (step === "shop") {
                          setShopTab("skins");
                          setShopGender(loadShopGenderPref(engine.meta));
                          setScreen("shop");
                        }
                        if (step === "play" || i >= order.length - 1) {
                          markHomeFtueDone();
                          setHomeFtueStep(null);
                          if (step === "play") startPlay("standard");
                          return;
                        }
                        setHomeFtueStep(order[i + 1] ?? "play");
                      }}
                    >
                      {copy.cta}
                    </button>
                    <button
                      type="button"
                      className="min-h-11 w-full rounded-xl text-xs font-bold text-muted ring-1 ring-border"
                      onClick={() => {
                        markHomeFtueDone();
                        setHomeFtueStep(null);
                        sfx.click();
                      }}
                    >
                      Skip tutorial
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      
      
      {inRun && hud.phase === "playing" && (hud as { nemesisAlive?: boolean }).nemesisAlive && (
        <div className="pointer-events-none absolute right-3 top-[max(4.5rem,env(safe-area-inset-top))] z-20">
          <div className="rounded-xl bg-violet-500/25 px-2.5 py-1.5 ring-1 ring-violet-300/50 backdrop-blur-md">
            <div className="text-[9px] font-black tracking-wider text-violet-200">NEMESIS</div>
            <div className="text-[10px] font-bold text-fg">Your past run</div>
          </div>
        </div>
      )}
      
      {/* Growth #7 Chapter key art poster */}
      {inRun && (hud.phase === "playing" || hud.phase === "boss_intro") && (hud.chapterCardT ?? 0) > 0.05 && hud.chapterKeyArtName && (
        <div className="pointer-events-none absolute left-3 top-[max(5.5rem,env(safe-area-inset-top))] z-20 w-28 overflow-hidden rounded-xl ring-1 ring-white/20 shadow-lg">
          <img
            src={getChapterKeyArtUrl(hud.stage) || ""}
            alt={hud.chapterKeyArtName}
            className="h-16 w-full object-cover"
          />
          <div className="bg-black/70 px-1.5 py-1">
            <div className="text-[8px] font-black" style={{ color: hud.chapterKeyArtAccent || "#3dd9d4" }}>
              {hud.chapterKeyArtName}
            </div>
            <div className="text-[7px] text-muted">{hud.chapterKeyArtBiome}</div>
          </div>
        </div>
      )}

      
      {inRun && hud.phase === "playing" && hud.ostLabel && (
        <div className="pointer-events-none absolute left-3 bottom-[max(6.5rem,env(safe-area-inset-bottom))] z-20">
          <div
            className="rounded-full px-2.5 py-1 text-[9px] font-black tracking-wide ring-1 ring-white/15 backdrop-blur-md"
            style={{ color: hud.ostColor || "#3dd9d4", background: "rgba(0,0,0,0.45)" }}
          >
            ♪ {hud.ostLabel}
          </div>
        </div>
      )}

      
      
      
      
      {/* C1 Juice Priority Stack — single banner + whisper + toast */}
      {COMBAT_CHROME.showJuiceBanner && inRun && hud.juiceBanner && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(5.5rem,env(safe-area-inset-top))] z-40 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-black/80 px-4 py-2 text-center text-xs font-black text-white ring-2 ring-cyan-400/40">
            {hud.juiceBanner}
          </div>
        </div>
      )}
      {inRun && hud.juiceWhisper && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(9rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-6">
          <div className="text-center text-[10px] font-semibold italic text-white/80">{hud.juiceWhisper}</div>
        </div>
      )}
      {inRun && hud.juiceToast && (
        <div className="pointer-events-none absolute inset-x-0 top-32 z-30 flex justify-center px-4">
          <div className="rounded-full bg-rose-950/85 px-3 py-1 text-[10px] font-black text-rose-100 ring-1 ring-rose-400/40">
            {hud.juiceToast}
          </div>
        </div>
      )}
      {hud.phase === "summary" || hud.phase === "death_cam" || hud.phase === "gameover" ? (
        hud.farewellLine ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-4">
            <div className="max-w-sm rounded-2xl bg-violet-950/90 px-3 py-2 text-center text-[11px] font-semibold text-violet-100 ring-1 ring-violet-400/40">
              {hud.farewellLine}
            </div>
          </div>
        ) : null
      ) : null}

      
      
      {/* ART-STORE Boss set-piece chrome */}
      {inRun && hud.phase === "boss_intro" && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-40 flex flex-col items-center px-4">
          <div className="rounded-2xl bg-black/80 px-4 py-2 text-center ring-2 ring-amber-400/60">
            <div className="text-[10px] font-black tracking-[0.25em] text-amber-300">
              {bossTeachForced(hud.stage || 1, true).force ? "BOSS TEACH · FORCED" : "BOSS SET-PIECE"}
            </div>
            <div className="text-sm font-black text-fg">{hud.bossSpectacleTitle || bossTeachForced(hud.stage || 1, true).title || "AWAKENING"}</div>
            <div className="text-[11px] text-white/80">{hud.bossTeachTip || hud.bossSpectacleTele || bossTeachForced(hud.stage || 1, true).tele || "Learn the pattern"}</div>
          </div>
        </div>
      )}

      {/* P1 Boss spectacle banner */}
      
      
      
      {screen === "hangar" && hangarFtueActive() && (
        <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/65 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-4 ring-2 ring-accent/40">
            <div className="text-[10px] font-black tracking-[0.2em] text-accent">{hangarFtueCopy().title}</div>
            <div className="mt-1 text-sm font-bold text-fg">{hangarFtueCopy().body}</div>
            <button
              type="button"
              className="mt-3 min-h-12 w-full rounded-2xl bg-accent text-sm font-black text-bg"
              onClick={() => { unlockAudio(); sfx.click(); markHangarFtueDone(); setToast("Hangar unlocked"); }}
            >
              {hangarFtueCopy().cta}
            </button>
          </div>
        </div>
      )}

      {/* UI Customization System */}
      {showUiCustom && (
        <div className="absolute inset-0 z-[80] flex items-end justify-center bg-black/70 p-3 sm:items-center">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface p-4 ring-2 ring-accent/40">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-black tracking-[0.2em] text-accent">UI ATELIER · {UI_CUSTOM.version}</div>
                <div className="text-lg font-black text-fg">Customize interface</div>
                <div className="text-[11px] text-muted">Theme · density · HUD · accessibility</div>
              </div>
              <button type="button" className="min-h-10 rounded-xl bg-white/10 px-3 text-sm font-bold" onClick={() => setShowUiCustom(false)}>Close</button>
            </div>

            <div className="mt-4">
              <div className="text-[9px] font-black tracking-widest text-muted">THEME</div>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {(Object.keys(UI_THEMES) as UiThemeId[]).map((id) => {
                  const th = UI_THEMES[id];
                  const on = uiCustom.theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={th.name}
                      className="ui-theme-swatch"
                      data-on={on ? "1" : "0"}
                      style={{ background: `linear-gradient(145deg, ${th.primary}, ${th.accent})` }}
                      onClick={() => {
                        unlockAudio(); sfx.click();
                        commitUiCustom({ ...uiCustom, theme: id, accent: th.accent });
                        setToast(th.name);
                      }}
                    />
                  );
                })}
              </div>
              <div className="mt-1 text-[11px] font-semibold text-fg">{UI_THEMES[uiCustom.theme].name}</div>
              <div className="text-[10px] text-muted">{UI_THEMES[uiCustom.theme].blurb}</div>
            </div>

            <div className="mt-4">
              <div className="text-[9px] font-black tracking-widest text-muted">ACCENT</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {UI_ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="h-9 w-9 rounded-full ring-2 ring-white/20"
                    style={{
                      background: a.hex,
                      boxShadow: uiCustom.accent === a.hex ? `0 0 0 3px ${a.hex}66` : undefined,
                    }}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      commitUiCustom({ ...uiCustom, accent: a.hex });
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[9px] font-black tracking-widest text-muted">DENSITY</div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(UI_DENSITY) as UiDensity[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`min-h-11 rounded-xl text-[11px] font-bold ring-1 ${
                      uiCustom.density === d ? "bg-accent/25 ring-accent text-fg" : "bg-black/30 ring-border text-muted"
                    }`}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      commitUiCustom({ ...uiCustom, density: d, hudCompact: d === "compact" });
                    }}
                  >
                    {UI_DENSITY[d].name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[9px] font-black tracking-widest text-muted">HUD SCALE · {uiCustom.hudScale}×</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {HUD_SCALES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`min-h-10 min-w-12 rounded-xl px-2 text-[11px] font-bold ring-1 ${
                      Math.abs(uiCustom.hudScale - s) < 0.01 ? "bg-primary/30 ring-primary" : "bg-black/30 ring-border"
                    }`}
                    onClick={() => {
                      unlockAudio(); sfx.click();
                      commitUiCustom({ ...uiCustom, hudScale: s });
                    }}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`min-h-12 rounded-xl px-2 text-left ring-1 ${
                  uiCustom.hand === "right" ? "bg-accent/20 ring-accent" : "bg-black/30 ring-border"
                }`}
                onClick={() => { unlockAudio(); sfx.click(); commitUiCustom({ ...uiCustom, hand: "right" }); }}
              >
                <div className="text-[10px] font-black">RIGHT HAND</div>
                <div className="text-[9px] text-muted">Default controls</div>
              </button>
              <button
                type="button"
                className={`min-h-12 rounded-xl px-2 text-left ring-1 ${
                  uiCustom.hand === "left" ? "bg-accent/20 ring-accent" : "bg-black/30 ring-border"
                }`}
                onClick={() => { unlockAudio(); sfx.click(); commitUiCustom({ ...uiCustom, hand: "left" }); }}
              >
                <div className="text-[10px] font-black">LEFT HAND</div>
                <div className="text-[9px] text-muted">Flip chrome</div>
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-[9px] font-black tracking-widest text-muted">ACCESSIBILITY</div>
              <button
                type="button"
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 ring-1 ${
                  uiCustom.reduceMotion ? "bg-success/15 ring-success/50" : "bg-black/30 ring-border"
                }`}
                onClick={() => { unlockAudio(); sfx.click(); commitUiCustom({ ...uiCustom, reduceMotion: !uiCustom.reduceMotion }); }}
              >
                <span className="text-[12px] font-bold">Reduce motion</span>
                <span className="text-[10px] font-black">{uiCustom.reduceMotion ? "ON" : "OFF"}</span>
              </button>
              <button
                type="button"
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 ring-1 ${
                  uiCustom.largeText ? "bg-success/15 ring-success/50" : "bg-black/30 ring-border"
                }`}
                onClick={() => { unlockAudio(); sfx.click(); commitUiCustom({ ...uiCustom, largeText: !uiCustom.largeText }); }}
              >
                <span className="text-[12px] font-bold">Large text</span>
                <span className="text-[10px] font-black">{uiCustom.largeText ? "ON" : "OFF"}</span>
              </button>
              <button
                type="button"
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 ring-1 ${
                  uiCustom.contrast === "high" ? "bg-success/15 ring-success/50" : "bg-black/30 ring-border"
                }`}
                onClick={() => {
                  unlockAudio(); sfx.click();
                  commitUiCustom({
                    ...uiCustom,
                    contrast: uiCustom.contrast === "high" ? "standard" : "high",
                  });
                }}
              >
                <span className="text-[12px] font-bold">High contrast</span>
                <span className="text-[10px] font-black">{uiCustom.contrast === "high" ? "ON" : "OFF"}</span>
              </button>
              <button
                type="button"
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 ring-1 ${
                  preferQuietHome() ? "bg-success/15 ring-success/50" : "bg-black/30 ring-border"
                }`}
                onClick={() => {
                  unlockAudio(); sfx.click();
                  const on = !preferQuietHome();
                  setQuietHome(on);
                  setToast(on ? "Quiet home ON" : "Quiet home OFF");
                  setWeek1Tick((x) => x + 1);
                }}
              >
                <span className="text-[12px] font-bold">Quiet home (adult)</span>
                <span className="text-[10px] font-black">{preferQuietHome() ? "ON" : "OFF"}</span>
              </button>
            </div>

            <button
              type="button"
              className="mt-5 min-h-12 w-full rounded-2xl bg-accent text-sm font-black text-bg"
              onClick={() => {
                unlockAudio(); sfx.click();
                setShowUiCustom(false);
                setToast("UI saved");
              }}
            >
              DONE
            </button>
          </div>
        </div>
      )}

      {inRun && hud.bossSpectacleTitle && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(4.5rem,env(safe-area-inset-top))] z-30 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-black/80 px-3 py-2 text-center ring-2 ring-rose-400/50">
            <div className="text-[10px] font-black tracking-widest text-rose-300">{hud.bossSpectacleTitle}</div>
            <div className="text-[11px] font-semibold text-white/90">{hud.bossSpectacleTele}</div>
          </div>
        </div>
      )}
      {COMBAT_CHROME.showChapterElite && inRun && hud.chapterEliteHint && !hud.bossSpectacleTitle && (hud.phase === "playing") && (
        <div className="pointer-events-none absolute left-3 top-[max(4.2rem,env(safe-area-inset-top))] z-20 rounded-full bg-black/55 px-2 py-0.5 text-[8px] font-bold text-white/70 ring-1 ring-white/10">
          {hud.chapterEliteHint}
        </div>
      )}
      {/* C3 death one primary CTA */}
      {inRun && (hud.phase === "death_cam" || hud.phase === "gameover") && hud.deathCoach && (
        <div className="pointer-events-none absolute inset-x-0 top-[20%] z-30 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-black/75 px-3 py-2 text-center ring-1 ring-rose-400/40">
            <div className="text-[10px] font-black text-rose-300">{hud.deathCoach.title}</div>
            <div className="text-[11px] font-bold text-white/90">{hud.deathCoach.body}</div>
            <div className="mt-1 text-[9px] font-bold text-emerald-200/90">Looks ≠ Power · always</div>
          </div>
        </div>
      )}
      {inRun && (hud.phase === "gameover" || hud.phase === "death_cam") && hud.deathCoachLine && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(10rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
          <div className="rounded-full bg-black/75 px-4 py-2 text-center text-[11px] font-bold text-cyan-100 ring-1 ring-cyan-400/40">{hud.deathCoachLine}</div>
        </div>
      )}
      {inRun && (hud.phase === "gameover" || hud.phase === "death_cam") && cinemaUrl && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-[calc(7.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
          <button type="button" className="min-h-11 rounded-full bg-cyan-500/95 px-5 text-[11px] font-black text-slate-900 shadow-lg ring-2 ring-cyan-200/50" onClick={() => { unlockAudio(); sfx.click(); setShowCinema(true); trackDemand("cinema_death_open"); }}>
            ECHO CINEMA · SHARE
          </button>
        </div>
      )}
      {inRun && (hud.phase === "summary" || hud.phase === "gameover" || hud.phase === "death_cam") && C20.deathOneCta && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(5.5rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-sm flex-col gap-2">
            <button
              type="button"
              className="min-h-14 rounded-2xl bg-primary text-base font-black text-white shadow-lg"
              onClick={() => {
                unlockAudio(); sfx.click();
                trackLeak("death_one_tap", { stage: hud.stage, kills: hud.killCount });
                markCycleDone("death_one_cta");
                startPlay("standard");
              }}
            >
              {(() => {
                try {
                  return deathOneTapCopy({
                    stage: hud.stage || 1,
                    kills: hud.killCount || 0,
                    almostBoss: (hud.stage || 1) >= 4 && (hud.stage || 1) % 5 !== 0,
                  }).primary;
                } catch {
                  try { return deathPsychology({ stage: hud.stage||1, kills: hud.killCount||0, almostBoss: false }).primary; }
                  catch { return deathPrimaryCta().primary; }
                }
              })()}
            </button>
            <button
              type="button"
              className="min-h-11 rounded-xl bg-white/10 text-sm font-bold text-white/90"
              onClick={() => { unlockAudio(); sfx.click(); setScreen("home"); try { (engine as { phase?: string }).phase = "title"; } catch { /* */ } syncHud(); }}
            >
              {deathPrimaryCta().secondary}
            </button>
          </div>
        </div>
      )}
      
      
      
      {/* QUANTUM DEATH PSYCHOLOGY */}
      {inRun && (hud.phase === "gameover" || hud.phase === "summary" || hud.phase === "death_cam") && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(11rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-1 px-4">
          {(() => {
            const d = deathPsychology({
              stage: hud.stage || 1,
              kills: hud.killCount || 0,
              grade: hud.runGrade || hud.deathGrade,
              almostBoss: (hud.stage || 1) >= 4 && (hud.stage || 1) % 5 !== 0,
            });
            return (
              <>
                <div className="rounded-full bg-black/70 px-3 py-1 text-[10px] font-bold text-white/80 ring-1 ring-white/15">{d.hook}</div>
                <div className="text-[11px] font-black text-cyan-200">{d.secondary}</div>
              </>
            );
          })()}
        </div>
      )}

      {/* FUTURE clip export */}
      {inRun && (hud.phase === "gameover" || hud.phase === "summary" || hud.phase === "death_cam" || hud.phase === "clear") && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(9rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
          <button
            type="button"
            className="pointer-events-auto min-h-10 rounded-full bg-fuchsia-500/90 px-4 text-[10px] font-black text-white shadow-lg"
            onClick={async () => {
              unlockAudio(); sfx.click();
              const ok = await copyClipExport({
                stage: hud.stage || 1,
                kills: hud.killCount || 0,
                grade: hud.runGrade || hud.deathGrade,
                moment: hud.phase === "clear" ? "Stage clear" : "Run moment",
              });
              setToast(ok ? "Clip caption copied · paste to TikTok/Reels" : "Copy failed");
            }}
          >
            COPY CLIP CAPTION
          </button>
        </div>
      )}

      {/* P2 SHARE-CLIP-MOMENT */}
      {inRun && hud.phase === "playing" && (() => {
        const c = shareClipReady({
          killCount: hud.killCount || 0,
          maxCombo: hud.maxCombo || 0,
          bossNear: (hud.stage || 1) >= 2 && (hud.killCount || 0) >= 4,
          echoUsed: !!(hud as { echoKillsWindow?: number }).echoKillsWindow || /echo|ghost/i.test(hud.message || ""),
        });
        if (!c.ready) return null;
        return (
          <div className="pointer-events-none absolute right-2 top-[max(4.5rem,env(safe-area-inset-top))] z-30">
            <div className="rounded-full bg-fuchsia-500/90 px-2.5 py-1 text-[9px] font-black text-white shadow-lg animate-pulse">
              {c.line}
            </div>
          </div>
        );
      })()}

      {/* C9 stage clear fanfare */}
      {inRun && hud.phase === "clear" && C20.clearFanfareMs > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center">
          <div className="animate-pulse rounded-2xl bg-emerald-500/90 px-5 py-2 text-sm font-black text-slate-900 shadow-lg">
            STAGE CLEAR
          </div>
        </div>
      )}
      {/* Chapter one-mech toast */}
      {inRun && hud.phase === "playing" && (hud.artRoomBanner || hud.stageTeach) && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(2.6rem,env(safe-area-inset-top))] z-20 flex justify-center px-4">
          <div className="max-w-sm rounded-full bg-cyan-950/80 px-3 py-1 text-center ring-1 ring-cyan-400/40">
            <span className="text-[9px] font-black text-cyan-200">{hud.roomBanner || hud.artRoomBanner || hud.stageTeach}</span>
          </div>
        </div>
      )}
      {inRun && hud.phase === "playing" && hud.chapterMechName && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(3.5rem,env(safe-area-inset-top))] z-20 flex justify-center px-4">
          <div className="max-w-sm rounded-full bg-black/65 px-3 py-1 text-center ring-1 ring-white/15">
            <span className="text-[9px] font-black text-accent">{hud.mutatorIcon || ""} {hud.chapterMechName}</span>
            <span className="text-[9px] text-white/75"> · {hud.chapterMechRule}</span>
          </div>
        </div>
      )}
      {hud.lowHpWarn && inRun && (
        <div className="pointer-events-none absolute inset-0 z-10 ring-4 ring-inset ring-rose-600/50" />
      )}
      {/* A2 Memory Dial — fused combat HUD */}
      {inRun && (hud.phase === "playing" || hud.phase === "boss_intro") && hud.memoryDialLabel && (
        <div className="ui-hud-scaled pointer-events-none absolute inset-x-0 bottom-[max(6.8rem,env(safe-area-inset-bottom))] z-25 flex justify-center px-4 ui-hand-flip">
          <div className="flex max-w-sm items-center gap-2 rounded-2xl bg-black/70 px-3 py-1.5 ring-1" style={{ borderColor: (hud.memoryDialColor || "#3dd9d4") + "66" }}>
            <div className="relative h-9 w-9 shrink-0">
              <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke={hud.memoryDialColor || "#3dd9d4"}
                  strokeWidth="3"
                  strokeDasharray={`${Math.round((hud.memoryDialArc || 0) * 88)} 88`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[7px] font-black" style={{ color: hud.memoryDialColor || "#3dd9d4" }}>
                {hud.memoryDialLabel?.slice(0, 4)}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-black tracking-wide" style={{ color: hud.memoryDialColor || "#3dd9d4" }}>
                {C20.dialPatterns ? <span className="mr-1 opacity-80">{dialPattern(hud.memoryDialLabel || "")}</span> : null}
                {hud.memoryDialLabel}
                {hud.weaponFxLabel ? <span className="ml-1 text-[8px] opacity-70">· {hud.weaponFxLabel}</span> : null}
                {hud.weaponEvoLine ? <div className="text-[8px] font-bold text-cyan-200/80">{hud.weaponEvoLine}</div> : null}
                {hud.echoCoachLine ? (
                  <div className="animate-pulse rounded-lg bg-cyan-500/90 px-2 py-1 text-[11px] font-black text-slate-900">{hud.echoCoachLine}</div>
                ) : null}
                {hud.horizonEaseLabel && hud.stage <= 3 ? (
                  <div className="text-[8px] font-bold text-emerald-200/80">{hud.horizonEaseLabel}</div>
                ) : null}
                {(hud.perfectDashLeft ?? 0) > 0 ? (
                  <div className="animate-pulse text-[10px] font-black tracking-wide text-fuchsia-300">PERFECT READY · DOUBLE-TAP DASH</div>
                ) : null}
                {hud.perfectDashFlash && hud.perfectDashFlash > 0 ? (
                  <div className="text-[12px] font-black text-fuchsia-200">PERFECT DASH!</div>
                ) : null}
                {hud.memoryDebtActive ? (
                  <div className="text-[9px] font-bold text-rose-200">DEBT · {hud.memoryDebtName}</div>
                ) : null}
                {hud.weaponJuiceLabel ? (
                  <div className="text-[9px] font-black tracking-wider text-amber-200/90">WPN · {hud.weaponJuiceLabel}</div>
                ) : null}
                {hud.lowHpKit ? (
                  <div className="mt-0.5 animate-pulse text-[11px] font-black tracking-wide text-rose-300">LOW HP · TAP KIT</div>
                ) : null}
                {hud.flowLabel ? (
                  <div className="mt-0.5 animate-pulse text-[10px] font-black tracking-wider text-fuchsia-300">{hud.flowLabel}</div>
                ) : null}
                {hud.cascadeCount && hud.cascadeCount >= 2 ? (
                  <div className="text-[9px] font-black text-amber-300">CASCADE ×{hud.cascadeCount}</div>
                ) : null}
              </div>
              <div className="truncate text-[9px] text-white/70">{hud.memoryDialSub}</div>
              {COMBAT_CHROME.showMastery && hud.weaponMasteryLine && (
                <div className="truncate text-[8px] font-bold text-amber-200/90">{hud.weaponMasteryLine}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Deep10 combat HUD */}
      {false && inRun && (hud.phase === "playing" || hud.phase === "boss_intro") && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(7.5rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-1 px-3">
          {hud.moodRingLine && (
            <div className="rounded-full bg-black/55 px-3 py-1 text-[9px] font-bold text-cyan-100 ring-1 ring-cyan-400/30">
              {hud.moodRingLine}
            </div>
          )}
          {hud.echoChordLabel && (
            <div className="rounded-full bg-cyan-950/80 px-3 py-1 text-[9px] font-black tracking-wide text-cyan-200 ring-1 ring-cyan-300/40">
              ♪ {hud.echoChordLabel}
            </div>
          )}
          {hud.threatWhisper && (
            <div className="max-w-sm text-center text-[9px] font-semibold text-amber-100/90">
              {hud.threatWhisper}
            </div>
          )}
          {hud.quietRoom && hud.silenceActive && (
            <div className="text-[10px] font-black tracking-[0.3em] text-white/90">QUIET ROOM</div>
          )}
        </div>
      )}
      {inRun && hud.styleCoach && (
        <div className="pointer-events-none absolute inset-x-0 top-[max(6rem,env(safe-area-inset-top))] z-30 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-violet-950/90 px-3 py-2 text-center text-[11px] font-bold text-violet-100 ring-2 ring-violet-400/40">
            {hud.styleCoach}
          </div>
        </div>
      )}
      {inRun && hud.reliquaryFlash && (
        <div className="pointer-events-none absolute right-4 top-1/3 z-30 text-[10px] font-black text-rose-300">
          +RELIC
        </div>
      )}
      {inRun && (hud.echoChordBloom ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-cyan-400/10" />
      )}

      {/* Ω combat: drama / silence / almost / weapon tip */}
      {inRun && (hud.phase === "playing" || hud.phase === "boss_intro") && (
        <div className="pointer-events-none absolute left-3 top-[max(7.5rem,env(safe-area-inset-top))] z-20 flex flex-col gap-1">
          {(hud.dramaScore ?? 0) > 5 && (
            <div className="rounded-full bg-black/50 px-2 py-0.5 text-[8px] font-black text-rose-200 ring-1 ring-rose-400/30">
              DRAMA {hud.dramaScore}{hud.dramaLabel ? ` · ${hud.dramaLabel}` : ""}
            </div>
          )}
          {hud.silenceActive && (
            <div className="rounded-full bg-black/70 px-2 py-0.5 text-[8px] font-black tracking-[0.2em] text-white/90 ring-1 ring-white/40">
              SILENCE
            </div>
          )}
          {hud.styleLabel && (
            <div className="rounded-full bg-black/45 px-2 py-0.5 text-[8px] font-bold uppercase text-violet-200 ring-1 ring-violet-400/25">
              {hud.styleLabel}
            </div>
          )}
        </div>
      )}
      {inRun && hud.almostToast && (
        <div className="pointer-events-none absolute inset-x-0 top-28 z-30 flex justify-center px-4">
          <div className="rounded-2xl bg-rose-950/90 px-4 py-2 text-center text-xs font-black text-rose-100 ring-2 ring-rose-400/50">
            {hud.almostToast}
          </div>
        </div>
      )}

      {/* Reactors R2 threat + R1 memory chips */}
      {inRun && hud.phase === "playing" && (
        <div className="pointer-events-none absolute right-3 top-[max(5.25rem,env(safe-area-inset-top))] z-20 flex max-w-[42%] flex-col items-end gap-1">
          {hud.threatLabel && (
            <div className="rounded-full bg-black/50 px-2 py-0.5 text-[8px] font-black tracking-wide text-amber-200 ring-1 ring-amber-400/30">
              THREAT · {hud.threatLabel}
            </div>
          )}
          {hud.memoryTitle && hud.memoryFocus && hud.memoryFocus !== "balanced" && (
            <div
              className="rounded-lg bg-black/55 px-2 py-1 text-right ring-1 ring-white/15"
              style={{ borderColor: hud.memoryAccent }}
            >
              <div className="text-[8px] font-black" style={{ color: hud.memoryAccent || "#3dd9d4" }}>
                {hud.memoryTitle}
              </div>
              <div className="text-[8px] leading-tight text-muted">{hud.memoryBlurb}</div>
            </div>
          )}
        </div>
      )}

      {/* Growth #4 Echo mid-run toast */}
      {inRun && (hud.echoMidRunToastT ?? 0) > 0.05 && hud.phase === "playing" && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center px-4">
          <div className="rounded-2xl bg-cyan-950/90 px-4 py-2 text-center ring-2 ring-accent/50 shadow-[0_0_24px_rgba(61,217,212,0.35)] backdrop-blur-md">
            <div className="text-[10px] font-black tracking-[0.2em] text-accent">ECHO LIVE</div>
            <div className="font-display text-sm font-black text-fg">
              {hud.echoMidRunToastMsg || "ECHO REPLAY"}
            </div>
            <div className="text-[9px] text-cyan-100/70">Shareable peak · end of run</div>
          </div>
        </div>
      )}


      {/* P0 #26 Echo mastery chip */}
      {inRun && hud.phase === "playing" && (
        <div className="pointer-events-none absolute left-3 top-[max(4.5rem,env(safe-area-inset-top))] z-20">
          {(() => {
            const em = echoMasteryHud(
              hud.echoMastery || 1,
              !!hud.echoDashActive,
              engine.meta.echoDashCount || 0,
            );
            return (
              <div
                className={`rounded-xl px-2.5 py-1.5 text-left ring-1 backdrop-blur-md ${
                  em.pulse
                    ? "bg-violet-500/30 ring-violet-300/60 shadow-[0_0_16px_rgba(167,139,250,0.45)]"
                    : "bg-bg/70 ring-violet-400/35"
                }`}
              >
                <div className="text-[9px] font-black tracking-wider text-violet-200">{em.label}</div>
                <div className="text-[10px] font-bold text-fg/90">{em.sub}</div>
                {(engine.meta.echoDashCount || 0) < 3 && (
                  <div className="text-[8px] text-violet-100/70">{ECHO_FTUE.title}: dash</div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* FTUE in-run coach — 5-step first session */}
      {inRun &&
        hud.ftueActive &&
        hud.ftueStep !== "none" &&
        hud.ftueStep !== "done" &&
        (hud.phase === "playing" ||
          hud.phase === "levelup" ||
          hud.phase === "clear_offer" ||
          hud.phase === "boss_intro" ||
          hud.phase === "pick_start") && (
        <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-center px-4">
          {(() => {
            const prog = ftueRunProgress(hud.ftueStep || "move");
            const copy =
              hud.ftueStep === "move"
                ? FTUE_P0_FAST.copy.move
                : hud.ftueStep === "echo"
                  ? FTUE_P0_FAST.copy.echo
                  : hud.ftueStep === "draft"
                    ? FTUE_COPY.draft.en
                    : hud.ftueStep === "portal"
                      ? FTUE_P0_FAST.copy.echo
                      : hud.ftueStep === "boss_goal"
                        ? FTUE_P0_FAST.copy.done
                        : FTUE_P0_FAST.copy.fight;
            if (hud.ftueStep === "boss_goal") {
              return (
                <div className="max-w-xs rounded-full bg-bg/85 px-4 py-2 text-center ring-1 ring-rose-400/45 backdrop-blur-md">
                  <span className="text-[11px] font-bold text-rose-100">{copy}</span>
                  <span className="ml-2 text-[10px] font-bold text-muted">{prog.i}/{prog.n}</span>
                </div>
              );
            }
            return (
              <div className="max-w-sm rounded-2xl bg-surface/95 px-4 py-3 text-center shadow-xl ring-2 ring-accent/50 backdrop-blur-md">
                <div className="flex items-center justify-center gap-2">
                  <div className="text-[10px] font-bold tracking-[0.18em] text-accent">TUTORIAL</div>
                  <div className="text-[10px] font-bold text-muted">
                    {prog.i}/{prog.n} · {prog.label}
                  </div>
                </div>
                <div className="mt-1.5 flex justify-center gap-1">
                  {Array.from({ length: prog.n }).map((_, i) => (
                    <div
                      key={i}
                      className="h-1 w-6 rounded-full"
                      style={{ background: i < prog.i ? "var(--color-accent, #5cf2ff)" : "rgba(255,255,255,0.12)" }}
                    />
                  ))}
                </div>
                <div className="mt-2 font-display text-sm font-bold text-fg">{copy}</div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Contextual clear offer — mon at dopamine peak */}
      {hud.phase === "clear_offer" && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-bg/55 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur-[2px] sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-5 text-center ring-1 ring-gold/40 shadow-[0_0_40px_rgba(255,209,102,0.15)]">
            <div className="title-section title-section-gold">LOOT VAULT</div>
            <div className="title-modal title-modal-lg mt-2">Double the vault?</div>
            <div className="mt-2 font-display text-3xl font-bold text-gold">+{hud.offerCoins} ₿</div>
            <p className="mt-2 text-xs text-muted">
              {t("Rewarded ad · skip free anytime", "观看奖励视频 · 或免费跳过")}
            </p>
            <button
              type="button"
              className="mt-5 min-h-12 w-full rounded-xl bg-gold py-3 font-display text-sm font-bold text-bg active:scale-[0.98]"
              onClick={async () => {
                unlockAudio();
                if (engine.meta.removeAds) {
                  engine.claimClearOffer(true);
                  syncHud();
                  showToast("Coins doubled!");
                  return;
                }
                const res = await showRewardedAd("clear_double_coins");
                if (res.rewarded) {
                  engine.claimClearOffer(true);
                  syncHud();
                  showToast("Coins doubled!");
                } else {
                  showToast("Ad skipped");
                }
              }}
            >
              "▶ WATCH & CLAIM ×2 (demo)"
            </button>
            <button
              type="button"
              className="mt-2 min-h-11 w-full rounded-xl py-2 text-sm text-muted ring-1 ring-border"
              onClick={() => {
                unlockAudio();
                engine.dismissChapterRecap?.();
                engine.claimClearOffer(false);
                syncHud();
              }}
            >
              {t("Skip · go to portal", "跳过 · 前往传送门")}
            </button>
            {hud.canRetire && (
              <button
                type="button"
                className="mt-2 min-h-11 w-full rounded-xl py-2 text-sm text-muted ring-1 ring-border"
                onClick={() => {
                  unlockAudio();
                  engine.retireRun();
                  syncHud();
                  setScreen("home");
                }}
              >
                RETIRE RUN · BANK REWARDS
              </button>
            )}
            {hud.chapterRecap && (
              <div className="mt-3 rounded-xl bg-black/40 px-3 py-2 text-left text-[11px] text-white/80 ring-1 ring-gold/30">
                <div className="font-bold text-gold">CHAPTER RECAP · {hud.recapBossName}</div>
                <div>
                  Stage {hud.stage} · kills {hud.killCount} · bonus +{hud.recapBonus} ₿
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      
      {/* Stage clear → next level (no portal run) */}
      {hud.phase === "boss_intro" && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-gradient-to-b from-rose-950/70 via-transparent to-black/50">
          <div className="boss-intro-banner mx-4 max-w-sm rounded-3xl bg-black/75 px-6 py-5 text-center ring-2 ring-rose-400/60 shadow-[0_0_48px_rgba(244,63,94,0.45)] backdrop-blur-md">
            <div className="title-section title-section-pink">⚠ BOSS EVENT</div>
            <div className="title-modal title-modal-lg mt-2 text-rose-100">
              {hud.bossLegendTitle || hud.scenarioTitle || "OVERLORD"}
            </div>
            <div className="mt-1 text-xs font-semibold text-rose-200/80">
              {hud.bossLegendTip || hud.scenarioBlurb || "Learn the pattern · punish openings"}
            </div>
            {/* Growth #1 silent signature teach */}
            <div className="mt-3 flex justify-center gap-2">
              {(hud.bossTeachIcons && hud.bossTeachIcons.length
                ? hud.bossTeachIcons
                : bossSignatureTeach(null).icons
              ).map((ic) => (
                <div
                  key={ic.id}
                  className="flex w-20 flex-col items-center rounded-xl bg-black/50 px-1.5 py-2 ring-1 ring-white/15"
                >
                  <div className="text-lg" style={{ color: ic.color }}>{ic.icon}</div>
                  <div className="mt-1 text-[8px] font-black tracking-wide" style={{ color: ic.color }}>
                    {ic.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-[10px] font-semibold text-rose-100/70">
              {hud.bossTeachTip || "Silent teach · no walls of text"}
            </div>
            <div className="mt-3 text-[10px] font-bold tracking-widest text-gold">
              STAGE {hud.stage} · CLIMAX
            </div>
          </div>
        </div>
      )}
      {hud.phase === "stage_transition" && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 text-center ring-2 ring-emerald-400/50 shadow-[0_0_40px_rgba(52,211,153,0.25)]">
            <div className="title-section">STAGE CLEAR</div>
            {/* P1 share / grade card */}
            <div className="mx-auto mt-3 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-4 ring-1 ring-emerald-400/40">
              <div className="title-section">{GAME_IDENTITY.title}</div>
              <div className="title-hero mt-1 text-4xl">
                {hud.runGrade || "A"}
              </div>
              <div className="mt-1 text-sm font-bold text-white">
                Stage {hud.stage} · {hud.killCount} kills
              </div>
              <div className="mt-0.5 text-xs text-white/70">
                Combo {hud.maxCombo} · {hud.archetypeName || "Build"}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                  style={{
                    width: `${Math.min(100, (hud.stage % STAGE_RULES.bossEvery) / STAGE_RULES.bossEvery * 100 || 20)}%`,
                  }}
                />
              </div>
              <div className="mt-1 text-[10px] text-emerald-200/80">
                Boss in{" "}
                {hud.stage % STAGE_RULES.bossEvery === 0
                  ? STAGE_RULES.bossEvery
                  : STAGE_RULES.bossEvery - (hud.stage % STAGE_RULES.bossEvery)}{" "}
                · Stage {Math.ceil((hud.stage + 1) / STAGE_RULES.bossEvery) * STAGE_RULES.bossEvery}
              </div>
            </div>
            <p className="mt-2 text-sm text-muted">
              Heading to stage {hud.stage + 1}
            </p>
            <button
              type="button"
              className="mt-3 min-h-11 w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white ring-1 ring-white/20 active:scale-[0.98]"
              onClick={() => void shareRunCard()}
            >
              {shareHint === "Copied!" ? "✓ COPIED" : "📋 COPY SHARE CARD"}
            </button>
            <button
              type="button"
              className="mt-2 min-h-12 w-full rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 py-3 font-display text-sm font-extrabold text-slate-900 active:scale-[0.98]"
              onClick={() => {
                unlockAudio();
                setShareHint("");
                engine.confirmStageTransition();
                syncHud();
              }}
            >
              CONTINUE
            </button>
            <p className="mt-2 text-[10px] text-muted">Auto-continues in a moment…</p>
          </div>
        </div>
      )}

      
      {/* Chest opening cinematic */}
      {hud.phase === "treasure" && hud.chestOpening && (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-25 flex justify-center">
          <div className="rounded-2xl bg-black/55 px-5 py-3 text-center ring-2 ring-gold/50 backdrop-blur-sm">
            <div className="text-[10px] font-bold tracking-[0.3em] text-gold">TREASURE</div>
            <div className="font-display text-lg font-extrabold text-white">Opening chest…</div>
            <div className="mx-auto mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-[width] duration-100"
                style={{ width: `${Math.round((hud.chestOpenAnim ?? 0) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* SUPPLY DROP — treasure prizes (not ability cards) */}
      {hud.phase === "treasure" && (hud.supplies?.length ?? 0) > 0 && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/55 px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10 backdrop-blur-[3px] sm:items-center">
          <div className="w-full max-w-md">
            <div className="mb-3 text-center">
              <div className="mx-auto mb-2 flex h-16 w-20 items-end justify-center">
                <div className="relative h-12 w-16 rounded-md bg-amber-800 ring-2 ring-amber-400 shadow-lg">
                  <div className="absolute -top-3 left-0 right-0 h-4 rounded-t-md bg-amber-700 ring-2 ring-amber-400" />
                  <div className="absolute left-1/2 top-4 h-3 w-3 -translate-x-1/2 rounded-full bg-yellow-300" />
                </div>
              </div>
              <div className="text-[10px] font-bold tracking-[0.3em] text-gold">TREASURE CHEST</div>
              <div className="font-display text-xl font-extrabold text-white drop-shadow">Open your prize</div>
              <div className="text-xs text-white/70">Coins · medkit · shield · chips — not ability cards</div>
            </div>
            <div className="flex items-end justify-center gap-2.5">
              {hud.supplies.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className="group flex w-[30%] flex-col items-center rounded-[1.25rem] bg-gradient-to-b from-surface to-surface-2 p-2.5 pt-3 ring-2 transition active:scale-95"
                  style={{
                    animationDelay: `${i * 70}ms`,
                    boxShadow: `0 0 28px ${s.color}44`,
                    borderColor: s.color,
                  }}
                  onClick={() => {
                    unlockAudio();
                    engine.selectSupply(s.id);
                    syncHud();
                    showToast(s.title);
                  }}
                >
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-black ring-4"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, #fff8, ${s.color})`,
                      color: "#0b0b12",
                      boxShadow: `0 0 24px ${s.color}`,
                      borderColor: s.color,
                    }}
                  >
                    {s.icon}
                  </div>
                  <div className="mt-2 text-center font-display text-[11px] font-bold leading-tight text-fg">
                    {s.title}
                  </div>
                  <div className="mt-0.5 text-center text-[10px] leading-snug text-muted">{s.desc}</div>
                </button>
              ))}
            </div>
            <img
              src="/sprites/crystal.png?v=32"
              alt=""
              className="mx-auto mt-3 h-10 w-auto opacity-80"
              draggable={false}
            />
          </div>
        </div>
      )}

      {hud.phase === "playing" && (
        <div className="pointer-events-none absolute left-1/2 top-[max(0.4rem,env(safe-area-inset-top))] z-20 w-[min(92vw,24rem)] -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-center text-[10px] font-semibold text-cyan-100 ring-1 ring-white/15">
          {hud.scenarioTitle} · {hud.weeklyLabel}
        </div>
      )}
      {/* POWER CORES — level-up / start (orb pick, not flat cards) */}
      {(hud.phase === "pick_start" || hud.phase === "levelup") && hud.choices.length > 0 && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-[#0c1210]/72 px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-12 sm:items-center">
          <div className="w-full max-w-md">
            <div className="mb-3 text-center">
              <div className="title-section">
                {hud.phase === "pick_start" ? "LOADOUT" : "LEVEL UP"}
              </div>
              <div className="title-modal title-modal-lg mt-1">
                {hud.phase === "pick_start"
                  ? "Choose your start power"
                  : "POWER CORE"}
              </div>
              
      {hud.phase === "levelup" && (hud as { secondWindOpen?: boolean }).secondWindOpen && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center px-4">
          <div className="rounded-full bg-gold/20 px-4 py-1.5 text-[11px] font-black tracking-wider text-gold ring-1 ring-gold/50">
            {SECOND_WIND.banner} · {SECOND_WIND.sub}
          </div>
        </div>
      )}

      {hud.phase === "levelup" && (
                <div className="mx-auto mt-1.5 inline-block rounded-full bg-gold/25 px-3 py-1 text-[11px] font-extrabold text-gold ring-1 ring-gold/50 message-pop">
                  DRAFT FANFARE · pick your spike
                </div>
              )}
              <div className="text-xs text-white/65">Gold cores = EVO · long-press BAN</div>
            </div>
            <div className="flex items-stretch justify-center gap-2">
              {hud.choices.map((id, i) => {
                const meta = progressLabel(id, "en");
                const evo = isEvoId(id);
                const col = meta.color;
                return (
                  <button
                    key={`${id}-${i}`}
                    type="button"
                    className="flex w-[32%] flex-col items-center rounded-2xl bg-surface/95 p-2 pb-3 ring-2 transition active:scale-95"
                    style={{
                      borderColor: evo ? "#ffd166" : col,
                      boxShadow: evo ? "0 0 32px rgba(255,209,102,0.45)" : `0 0 20px ${col}33`,
                    }}
                    onClick={() => pick(id)}
                  >
                    <div
                      className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-full ring-[3px]"
                      style={{
                        background: `radial-gradient(circle at 30% 28%, #ffffff55, ${col}88)`,
                        borderColor: evo ? "#ffd166" : col,
                        boxShadow: `inset 0 -6px 12px #0004, 0 0 18px ${col}66`,
                      }}
                    >
                      {evo ? (
                        <span className="text-2xl font-black text-gold">✦</span>
                      ) : (
                        <img
                          src={getAbilityIconDataUrl(id as import("./types").AbilityId, 96)}
                          alt={meta.name}
                          className="h-14 w-14 rounded-full"
                          draggable={false}
                        />
                      )}
                      {evo && (
                        <span className="absolute -top-1 -right-1 rounded bg-gold px-1 text-[8px] font-bold text-bg">
                          EVO
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-center font-display text-[11px] font-bold leading-tight text-fg">
                      {meta.name}
                    </div>
                    <div
                      className="mt-0.5 text-[9px] font-bold uppercase tracking-wider"
                      style={{ color: evo ? "#ffd166" : col }}
                    >
                      {evo ? "EVO" : meta.rarity}
                    </div>
                    <div className="mt-1 px-0.5 text-center text-[10px] leading-snug text-muted">
                      {meta.desc}
                    </div>
                  </button>
                );
              })}
            </div>
            {hud.rerollsLeft > 0 && (
              <button
                type="button"
                className="mt-3 min-h-11 w-full rounded-xl bg-black/50 text-sm font-semibold text-white ring-1 ring-white/20"
                onClick={() => {
                  unlockAudio();
                  engine.rerollChoices();
                  syncHud();
                }}
              >
                Reroll · {hud.rerollsLeft} left
              </button>
            )}
          </div>
        </div>
      )}

      
      
      
      {/* P0 Chapter title card */}
      {inRun && (hud.chapterCardT ?? 0) > 0.05 && (hud.phase === "playing" || hud.phase === "boss_intro") && (
        <div className="pointer-events-none absolute inset-0 z-[26] flex items-start justify-center pt-[18%]">
          <div
            className="message-pop w-[min(92vw,22rem)] rounded-3xl px-5 py-4 text-center ring-2 shadow-2xl"
            style={{
              background: "linear-gradient(180deg,rgba(8,12,20,0.94),rgba(6,10,16,0.9))",
              borderColor: (hud.chapterCardAccent || "#5cf2ff") + "aa",
              boxShadow: `0 0 36px ${(hud.chapterCardAccent || "#5cf2ff")}55`,
            }}
          >
            <div className="text-[10px] font-black tracking-[0.35em]" style={{ color: hud.chapterCardAccent || "#5cf2ff" }}>
              CHAPTER · {hud.chapterCardBiome || "BIOME"}
            </div>
            <div className="mt-1 font-display text-2xl font-black text-white">
              {hud.chapterCardName || hud.chapterName || "GREEN MEADOW"}
            </div>
            <div className="mt-1.5 text-[11px] text-white/75">{hud.chapterCardBlurb || ""}</div>
            {hud.storyChip && (
              <div className="mt-2 text-[10px] font-semibold text-white/55">“{hud.storyChip}”</div>
            )}
          </div>
        </div>
      )}

      {/* P0 Boss name card */}
      {inRun && (hud.bossPhaseBannerT ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 top-[32%] z-28 flex justify-center px-4">
          <div
            className="rounded-2xl px-4 py-2 text-center ring-2 shadow-[0_0_40px_rgba(255,45,85,0.45)]"
            style={{
              background: "rgba(10,0,20,0.88)",
              borderColor: (hud.bossPhaseBannerAccent || "#ff2d95") + "cc",
            }}
          >
            <div className="text-[9px] font-black tracking-[0.3em] text-rose-200">BOSS PHASE</div>
            <div className="font-display text-xl font-black" style={{ color: hud.bossPhaseBannerAccent || "#ff2d95" }}>
              {hud.bossPhaseBannerTitle || "PHASE SHIFT"}
            </div>
          </div>
        </div>
      )}
      {inRun && (hud.bossCardT ?? 0) > 0.05 && (hud.phase === "playing" || hud.phase === "boss_intro") && (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-[27] flex justify-center px-4">
          <div
            className="message-pop w-full max-w-sm rounded-3xl px-5 py-4 text-center ring-2"
            style={{
              background: "linear-gradient(180deg,rgba(30,8,16,0.95),rgba(10,6,12,0.92))",
              borderColor: (hud.bossCardAccent || "#ff2d95") + "cc", // keep
              boxShadow: `0 0 40px ${(hud.bossCardAccent || "#ff2d95")}66`,
            }}
          >
            <div className="text-[9px] font-black tracking-[0.3em] text-rose-200/90">
              {hud.bossCardTitle || "BOSS"}
            </div>
            <div className="mt-1 font-display text-2xl font-black text-white">
              {hud.bossCardName || "OVERLORD"}
            </div>
            <div className="mt-1 text-[11px] text-white/75">{hud.bossCardLine || ""}</div>
            {hud.bossCardPersonal && (
              <div className="mt-2 rounded-xl bg-black/40 px-2.5 py-1.5 text-left text-[10px] leading-snug text-cyan-100 ring-1 ring-cyan-400/30">
                <span className="font-black tracking-wider text-cyan-300">YOUR COUNTER · </span>
                {hud.bossCardPersonal}
              </div>
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-1">
              {(hud.bossCardPhases || []).map((ph) => (
                <span key={ph} className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-white/80 ring-1 ring-white/20">
                  {ph}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

{/* USP-3 Scenario title card */}
      {/* FRIC-7 larger combat labels */}
      {inRun && (
        <style>{`.combat-hud-boost{font-size:13px!important} .combat-hud-boost .text-\[10px\],.combat-hud-boost .text-\[9px\],.combat-hud-boost .text-\[8px\]{font-size:11px!important}`}</style>
      )}
      {inRun && (hud.scenarioIntroT ?? 0) > 0 && hud.phase === "playing" && (
        <div className="pointer-events-none absolute inset-0 z-25 flex items-center justify-center">
          <div
            className="message-pop w-[min(90vw,20rem)] rounded-3xl px-5 py-4 text-center ring-2 shadow-[0_0_40px_rgba(0,0,0,0.45)]"
            style={{
              background: "rgba(8,14,12,0.88)",
              borderColor: (hud.scenarioColor || "#5cf2ff") + "99",
              boxShadow: `0 0 40px ${(hud.scenarioColor || "#5cf2ff")}44`,
            }}
          >
            <div
              className="text-[10px] font-extrabold tracking-[0.28em]"
              style={{ color: hud.scenarioColor || "#5cf2ff" }}
            >
              ROOM RULE
            </div>
            <div className="mt-1 font-display text-xl font-black text-white">
              {hud.scenarioTitle || "STREET SWEEP"}
            </div>
            <div className="mt-1.5 text-[11px] leading-snug text-white/70">
              {hud.scenarioBlurb || "Clear the arena. Auto-fire while you move."}
            </div>
            {hud.storyChip && (
              <div className="mt-2 text-[10px] font-medium text-white/50">{hud.storyChip}</div>
            )}
          </div>
        </div>
      )}


      {/* S3 Mode teach */}
      {inRun && (hud.modeTeachT ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 top-[28%] z-30 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-gradient-to-br from-cyan-950/95 to-violet-950/90 px-4 py-3 text-center ring-2 ring-cyan-300/50 shadow-[0_0_40px_rgba(34,211,238,0.35)]">
            <div className="text-[10px] font-black tracking-[0.3em] text-cyan-300">WEAPON MODE</div>
            <div className="mt-1 font-display text-2xl font-black text-fg">{hud.modeTeachTitle || "MODE"}</div>
            <div className="mt-1 text-[11px] text-muted">{hud.modeTeachBlurb || "Each gun fights differently"}</div>
          </div>
        </div>
      )}
      {/* First 60s coach */}
      {inRun && hud.phase === "playing" && hud.first60Coach && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[22%] z-20 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-cyan-950/80 px-3 py-2 text-center text-[11px] font-extrabold text-cyan-50 ring-1 ring-cyan-300/50 shadow-[0_0_24px_rgba(34,211,238,0.25)]">
            {hud.first60Coach}
          </div>
        </div>
      )}
      {/* Fog law vignette */}
      {inRun && (hud.fogVisionMul ?? 1) < 0.95 && (
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            boxShadow: `inset 0 0 ${Math.round(120 / (hud.fogVisionMul || 0.7))}px rgba(2,6,23,0.75)`,
          }}
        />
      )}
      {inRun && hud.orbitBanned && hud.phase === "playing" && (
        <div className="pointer-events-none absolute left-1/2 top-[max(8.8rem,calc(env(safe-area-inset-top)+8.4rem))] z-16 -translate-x-1/2 rounded-full bg-pink-500/20 px-2 py-0.5 text-[9px] font-black text-pink-100 ring-1 ring-pink-300/40">
          LAW · NO ORBITS
        </div>
      )}

      {/* P0 plain-language room mood chip (no A² / N-score) */}
      {inRun && hud.phase === "playing" && (
        <div className="pointer-events-none absolute left-1/2 top-[max(5.2rem,calc(env(safe-area-inset-top)+4.8rem))] z-16 -translate-x-1/2">
          {(() => {
            const chip = hud.plainChip || plainCombatChip({ emoState: hud.emoState, emoBanner: hud.emoBanner, algoReason: hud.algoReason });
            return (
              <div
                className="max-w-[92vw] rounded-full px-3 py-1 text-center text-[9px] font-extrabold tracking-wide ring-1 backdrop-blur-sm"
                style={{
                  color: chip.color,
                  borderColor: chip.color + "66",
                  background: "rgba(8,14,12,0.78)",
                }}
              >
                {chip.line}
              </div>
            );
          })()}
        </div>
      )}

      {/* Weapon MODE verb */}
      {inRun && hud.phase === "playing" && hud.weaponModeVerb && (
        <div className="pointer-events-none absolute left-3 top-[max(7.6rem,calc(env(safe-area-inset-top)+7.2rem))] z-16">
          <div className="rounded-lg bg-black/55 px-2 py-1 ring-1 ring-cyan-400/40">
            <div className="text-[8px] font-black tracking-wider text-cyan-300/90">MODE</div>
            <div className="text-[11px] font-black text-cyan-50">{hud.weaponModeVerb}</div>
            <div className="text-[8px] text-white/60">{hud.weaponModeTag}</div>
          </div>
        </div>
      )}
      {inRun && hud.phase === "playing" && hud.kineticHint && (
        <div className="pointer-events-none absolute right-3 top-[max(5.4rem,calc(env(safe-area-inset-top)+5rem))] z-16 rounded-full bg-violet-950/70 px-2.5 py-1 text-[9px] font-black text-violet-100 ring-1 ring-violet-400/45">
          {hud.kineticHint}
        </div>
      )}
      {inRun && hud.phase === "playing" && hud.echoDashActive && (
        <div className="pointer-events-none absolute right-3 top-[max(7.6rem,calc(env(safe-area-inset-top)+7.2rem))] z-16 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[9px] font-black text-cyan-100 ring-1 ring-cyan-300/50">
          ECHO
        </div>
      )}

      {/* USP-2 Weapon identity chip */}
      {inRun && hud.phase === "playing" && (
        <div className="pointer-events-none absolute left-1/2 top-[max(3.5rem,calc(env(safe-area-inset-top)+3.2rem))] z-15 -translate-x-1/2">
          <div
            className="rounded-full px-3 py-1 text-center text-[10px] font-extrabold tracking-wide ring-1 backdrop-blur-sm transition-transform"
            style={{
              color: hud.weaponColor || "#5cf2ff",
              borderColor: (hud.weaponColor || "#5cf2ff") + "66",
              background: "rgba(8,14,12,0.72)",
              transform: (hud.weaponSwapAnim ?? 0) > 0.15 ? "scale(1.22)" : "scale(1)",
              boxShadow: (hud.weaponSwapAnim ?? 0) > 0.2 ? `0 0 20px ${(hud.weaponColor || "#5cf2ff")}55` : undefined,
            }}
          >
            ⚔ {hud.weaponName || "Pulse Rail"}
            {(hud.weaponTraits?.length ?? 0) > 0 && (
              <span className="ml-1 font-semibold text-white/55">
                · {hud.weaponTraits.slice(0, 2).join(" · ")}
              </span>
            )}
          </div>
        </div>
      )}

      
      {/* P1 Evolution ready */}
      {hud.phase === "playing" && (hud.evoBannerT ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-30 flex justify-center px-4">
          <div
            className="rounded-2xl border-2 px-5 py-2.5 text-center shadow-2xl"
            style={{
              borderColor: (hud.evoBannerColor || "#ffd166") + "cc",
              background: "linear-gradient(180deg,rgba(40,30,10,0.94),rgba(10,8,20,0.9))",
              opacity: Math.min(1, (hud.evoBannerT ?? 0)),
            }}
          >
            <div className="text-[10px] font-black tracking-[0.3em] text-amber-200/90">EVOLUTION READY</div>
            <div className="text-lg font-black" style={{ color: hud.evoBannerColor || "#ffd166" }}>
              {hud.evoBannerName || "COMBO EVO"}
            </div>
            <div className="text-[10px] font-semibold text-white/60">Pick it next level-up</div>
          </div>
        </div>
      )}

      {/* P1 Boss phase HUD */}
      {(hud.phase === "playing" || hud.phase === "boss_intro") && (hud.bossHpRatio ?? 0) > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[11%] z-20 flex justify-center px-6">
          <div className="w-full max-w-sm">
            <div className="mb-0.5 flex items-center justify-between text-[9px] font-black tracking-wider">
              <span style={{ color: hud.bossLegendColor || "#ffd166" }}>
                {hud.bossLegendTitle || "BOSS"}
              </span>
              <span className={hud.bossEnraged ? "text-rose-400 animate-pulse" : "text-white/50"}>
                {hud.bossEnraged ? "ENRAGE" : (hud.bossPhaseName || "PHASE").toUpperCase()}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-black/50 ring-1 ring-white/15">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${Math.max(2, (hud.bossHpRatio || 0) * 100)}%`,
                  background: hud.bossEnraged
                    ? "linear-gradient(90deg,#ff2d55,#ff9f1c)"
                    : "linear-gradient(90deg,#5cf2ff,#ffd166)",
                  boxShadow: hud.bossEnraged ? "0 0 12px #ff2d55" : "0 0 8px #5cf2ff66",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* P0 Treasure hint */}
      {hud.phase === "treasure" && (hud.treasureHintT ?? 0) > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[28%] z-20 flex justify-center">
          <div className="rounded-full bg-black/70 px-4 py-2 text-center text-xs font-extrabold text-amber-200 ring-1 ring-amber-400/40">
            ↑ WALK TO THE CHEST ↑
          </div>
        </div>
      )}

      
      {/* COMP_LOOP c4 multi-kill */}
      {hud.phase === "playing" && (hud.multiKillBannerT ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 top-[18%] z-30 flex justify-center">
          <div
            className="rounded-full px-6 py-2.5 text-center text-base font-black tracking-wider text-cyan-50 ring-2 ring-cyan-200/70 shadow-[0_0_28px_rgba(92,242,255,0.45)]"
            style={{
              background: "linear-gradient(90deg,rgba(0,50,70,0.95),rgba(20,100,120,0.9))",
              opacity: Math.min(1, (hud.multiKillBannerT || 0) * 1.2),
              transform: `scale(${1.05 + (hud.multiKillBannerT || 0) * 0.12})`,
            }}
          >
            ×{hud.multiKillCount || 0} {engine.meta.styleMode ? "COMBO STREAK" : "KILL STREAK"}
          </div>
        </div>
      )}

      {/* USP-1 Death cam — cinematic beat before revive */}
      
      {/* Elite banner P1 */}
      {hud.phase === "playing" && (hud.eliteBannerT ?? 0) > 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 top-[18%] z-30 flex justify-center px-4">
          <div
            className="rounded-2xl border-2 px-5 py-2.5 text-center shadow-2xl"
            style={{
              borderColor: "rgba(232,121,249,0.7)",
              background: "linear-gradient(180deg,rgba(40,10,50,0.92),rgba(10,8,20,0.88))",
              opacity: Math.min(1, (hud.eliteBannerT ?? 0) * 1.2),
              transform: `scale(${0.92 + Math.min(0.08, (hud.eliteBannerT ?? 0) * 0.1)})`,
            }}
          >
            <div className="text-[10px] font-black tracking-[0.35em] text-fuchsia-300/90">THREAT</div>
            <div className="text-xl font-black tracking-wide text-fuchsia-100 drop-shadow">ELITE</div>
            <div className="mt-0.5 max-w-[240px] text-[10px] font-semibold text-white/70">
              {hud.message?.includes("ELITE") ? hud.message : "Focus fire · kite · dash their burst"}
            </div>
          </div>
        </div>
      )}

      
      {victoryPose && (hud.phase === "clear_offer" || hud.phase === "treasure") && (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-[40] text-center">
          <div className="inline-block animate-bounce rounded-full bg-pink-500/90 px-5 py-2 font-display text-sm font-black text-white shadow-lg ring-2 ring-pink-200/50">
            {(VICTORY_POSES[(engine.meta.victoryPose as VictoryPoseId) || "salute"]?.emoji) || "✦"} LOOKS GOOD · CLEAR
          </div>
        </div>
      )}

      {/* Female F5: Assist offer on death */}
      {assistOffer && (hud.phase === "death_cam" || hud.phase === "gameover" || hud.phase === "revive") && (
        <div className="pointer-events-auto absolute inset-x-4 top-[12%] z-[55] mx-auto max-w-md rounded-2xl bg-gradient-to-r from-emerald-600/95 to-teal-700/95 p-4 shadow-xl ring-2 ring-emerald-300/40">
          <div className="text-sm font-black text-white">Play with Assist?</div>
          <p className="mt-1 text-[11px] text-emerald-50/90">−18% damage taken · larger HUD · fair, not paywall</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="min-h-11 flex-1 rounded-xl bg-white py-2 text-xs font-black text-emerald-900"
              onClick={() => {
                const next = acceptAssistOffer(engine.meta);
                engine.setMeta(next); saveMeta(next); setAssistOffer(false); setToast("ASSIST ON"); sfx.coin(); syncHud();
              }}
            >
              YES · ASSIST
            </button>
            <button
              type="button"
              className="min-h-11 flex-1 rounded-xl bg-black/30 py-2 text-xs font-bold text-white ring-1 ring-white/30"
              onClick={() => { markAssistOffered(); setAssistOffer(false); }}
            >
              NO THANKS
            </button>
          </div>
        </div>
      )}

      {hud.phase === "death_cam" && (
        <div className="pointer-events-none absolute inset-0 z-28 flex flex-col items-center justify-center bg-black/60">
          <div
            className="absolute inset-0"
            style={{ boxShadow: "inset 0 0 160px rgba(255,45,149,0.55)" }}
          />
          <div className="message-pop relative w-[min(94vw,22rem)] rounded-3xl bg-gradient-to-b from-rose-950/95 to-black/95 px-5 py-5 text-center ring-2 ring-rose-400/70 shadow-[0_0_56px_rgba(255,45,120,0.4)]">
            <div className="text-[10px] font-extrabold tracking-[0.4em] text-rose-300/95">
              {hud.warCardTitle || "WAR CARD"}
            </div>
            <div className="mt-1 font-display text-[11px] font-bold tracking-wide text-rose-200/80">
              {hud.warCardSubtitle || `${hud.deathGrade || "D"}-RANK · STAGE ${hud.stage}`}
            </div>
            <div className="mt-2 font-display text-4xl font-black text-rose-50">DOWN</div>
            <div className="mt-3 text-[10px] font-bold tracking-wider text-rose-300">DOWNED BY</div>
            <div className="font-display text-xl font-extrabold text-white">
              {hud.deathKiller || "FOE"}
            </div>
            <div className="mt-2 text-[11px] leading-snug text-white/80">
              {hud.warCardLine || `${hud.killCount} kills`}
            </div>
            <div className="mt-2 text-[11px] leading-snug text-amber-100/85">
              💡 {hud.deathTip || "Strafe · ECHO DASH · focus fire"}
            </div>
            {hud.warCardScars && (
              <div className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-[10px] font-semibold text-rose-100/90 ring-1 ring-rose-400/30">
                {hud.warCardScars}
              </div>
            )}
            <div className="mt-2 text-[9px] font-bold tracking-wider text-cyan-200/70">
              THE RUN REMEMBERS YOU
            </div>
            <div className="pointer-events-auto mt-3">
              <button
                type="button"
                className="min-h-11 w-full rounded-xl bg-rose-500 py-2.5 text-xs font-black text-white ring-1 ring-rose-200/50"
                onClick={() => void shareDeathRecap()}
              >
                SHARE WAR CARD
              </button>
            </div>
          </div>
        </div>
      )}

      
      {hud.almostRetryAvailable && (hud.phase === "death_cam" || hud.phase === "revive" || hud.phase === "gameover") && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-[28%] z-40 flex justify-center px-6">
          <button
            type="button"
            className="min-h-12 w-full max-w-sm animate-pulse rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 font-display text-sm font-black text-slate-900 shadow-[0_0_28px_rgba(255,180,50,0.55)] ring-2 ring-amber-200/60"
            onClick={() => {
              const ok = engine.almostRetry?.();
              if (ok) {
                try { haptic("success"); } catch { /* */ }
                showToast?.("Almost! · back in the fight");
                syncHud();
              }
            }}
          >
            ⚡ ✓ ALMOST! · FREE RETRY · RETRY
          </button>
        </div>
      )}

      {hud.phase === "revive" && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-bg/75 px-6 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 text-center ring-1 ring-border">
            <div className="font-display text-2xl font-bold text-primary">
              {t("REVIVE?", "复活？")}
            </div>
            {/* P2-2 death recap */}
            <div className="mt-3 rounded-2xl bg-black/35 px-3 py-2 text-left ring-1 ring-rose-400/30">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-bold tracking-wider text-rose-300">DOWNED BY</div>
                <div className="rounded-full bg-rose-500/30 px-2 py-0.5 text-[10px] font-extrabold text-rose-100">
                  RANK {hud.deathGrade || "—"}
                </div>
              </div>
              <div className="font-display text-sm font-extrabold text-white">
                {hud.deathKiller || "FOE"}
              </div>
              <div className="mt-1 text-[11px] leading-snug text-white/75">
                💡 {hud.deathTip || "Strafe, dash, focus fire"}
              </div>
              <button
                type="button"
                className="mt-2 text-[10px] font-bold text-accent underline"
                onClick={() => void shareDeathRecap()}
              >
                Share death card
              </button>
            </div>
            <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-2 font-display text-2xl font-bold text-accent ring-2 ring-accent/40">
              {Math.ceil(hud.reviveTimer)}
            </div>
            <p className="mt-3 text-sm font-semibold text-white/80">
              <span className="text-success">1) FREE first</span>
              {" · "}
              <span className="text-amber-200">2) Ad</span>
              {" · "}
              <span className="text-violet-200">3) Gems</span>
              {" — never forced."}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              {hud.freeReviveAvailable && (
                <button
                  type="button"
                  className="min-h-12 w-full rounded-xl bg-success py-3 font-display text-sm font-extrabold text-bg shadow-[0_0_28px_rgba(61,255,154,0.45)] ring-2 ring-success active:scale-[0.98] message-pop"
                  onClick={() => {
                    unlockAudio();
                    engine.revive(true);
                    syncHud();
                    void hapticNotification("success");
                  }}
                >
                  ✓ FREE REVIVE · KEEP RUN
                </button>
              )}
              {hud.freeReviveAvailable && (
                <div className="text-[10px] font-bold text-success">
                  First death is free — use it
                </div>
              )}
              {hud.adReviveAvailable && (
                <button
                  type="button"
                  className="min-h-12 w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 font-display text-sm font-bold text-white shadow-lg shadow-orange-500/25 active:scale-[0.98]"
                  onClick={async () => {
                    unlockAudio();
                    const res = await showRewardedAd("revive_paid");
                    if (res.rewarded) {
                      engine.revive(false);
                      syncHud();
                      void hapticNotification("success");
                      showToast(t("Ad revive — back in!", "广告复活成功！"));
                    } else {
                      showToast(t("Ad not finished — try again or end.", "广告未完成"));
                    }
                  }}
                >
                  {t("▶ WATCH AD · REVIVE", "▶ 看广告复活")}
                </button>
              )}
              <button
                type="button"
                className={`min-h-12 w-full rounded-xl py-3 font-display text-sm font-extrabold ring-1 active:scale-[0.98] ${
                  hud.gemReviveAvailable
                    ? "bg-violet-600/90 text-white ring-violet-300/50 shadow-[0_0_24px_rgba(167,139,250,0.4)]"
                    : "bg-surface-2 text-muted ring-border opacity-60"
                }`}
                disabled={!hud.gemReviveAvailable}
                onClick={() => {
                  unlockAudio();
                  const ok = engine.reviveWithGems();
                  syncHud();
                  if (ok) {
                    void hapticNotification("success");
                    showToast(`Gem revive · -${hud.gemReviveCost}◆`);
                  } else {
                    showToast(`Need ${hud.gemReviveCost}◆`);
                  }
                }}
              >
                ◆ GEM REVIVE · {hud.gemReviveCost ?? 40}
                <span className="mt-0.5 block text-[10px] font-bold opacity-80">
                  bal {engine.meta.gems ?? 0}◆
                </span>
              </button>
              <button
                type="button"
                className="min-h-12 w-full rounded-xl bg-surface-2 py-3 font-display text-sm font-bold text-muted ring-1 ring-border"
                onClick={() => {
                  unlockAudio();
                  engine.declineRevive();
                  syncHud();
                }}
              >
                {t("END RUN", "结束本局")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Run summary — monetization soft touch */}
      {hud.phase === "summary" && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-bg/85 px-5 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-surface-2 to-surface p-5 text-center ring-1 ring-primary/40">
            <div className="title-section title-section-gold">{t("RUN REPORT", "战报")}</div>
            <div className="title-hero mt-1 text-5xl">{hud.runGrade}</div>
            {hud.runMode === "boss_rush" && (
              <div className="mx-auto mt-2 inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-extrabold text-gold ring-1 ring-gold/50 message-pop">
                🏅 RUSH {Math.min(hud.bossRushIndex ?? 0, hud.bossRushTotal ?? 3)}/{hud.bossRushTotal ?? 3}
                · BEST {hud.bossRushBest ?? 0}
              </div>
            )}
            <button
              type="button"
              className="mt-2 min-h-10 rounded-xl bg-white/10 px-4 py-2 text-[11px] font-bold text-white ring-1 ring-white/20"
              onClick={() => void shareRunCard()}
            >
              {shareHint === "Copied!" ? "✓ COPIED SHARE CARD" : "📋 COPY SHARE CARD"}
            </button>
            <div
              className="mx-auto mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ring-1"
              style={{
                color: hud.archetypeColor,
                boxShadow: `0 0 20px ${hud.archetypeColor}33`,
                borderColor: hud.archetypeColor,
              }}
            >
              BUILD · {hud.archetypeName}
              {hud.evoCount > 0 ? ` · EVO×${hud.evoCount}` : ""}
            </div>
            <div className="mt-1 font-display text-lg font-bold text-primary">
              {t("STAGE", "关卡")} {hud.stage}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-bg/50 p-3">
                <div className="text-[10px] text-muted">{t("Kills", "击杀")}</div>
                <div className="font-display text-xl font-bold">{hud.killCount}</div>
              </div>
              <div className="rounded-xl bg-bg/50 p-3">
                <div className="text-[10px] text-muted">{t("Coins", "金币")}</div>
                <div className="font-display text-xl font-bold text-gold">₿{hud.runCoins}</div>
              </div>
              <div className="rounded-xl bg-bg/50 p-3">
                <div className="text-[10px] text-muted">{t("Combo", "连击")}</div>
                <div className="font-display text-xl font-bold text-accent">{hud.maxCombo}</div>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 min-h-12 w-full rounded-xl bg-gold/15 py-3 text-sm font-bold text-gold ring-1 ring-gold/40 active:scale-[0.98]"
              onClick={async () => {
                unlockAudio();
                const res = await showRewardedAd("summary_double");
                if (res.rewarded) {
                  engine.claimAdBonus();
                  syncHud();
                  showToast(t("+50% coins claimed", "已领取 +50% 金币"));
                } else {
                  showToast(t("Watch full ad to claim bonus", "看完广告领取奖励"));
                }
              }}
            >
              {t("▶ WATCH AD · +50% COINS", "▶ 看广告 +50% 金币")}
            </button>
            {hud.stage >= 3 && (
              <button
                type="button"
                className="mt-2 min-h-11 w-full rounded-xl bg-gradient-to-r from-violet-600/80 to-fuchsia-600/80 py-2.5 text-xs font-bold text-white ring-1 ring-white/20 active:scale-[0.98]"
                onClick={async () => {
                  unlockAudio();
                  const res = await purchaseProduct(engine.meta, "starter_pack");
                  if (res.ok) {
                    if (res.meta) engine.setMeta(res.meta);
                    else engine.refreshMeta();
                    syncHud();
                    showToast(t("Starter pack unlocked!", "新手礼包已解锁！"));
                  } else {
                    showToast(res.error || t("Purchase unavailable", "购买不可用"));
                  }
                }}
              >
                {t(`★ ${localPack.badge} · ${localPack.priceLabel}`, "★ 新手礼包 · 超值")}
              </button>
            )}
            <button
              type="button"
              className="mt-3 min-h-14 w-full rounded-2xl bg-gradient-to-r from-primary to-[#ff6b9d] py-4 font-display text-base font-bold active:scale-[0.98]"
              onClick={() => {
                unlockAudio();
                softTrack("first_play");
                engine.startRun("standard");
                setScreen("play");
                syncHud();
              }}
            >
              {t("RUN AGAIN", "再来一局")}
            </button>
            <button
              type="button"
              className="mt-2 min-h-11 w-full rounded-2xl py-2 text-sm text-muted"
              onClick={() => {
                engine.goTitle();
                  try { setContinueLabel(engine.peekCheckpoint?.()?.label ?? null); } catch { /* */ }
                setScreen("home");
                syncHud();
              }}
            >
              {t("Home · Upgrade Hangar", "主页 · 去强化机库")}
            </button>
          </div>
        </div>
      )}

      
      
      
      {showMonChecklist && (
        <div className="absolute inset-0 z-[56] flex items-end justify-center bg-black/70 px-3 pb-6 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-surface p-4 ring-1 ring-border">
            <div className="flex items-center justify-between">
              <div className="title-screen">STORE GATES</div>
              <button type="button" className="text-sm text-muted" onClick={() => setShowMonChecklist(false)}>
                Close
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted">{monReadinessLine()}</p>
            <div className="mt-3 space-y-1.5">
              {(() => {
                const s = probeNativeMonetization();
                const rows: [string, string, boolean][] = [
                  ["Platform", s.platform.toUpperCase(), true],
                  ["Ads env", s.adsConfigured ? "OK" : "SET VITE_ADMOB_*", s.adsConfigured],
                  ["Firebase", s.firebaseConfigured ? "OK" : "SET VITE_FIREBASE_*", s.firebaseConfigured],
                  ["AdMob plugin", s.admobPlugin ? "OK" : s.isNative ? "INIT" : "web n/a", s.admobPlugin || !s.isNative],
                  ["IAP plugin", s.iapPlugin ? "OK" : s.isNative ? "INIT" : "web n/a", s.iapPlugin || !s.isNative],
                  ["Store ready", s.readyForStore ? "YES" : "NO", s.readyForStore],
                ];
                return rows.map(([label, val, ok]) => (
                  <div
                    key={label}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ring-1 ${
                      ok ? "bg-emerald-500/15 ring-emerald-400/40 text-emerald-100" : "bg-rose-500/10 ring-rose-400/30 text-rose-100"
                    }`}
                  >
                    <span className="font-bold">{ok ? "✓" : "·"} {label}</span>
                    <span className="font-semibold opacity-90">{val}</span>
                  </div>
                ));
              })()}
            </div>
            <button
              type="button"
              className="mt-3 min-h-11 w-full rounded-xl bg-accent py-2.5 text-xs font-extrabold text-bg"
              onClick={() => {
                const r = runMonQaSmoke();
                setToast(r.ok ? "Mon QA PASS · gate updated" : "Mon QA FAIL");
                sfx.click();
              }}
            >
              RUN MON QA SMOKE
            </button>
            <div className="mt-1 text-center text-[10px] text-muted">
              Proof: {isDeviceMonProofed() ? "GREEN" : "RED"} · soft-launch gate
            </div>
            <button
              type="button"
              className="mt-2 w-full rounded-xl bg-surface-2 py-2 text-[10px] font-bold text-muted ring-1 ring-border"
              onClick={() => {
                clearMonQaPass();
                setToast("Mon proof cleared");
              }}
            >
              Clear mon proof
            </button>
            <button
              type="button"
              className="mt-2 w-full rounded-xl bg-surface-2 py-2 text-xs font-bold text-muted ring-1 ring-border"
              onClick={() => {
                setShowMonChecklist(false);
                setScreen("legal");
              }}
            >
              Privacy & legal
            </button>
          </div>
        </div>
      )}

      {/* 14-day login calendar */}
      {showCalendar && (
        <div className="absolute inset-0 z-[55] flex items-end justify-center bg-black/70 px-3 pb-6 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-surface p-4 ring-1 ring-border">
            <div className="flex items-center justify-between">
              <div className="title-screen">14-DAY LOGIN</div>
              <button type="button" className="text-sm text-muted" onClick={() => setShowCalendar(false)}>
                Close
              </button>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {LOGIN_CALENDAR.map((d) => {
                const done = (engine.meta.calendarDay ?? 0) >= d.day;
                return (
                  <div
                    key={d.day}
                    className={`rounded-lg p-1.5 text-center text-[9px] ring-1 ${
                      done ? "bg-gold/25 ring-gold/40 text-gold" : "bg-surface-2 ring-border text-muted"
                    }`}
                  >
                    <div className="font-bold">D{d.day}</div>
                    <div>{d.gems}◆</div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className="mt-4 min-h-12 w-full rounded-xl bg-gold py-3 font-display text-sm font-extrabold text-bg disabled:opacity-40"
              disabled={!canClaimCalendar(engine.meta)}
              onClick={() => {
                const res = claimLoginCalendar(engine.meta);
                if (res) {
                  engine.meta = res.meta;
                  setCalendarJuice(true);
                  setToast(`Day ${res.day} · +${res.coins}₿ +${res.gems}◆`);
                  syncHud();
                  sfx.coin();
                  sfx.levelUp();
                  window.setTimeout(() => setCalendarJuice(false), 1600);
                }
              }}
            >
              {canClaimCalendar(engine.meta) ? "CLAIM TODAY" : "COME BACK TOMORROW"}
            </button>
            {calendarJuice && (
              <div className="calendar-juice pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="rounded-3xl bg-gold/95 px-6 py-4 text-center font-display text-xl font-extrabold text-bg shadow-[0_0_48px_rgba(255,209,102,0.8)]">
                  🎁 STREAK CHEST
                  <div className="text-sm font-bold">OPENED</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Starter pack post first boss */}
      {canMonModal && showStarterPack && (
        <div className="absolute inset-0 z-[58] flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-b from-amber-500/25 via-surface to-emerald-950 text-center ring-2 ring-gold/60 shadow-[0_0_56px_rgba(255,209,102,0.4)]">
            <div className="relative h-24 bg-[linear-gradient(135deg,#0c4a6e,#14532d,#78350f)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(255,209,102,0.35),transparent_60%)]" />
              <div className="absolute inset-x-0 bottom-2 text-center text-[10px] font-black tracking-[0.25em] text-gold">
                FAIR · COSMETICS FIRST
              </div>
              <div className="absolute left-1/2 top-3 -translate-x-1/2 text-3xl">★</div>
            </div>
            <div className="p-6 pt-4">
              <div className="title-section title-section-gold">STARTER JOURNEY</div>
              <div className="title-modal mt-1">One-time pilot kit</div>
              <p className="mt-2 text-sm text-muted">
                After first boss · optional · no combat power paywall.
              </p>
              <div className="mt-3 rounded-xl bg-emerald-500/15 px-2 py-1.5 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-400/30">
                BEST FIRST BUY · one-time · cosmetics fuel only
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {starterShowcaseAligned().map((c) => (
                  <div key={c.label} className="rounded-2xl bg-black/35 px-1 py-2 ring-1 ring-gold/30">
                    <div className="text-lg">{c.icon}</div>
                    <div className="text-[10px] font-black text-fg">{c.label}</div>
                    <div className="text-[8px] text-muted">{c.sub}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-5 min-h-12 w-full rounded-xl bg-gold py-3 font-display text-sm font-extrabold text-bg shadow-[0_0_24px_rgba(255,209,102,0.45)] active:scale-[0.98]"
                onClick={async () => {
                  unlockAudio();
                  monFunnelTrack("starter_click", { sku: "starter_pack" });
                  monFunnelTrack("iap_click", { sku: "starter_pack" });
                  const r = await purchaseProduct(engine.meta, "starter_pack");
                  engine.meta = {
                    ...(r.meta ?? engine.meta),
                    starterPackSeen: true,
                    starterPackBought: r.ok || engine.meta.starterPackBought,
                    starterPackReofferPending: false,
                  };
                  if (r.ok) {
                    monFunnelTrack("starter_buy", { sku: "starter_pack", value: 1.99 });
                    monFunnelTrack("iap_purchase", { sku: "starter_pack" });
                    monFunnelTrack("first_purchase", { sku: "starter_pack" });
                  }
                  saveMeta(engine.meta);
                  setShowStarterPack(false); markCycleDone("starter_not_now");
                  syncHud();
                  if (r.ok) showToast(t("Starter unlocked · fair path boosted", "新手礼包已解锁！"));
                }}
              >
                GET STARTER · $1.99
              </button>
              <button
                type="button"
                className="mt-2 min-h-10 w-full text-sm font-bold text-muted"
                onClick={() => {
                  monFunnelTrack("starter_dismiss", { sku: "starter_pack" });
                  // one re-offer later allowed
                  engine.meta = {
                    ...engine.meta,
                    starterPackSeen: true,
                    starterPackReofferPending: false,
                  };
                  saveMeta(engine.meta);
                  setShowStarterPack(false); markCycleDone("starter_not_now");
                }}
              >
                No thanks · keep fair free path
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SH-1 soft rate prompt (once after stage 5+) */}
      {showRatePrompt && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm">
          <div className="rate-prompt-card w-full max-w-sm rounded-3xl bg-surface p-6 text-center ring-2 ring-gold/50 shadow-[0_0_40px_rgba(255,209,102,0.3)]">
            <div className="title-section title-section-gold">ENJOYING {GAME_IDENTITY.titleShort}?</div>
            <div className="title-modal mt-2">Rate the run</div>
            <p className="mt-2 text-sm text-muted">
              30 seconds — helps more pilots find the meadow. No pressure.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                className="min-h-12 w-full rounded-xl bg-gold py-3 font-display text-sm font-extrabold text-bg active:scale-[0.98]"
                onClick={() => {
                  engine.meta = { ...engine.meta, ratePromptShown: true };
                  saveMeta(engine.meta);
                  setShowRatePrompt(false);
                  sfx.click();
                  // Native store review can hook here later
                  window.open("https://apps.apple.com", "_blank", "noopener");
                }}
              >
                ★★★★★ RATE
              </button>
              <button
                type="button"
                className="min-h-11 w-full rounded-xl bg-surface-2 py-2.5 text-sm font-bold text-muted ring-1 ring-border"
                onClick={() => {
                  engine.meta = { ...engine.meta, ratePromptShown: true };
                  saveMeta(engine.meta);
                  setShowRatePrompt(false);
                }}
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-50 flex justify-center px-4">
          <div className="rounded-full bg-surface px-5 py-2.5 font-display text-sm font-bold text-gold shadow-xl ring-1 ring-gold/40">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
