import { getAnimPerf } from "./animPerf";
/**
 * Path B char atlas + walk sheets · artpass P1 v3 (112px, stronger outline).
 * MagicaVoxel-style cubes, unique silhouette per role, 4 walk frames + idle + shoot.
 */
import { ART_BIBLE, factionForEnemy, type FactionKey } from "./artBible";

export type CharAtlasKey =
  | "hero"
  | "hero_female"
  | "runner"
  | "swarmling"
  | "assassin"
  | "shooter"
  | "sniper"
  | "turret"
  | "drone"
  | "tank"
  | "brute"
  | "elite"
  | "grenadier"
  | "shaman"
  | "frost"
  | "pyro"
  | "boss";

/** Frame names in a sheet */
export type AnimFrame = "idle" | "walk0" | "walk1" | "walk2" | "walk3" | "shoot" | "hurt";

const FRAMES: AnimFrame[] = ["idle", "walk0", "walk1", "walk2", "walk3", "shoot", "hurt"];

const atlas = new Map<string, HTMLCanvasElement>(); // key = `${role}|${frame}`
let built = false;
let atlasArtVer = "";

const S = 112; // P1 higher read
const V = 5;

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(x * V, y * V, w * V, h * V);
}

function cube(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  light?: string,
  dark?: string,
) {
  px(ctx, x, y, w, h, base);
  if (light) {
    ctx.fillStyle = light;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x * V, y * V, w * V, Math.max(1, (h * V) / 4));
    ctx.fillRect(x * V, y * V, Math.max(1, (w * V) / 5), h * V);
    ctx.globalAlpha = 1;
  }
  if (dark) {
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(x * V, (y + h) * V - Math.max(1, (h * V) / 4), w * V, Math.max(1, (h * V) / 4));
    ctx.fillRect((x + w) * V - Math.max(1, (w * V) / 5), y * V, Math.max(1, (w * V) / 5), h * V);
    ctx.globalAlpha = 1;
  }
}

function outlinePass(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = S;
  out.height = S;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.globalAlpha = ART_BIBLE.outline.alpha;
  ctx.filter = "brightness(0)";
  const o = 2;
  for (const [ox, oy] of [
    [o, 0],
    [-o, 0],
    [0, o],
    [0, -o],
    [o, o],
    [-o, o],
    [o, -o],
    [-o, -o],
  ] as const) {
    ctx.drawImage(src, ox, oy);
  }
  ctx.restore();
  ctx.drawImage(src, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = ART_BIBLE.rim.alpha;
  const g = ctx.createLinearGradient(0, 8, 0, 40);
  g.addColorStop(0, ART_BIBLE.rim.color);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, 48);
  ctx.restore();
  return out;
}

type Pose = {
  legL: number; // y offset feet
  legR: number;
  legLX: number;
  legRX: number;
  bodyY: number;
  armSwing: number;
  squashX: number;
  squashY: number;
};

function poseForFrame(frame: AnimFrame): Pose {
  // Soft poses — no bodyY bounce (was causing enemy/hero "jerk")
  switch (frame) {
    case "walk0":
      return { legL: 0, legR: -1, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1, squashY: 1 };
    case "walk1":
      return { legL: -1, legR: 0, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1, squashY: 1 };
    case "walk2":
      return { legL: 0, legR: -1, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1, squashY: 1 };
    case "walk3":
      return { legL: -1, legR: 0, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1, squashY: 1 };
    case "shoot":
      return { legL: 0, legR: 0, legLX: 0, legRX: 0, bodyY: 0, armSwing: 1, squashX: 1, squashY: 1 };
    case "hurt":
      return { legL: 0, legR: 0, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1.04, squashY: 0.96 };
    case "idle":
    default:
      return { legL: 0, legR: 0, legLX: 0, legRX: 0, bodyY: 0, armSwing: 0, squashX: 1, squashY: 1 };
  }
}

