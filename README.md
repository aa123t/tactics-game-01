![Bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600.svg)
![Rank](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/rank.svg)
![Reward](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/reward.svg)

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Repository rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/aa123t/tactics-game-01/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard)
[![Repository reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/aa123t/tactics-game-01/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

# BRASSWAKE — The Drowned Engine

A complete, original, four-chapter turn-based tactics game. Lead four brass-clad salvage operators through a flooded industrial archipelago. Mark a lockwarden, knock it into caustic brine, and cover your crossing with reaction fire. Original Canvas silhouettes, procedural terrain details and locally synthesized Web Audio; no external game assets, dependencies, build step or network services.

Built for [make.fun: Make the best turn-based tactics game](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

## Play

Serve `game/` with any static server, then open its index page in desktop Chrome. For example, with Node installed: `npx --yes http-server game -p 8080`. The server utility is optional tooling; the game itself uses only its own relative ES modules. At 1280 × 720 the entire interface fits without scrolling; smaller viewports scale the same tactical surface.

- Click an operator or press 1–4. Every operator has 2 AP per round.
- M: reposition (1 AP). F: fire (1 AP). Hover or click a hostile to inspect damage, accuracy and terrain modifiers; click again to execute. The target health bar previews damage.
- Q: signature (1 AP, two-round cooldown). W: overwatch (spends remaining AP, one reaction shot).
- E: enemy phase. All enemies preview their intended attacks or destinations before the round ends.
- Arrows move the board cursor; Enter acts. Escape cancels. R restarts the sector. Tab accesses buttons. The field manual explains all mechanics; the sound toggle enables synthesized audio.

## Squad and combinations

| Operator | Silhouette | Signature |
| --- | --- | --- |
| Keel | Broad anchor harness | Riptide Ram pushes one tile; a hazard impact adds 7 damage including entry damage. |
| Lantern | Tall prism and survey staff | Beacon Mark grants squad hits +3 damage and +10% accuracy for two rounds. |
| Cinder | Twin horizontal coil barrels | Coil Cascade blasts a cross, gains beacon damage and destroys adjacent cover. |
| Mender | Shield and repair cross | Tide Shelter repairs allies and grants shields around a chosen allied tile, plus defensive smoke. |

The first sector deliberately offers a mark → ram → brine combination. Friendly fire is disabled. Shields absorb damage before health. Flanking bypasses cover and increases base damage by 30%. Shooting twice into occupied cover shatters it; Cascade breaks it immediately.

## Campaign

1. **The Saltworks** — caustic pools, half-cover crates and an introductory push combination.
2. **Crown Causeway** — a hazardous dividing channel, two safe bridges, elevated firing platforms and chokepoints.
3. **Oil Cathedral** — volatile oil lanes, destructible full barricades and cross-shaped blast opportunities.
4. **The Last Lock** — a fortified central gate with narrow bridges and elevated flank routes.

Defeat every hostile to receive a real sector result: rounds, survivors and total damage. Next Sector advances with a restored crew. The fourth result completes the campaign and offers replay. Defeat offers a sector retry. Accuracy uses a seeded, reproducible random generator; no result is scripted.

## Source map

Every module has one job under `game/js/`: `maps.js` defines the campaign and terrain; `grid.js` handles paths, distance and sight; `units.js` defines the four classes; `combat.js` resolves accuracy, damage, hazards and reactions; `abilities.js` implements combinations; `ai.js` scores positions and previews enemy intentions; `audio.js` synthesizes sound; `renderer.js` draws the board and vector silhouettes; `ui.js` renders HUD, previews and results; `main.js` coordinates keyboard, mouse and turns.

The only vendored file is `vendor/makefun-game.ts`, copied unchanged from the current official kit. All other source and documentation were authored in this build session. Screenshots are unedited renders captured from desktop Google Chrome. Screenshot automation and development tooling live outside this repository.

## Deterministic export

With Node.js 22.18 or newer, in PowerShell:

```powershell
$env:MAKEFUN_OUTPUT_DIR = Join-Path $env:TEMP 'brasswake-output'
node main.ts
```

`main.ts` exports the static game, the four screenshots and the official `buildDossier` result. Independent output directories produce identical file bytes. No environment time, generated identifiers or random values enter the export.

Optional playtest URLs: `?map=2` selects a sector (1–4); `seed=42` sets the combat seed; `fast=1` shortens action delays; `capture=1` holds genuine combat feedback on screen for photography. These flags never grant health, damage, AP or victory. Screenshots 01 and 04 were obtained through legal gameplay; no screenshot-only victory state exists.

## License

MIT. Copyright 2026 aa123t. Theme, unit names, vector art, maps, sounds and game design are original to BRASSWAKE.
