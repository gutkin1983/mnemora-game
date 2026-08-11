/**
 * Forced death pipeline e2e: last stand → death_cam → revive UI
 */
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "fs";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8080/";
mkdirSync("/workspace/screenshots/audit-loop", { recursive: true });

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const log = [];
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(800);
const got = page.getByRole("button", { name: /GOT IT/i });
if (await got.count()) await got.first().click();
await page.waitForTimeout(300);

// mon smoke via UI
await page.getByRole("button", { name: /v3\./i }).click().catch(() => {});
await page.waitForTimeout(300);
const monBtn = page.getByRole("button", { name: /RUN MON QA/i });
if (await monBtn.count()) {
  await monBtn.click();
  log.push("mon_qa_clicked");
  await page.waitForTimeout(400);
}
await page.getByRole("button", { name: /Close/i }).first().click().catch(() => {});

// play
await page.getByRole("button", { name: /PLAY FREE/i }).click();
await page.waitForTimeout(900);
const ab = page.locator("button").filter({ hasText: /common|rare|Common|Rare|Pierce|Multi|Rapid|Shield|Damage|Crit|Heal|Bolt|Blaze/i });
if (await ab.count()) await ab.first().click();
await page.waitForTimeout(500);

// wait for QA bridge
await page.waitForFunction(() => !!window.__REVOXEL_QA__, null, { timeout: 10000 }).catch(() => {});
const hasQa = await page.evaluate(() => !!window.__REVOXEL_QA__);
log.push({ hasQa });

if (!hasQa) {
  console.log(JSON.stringify({ ok: false, log, errs, reason: "no QA bridge" }, null, 2));
  await browser.close();
  process.exit(1);
}

// force last stand
await page.evaluate(() => window.__REVOXEL_QA__.forceLethal());
await page.waitForTimeout(600);
let h = await page.evaluate(() => window.__REVOXEL_QA__.peek());
log.push({ after1: { phase: h.phase, hp: h.hp, lastStandUsed: h.lastStandUsed, message: h.message } });
await page.screenshot({ path: "/workspace/screenshots/audit-loop/death-1-laststand.png" });

// second kill → death_cam
await page.evaluate(() => window.__REVOXEL_QA__.forceLethal());
await page.waitForTimeout(400);
h = await page.evaluate(() => window.__REVOXEL_QA__.peek());
log.push({ after2: { phase: h.phase, deathKiller: h.deathKiller, deathCam: h.deathCamActive } });
await page.screenshot({ path: "/workspace/screenshots/audit-loop/death-2-cam.png" });

// wait death_cam → revive
for (let i = 0; i < 20; i++) {
  await page.waitForTimeout(200);
  h = await page.evaluate(() => window.__REVOXEL_QA__.peek());
  if (h.phase === "revive" || h.phase === "summary") break;
}
log.push({ final: { phase: h.phase, killer: h.deathKiller, tip: h.deathTip } });
await page.screenshot({ path: "/workspace/screenshots/audit-loop/death-3-revive.png" });

const body = await page.locator("body").innerText();
const ok =
  (h.phase === "revive" || h.phase === "summary" || h.phase === "death_cam") &&
  errs.length === 0;

if (ok) {
  await page.evaluate(() => {
    try {
      localStorage.setItem("revoxel-death-e2e-pass", "1");
    } catch {}
  });
}

const result = {
  ok,
  phase: h.phase,
  deathKiller: h.deathKiller,
  deathTip: h.deathTip,
  lastStandUsed: h.lastStandUsed,
  hasGem: /GEM REVIVE/i.test(body),
  hasDowned: /DOWNED|DOWN|REVIVE/i.test(body),
  errs,
  log,
};
writeFileSync("/workspace/docs/DEATH_E2E.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
process.exit(ok ? 0 : 1);
