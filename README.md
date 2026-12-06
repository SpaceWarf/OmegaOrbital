# Oméga Orbital Port

**Oméga Orbital: Ingénieur Spatial** — a 2D space shooter / rocket-building game with educational math elements.

## Tech Stack

| Category | Technology |
|---|---|
| Language | Java 8 |
| Framework | Slick2D (built on LWJGL 2.x) |
| Browser | CheerpJ 5.0 (WebAssembly JVM) + AWT/Swing shim |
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
├── cheerpj/              # Browser port
│   ├── shim-src/         # org.newdawn.slick.* replacement (AWT/Graphics2D)
│   ├── tools/            # AssetConverter (JPEG/GIF → PNG)
│   ├── web/              # Served root: index.html + omega.jar + assets
│   └── serve.js          # Static server with Range support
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

# Run (desktop, real Slick + LWJGL)
./gradlew.bat run
```

### In the Browser (CheerpJ)

```bash
./gradlew.bat cheerpjWeb   # build browser dist
node cheerpj/serve.js 8080 # serve it
```

Open http://localhost:8080/ — see [Browser Port (CheerpJ)](#browser-port-cheerpj)
for details.

## Browser Port (CheerpJ)

The game runs in the browser via [CheerpJ](https://cheerpj.com) (a WebAssembly JVM),
with no changes to the game source. The Slick2D/LWJGL rendering layer is replaced
by a shim of the `org.newdawn.slick.*` API backed by Java AWT/Graphics2D —
CheerpJ supports AWT but not pre-built native binaries, so LWJGL/OpenGL cannot run.

### How it works

| Piece | Role |
|---|---|
| `cheerpj/shim-src/` | 24 replacement `org.newdawn.slick.*` classes (AppGameContainer, Image, Graphics, Input, TrueTypeFont, …) backed by Graphics2D/AWT. Compiled into the browser jar; shadows real Slick for the browser build only. |
| `src/objets/WebPaths.java` | Environment-aware config paths: CheerpJ is detected via `new File("/app").isDirectory()`; reads prefer `/files/config/...` then `/app/config/...`, writes go to `/files/config/...` (CheerpJ's persistent virtual FS). |
| `cheerpj/tools/AssetConverter.java` | Converts every `.jpg/.jpeg/.gif` under `assets/` to `.png` siblings in `cheerpj/web/assets/` — CheerpJ 5.0's JRE hangs forever inside `ImageIO.read` for JPEG data. The shim's `Image.browserMap` maps `.jpg/.jpeg/.gif` refs onto `.png` when running in the browser. |
| `cheerpj/web/` | Served root (`/app`): `index.html` (CheerpJ 5.0 loader, 770×860 display), `omega.jar` (Main-Class `main.Main`), `assets/`, `config/` seeds. |
| `cheerpj/serve.js` | Zero-dependency Node static server with HTTP Range support (required for CheerpJ; `file://` and Python's `http.server` won't work). |

Shim `Image.draw` overloads match real Slick semantics exactly (verified against
`lib/slick.jar` with `javap -c`): `draw(x,y)`, `draw(x,y,scale)`, `draw(x,y,w,h)`,
and the 8-arg source/dest corner form. Note that AWT's 5-int `drawImage` overload
takes destination **width/height** (not a bottom-right corner), and its 9-arg form
takes source **corner coordinates** — the shim handles both correctly.

The shim renders each frame into an offscreen back buffer and presents it with one
atomic blit, which eliminates asset flicker. Synthetic keyboard events must be
dispatched to CheerpJ's focused hidden TEXTAREA (`document.activeElement`), not the
canvas; synthetic mouse events work on the canvas.

### Building & running in the browser

```bash
# Build the browser dist (shim + game classes + asset conversion + jar)
./gradlew.bat cheerpjWeb

# Serve cheerpj/web/ on http://localhost:8080 (Range support required)
node cheerpj/serve.js 8080
```

Then open http://localhost:8080/ in a browser. First load takes ~60–100 s while
CheerpJ boots the JVM. The desktop build is unaffected: `./gradlew.bat run` /
`./gradlew.bat jar` still use the real Slick + LWJGL natives from `lib/`.

### Gradle tasks

| Task | Purpose |
|---|---|
| `cheerpjShimClasses` | Compile the AWT/Swing Slick shim |
| `cheerpjGameClasses` | Compile game `src/` against the shim |
| `cheerpjToolClasses` | Compile the AssetConverter tool |
| `cheerpjConvertAssets` | JPEG/GIF → PNG for the browser build |
| `cheerpjJar` | Assemble `cheerpj/web/omega.jar` |
| `cheerpjWeb` | Full browser dist (depends on all of the above) |

## About

Originally developed as a student project (~2016–2018) using NetBeans 8.0 and SVN.
Migrated to modern tooling: Gradle + Git + VS Code.

### Game States
- **0**: Main Menu
- **1**: Cutscene start
- **2**: Hangar (rocket builder)
- **3**: Decollage (launch sequence)
- **4**: Main gameplay
- **5**: Cutscene mid
- **6**: Cutscene end
- **7**: Game over / leaderboard
- **8**: Options
- **9**: Instructions
