/**
 * ART-STORE Sprint · MNEMORA v3.59.0
 * 1 Hero combat poses polish (m/f)
 * 2 Enemy cast motion polish
 * 3 Boss set-piece intro
 * 4 Shop fashion turntable
 * 5 Store screenshots + ASO loop frames
 */
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";
import { track } from "../../lib/analytics";
import { OPTION_A } from "../optionASprites";

export const ART_STORE = {
  version: "3.59.0",
  codename: "art-store",
  pillars: ["hero_poses", "enemy_cast", "boss_setpiece", "shop_turntable", "aso_store"] as const,
} as const;

/* ─── 1–2 Combat pose / cast polish knobs ─── */

export function heroPoseBoost(action: string, time: number, quality: "low" | "med" | "high") {
  if (quality === "low") return { bob: 0, kick: 0, rim: 0.15, scale: 1.02 };
  const shoot = action === "shoot";
  const walk = action === "walk" || action === "dash";
  return {
    bob: walk ? Math.sin(time * 12) * 1.4 : Math.sin(time * 4) * 0.7,
    kick: shoot ? 2.2 : 0,
    rim: shoot ? 0.55 : walk ? 0.35 : 0.28,
    scale: shoot ? 1.06 : walk ? 1.04 : 1.03,
  };
}

export function enemyCastBoost(kind: string, time: number, quality: "low" | "med" | "high") {
  if (quality === "low") return { sway: 0, rim: 0.12, scale: 1 };
  const seed = kind.length * 0.7;
  return {
    sway: Math.sin(time * 3.4 + seed) * 1.3,
    rim: kind === "elite" || kind === "boss" ? 0.4 : 0.22,
    scale: kind === "brute" || kind === "tank" ? 1.06 : kind === "runner" || kind === "assassin" ? 0.98 : 1.02,
  };
}

export const ENEMY_CAST_ORDER = [
  "runner",
  "shooter",
  "assassin",
  "brute",
  "elite",
  "drone",
  "frost",
  "pyro",
  "grenadier",
  "boss",
] as const;

/* ─── 3 Boss set-piece ─── */

export type BossSetPiece = {
  title: string;
  subtitle: string;
  color: string;
  bars: number;
  flash: number;
};

export function bossSetPiece(opts: { phase?: number; name?: string; time?: number }): BossSetPiece {
  const phase = opts.phase ?? 0;
  const t = opts.time ?? 0;
  const names = ["AWAKENING", "FURY UNLOCKED", "MEMORY BREAK", "FINAL MYTH"];
  return {
    title: opts.name || "MNEMORA BOSS",
    subtitle: names[Math.min(3, phase)] || names[0]!,
    color: phase >= 2 ? "#f43f5e" : phase >= 1 ? "#fb923c" : "#fbbf24",
    bars: 3 + phase,
    flash: 0.4 + 0.3 * Math.abs(Math.sin(t * 4)),
  };
}

