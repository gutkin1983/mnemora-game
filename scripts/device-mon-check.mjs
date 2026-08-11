/**
 * Device mon readiness check (CI + local).
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8080/";
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(600);
const got = page.getByRole("button", { name: /GOT IT/i });
if (await got.count()) await got.first().click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /v3\./i }).click().catch(() => {});
await page.waitForTimeout(300);
const run = page.getByRole("button", { name: /RUN MON QA/i });
if (await run.count()) await run.click();
await page.waitForTimeout(400);
const body = await page.locator("body").innerText();
const mon = await page.evaluate(() => localStorage.getItem("revoxel-mon-qa-pass") === "1");
const envProof = process.env.VITE_DEVICE_MON_PROOF === "1";
const result = {
  monQa: mon,
  envDeviceProof: envProof,
  storeGatesVisible: /STORE GATES|Ads env|Firebase/i.test(body),
  softOk: mon,
  scaleOk: envProof,
  note: envProof
    ? "Scale env proof set"
    : "Run TestFlight/Play mon then VITE_DEVICE_MON_PROOF=1",
};
console.log(JSON.stringify(result, null, 2));
await browser.close();
process.exit(mon ? 0 : 1);
