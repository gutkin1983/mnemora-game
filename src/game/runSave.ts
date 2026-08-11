/**
 * Mid-run checkpoint — resume after app background / tab close.
 * Hybridcasual-safe: player + build + stage progress + simplified enemies.
 */
import type {
  AbilityId,
  Enemy,
  EnemyKind,
  GamePhase,
  PlayerStats,
  ProgressPickId,
  WeaponId,
} from "./types";
import type { RunMode } from "./systems/chapterHub";
import type { FtueStep } from "./progress";

const RUN_KEY = "revoxel-run-checkpoint-v1";
function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

const MAX_AGE_MS = 1000 * 60 * 60 * 48; // 48h

export type EnemySnap = {
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  isBoss: boolean;
  isElite: boolean;
  eliteModId?: string;
  eliteModLabel?: string;
  eliteModColor?: string;
  bossId?: string;
  bossName?: string;
  phase?: number;
};

export type RunCheckpoint = {
  v: 1;
  savedAt: number;
  runMode: RunMode;
  phase: GamePhase;
  stage: number;
  chapter: number;
  runSeed: number;
  killCount: number;
  combo: number;
  maxCombo: number;
  player: PlayerStats;
  px: number;
  py: number;
  weapon: WeaponId;
  owned: [AbilityId | string, number][];
  unlockedEvos: string[];
  pendingLevelUps: number;
  choices: ProgressPickId[];
  freeRevivesLeft: number;
  adRevivesLeft: number;
  lastStandUsed: boolean;
  ultMeter: number;
  bossRushIndex: number;
  bossRushTotal: number;
  currentBossId: string | null;
  ftueStep: FtueStep | "none" | string;
  enemies: EnemySnap[];
  /** human label for CONTINUE button */
  label: string;
};

export function checkpointLabel(c: RunCheckpoint): string {
  const mode =
    c.runMode === "boss_rush" ? "RUSH" : c.runMode === "quick" ? "5-MIN" : "CH";
  return `${mode} · Stage ${c.stage} · Lv.${c.player.level}`;
}

export function saveRunCheckpoint(cp: RunCheckpoint): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify({ ...cp, savedAt: Date.now() }));
  } catch {
    /* quota */
  }
}

export function loadRunCheckpoint(): RunCheckpoint | null {
  if (!canUseStorage()) return null;
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as RunCheckpoint;
    if (!c || c.v !== 1) return null;
    if (Date.now() - (c.savedAt || 0) > MAX_AGE_MS) {
      clearRunCheckpoint();
      return null;
    }
    // only resume active run phases
    const okPhases: GamePhase[] = [
      "playing",
      "levelup",
      "clear",
      "clear_offer",
      "treasure",
      "boss_intro",
      "pick_start",
      "stage_transition",
      "chapter_hub",
    ];
    if (!okPhases.includes(c.phase)) return null;
    return c;
  } catch {
    return null;
  }
}

export function clearRunCheckpoint(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    /* */
  }
}

export function hasRunCheckpoint(): boolean {
  return !!loadRunCheckpoint();
}

export function enemyToSnap(e: Enemy): EnemySnap | null {
  if (!e.alive) return null;
  return {
    kind: e.kind,
    x: e.x,
    y: e.y,
    hp: e.hp,
    maxHp: e.maxHp,
    isBoss: !!e.isBoss,
    isElite: !!e.isElite,
    eliteModId: e.eliteModId,
    eliteModLabel: e.eliteModLabel,
    eliteModColor: e.eliteModColor,
    bossId: e.bossId,
    bossName: e.bossName,
    phase: e.phase,
  };
}
