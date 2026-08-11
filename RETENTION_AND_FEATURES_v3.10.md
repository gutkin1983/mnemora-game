# Retention, weak spots & features — v3.10.0 `resume-retention`

## Implemented now: mid-run resume

| Item | Detail |
|------|--------|
| Save | `localStorage` key `revoxel-run-checkpoint-v1` |
| When | auto every ~2.5s in run · on tab hide / background · on death cam |
| What | stage, HP, build, weapon, revives, last stand, enemies (simplified), mode |
| Home | **▶ CONTINUE · CH · Stage X · Lv.Y** |
| Clear | on game over / new run |
| TTL | 48 hours |

**Honest limits:** bullets reset; enemy AI state simplified; not cloud-sync (device-local only until account).

---

## Weak spots → what to tighten

| Weak spot | Why it hurts retention | Fix priority |
|-----------|------------------------|--------------|
| Combat glance clarity | D1 drop if controls confuse | P0 done-ish (DASH/ULT) — keep simple |
| Soft difficulty early | Rage quit before boss | P1: stage 1–2 tuning |
| Shop desire vs art | Low IAP intent | P1: HD skins when mon lives |
| No daily “appointment” | Low D1 open | P1: login calendar already — surface harder |
| Session end cliff | No “one more run” hook | P1: loss-aversion CONTINUE + stale run bonus |
| Content predictability | Midcore burnout | P2: weekly crisis + boss rush (exist) |
| No social loop | No free UA | P2: share death/boss cards |
| Device mon | Blocks scale | P0 external |

---

## Retention system (D1 / D7 / D30)

### Already in game
- Daily streak + 14-day calendar  
- Goals / weekly crisis  
- Battle pass XP  
- First boss bonus / starter pack  
- KPI + UA panel (Sim D1/D7)  
- **NEW: CONTINUE run**  

### Next hooks (recommended order)

| # | Feature | Retention lever | Effort |
|---|---------|-----------------|--------|
| 1 | **CONTINUE** (done) | Session restore | ✅ |
| 2 | **Stale-run bonus** | +10% coins if resume within 24h | S |
| 3 | **Push-ready daily** (Capacitor) | D1 open | M |
| 4 | **Daily seed dungeon** | Appointment gaming | M |
| 5 | **Login streak shield** (1 miss ok) | D7 forgiveness | S |
| 6 | **Chapter stars 1–3** | Mastery replay | M |
| 7 | **Boss practice mode** | Skill + time sink | M |
| 8 | **Friend ghost PB** (async) | Soft social | L |
| 9 | **Season pass track** polish | Whale + D30 | M |
| 10 | **Comeback chest** after 3 days AFK | D7/D14 reinstall | S |

---

## Feature backlog (product)

### Combat / feel
- Weapon mastery visible mid-run  
- Elite telegraph SFX pack  
- Boss phase callout subtitle  

### Meta / economy
- Gem sink: revive (done) + skin pity  
- Soft energy **never** before first boss (keep)  
- “Win more” after near-boss death  

### Liveops
- Weekend boss rush ranked (local PB → cloud later)  
- Event skin 7-day  

### Social / growth
- Share CONTINUE card “I left at stage 7”  
- Invite code for gem (anti-abuse later)  

### Platform
- Cloud save (Firebase Auth anonymous) for CONTINUE cross-device  
- iOS/Android push for calendar day  

---

## Metrics to watch after CONTINUE ships

| Metric | Target soft |
|--------|-------------|
| Runs with resume used | >15% of multi-session users |
| D1 | ≥35% |
| Session length | 4–8 min |
| Boss reach S1 | ≥35% |
| Rage quit at stage 1–2 | down after difficulty pass |

---

## Cloud CONTINUE (later)

```text
local checkpoint (now)
  → optional Firebase Auth anonymous
  → firestore users/{uid}/runCheckpoint
  → conflict: newer savedAt wins
```

---

*v3.10.0 — resume live in preview.*