function bodyBase(
  ctx: CanvasRenderingContext2D,
  f: { skin: string; armor: string; accent: string; trim: string },
  opts: {
    wide?: number;
    tall?: number;
    head?: number;
    hat?: "cap" | "helm" | "hood" | "crown" | "none";
    shoulders?: boolean;
    pose?: Pose;
  } = {},
) {
  const pose = opts.pose ?? poseForFrame("idle");
  const wide = Math.max(3, Math.round((opts.wide ?? 5) * pose.squashX));
  const tall = Math.max(4, Math.round((opts.tall ?? 7) * pose.squashY));
  const head = opts.head ?? 4;
  const cx = 9;
  const feetY = 16 + pose.bodyY;

  // legs with walk offsets
  cube(ctx, cx - 2 + pose.legLX, feetY - 3 + pose.legL, 2, 3 - pose.legL, f.armor, f.trim, "#000");
  cube(ctx, cx + 1 + pose.legRX, feetY - 3 + pose.legR, 2, 3 - pose.legR, f.armor, f.trim, "#000");
  // torso
  cube(ctx, cx - Math.floor(wide / 2), feetY - 3 - tall, wide, tall, f.armor, f.accent, "#1a1410");
  // shoulders / arms
  if (opts.shoulders !== false) {
    const armY = feetY - 3 - tall + 1 + pose.armSwing;
    cube(ctx, cx - Math.floor(wide / 2) - 1, armY, 2, 2, f.trim, "#fff", "#000");
    cube(ctx, cx + Math.floor(wide / 2) - 1, armY - pose.armSwing, 2, 2, f.trim, "#fff", "#000");
  }
  // head
  const hy = feetY - 3 - tall - head;
  cube(ctx, cx - Math.floor(head / 2), hy, head, head, f.skin, "#fff8f0", "#8a6040");
  ctx.fillStyle = "#1a1410";
  ctx.fillRect((cx - 1) * V + 1, (hy + 1) * V + 2, 3, 3);
  ctx.fillRect((cx + 1) * V - 1, (hy + 1) * V + 2, 3, 3);
  ctx.fillStyle = "#5cf2ff";
  ctx.fillRect((cx - 1) * V + 2, (hy + 1) * V + 3, 1, 1);
  ctx.fillRect((cx + 1) * V, (hy + 1) * V + 3, 1, 1);

  const hat = opts.hat ?? "cap";
  if (hat === "cap") {
    cube(ctx, cx - Math.floor(head / 2) - 1, hy - 1, head + 2, 2, f.accent, f.trim, "#000");
  } else if (hat === "helm") {
    cube(ctx, cx - Math.floor(head / 2), hy - 1, head, 2, f.trim, "#fff", "#000");
    cube(ctx, cx - 1, hy, 2, 2, "#1a1410", undefined, undefined);
  } else if (hat === "hood") {
    cube(ctx, cx - Math.floor(head / 2) - 1, hy - 1, head + 2, head + 1, f.armor, f.accent, "#000");
    cube(ctx, cx - Math.floor(head / 2), hy, head, head - 1, f.skin, "#fff8f0", undefined);
  } else if (hat === "crown") {
    cube(ctx, cx - 2, hy - 2, 5, 2, f.trim, "#fff", "#000");
    px(ctx, cx - 2, hy - 3, 1, 1, f.trim);
    px(ctx, cx, hy - 4, 1, 2, f.trim);
    px(ctx, cx + 2, hy - 3, 1, 1, f.trim);
  }
}

