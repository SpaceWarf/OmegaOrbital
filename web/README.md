# Oméga Orbital Port — Web Port

A browser-based remake of the classic Omega Orbital Port game, built with **Phaser 3**, **TypeScript**, and **Vite**.

## Requirements

- [Node.js](https://nodejs.org/) 18+ (with npm)
- A modern web browser (Chrome, Firefox, Edge, Safari)

## Setup

```bash
cd web/
npm install
```

## Development

```bash
npm run dev
```

This starts a Vite dev server with hot-reload. Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
```

Outputs a production build to `dist/`.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
web/
├── index.html              # Entry point
├── package.json
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
├── .gitignore
├── public/
│   └── assets/             # Symlink to ../../assets/ (or manual copy)
├── src/
│   ├── main.ts             # Phaser game bootstrap
│   ├── data/
│   │   └── Config.ts       # Game constants and settings
│   ├── utils/
│   │   └── Vector2.ts      # 2D vector helper class
│   └── scenes/
│       ├── BootScene.ts    # Asset loading & initial transition
│       ├── MenuScene.ts    # Main menu screen
│       ├── MainScene.ts    # Main gameplay area
│       ├── LaunchScene.ts  # Launch sequence placeholder
│       ├── OptionsScene.ts # Options/settings placeholder
│       └── GameOverScene.ts# Game over + leaderboard placeholder
└── README.md
```

## Asset Pipeline

The `public/assets/` directory is expected to be a **symbolic link** to the parent project's `assets/` folder:

```bash
# On Windows (requires admin privileges):
mklink /D web\public\assets ..\..\assets

# On macOS/Linux:
ln -s ../../assets web/public/assets
```

If you cannot create a symlink, copy the assets manually:

```bash
cp -r ../assets public/assets   # macOS/Linux
xcopy ..\assets public\assets /E /I   # Windows
```

## Controls

| Key       | Action              |
|-----------|---------------------|
| W / ↑     | Throttle up         |
| S / ↓     | Throttle down       |
| A / ←     | Rotate left         |
| D / →     | Rotate right        |
| Space     | Fire / Confirm      |
| ESC       | Back to menu        |

## Tech Stack

- **Game Engine:** [Phaser 3](https://phaser.io/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
