import { skinTrailColor } from "./systems/femaleAudiencePack";
import { trailAuraColor, weaponChromeForSkin } from "./systems/maleAudiencePack";
import { drawHelmHairOverlay } from "./systems/playtestFixes";
import { hazardColor } from "./systems/hazards";
/**
 * Canvas 2D world renderer — room-shooter readability.
 * Theme biomes: meadow / snow / desert / highlands with matching props.
 */
import type { GameEngine } from "./engine";
import { drawEnemySilhouette } from "./enemySilhouette";
import { drawParticleSystem, drawParticles } from "./particleSystem";
import { easeOutBack, traumaShake, type JuiceState } from "./juice";
import { getAnimPerf } from "./animPerf";
import { allowShadowBlur } from "./systems/mobileAnimOpt";

/** Mobile: no-op shadowBlur on med/low (huge GPU win) */
function setShadowBlur(ctx: CanvasRenderingContext2D, v: number) {
  ctx.shadowBlur = v > 0 && allowShadowBlur() ? v : 0;
}
import { SKINS } from "./meta";
import { drawHeroWeapon } from "./weaponArt";
import { ELITE_VFX } from "./systems/storeHitP012";
import {
  drawSprite,
  drawEnemySprite,
  animFrameFromState,
  enemyRoleLabel,
  enemySpriteKey,
  enemyTint,
  themePropSet,
  type SpriteKey,
} from "./sprites";
import {
  biomeFromTheme,
  drawBiomeWash,
  drawBiomeParallax,
  drawBiomeMotes,
  drawUnitShadow,
  drawHeroLight,
  getVoxelFloorPattern,
  STYLE,
} from "./visualStyle";
import { ART_BIBLE, enemyDrawH } from "./artBible";
import { getProjectileSprite } from "./systems/art2Projectiles";
import { FRICTION_FIX } from "./systems/frictionFix";
import { drawScreenPostFX } from "./postFX";
import { applyBiomeLightRig, lightRigForBiome } from "./systems/growthGlobal1235";
import { applyArtDesireGrade, artDesireProfile, desireLightRig } from "./systems/reactorsR2R3R1";
import { applyArtDesirePack, desireProfileFor } from "./systems/artDesirePackV350";
import { silhouettePulsePhase } from "./systems/megaNightPack";
import { desireSilhouetteAlpha, DESIRE_LEAP } from "./systems/packAB";
import {
  artLeapProfile,
  ENEMY_ART_ACCENT,
  bossSpectacleFor,
  weaponVfxFor,
  drawWeaponProjectile,
  chapterBeatForStage,
} from "./systems/auditPackP012";
import { artMotionPhase, bossSpectaclePlus } from "./systems/wishesPackV358";
import { drawBossSetPiece, bossSetPiece } from "./systems/artStoreSprint";
import { C20 } from "./systems/cycle20Pack";
import { ARENA } from "./systems/quantumLeapV366";
import { weaponIdentityFx } from "./systems/interestPackV364";
import { drawBossIntroPlate } from "./bossIntro";
import { drawBossPhaseVfx } from "./bossPhaseVfx";
import {
  tickBossAnim,
  bossAnimFrame,
  bossMotion,
  drawBossBodyOptimized,
  drawBossAuraOptimized,
  preloadBossAnim,
} from "./systems/bossAnimOpt";
import { getPropCanvas, ensurePropAtlas } from "./propAtlas";
import type { CoverProp } from "./cover";
import { STAGE_RULES } from "./config";
import { preloadSprites } from "./sprites";

/** Archero-style thin decor ring outside walls (not a huge scrolling street) */
const MARGIN = 48;

/** MagicaVoxel-readable treasure chest with lid-open animation (open 0=closed, 1=open) */
function drawTreasureChest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  open = 0,
) {
  const o = Math.max(0, Math.min(1, open));
  // ease out cubic for lid
  const e = 1 - Math.pow(1 - o, 3);
  const shake = o > 0 && o < 1 ? Math.sin(o * 40) * (1 - o) * 2.2 : 0;
  const bob = o >= 1 ? 0 : Math.sin(t * 3) * 2;
  const cy = y + bob;
  const cx = x + shake;

  ctx.save();
  // soft ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(cx, y + 18, 28 + e * 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // opening glow burst
  if (o > 0.15) {
    const g = ctx.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, 20 + e * 50);
    g.addColorStop(0, `rgba(255,230,120,${0.55 * e})`);
    g.addColorStop(0.45, `rgba(255,180,40,${0.2 * e})`);
    g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 20 + e * 50, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowColor = "#ffd166";
  setShadowBlur(ctx, 12 + e * 18);

  // body
  const w = 48,
    h = 30;
  const bx = cx - w / 2,
    by = cy - 2;
  ctx.fillStyle = "#8B5A2B";
  roundRect(ctx, bx, by, w, h, 5);
  ctx.fill();
  ctx.shadowBlur = 0;

  // wood planks
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 4, by + (h / 3) * i);
    ctx.lineTo(bx + w - 4, by + (h / 3) * i);
    ctx.stroke();
  }
  // gold bands
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(bx + 2, by + 5, w - 4, 4);
  ctx.fillRect(bx + 2, by + h - 9, w - 4, 4);
  // vertical straps
  ctx.fillRect(bx + 6, by + 2, 3, h - 4);
  ctx.fillRect(bx + w - 9, by + 2, 3, h - 4);

  // inner gold when opening
  if (e > 0.2) {
    ctx.fillStyle = `rgba(255,209,102,${0.35 + e * 0.5})`;
    roundRect(ctx, bx + 6, by + 2, w - 12, 10, 2);
    ctx.fill();
    // rising coins
    ctx.fillStyle = "#ffd166";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + t * 4;
      const rr = 6 + e * 18;
      const px = cx + Math.cos(a) * rr * 0.6;
      const py = by - e * 28 - i * 3 * e + Math.sin(t * 8 + i) * 2;
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // lock — pops off while opening
  if (e < 0.55) {
    const lx = cx + e * 18;
    const ly = by + 10 - e * 22;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(e * 2.2);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c3a12";
    ctx.fillRect(-1.5, -2, 3, 5);
    ctx.restore();
  }

  // lid hinge at back top of body — rotates open toward camera/up
  const lidW = w + 6;
  const lidH = 16;
  const hingeX = cx;
  const hingeY = by + 2;
  ctx.save();
  ctx.translate(hingeX, hingeY);
  // open: rotate lid backward (negative X rotation simulated as scaleY + lift)
  const lidAngle = -e * 1.85; // ~106 degrees
  ctx.rotate(lidAngle);
  ctx.fillStyle = "#A66B2F";
  roundRect(ctx, -lidW / 2, -lidH - 2, lidW, lidH, 5);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-lidW / 2 + 3, -4, lidW - 6, 3);
  // lid top highlight
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  roundRect(ctx, -lidW / 2 + 4, -lidH, lidW - 8, 6, 3);
  ctx.fill();
  ctx.restore();

  // sparkles
  ctx.fillStyle = "#fff8c8";
  const sp = (Math.sin(t * 5) + 1) * 0.5;
  ctx.globalAlpha = 0.45 + sp * 0.55;
  for (let i = 0; i < 6; i++) {
    const ang = t * 2.5 + i * 1.1;
    const rad = 18 + e * 28 + (i % 3) * 4;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * rad, cy - 10 + Math.sin(ang * 1.3) * rad * 0.5, 1.2 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // label
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "bold 9px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(o >= 1 ? "OPEN!" : o > 0 ? "OPENING…" : "TREASURE", cx, cy + 34);
  ctx.restore();
}