function paintRole(key: CharAtlasKey, frame: AnimFrame): HTMLCanvasElement {
  const raw = document.createElement("canvas");
  raw.width = S;
  raw.height = S;
  const ctx = raw.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, S, S);

  const fKey: FactionKey =
    key === "hero" || key === "hero_female"
      ? "hero"
      : factionForEnemy(key === "swarmling" ? "swarmling" : key);
  const f = ART_BIBLE.factions[fKey];
  const pose = poseForFrame(frame);

  switch (key) {
    case "hero": // P2 hand-authored male pilot (readable silhouette)
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "cap", shoulders: true, pose });
      // chest core + plates
      cube(ctx, 8, 9 + pose.bodyY, 2, 2, f.accent, "#fff", undefined);
      cube(ctx, 7, 9 + pose.bodyY, 1, 3, f.trim, "#fff", "#000");
      cube(ctx, 11, 9 + pose.bodyY, 1, 3, f.trim, "#fff", "#000");
      // rifle stock at hip
      cube(ctx, 12, 11 + pose.bodyY, 3, 2, "#2a3344", f.accent, "#000");
      cube(ctx, 14, 10 + pose.bodyY, 2, 1, f.accent, "#fff", undefined);
      // belt + buckle
      cube(ctx, 7, 12 + pose.bodyY, 5, 1, f.trim, "#fff", "#000");
      px(ctx, 9, 12 + pose.bodyY, 1, 1, "#ffd166");
      // boots + shin
      cube(ctx, 7, 14 + pose.bodyY, 2, 1, "#1a1410", f.trim, undefined);
      cube(ctx, 10, 14 + pose.bodyY, 2, 1, "#1a1410", f.trim, undefined);
      cube(ctx, 7, 15 + pose.bodyY, 2, 1, "#0d0a08", undefined, undefined);
      cube(ctx, 10, 15 + pose.bodyY, 2, 1, "#0d0a08", undefined, undefined);
      // visor + cheek
      px(ctx, 8, 5 + pose.bodyY, 2, 1, "#5cf2ff");
      px(ctx, 8, 5 + pose.bodyY, 1, 1, "#fff");
      // antenna
      px(ctx, 11, 3 + pose.bodyY, 1, 2, f.accent);
      break;
    case "hero_female": {
      // Distinct female pilot: narrower torso, hip flare, smaller head,
      // no cap, long hair mass, slim arms, tall boots — same MagicaVoxel language as male.
      const y = pose.bodyY;
      const feetY = 16 + y;
      const cx = 9;
      // legs — narrower + closer stance than male
      cube(ctx, cx - 2 + pose.legLX, feetY - 3 + pose.legL, 2, 3 - pose.legL, f.armor, f.trim, "#000");
      cube(ctx, cx + 1 + pose.legRX, feetY - 3 + pose.legR, 2, 3 - pose.legR, f.armor, f.trim, "#000");
      // hip flare (wider than torso) — key gender read at combat size
      cube(ctx, cx - 3, feetY - 5, 6, 2, f.armor, f.trim, "#1a1410");
      // torso tapered (wide 3 vs male 5)
      cube(ctx, cx - 1, feetY - 3 - 7, 3, 5, f.armor, f.accent, "#1a1410");
      // slim arms (no blocky shoulders)
      const armY = feetY - 3 - 7 + 1 + pose.armSwing;
      cube(ctx, cx - 3, armY, 1, 3, f.trim, "#fff", "#000");
      cube(ctx, cx + 3, armY - pose.armSwing, 1, 3, f.trim, "#fff", "#000");
      // head smaller (3 vs male 4)
      const hy = feetY - 3 - 7 - 3;
      cube(ctx, cx - 1, hy, 3, 3, f.skin, "#fff8f0", "#8a6040");
      // eyes
      ctx.fillStyle = "#1a1410";
      ctx.fillRect((cx - 1) * V + 1, (hy + 1) * V + 2, 2, 2);
      ctx.fillRect((cx + 1) * V, (hy + 1) * V + 2, 2, 2);
      ctx.fillStyle = "#f9a8d4";
      ctx.fillRect((cx - 1) * V + 2, (hy + 1) * V + 3, 1, 1);
      // bangs + long ponytail (silhouette mass male cap never has)
      cube(ctx, cx - 2, hy - 1, 5, 2, "#2a1a12", "#5a3a28", "#000");
      cube(ctx, cx - 2, hy, 1, 2, "#2a1a12", undefined, undefined);
      cube(ctx, cx + 2, hy, 1, 2, "#2a1a12", undefined, undefined);
      // ponytail hanging right
      cube(ctx, cx + 2, hy + 1, 2, 5, "#2a1a12", "#4a3020", "#000");
      cube(ctx, cx + 3, hy + 5, 2, 3, "#2a1a12", "#4a3020", undefined);
      // hair accent ribbon
      px(ctx, cx + 3, hy + 2, 1, 1, f.accent);
      // face blush + cheek
      px(ctx, cx, hy + 2, 1, 1, "#ffb4a8");
      // V-chest plate (not square male core)
      cube(ctx, cx - 1, feetY - 8, 3, 1, f.accent, "#fff", undefined);
      cube(ctx, cx, feetY - 7, 1, 2, f.accent, "#fff", undefined);
      // slim sidearm holster
      cube(ctx, cx + 3, feetY - 6, 1, 3, "#334155", f.accent, "#000");
      // belt thin + gem
      cube(ctx, cx - 2, feetY - 5, 4, 1, f.trim, "#fff", "#000");
      px(ctx, cx, feetY - 5, 1, 1, "#ffd166");
      // tall boots (higher cuff than male)
      cube(ctx, cx - 2 + pose.legLX, feetY - 2 + pose.legL, 2, 2, "#1a1410", f.trim, undefined);
      cube(ctx, cx + 1 + pose.legRX, feetY - 2 + pose.legR, 2, 2, "#1a1410", f.trim, undefined);
      // pink visor stripe (male is cyan) — FRIC-1 stronger read
      px(ctx, cx - 1, hy + 1, 2, 1, "#f9a8d4");
      px(ctx, cx, hy + 1, 1, 1, "#fff");
      // larger ponytail mass (combat silhouette vs male cap)
      cube(ctx, cx + 2, hy + 2, 3, 6, "#1a0f0c", "#3d2818", "#000");
      cube(ctx, cx + 3, hy + 7, 2, 3, "#2a1a12", f.accent, undefined);
      // hip ribbon flare — unique at small size
      cube(ctx, cx - 3, feetY - 5, 1, 2, "#f9a8d4", "#fff", undefined);
      cube(ctx, cx + 3, feetY - 5, 1, 2, "#f9a8d4", "#fff", undefined);
      // shoulder pauldron accent (not male block plates)
      cube(ctx, cx - 2, feetY - 10, 1, 2, f.accent, "#fff", "#000");
      break;
    }
    case "runner":
      bodyBase(ctx, f, { wide: 4, tall: 6, head: 3, hat: "none", shoulders: false, pose });
      cube(ctx, 13, 10 + pose.bodyY, 3, 1, f.trim, "#fff", undefined);
      cube(ctx, 13, 12 + pose.bodyY, 3, 1, f.trim, "#fff", undefined);
      break;
    case "swarmling":
      cube(ctx, 7, 12 + pose.bodyY, 5, 4, f.armor, f.accent, "#000");
      cube(ctx, 8, 10 + pose.bodyY, 3, 2, f.skin, "#fff", undefined);
      px(ctx, 6, 14 + pose.bodyY, 1, 1, f.trim);
      px(ctx, 12, 14 + pose.bodyY, 1, 1, f.trim);
      break;
    case "assassin":
      bodyBase(ctx, f, { wide: 4, tall: 7, head: 3, hat: "hood", shoulders: false, pose });
      cube(ctx, 13, 9 + pose.bodyY, 4, 1, f.accent, undefined, undefined);
      break;
    case "shooter": // P1: bigger bow/gun silhouette
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "cap", pose });
      cube(ctx, 13 + (frame === "shoot" ? 1 : 0), 10 + pose.bodyY, 5, 2, "#64748b", f.accent, "#000");
      break;
    case "sniper":
      bodyBase(ctx, f, { wide: 4, tall: 7, head: 4, hat: "helm", pose });
      cube(ctx, 12, 9 + pose.bodyY, frame === "shoot" ? 8 : 7, 1, f.accent, "#fff", "#000");
      cube(ctx, 18, 8 + pose.bodyY, 1, 3, "#1a1410", undefined, undefined);
      break;
    case "turret":
      cube(ctx, 5, 14, 9, 2, f.armor, f.trim, "#000");
      cube(ctx, 7, 8, 5, 6, f.armor, f.accent, "#000");
      // rotating barrel on shoot
      cube(ctx, 12 + (frame === "shoot" ? 1 : 0), 9, 5, 2, f.trim, "#fff", undefined);
      break;
    case "drone": {
      const bob = frame.startsWith("walk") ? (frame === "walk1" || frame === "walk3" ? -1 : 0) : 0;
      cube(ctx, 6, 8 + bob, 7, 5, f.armor, f.accent, "#000");
      cube(ctx, 4, 7 + bob, 3, 1, f.trim, "#fff", undefined);
      cube(ctx, 12, 7 + bob, 3, 1, f.trim, "#fff", undefined);
      cube(ctx, 8, 10 + bob, 3, 2, f.skin, "#fff", undefined);
      break;
    }
    case "tank":
      bodyBase(ctx, f, { wide: 7, tall: 8, head: 4, hat: "helm", shoulders: true, pose });
      cube(ctx, 5, 8 + pose.bodyY, 2, 5, f.trim, "#fff", "#000");
      cube(ctx, 12, 8 + pose.bodyY, 2, 5, f.trim, "#fff", "#000");
      break;
    case "brute":
      bodyBase(ctx, f, { wide: 8, tall: 8, head: 4, hat: "none", shoulders: true, pose });
      cube(ctx, 4, 7 + pose.bodyY, 3, 6, f.accent, f.trim, "#000");
      break;
    case "elite":
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "crown", pose });
      cube(ctx, 14, 5 + pose.bodyY, 1, 10, f.accent, f.trim, undefined);
      cube(ctx, 13, 4 + pose.bodyY, 3, 2, f.trim, "#fff", undefined);
      break;
    case "grenadier":
      bodyBase(ctx, f, { wide: 5, tall: 6, head: 4, hat: "cap", pose });
      cube(ctx, 13, 10 + pose.bodyY, 3, 3, f.accent, f.trim, "#000");
      break;
    case "shaman":
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "hood", pose });
      cube(ctx, 14, 6 + pose.bodyY, 2, 8, f.accent, f.trim, undefined);
      break;
    case "frost":
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "helm", pose });
      cube(ctx, 13, 8 + pose.bodyY, 4, 2, f.accent, "#fff", undefined);
      px(ctx, 6, 6 + pose.bodyY, 1, 2, f.trim);
      px(ctx, 12, 5 + pose.bodyY, 1, 2, f.trim);
      break;
    case "pyro":
      bodyBase(ctx, f, { wide: 5, tall: 7, head: 4, hat: "cap", pose });
      cube(ctx, 13, 9 + pose.bodyY, 4, 3, f.accent, f.trim, "#000");
      cube(ctx, 8, 4 + pose.bodyY, 2, 2, "#fbbf24", "#fff", undefined);
      break;
    case "boss":
      bodyBase(ctx, f, { wide: 9, tall: 10, head: 5, hat: "crown", shoulders: true, pose });
      cube(ctx, 3, 6 + pose.bodyY, 3, 8, f.armor, f.accent, "#000");
      cube(ctx, 13, 6 + pose.bodyY, 3, 8, f.armor, f.accent, "#000");
      cube(ctx, 8, 8 + pose.bodyY, 3, 3, f.accent, f.trim, undefined);
      break;
  }

  // hurt flash overlay baked lightly
  if (frame === "hurt") {
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(0, 0, S, S);
  }

  return outlinePass(raw);
}

