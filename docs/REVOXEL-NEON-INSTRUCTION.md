# REVOXEL NEON — Единая инструкция

**Один документ:** что скачать → как собрать и запустить web-игру → production → Firebase → путь в App Store / Unity → чеклисты.

Версия продукта: playable prototype (design source of truth)  
Стек web: React 19 · TypeScript · Vite · TanStack Start · Canvas 2D · Tailwind

---

# Часть A. Что у вас в руках

## A1. Главный пакет

Используйте **`REVOXEL-NEON-DETAILED-FULL-GAME.zip`**.

Внутри:
- `src/game/*` — вся игра (engine, UI, abilities, meta, juice, audio…)
- `public/sprites/*` — арт
- `package.json`, `vite.config.ts`, `tsconfig.json`
- `docs/` — доп. материалы
- `unity-handoff/Firebase/` — C# для Unity Firebase
- `REVOXEL-NEON-DETAILED-FULL-SOURCE.txt` — весь код одним текстом

Другие файлы (если есть):
| Файл | Зачем |
|------|--------|
| `REVOXEL-NEON-DETAILED-FULL-SOURCE.txt` | Читать/копировать код offline |
| `engine.ts` | Только движок (~1590 строк) |
| `FIREBASE-UNITY-HANDOFF.zip` | Firebase C# отдельно |
| Старые `final.zip` / `FULL-CODE.zip` | То же по сути; берите DETAILED-FULL-GAME |

## A2. Что это за продукт

**REVOXEL NEON** — one-thumb auto-shoot roguelite (Archero DNA):
- двигаешься → игра сама стреляет  
- 3 карты abilities → clear room → portal  
- treasure каждые 3 стейджа, boss каждые 5  
- 1 free revive, hangar meta, скины, daily  
- **без energy wall**  
- ZH / EN  

Это **полный игровой код-эталон**, не подписанный `.ipa` для App Store.

---

# Часть B. Сборка и запуск (WEB)

## B1. Требования

| ПО | Версия |
|----|--------|
| Node.js | **20+** или **22 LTS** |
| npm | вместе с Node |
| ОС | Windows / macOS / Linux |
| Браузер | Chrome / Edge / Safari |

```bash
node -v
npm -v
```

Node: https://nodejs.org

## B2. Распаковка

**macOS / Linux:**
```bash
cd ~/games   # или любая папка
unzip REVOXEL-NEON-DETAILED-FULL-GAME.zip -d revoxel-neon
cd revoxel-neon
ls          # package.json, src/, public/ ...
```

**Windows (PowerShell):**
```powershell
Expand-Archive -Path .\REVOXEL-NEON-DETAILED-FULL-GAME.zip -DestinationPath .\revoxel-neon
cd .\revoxel-neon
```

Если файлы высыпались в текущую папку без подпапки — работайте из неё (должен быть `package.json`).

## B3. Установка зависимостей

```bash
npm install
```

Появится `node_modules/`. При сбое сети:
```bash
npm install --registry=https://registry.npmjs.org/
```

## B4. Запуск разработки

```bash
npm run dev
```

Открыть: **http://127.0.0.1:8080/**

Ожидается:
1. Neon hub «REVOXEL NEON»
2. 中文 / EN, Hangar, Shop, Play
3. Play → 3 ability-карты → комната, auto-shoot

**Управление**

| Ввод | Действие |
|------|----------|
| Стик (палец/мышь внизу) | Движение |
| Двойной тап / Space | Dash |
| Геймпад: стик + A/RB | Движение / dash |
| Клик по карте | Выбор ability |

Стоп сервера: `Ctrl+C`.

## B5. Проверки перед «готово»

```bash
npm run typecheck   # TypeScript без ошибок
npm run build       # production-сборка
```

Опционально превью production:
```bash
npm run preview
# http://127.0.0.1:8080/
```

## B6. Скрипты npm

| Команда | Назначение |
|---------|------------|
| `npm install` | Зависимости |
| `npm run dev` | Dev, порт **8080**, host 0.0.0.0 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Production (Vercel/nitro) |
| `npm run preview` | Смотреть production |
| `npm run lint` | ESLint |

## B7. 30 секунд (шпаргалка)

```bash
unzip REVOXEL-NEON-DETAILED-FULL-GAME.zip -d revoxel-neon
cd revoxel-neon
npm install
npm run dev
# → http://127.0.0.1:8080/
```

---

# Часть C. Структура кода (карта)

