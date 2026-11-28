# TURKEY RUN: THANKSGIVING BREAKOUT

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ardroplolod/turkey-run-thanksgiving-breakout/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ardroplolod/turkey-run-thanksgiving-breakout/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A dense, arcade-HUD turkey escape game built for the [Make.fun Turkey Escape Game](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) bounty.

## Features
- **Full-Screen Arcade Telemetry HUD**: Inspired by flight-simulator instrumentation re-themed in warm Thanksgiving harvest colors (espresso brown, burnt orange, burnished gold, cream, crimson).
  - **Top Command Header**: Logo, World/Stage, Active Objective, Timer, Total Score, Best Score, Escape Progress bar, Threat Status lamp, and Combo Multiplier.
  - **Left Mission & Route Panel**: Live mission checklist (6 trackable objectives with real completion states), collected items ledger, and real-time tactical Route Mini-Map showing the turkey, pursuing farmer, upcoming hazards, collectibles, and the Final Escape Gate.
  - **Center Gameplay Viewport**: High-contrast 60fps HTML5 Canvas side-scrolling action featuring animated turkey, pursuing farmer with pitchfork/cleaver, moving roast ovens, swinging & flying carving knives, bear traps, farm tractors, hay bales, boiling gravy puddles, corn/berry/pumpkin supplies, golden feathers, power-ups, floating score popups, directional indicators, and contextual danger callouts.
  - **Right Telemetry & Threat Panel**: Turkey Condition, Farmer Distance gauge, Danger Level meter, Distance to Escape, Feathers Collected, Food Inventory, Active Power-Up timer, Next Obstacle radar card, and Current Combo gauge.
  - **Bottom Control Dashboard**: Health bar, Stamina bar, Speedometer, Jump / Slide / Dash live readiness indicators, Power-Up Slots, Inventory bar, interactive Controls Guide, and Active Score Multiplier.
- **100% Offline & Zero External Requests**: Pure HTML5, CSS3, ES Modules, Canvas 2D, and Web Audio API procedural sound effects.

## Controls
- `W` / `Up` / `Space`: Jump (double-jump capable!)
- `S` / `Down`: Slide / Duck under flying & swinging knives
- `Shift` / `D` / `Right`: Feather Dash (invulnerable burst + speed boost, uses stamina)
- `A` / `Left`: Brake / Tactical Dodge
- `E` / `1` / `2` / `3`: Activate stored Power-Up (Gravy Shield, Turbo Gobble, Feather Magnet)
- `P` / `Esc`: Pause
- `M`: Mute/Unmute procedural arcade audio

## Running Locally
Requires Node.js 22.18+:

```bash
node serve.ts
# Open http://127.0.0.1:4173/ in a desktop browser
```

Or open `game/index.html` directly in a desktop browser (offline).

## Building the Make.fun Dossier
```bash
MAKEFUN_OUTPUT_DIR=./out node main.ts
```
