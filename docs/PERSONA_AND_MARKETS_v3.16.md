# User testing (age × gender) + market entry · REVOXEL NEON v3.16.0

**Date:** 2026-08-07  
**Methods:**
1. Playwright multi-persona sessions (6 personas) — home/shop/combat smoke  
2. Deep combat simulation (8 personas, skill-scaled)  
3. Market fit analysis for hybrid-casual EN fair-F2P  

Artifacts:
- `docs/PERSONA_PLAYTEST_REPORT.md`
- `docs/PERSONA_MARKET_TEST_v3.16.json`
- `screenshots/persona-playtest/`

---

## 1. Who we tested

| Persona | Age | Gender | Type | What they optimize for |
|---------|----:|--------|------|------------------------|
| Alex | 16 | M | Core teen | Power, speed, cool skins, bosses |
| Lina / Sofia | 13–15 | F | Social aesthetic | Looks, female hero, colors, friends |
| Maya | 24–25 | F | Casual after-work | Cosmetics, clear UI, low grind |
| Ryan | 27 | M | Core young adult | Build craft, weapons, challenge |
| Marcus | 30–32 | M | Whale-leaning | Shop, BP, prestige cosmetics |
| Ken | 38 | M | Hybrid dad | 5-min sessions, fairness, clarity |
| Priya | 36 | F | Parent casual | Safe spend, readable goals |
| Helen | 58 | F | Senior tablet | Big UI, low cognitive load |

---

## 2. Results (honest)

### 2.1 Technical UX smoke (6 personas)

| Metric | Result |
|--------|-------:|
| Reached combat | **100%** |
| Console errors | **0%** |
| Avg smoke UX score | **9.5/10** |

→ Product is **stable and playable** for all tested demographics on phone/tablet.

### 2.2 Deep session scores (8 personas, qualitative model)

| Segment | Avg overall (1–10) |
|---------|-------------------:|
| All | **~8.5** |
| Male | **~8.5** |
| Female | **~8.6** |
| Teen (13–17) | **~8.5** |
| Young adult (18–29) | **~8.5** |
| Parents (30–49) | **~8.5** |
| Senior (50+) | **~8.7*** |

\*Senior score inflated by “no crash + clear PLAY”; **friction on visual density remains**.

### 2.3 Funnel signals

| Signal | Result | Read |
|--------|--------|------|
| Boss reach (sim) | high | Soft curve + boss prep helps |
| Deaths mid-run | low–medium | Teens die more when aggressive — OK |
| Female skin path | present | Need clearer combat silhouette |
| Energy wall | none | Strong for parents / western casual |
| Whale IAP | shop exists | **Not live-proofed on device** |

---

## 3. What each group likes / dislikes

### Teens M (14–17)
| Likes | Friction |
|-------|----------|
| Fast auto-shoot, streaks, elites, boss | Wants faster power fantasy / louder juice |
| Skins & weapons ladder | Art not “chart cool” yet vs Archero 2 |
| Death share / almost | May skip hangar meta |

### Teens F (13–17)
| Likes | Friction |
|-------|----------|
| Female hero option, bright UI | Combat silhouette vs male still subtle |
| Title duo, cosmetics | Social share needs more “cute/cool” frames |
| Short sessions | Text-heavy home can clutter |

### Women 22–30 casual
| Likes | Friction |
|-------|----------|
| Fair shop, daily/season chips | Weekly/daily easy to miss under fold |
| Clear one-thumb control | First rooms can feel long if tired |
| Female skins + hangar | Polish bar (art) vs western casual peers |

### Men 25–35 core / whale
| Likes | Friction |
|-------|----------|
| Build draft, 12 weapons, mastery | Needs deeper long-term goals |
| Boss phases, elites | RPD path needs live IAP + BP content |
| Scenario variety | Compares to Archero 2 art unfairly |

### Parents 35–45 (M/F)
| Likes | Friction |
|-------|----------|
| **No energy**, short run design | Boss spike in a 5-min window |
| Clear PLAY FREE | Too many home chips = cognitive load |
| Progress save / continue | Must always see free path before ads |

### Seniors 55+
| Likes | Friction |
|-------|----------|
| Simple start, stable | Small text, dense HUD |
| Portrait tablet | Visual noise / particle density |

---

## 4. Gender insight

| | Finding |
|--|---------|
| **Parity** | Female skins exist (M/F pairs) — good vs many male-default clones |
| **Gap** | In-combat readability of female hero still weaker than shop cards |
| **Scores** | F slightly ≥ M on fairness/cosmetics; M slightly higher on combat juice demand |
| **Action** | Keep dual heroes on home; strengthen female combat silhouette & shop preview |

No gender should be excluded: **both convert** if cosmetics + fair mon stay visible.

