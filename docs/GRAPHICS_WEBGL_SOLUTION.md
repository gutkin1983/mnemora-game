# Graphics solution — no Unity required for quality demo

## Problem
Waiting on Unity art pipeline blocked visual quality feedback.
2D canvas sprites looked hypercasual / primitive.

## Solution shipped
**Three.js WebGL runtime** in the web prototype (`src/game/view3d.ts`):
- Real 3D lit arena (metal floor, neon grid, shadows)
- Hero vs hostile materials (cyan ally / red-magenta enemies)
- City skyline props, bloom (UnrealBloomPass), ACES tone mapping
- Camera chase (Archero-like isometric)
- Automatic fallback to 2D canvas if WebGL fails

## For Unity team
Port 1:1 visual language:
- Ally = cyan emissive armor
- Hostile = magenta/red emissive
- Arena: north danger / south safe zones
- Boss: gold crown + ring pattern telegraphs
Use URP + bloom; replace procedural meshes with final FBX/characters.

## Run
npm install && npm run dev