export function ensureCharAtlas(): void {
  const ver = ART_BIBLE.version;
  if (atlasArtVer && atlasArtVer !== ver) {
    built = false;
    atlas.clear();
  }
  atlasArtVer = ver;

  if (built || typeof document === "undefined") return;
  built = true;
  const keys: CharAtlasKey[] = [
    "hero",
    "hero_female",
    "runner",
    "swarmling",
    "assassin",
    "shooter",
    "sniper",
    "turret",
    "drone",
    "tank",
    "brute",
    "elite",
    "grenadier",
    "shaman",
    "frost",
    "pyro",
    "boss",
  ];
  for (const k of keys) {
    for (const fr of FRAMES) {
      atlas.set(`${k}|${fr}|soft1`, paintRole(k, fr));
    }
  }
}

export function getCharCanvas(
  key: CharAtlasKey,
  frame: AnimFrame = "idle",
): HTMLCanvasElement | null {
  ensureCharAtlas();
  return atlas.get(`${key}|${frame}`) ?? atlas.get(`${key}|idle`) ?? null;
}

/** Force rebuild after art changes (dev / skin preview) */
export function rebuildCharAtlas(): void {
  built = false;
  atlas.clear();
  ensureCharAtlas();
}

export function heroAtlasKey(gender?: string): CharAtlasKey {
  return gender === "female" ? "hero_female" : "hero";
}