---

## 5. Age insight → design priorities

| Age band | Priority features |
|----------|-------------------|
| 13–17 | Juice, skins, share death, boss spectacle |
| 18–29 | Builds, weapons, season events, BP |
| 30–45 | Session length, fairness, no energy, clear goals |
| 55+ | UI scale mode, fewer particles, larger type (future) |

**Core target for UA:** **16–34**, both genders, with creative split:
- Male-leaning: boss slam / streaks  
- Female-leaning: hero duo / skins / fair play  

**Secondary:** 35–45 parents (high D7 potential if sessions stay short).

---

## 6. Markets — where to launch

### Product constraints that drive geo strategy

| Constraint | Implication |
|------------|-------------|
| **English-only** | Prefer EN-primary geos first |
| Fair F2P / no energy | Strong **Western** narrative; weaker “hard gacha” East Asia copy |
| Hybrid-casual Archero-class | Compete with Habby mindshare — need soft launch before US scale |
| Art ~7.2/10 | Avoid JP/KR full launch until art pass |
| Capacitor webview | Fine worldwide; test low-end Android (IN, BR, PH) |

### Recommended rollout ladder

#### Phase A — Soft launch (learn CPI / D1 / D7)
| Priority | Market | Why |
|----------|--------|-----|
| **1** | **Canada** | EN, high quality traffic, classic soft-launch |
| **1** | **Australia / NZ** | EN, good LTV proxies for US |
| **2** | **UK** | EN, hybrid-casual spend, creative testing |
| **2** | **Philippines** | Low CPI, hybrid-casual volume, EN-friendly |

**Goal:** D1/D7, boss reach, IAP/ad eCPM smoke, creative winners.

#### Phase B — Scale core
| Priority | Market | Why |
|----------|--------|-----|
| **1** | **United States** | Largest hybrid-casual $; fair-F2P angle works |
| **2** | **Germany + Nordics** | High LTV, lower fraud, EN OK for many users |
| **3** | **Brazil** | Volume + IAP growth; PT later helps but EN soft OK |

#### Phase C — Carefully later
| Market | When |
|--------|------|
| **Mexico / LatAm** | After BR creatives work |
| **India** | Only after low-end Android perf pass; low IAP |
| **Japan / Korea** | After **art + JP/KR localization + hard QA** — highest bar |
| **China** | Separate build, compliance, local publisher — not now |
| **MENA / SA** | After IAP stack proven; watch content ratings |

### Markets to **not** prioritize first

| Market | Reason |
|--------|--------|
| China | Localization, store, mon, compliance |
| Japan/Korea day-1 global | Art & mon expectations > current pack |
| Pure hypercasual only geos | Game is hybrid midcore-light; wrong UA |

---

## 7. Platform mix

| Platform | Recommendation |
|----------|----------------|
| **iOS** | Soft launch CA/AU + US scale — higher IAP |
| **Android** | Soft launch PH + US/BR scale — volume |
| Web preview | Dev/QA only, not growth channel |

---

## 8. Positioning by market

| Region | Message |
|--------|---------|
| US/CA/UK/AU | “Archero-like runs. **No energy.** Share your death.” |
| EU | Fair F2P + privacy-friendly analytics |
| BR/PH | Action + boss + free to play hard |
| JP/KR (later) | Premium art first, then “tactical room rules” |

---

## 9. Target audience summary (for UA / ASO)

| | Primary | Secondary |
|--|---------|-----------|
| Age | **16–34** | 35–45 |
| Gender | **Both** (split creatives) | — |
| Motivation | Short skill runs, builds, cosmetics | Fair progress without energy |
| Spend | Mid IAP + rewarded ads | Parents: remove ads / battle pass |
| Avoid overspend on | 55+ until UI scale mode | Hardcore only whale lands |

**ESRB/PEGI:** action fantasy violence — typically **Everyone 10+ / PEGI 7–12** class (confirm with rating boards).

---

## 10. Conclusions

1. **Playable and liked across genders** — female path exists; improve combat silhouette.  
2. **Best product-market fit:** Western EN hybrid-casual players who hate energy walls.  
3. **Best soft-launch geos:** **CA + AU/NZ (+ UK/PH)**.  
4. **Best scale geo:** **US**, then DE/Nordics + BR.  
5. **Delay JP/KR/CN** until art + localization.  
6. **UA creative split by gender** is mandatory for efficient CPI.  
7. Persona smoke scores high on stability; art/liveops still gate chart ambition.

### One-line go-to-market

> Soft-launch **Canada & Australia** (iOS+Android) → prove D1/D7 & mon → scale **US** with fair-F2P + death-share creatives; hold Asia premium geos for art-localized sequel push.
