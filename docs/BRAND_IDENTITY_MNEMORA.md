# MNEMORA — Brand Identity System

**Version:** 3.46.5 · **Owner:** product  
**Assets:** `/public/brand/` · **Code:** `src/game/brand.ts` · **Tokens:** `src/styles.css`

---

## 1. Суть бренда (1 страница)

| | |
|--|--|
| **Имя** | **MNEMORA** |
| **Произношение** | *neh-MOH-rah* |
| **Категория** | One-thumb room shooter · roguelite |
| **Фантазия** | *The Run Remembers You* |
| **Tagline** | *The run remembers you.* |
| **Обещание** | Каждый забег оставляет след: Echo, scars, death card — честно, без P2W |
| **Не мы** | Не Archero-клон по названию, не energy wall, не gacha-gear |

**Позиционирование одной строкой**  
> Fair kinetic memory-shooter: dash leaves a ghost, death becomes a card, power stays earned.

---

## 2. Как собрать айдентику (практический pipeline)

```text
1. Strategy   → name, promise, audience, “not this”
2. Verbal     → tagline, voice, UI microcopy rules
3. Visual     → mark + wordmark + color + type
4. System     → tokens in CSS / brand.ts
5. Touchpoints→ app icon, home, store, death card, UA
6. Guardrails → clear space, don’ts, IP
7. Ship       → export 1024 icon, feature graphic, SVG lockup
```

Вы уже на шагах **1–6** в репо. Ниже — канон.

---

## 3. Логотип (Logo system)

### 3.1 Элементы

| Asset | Файл | Когда |
|-------|------|--------|
| **Mark (M-trail)** | `public/brand/mark.svg` | Иконка, splash, favicon, watermark |
| **Wordmark** | `public/brand/wordmark.svg` | Store, headers, horizontal space |
| **Lockup** | `public/brand/lockup-horizontal.svg` | Press kit, deck, website |
| **App icon** | `public/icons/app-icon-1024.png` | iOS/Android |
| **Feature** | `public/ui/feature-graphic.png` | Google Play banner |

### 3.2 Смысл mark

- **M** = MNEMORA  
- **Двойной след** (cyan + magenta) = Echo / afterimage  
- **Gold spark** = reward / memory flash  
- **Тёмный ground** = combat room night  

### 3.3 Clear space & min size

- Clear space = **½ высоты mark** со всех сторон  
- Mark min **32 px** digital  
- Wordmark min **120 px** wide  
- Не искажать пропорции, не обводить чужими градиентами, не сажать на busy photo без подложки  

### 3.4 Нельзя

- Перекрашивать M в «случайный радужный AI-gradient»  
- Добавлять слово Archero / Voxel / чужие лого  
- Делать 3D chrome без бренд-палитры  
- Писать **MnEmOrA** mixed case  

---

## 4. Цвет (Color)

| Token | Hex | Роль |
|-------|-----|------|
| **bg** | `#0c1210` | Фон приложения |
| **surface** | `#161f1c` | Карточки |
| **fg** | `#f2f5f0` | Основной текст |
| **muted** | `#8fa096` | Вторичный |
| **accent (memory cyan)** | `#3dd9d4` | Echo, CTA secondary, trails |
| **primary (desire magenta)** | `#e85d8c` | Fashion, premium, accent CTA |
| **gold** | `#ffd166` | Coins, claim, BP |
| **success** | `#3dff9a` | Clear / ready |
| **danger** | `#ff4d6d` | Damage / boss |

**Правило 60/30/10**  
60% dark surfaces · 30% text/muted · 10% cyan+magenta+gold accents.

---

## 5. Типографика

| Роль | Шрифт | Use |
|------|--------|-----|
| **Display** | Orbitron 700–800 | Titles, MNEMORA, section labels |
| **Body** | System / Noto Sans | UI body, legal |
| Tracking | 0.08–0.14em | Display ALL CAPS labels |

Иерархия home: **Wordmark** → fantasy line → tagline → CTA PLAY.

---

## 6. Голос (Verbal identity)

| Do | Don’t |
|----|--------|
| DASH · DRAFT · CLEAR | «Ultimate legendary grind» |
| Your scar remembers | «Pay to unlock damage» |
| Fair cosmetics | Competitor name-drop |
| Short EN first | Стены лора на home |

**Примеры UI**

- Play: `PLAY FREE`  
- Echo: `ECHO LIVE`  
- Death: `WAR CARD · SHARE`  
- Shop: `LOOKS ONLY · NO P2W`  

---

## 7. Touchpoints (куда катится айдентика)

| Touchpoint | Что ставить |
|------------|-------------|
| **Home hero** | Mark 48–64px + wordmark / title Orbitron |
| **App icon** | Mark only, no word |
| **Loading** | Mark + tagline |
| **Death share card** | Wordmark small top |
| **Battle Pass** | Gold + cyan rails |
| **Shop fashion** | Magenta lane |
| **UA video endcard** | Lockup + `PLAY FREE` |
| **Store screenshots** | Frame color border `#0c1210` + cyan accent bar |

---

## 8. Шаги «с нуля» для дизайнера / AI art

1. **Moodboard** (8–12 refs): neon night, memory glitch, fair mobile UI — **не** скрины конкурентов как «срисовать».  
2. **Mark exploration** — 5 вариантов буквы M + trail; выбрать 1.  
3. **Wordmark** — Orbitron / custom geometric.  
4. **Icon test** — 1024, 180, 48 px readability.  
5. **In-game apply** — home, shop header, death card.  
6. **Store set** — icon + 6 screenshots + feature graphic.  
7. **Brand PDF** (1–2 стр) из этого файла + exports.  

### Промпт для иконки (канон)

```text
App icon only, no text. Geometric letter M formed by cyan afterimage
trails and magenta echo streak on deep charcoal #0c1210. Accent gold spark.
Premium hybridcasual mobile game icon, original, high contrast, centered.
```

---

## 9. Чеклист готовности айдентики

- [x] Name + tagline locked  
- [x] Color tokens in CSS + `brand.ts`  
- [x] SVG mark / wordmark / lockup  
- [x] App icon 1024  
- [ ] Custom lettering (optional paid type designer)  
- [x] Motion logo / splash
- [x] Store screenshot frames
- [x] Motion endcard  
- [ ] Full brand PDF for publishers  

---

## 10. Код — как использовать

```ts
import { BRAND } from "./game/brand";

// paths
<img src={BRAND.assets.markSvg} alt={BRAND.name} />
<img src={BRAND.assets.lockupSvg} alt={BRAND.name} />

// colors already in Tailwind: bg-bg, text-accent, text-primary, text-gold
```

Home title already reads `GAME_IDENTITY.title` → **MNEMORA**.

---

## 11. IP / legal (коротко)

- Не использовать чужие логотипы и «похожие на…» title cards  
- Disclaimer: original game, no affiliation  
- Bundle: `com.mnemora.game` — зарегистрировать на вашу org  

---

## One-slide for the team

```text
MNEMORA = memory of the run
CYAN = echo trail · MAGENTA = desire · GOLD = reward
Mark M with double afterimage · Orbitron wordmark
Fair · Kinetic · Memorable
```


See also: [BRAND_MOTION_STORE_v3.46.5.md](./BRAND_MOTION_STORE_v3.46.5.md)
