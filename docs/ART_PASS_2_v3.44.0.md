# ART-2 · Enemies & Animations · v3.44.0

## Cast (unique idle + walk0/1 + shoot)

| Role | Source fantasy |
|------|----------------|
| runner | Orange claw beast |
| shooter | Green archer |
| sniper | Yellow rail trooper |
| turret / drone | Grey cannon |
| tank / elite | Shield knight (+ chrome) |
| grenadier / pyro | Mortar heavy |
| assassin / shaman / frost | Shadow mage |
| swarmling | Lime splitter |
| boss phases 0–3 | Overlord → enrage |

## Hero anim
- M/F: idle (ART-1), walk0–3 (ART-2 stride), shoot (aim pose)

## Projectiles
`public/sprites/projectiles-v343/` → beam/stream/spray/lock/blast/pierce + enemy_arrow/bolt  
Wired in `drawBullets` via `art2Projectiles.ts`

## Option A
version `a6-art2` cache bust
