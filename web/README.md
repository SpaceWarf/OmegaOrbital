# Omega Orbital Web

Web port of **Oméga Orbital: Ingénieur Spatial**, built with Phaser 3 + TypeScript.

## Quick Start

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Build

```bash
npm run build    # production build → dist/
npm run preview  # preview production build
```

## Project Structure

```
web/
├── src/
│   ├── main.ts                  # Phaser game entry point
│   ├── data/                    # Game constants, config, leaderboard
│   ├── scenes/                  # All game screens (Phaser Scenes)
│   ├── entities/                # Game objects (ship, enemies, projectiles)
│   ├── ui/                      # UI components (HUD, buttons)
│   ├── levels/                  # Level scripts (Terre, Mars, Arcade)
│   ├── parts/                   # Rocket builder parts
│   └── utils/                   # Helpers (Vector2)
├── assets/  →  ../assets/       # Symlink to parent project's assets
└── index.html
```

## Controls

| Key | Action |
|---|---|
| W / ↑ | Thrust up |
| S / ↓ | Thrust down |
| A / ← | Move left |
| D / → | Move right |
| Space / Click | Fire lasers |
| Escape | Pause / Options |

## Current Status

| Scene | Status |
|---|---|
| Main Menu | ✅ Complete |
| Instructions | ✅ Complete |
| Main Gameplay | ✅ Complete (basic) |
| Game Over + Leaderboard | ✅ Complete |
| Options | ✅ Complete |
| Hangar (Rocket Builder) | 🚧 Stub — needs drag-and-drop |
| Launch Sequence | 🚧 Stub — needs physics ascent |
| Cutscenes | ✅ Complete |

## Tech Stack

- **TypeScript** — type-safe game logic
- **Phaser 3** — WebGL/Canvas 2D game engine
- **Vite** — fast bundler with HMR
- **localStorage** — leaderboard persistence

## Dev Notes

- Assets are symlinked from the parent project's `assets/` folder.
- The physics system mirrors the original Java code (manual Vector2 math).
- Phaser Arcade Physics is enabled but not yet used — custom physics are used to match the original behavior.
