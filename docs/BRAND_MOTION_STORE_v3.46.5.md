# MNEMORA · Motion Logo / Splash + Store Frames · v3.46.5

## Delivered

### 1. Motion logo splash
- CSS: `.mnemora-splash`, mark pulse, word shine, dual memory trails
- Boot shell in `GameApp` (replaces plain loading)
- Auto-enter after ~1.8s + **TAP TO ENTER**
- Respects `prefers-reduced-motion`

### 2. Store screenshot frame
- `paintStoreFrame()` in `src/game/brandMotion.ts`
- Portrait 1242×2688 brand chrome (top bar MNEMORA + caption, glow device, tagline footer)
- Captions: home / combat / boss / shop / death / bp
- Exports: `public/brand/store-frames/*-framed.png`
- UA endcard: `public/brand/motion-endcard.png`

### 3. Dev hooks
```js
window.__MNEMORA_BRAND__.paintStoreFrame(img, "combat")
window.__MNEMORA_BRAND__.paintMotionEndcard()
```

## Files
| Path | Role |
|------|------|
| `src/styles.css` | motion keyframes |
| `src/game/brandMotion.ts` | splash timing + frame painter |
| `src/game/brand.ts` | asset paths |
| `public/brand/store-frames/` | framed store shots |
| `public/brand/motion-endcard.png` | UA end card |

## How to re-frame a new screenshot
1. Capture phone screenshot of a screen
2. In browser console (or Playwright): load image → `paintStoreFrame(img, "shop")`
3. Save data URL as PNG into store listing pack
