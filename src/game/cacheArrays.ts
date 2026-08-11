/**
 * ============================================================================
 * Cache-friendly array utilities (CPU cache / GC pressure)
 * ============================================================================
 * RESEARCH
 * --------
 * Hot loops in combat (bullets, enemies, particles) die every frame.
 * `arr = arr.filter(alive)` is the worst pattern for mobile CPUs:
 *   1. Allocates a NEW array every frame → GC spikes, cache cold
 *   2. Reads object pointers then writes new pointer list (poor locality)
 *   3. Old array becomes garbage immediately
 *
 * Swap-remove compact keeps ONE backing store:
 *   - Dead at i: swap with last, length--
 *   - Surviving objects stay in contiguous [0..n)
 *   - Same object references → V8 hidden classes stay warm
 *   - Sequential scan = L1-friendly when n is tens–hundreds
 *
 * Structure of Arrays (SoA) for spatial hash (see spatialHash.ts):
 *   Float32Array x/y/r are 4-byte packed, ~16 bodies per 64-byte cache line
 *   vs AoS HashBody objects (~scattered heap, 1 body per line often)
 *
 * Rules of thumb (Mike Acton / data-oriented design):
 *   - Transform data for the problem, not OOP convenience in hot paths
 *   - Prefer dense, iterate sequentially, avoid pointer chasing
 *   - Separate hot (x,y,alive) from cold (labels, VFX-only fields)
 * ============================================================================
 */

/** Predicate compact — mutates array length, no new allocation. */
export function compactInPlace<T>(arr: T[], keep: (item: T, i: number) => boolean): number {
  let w = 0;
  const n = arr.length;
  for (let r = 0; r < n; r++) {
    const item = arr[r]!;
    if (keep(item, r)) {
      if (w !== r) arr[w] = item;
      w++;
    }
  }
  arr.length = w;
  return w;
}

/** Swap-remove index i (unordered). O(1). */
export function swapRemoveAt<T>(arr: T[], i: number): void {
  const last = arr.length - 1;
  if (i < 0 || i > last) return;
  if (i !== last) arr[i] = arr[last]!;
  arr.pop();
}

/** Count matching without allocation */
export function countWhere<T>(arr: readonly T[], pred: (item: T) => boolean): number {
  let c = 0;
  for (let i = 0; i < arr.length; i++) if (pred(arr[i]!)) c++;
  return c;
}

/**
 * Grow typed array capacity (power of 2). Copies old data.
 * Prefer over repeated .push on object arrays for numeric SoA.
 */
export function ensureF32(buf: Float32Array, need: number): Float32Array {
  if (need <= buf.length) return buf;
  let cap = buf.length || 16;
  while (cap < need) cap *= 2;
  const next = new Float32Array(cap);
  next.set(buf);
  return next as Float32Array;
}

export function ensureI32(buf: Int32Array, need: number): Int32Array {
  if (need <= buf.length) return buf;
  let cap = buf.length || 16;
  while (cap < need) cap *= 2;
  const next = new Int32Array(cap);
  next.set(buf);
  return next as Int32Array;
}
