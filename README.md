# Oméga Orbital Port

**Oméga Orbital: Ingénieur Spatial** — a 2D space shooter / rocket-building game with educational math elements.

## Tech Stack

| Category | Technology |
|---|---|
| Language | Java 8 |
| Framework | Slick2D (built on LWJGL 2.x) |
| Build | Gradle |
| Editor | VS Code |
| VCS | Git |

## Project Structure

```
├── src/                  # Game source code (40 files)
│   ├── main/             # Entry point (Main.java)
│   ├── states/           # Game states (menu, gameplay, options, etc.)
│   ├── objets/           # Game objects (ship, lasers, asteroids)
│   ├── creatures/        # Enemies and bosses
│   ├── pieces/           # Rocket parts (cockpit, engines, wings)
│   └── niveaux/          # Level definitions
├── assets/               # Game art (PNG images, GIF sprites)
├── lib/                  # Dependencies
│   ├── slick.jar         # Slick2D
│   ├── lwjgl.jar         # LWJGL
│   ├── jinput.jar        # Controller input
│   └── natives/          # Native DLLs for audio & OpenGL
├── config/               # Runtime data (leaderboard, part configs) — not committed
└── build.gradle          # Build configuration
```

## Running the Game

### Prerequisites

- **Java 8** (recommended — Java 9+ may have OpenGL compatibility issues with LWJGL 2.x)
  - Java 17+ can work but may crash on new GPUs due to deprecated OpenGL

### Using VS Code

1. Open the project folder
2. Install recommended extensions (prompt will appear)
3. Run: **Ctrl+Shift+P** → `Tasks: Run Task` → `Gradle: Run Game`

### Using Command Line

```bash
# Build
./gradlew.bat build

# Run
./gradlew.bat run
```

## About

Originally developed as a student project (~2016–2018) using NetBeans 8.0 and SVN.
Migrated to modern tooling: Gradle + Git + VS Code.

### Game States
- **0**: Main Menu
- **1**: Hangar (rocket builder)
- **2**: Launch sequence
- **4**: Main gameplay
- **7**: Game over / leaderboard
- **8**: Options
- **9**: Instructions
