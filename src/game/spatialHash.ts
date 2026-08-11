/**
 * ============================================================================
 * Spatial Hash — dense grid + SoA (cache-optimized)
 * ============================================================================
 * Cache design:
 *   - Fixed dense cell table (arena-sized) → no Map hash, sequential clear of dirty only
 *   - Bodies as SoA Float32Array/Int32Array → 16 floats per 64B cache line
 *   - Bucket arrays pooled & reused; stamp buffer for O(1) dedup
 *   - Insert/query iterate contiguous cell ids
 *
 * Cell size 80 ≈ 2 body diameters. Arena 720×1100 → ~11×16 cells.
 * ============================================================================
 */

import { ensureF32, ensureI32 } from "./cacheArrays";

const PAD_CELLS = 2;

export class SpatialHash {
  readonly cellSize: number;
  private inv: number;
  private originX = 0;
  private originY = 0;
  private cols = 0;
  private rows = 0;
  /** Dense buckets: cellIndex → body indices */
  private buckets: number[][] = [];
  /** Cells touched this rebuild — only clear those (cache-friendly) */
  private dirty: number[] = [];

  // SoA body store (typed loosely for TS ArrayBufferLike grow)
  xs: Float32Array = new Float32Array(32);
  ys: Float32Array = new Float32Array(32);
  rs: Float32Array = new Float32Array(32);
  ids: Int32Array = new Int32Array(32);
  indices: Int32Array = new Int32Array(32);
  count = 0;

  private stamp = new Uint32Array(32);
  private stampGen = 1;

  constructor(cellSize = 80) {
    this.cellSize = cellSize;
    this.inv = 1 / cellSize;
    this.configure(0, 0, 720, 1100);
  }

  /** Call when room size changes */
  configure(originX: number, originY: number, width: number, height: number) {
    this.originX = originX - this.cellSize * PAD_CELLS;
    this.originY = originY - this.cellSize * PAD_CELLS;
    this.cols = Math.ceil(width / this.cellSize) + PAD_CELLS * 2 + 1;
    this.rows = Math.ceil(height / this.cellSize) + PAD_CELLS * 2 + 1;
    const n = this.cols * this.rows;
    this.buckets = new Array(n);
    for (let i = 0; i < n; i++) this.buckets[i] = [];
    this.dirty.length = 0;
  }

  clear() {
    // Only wipe cells we wrote — keeps unused buckets cold/out of L1 work
    for (let i = 0; i < this.dirty.length; i++) {
      this.buckets[this.dirty[i]!]!.length = 0;
    }
    this.dirty.length = 0;
    this.count = 0;
  }

  private cellIndex(ix: number, iy: number): number {
    if (ix < 0 || iy < 0 || ix >= this.cols || iy >= this.rows) return -1;
    return iy * this.cols + ix;
  }

  private worldToCellX(x: number): number {
    return Math.floor((x - this.originX) * this.inv);
  }

  private worldToCellY(y: number): number {
    return Math.floor((y - this.originY) * this.inv);
  }

  insert(id: number, x: number, y: number, radius: number, index: number): number {
    const bi = this.count;
    // grow SoA
    if (bi >= this.xs.length) {
      const need = bi + 1;
      this.xs = ensureF32(this.xs, need);
      this.ys = ensureF32(this.ys, need);
      this.rs = ensureF32(this.rs, need);
      this.ids = ensureI32(this.ids, need);
      this.indices = ensureI32(this.indices, need);
      this.stamp = new Uint32Array(this.xs.length);
    }
    this.xs[bi] = x;
    this.ys[bi] = y;
    this.rs[bi] = radius;
    this.ids[bi] = id;
    this.indices[bi] = index;
    this.count = bi + 1;

    const x0 = this.worldToCellX(x - radius);
    const y0 = this.worldToCellY(y - radius);
    const x1 = this.worldToCellX(x + radius);
    const y1 = this.worldToCellY(y + radius);
    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        const ci = this.cellIndex(ix, iy);
        if (ci < 0) continue;
        const bucket = this.buckets[ci]!;
        if (bucket.length === 0) this.dirty.push(ci);
        bucket.push(bi);
      }
    }
    return bi;
  }

  /**
   * Query unique body slots near point. Writes body indices (SoA slots) into out.
   * Hot path: sequential bucket reads, stamp dedup, no Set/Map.
   */
  query(x: number, y: number, radius: number, out: number[]): number[] {
    out.length = 0;
    const gen = this.stampGen++;
    if (this.stampGen > 0xfffffff0) {
      this.stamp.fill(0);
      this.stampGen = 1;
    }
    if (this.count > this.stamp.length) {
      this.stamp = new Uint32Array(this.xs.length);
    }

    const x0 = this.worldToCellX(x - radius);
    const y0 = this.worldToCellY(y - radius);
    const x1 = this.worldToCellX(x + radius);
    const y1 = this.worldToCellY(y + radius);

    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        const ci = this.cellIndex(ix, iy);
        if (ci < 0) continue;
        const bucket = this.buckets[ci]!;
        const len = bucket.length;
        for (let i = 0; i < len; i++) {
          const bi = bucket[i]!;
          if (this.stamp[bi] === gen) continue;
          this.stamp[bi] = gen;
          out.push(bi);
        }
      }
    }
    return out;
  }

  stats() {
    return {
      bodies: this.count,
      dirtyCells: this.dirty.length,
      cols: this.cols,
      rows: this.rows,
      cellSize: this.cellSize,
    };
  }
}

