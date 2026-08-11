/**
 * Engine math / collision helpers — extracted from engine.ts monolith (maintainability).
 */
import type { Vec2, Wall } from "./types";
import { coverWallsFrom, type CoverProp } from "./cover";

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function len(x: number, y: number) {
  return Math.hypot(x, y);
}

export function norm(x: number, y: number): Vec2 {
  const l = len(x, y) || 1;
  return { x: x / l, y: y / l };
}

export function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(ax - bx, ay - by);
}

export function circleRect(cx: number, cy: number, r: number, w: Wall) {
  const nx = clamp(cx, w.x, w.x + w.w);
  const ny = clamp(cy, w.y, w.y + w.h);
  return dist(cx, cy, nx, ny) < r;
}

export function resolveCircleWall(cx: number, cy: number, r: number, walls: Wall[]): Vec2 {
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
export function allSolidWalls(room: {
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

export function rebuildWallHash(engine: {
  room: { walls: Wall[]; covers?: CoverProp[]; coverWalls?: Wall[]; w: number; h: number };
  wallHash: { rebuild: (w: Wall[], rw: number, rh: number) => void };
}) {
  engine.wallHash.rebuild(allSolidWalls(engine.room), engine.room.w, engine.room.h);
}
