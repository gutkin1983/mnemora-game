# Feature Gap Matrix · 30 features  
**Archero 2 (A2) · Soul Knight (SK) · REVOXEL NEON (RV)**  
Build: **v3.46.2** · 2026-08-08

### Legend
| Mark | Meaning |
|------|---------|
| **Y** | Strong / shipping equivalent |
| **P** | Partial / lighter than leader |
| **N** | Missing / not in scope |
| **—** | Not applicable |

**Gap priority:** P0 = soft-launch / parity critical · P1 = 90d · P2 = later · Skip = intentional

---

## Matrix (30)

| # | Feature | A2 | SK | RV | RV notes (code / product) | Gap vs best | Priority | Recommended action |
|---|---------|:--:|:--:|:--:|---------------------------|:-----------:|:--------:|--------------------|
| 1 | **Room / stage combat loop** | Y | Y | **Y** | Core engine rooms, stages | = | — | Maintain; juice only |
| 2 | **One-thumb / auto-aim clarity** | Y | Y | **Y** | Auto aim + modes | P vs A2 polish | P1 | Telegraph + FTUE aim teach |
| 3 | **Stop-to-shoot / move grammar** | Y | P | **P** | Continuous move+shoot hybrid | −A2 | P1 | Optional “Archero stance” toggle test |
| 4 | **In-run power draft (level-up picks)** | Y | P | **Y** | levelup / progress picks | = mid | P1 | Pity already (`draftPity`) — surface UI |
| 5 | **Weapon variety (count + fantasy)** | Y | **Y** | **P** | WeaponIds + MODES, not 400+ | −SK | P1 | +4–6 weapons; MODE VFX identity |
| 6 | **Weapon evolution / upgrade path** | Y | Y | **P** | Hangar ranks, mastery | −A2 | P1 | Mastery milestones visible in HUD |
| 7 | **Hero / character roster** | P | **Y** | **P** | M/F skins, not full heroes | −SK | P2 | Skins-as-heroes narrative, not full classes |
| 8 | **Gender / fashion skin lanes** | P | P | **Y** | Full M/F shop ART-3 | **+lead** | P0 | Keep; runway liveops |
| 9 | **Boss phases + telegraphs** | Y | Y | **Y** | bossPhases, bossAnimOpt | P juice | P1 | Phase VO/SFX pack |
| 10 | **Elite enemy modifiers** | Y | P | **Y** | eliteMods | = | P1 | More elite silhouettes art |
| 11 | **Chapter / campaign map** | Y | P | **Y** | chapterHub, campaignProgression | P art | P1 | Chapter key art per biome |
| 12 | **Daily / limited missions** | Y | Y | **P** | login calendar, liveops day | −A2 | **P0** | Daily 3-mission strip on home |
| 13 | **Battle Pass / season track** | Y | Y | **P** | bp_premium IAP + battlePass.ts | −A2 track depth | **P0** | Visible 30-tier free/premium UI |
| 14 | **Liveops events (crisis, limited)** | Y | Y | **P** | weeklyCrisis, liveops banners | −A2 cadence | **P0** | 90d calendar ops |
| 15 | **Login calendar / return rewards** | Y | Y | **Y** | loginCalendar, return hooks | = | — | Push copy polish |
| 16 | **Rewarded ads (optional)** | Y | Y | **Y** | ads placements + Fair-Greed | = trust | — | +1 placement density carefully |
| 17 | **Remove-ads IAP** | Y | Y | **Y** | remove_ads SKU | = | — | Soft price localize |
| 18 | **Starter / first-purchase pack** | Y | P | **Y** | starter after Boss1 (fixed) | = | **P0** | Measure CVR 14d |
| 19 | **Progress / gear P2W sinks** | **Y** | P | **N** | Intentional cosmetics-only | −ARPPU / +trust | **Skip** | Do **not** add combat P2W |
| 20 | **Cosmetic gacha / crates** | P | Y | **N** | Direct buy skins | −SK FOMO | P2 | Optional cosmetic crate later |
| 21 | **Co-op multiplayer** | N/P | **Y** | **N** | Single-player only | −SK social | **Skip** v1 | Share cards instead |
| 22 | **PvP / arena** | N | N/P | **N** | — | — | Skip | Out of genre focus |
| 23 | **Guilds / clans / social club** | P | P | **N** | — | −long D30 social | P2 | Light async later |
| 24 | **Leaderboards** | Y | P | **N/P** | Minimal / not first-class | −A2 | P1 | Weekly boss scoreboard |
| 25 | **Shareable run / death content** | P | P | **Y** | deathShareCard + frame ART-3 | **+lead** | **P0** | USP UA creatives |
| 26 | **Signature skill verb (dash/echo)** | P | Y skills | **Y** | Echo Dash deep pack | **+lead** | **P0** | FTUE teach + mastery UI |
| 27 | **Weapon MODES / fire styles** | P | P | **Y** | MODE system + art icons | **+lead** | P1 | Enemy projectiles per mode done ART-2 |
| 28 | **Relics / permanent run items** | Y | Y | **Y** | relicVault | P balance | P1 | Relic codex screen |
| 29 | **FTUE < 60s to fun** | **Y** (~28s A2) | P | **P** | ftueHome, friction fixes | −A2 | **P0** | Cut to first kill <45s |
| 30 | **Creator / UGC / community TV** | P | **Y** | **N** | — | −SK | P2 | Death-card creator challenge |

