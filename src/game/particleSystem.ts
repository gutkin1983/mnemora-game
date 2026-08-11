import type { Particle } from "./types";
import {
  getParticleSimdBackendSync,
  initParticleSimd,
  particleSimdMode,
  type ParticleSimdBackend,
} from "./wasm/particleSimdRuntime";
import { getAnimPerf, scaleParticleCount } from "./animPerf";

export const PARTICLE_SOFT_CAP = 160;
export const PARTICLE_HARD_CAP = 192;

const KIND_SPARK = 0;
const KIND_SQUARE = 1;
const KIND_RING = 2;

function kindToCode(k: Particle["kind"]): number {
  if (k === "ring") return KIND_RING;
  if (k === "square") return KIND_SQUARE;
  return KIND_SPARK;
}

function codeToKind(c: number): Particle["kind"] {
  if (c === KIND_RING) return "ring";
  if (c === KIND_SQUARE) return "square";
  return "spark";
}

const PALETTE: string[] = [
  "#ffffff",
  "#ffd166",
  "#fff3b0",
  "#2de2e6",
  "#5cf2ff",
  "#b8f3ff",
  "#ff2d95",
  "#ff4d6d",
  "#ff8a3d",
  "#3dff9a",
  "#7c5cff",
  "#b388ff",
  "#7ecbff",
  "#a3e635",
  "#fb923c",
  "#c084fc",
  "#fde047",
  "#f472b6",
  "#86efac",
  "#f97316",
];

function colorIndex(color: string): number {
  const i = PALETTE.indexOf(color);
  if (i >= 0) return i;
  if (PALETTE.length < 255) {
    PALETTE.push(color);
    return PALETTE.length - 1;
  }
  return 0;
}

export class ParticleSystem {
  count = 0;
  loadHint = 0;

  private backend: ParticleSimdBackend;
  private readonly cap: number;

  x!: Float32Array;
  y!: Float32Array;
  vx!: Float32Array;
  vy!: Float32Array;
  life!: Float32Array;
  maxLife!: Float32Array;
  size!: Float32Array;
  colorIdx!: Uint8Array;
  kind!: Uint8Array;

  readonly active: Particle[] = [];
  private readonly viewPool: Particle[] = [];
  /** Skip AoS mirror until something reads active (draw uses SoA) */
  private viewDirty = true;

  constructor(capacity = PARTICLE_HARD_CAP) {
    this.cap = capacity;
    this.backend = getParticleSimdBackendSync(capacity);
    this.bindViews();
    for (let i = 0; i < capacity; i++) {
      this.viewPool.push({
        id: i,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.5,
        size: 3,
        color: "#fff",
        kind: "spark",
      });
    }
    void initParticleSimd(capacity).then((b) => {
      if (b.mode === "wasm-simd") {
        this.backend = b;
        this.bindViews();
      }
    });
  }

  get simdMode(): "wasm-simd" | "js" {
    return this.backend.mode;
  }

  private bindViews(): void {
    const mem = this.backend.memory;
    const o = this.backend.off;
    const c = this.cap;
    this.x = new Float32Array(mem, o.x, c);
    this.y = new Float32Array(mem, o.y, c);
    this.vx = new Float32Array(mem, o.vx, c);
    this.vy = new Float32Array(mem, o.vy, c);
    this.life = new Float32Array(mem, o.life, c);
    this.maxLife = new Float32Array(mem, o.maxLife, c);
    this.size = new Float32Array(mem, o.size, c);
    this.colorIdx = new Uint8Array(mem, o.color, c);
    this.kind = new Uint8Array(mem, o.kind, c);
  }

  private ensureBackend(): void {
    if (particleSimdMode() === "wasm-simd" && this.backend.mode !== "wasm-simd") {
      this.backend = getParticleSimdBackendSync(this.cap);
      void initParticleSimd(this.cap).then((b) => {
        this.backend = b;
        this.bindViews();
      });
    }
    try {
      if (this.x.buffer !== this.backend.memory) this.bindViews();
    } catch {
      this.bindViews();
    }
  }

  clear(): void {
    this.count = 0;
    this.active.length = 0;
    this.viewDirty = true;
  }

  budget(): number {
    const perf = getAnimPerf();
    const load = this.loadHint;
    let base = perf.maxParticles;
    if (load > 80) base = Math.min(base, 40);
    else if (load > 50) base = Math.min(base, 64);
    else if (load > 30) base = Math.min(base, 96);
    return base;
  }

