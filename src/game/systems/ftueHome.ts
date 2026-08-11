/**
 * Home FTUE coach — first 60s before first run (D1 quality).
 * P0 playtest: 2-step fast path (welcome → play).
 */
export type HomeFtueStep = "welcome" | "modes" | "shop" | "play" | "done";

/** P0: only welcome + play (modes/shop still in copy map for legacy) */
export const HOME_FTUE_STEPS: HomeFtueStep[] = ["welcome", "play"];

export const HOME_FTUE = {
  storageKey: "revoxel-home-ftue-v1",
  welcome: {
    title: "WELCOME PILOT",
    body: "30 seconds to fun · drag move · auto-shoot · Stage 5 boss goal.",
    cta: "NEXT",
  },
  modes: {
    title: "YOUR RUNS",
    body: "PLAY FREE main path · 5/10/15 min sessions · no energy wall.",
    cta: "NEXT",
  },
  shop: {
    title: "LOOKS & GUNS",
    body: "SHOP remembers your ♀/♂ tab. Cosmetics only · no gacha.",
    cta: "NEXT",
  },
  play: {
    title: "TAP PLAY",
    body: "First kill under 45s. Dash = Echo ghost. Fair shop · no P2W.",
    cta: "LET\'S GO",
  },
} as const;

export function isHomeFtueDone(): boolean {
  try {
    return localStorage.getItem(HOME_FTUE.storageKey) === "1";
  } catch {
    return true;
  }
}

export function markHomeFtueDone(): void {
  try {
    localStorage.setItem(HOME_FTUE.storageKey, "1");
  } catch {
    /* */
  }
}

export function homeFtueCopy(step: HomeFtueStep) {
  if (step === "done") return HOME_FTUE.play;
  return HOME_FTUE[step];
}

/** In-run progress — P0 fast 3-step */
export function ftueRunProgress(step: string): { i: number; n: number; label: string } {
  // P0 #29: 4-step max — move → fight → echo → done (draft/portal folded)
  const order = ["move", "fight", "echo", "done"];
  const collapse: Record<string, string> = {
    move: "move",
    fight: "fight",
    draft: "fight",
    portal: "echo",
    boss_goal: "echo",
    echo: "echo",
    done: "done",
    none: "done",
  };
  const s = collapse[step] || "move";
  const i = Math.max(0, order.indexOf(s));
  const labels: Record<string, string> = {
    move: "Move",
    fight: "Fight",
    echo: "Echo",
    done: "Done",
  };
  return {
    i: s === "done" ? 4 : Math.min(4, i + 1),
    n: 4,
    label: labels[s] || "Tip",
  };
}
