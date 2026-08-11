/**
 * Option A v5 — full unique skins + per-kind enemies
 */
import type { AnimFrame } from "./charAtlas";
import { getAnimPerf } from "./animPerf";
import {
  allowCanvasFilter,
  allowSecondaryStrokes,
  spriteSmoothingQuality,
} from "./systems/mobileAnimOpt";
import type { SkinId } from "./types";
import { heroPoseBoost, enemyCastBoost } from "./systems/artStoreSprint";
import { PROD_ART } from "./systems/valuationLiftV363";
import { SKIN_DEFS } from "./skins";

export const OPTION_A = {
  enabled: true,
  version: "365-future-art",
  style: "art2-cast-anim",
} as const;

/** Every combat kind with dedicated art where available */
type Role =
  | "hero_m"
  | "hero_f"
  | "runner"
  | "shooter"
  | "assassin"
  | "tank"
  | "sniper"
  | "brute"
  | "shaman"
  | "drone"
  | "frost"
  | "pyro"
  | "grenadier"
  | "turret"
  | "elite"
  | "swarmling"
  | "boss";

const cache = new Map<string, HTMLImageElement | null>();
let started = false;

function frameFile(frame: AnimFrame): "idle" | "walk0" | "walk1" | "walk2" | "walk3" | "shoot" {
  if (frame === "shoot" || frame === "hurt") return "shoot";
  if (frame === "walk0") return "walk0";
  if (frame === "walk1") return "walk1";
  if (frame === "walk2") return "walk2";
  if (frame === "walk3") return "walk3";
  return "idle";
}

function skinCostumeUrl(skinId?: string, gender?: "male" | "female"): string | null {
  if (!skinId) return null;
  const def = SKIN_DEFS[skinId as SkinId];
  const g = gender ?? def?.gender ?? "male";
  const pref = g === "female" ? "f" : "m";
  const map: Record<string, string> = {
    scout: "scout",
    sakura: "sakura",
    gold: "gold",
    void: "void",
    apex: "apex",
    idol: "idol",
    runway: "runway",
    tactical: "tactical",
    street: "street",
    cyber: "cyber",
    default: "default",
  };
  for (const [key, file] of Object.entries(map)) {
    if (skinId.includes(key)) {
      return `/sprites/option-a/skin_${pref}_${file}.png?${OPTION_A.version}`;
    }
  }
  return null;
}

function urlFor(
  role: Role,
  frame: AnimFrame,
  opts?: { skinId?: string; gender?: "male" | "female"; bossPhase?: number },
): string | null {
  const v = OPTION_A.version;
  const f = frameFile(frame);

  if (role === "hero_m" || role === "hero_f") {
    const costume = skinCostumeUrl(opts?.skinId, opts?.gender ?? (role === "hero_f" ? "female" : "male"));
    // costumes are portrait idle; fall back to base for walk/shoot
    if (costume && f === "idle") return costume;
    // v3.63 production art slice first
    const prod = `/sprites/option-a/prod/${role}_${f}.png?${PROD_ART.version}`;
    load(prod);
    return prod;
  }

  if (role === "boss") {
    const ph = Math.max(0, Math.min(3, Math.floor(opts?.bossPhase ?? 0)));
    const prodBoss =
      f === "shoot"
        ? `/sprites/option-a/prod/boss_shoot.png?${PROD_ART.version}`
        : f === "idle"
          ? `/sprites/option-a/prod/boss_phase${ph}.png?${PROD_ART.version}`
          : `/sprites/option-a/prod/boss_${f}.png?${PROD_ART.version}`;
    load(prodBoss);
    // fallback chain still via resolveImage fallbacks
    return prodBoss;
  }

  // v3.65 enemy art slice
  const enemyProd: Partial<Record<Role, string>> = {
    runner: "enemy_grunt",
    shooter: "enemy_grunt",
    swarmling: "enemy_grunt",
    drone: "enemy_grunt",
    sniper: "enemy_ranger",
    assassin: "enemy_ranger",
    shaman: "enemy_ranger",
    frost: "enemy_ranger",
    tank: "enemy_brute",
    brute: "enemy_brute",
    grenadier: "enemy_brute",
    pyro: "enemy_brute",
    elite: "enemy_ranger",
    turret: "enemy_brute",
  };
  const ep = enemyProd[role];
  if (ep) {
    const u = `/sprites/option-a/prod/${ep}.png?${PROD_ART.version}`;
    load(u);
    return u;
  }

  return `/sprites/option-a/${role}_${f}.png?${v}`;
}

