# Oméga Orbital — Web Port (TypeScript)

A native TypeScript web port of **Oméga Orbital: Ingénieur Spatial**, the 2D
space shooter / rocket-building game. Unlike the CheerpJ port (`/cheerpj`),
which runs the original Java bytecode in a WASM JVM, this is a full rewrite
in TypeScript with HTML5 Canvas rendering.

## Tech Stack

| Category | Technology |
|---|---|
| Language | TypeScript (strict) |
| Rendering | HTML5 Canvas 2D |
| Build | Vite |
| Runtime | Any modern browser |

## Getting Started

```bash
cd web
npm install
npm run dev      # dev server with hot reload
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build
```

## Project Structure

```
web/
├── index.html            # Page shell (770×860 canvas, matches CheerpJ port)
├── src/
│   ├── main.ts           # Entry point: canvas setup + boot
│   ├── core/
│   │   ├── Game.ts       # Fixed-timestep game loop (60 ticks/s, Slick-style)
│   │   └── InputManager.ts  # Keyboard input (Slick Input analogue)
│   └── states/
│       ├── GameState.ts    # State base class + state mapping table
│       ├── MenuState.ts    # State 0 — main menu
│       └── GameplayState.ts# State 4 — main gameplay (WIP)
└── public/               # Static assets (game art to be ported from /assets)
```

## Porting Notes

- The original game logic lives in `/src` (Java, package layout: `main`,
  `states`, `objets`, `creatures`, `pieces`, `niveaux`). As the port grows,
  mirror those packages under `src/` (e.g. `src/objects/`, `src/creatures/`,
  `src/pieces/`, `src/levels/`).
- Game states in the Java version (0–9) are mapped 1:1 in
  `src/states/GameState.ts`.
- Assets (PNG/JPEG/GIF in `/assets`) can be served from `web/public/` once
  the rendering layer needs them.