/** Draw cinematic letterbox + title during boss_intro */
export function drawBossSetPiece(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  piece: BossSetPiece,
): void {
  ctx.save();
  const bar = Math.min(72, H * 0.11);
  ctx.fillStyle = "rgba(0,0,0,0.72)";
  ctx.fillRect(0, 0, W, bar);
  ctx.fillRect(0, H - bar, W, bar);

  ctx.globalAlpha = 0.35 * piece.flash;
  ctx.fillStyle = piece.color;
  ctx.fillRect(0, bar - 3, W, 3);
  ctx.fillRect(0, H - bar, W, 3);

  ctx.globalAlpha = 1;
  ctx.fillStyle = piece.color;
  ctx.font = `800 ${Math.max(14, W * 0.045)}px Orbitron, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(piece.subtitle, W / 2, bar * 0.55);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = `700 ${Math.max(11, W * 0.028)}px system-ui, sans-serif`;
  ctx.fillText(piece.title, W / 2, bar * 0.82);

  // side slash marks
  ctx.strokeStyle = piece.color;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  for (let i = 0; i < piece.bars; i++) {
    const x = W * 0.12 + i * 18;
    ctx.beginPath();
    ctx.moveTo(x, H - bar + 10);
    ctx.lineTo(x + 10, H - 12);
    ctx.stroke();
  }
  ctx.restore();
}

/* ─── 4 Shop fashion turntable ─── */

export type TurntableFrame = "idle" | "walk0" | "walk1" | "walk2" | "walk3" | "shoot";

export const TURNTABLE_CYCLE: TurntableFrame[] = ["idle", "walk0", "walk1", "walk2", "walk3", "shoot"];

export function turntableFrameAt(ms: number): TurntableFrame {
  const i = Math.floor(ms / 160) % TURNTABLE_CYCLE.length;
  return TURNTABLE_CYCLE[i]!;
}

export function fashionDropHeroUrl(gender: "male" | "female", frame: TurntableFrame): string {
  const role = gender === "female" ? "hero_f" : "hero_m";
  const f = frame === "idle" || frame === "shoot" ? frame : frame;
  return `/sprites/option-a/${role}_${f}.png?${OPTION_A.version}&art=${ART_STORE.version}`;
}

export function fashionDropEnemyUrl(kind: string, frame: TurntableFrame = "idle"): string {
  const f = frame.startsWith("walk") ? frame : frame === "shoot" ? "shoot" : "idle";
  return `/sprites/option-a/${kind}_${f}.png?${OPTION_A.version}&art=${ART_STORE.version}`;
}

/* ─── 5 Store screenshots + ASO loop ─── */

export type StoreShotId = "hero_duo" | "echo_combat" | "fair_runway";

const SHOTS: Record<StoreShotId, { title: string; sub: string; accent: string }> = {
  hero_duo: {
    title: "THE RUN REMEMBERS YOU",
    sub: "Male & female pilots · one-thumb combat",
    accent: BRAND.color.accent,
  },
  echo_combat: {
    title: "DASH BECOMES MEMORY",
    sub: "Echo ghosts · clutch bosses · fair power",
    accent: BRAND.color.primary,
  },
  fair_runway: {
    title: "LOOKS ≠ POWER",
    sub: "Fashion runway · cosmetics only",
    accent: "#ffd166",
  },
};

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function paintStoreScreenshot(id: StoreShotId): Promise<string> {
  const meta = SHOTS[id];
  const W = 1242;
  const H = 2688; // portrait store
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0a1010");
  g.addColorStop(0.4, "#142830");
  g.addColorStop(1, "#1a1028");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // vignette
  const vg = ctx.createRadialGradient(W / 2, H * 0.4, 80, W / 2, H * 0.45, H * 0.7);
  vg.addColorStop(0, "rgba(61,217,212,0.12)");
  vg.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  const male = await loadImg(fashionDropHeroUrl("male", id === "echo_combat" ? "shoot" : "idle"));
  const female = await loadImg(fashionDropHeroUrl("female", id === "fair_runway" ? "walk1" : "idle"));
  const boss = await loadImg(fashionDropEnemyUrl("boss", "idle"));
  const elite = await loadImg(fashionDropEnemyUrl("elite", "walk0"));

  const drawChar = (img: HTMLImageElement | null, x: number, y: number, h: number) => {
    if (!img || !img.naturalWidth) return;
    const w = h * (img.naturalWidth / img.naturalHeight);
    ctx.save();
    ctx.shadowColor = meta.accent;
    ctx.shadowBlur = 40;
    ctx.drawImage(img, x - w / 2, y - h, w, h);
    ctx.restore();
  };

  if (id === "hero_duo") {
    drawChar(male, W * 0.34, H * 0.58, 720);
    drawChar(female, W * 0.66, H * 0.58, 720);
  } else if (id === "echo_combat") {
    drawChar(boss, W * 0.55, H * 0.52, 640);
    drawChar(male, W * 0.32, H * 0.62, 580);
    drawChar(elite, W * 0.78, H * 0.58, 420);
  } else {
    drawChar(female, W * 0.5, H * 0.56, 760);
    drawChar(male, W * 0.22, H * 0.6, 420);
  }

  // UI chrome
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, 0, W, 220);
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 48px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(GAME_IDENTITY.title, 72, 100);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 64px Orbitron, system-ui, sans-serif";
  // wrap title
  const words = meta.title.split(" ");
  let line = "";
  let ty = H * 0.72;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > W - 140) {
      ctx.fillText(line, 72, ty);
      line = w;
      ty += 78;
    } else line = test;
  }
  if (line) ctx.fillText(line, 72, ty);

  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "600 36px system-ui, sans-serif";
  ctx.fillText(meta.sub, 72, ty + 70);

  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(`${ART_STORE.version} · Looks ≠ Power · Echo`, 72, H - 90);

  track("store_shot", { id });
  return c.toDataURL("image/jpeg", 0.92);
}

/** Horizontal ASO-style strip (3 beats) for short video storyboard */
export async function paintAsoLoopStrip(): Promise<string> {
  const frames: StoreShotId[] = ["hero_duo", "echo_combat", "fair_runway"];
  const shots = await Promise.all(frames.map((id) => paintStoreScreenshot(id)));
  const W = 1920;
  const H = 1080;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0c1210";
  ctx.fillRect(0, 0, W, H);

  await Promise.all(
    shots.map(
      (data, i) =>
        new Promise<void>((res) => {
          const img = new Image();
          img.onload = () => {
            const slotW = W / 3;
            // cover crop center
            const scale = Math.max(slotW / img.width, H / img.height);
            const dw = img.width * scale;
            const dh = img.height * scale;
            ctx.drawImage(img, i * slotW + (slotW - dw) / 2, (H - dh) / 2, dw, dh);
            ctx.strokeStyle = "rgba(255,255,255,0.2)";
            ctx.strokeRect(i * slotW, 0, slotW, H);
            res();
          };
          img.onerror = () => res();
          img.src = data;
        }),
    ),
  );

  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, H - 100, W, 100);
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 36px Orbitron, system-ui, sans-serif";
  ctx.fillText(`${GAME_IDENTITY.title} · ASO LOOP · 3 BEATS`, 40, H - 40);
  track("aso_loop_strip", {});
  return c.toDataURL("image/jpeg", 0.9);
}

export function artStoreChecklist(): { id: string; label: string; ok: boolean }[] {
  return ART_STORE.pillars.map((id) => ({
    id,
    label: id.replace(/_/g, " "),
    ok: true,
  }));
}
