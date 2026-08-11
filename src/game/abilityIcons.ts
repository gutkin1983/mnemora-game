/**
 * Ability icon atlas — draft readability (audit P2).
 */
import type { AbilityId } from "./types";

const cache = new Map<string, string>();

const GLYPH: Partial<Record<AbilityId, string>> = {
  multishot: "⫸",
  diagonal: "╳",
  side: "⇔",
  rear: "⇐",
  ricochet: "↺",
  pierce: "⇉",
  damage: "⚔",
  attack_speed: "⚡",
  max_hp: "❤",
  heal: "+",
  freeze: "❄",
  poison: "☠",
  bolt: "↯",
  blaze: "♨",
  shield: "⬡",
  magnet: "◎",
  crit: "★",
  move_speed: "»",
  orbit: "◉",
  death_bomb: "◉",
  laser: "▬",
  split: "⑂",
  vampire: "▼",
  thorns: "※",
  giant: "▲",
  lucky: "♣",
};

const COLOR: Partial<Record<AbilityId, string>> = {
  multishot: "#5cf2ff",
  pierce: "#a78bfa",
  damage: "#ff6b4a",
  attack_speed: "#fde047",
  max_hp: "#fb7185",
  heal: "#3dff9a",
  freeze: "#7dd3fc",
  poison: "#86efac",
  bolt: "#c4b5fd",
  blaze: "#fb923c",
  shield: "#94a3b8",
  magnet: "#fbbf24",
  crit: "#ffd166",
  orbit: "#e879f9",
  vampire: "#e11d48",
  laser: "#22d3ee",
};

export function getAbilityIconDataUrl(id: AbilityId, size = 96): string {
  const key = `${id}_${size}`;
  if (cache.has(key)) return cache.get(key)!;
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const col = COLOR[id] ?? "#5cf2ff";
  // stage
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, col + "55");
  g.addColorStop(1, "#0c1210");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.fillStyle = col;
  ctx.font = `bold ${Math.round(size * 0.42)}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(GLYPH[id] ?? "◆", size / 2, size / 2 + 2);
  const url = c.toDataURL("image/png");
  cache.set(key, url);
  return url;
}
