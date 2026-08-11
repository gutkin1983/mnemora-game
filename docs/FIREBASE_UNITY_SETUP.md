# Firebase для Unity — REVOXEL NEON

Пошаговая настройка **Firebase Analytics** (+ Crashlytics опционально) для Unity-порта.  
Имена событий = веб-прототип: `src/lib/analytics/events.ts`.

Готовые C# скрипты: `unity-handoff/Firebase/`

---

## 0. Что получите

| Компонент | Зачем |
|-----------|--------|
| Firebase project + iOS/Android apps | Один backend аналитики |
| `google-services.json` / `GoogleService-Info.plist` | Конфиг в Unity |
| Firebase Unity SDK | Analytics (+ Crashlytics) |
| `FirebaseAnalyticsService` | Единый `IAnalytics.Track(...)` |
| DebugView | Проверка событий на device |

---

## 1. Firebase Console (один раз)

### 1.1 Проект
1. [console.firebase.google.com](https://console.firebase.google.com) → **Add project**
2. Имя: `revoxel-neon` (или ваше)
3. **Enable Google Analytics** → создать / выбрать GA4 property
4. Дождаться создания проекта

### 1.2 Android app
1. Project settings → **Add app** → Android  
2. **Android package name** = тот же, что в Unity  
   `Player Settings → Android → Package Name`  
   Пример: `com.yourstudio.revoxelneon`
3. App nickname: `REVOXEL NEON Android`
4. (Опционально) SHA-1 для Google Sign-In / Dynamic Links — для Analytics не обязателен
5. Скачать **`google-services.json`**

### 1.3 iOS app
1. **Add app** → iOS  
2. **Bundle ID** = Unity iOS Bundle Identifier  
   Пример: `com.yourstudio.revoxelneon`
3. Скачать **`GoogleService-Info.plist`**

### 1.4 Analytics
- Build → Analytics → **Dashboard** — должен быть enabled  
- Для debug: Analytics → **DebugView**

> Один Firebase project = и web (прототип), и Unity.  
> Web app можно добавить в тот же project (отдельный Measurement ID).

---

## 2. Unity Editor — установка SDK

### 2.1 Требования
- Unity **2022.3 LTS** или **Unity 6**
- iOS / Android build modules
- Internet (resolver качает pods/gradle)

### 2.2 Скачать Firebase Unity SDK
Официально: [Firebase Unity setup](https://firebase.google.com/docs/unity/setup)

Минимум для REVOXEL:
| Package (.unitypackage / UPM) | Нужен? |
|-------------------------------|--------|
| **FirebaseAnalytics** | ✅ обязательно |
| **FirebaseCrashlytics** | ✅ рекомендуется |
| FirebaseApp (core) | ✅ тянется зависимостью |
| Auth / Firestore / Remote Config | позже (liveops) |

**Вариант A — .unitypackage**  
Import:
1. `FirebaseAnalytics.unitypackage`
2. `FirebaseCrashlytics.unitypackage` (optional)
3. Дождаться **External Dependency Manager** (EDM4U) resolve

**Вариант B — UPM** (если studio использует scoped registry Firebase)  
Следовать актуальной doc Firebase «Add Firebase to your Unity project».

### 2.3 External Dependency Manager
После импорта:
- `Assets → External Dependency Manager → Android Resolver → Force Resolve`
- iOS: CocoaPods must be installed on Mac (`sudo gem install cocoapods`)

### 2.4 Положить конфиги

```
Assets/
  StreamingAssets/          ← optional alt
  google-services.json      ← Android (корень Assets/ или Plugins/Android/)
  GoogleService-Info.plist  ← iOS (корень Assets/)
  Plugins/
    Android/
    iOS/
  Scripts/
    Analytics/              ← скопировать из unity-handoff/Firebase/
```

Firebase docs:  
- Android: `Assets/google-services.json`  
- iOS: `Assets/GoogleService-Info.plist`  

**Package name / Bundle ID в Unity должны совпадать с Console 1:1.**

### 2.5 Player Settings

**Android**
- Scripting Backend: **IL2CPP**
- Target Architectures: ARM64
- Min API: 23+ (проверьте актуальный min Firebase)
- Custom Main Gradle / template — EDM4U обычно настраивает сам

**iOS**
- Target minimum: iOS 13+ (сверяйте с Firebase release notes)
- Automatic Signing в Xcode после export

---

## 3. Код (drop-in)

Скопируйте папку:

```
unity-handoff/Firebase/   →   Assets/Scripts/Analytics/
```

| Файл | Роль |
|------|------|
| `AnalyticsEvents.cs` | Константы = web `events.ts` |
| `IAnalytics.cs` | Интерфейс |
| `FirebaseAnalyticsService.cs` | Firebase LogEvent |
| `DebugAnalyticsService.cs` | Editor / fallback log |
| `AnalyticsBootstrap.cs` | Init на Boot, DontDestroyOnLoad |
| `GameAnalytics.cs` | Typed helpers (`RunStart`, `AbilityPick`…) |

### Boot flow

```
Boot scene
  └── AnalyticsBootstrap (Awake)
        → CheckAndFixDependenciesAsync
        → FirebaseAnalytics.SetAnalyticsCollectionEnabled(true)
        → optional Crashlytics
        → Track(app_open)
        → Load Hub
```

### Пример из геймплея

```csharp
GameAnalytics.RunStart(metaPower: 12, skin: "default", totalRuns: 5, bestStage: 8);
GameAnalytics.AbilityPick("multishot", "rare", stage: 1, level: 1, phase: "pick_start", stacks: 1);
GameAnalytics.StageClear(stage: 3, hpPct: 0.7f, kills: 40, coins: 120, bossStage: false);
GameAnalytics.PlayerDeath(stage: 4, level: 6, kills: 55, buildHash: "multishot:2,orbit:1", canRevive: true);
GameAnalytics.Revive(free: true, stage: 4, source: "free");
GameAnalytics.RunEnd(stage: 4, coins: 200, grade: "A", kills: 55, maxCombo: 12, level: 6, banked: 200);
```

---

## 4. DebugView (обязательно на first device build)

### Android
```bash
adb shell setprop debug.firebase.analytics.app com.yourstudio.revoxelneon
```
Снять:
```bash
adb shell setprop debug.firebase.analytics.app .none.
```

### iOS
Xcode → Product → Scheme → Edit Scheme → Run → Arguments  
Add: `-FIRAnalyticsDebugEnabled`

### Проверка
Firebase Console → Analytics → **DebugView**  
Должны появиться `app_open`, затем `run_start` после Play.

В Editor без device: работает `DebugAnalyticsService` (Console log), Firebase device-only.

---

## 5. Privacy / Store (не забыть)

| Платформа | Что указать |
|-----------|-------------|
| **App Store** | Privacy Nutrition Labels: Analytics data collected |
| **Google Play** | Data safety: App activity / Analytics |
| **GDPR / EEА** | UMP consent before collection if required; gate `SetAnalyticsCollectionEnabled` |
| **ATT (iOS)** | Analytics обычно без IDFA; если ads + attribution — ATT flow отдельно |

Не логировать PII: email, phone, raw IDFA, имена игроков.

---

## 6. Связка с web-прототипом

| Web | Unity |
|-----|--------|
| `src/lib/analytics/events.ts` | `AnalyticsEvents.cs` |
| `trackRunStart(...)` | `GameAnalytics.RunStart(...)` |
| `VITE_FIREBASE_*` | `google-services.json` / plist |
| Debug console | DebugView / `DebugAnalyticsService` |

**Правило:** новые события сначала добавлять в **оба** файла (web + `AnalyticsEvents.cs`), потом в GA4 custom definitions при необходимости.

---

## 7. Чеклист приёмки (QA)

- [ ] Package name / Bundle ID = Firebase apps  
- [ ] `google-services.json` + `GoogleService-Info.plist` в проекте  
- [ ] EDM4U Android resolve OK, iOS pod install OK  
- [ ] Boot: no exception on `CheckAndFixDependenciesAsync`  
- [ ] DebugView: `app_open`  
- [ ] Play → `run_start`  
- [ ] Pick card → `ability_pick`  
- [ ] Clear room → `stage_clear`  
- [ ] Death → `player_death`  
- [ ] Revive → `revive`  
- [ ] Summary → `run_end`  
- [ ] Hangar buy → `hangar_upgrade`  
- [ ] Crashlytics test crash (optional) в non-prod build  

---

## 8. Частые ошибки

| Симптом | Фикс |
|---------|------|
| `Missing google-services.json` | Файл в `Assets/`, package name match |
| iOS build fail pods | CocoaPods install, open `.xcworkspace` |
| Events not in DebugView | Debug flag / wrong package / collection disabled |
| Duplicate FirebaseApp | Only one bootstrap, DontDestroyOnLoad |
| IL2CPP strip | Link.xml for Firebase if needed (SDK usually ships) |
| Editor NRE | Use `DebugAnalyticsService` when `!Application.isEditor` check fails — bootstrap already switches |

---

## 9. Опционально дальше

1. **Crashlytics** — force non-fatal on soft locks  
2. **Remote Config** — economy multipliers without rebuild  
3. **A/B Testing** — FTUE card count, revive pricing  
4. **BigQuery export** — GA4 → BQ for funnel SQL  

---

## 10. Kickoff для Unity-дева (copy-paste)

> Setup Firebase Analytics for REVOXEL NEON per `docs/FIREBASE_UNITY_SETUP.md`.  
> Drop in `unity-handoff/Firebase/*` → `Assets/Scripts/Analytics/`.  
> Same event names as web `events.ts`.  
> Acceptance: DebugView shows app_open → run_start → ability_pick → stage_clear → run_end on a device build.

---

*v1.0 — aligned with web AnalyticsEvents + UNITY_PORT_BRIEF.*