```
revoxel-neon/
├── package.json
├── vite.config.ts          # 0.0.0.0:8080, nitro vercel on build
├── tsconfig.json
├── startup.sh
├── .env.example
├── public/sprites/         # hero, runner, turret, drone, elite
├── src/
│   ├── game/               # ★ ВСЯ ИГРА
│   │   ├── config.ts       # баланс, mon, stage rules
│   │   ├── types.ts
│   │   ├── abilities.ts    # 26 abilities, draft, XP
│   │   ├── meta.ts         # hangar, daily, skins, save
│   │   ├── juice.ts        # shake, hitstop
│   │   ├── audio.ts
│   │   ├── sprites.ts
│   │   ├── engine.ts       # core loop (~1590 строк)
│   │   ├── render.ts
│   │   ├── GameApp.tsx     # UI + input
│   │   └── GAME_MANIFEST.md
│   ├── lib/analytics/      # Firebase web
│   ├── routes/             # index → <GameApp />
│   └── styles.css
├── docs/
└── unity-handoff/Firebase/ # C# Analytics
```

**Порядок чтения кода:**  
`config.ts` → `types.ts` → `abilities.ts` → `meta.ts` → **`engine.ts`** → `render.ts` → `GameApp.tsx` → `lib/analytics/*`

**FSM рана:**
```
title → pick_start → playing ⇄ levelup
                   → clear → portal → stage+1
                   → treasure (×3) / boss (×5)
                   → revive ×1 free | summary → hub
```

---

# Часть D. Firebase (web, опционально)

Без ключей игра **работает**: в console пишется `[analytics]`.

### D1. Включить GA4

1. Firebase Console → проект → **Web app** + Google Analytics  
2. Скопировать `.env.example` → `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=....firebaseapp.com
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=1:...:web:...
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXX
```

3. `npm run dev` заново  
4. Debug: `http://127.0.0.1:8080/?analytics_debug=1`

### D2. События (web = Unity, одни имена)

| Событие | Когда |
|---------|--------|
| `app_open` | Старт |
| `screen_view` | home / hangar / shop / play |
| `run_start` | Новый забег |
| `ability_pick` | Выбор карты |
| `stage_enter` / `stage_clear` | Комната |
| `boss_intro` / `boss_kill` | Босс |
| `level_up` | Level up |
| `player_death` / `revive` | Смерть / revive |
| `run_end` | Summary |
| `hangar_upgrade` / `skin_unlock` / `daily_claim` | Мета |
| `ad_impression` / `ad_reward` | Soft mon |

Код: `src/lib/analytics/`

---

# Часть E. Production web / деплой

```bash
npm run build
```

Стек заточен под **Vercel** (`nitro` preset в `vite.config.ts` на `command === "build"`).

1. Проверить build локально  
2. Залить проект в Vercel (или свой CI)  
3. Build command: `npm run build`  
4. Env: `VITE_FIREBASE_*` при необходимости  

Web = эталон / лендинг-демо. **Целевой стор-продукт = Unity mobile.**

---

# Часть F. App Store / Google Play (Unity)

## F1. Важно

| Можно | Нельзя |
|-------|--------|
| Собрать и играть web-эталон | Залить zip JS прямо в App Store |
| Отдать код Unity-деву | Получить `.ipa` без Xcode + Apple Developer |

## F2. Рекомендуемый путь

1. Web эталон (`npm run dev`) — утвердить feel  
2. Unity 2022.3 LTS / Unity 6 · URP 2D · portrait  
3. Порт loop 1:1 (auto-shoot, draft, rooms, hangar, revive)  
4. Firebase Analytics (те же event names)  
5. Soft launch → TestFlight / Internal testing → Review  

## F3. Vertical slice Unity (1–2 недели) — DoD

- [ ] Joystick + auto-fire while moving  
- [ ] 3-card ability draft  
- [ ] Room clear → portal → next stage  
- [ ] Boss stage 5, treasure stage 3  
- [ ] 1 free revive  
- [ ] Hangar 3+ upgrades + save  
- [ ] Juice: shake / hit numbers / hitstop  
- [ ] `app_open` → `run_start` → `stage_clear` → `run_end` в DebugView  

## F4. Firebase в Unity (кратко)

1. Firebase Console → Android app + iOS app  
   Package name / Bundle ID = как в Unity Player Settings  
2. Файлы в `Assets/`:  
   - `google-services.json`  
   - `GoogleService-Info.plist`  
3. Import **Firebase Analytics** Unity SDK (+ Crashlytics)  
4. External Dependency Manager → Force Resolve  
5. Scripting Define: **`FIREBASE_ANALYTICS`**  
6. Скопировать `unity-handoff/Firebase/*` → `Assets/Scripts/Analytics/`  
7. Boot scene → компонент `AnalyticsBootstrap`  
8. В геймплее: `GameAnalytics.RunStart(...)`, `AbilityPick(...)`, …  

**DebugView**  
- Android: `adb shell setprop debug.firebase.analytics.app <package>`  
- iOS: scheme arg `-FIRAnalyticsDebugEnabled`  

