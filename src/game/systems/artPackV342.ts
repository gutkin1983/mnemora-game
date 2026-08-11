/**
 * Art Pack · v3.42 — procedural poster + archetype badge sprites (canvas data URLs)
 * Store-facing desire without external pipeline.
 */
import type { ArchetypeId } from "./sprintCPack";

const cache = new Map<string, string>();

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  return [c, ctx];
}

/** High-contrast home/store poster duo silhouette */
export function getArtPackPosterDataUrl(): string {
  const key = "poster_v342";
  if (cache.has(key)) return cache.get(key)!;
  const pair = canvas(720, 900);
  if (!pair) return "/ui/title-duo-a2.png?v=3.23.0";
  const [c, ctx] = pair;
  // sky → meadow
  const g = ctx.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, "#0b1220");
  g.addColorStop(0.35, "#0e3a4a");
  g.addColorStop(0.65, "#1a5c3a");
  g.addColorStop(1, "#0f172a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 900);
  // neon sun
  const sun = ctx.createRadialGradient(360, 220, 10, 360, 220, 180);
  sun.addColorStop(0, "rgba(255,209,102,0.55)");
  sun.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 720, 500);
  // ground ellipse
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(360, 780, 220, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  // male pilot block
  drawPilot(ctx, 250, 620, "#5cf2ff", false);
  // female pilot block
  drawPilot(ctx, 470, 620, "#ff7eb6", true);
  // title plate
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  roundRect(ctx, 80, 40, 560, 100, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(92,242,255,0.5)";
  ctx.lineWidth = 3;
  roundRect(ctx, 80, 40, 560, 100, 20);
  ctx.stroke();
  ctx.fillStyle = "#e0f2fe";
  ctx.font = "bold 42px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("MNEMORA", 360, 90);
  ctx.fillStyle = "#67e8f9";
  ctx.font = "bold 18px system-ui";
  ctx.fillText("THE RUN REMEMBERS YOU", 360, 120);
  const url = c.toDataURL("image/png");
  cache.set(key, url);
  return url;
}

function drawPilot(ctx: CanvasRenderingContext2D, x: number, y: number, accent: string, female: boolean) {
  ctx.save();
  ctx.translate(x, y);
  // body
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(-48, -120, 96, 140);
  // armor plates
  ctx.fillStyle = accent + "cc";
  ctx.fillRect(-40, -100, 80, 28);
  ctx.fillRect(-36, -60, 72, 50);
  // head
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(0, -140, female ? 36 : 38, 0, Math.PI * 2);
  ctx.fill();
  // hair
  ctx.fillStyle = female ? "#f472b6" : "#0f172a";
  ctx.beginPath();
  if (female) {
    ctx.ellipse(0, -155, 40, 28, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-38, -150, 16, 50);
    ctx.fillRect(22, -150, 16, 50);
  } else {
    ctx.fillRect(-36, -170, 72, 28);
  }
  // visor
  ctx.fillStyle = accent;
  ctx.fillRect(-22, -148, 44, 14);
  // weapon
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(40, -80, 70, 12);
  ctx.fillStyle = accent;
  ctx.fillRect(100, -86, 18, 24);
  // legs
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-36, 20, 28, 70);
  ctx.fillRect(8, 20, 28, 70);
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const ARCH_COLORS: Record<ArchetypeId, string> = {
  shield_wall: "#94a3b8",
  mortar: "#fb923c",
  leech: "#f472b6",
  splitter: "#a3e635",
};

const ARCH_GLYPH: Record<ArchetypeId, string> = {
  shield_wall: "🛡",
  mortar: "💣",
  leech: "❤",
  splitter: "✦",
};

/** 128px archetype badge for labels / hangar lore */
export function getArchetypeBadgeDataUrl(id: ArchetypeId): string {
  const key = `arch_${id}`;
  if (cache.has(key)) return cache.get(key)!;
  const pair = canvas(128, 128);
  if (!pair) return "";
  const [c, ctx] = pair;
  const col = ARCH_COLORS[id];
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  g.addColorStop(0, col);
  g.addColorStop(1, "#0f172a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = col;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 48px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ARCH_GLYPH[id], 64, 58);
  ctx.font = "bold 14px system-ui";
  ctx.fillText(id.replace("_", " ").toUpperCase().slice(0, 10), 64, 100);
  const url = c.toDataURL("image/png");
  cache.set(key, url);
  return url;
}

/** Prefer art-pack poster; fallback duo png */
export function resolveHomePoster(existing?: string): string {
  // ART-1 hand key art first
  return existing?.includes("title-duo-art1")
    ? existing
    : "/ui/title-duo-art1.png?v=3.43.0";
}
