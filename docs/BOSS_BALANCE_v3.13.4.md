# Boss balance v3.13.4

## Targets
| Gate | Value |
|------|------:|
| Stage 5 pure TTK (70–90 eDPS) | ~40–55s |
| Hit cap | ≤28% maxHP (slam ≤32%) |
| Session-1 boss reach | ≥35% design |
| Analytics TTK window | 35–85s |

## Global (`BOSS_GLOBAL`)
| Knob | Value | Role |
|------|------:|------|
| incomingDmgMul | **0.68** | player→boss (was 0.62 sponge) |
| lowHpIncomingMul | 1.12 | finish fights <20% HP |
| firstBossHpMul | 0.9 | stage 5 soft |
| firstBossDmgMul | 0.92 | stage 5 soft |
| chapterHpMul | 1.04 | mild escalate |
| maxHitFracMaxHp | 0.28 | no one-shot |
| bulletFromBodyMul | 0.88 | bullets < contact |
| escortDmgMul | 0.85 | adds softer |
| escortCap | 4 | less clutter |

## Per-boss
Overlord lighter first climax; later bosses scale chapter×stage without pure sponge.

## Engine
- `clampBossHit` on contact / bullets / slam / shockwave
- Escort uses `BOSS_GLOBAL.escortDmgMul`