/** Static walls — dense grid, rebuild on room load only */
export class WallHash {
  readonly cellSize: number;
  private inv: number;
  private originX = 0;
  private originY = 0;
  private cols = 0;
  private rows = 0;
  private buckets: number[][] = [];
  walls: { x: number; y: number; w: number; h: number; index: number }[] = [];
  private stamp = new Uint32Array(32);
  private stampGen = 1;
  private outBuf: number[] = [];

  constructor(cellSize = 96) {
    this.cellSize = cellSize;
    this.inv = 1 / cellSize;
  }

  private cellIndex(ix: number, iy: number): number {
    if (ix < 0 || iy < 0 || ix >= this.cols || iy >= this.rows) return -1;
    return iy * this.cols + ix;
  }

  private cx(v: number) {
    return Math.floor((v - this.originX) * this.inv);
  }
  private cy(v: number) {
    return Math.floor((v - this.originY) * this.inv);
  }

  rebuild(walls: { x: number; y: number; w: number; h: number }[], roomW = 720, roomH = 1100) {
    this.originX = -this.cellSize * PAD_CELLS;
    this.originY = -this.cellSize * PAD_CELLS;
    this.cols = Math.ceil(roomW / this.cellSize) + PAD_CELLS * 2 + 1;
    this.rows = Math.ceil(roomH / this.cellSize) + PAD_CELLS * 2 + 1;
    const n = this.cols * this.rows;
    this.buckets = new Array(n);
    for (let i = 0; i < n; i++) this.buckets[i] = [];
    this.walls.length = 0;
    this.stamp = new Uint32Array(Math.max(walls.length * 2, 32));

    for (let i = 0; i < walls.length; i++) {
      const w = walls[i]!;
      this.walls.push({ ...w, index: i });
      const x0 = this.cx(w.x);
      const y0 = this.cy(w.y);
      const x1 = this.cx(w.x + w.w);
      const y1 = this.cy(w.y + w.h);
      for (let iy = y0; iy <= y1; iy++) {
        for (let ix = x0; ix <= x1; ix++) {
          const ci = this.cellIndex(ix, iy);
          if (ci < 0) continue;
          this.buckets[ci]!.push(i);
        }
      }
    }
  }

  query(x: number, y: number, radius: number): number[] {
    const out = this.outBuf;
    out.length = 0;
    if (this.walls.length === 0) return out;
    const gen = this.stampGen++;
    if (this.stampGen > 0xfffffff0) {
      this.stamp.fill(0);
      this.stampGen = 1;
    }
    const x0 = this.cx(x - radius);
    const y0 = this.cy(y - radius);
    const x1 = this.cx(x + radius);
    const y1 = this.cy(y + radius);
    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        const ci = this.cellIndex(ix, iy);
        if (ci < 0) continue;
        const bucket = this.buckets[ci]!;
        for (let i = 0; i < bucket.length; i++) {
          const wi = bucket[i]!;
          if (this.stamp[wi] === gen) continue;
          this.stamp[wi] = gen;
          out.push(wi);
        }
      }
    }
    return out;
  }
}
