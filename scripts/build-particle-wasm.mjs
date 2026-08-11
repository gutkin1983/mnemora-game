/**
 * Rebuild particle SIMD WASM from WAT.
 *   node scripts/build-particle-wasm.mjs
 */
import wabt from "wabt";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const watPath = join(root, "src/game/wasm/particle_integrate.wat");
const w = await wabt();
const wat = readFileSync(watPath, "utf8");
const module = w.parseWat("particle_integrate.wat", wat, { simd: true });
module.resolveNames();
module.validate();
const { buffer } = module.toBinary({ log: false });
mkdirSync(join(root, "public/wasm"), { recursive: true });
writeFileSync(join(root, "public/wasm/particle_integrate.wasm"), Buffer.from(buffer));
const b64 = Buffer.from(buffer).toString("base64");
writeFileSync(
  join(root, "src/game/wasm/particle_integrate_wasm.ts"),
  `/** Auto-generated — run: node scripts/build-particle-wasm.mjs */\n` +
    `export const PARTICLE_INTEGRATE_WASM_B64 = "${b64}";\n` +
    `export const PARTICLE_INTEGRATE_WASM_BYTES = ${buffer.length};\n`,
);
console.log("[build-particle-wasm] bytes=", buffer.length);
