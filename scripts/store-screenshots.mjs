/**
 * Store / ASO screenshot pack with captions.
 * node scripts/store-screenshots.mjs [baseUrl]
 */
import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { join } from "path";

const base = process.argv[2] || "http://127.0.0.1:8080/";
const outDir = join(process.cwd(), "screenshots", "store");
mkdirSync(outDir, { recursive: true });

const SHOTS = [
  { file: "01-title.png", caption: "One-thumb auto-shoot. Free to play.", banner: true },
  { file: "02-combat.png", caption: "Clear rooms. Draft power. Survive.", banner: true },
  { file: "03-biomes.png", caption: "4 biomes · Meadow to Highlands", banner: true },
];

async function captionPage(page, text) {
  await page.evaluate((caption) => {
    let el = document.getElementById("__aso_caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "__aso_caption";
      el.style.cssText =
        "position:fixed;left:0;right:0;bottom:0;z-index:99999;padding:14px 16px 18px;background:linear-gradient(transparent,rgba(0,0,0,.82));color:#fff;font:700 15px/1.25 system-ui,sans-serif;text-align:center;pointer-events:none;letter-spacing:.02em";
      document.body.appendChild(el);
    }
    el.textContent = caption;
    let brand = document.getElementById("__aso_brand");
    if (!brand) {
      brand = document.createElement("div");
      brand.id = "__aso_brand";
      brand.style.cssText =
        "position:fixed;top:12px;left:12px;z-index:99999;padding:6px 10px;border-radius:999px;background:rgba(0,0,0,.55);color:#5cf2ff;font:800 11px system-ui;letter-spacing:.2em;pointer-events:none;border:1px solid rgba(92,242,255,.35)";
      brand.textContent = "REVOXEL NEON";
      document.body.appendChild(brand);
    }
  }, text);
}

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
page.setDefaultTimeout(12000);

await page.goto(base, { waitUntil: "domcontentloaded", timeout: 25000 });
await page.waitForTimeout(1600);
await captionPage(page, SHOTS[0].caption);
await page.screenshot({ path: join(outDir, SHOTS[0].file) });

// start run
for (const re of [/PLAY/i, /QUICK/i, /START/i, /RUN/i]) {
  const b = page.getByRole("button", { name: re }).first();
  if (await b.count()) {
    await b.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
}
// pick first card if levelup
const cards = page.locator("button").filter({ hasText: /core|power|blast|shield|orbit|start/i });
if (await cards.count()) await cards.first().click().catch(() => {});
await page.waitForTimeout(900);

const canvas = page.locator("canvas").first();
if (await canvas.count()) {
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
    await page.mouse.down();
    for (let i = 0; i < 14; i++) {
      await page.mouse.move(box.x + 40 + i * 18, box.y + box.height * 0.55 + (i % 3) * 20, {
        steps: 2,
      });
      await page.waitForTimeout(50);
    }
    await page.mouse.up();
  }
}
await page.waitForTimeout(700);
await captionPage(page, SHOTS[1].caption);
await page.screenshot({ path: join(outDir, SHOTS[1].file) });

// title again as biome marketing
await page.goto(base, { waitUntil: "domcontentloaded", timeout: 20000 });
await page.waitForTimeout(1000);
await captionPage(page, SHOTS[2].caption);
await page.screenshot({ path: join(outDir, SHOTS[2].file) });

console.log(JSON.stringify({ outDir, files: SHOTS.map((s) => s.file) }));
await browser.close();
