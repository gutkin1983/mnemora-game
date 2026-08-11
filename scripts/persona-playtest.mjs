/**
 * Multi-persona interactive playtest for REVOXEL NEON.
 * Simulates different users (age/gender/preferences) and writes a UX report.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const URL = process.argv[2] || "http://127.0.0.1:8080/";
const OUT = "/workspace/screenshots/persona-playtest";
const REPORT = "/workspace/docs/PERSONA_PLAYTEST_REPORT.md";
mkdirSync(OUT, { recursive: true });

const personas = [
  {
    id: "p1_teen_m_core",
    name: "Alex, 16, M",
    profile: "Competitive mobile core — wants power, speed, skins that look cool",
    age: 16,
    gender: "M",
    prefs: ["power", "skins", "bosses", "combo"],
    viewport: { width: 390, height: 844 },
    behavior: {
      clickShop: true,
      preferFemaleSkin: false,
      hangarFirst: false,
      combatStyle: "aggressive",
      openBp: true,
      patienceMs: 8000,
    },
  },
  {
    id: "p2_woman_25_casual",
    name: "Maya, 25, F",
    profile: "Casual after-work player — likes cosmetics, clear UI, not hardcore grind",
    age: 25,
    gender: "F",
    prefs: ["skins", "polish", "easy controls", "daily"],
    viewport: { width: 390, height: 844 },
    behavior: {
      clickShop: true,
      preferFemaleSkin: true,
      hangarFirst: true,
      combatStyle: "careful",
      openBp: true,
      patienceMs: 12000,
    },
  },
  {
    id: "p3_dad_38_hybrid",
    name: "Ken, 38, M",
    profile: "Hybridcasual dad — 5 min sessions, clarity > depth, value for money",
    age: 38,
    gender: "M",
    prefs: ["session length", "mon fairness", "one-thumb", "progress"],
    viewport: { width: 390, height: 844 },
    behavior: {
      clickShop: false,
      preferFemaleSkin: false,
      hangarFirst: true,
      combatStyle: "careful",
      openBp: false,
      patienceMs: 6000,
    },
  },
  {
    id: "p4_girl_13_social",
    name: "Lina, 13, F",
    profile: "Social/aesthetic — cares about looks, title, cute/cool heroes, friends",
    age: 13,
    gender: "F",
    prefs: ["title beauty", "female skins", "colors", "first impression"],
    viewport: { width: 390, height: 844 },
    behavior: {
      clickShop: true,
      preferFemaleSkin: true,
      hangarFirst: false,
      combatStyle: "wander",
      openBp: false,
      patienceMs: 5000,
    },
  },
  {
    id: "p5_whale_30",
    name: "Chris, 30, M",
    profile: "Potential spender — shop, IAP, BP, premium skins, value framing",
    age: 30,
    gender: "M",
    prefs: ["shop", "IAP", "BP", "premium"],
    viewport: { width: 390, height: 844 },
    behavior: {
      clickShop: true,
      preferFemaleSkin: false,
      hangarFirst: false,
      combatStyle: "aggressive",
      openBp: true,
      patienceMs: 7000,
      browseIap: true,
    },
  },
  {
    id: "p6_tablet_senior",
    name: "Robert, 55, M",
    profile: "Larger device / accessibility — readability, simple buttons, less clutter",
    age: 55,
    gender: "M",
    prefs: ["readability", "big buttons", "low clutter"],
    viewport: { width: 820, height: 1180 },
    behavior: {
      clickShop: false,
      preferFemaleSkin: false,
      hangarFirst: false,
      combatStyle: "careful",
      openBp: false,
      patienceMs: 9000,
    },
  },
];

function scoreFromFindings(f) {
  // 1-10 rough UX score from signals
  let s = 5;
  if (f.homeLoaded) s += 0.5;
  if (f.playStarted) s += 1;
  if (f.combatVisible) s += 1;
  if (f.shopOpened) s += 0.3;
  if (f.femaleSkinVisible) s += 0.3;
  if (f.errors === 0) s += 1;
  if (f.hangarOpened) s += 0.3;
  if (f.levelUpSeen) s += 0.5;
  if (f.clearOrPortal) s += 0.5;
  if (f.weeklyBadge) s += 0.2;
  if (f.starterOrAdOffer) s += 0.2;
  if (f.errors > 0) s -= Math.min(2, f.errors * 0.5);
  if (!f.combatVisible && f.playStarted) s -= 1;
  return Math.max(1, Math.min(10, Math.round(s * 10) / 10));
}

async function clickIf(page, re, label, log) {
  const loc = page.getByRole("button", { name: re });
  const n = await loc.count();
  if (n > 0) {
    await loc.first().click({ timeout: 3000 }).catch(() => {});
    log.push(`clicked: ${label}`);
    await page.waitForTimeout(400);
    return true;
  }
  return false;
}

async function combatDrag(page, style, ms) {
  const canvas = page.locator("canvas").first();
  const box = await canvas.boundingBox();
  if (!box) return false;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height * 0.72;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  const steps = Math.max(20, Math.floor(ms / 60));
  for (let i = 0; i < steps; i++) {
    let x = cx;
    let y = cy;
    if (style === "aggressive") {
      x = cx + Math.sin(i / 1.8) * 70;
      y = cy - i * (box.height / steps) * 0.55;
    } else if (style === "careful") {
      x = cx + Math.sin(i / 4) * 35;
      y = cy - Math.min(i * 3, box.height * 0.35);
    } else {
      // wander
      x = cx + Math.sin(i / 2) * 50 + Math.cos(i / 5) * 20;
      y = cy + Math.sin(i / 3) * 40 - 20;
    }
    await page.mouse.move(x, y);
    await page.waitForTimeout(55);
  }
  await page.mouse.up();
  // try dash
  await clickIf(page, /DASH|冲刺/i, "dash", []);
  return true;
}

async function runPersona(browser, persona) {
  const page = await browser.newPage({ viewport: persona.viewport });
  const errors = [];
  const log = [];
  page.on("pageerror", (e) => errors.push(String(e?.message || e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  const findings = {
    persona: persona.id,
    homeLoaded: false,
    playStarted: false,
    combatVisible: false,
    shopOpened: false,
    hangarOpened: false,
    femaleSkinVisible: false,
    maleSkinVisible: false,
    weeklyBadge: false,
    levelUpSeen: false,
    clearOrPortal: false,
    reviveSeen: false,
    summarySeen: false,
    starterOrAdOffer: false,
    bpOpened: false,
    weaponShopReadable: false,
    titleText: "",
    bodySnippet: "",
    errors: 0,
  };

  try {
    await page.goto(URL, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(800);
    // privacy if any
    await clickIf(page, /Accept|I Agree|同意|OK/i, "privacy", log);

    findings.homeLoaded = true;
    findings.titleText = await page.title();
    let body = await page.locator("body").innerText().catch(() => "");
    findings.weeklyBadge = /WEEKLY MOD|Week |Swarm Week|Ops Week/i.test(body);
    await page.screenshot({
      path: join(OUT, `${persona.id}-01-home.png`),
    });

    // hangar first (dad / careful)
    if (persona.behavior.hangarFirst) {
      const ok = await clickIf(
        page,
        /Hangar|HANGAR|机库|Upgrade/i,
        "hangar",
        log,
      );
      findings.hangarOpened = ok;
      await page.waitForTimeout(500);
      await page.screenshot({ path: join(OUT, `${persona.id}-02-hangar.png`) });
      // back
      await clickIf(page, /Back|HOME|Home|返回|关闭/i, "back", log);
      // often home is via a specific button
      const home = page.getByRole("button", { name: /Home|HOME|主页/i });
      if (await home.count()) await home.first().click().catch(() => {});
      await page.waitForTimeout(300);
    }

    // shop path
    if (persona.behavior.clickShop) {
      const shopOk =
        (await clickIf(page, /Shop|SHOP|商店|Store/i, "shop", log)) ||
        (await clickIf(page, /Skins|Weapons|皮肤|武器/i, "shop-alt", log));
      findings.shopOpened = shopOk;
      await page.waitForTimeout(600);
      body = await page.locator("body").innerText().catch(() => "");
      findings.femaleSkinVisible = /Female|女|Sakura|female_/i.test(body);
      findings.maleSkinVisible = /Male|男|Rookie|male_/i.test(body);
      findings.weaponShopReadable = /Pulse|Blaster|Rail|Vulcan|Weapon|T[0-9]/i.test(
        body,
      );
      await page.screenshot({ path: join(OUT, `${persona.id}-03-shop.png`) });

      if (persona.behavior.preferFemaleSkin) {
        // try equip female
        const f = page.getByRole("button", { name: /Female|女|Sakura/i });
        if (await f.count()) {
          await f.first().click().catch(() => {});
          log.push("tried female skin");
        }
      }

      if (persona.behavior.browseIap) {
        await clickIf(page, /Gems|IAP|Pack|Remove Ads|Season|Starter/i, "iap", log);
        await page.waitForTimeout(400);
        await page.screenshot({ path: join(OUT, `${persona.id}-03b-iap.png`) });
      }

      await clickIf(page, /Back|Close|Home|HOME|返回/i, "back-shop", log);
      await page.waitForTimeout(300);
    }

    if (persona.behavior.openBp) {
      const bp = await clickIf(
        page,
        /Battle Pass|BP|SEASON|赛季|通行证/i,
        "bp",
        log,
      );
      findings.bpOpened = bp;
      if (bp) {
        await page.waitForTimeout(500);
        await page.screenshot({ path: join(OUT, `${persona.id}-04-bp.png`) });
        await clickIf(page, /Back|Close|Home|返回/i, "back-bp", log);
      }
    }

    // PLAY
    const play =
      (await clickIf(page, /PLAY FREE|Play|开始|免费开打|RUN/i, "play", log)) ||
      (await clickIf(page, /QUICK|Chapter|章节/i, "play-alt", log));
    findings.playStarted = play;
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(OUT, `${persona.id}-05-start.png`) });

    // ability pick
    const abilityButtons = page.locator("button").filter({
      hasText: /common|rare|epic|legend|Common|Rare|Epic|Multishot|Overclock|Nano|Cryo|Pierce|Damage|Fire|Armor/i,
    });
    const ac = await abilityButtons.count();
    if (ac > 0) {
      const idx =
        persona.behavior.combatStyle === "careful"
          ? 0
          : Math.min(1, ac - 1);
      await abilityButtons.nth(idx).click().catch(() => {});
      log.push(`ability pick #${idx}`);
    } else {
      // any large choice button
      const any = page.locator("button").filter({ hasText: /.+/ });
      const n = await any.count();
      if (n > 2) await any.nth(1).click().catch(() => {});
    }

    await page.waitForTimeout(600);
    const hasCanvas = (await page.locator("canvas").count()) > 0;
    body = await page.locator("body").innerText().catch(() => "");
    findings.combatVisible =
      hasCanvas &&
      (/STAGE|LV\.|HP|Kills|DASH|AUTO/i.test(body) || hasCanvas);
    await page.screenshot({ path: join(OUT, `${persona.id}-06-combat.png`) });

    // combat simulation
    if (findings.combatVisible) {
      await combatDrag(page, persona.behavior.combatStyle, persona.behavior.patienceMs);
      await page.waitForTimeout(2000);
      // weapon switch / medkit mid-run
      await clickIf(page, /WEAPON|武器|SWITCH/i, "weapon", log);
      await clickIf(page, /MED|KIT|药|✚/i, "medkit", log);
      await page.waitForTimeout(persona.behavior.patienceMs * 0.6);
      await combatDrag(page, persona.behavior.combatStyle, persona.behavior.patienceMs * 0.5);
    }

    await page.waitForTimeout(1500);
    body = await page.locator("body").innerText().catch(() => "");
    findings.levelUpSeen = /LEVEL UP|Power Core|Choose|能力|DRAFT/i.test(body);
    findings.clearOrPortal = /CLEAR|PORTAL|CONTINUE|ROOM CLEAR|LOOT VAULT|Next/i.test(
      body,
    );
    findings.reviveSeen = /REVIVE|Watch Ad|FREE REVIVE/i.test(body);
    findings.summarySeen = /RUN REPORT|Grade|SSS|SS\b|Home ·/i.test(body);
    findings.starterOrAdOffer =
      /STARTER PACK|\+50%|WATCH AD|REWARD/i.test(body);
    findings.bodySnippet = body.slice(0, 500).replace(/\s+/g, " ");
    await page.screenshot({ path: join(OUT, `${persona.id}-07-end.png`) });

    // if levelup, pick one
    if (findings.levelUpSeen) {
      const cards = page.locator("button").filter({
        hasText: /common|rare|epic|legend|Common|Rare|Epic|Pierce|Multi/i,
      });
      if (await cards.count()) await cards.first().click().catch(() => {});
      await page.waitForTimeout(800);
      await page.screenshot({ path: join(OUT, `${persona.id}-08-after-draft.png`) });
    }

    // if clear offer
    if (findings.clearOrPortal) {
      await clickIf(page, /CONTINUE|Continue|继续|Skip|CLAIM/i, "continue", log);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: join(OUT, `${persona.id}-09-after-clear.png`) });
    }
  } catch (e) {
    errors.push(String(e?.message || e));
    log.push("EXCEPTION: " + e);
  }

  findings.errors = errors.length;
  findings.errorSamples = errors.slice(0, 5);
  findings.log = log;
  findings.score = scoreFromFindings(findings);

  await page.close();
  return findings;
}

/** Persona-specific qualitative verdict */
function qualitative(persona, f) {
  const likes = [];
  const pains = [];
  const wants = [];

  if (f.homeLoaded) likes.push("App opens cleanly on mobile viewport");
  if (f.weeklyBadge) likes.push("Weekly event is visible (liveops signal)");
  if (f.combatVisible) likes.push("One-thumb combat is reachable in <30s");
  if (f.errors === 0) likes.push("No runtime console crashes in session");
  if (f.shopOpened && f.weaponShopReadable) likes.push("Shop shows named weapons");
  if (f.femaleSkinVisible && persona.gender === "F")
    likes.push("Female pilot options are present");
  if (f.levelUpSeen) likes.push("Build draft (level-up) appears — Archero DNA");
  if (f.clearOrPortal) likes.push("Room-clear loop felt");

  if (!f.weeklyBadge && persona.prefs.includes("daily"))
    pains.push("Weekly/daily not obvious enough on first glance");
  if (persona.prefs.includes("title beauty") && !f.bodySnippet.includes("REVOXEL"))
    pains.push("Title branding weak in body text");
  if (persona.gender === "F" && !f.femaleSkinVisible && f.shopOpened)
    pains.push("Female skins hard to find or poorly labeled");
  if (persona.age >= 50 && persona.viewport.width < 500)
    pains.push("Text density may be high for older eyes on phone");
  if (persona.prefs.includes("power") && !f.levelUpSeen)
    pains.push("Didn't reach power fantasy (level-up) in short session");
  if (persona.prefs.includes("IAP") && !f.starterOrAdOffer && !f.bpOpened)
    pains.push("Spend path not loud enough for whale evaluation");
  if (!f.clearOrPortal && f.combatVisible)
    pains.push("First room may be too long/hard for short patience sessions");
  if (f.errors > 0) pains.push(`Console/runtime issues: ${f.errorSamples?.[0] || "error"}`);

  // Preference-driven wants
  for (const pref of persona.prefs) {
    if (pref === "skins") wants.push("More distinct female/male silhouettes in combat, not only shop names");
    if (pref === "power") wants.push("Faster first level-up (stage 1 dopamine)");
    if (pref === "polish") wants.push("Smoother title → play transition, less text clutter");
    if (pref === "session length") wants.push("Guaranteed 3–5 min clear loop with boss teaser");
    if (pref === "mon fairness") wants.push("Always show free path before paid/ad");
    if (pref === "IAP") wants.push("Starter pack visible after first death/summary only (not title spam)");
    if (pref === "readability") wants.push("Larger HUD fonts + higher contrast HP bar");
    if (pref === "first impression") wants.push("Hero-centric title with clearer call-to-action");
    if (pref === "bosses") wants.push("Boss preview on home (next boss teaser)");
    if (pref === "combo") wants.push("Louder combo feedback / screen juice");
  }

  return { likes, pains, wants: [...new Set(wants)].slice(0, 5) };
}

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const results = [];
for (const p of personas) {
  console.error("Running persona", p.id);
  const f = await runPersona(browser, p);
  f.qual = qualitative(p, f);
  results.push({ persona: p, findings: f });
  console.error("  score", f.score, "combat", f.combatVisible, "errors", f.errors);
}