## F5. Пакет для Unity-дева (одним письмом)

1. `REVOXEL-NEON-DETAILED-FULL-GAME.zip`  
2. Этот документ (`REVOXEL-NEON-INSTRUCTION.md`)  
3. Скрин/видео 60–90 с с `npm run dev`  
4. Текст:

> Port REVOXEL NEON to Unity URP 2D mobile.  
> Source of truth = web prototype in the zip.  
> Core: auto-shoot on move, 3-card draft, room→portal, hangar, 1 free revive, soft mon, ZH/EN.  
> No energy wall. No stop-to-shoot.  
> Events = AnalyticsEvents (same as web).  
> Week 1 = vertical slice DoD from instruction Part F3.

## F6. Soft mon (не ломать)

- 1 free revive / run  
- Rewarded ad: +50% coins на summary  
- Skins = cosmetics only  
- **Нет** energy / ticket wall  
- **Нет** forced IAP до первого boss (stage 5)

---

# Часть G. Проблемы и решения

| Симптом | Решение |
|---------|---------|
| `npm: not found` | Установить Node 20+ |
| Нет `package.json` | Нужен FULL-GAME.zip, не один engine.ts |
| Порт 8080 занят | Закрыть другой процесс / сменить port в vite.config |
| Белый экран | DevTools Console + `npm run typecheck` |
| Module not found | Удалить `node_modules`, снова `npm install` |
| Нет спрайтов | Проверить `public/sprites/*.png` |
| Firebase ругается | Убрать `.env` или заполнить все ключи |
| Unity events пустые | Debug flag + package name match + define symbol |

---

# Часть H. Чеклисты

## H1. Web собран правильно

- [ ] Распакован DETAILED-FULL-GAME.zip  
- [ ] `node -v` ≥ 20  
- [ ] `npm install` OK  
- [ ] `npm run dev` → hub виден  
- [ ] Play → карты → бой, auto-shoot  
- [ ] `npm run typecheck` OK  
- [ ] `npm run build` OK  

## H2. Готово к передаче в Unity

- [ ] Геймплей утверждён на web  
- [ ] Zip + эта инструкция у дева  
- [ ] Firebase project создан (iOS+Android apps)  
- [ ] DoD F3 согласован по сроку  
- [ ] Apple Developer / Google Play аккаунты (у издателя)  

## H3. KPI (продукт, не «магия кода»)

Ориентиры soft-launch: D1 ≥ 40%, D7 ≥ 15%, сессия 3–8 мин, reach boss session-1 ≥ 35%.  
Выручка $1M/мес = retention × ARPDAU × UA, не одна кнопка в коде.

---

# Часть I. Продуктовые решения (зачем так)

| Решение | Где в коде |
|---------|------------|
| Auto-shoot on move | `engine.ts` → `firePlayer` |
| Draft 3 cards | `abilities.ts` + `GameApp` |
| Treasure /3, boss /5 | `config.ts` STAGE_RULES |
| Free revive ×1 | `MONETIZATION` + `engine.revive` |
| No energy | `config.MONETIZATION.energyWall = false` |
| Hangar / skins / daily | `meta.ts` + hub UI |
| Juice | `juice.ts` |
| Analytics contract | `lib/analytics/events.ts` + Unity C# |

---

# Конец документа

**Собрать и поиграть:** Часть B  
**В стор:** Часть F (Unity)  
**Один zip:** `REVOXEL-NEON-DETAILED-FULL-GAME.zip`

```bash
unzip REVOXEL-NEON-DETAILED-FULL-GAME.zip -d revoxel-neon
cd revoxel-neon
npm install && npm run dev
```

*REVOXEL NEON · единая инструкция · web + Unity handoff · всё в одном файле*

---

# Часть J. Обновление v1.1 (после анализа Archero 2)

Добавлено в код (research-driven):

| Фича | Зачем (исследование) | Где |
|------|----------------------|-----|
| **FTUE** 45с (move → fight → portal) | D1 retention | `engine` + coach UI |
| **Ability EVO** (5 эволюций) | Survivor/VS replaying | `progress.ts` |
| **Archetype** ORBIT/BARRAGE/ELEMENT | shareable build identity | summary + hud |
| **Clear offer** ×2 coins | Archero 2 contextual mon | `clear_offer` phase |
| **Reroll** 1 free / run | reduce tilt on bad cards | ability UI |
| **Boss patterns** ring/approach/enrage | session climax | `updateEnemies` |
| **Skin tint + boss telegraph** | mobile readability | `sprites`/`render` |

Сборка та же: `npm install && npm run dev`

QA (2026-08-05): typecheck ✅ build ✅ FTUE visible ✅ clear offer ✅ 0 console errors ✅

