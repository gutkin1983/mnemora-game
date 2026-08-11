# REVOXEL NEON — идея = программный код

## Продукт (1 строка)
One-thumb auto-shoot roguelite: двигайся → авто-огонь → draft способностей → clear room → portal → meta hangar.

## Модули (каждый файл = кусок идеи)

| Идея | Файл | Что делает код |
|------|------|----------------|
| Типы мира, abilities, HUD | `types.ts` | Контракт данных всей игры |
| 26 способностей, главы, XP, статы | `abilities.ts` | Power fantasy / build craft |
| Постоянный прогресс (деньги, hangar, daily, skins, BP) | `meta.ts` | Retention между ранами |
| Сочность: shake, hitstop, slow-mo, afterimage, decals | `juice.ts` | «Премиум-ощущение» |
| Звук: mixer, SFX, ambient | `audio.ts` | Feedback на каждый action |
| Спрайты hero/enemies | `sprites.ts` + `/public/sprites/*` | Визуальная идентичность |
| Игровой мир: комнаты, AI, combat, portal, boss, treasure | `engine.ts` | Core loop |
| Отрисовка neon cyber | `render.ts` | Картинка на экране |
| UI: home, hangar, shop, cards, revive, summary | `GameApp.tsx` | Всё, что трогает палец |

## Core loop в коде (`engine.ts`)

```
startRun()
  → pick_start (3 ability cards)
  → beginStage(n)
      → buildRoom + spawnWave
      → playing: move + autoFire + abilities
      → all dead → clear → portal → beginStage(n+1)
      → every 3: treasure chest
      → every 5: boss
  → death → revive ×1 free → else summary → bank coins → hangar
```

## Запуск

```bash
npm install
npm run dev   # 0.0.0.0:8080
```

Архив: `artifacts/REVOXEL-NEON-final.zip`