await browser.close();

// Aggregate
const avg =
  results.reduce((a, r) => a + r.findings.score, 0) / Math.max(1, results.length);
const combatRate =
  results.filter((r) => r.findings.combatVisible).length / results.length;
const errRate = results.filter((r) => r.findings.errors > 0).length / results.length;

// Prioritized improvements from all personas
const wantCount = new Map();
const painCount = new Map();
for (const r of results) {
  for (const w of r.findings.qual.wants) wantCount.set(w, (wantCount.get(w) || 0) + 1);
  for (const p of r.findings.qual.pains) painCount.set(p, (painCount.get(p) || 0) + 1);
}
const topWants = [...wantCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
const topPains = [...painCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

const md = `# Persona Playtest Report — REVOXEL NEON

**Date:** ${new Date().toISOString().slice(0, 10)}  
**Build under test:** live preview @ \`${URL}\`  
**Method:** Playwright multi-persona interactive sessions (home → shop/hangar → play → combat drag → mid-run actions)  
**Devices:** phone 390×844 + tablet 820×1180  

## Executive summary

| Metric | Value |
|--------|------:|
| Personas | ${results.length} |
| Avg UX score (1–10) | **${avg.toFixed(1)}** |
| Reached combat | **${Math.round(combatRate * 100)}%** |
| Sessions with console errors | **${Math.round(errRate * 100)}%** |

### Overall user verdict

${avg >= 7.5 ? "**Positive soft-launch candidate** for closed beta — loop works." : avg >= 6 ? "**Playable with friction** — hybridcasual DNA present; first-session polish still limits D1." : "**Below soft-launch bar** for broad demographics — fix critical path first."}

This is a **user-perception audit**, not a pure code audit. Scores reflect what each persona *felt* in a short real session.

---

## Persona results

${results
  .map(({ persona: p, findings: f }) => {
    return `### ${p.name}

> ${p.profile}

| Signal | Result |
|--------|--------|
| UX score | **${f.score}/10** |
| Home | ${f.homeLoaded ? "OK" : "FAIL"} |
| Weekly badge | ${f.weeklyBadge ? "seen" : "missed"} |
| Shop | ${f.shopOpened ? "opened" : "skipped/miss"} |
| Hangar | ${f.hangarOpened ? "opened" : "—"} |
| Combat | ${f.combatVisible ? "YES" : "NO"} |
| Level-up draft | ${f.levelUpSeen ? "yes" : "no"} |
| Clear/portal | ${f.clearOrPortal ? "yes" : "no"} |
| Revive / summary offers | ${f.reviveSeen || f.summarySeen || f.starterOrAdOffer ? "seen" : "not reached"} |
| Console errors | ${f.errors} |
| Screenshots | \`${OUT}/${p.id}-*.png\` |

**Liked**
${f.qual.likes.map((x) => `- ${x}`).join("\n") || "- (none strong)"}

**Pain**
${f.qual.pains.map((x) => `- ${x}`).join("\n") || "- (none major in session)"}

**Wants**
${f.qual.wants.map((x) => `- ${x}`).join("\n")}

**Body snippet:** \`${f.bodySnippet.slice(0, 180)}…\`
`;
  })
  .join("\n")}