/** Coin jar / money pot for loot fantasy */
function drawCoinJar(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const bob = Math.sin(t * 3.2 + 1) * 2;
  const cy = y + bob;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // pot body
  ctx.fillStyle = "#5b8def";
  ctx.beginPath();
  ctx.moveTo(x - 12, cy + 10);
  ctx.quadraticCurveTo(x - 14, cy - 6, x - 8, cy - 12);
  ctx.lineTo(x + 8, cy - 12);
  ctx.quadraticCurveTo(x + 14, cy - 6, x + 12, cy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2;
  ctx.stroke();
  // rim
  ctx.fillStyle = "#7ecbff";
  ctx.beginPath();
  ctx.ellipse(x, cy - 12, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // coins peeking
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(x - 3, cy - 14, 4, 0, Math.PI * 2);
  ctx.arc(x + 4, cy - 16, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}



const THEME = {
  japan: {
    floor: "#6faf5a",
    floorAlt: "#5f9a4c",
    sidewalk: "#5a8f48",
    sky0: "#5a8f48",
    sky1: "#6faf5a",
    building: "#c4a574",
    buildingDark: "#8a6a40",
    wall: "#8a7a60",
    wallTop: "#b0a080",
    accent: "#3dff7a",
    neon: "#4ade80",
    curb: "rgba(30, 70, 30, 0.2)",
  },
  neon: {
    floor: "#e8f0f8",
    floorAlt: "#d0dce8",
    sidewalk: "#c5d2e0",
    sky0: "#c5d2e0",
    sky1: "#e8f0f8",
    building: "#9ab0c4",
    buildingDark: "#6a8098",
    wall: "#a0b0c0",
    wallTop: "#d0dce8",
    accent: "#38bdf8",
    neon: "#7dd3fc",
    curb: "rgba(40, 60, 90, 0.18)",
  },
  factory: {
    floor: "#d4a86a",
    floorAlt: "#c09050",
    sidewalk: "#b88848",
    sky0: "#b88848",
    sky1: "#d4a86a",
    building: "#c4a070",
    buildingDark: "#8a6030",
    wall: "#8a6840",
    wallTop: "#b89868",
    accent: "#f59e0b",
    neon: "#fbbf24",
    curb: "rgba(90, 55, 20, 0.22)",
  },
  void: {
    floor: "#8a9098",
    floorAlt: "#707880",
    sidewalk: "#687078",
    sky0: "#687078",
    sky1: "#8a9098",
    building: "#6a7078",
    buildingDark: "#484e54",
    wall: "#6a7078",
    wallTop: "#98a0a8",
    accent: "#94a3b8",
    neon: "#cbd5e1",
    curb: "rgba(30, 35, 45, 0.25)",
  },
  harbor: {
    floor: "#4a6a78",
    floorAlt: "#3d5a68",
    sidewalk: "#355060",
    sky0: "#2a4050",
    sky1: "#4a6a78",
    building: "#5a7080",
    buildingDark: "#3a4a58",
    wall: "#4a5a68",
    wallTop: "#7a90a0",
    accent: "#38bdf8",
    neon: "#7dd3fc",
    curb: "rgba(20, 40, 55, 0.28)",
  },
  crypt: {
    floor: "#3a2a48",
    floorAlt: "#2e223c",
    sidewalk: "#281c36",
    sky0: "#1a1228",
    sky1: "#3a2a48",
    building: "#4a3860",
    buildingDark: "#2e2040",
    wall: "#4a3860",
    wallTop: "#7a60a0",
    accent: "#c084fc",
    neon: "#e9d5ff",
    curb: "rgba(40, 20, 60, 0.3)",
  },
} as const;

type Theme = (typeof THEME)[keyof typeof THEME];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawAtmosphere(ctx: CanvasRenderingContext2D, W: number, H: number, theme: Theme) {
  // Dark arena wash — avoids gray/blue “empty stage” flash between home and combat
  // Quantum arena edge presence (always subtle)
  try {
    const vg = ctx.createRadialGradient(W/2, H/2, Math.min(W,H)*0.22, W/2, H/2, Math.max(W,H)*0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, `rgba(0,0,0,${ARENA.vignette})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  } catch { /* */ }
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, theme.floorAlt);
  sky.addColorStop(0.45, theme.floor);
  sky.addColorStop(1, theme.floor);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sx = W * 0.76;
  const sy = H * 0.07;
  const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 110);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.4, "rgba(255,240,210,0.25)");
  g.addColorStop(1, "rgba(255,220,180,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, 110, 0, Math.PI * 2);
  ctx.fill();
}

function drawBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: Theme,
  red: boolean,
) {
  ctx.fillStyle = "rgba(20, 8, 40, 0.22)";
  ctx.fillRect(x + 6, y + 8, w, h);
  const body = red ? theme.building : theme.buildingDark;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, body);
  g.addColorStop(1, theme.buildingDark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = theme.wallTop;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 8);
  ctx.lineTo(x + w / 2, y - h * 0.25);
  ctx.lineTo(x + w + 4, y + 8);
  ctx.closePath();
  ctx.fill();
}

function drawWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: Theme,
  coverKey: SpriteKey = "crate",
) {
  // Tile MagicaVoxel crates/barriers instead of flat UI rectangles
  const cell = Math.min(56, Math.max(40, Math.min(w, h)));
  const cols = Math.max(1, Math.round(w / cell));
  const rows = Math.max(1, Math.round(h / cell));
  const cw = w / cols;
  const ch = h / rows;
  let any = false;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + c * cw + cw / 2;
      const cy = y + r * ch + ch * 0.85;
      const ok = drawSprite(ctx, coverKey, cx, cy, Math.max(ch * 1.15, 48), 0, 1, false);
      if (ok) any = true;
    }
  }
  if (!any) {
    // voxel-looking fallback blocks
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = x + c * cw;
        const by = y + r * ch;
        const g = ctx.createLinearGradient(bx, by, bx, by + ch);
        g.addColorStop(0, theme.wallTop);
        g.addColorStop(1, theme.wall);
        ctx.fillStyle = g;
        ctx.fillRect(bx + 2, by + 2, cw - 4, ch - 4);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 2, by + 2, cw - 4, ch - 4);
        // top face
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(bx + 2, by + 2, cw - 4, 6);
      }
    }
  }
}

function drawWorldStreet(
  ctx: CanvasRenderingContext2D,
  room: { w: number; h: number; theme?: string },
  theme: Theme,
  time: number,
) {
  const x0 = -MARGIN;
  const y0 = -MARGIN;
  const tw = room.w + MARGIN * 2;
  const th = room.h + MARGIN * 2;
  const themeKey = room.theme ?? "japan";
  const biome = biomeFromTheme(themeKey);
  const props = themePropSet(themeKey);

  // —— Unified voxel floor (same cube language as characters) ——
  ctx.imageSmoothingEnabled = false;
  const pat = getVoxelFloorPattern(ctx, biome);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(x0, y0, tw, th);
  } else {
    const g = ctx.createLinearGradient(x0, y0, x0, y0 + th);
    g.addColorStop(0, theme.floorAlt);
    g.addColorStop(1, theme.floor);
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, tw, th);
  }
  drawBiomeWash(ctx, x0, y0, tw, th, biome);
  drawBiomeParallax(ctx, x0, y0, tw, th, biome, time);

  // sidewalk rim
  ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
  ctx.fillRect(x0, y0, tw, MARGIN);
  ctx.fillRect(x0, room.h, tw, MARGIN);
  ctx.fillRect(x0, 0, MARGIN, room.h);
  ctx.fillRect(room.w, 0, MARGIN, room.h);

  // arena curb — voxel-ish double stroke
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 5;
  roundRect(ctx, 4, 4, room.w - 8, room.h - 8, 12);
  ctx.stroke();
  ctx.strokeStyle = theme.curb;
  ctx.lineWidth = 2;
  roundRect(ctx, 10, 10, room.w - 20, room.h - 20, 10);
  ctx.stroke();

  // Side props — FIXED smaller heights so scale matches hero (~58–70px)
  type PropSlot = { y: number; h: number; kind: "houseA" | "houseB" | "flora" };
  const left: PropSlot[] = [
    { y: 100, h: 72, kind: "houseA" },
    { y: 215, h: 58, kind: "flora" },
    { y: 330, h: 74, kind: "houseB" },
    { y: 460, h: 56, kind: "flora" },
    { y: 575, h: 70, kind: "houseA" },
    { y: 710, h: 58, kind: "flora" },
    { y: 835, h: 72, kind: "houseB" },
    { y: 970, h: 56, kind: "flora" },
  ];
  const right: PropSlot[] = [
    { y: 130, h: 74, kind: "houseB" },
    { y: 255, h: 56, kind: "flora" },
    { y: 380, h: 72, kind: "houseA" },
    { y: 520, h: 58, kind: "flora" },
    { y: 640, h: 74, kind: "houseB" },
    { y: 780, h: 56, kind: "flora" },
    { y: 900, h: 70, kind: "houseA" },
    { y: 1030, h: 58, kind: "flora" },
  ];

  const drawProp = (x: number, slot: PropSlot) => {
    const key: SpriteKey =
      slot.kind === "flora" ? props.flora : slot.kind === "houseA" ? props.houseA : props.houseB;
    // biome-consistent soft tint on props
    const propTint =
      biome === "neon"
        ? "#b8d4f0"
        : biome === "factory"
          ? "#e0b070"
          : biome === "void"
            ? "#98a0a8"
            : "#8fd46a";
    if (!drawSprite(ctx, key, x, slot.y, slot.h, 0, 0.95, false, propTint)) {
      drawBuilding(ctx, x - 36, slot.y - slot.h * 0.55, 72, slot.h * 0.6, theme, slot.kind !== "flora");
    }
  };

  for (const b of left) drawProp(-MARGIN + 68, b);
  for (const b of right) drawProp(room.w + MARGIN - 68, b);

  // danger lock zone
  ctx.fillStyle = "rgba(255, 50, 80, 0.07)";
  ctx.fillRect(0, room.h - 120, room.w, 120);
  ctx.strokeStyle = "rgba(255, 60, 90, 0.48)";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(36, room.h - 120);
  ctx.lineTo(room.w - 36, room.h - 120);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(200, 40, 70, 0.58)";
  ctx.beginPath();
  ctx.arc(room.w / 2, room.h - 46, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(room.w / 2, room.h - 52, 6, Math.PI, 0);
  ctx.stroke();
  roundRect(ctx, room.w / 2 - 7, room.h - 52, 14, 11, 2);
  ctx.fillStyle = "#fff";
  ctx.fill();

  // biome ambient motes (Path B)
  drawBiomeMotes(ctx, room.w, room.h, biome, time, "high");

  const wash = ctx.createRadialGradient(room.w / 2, room.h / 2, 40, room.w / 2, room.h / 2, room.w * 0.8);
  wash.addColorStop(0, "rgba(255,255,255,0.04)");
  wash.addColorStop(1, "rgba(20, 40, 20, 0.05)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, room.w, room.h);
}

function drawBullets(ctx: CanvasRenderingContext2D, bullets: GameEngine["bullets"], skinId?: string, meta?: import("./types").MetaSave) {
  for (const b of bullets) {
    // P1 weapon fantasy — player projectiles
    if (b.fromPlayer) {
      try {
        const wid = String((meta as { weapon?: string } | undefined)?.weapon || "starter");
        const vfx = weaponVfxFor(wid);
        const ang = Math.atan2(b.vy || 0, b.vx || 1);
        drawWeaponProjectile(ctx, b.x, b.y, ang, vfx, true);
        continue;
      } catch { /* fallthrough */ }
    }
    if (!b.alive) continue;
    // ART-2 sprite projectiles when ready
    try {
      const style0 = b.style || "";
      const spr = getProjectileSprite(style0, !!b.fromPlayer);
      if (spr && spr.complete && spr.naturalWidth > 0) {
        const ang = Math.atan2(b.vy, b.vx || 0.01);
        const sz = b.fromPlayer ? 22 : 18;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        ctx.globalAlpha = 0.95;
        ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
        continue;
      }
    } catch {
      /* fallback vector */
    }
    const ang = Math.atan2(b.vy, b.vx);
    const style = b.style ?? (b.fromPlayer ? (b.laser ? "laser" : "pulse") : "bolt");
    // P2: motion trail for player weapon identity
    if (b.fromPlayer && (b.trail || style === "rail" || style === "cryo" || style === "thunder" || style === "prism" || style === "solar" || style === "hex")) {
      const spd = Math.hypot(b.vx, b.vy) || 1;
      const tx = b.x - (b.vx / spd) * 9;
      const ty = b.y - (b.vy / spd) * 9;
      const col =
        style === "cryo" ? "#7ecbff" :
        style === "flame" || style === "nova" ? "#ff8a3d" :
        style === "thunder" ? "#fde047" :
        style === "acid" ? "#a8ff60" :
        style === "vulcan" ? "#a3e635" :
        style === "orb" ? "#c084fc" :
        style === "prism" ? "#c4b5fd" :
        style === "hex" ? "#67e8f9" :
        style === "solar" ? "#fdba74" :
        "#5cf2ff";
      const chrome = b.fromPlayer ? weaponChromeForSkin(skinId) : null;
      const auraCol = b.fromPlayer ? trailAuraColor(meta, skinId) : null;
      const skinCol = b.fromPlayer ? skinTrailColor(skinId) : null;
      ctx.strokeStyle = auraCol || chrome?.trail || skinCol || col;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = Math.max(2, b.radius * 0.9);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (style === "laser" || b.laser) {
      ctx.strokeStyle = "#ff2d95";
      ctx.lineWidth = b.radius * 1.15;
      ctx.lineCap = "round";
      ctx.shadowColor = "#ff2d95";
      setShadowBlur(ctx, 12);
      ctx.beginPath();
      ctx.moveTo(b.x - Math.cos(ang) * 18, b.y - Math.sin(ang) * 18);
      ctx.lineTo(b.x + Math.cos(ang) * 8, b.y + Math.sin(ang) * 8);
      ctx.stroke();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "arrow") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = "#c4a574";
      ctx.fillRect(-10, -1.6, 14, 3.2);
      ctx.fillStyle = "#5cff8a";
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-2, -4);
      ctx.lineTo(-2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff6b4d";
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(5, -3);
      ctx.lineTo(5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (style === "orb") {
      ctx.fillStyle = "#b388ff";
      ctx.shadowColor = "#7c5cff";
      setShadowBlur(ctx, 12);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "heavy") {
      ctx.fillStyle = "#8a7355";
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }
    if (style === "bolt") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = "#ff3355";
      ctx.shadowColor = "#ff3355";
      setShadowBlur(ctx, 8);
      ctx.fillRect(-8, -2.2, 16, 4.4);
      ctx.fillStyle = "#fff";
      ctx.fillRect(2, -1, 6, 2);
      ctx.restore();
      continue;
    }
    if (style === "swarm") {
      ctx.fillStyle = "#7dffb3";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    if (style === "boss") {
      ctx.fillStyle = "#ff8a3d";
      ctx.shadowColor = "#ffd166";
      setShadowBlur(ctx, 14);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "claw") {
      ctx.fillStyle = "#ff5c7a";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.radius * 1.1, b.radius * 0.65, ang, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    if (style === "vulcan") {
      ctx.fillStyle = "#a3e635";
      ctx.shadowColor = "#a3e635";
      setShadowBlur(ctx, 6);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "pellet") {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    if (style === "plasma") {
      ctx.fillStyle = "#c084fc";
      ctx.shadowColor = "#a855f7";
      setShadowBlur(ctx, 14);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f3e8ff";
      ctx.beginPath();
      ctx.arc(b.x - 1, b.y - 1, b.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "thunder") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#facc15";
      setShadowBlur(ctx, 10);
      ctx.beginPath();
      ctx.moveTo(-10, -3);
      ctx.lineTo(-2, 2);
      ctx.lineTo(2, -2);
      ctx.lineTo(12, 1);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (style === "boomerang") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang + (b.spin ?? 0));
      ctx.fillStyle = "#f472b6";
      ctx.shadowColor = "#ec4899";
      setShadowBlur(ctx, 10);
      ctx.beginPath();
      ctx.ellipse(0, 0, b.radius * 1.6, b.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (style === "acid") {
      ctx.fillStyle = "#86efac";
      ctx.shadowColor = "#4ade80";
      setShadowBlur(ctx, 8);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "flame") {
      ctx.fillStyle = "#f97316";
      ctx.shadowColor = "#ef4444";
      setShadowBlur(ctx, 12);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "grenade") {
      ctx.fillStyle = "#78716c";
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }
    if (style === "cryo") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang + Math.PI / 4 + (b.spin ?? 0));
      ctx.fillStyle = "#9fe8ff";
      ctx.shadowColor = "#5cf2ff";
      setShadowBlur(ctx, 10);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillStyle = "#e8fbff";
      ctx.fillRect(-2.5, -2.5, 5, 5);
      ctx.restore();
      continue;
    }
    if (style === "rail") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = "#ffd166";
      ctx.shadowColor = "#ffd166";
      setShadowBlur(ctx, 12);
      ctx.fillRect(-12, -2.5, 22, 5);
      ctx.fillStyle = "#fff8d6";
      ctx.fillRect(2, -1.5, 10, 3);
      ctx.restore();
      continue;
    }
    if (style === "twin") {
      ctx.fillStyle = "#5dff9a";
      ctx.shadowColor = "#3dff7a";
      setShadowBlur(ctx, 8);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    if (style === "nova") {
      ctx.fillStyle = "#ff6bb5";
      ctx.shadowColor = "#ff2d95";
      setShadowBlur(ctx, 10);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = ang + (b.spin ?? 0) + (i * Math.PI * 2) / 5;
        const r = i % 2 === 0 ? b.radius * 1.4 : b.radius * 0.55;
        const px = b.x + Math.cos(a) * r;
        const py = b.y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      continue;
    }
    // pulse default
    const col = "#7df9ff";
    if (b.trail) {
      ctx.strokeStyle = "rgba(125,249,255,0.45)";
      ctx.lineWidth = b.radius * 1.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(b.x - Math.cos(ang) * 12, b.y - Math.sin(ang) * 12);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    setShadowBlur(ctx, 8);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(b.x - 1, b.y - 1, b.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}


/** COMP_LOOP c2: boss slam telegraph */
function drawBossTelegraph(
  ctx: CanvasRenderingContext2D,
  eng: {
    bossTelegraphT?: number;
    bossTelegraphX?: number;
    bossTelegraphY?: number;
    bossTelegraphR?: number;
  },
) {
  const t = eng.bossTelegraphT ?? 0;
  if (t <= 0) return;
  const a = Math.min(1, t / 0.55);
  const x = eng.bossTelegraphX ?? 0;
  const y = eng.bossTelegraphY ?? 0;
  const r = eng.bossTelegraphR || 120;
  ctx.save();
  // S4: dual ring + danger wedges
  ctx.strokeStyle = `rgba(255,45,85,${0.45 + a * 0.5})`;
  ctx.lineWidth = 4 + (1 - a) * 8;
  ctx.setLineDash([10, 5]);
  ctx.beginPath();
  ctx.arc(x, y, r * (0.85 + (1 - a) * 0.22), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(255,209,102,${0.25 + a * 0.4})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55 * a, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,45,85,${0.1 + a * 0.14})`;
  ctx.beginPath();
  ctx.arc(x, y, r * a, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,209,102,${0.55 + a * 0.4})`;
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("⚠ DANGER", x, y - r * 0.9);
  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  engine: GameEngine,
  cssW: number,
  cssH: number,
  dpr: number,
) {
  const __blurOk = allowShadowBlur();
  const __setBlur = (v: number) => {
    setShadowBlur(ctx, __blurOk ? v : 0);
  };

  preloadSprites();

  const s = engine.getRenderState();
  const W = cssW;
  const H = cssH;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const themeKey = (s.room.theme ?? "japan") as keyof typeof THEME;
  const theme = THEME[themeKey] ?? THEME.japan;

  /**
   * portrait framing balance:
   * 1) Full room always visible (contain) — tactical readability
   * 2) Reserve top HUD + bottom controls, center board in remaining rect
   * 3) Board fills ~90%+ of that rect (not a tiny postage stamp)
   * 4) Letterbox uses floor color (never gray/cyan void)
   * 5) Static cam on room center — hero moves, map does not pan
   */
  // Letterbox MUST match grass (opaque canvas clear is black)
  ctx.fillStyle = theme.floor;
  ctx.fillRect(0, 0, W, H);
  drawAtmosphere(ctx, W, H, theme);
  // Extra pass: solid floor wash so bars never read as “void black”
  ctx.fillStyle = theme.floor;
  ctx.globalAlpha = 0.92;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;

  // UI safe areas (css px) — match GameApp combat HUD / stick
  const uiTop = Math.min(64, H * 0.08);
  const uiBot = Math.min(88, H * 0.10);
  const availW = W * 0.96;
  const availH = Math.max(240, H - uiTop - uiBot);
  // Tiny world pad so walls aren't flush with clip
  const worldW = s.room.w + 16;
  const worldH = s.room.h + 16;
  // Prefer filling the combat rect (Archero: board is the star)
  const scale = Math.min(availW / worldW, availH / worldH) * 1.02;
  const juice = s.juice as JuiceState;
  const sh = traumaShake((juice?.trauma ?? 0) * 0.45, s.time, 9, 0.02);
  const punchX = (juice?.punchX ?? 0) * 0.35;
  const punchY = (juice?.punchY ?? 0) * 0.35;
  const trailer = !!(s as { trailerMode?: boolean }).trailerMode;
  const zoom = (trailer ? 1.05 : 1) + (juice?.zoomPunch ?? 0) * 0.02;

  // Center of the available combat rect (not raw screen center → avoids "map stuck at bottom")
  const originX = W * 0.5 + sh.x + punchX;
  const originY = uiTop + availH * 0.5 + sh.y + punchY;

  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(sh.rot * 0.3);
  ctx.scale(scale * zoom, scale * zoom);
  ctx.translate(-s.room.w * 0.5, -s.room.h * 0.5);

  drawWorldStreet(ctx, s.room, theme, s.time);

  // Hazard zones
  {
    const hazards = ((s as { hazards?: { kind: string; x: number; y: number; r: number; pulse: number; alive: boolean }[] }).hazards) ?? [];
    for (const z of hazards) {
      if (!z.alive) continue;
      const col = hazardColor(z.kind as "ember" | "frost" | "static");
      const pulse = 0.55 + Math.sin(z.pulse) * 0.15;
      ctx.save();
      ctx.globalAlpha = pulse;
      const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
      g.addColorStop(0, col + "aa");
      g.addColorStop(0.6, col + "44");
      g.addColorStop(1, col + "00");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r * (0.85 + Math.sin(z.pulse * 2) * 0.05), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  const cover = themePropSet(themeKey).cover;
  for (const w of s.room.walls) {
    drawWall(ctx, w.x, w.y, w.w, w.h, theme, cover);
  }

  // In-arena cover (sprint 5) — destructible, half/full height
  {
    ensurePropAtlas();
    const covers = (s.room.covers ?? []) as CoverProp[];
    for (let i = 0; i < covers.length; i++) {
      const c = covers[i]!;
      // rubble dust after destroy
      if (c.destroyed) {
        if (c.rubble > 0) {
          ctx.globalAlpha = c.rubble * 0.5;
          ctx.fillStyle = "#78716c";
          for (let k = 0; k < 5; k++) {
            const a = k * 1.3 + s.time;
            ctx.fillRect(
              c.x + Math.cos(a) * (8 + k * 3) - 2,
              c.y + Math.sin(a * 0.7) * 4 - 2,
              4,
              3,
            );
          }
          ctx.globalAlpha = 1;
        }
        continue;
      }
      const pk =
        c.kind === "crate"
          ? "crate"
          : c.kind === "barrier"
            ? "barrier"
            : "cover_rock";
      const drawH = (c.height === "half" ? 32 : 42) * (0.85 + (c.hp / c.maxHp) * 0.15);
      const canvas = getPropCanvas(pk as any);
      const flash = c.flash > 0;
      ctx.save();
      if (flash) ctx.globalAlpha = 0.7 + c.flash * 0.3;
      else ctx.globalAlpha = 0.96;
      // damaged darken
      if (c.hp < c.maxHp * 0.45) ctx.filter = "brightness(0.75) saturate(0.8)";
      if (canvas) {
        const aspect = canvas.width / canvas.height;
        const w = drawH * aspect * 0.95;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, c.x - w / 2, c.y - drawH + 6, w, drawH);
      } else {
        drawSprite(ctx, cover, c.x, c.y, drawH, 0, 0.95);
      }
      ctx.filter = "none";
      // half-height badge
      if (c.height === "half") {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 8px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("SOFT", c.x, c.y - drawH - 2);
      }
      // HP bar when damaged
      if (c.hp < c.maxHp - 0.5) {
        const bw = 28;
        const ratio = Math.max(0, c.hp / c.maxHp);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(c.x - bw / 2, c.y - drawH - 8, bw, 4);
        ctx.fillStyle = ratio > 0.4 ? "#94a3b8" : "#f97316";
        ctx.fillRect(c.x - bw / 2, c.y - drawH - 8, bw * ratio, 4);
      }
      ctx.restore();
      // footprint
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 4, c.w * 0.45, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // decals
  if (juice?.decals) {
    for (const d of juice.decals) {
      if (d.life <= 0) continue;
      ctx.globalAlpha = clamp01(d.life / d.maxLife) * 0.45;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // pickups
  for (const p of s.pickups) {
    if (!p.alive) continue;
    const bob = Math.sin(s.time * 4 + p.bob) * 4;
    if (p.kind === "coin") {
      if (!drawSprite(ctx, "coin", p.x, p.y + bob, 28)) {
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === "heart") {
      if (!drawSprite(ctx, "medkit", p.x, p.y + bob, 32)) {
        ctx.fillStyle = "#3dff7a";
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === "crystal") {
      if (p.value === 0) drawCoinJar(ctx, p.x, p.y + bob, s.time + p.bob);
      else if (!drawSprite(ctx, "crystal", p.x, p.y + bob, 30)) {
        ctx.fillStyle = "#5cf2ff";
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === "shield") {
      drawSprite(ctx, "shield_item", p.x, p.y + bob, 30);
    } else if (p.kind === "chest") {
      const openAmt =
        typeof s.chestOpenAnim === "number" && (s.chestOpening || s.chestOpenAnim > 0)
          ? s.chestOpenAnim
          : 0;
      drawTreasureChest(ctx, p.x, p.y + bob, s.time + p.bob, openAmt);
    } else {
      ctx.fillStyle = "#5cf2ff";
      ctx.beginPath();
      ctx.arc(p.x, p.y + bob, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // enemies — dynamic pose / telegraph / walk cycle
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const perf = getAnimPerf();
    void enemySpriteKey(e.kind); // fallback key for debug
    const baseH = enemyDrawH(e.kind) * (e.isBoss ? 1.05 : e.isElite ? 1.08 : 1);
    // boss aura deferred to consolidated bossAnimOpt (no double rings)

    const face = e.face ?? Math.atan2(s.py - e.y, s.px - e.x);
    const flash = e.flash > 0;
    const walk = e.walkCycle ?? 0;
    const moveSpd = e.moveSpd ?? 0;
    const action = e.action ?? "idle";
    const tele = e.atkTele ?? 0;
    const dashA = e.dashAnim ?? 0;
    const squash = e.squash ?? 0;
    const muzzle = e.muzzle ?? 0;

    // Walk bounce + lean into motion
    const walkAmp = Math.min(1, moveSpd / 90) * (action === "strafe" ? 0.7 : 1);
    // Soft bob for Option A art (was 2.4 amp — looked jerky)
    let bob =
      Math.sin(walk * 1.6) * (0.35 + walkAmp * 0.7) +
      (action === "windup" ? -1.2 : 0) +
      (action === "charge" ? Math.sin((e.animT ?? 0) * 20) * 0.6 : 0);
    let lean = walkAmp * 0.04 * Math.sin(walk);
    // Squash-stretch: hit/shoot compress, dash stretch
    let sx = 1 + squash * 0.22 - dashA * 0.12 + (action === "windup" ? 0.08 : 0);
    let sy = 1 - squash * 0.18 + dashA * 0.2 + (action === "windup" ? -0.1 : 0);
    const h = baseH * sy;
    const tint = e.isBoss && e.bossTint ? e.bossTint : enemyTint(e.kind);
    const artAccent = ENEMY_ART_ACCENT[e.kind] || tint;

    // Dash smear ghosts
    if (dashA > 0.05 && perf.dashGhosts) {
      for (let g = 1; g <= 2; g++) {
        const back = g * 10 * dashA;
        const gx = e.x - Math.cos(face) * back;
        const gy = e.y - Math.sin(face) * back + bob * 0.5;
        ctx.globalAlpha = 0.22 * dashA;
        drawEnemySprite(ctx, e.kind, gx, gy, h * 0.92, face, 1, false, tint, "walk0", e.phase ?? 0);
      }
      ctx.globalAlpha = 1;
    }

    // C1 archetype tag
    if (e.archetypeLabel) {
      ctx.save();
      ctx.fillStyle = e.archetypeColor || "#fff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(e.archetypeLabel, 0, -e.radius - 16);
      // shield arc
      if (e.frontalShield) {
        ctx.strokeStyle = (e.archetypeColor || "#94a3b8") + "cc";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 6, -2.2, -0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Aim telegraph line (sniper / windup) — C11 contrast
    // alpha boosted via C20 in stroke blocks below

    if (tele > 0.05 && (action === "windup" || e.kind === "sniper" || e.kind === "boss" || e.archetypeId)) {
      const len = e.kind === "sniper" ? 280 : e.kind === "boss" ? 200 : 160;
      ctx.save();
      ctx.globalAlpha = 0.25 + tele * 0.45;
      ctx.strokeStyle = tint ?? (e.kind === "sniper" ? "#fde047" : "#ff4d6d");
      ctx.lineWidth = e.kind === "sniper" ? 1.5 + tele : 1.2;
      ctx.setLineDash(e.kind === "sniper" ? [6, 6] : [4, 5]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(face) * len * tele, e.y + Math.sin(face) * len * tele);
      ctx.stroke();
      ctx.setLineDash([]);
      // charge ring at feet
      ctx.globalAlpha = tele * 0.5;
      ctx.strokeStyle = tint ?? "#ff4d6d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y + 4, e.radius + 6 + (1 - tele) * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Boss: override bob/scale before local transform (heavy feel, no double-jitter)
    let bossSt: ReturnType<typeof tickBossAnim> | null = null;
    if (e.isBoss || e.kind === "boss") {
      bossSt = tickBossAnim(e, 1 / 60);
      const mot = bossMotion(e, s.time);
      // P1+ wishes boss spectacle rings
      try {
        const hpR = e.hp / Math.max(1, e.maxHp || e.hp);
        const sp0 = bossSpectacleFor({ phase: (e as { bossPhase?: number }).bossPhase, hpRatio: hpR, teachTip: (s as { bossTeachTip?: string }).bossTeachTip, time: s.time });
        const sp = bossSpectaclePlus({ phase: (e as { bossPhase?: number }).bossPhase, hpRatio: hpR, time: s.time });
        ctx.save();
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = 0.28 + sp.pulse * 0.4;
        ctx.lineWidth = 4 + (sp0.phase || 0);
        ctx.beginPath();
        ctx.arc(e.x, e.y, (e.radius || 40) + 20 + sp.pulse * 10, 0, Math.PI * 2);
        ctx.stroke();
        // outer warn ring
        ctx.globalAlpha = 0.15 + sp.shock * 0.35;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, (e.radius || 40) + 36 + sp.pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (sp.shock > 0.4) {
          ctx.globalAlpha = sp.shock * 0.22;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(e.x, e.y, (e.radius || 40) + 48, 0, Math.PI * 2);
          ctx.fill();
        }
        // warn label
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = sp.color;
        ctx.font = "bold 11px Orbitron, system-ui";
        ctx.textAlign = "center";
        ctx.fillText(sp.warn, e.x, e.y - (e.radius || 40) - 28);
        ctx.restore();
        (s as { _bossSpectacle?: typeof sp0 })._bossSpectacle = sp0;
      } catch { /* */ }

      bob = mot.bob;
      lean = mot.lean;
      // sx/sy already applied into h via sy — keep scale mild on transform
      sx = mot.sx / Math.max(0.01, mot.sy);
      // h already used after this — update
    }

    // Shadow scales with squash
    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.rotate(lean * (Math.cos(face) >= 0 ? 1 : -1) * 0.35);
    ctx.scale(sx, 1);

    // Elite focus ring + P2 mod telegraph VFX (store-hit wow pass)
    if (e.isElite && !e.isBoss) {
      ctx.save();
      const pulse = ELITE_VFX.ringAlpha + Math.sin((e.animT ?? 0) * 6) * ELITE_VFX.ringPulse;
      const modCol = e.eliteModColor || tint || "#e879f9";
      // outer soft bloom
      ctx.globalAlpha = pulse * 0.35;
      ctx.strokeStyle = modCol;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 16, 0, Math.PI * 2);
      ctx.stroke();
      // core ring
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = modCol;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      // orbit sparks
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = modCol;
      for (let i = 0; i < ELITE_VFX.trailSparks; i++) {
        const a = (e.animT ?? 0) * 4 + i * ((Math.PI * 2) / ELITE_VFX.trailSparks);
        const rr = e.radius + 14;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Mod-specific aura
      const tele = e.eliteTelegraph || e.eliteModId;
      if (tele === "bubble" || e.eliteModId === "shielded") {
        ctx.globalAlpha = 0.18 + pulse * 0.15;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 16 + Math.sin((e.animT ?? 0) * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (tele === "trail" || e.eliteModId === "hasted") {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-e.radius - 8, 4);
        ctx.lineTo(-e.radius - 22, 10);
        ctx.moveTo(-e.radius - 6, -2);
        ctx.lineTo(-e.radius - 18, -8);
        ctx.stroke();
      } else if (tele === "plates" || e.eliteModId === "armored") {
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = "#94a3b888";
        ctx.fillRect(-e.radius - 4, -e.radius * 0.4, 5, e.radius * 0.8);
        ctx.fillRect(e.radius - 1, -e.radius * 0.4, 5, e.radius * 0.8);
      } else if (tele === "aura" || e.eliteModId === "vampiric") {
        ctx.globalAlpha = 0.2 + pulse * 0.15;
        ctx.fillStyle = "#fb718544";
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 12, 0, Math.PI * 2);
        ctx.fill();
      } else if (tele === "split" || e.eliteModId === "splitting") {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#a78bfa";
        for (let i = 0; i < 3; i++) {
          const a = (e.animT ?? 0) * 3 + i * 2.1;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * (e.radius + 8), Math.sin(a) * (e.radius + 8), 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    const isBossEnt = !!(e.isBoss || e.kind === "boss");
    let eFrame = animFrameFromState({
      walkCycle: e.walkCycle,
      moveSpd: e.moveSpd,
      action: e.action,
      flash: e.flash,
    });
    if (isBossEnt && bossSt) {
      eFrame = bossAnimFrame(e);
      const mot = bossMotion(e, s.time);
      const drawHBoss = baseH * mot.sy;
      const phaseId = (e as { phaseId?: string }).phaseId;
      drawBossAuraOptimized(ctx, {
        radius: e.radius,
        phase: e.phase ?? 0,
        phaseId,
        bossId: e.bossId,
        time: s.time,
        face,
        quality: perf.quality,
        enrage: mot.enrage,
      });
      // Extra phase fields only on high quality (aura already shows tell)
      if (perf.quality === "high" && phaseId) {
        drawBossPhaseVfx(ctx, {
          x: 0,
          y: 0,
          radius: e.radius,
          phaseId,
          bossId: e.bossId,
          tint: e.bossTint ?? tint,
          time: s.time,
          quality: "med",
        });
      }
      const drawn = drawBossBodyOptimized(ctx, {
        x: 0,
        y: 0,
        h: drawHBoss,
        face,
        frame: eFrame,
        flash,
        tint: e.bossTint ?? tint,
        phase: bossSt.phase,
        fadeT: bossSt.fadeT,
        prevPhase: bossSt.prevPhase,
        animT: e.animT ?? s.time,
        quality: perf.quality,
      });
      if (!drawn) {
        drawEnemySprite(ctx, e.kind, 0, 0, drawHBoss, face, 1, flash, tint, eFrame, e.phase ?? 0);
      }
    } else {
      drawEnemySprite(ctx, e.kind, 0, 0, h, face, 1, flash, tint, eFrame, e.phase ?? 0);
    }
    // Local-space weapon silhouette (skip boss — body reads enough)
    if (!(e.isBoss || e.kind === "boss")) {
      const fake = { ...e, x: 0, y: 0 };
      drawEnemySilhouette(ctx, fake as typeof e, face, 0, h);
    }

    // Muzzle flash blob
    if (muzzle > 0.02 && perf.quality !== "low") {
      const mx = Math.cos(face) * (e.radius + 10);
      const my = Math.sin(face) * (e.radius + 10) - 6;
      ctx.globalAlpha = muzzle * 0.9;
      ctx.fillStyle = "#fff3b0";
      ctx.beginPath();
      ctx.arc(mx, my, 3 + muzzle * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Status auras
    if (e.freezeT > 0) {
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (e.blazeT > 0 && perf.fancyRings) {
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(0, -4, e.radius + 2 + Math.sin((e.animT ?? 0) * 12) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // HP bar — C17 boss thicker
    const bw = e.isBoss ? 70 * (C20.bossHpBarScale || 1) : 36;
    const bh = e.isBoss ? 5 * (C20.bossHpBarScale || 1) : 5;
    const ratio = clamp01(e.hp / e.maxHp);
    const barY = e.y + bob - h * 0.85;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, e.x - bw / 2, barY, bw, bh, 2);
    ctx.fill();
    ctx.fillStyle = e.isBoss ? "#ffd166" : e.isElite ? "#c084fc" : "#ff4d6d";
    roundRect(ctx, e.x - bw / 2, barY, bw * ratio, bh, 2);
    ctx.fill();

    // Action chip (dynamic feel)
    const showLabel = perf.trashLabels || e.isBoss || e.isElite;
    if (showLabel) {
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(e.isBoss && e.bossName ? e.bossName : enemyRoleLabel(e.kind), e.x, barY - 6);
      if (e.eliteModLabel || e.archetypeLabel) {
        ctx.fillStyle = e.eliteModColor || "#ffd166";
        ctx.font = "bold 9px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(`${e.eliteIcon ? e.eliteIcon + " " : ""}${e.eliteModLabel || e.archetypeLabel || ""}`, e.x, barY - 18);
      }
      if (e.weaponTag && perf.quality === "high") {
        ctx.fillStyle = tint ?? "rgba(255,209,102,0.85)";
        ctx.font = "8px system-ui";
        ctx.fillText(e.weaponTag, e.x, barY - 16);
      }
      // small action cue
      if (perf.quality === "high" && action !== "idle" && action !== "walk") {
        const tag =
          action === "windup"
            ? "!"
            : action === "dash"
              ? "»"
              : action === "shoot"
                ? "•"
                : action === "charge"
                  ? "▶"
                  : action === "strafe"
                    ? "↻"
                    : "";
        if (tag) {
          ctx.fillStyle = tele > 0 ? "#ffd166" : "#fff";
          ctx.font = "bold 11px system-ui";
          ctx.fillText(tag, e.x + bw * 0.55, barY + 4);
        }
      }
    }
  }

  // orbits
  for (const o of s.orbits) {
    const bx = s.px + Math.cos(o.angle) * o.radius;
    const by = s.py + Math.sin(o.angle) * o.radius;
    ctx.fillStyle = "#ff2d95";
    ctx.shadowColor = "#ff2d95";
    setShadowBlur(ctx, 12);
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  drawBossTelegraph(ctx, s);
  drawBullets(ctx, s.bullets, engine.meta?.skin, engine.meta);

  // hero
  {
    const ang = Math.atan2(s.facing.y, s.facing.x);
    const bob = Math.sin(s.time * (s.dashLeft > 0 ? 12 : 5)) * (s.dashLeft > 0 ? 1.2 : 0.45);
    const swapT = s.weaponSwapAnim ?? 0;
    const healT = s.healAnim ?? 0;
    const perf = getAnimPerf();
    const pop =
      swapT > 0 && perf.quality !== "low"
        ? 1 + easeOutBack(1 - swapT) * 0.18 * swapT
        : 1;
    const alpha = s.invuln > 0 && Math.floor(s.time * 18) % 2 === 0 ? 0.4 : 1;

    if (healT > 0.02) {
      const e = 1 - healT;
      const r = 18 + e * 52;
      ctx.globalAlpha = healT * 0.55;
      ctx.strokeStyle = "#3dff9a";
      ctx.lineWidth = 3 + healT * 3;
      ctx.beginPath();
      ctx.arc(s.px, s.py + 4, r, 0, Math.PI * 2);
      ctx.stroke();
      if (perf.fancyRings) {
        ctx.globalAlpha = healT * 0.22;
        ctx.fillStyle = "#3dff9a";
        ctx.beginPath();
        ctx.arc(s.px, s.py + 4, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (swapT > 0.02) {
      const e = 1 - swapT;
      const col = s.weaponSwapColor ?? "#2de2e6";
      ctx.globalAlpha = swapT * 0.6;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(s.px, s.py + 4, 22 + e * 48, 0, Math.PI * 2);
      ctx.stroke();
      if (perf.quality === "high") {
        ctx.globalAlpha = swapT * 0.3;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(s.px, s.py - 8, 6 + e * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Top-algo: death ghost zones (local + synthetic)
    try {
      const ghosts = (engine as { algoGhosts?: { x: number; y: number; label: string }[] }).algoGhosts || [];
      for (const g of ghosts) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = "rgba(248,113,113,0.7)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(g.x, g.y, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(248,113,113,0.15)";
        ctx.beginPath();
        ctx.arc(g.x, g.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = "#fda4af";
        ctx.font = "9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✕", g.x, g.y + 3);
        ctx.restore();
      }
      // Echo Dash ghosts
      const echoes = (engine as { echoGhosts?: { x: number; y: number; life: number; maxLife: number; color: string; facingX: number; facingY: number }[] }).echoGhosts || [];
      for (const eg of echoes) {
        const a = Math.max(0.15, eg.life / Math.max(0.01, eg.maxLife));
        ctx.save();
        ctx.globalAlpha = a * 0.75;
        ctx.strokeStyle = eg.color || "#5cf2ff";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(eg.x, eg.y, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = eg.color || "#5cf2ff";
        ctx.globalAlpha = a * 0.35;
        ctx.beginPath();
        ctx.arc(eg.x, eg.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.fillStyle = "#e0f2fe";
        ctx.font = "bold 8px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText((eg as { label?: string }).label ? `ECHO ${(eg as { label?: string }).label}` : "ECHO", eg.x, eg.y - 20);
        // mastery ring
        const ml = (eg as { masteryLv?: number }).masteryLv || 0;
        if (ml > 0) {
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(eg.x, eg.y, 18 + ml, 0, Math.PI * 2);
          ctx.stroke();
          // S2 outer pulse
          ctx.strokeStyle = (eg.color || "#5cf2ff") + "88";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(eg.x, eg.y, 22 + Math.sin(performance.now() / 80) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    } catch { /* */ }
    drawHeroLight(ctx, s.px, s.py, 1 + Math.sin(s.time * 3) * 0.06);
    drawUnitShadow(ctx, s.px, s.py, 16, alpha);
    // FRIC-1: gender-colored ground ring (pink female / cyan male)
    {
      const g = (SKINS[s.skin]?.gender as string) || "male";
      const female = g === "female";
      ctx.strokeStyle = female ? FRICTION_FIX.femaleRingColor : "rgba(92, 242, 255, 0.55)";
      ctx.lineWidth = female ? 2.6 : 2;
      ctx.beginPath();
      ctx.arc(s.px, s.py + 5, female ? 22 : 20, 0, Math.PI * 2);
      ctx.stroke();
      if (female) {
        ctx.strokeStyle = "rgba(255,209,102,0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s.px, s.py + 5, 26, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (pop !== 1) {
      ctx.save();
      ctx.translate(s.px, s.py + bob);
      ctx.scale(pop, pop);
      ctx.translate(-s.px, -(s.py + bob));
    }
    const moveLen = Math.hypot(s.moveInput?.x ?? 0, s.moveInput?.y ?? 0);
    const heroFrame = animFrameFromState({
      walkCycle: s.time * 5.5,
      moveSpd: s.dashLeft > 0 ? 100 : moveLen > 0.08 ? 55 : 0,
      action: s.dashLeft > 0 ? "dash" : s.muzzle > 0.03 ? "shoot" : moveLen > 0.08 ? "walk" : "idle",
      flash: 0,
      isHero: true,
    });
    const drawn = drawSprite(
      ctx,
      "hero",
      s.px,
      s.py + bob,
      ART_BIBLE.heroH *
        (((SKINS[s.skin]?.gender as string) === "female" ? 1.02 : 1)),
      ang,
      alpha,
      swapT > 0.55 && perf.quality === "high",
      SKINS[s.skin]?.color ?? "#5cf2ff",
      heroFrame,
      (SKINS[s.skin]?.gender as "male" | "female" | undefined) ?? "male",
      s.skin,
    );
    if (!drawn) {
      ctx.fillStyle = "#2b4cff";
      ctx.beginPath();
      ctx.arc(s.px, s.py, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    // P2: helm/hair combat overlay from meta
    try {
      drawHelmHairOverlay(
        ctx,
        s.px,
        s.py + bob - 4,
        ang,
        engine.meta?.helmStyle,
        engine.meta?.hairStyle,
        alpha,
      );
    } catch { /* */ }

    {
      const spin = swapT > 0 && perf.quality !== "low" ? (1 - swapT) * Math.PI * 1.25 : 0;
      const handX = s.px + Math.cos(ang) * 6;
      const handY = s.py - 10 + bob + Math.sin(ang) * 4;
      drawHeroWeapon(
        ctx,
        s.weapon ?? "pulse_rail",
        ang + spin,
        handX,
        handY,
        alpha,
        Math.max(s.muzzle, swapT * 0.12),
      );
    }
    if (pop !== 1) ctx.restore();

    if (s.muzzle > 0 && perf.quality !== "low") {
      const mx = s.px + Math.cos(ang) * 34;
      const my = s.py - 10 + bob + Math.sin(ang) * 34;
      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = "#fff8c8";
      ctx.beginPath();
      ctx.arc(mx, my, 2 + s.muzzle * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    const bw = 44;
    const ratio = clamp01(s.player.hp / s.player.maxHp);
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, s.px - bw / 2, s.py - 52, bw, 6, 2);
    ctx.fill();
    ctx.fillStyle = healT > 0 ? "#86efac" : "#3dff7a";
    roundRect(ctx, s.px - bw / 2, s.py - 52, bw * ratio, 6, 2);
    ctx.fill();
  }


  // particles — prefer vectorized SoA draw when system present
  if (s.particleSys) drawParticleSystem(ctx, s.particleSys);
  else drawParticles(ctx, s.particles);

  // floaters
  for (const f of s.floaters) {
    if (f.life <= 0) continue;
    ctx.globalAlpha = clamp01(f.life);
    ctx.fillStyle = f.color;
    ctx.font = `bold ${12 * (f.scale ?? 1)}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // portal
  if (s.portalOpen && s.room.portal) {
    const px = s.room.portal.x;
    const py = s.room.portal.y;
    const pulse = 18 + Math.sin(s.time * 5) * 4;
    ctx.strokeStyle = "#5cf2ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#5cf2ff";
    setShadowBlur(ctx, 16);
    ctx.beginPath();
    ctx.arc(px, py, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(92,242,255,0.2)";
    ctx.beginPath();
    ctx.arc(px, py, pulse * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Boss cinematic plate
  if (s.phase === "death_cam") {
    ctx.save();
    ctx.fillStyle = "rgba(20,0,10,0.25)";
    ctx.fillRect(0, 0, W, H);
    const bar = Math.round(H * 0.1);
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(0, 0, W, bar);
    ctx.fillRect(0, H - bar, W, bar);
    ctx.restore();
  }

  if (s.phase === "boss_intro") {
    try {
      const piece = bossSetPiece({
        phase: (s as { bossPhase?: number }).bossPhase,
        name: (s as { bossName?: string }).bossName || "BOSS",
        time: s.time,
      });
      drawBossSetPiece(ctx, W, H, piece);
    } catch { /* */ }

    const total = STAGE_RULES.bossIntroSeconds || 2.4;
    const progress = Math.max(0, Math.min(1, (s.clearTimer ?? 0) / total));
    const boss = s.enemies.find((e) => e.alive && e.isBoss);
    drawBossIntroPlate(ctx, W, H, {
      bossId: s.currentBossId ?? boss?.bossId,
      bossName: boss?.bossName,
      progress,
      time: s.time,
    });
  }


  // Cycle20 edge fade + low HP vignette
  try {
    const fade = C20.edgeFadePx || 28;
    const eg = ctx.createLinearGradient(0, 0, 0, fade);
    eg.addColorStop(0, "rgba(0,0,0,0.45)");
    eg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, fade);
    const eg2 = ctx.createLinearGradient(0, H - fade, 0, H);
    eg2.addColorStop(0, "rgba(0,0,0,0)");
    eg2.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = eg2;
    ctx.fillRect(0, H - fade, W, fade);
    if ((s as { lowHpWarn?: boolean }).lowHpWarn || (s.player && s.player.hp / Math.max(1, s.player.maxHp) <= C20.lowHpThreshold)) {
      const vg = ctx.createRadialGradient(W/2, H/2, Math.min(W,H)*0.25, W/2, H/2, Math.max(W,H)*0.7);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(180,20,40,0.38)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }
  } catch { /* */ }

  // Path B screen grade + damage / boss edge
  // Slow-mo color grade (deep bullet-time)
  {
    const ts = (s.juice as { lastTimeScale?: number } | undefined)?.lastTimeScale ?? 1;
    if (ts < 0.9 && ts > 0) {
      const a = (0.9 - ts) * 0.35;
      ctx.save();
      ctx.fillStyle = `rgba(40, 20, 80, ${a * 0.45})`;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = `rgba(255, 209, 102, ${a * 0.5})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.restore();
    }
  }

  // Art Desire Pack v3.50.1 (R3 + pack grade)
  try {
    const biome = biomeFromTheme((s.room.theme ?? "japan") as string);
    const q = getAnimPerf().quality === "low" ? "low" : getAnimPerf().quality === "med" ? "med" : "high";
    const stage = (s as { stage?: number }).stage ?? 1;
    const prof = desireProfileFor({ quality: q as "low"|"med"|"high", stage, biome });
    applyBiomeLightRig(ctx, W, H, desireLightRig(lightRigForBiome(biome), prof));
    applyArtDesirePack(ctx, W, H, { quality: q as "low"|"med"|"high", stage, biome });
    // C2 silhouette pulse — premium breathe
    try {
      const t = (s as { time?: number }).time ?? performance.now() / 1000;
      const pulse = silhouettePulsePhase(t);
      const q = getAnimPerf().quality === "low" ? "low" : getAnimPerf().quality === "med" ? "med" : "high";
      const a = desireSilhouetteAlpha(t, q as "low"|"med"|"high") * DESIRE_LEAP.silhouetteBoost;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#3dd9d4";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      // corner accents
      ctx.globalAlpha = a * 1.4;
      ctx.fillStyle = "#3dd9d4";
      ctx.fillRect(5, 5, 28, 2);
      ctx.fillStyle = "#e85d8c";
      ctx.fillRect(W - 33, H - 7, 28, 2);
      // P0 art leap micro badge
      const leap = artLeapProfile(q as "low"|"med"|"high", t);
      const mot = artMotionPhase(t, q as "low"|"med"|"high");
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#3dd9d4";
      ctx.font = "bold 9px system-ui";
      ctx.fillText(leap.label + (mot.bob ? " · LIVE" : ""), 10, H - 12);
      // micro motion frame accent
      ctx.globalAlpha = 0.2 + Math.abs(mot.bob) * 0.05;
      ctx.strokeStyle = "#e85d8c";
      ctx.lineWidth = 1.5 * mot.outline;
      ctx.strokeRect(8 + mot.enemySway * 0.3, 8, W - 16, H - 16);
      ctx.restore();
    } catch { /* */ }
  } catch { /* */ }

  drawScreenPostFX(ctx, W, H, {
    quality: getAnimPerf().quality,
    damageFlash: s.damageFlash,
    boss: s.enemies.some((e) => e.alive && e.isBoss) || s.phase === "boss_intro",
    time: s.time,
  });
}