---

## Summary counts

| Status on REVOXEL | Count | Features # |
|-------------------|------:|------------|
| **Y** strong | 12 | 1,2,4,8–11,15–18,25–28 |
| **P** partial | 11 | 3,5–7,12–14,6,9,29… |
| **N** missing | 5 | 19–23 (many intentional), 30 |
| **Skip intentional** | 3 | 19 P2W, 21 co-op, 22 PvP |

| vs competitor | Lead | Behind |
|---------------|------|--------|
| vs **Archero 2** | 8 fashion, 25 death content, 26 Echo, 27 MODES, 19 fair (trust) | Art juice, 12–14 liveops density, 19 ARPPU, 24 boards, 29 FTUE speed |
| vs **Soul Knight** | 8 skins, 25–27 USP, fair mon | 5 weapon zoo, 7 heroes, 21 co-op, 20 gacha, 30 creators |

---

## P0 gap pack (do next)

| # | Feature | Action | Success metric |
|---|---------|--------|----------------|
| 12 | Daily missions | Home “3 dailies” strip | D1 claim rate |
| 13 | Battle Pass UI | 30-tier visible track | bp_view → purchase |
| 14 | Liveops cadence | 90d ops calendar filled | liveops_claim / DAU |
| 18 | Starter | Already fixed — measure | starter CVR ≥8–12% of Boss1 |
| 25 | Death cards | UA creatives | organic share events |
| 26 | Echo | FTUE + mastery ring | echo_use ≥35% |
| 29 | FTUE speed | First kill <45s | tutorial_complete ≥75% |

## P1 gap pack (90 days)

| # | Feature | Action |
|---|---------|--------|
| 5–6 | Weapons / mastery | +weapons, mastery HUD |
| 3 | Stance feel | optional stop-shoot test |
| 9–10 | Boss/elite art | more silhouettes |
| 11 | Chapter art | biome posters |
| 24 | Leaderboard | weekly boss |
| 28 | Relic codex | collection UX |

## Skip (do not chase)

| # | Why |
|---|-----|
| 19 Progress P2W | Kills trust USP; Habby owns ARPPU |
| 21 Co-op v1 | SK moat; scope bomb |
| 22 PvP | Wrong fantasy |

---

## Heatmap (mental model)

```text
PARITY (keep):     combat rooms, ads, remove-ads, login, relics, bosses, elites
LEAD (market):     Echo · MODES · Death cards · M/F fashion · Fair mon
CLOSE (P0/P1):     dailies · BP track UI · liveops density · FTUE speed · weapons+
DON'T CHASE:       gear P2W · co-op · full gacha · guilds day-1
```

---

## Link to code (RV “Y/P” anchors)

| Feature | Primary code |
|---------|----------------|
| Echo | `systems/echoDeepPack.ts`, engine dash |
| Death cards | `deathShareCard.ts`, ART-3 frame |
| MODES | `notArcheroP0` modeForWeapon, shop weapons_v3 |
| Liveops | `lib/monetization/liveops.ts`, `weeklyCrisis.ts`, art3 banners |
| BP | `systems/battlePass.ts`, IAP `bp_premium` |
| Starter | `softLaunchPack.ts`, `compMonPack.boss1Milestone` |
| Skins M/F | `skins.ts`, `shop/skins_v3` |
| Chapter hub | `chapterHub.ts`, `campaignProgression.ts` |
| Elites | `eliteMods.ts` |
| FTUE | `ftueHome.ts`, `frictionFix.ts` |
| Fair mon | `compMonPack`, Fair-Greed |

---

## One-line strategy

> **Match A2 on session grammar and event cadence; match SK on fantasy identity density; win on Echo + Death cards + fair cosmetics — never on co-op or gear P2W.**