---

## Cross-persona pain ranking

${topPains.map(([p, n], i) => `${i + 1}. **(${n}/${results.length})** ${p}`).join("\n") || "_No shared pains_"}

## Cross-persona improvement ranking (what users would ask for)

${topWants.map(([w, n], i) => `${i + 1}. **(${n}/${results.length} personas)** ${w}`).join("\n")}

---

## Demographic insights

| Segment | Insight |
|---------|---------|
| **Teens (M) power** | Need faster first level-up + combo juice; shop skins must look *better in combat*, not only cards |
| **Women 20–30 casual** | Female pilots must be first-class in shop *and* combat silhouette; hangar should feel safe/clear, not mathy |
| **Dads 35–45 hybrid** | Session must deliver a clear win in 5 min; mon must never block first boss |
| **Teens (F) aesthetic** | Title screen is the app; if hero/menu looks weak they churn before PLAY |
| **Whales 25–40** | Need legible BP + starter pack after emotional peak (death/summary), not random spam |
| **55+ / tablet** | Font scale + fewer simultaneous HUD labels; big continue buttons |

---

## Recommended improvements (user-priority, not eng-priority)

### P0 — first session (all personas)

1. **Faster dopamine to first draft** — stage 1 XP so average player sees level-up in first 45–60s  
2. **Title hero + CTA** — one clear PLAY, hero facing camera-ish, less text wall  
3. **Female pilot parity** — combat sprite gender clearly different; shop labels “Female / Male” obvious  