  burst(
    px: number,
    py: number,
    color: string,
    n = 8,
    k: Particle["kind"] = "spark",
  ): number {
    this.ensureBackend();
    n = scaleParticleCount(n);
    // rings are expensive strokes — force spark on low quality
    if (!getAnimPerf().fancyRings && k === "ring") k = "spark";
    const room = Math.max(0, Math.min(this.budget(), this.cap) - this.count);
    const count = Math.min(n, room);
    if (count <= 0) return 0;
    const ci = colorIndex(color);
    const kc = kindToCode(k);
    // shorter life under load = less draw + less compact work
    const lifeMul = getAnimPerf().quality === "high" ? 1 : getAnimPerf().quality === "med" ? 0.75 : 0.55;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 170;
      this.writeSlot(
        this.count++,
        px,
        py,
        Math.cos(a) * sp,
        Math.sin(a) * sp,
        (0.22 + Math.random() * 0.28) * lifeMul,
        2 + Math.random() * 3.5,
        ci,
        kc,
      );
    }
    if (this.count > this.cap) this.count = this.cap;
    this.viewDirty = true;
    return count;
  }

  fountain(
    px: number,
    py: number,
    color: string,
    n: number,
    spread = 1.2,
    speedMin = 80,
    speedMax = 200,
  ): number {
    this.ensureBackend();
    n = scaleParticleCount(n);
    const room = Math.max(0, Math.min(this.budget(), this.cap) - this.count);
    const count = Math.min(n, room);
    if (count <= 0) return 0;
    const ci = colorIndex(color);
    const lifeMul = getAnimPerf().quality === "high" ? 1 : 0.7;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * spread;
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      this.writeSlot(
        this.count++,
        px,
        py,
        Math.cos(ang) * sp,
        Math.sin(ang) * sp,
        (0.45 + Math.random() * 0.3) * lifeMul,
        3 + Math.random() * 3.5,
        ci,
        KIND_SPARK,
      );
    }
    this.viewDirty = true;
    return count;
  }

  private writeSlot(
    i: number,
    px: number,
    py: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    ci: number,
    kc: number,
  ): void {
    this.x[i] = px;
    this.y[i] = py;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.size[i] = size;
    this.colorIdx[i] = ci;
    this.kind[i] = kc;
  }

  update(dt: number): void {
    this.ensureBackend();
    const n = this.count;
    if (n <= 0 || dt <= 0) {
      this.viewDirty = true;
      return;
    }
    const d = dt > 0.05 ? 0.05 : dt;
    const drag = Math.exp(-3.72 * d);

    const o = this.backend.off;
    this.backend.integrate(o.x, o.y, o.vx, o.vy, o.life, n, d, drag);

    const x = this.x;
    const y = this.y;
    const vx = this.vx;
    const vy = this.vy;
    const life = this.life;
    const maxLife = this.maxLife;
    const size = this.size;
    const colorIdx = this.colorIdx;
    const kind = this.kind;

    let w = 0;
    for (let i = 0; i < n; i++) {
      if (life[i]! <= 0) continue;
      if (w !== i) {
        x[w] = x[i]!;
        y[w] = y[i]!;
        vx[w] = vx[i]!;
        vy[w] = vy[i]!;
        life[w] = life[i]!;
        maxLife[w] = maxLife[i]!;
        size[w] = size[i]!;
        colorIdx[w] = colorIdx[i]!;
        kind[w] = kind[i]!;
      }
      w++;
    }
    this.count = w;
    // Lazy: only rebuild AoS when getActiveView() is called
    this.viewDirty = true;
  }

  /** Expensive AoS mirror — only for debug / legacy consumers */
  getActiveView(): Particle[] {
    if (!this.viewDirty) return this.active;
    const n = this.count;
    const view = this.active;
    view.length = n;
    const pool = this.viewPool;
    for (let i = 0; i < n; i++) {
      const p = pool[i]!;
      p.id = i;
      p.x = this.x[i]!;
      p.y = this.y[i]!;
      p.vx = this.vx[i]!;
      p.vy = this.vy[i]!;
      p.life = this.life[i]!;
      p.maxLife = this.maxLife[i]!;
      p.size = this.size[i]!;
      p.color = PALETTE[this.colorIdx[i]!] ?? "#fff";
      p.kind = codeToKind(this.kind[i]!);
      view[i] = p;
    }
    this.viewDirty = false;
    return view;
  }

  /**
   * Fast path draw: fillRect only, batch by color, optional stride under load.
   * Avoids stroke() rings on low quality (huge canvas win).
   */
  drawSoA(ctx: CanvasRenderingContext2D): void {
    const n = this.count;
    if (n === 0) return;
    const perf = getAnimPerf();
    const stride = perf.quality === "low" ? 2 : 1;
    const allowRing = perf.fancyRings;
    let lastCi = -1;
    ctx.globalAlpha = 1;
    for (let i = 0; i < n; i += stride) {
      const lf = this.life[i]!;
      const ml = this.maxLife[i]! || 0.5;
      const a = lf / ml;
      if (a < 0.05) continue;
      const ci = this.colorIdx[i]!;
      if (ci !== lastCi) {
        lastCi = ci;
        ctx.fillStyle = PALETTE[ci] ?? "#fff";
      }
      // Quantize alpha to cut state changes slightly
      const aq = a > 0.85 ? 1 : a > 0.5 ? 0.7 : a > 0.25 ? 0.4 : 0.2;
      ctx.globalAlpha = aq;
      const s = this.size[i]!;
      if (allowRing && this.kind[i] === KIND_RING) {
        ctx.strokeStyle = PALETTE[ci] ?? "#fff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(this.x[i]!, this.y[i]!, s, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // fillRect is far cheaper than arc for sparks
        ctx.fillRect(this.x[i]! - s * 0.5, this.y[i]! - s * 0.5, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: readonly Particle[],
): void {
  const n = particles.length;
  if (n === 0) return;
  let lastColor = "";
  for (let i = 0; i < n; i++) {
    const p = particles[i]!;
    if (p.life <= 0) continue;
    const a = p.life / (p.maxLife || 0.5);
    if (a < 0.05) continue;
    if (p.color !== lastColor) {
      lastColor = p.color;
      ctx.fillStyle = lastColor;
    }
    ctx.globalAlpha = a > 1 ? 1 : a;
    const s = p.size || 3;
    ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
  }
  ctx.globalAlpha = 1;
}

export function drawParticleSystem(
  ctx: CanvasRenderingContext2D,
  sys: ParticleSystem,
): void {
  sys.drawSoA(ctx);
}
