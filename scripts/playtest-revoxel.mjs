import { chromium } from "playwright";

const url = "http://127.0.0.1:8080/";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(900);
await page.screenshot({ path: "/workspace/screenshots/m-01-home.png" });

// Daily if present
const daily = page.getByRole("button", { name: /领取|CLAIM|每日|Daily/i });
if (await daily.count()) await daily.first().click().catch(() => {});

const playBtn = page.getByRole("button", { name: /免费开打|PLAY FREE/i });
await playBtn.click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/workspace/screenshots/m-02-ability.png" });

const abilityButtons = page.locator("button").filter({
  hasText: /common|rare|epic|legend/i,
});
const ac = await abilityButtons.count();
console.log("ability cards:", ac);
if (ac > 0) {
  await abilityButtons.nth(Math.min(1, ac - 1)).click();
}

await page.waitForTimeout(500);
await page.screenshot({ path: "/workspace/screenshots/m-03-combat.png" });

const canvas = page.locator("canvas");
const box = await canvas.boundingBox();
if (box) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height * 0.72;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 0; i < 40; i++) {
    await page.mouse.move(cx + Math.sin(i / 2.2) * 55, cy - i * 5.5);
    await page.waitForTimeout(55);
  }
  await page.mouse.up();
}

// dash
const dash = page.getByRole("button", { name: /冲刺|DASH/i });
if (await dash.count()) await dash.first().click().catch(() => {});

await page.waitForTimeout(14000);
await page.screenshot({ path: "/workspace/screenshots/m-04-mid.png" });

const bodyText = await page.locator("body").innerText();
console.log("body:", bodyText.slice(0, 600).replace(/\n/g, " | "));
console.log("errors:", errors);
console.log("signals:", {
  hasLv: bodyText.includes("LV."),
  hasKills: /击杀|Kills/.test(bodyText),
  hasStage2: /STAGE 2|· 2/.test(bodyText) || bodyText.includes("霓虹街 · 2"),
  hasTreasure: /宝箱|TREASURE|CHEST/.test(bodyText),
  hasClear: /CLEAR|PORTAL|PORTAL/.test(bodyText),
  hasSummary: /战报|RUN REPORT|SSS|SS|Grade/.test(bodyText),
});

await browser.close();
if (errors.length) process.exit(2);