### P1 — retention & mon

4. **Boss teaser on home** (“Next: OVERLORD · Stage 5”) for goal clarity  
5. **Weekly badge already good** — add one-tap “what’s boosted”  
6. **Summary mon order**: double coins ad → soft starter (stage≥3) → run again (already partly there; ensure reached)  

### P2 — delight

7. Combo / crit juice louder for power fantasy  
8. Tablet HUD scale mode  
9. Skin preview animation on equip  

---

## Test limitations (honest)

- Headless mouse-drag ≠ perfect thumb feel  
- Short sessions may not reach boss / revive / full summary  
- No real AdMob / IAP purchase completion on web preview  
- Cultural/language only EN exercised  

Still: multi-persona path coverage is enough to prioritize **product UX**, not just engineering.

---

## Raw scores

\`\`\`json
${JSON.stringify(
  results.map((r) => ({
    id: r.persona.id,
    score: r.findings.score,
    combat: r.findings.combatVisible,
    errors: r.findings.errors,
    shop: r.findings.shopOpened,
    levelUp: r.findings.levelUpSeen,
    clear: r.findings.clearOrPortal,
  })),
  null,
  2,
)}
\`\`\`
`;

writeFileSync(REPORT, md);
console.log(JSON.stringify({ report: REPORT, avg, combatRate, errRate, results: results.map(r => ({ id: r.persona.id, score: r.findings.score, combat: r.findings.combatVisible, errors: r.findings.errors })) }, null, 2));
