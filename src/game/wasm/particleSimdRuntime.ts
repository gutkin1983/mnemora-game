/**
 * WASM SIMD128 particle integrate runtime.
 * Feature-detects SIMD; falls back to JS f32x4-style scalar kernel.
 */
import { PARTICLE_INTEGRATE_WASM_B64 } from "./particle_integrate_wasm";

export type IntegrateFn = (
  xOff: number,
  yOff: number,
  vxOff: number,
  vyOff: number,
  lifeOff: number,
  n: number,
  dt: number,
  drag: number,
) => void;

export type ParticleSimdBackend = {
  mode: "wasm-simd" | "js";
  memory: ArrayBuffer;
  integrate: IntegrateFn;
  /** byte offsets of SoA streams inside memory */
  off: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: number; kind: number };
  capacity: number;
};

function b64ToU8(b64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(b64, "base64"));
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Layout: 9 streams × cap f32/u8 padded to f32 alignment */
export function layoutOffsets(cap: number) {
  const f32 = cap * 4;
  // pack: x y vx vy life maxLife size | color u8 | kind u8 (pad to 4)
  let o = 0;
  const x = o;
  o += f32;
  const y = o;
  o += f32;
  const vx = o;
  o += f32;
  const vy = o;
  o += f32;
  const life = o;
  o += f32;
  const maxLife = o;
  o += f32;
  const size = o;
  o += f32;
  const color = o;
  o += Math.ceil(cap / 4) * 4; // u8 padded
  const kind = o;
  o += Math.ceil(cap / 4) * 4;
  // align total to 64KB pages later
  return { x, y, vx, vy, life, maxLife, size, color, kind, bytes: o };
}

function jsIntegrateFactory(mem: ArrayBuffer, cap: number): IntegrateFn {
  const x = new Float32Array(mem, 0, cap); // will re-bind with real offsets in wrapper
  // actual offsets applied inside returned fn via views recreated... better close over offsets
  return (xOff, yOff, vxOff, vyOff, lifeOff, n, dt, drag) => {
    const X = new Float32Array(mem, xOff, n);
    const Y = new Float32Array(mem, yOff, n);
    const VX = new Float32Array(mem, vxOff, n);
    const VY = new Float32Array(mem, vyOff, n);
    const L = new Float32Array(mem, lifeOff, n);
    // 4-wide software "SIMD" lanes
    let i = 0;
    const n4 = n & ~3;
    for (; i < n4; i += 4) {
      L[i] -= dt;
      L[i + 1] -= dt;
      L[i + 2] -= dt;
      L[i + 3] -= dt;

      X[i] += VX[i]! * dt;
      X[i + 1] += VX[i + 1]! * dt;
      X[i + 2] += VX[i + 2]! * dt;
      X[i + 3] += VX[i + 3]! * dt;

      Y[i] += VY[i]! * dt;
      Y[i + 1] += VY[i + 1]! * dt;
      Y[i + 2] += VY[i + 2]! * dt;
      Y[i + 3] += VY[i + 3]! * dt;

      VX[i] *= drag;
      VX[i + 1] *= drag;
      VX[i + 2] *= drag;
      VX[i + 3] *= drag;

      VY[i] *= drag;
      VY[i + 1] *= drag;
      VY[i + 2] *= drag;
      VY[i + 3] *= drag;
    }
    for (; i < n; i++) {
      L[i] -= dt;
      X[i] += VX[i]! * dt;
      Y[i] += VY[i]! * dt;
      VX[i] *= drag;
      VY[i] *= drag;
    }
  };
}

let cached: ParticleSimdBackend | null = null;
let initPromise: Promise<ParticleSimdBackend> | null = null;

export function getParticleSimdBackendSync(cap: number): ParticleSimdBackend {
  if (cached && cached.capacity >= cap) return cached;
  // Sync path: JS backend immediately; WASM upgrades async
  const lay = layoutOffsets(cap);
  const pages = Math.max(1, Math.ceil(lay.bytes / 65536));
  const memory = new WebAssembly.Memory({ initial: pages });
  const backend: ParticleSimdBackend = {
    mode: "js",
    memory: memory.buffer,
    integrate: jsIntegrateFactory(memory.buffer, cap),
    off: {
      x: lay.x,
      y: lay.y,
      vx: lay.vx,
      vy: lay.vy,
      life: lay.life,
      maxLife: lay.maxLife,
      size: lay.size,
      color: lay.color,
      kind: lay.kind,
    },
    capacity: cap,
  };
  cached = backend;
  // fire async upgrade
  void tryUpgradeWasm(cap, backend);
  return backend;
}

export async function initParticleSimd(cap: number): Promise<ParticleSimdBackend> {
  if (cached && cached.capacity >= cap && cached.mode === "wasm-simd") return cached;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const base = getParticleSimdBackendSync(cap);
    await tryUpgradeWasm(cap, base);
    return cached!;
  })();
  return initPromise;
}

async function tryUpgradeWasm(cap: number, backend: ParticleSimdBackend): Promise<void> {
  try {
    const bytes = b64ToU8(PARTICLE_INTEGRATE_WASM_B64);
    const lay = layoutOffsets(cap);
    const pages = Math.max(1, Math.ceil(lay.bytes / 65536));
    const result = await WebAssembly.instantiate(bytes, {});
    const instance =
      result && typeof result === "object" && "instance" in result
        ? (result as { instance: WebAssembly.Instance }).instance
        : (result as WebAssembly.Instance);
    const exports = instance.exports as {
      memory: WebAssembly.Memory;
      integrate: (
        x: number,
        y: number,
        vx: number,
        vy: number,
        life: number,
        n: number,
        dt: number,
        drag: number,
      ) => void;
    };
    if (typeof exports.integrate !== "function" || !exports.memory) {
      throw new Error("missing integrate/memory export");
    }
    const mem = exports.memory;
    const need = pages;
    const have = mem.buffer.byteLength / 65536;
    if (have < need) {
      mem.grow(need - have);
    }

    // copy prior SoA bytes into WASM memory
    const old = new Uint8Array(backend.memory);
    const neu = new Uint8Array(mem.buffer);
    neu.set(old.subarray(0, Math.min(old.length, neu.length)));

    const integrate: IntegrateFn = (xOff, yOff, vxOff, vyOff, lifeOff, n, dt, drag) => {
      exports.integrate(xOff, yOff, vxOff, vyOff, lifeOff, n, dt, drag);
    };

    cached = {
      mode: "wasm-simd",
      memory: mem.buffer,
      integrate,
      off: {
        x: lay.x,
        y: lay.y,
        vx: lay.vx,
        vy: lay.vy,
        life: lay.life,
        maxLife: lay.maxLife,
        size: lay.size,
        color: lay.color,
        kind: lay.kind,
      },
      capacity: cap,
    };
    if (typeof console !== "undefined" && import.meta.env?.DEV) {
      console.info("[particles] WASM SIMD integrate active");
    }
  } catch {
    if (typeof console !== "undefined" && import.meta.env?.DEV) {
      console.info("[particles] WASM SIMD unavailable — JS f32x4 kernel");
    }
  }
}

export function particleSimdMode(): "wasm-simd" | "js" | "none" {
  return cached?.mode ?? "none";
}