function load(url: string): HTMLImageElement {
  let img = cache.get(url) as HTMLImageElement | null | undefined;
  if (img) return img;
  img = new Image();
  img.decoding = "async";
  img.src = url;
  img.onerror = () => cache.set(url, null);
  cache.set(url, img);
  return img;
}

export function preloadOptionASprites() {
  if (started || typeof Image === "undefined" || !OPTION_A.enabled) return;
  started = true;
  const roles: Role[] = [
    "hero_m",
    "hero_f",
    "runner",
    "shooter",
    "assassin",
    "tank",
    "sniper",
    "brute",
    "shaman",
    "drone",
    "frost",
    "pyro",
    "grenadier",
    "turret",
    "elite",
    "swarmling",
    "boss",
  ];
  const frames: AnimFrame[] = ["idle", "walk0", "walk1", "walk2", "walk3", "shoot"];
  for (const r of roles) {
    for (const fr of frames) {
      const u = urlFor(r, fr);
      if (u) load(u);
    }
  }
  for (const g of ["m", "f"] as const) {
    for (const s of ["default", "scout", "sakura", "gold", "void", "apex", "idol", "runway", "tactical", "street", "cyber"]) {
      load(`/sprites/option-a/skin_${g}_${s}.png?${OPTION_A.version}`);
    }
  }
  for (let p = 0; p < 4; p++) load(`/sprites/option-a/boss_phase${p}.png?${OPTION_A.version}`);
}

function roleFromKey(key: string, gender?: "male" | "female", enemyKind?: string): Role | null {
  if (key === "hero") return gender === "female" ? "hero_f" : "hero_m";
  const k = (enemyKind ?? key) as string;
  if (k === "boss") return "boss";
  const table: Record<string, Role> = {
    runner: "runner",
    swarmling: "swarmling",
    shooter: "shooter",
    sniper: "sniper",
    assassin: "assassin",
    tank: "tank",
    brute: "brute",
    shaman: "shaman",
    drone: "drone",
    frost: "frost",
    pyro: "pyro",
    grenadier: "grenadier",
    turret: "turret",
    elite: "elite",
  };
  return table[k] ?? null;
}

function resolveImage(url: string, fallbacks: string[]): HTMLImageElement | null {
  const primary = cache.get(url) ?? load(url);
  if (primary && primary.complete && primary.naturalWidth > 0) return primary;
  for (const fb of fallbacks) {
    const img = cache.get(fb) ?? load(fb);
    if (img && img.complete && img.naturalWidth > 0) return img;
  }
  return null;
}

export function getOptionAImage(
  key: string,
  frame: AnimFrame = "idle",
  gender?: "male" | "female",
  enemyKind?: string,
  skinId?: string,
  bossPhase?: number,
): HTMLImageElement | null {
  if (!OPTION_A.enabled) return null;
  if (!started) preloadOptionASprites();
  const role = roleFromKey(key, gender, enemyKind ?? key);
  if (!role) return null;
  const u = urlFor(role, frame, { skinId, gender, bossPhase });
  if (!u) return null;
  const f = frameFile(frame);
  const fallbacks = [
    `/sprites/option-a/prod/${role}_idle.png?${PROD_ART.version}`,
    `/sprites/option-a/${role}_idle.png?${OPTION_A.version}`,
    `/sprites/option-a/${role}.png?${OPTION_A.version}`,
    // 4-frame walk fallbacks
    f === "walk2" ? `/sprites/option-a/${role}_walk0.png?${OPTION_A.version}` : "",
    f === "walk3" ? `/sprites/option-a/${role}_walk1.png?${OPTION_A.version}` : "",
    // role family fallbacks
    role === "sniper" ? `/sprites/option-a/shooter_${f}.png?${OPTION_A.version}` : "",
    role === "sniper" ? `/sprites/option-a/shooter_idle.png?${OPTION_A.version}` : "",
    role === "swarmling" ? `/sprites/option-a/runner_${f}.png?${OPTION_A.version}` : "",
    role === "swarmling" ? `/sprites/option-a/runner_idle.png?${OPTION_A.version}` : "",
    f !== "idle" ? `/sprites/option-a/${role}_${f}.png?${OPTION_A.version}` : "",
  ].filter(Boolean);
  return resolveImage(u, fallbacks);
}

