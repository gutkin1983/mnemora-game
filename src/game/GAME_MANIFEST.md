# REVOXEL NEON — Полный манифест кода игры

> Это **целостная игра** (playable prototype = design source of truth).  
> Не App Store `.ipa`, а **полный геймплейный код** со всеми продуктовыми решениями.

---

## 1. Продукт (итог всех анализов)

| Решение | Реализация в коде |
|---------|-------------------|
| One-thumb auto-shoot | `engine.ts` fire while moving |
| Ability draft 3 cards | `abilities.ts` + `GameApp` cards |
| Rooms not corridor | `engine.buildRoom` + cover |
| Boss /5, treasure /3 | `config.ts` STAGE_RULES |
| 1 free revive | `engine.canRevive` + MONETIZATION |
| No energy wall | `config.MONETIZATION.energyWall = false` |
| Hangar meta | `meta.ts` + hub UI |
| Cosmetics skins | `meta.SKINS` |
| Juice premium feel | `juice.ts` + render |
| ZH/EN | `GameApp` lang |
| Firebase events | `lib/analytics/*` |
| Soft ad +50% coins | `claimAdBonus` |

---

## 2. Карта исходников (читать по порядку)

| # | Файл | Строк ~ | Содержание |
|---|------|--------:|------------|
| 0 | `config.ts` | 200 | Все продуктовые числа и правила |
| 1 | `types.ts` | 277 | Контракт данных |
| 2 | `abilities.ts` | 508 | 26 abilities + XP + draft |
| 3 | `meta.ts` | 200 | Save, hangar, daily, skins |
| 4 | `juice.ts` | 136 | Shake, hitstop, FX state |
| 5 | `audio.ts` | 213 | WebAudio mixer |
| 6 | `sprites.ts` | 63 | PNG load/draw |
| 7 | `engine.ts` | 1560+ | **Сердце игры** — loop/combat/AI |
| 8 | `render.ts` | 701 | Canvas neon view |
| 9 | `GameApp.tsx` | 1010+ | UI hub + HUD + input |
| 10 | `lib/analytics/*` | 440 | Firebase + events |

**Вход:** `src/routes/index.tsx` → `<GameApp />`

---

## 3. FSM (конечный автомат рана)

```
title
  └─ startRun() → pick_start
        └─ selectAbility → beginStage(1) → playing
              ├─ levelup → selectAbility → playing
              ├─ clear → portal → beginStage(n+1)
              ├─ treasure (stage%3) → chest cards
              ├─ boss_intro (stage%5) → playing (boss)
              ├─ revive (1× free) → playing | gameOver
              └─ summary → bank → title/hub
```

---

## 4. Как открыть полный код

1. Архив `artifacts/REVOXEL-NEON-DETAILED-FULL-SOURCE.txt` — **каждый файл целиком**  
2. Или папка `src/game/*` в IDE  
3. Запуск: `npm install && npm run dev`

---

## 5. Что это даёт Unity / App Store

- Полные правила + баланс + UI flow + analytics  
- Unity Port Brief + Firebase C# handoff  
- **Не** заменяет iOS build / Apple Developer  

---

*Собрано как финальный код-эталон продукта REVOXEL NEON.*
