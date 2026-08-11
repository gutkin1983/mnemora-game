#!/usr/bin/env node
/**
 * Release gate — fail CI if production mon/analytics env incomplete.
 * Usage: node scripts/check-release.mjs
 * Soft: node scripts/check-release.mjs --warn
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const warnOnly = process.argv.includes("--warn");
const root = resolve(process.cwd());

function loadEnvFile(name) {
  const p = resolve(root, name);
  if (!existsSync(p)) return {};
  const out = {};
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    out[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
  }
  return out;
}

const env = {
  ...loadEnvFile(".env"),
  ...loadEnvFile(".env.local"),
  ...loadEnvFile(".env.production"),
  ...process.env,
};

const required = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
  "VITE_FIREBASE_MEASUREMENT_ID",
  "VITE_ADMOB_APP_ID",
  "VITE_ADMOB_REWARDED_UNIT",
];

const missing = required.filter((k) => !env[k] || String(env[k]).includes("YOUR_"));

console.log("REVOXEL release gate");
console.log("--------------------");
for (const k of required) {
  const ok = env[k] && !String(env[k]).includes("YOUR_");
  console.log(`${ok ? "✓" : "✗"} ${k}`);
}

if (missing.length) {
  console.log("\nMissing:", missing.join(", "));
  console.log("See .env.example — store build requires Firebase + AdMob.");
  if (warnOnly) {
    console.log("(warn mode — exit 0)");
    process.exit(0);
  }
  process.exit(1);
}

console.log("\nAll release env keys present.");
process.exit(0);