export function drawOptionASprite(
  ctx: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  h: number,
  ang = 0,
  alpha = 1,
  flash = false,
  frame: AnimFrame = "idle",
  gender?: "male" | "female",
  enemyKind?: string,
  animT = 0,
  skinId?: string,
  bossPhase?: number,
): boolean {
  const img = getOptionAImage(key, frame, gender, enemyKind, skinId, bossPhase);
  if (!img) return false;

  const perf = getAnimPerf();
  const q = perf.quality;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const w = Math.min(h * aspect * 1.05, h * 1.3);
  const flip = Math.cos(ang) < -0.08;
  const isWalk = frame.startsWith("walk");
  const isShoot = frame === "shoot" || frame === "hurt";
  // Low: skip sin-based micro motion (CPU + less visual noise)
  const lite = q !== "high";
  const breathe = lite ? 0 : Math.sin(animT * 5.5) * (isWalk ? 0 : 0.8);
  const walkBob = isWalk ? (lite ? Math.sin(animT * 10) * 0.55 : Math.sin(animT * 14) * 1.1) : 0;
  const shootKick = isShoot ? -1.2 : 0;
  const scaleY = isShoot ? 0.97 : isWalk ? (lite ? 1 : 1 + Math.sin(animT * 14) * 0.015) : 1 + breathe * 0.004;
  const scaleX = isShoot ? 1.03 : 1 / scaleY;

  ctx.save();
  ctx.translate(x, y + walkBob + shootKick);
  if (flip) ctx.scale(-1, 1);
  if (!lite || isShoot) ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = q !== "low";
  ctx.imageSmoothingQuality = spriteSmoothingQuality();

  // shadow ellipse — skip on low when many entities
  if (q !== "low") {
    ctx.globalAlpha = alpha * (q === "med" ? 0.16 : 0.22);
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(0, 3, w * 0.3, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
  }

  // ART-STORE rim + pose boost
  try {
    const isHero = key === "hero" || roleFromKey(key, gender, enemyKind)?.startsWith("hero");
    const boost = isHero
      ? heroPoseBoost(isShoot ? "shoot" : isWalk ? "walk" : "idle", animT, q)
      : enemyCastBoost(enemyKind || key, animT, q);
    if (!lite) {
      const bobY = isHero
        ? (boost as { bob: number; kick?: number }).bob - ((boost as { kick?: number }).kick || 0)
        : (boost as { sway: number }).sway * 0.3;
      ctx.translate(0, bobY);
      const sc = (boost as { scale: number }).scale || 1;
      ctx.scale(sc, sc);
    }
    if (q === "high" && allowSecondaryStrokes()) {
      ctx.save();
      ctx.globalAlpha = alpha * ((boost as { rim: number }).rim || 0.25);
      ctx.shadowColor = isHero ? "#3dd9d4" : "#e85d8c";
      ctx.shadowBlur = 14;
      ctx.drawImage(img, -w / 2, -h + 4, w, h);
      ctx.restore();
      ctx.globalAlpha = alpha;
    }
  } catch { /* */ }

  if (flash && allowCanvasFilter()) {
    ctx.filter = "brightness(2.1) saturate(0.45)";
    ctx.drawImage(img, -w / 2, -h + 4, w, h);
    ctx.filter = "none";
  } else {
    ctx.drawImage(img, -w / 2, -h + 4, w, h);
    if (flash) {
      // cheap flash without filter
      ctx.globalAlpha = alpha * 0.4;
      ctx.fillStyle = "#fff";
      ctx.fillRect(-w / 2, -h + 4, w, h);
      ctx.globalAlpha = alpha;
    }
  }

  if (
    allowSecondaryStrokes() &&
    skinId &&
    (skinId.includes("void") || skinId.includes("apex") || skinId.includes("gold"))
  ) {
    ctx.globalAlpha = alpha * 0.2;
    ctx.strokeStyle = SKIN_DEFS[skinId as SkinId]?.accent ?? "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.35, w * 0.28, h * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (isShoot && q !== "low") {
    const mx = flip ? -w * 0.38 : w * 0.38;
    const my = -h * 0.42;
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = "#ffe566";
    ctx.beginPath();
    ctx.arc(mx, my, lite ? 3.5 : 3.5 + Math.sin(animT * 40) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return true;
}