/** Pick frame from gameplay state */
export function animFrameFromState(opts: {
  walkCycle?: number;
  moveSpd?: number;
  action?: string;
  flash?: number;
  isHero?: boolean;
  shootHold?: number;
}): AnimFrame {
  if ((opts.flash ?? 0) > 0.55) return "hurt";
  // Shoot only briefly so walk/idle dominate (alive, not frozen aim pose)
  if (opts.action === "shoot" || (opts.action === "windup" && (opts.shootHold ?? 1) > 0.35)) {
    return "shoot";
  }
  if (opts.action === "windup") return "idle";
  if (opts.action === "charge" || opts.action === "dash") {
    const w = opts.walkCycle ?? 0;
    const q = getAnimPerf().quality;
    if (q === "low") return (["walk0", "walk1"] as AnimFrame[])[Math.floor(w * 1.1) % 2];
    return (["walk0", "walk1", "walk2", "walk3"] as AnimFrame[])[Math.floor(w * 1.1) % 4];
  }
  const spd = opts.moveSpd ?? 0;
  if (spd > 14 || opts.action === "walk" || opts.action === "strafe") {
    const w = opts.walkCycle ?? 0;
    // Mobile low: 2-phase (fewer unique draws / better atlas reuse)
    if (getAnimPerf().quality === "low") {
      return (["walk0", "walk1"] as AnimFrame[])[Math.floor(w * 1.15) % 2];
    }
    // ART-B: 4-phase walk on med/high
    return (["walk0", "walk1", "walk2", "walk3"] as AnimFrame[])[Math.floor(w * 1.25) % 4];
  }
  return "idle";
}

export function charKeyForSprite(spriteKey: string): CharAtlasKey | null {
  const map: Record<string, CharAtlasKey> = {
    hero: "hero",
    hero_female: "hero_female",
    runner: "runner",
    shooter: "shooter",
    turret: "turret",
    drone: "drone",
    tank: "tank",
    elite: "elite",
    boss: "boss",
  };
  return map[spriteKey] ?? null;
}

export function charKeyForEnemy(kind: string): CharAtlasKey {
  if (
    [
      "hero",
      "runner",
      "swarmling",
      "assassin",
      "shooter",
      "sniper",
      "turret",
      "drone",
      "tank",
      "brute",
      "elite",
      "grenadier",
      "shaman",
      "frost",
      "pyro",
      "boss",
    ].includes(kind)
  ) {
    return kind as CharAtlasKey;
  }
  return "runner";
}
