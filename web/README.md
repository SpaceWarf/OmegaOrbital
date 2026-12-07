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
├── index.html                 # Page shell
├── src/
│   ├── main.ts                # Entry point: asset preload + state registration
│   ├── core/
│   │   ├── Game.ts            # State registry + fixed-timestep loop (Slick StateBasedGame analogue)
│   │   ├── InputManager.ts    # Keyboard/mouse input (Slick Input analogue)
│   │   ├── Assets.ts          # Image cache (fire-and-forget loading, sync tryGetImage)
│   │   └── Leaderboard.ts     # localStorage leaderboard (Java Leaderboard.txt analogue)
│   ├── objects/               # Java objets package
│   │   ├── Vector2.ts         # Java float semantics (Math.fround accessors)
│   │   ├── JavaNumbers.ts     # f32/i32/javaNum/format2 helpers
│   │   ├── shapeIntersects.ts # Slick Shape.intersects (segment-segment test)
│   │   ├── Polygon.ts         # Slick Polygon analogue
│   │   ├── Rectangle.ts       # Slick Rectangle analogue (dual intersects path)
│   │   ├── Fusee.ts           # Ship builder (singleton, Java float accumulation)
│   │   ├── Vaisseau.ts        # Player ship
│   │   ├── Laser.ts           # Projectile
│   │   ├── Asteroides.ts      # Asteroid
│   │   ├── FuelTankPowerUp.ts # Fuel pickup
│   │   ├── Background.ts      # Scrolling starfield
│   │   ├── Equations.ts       # calculeTailleImage etc.
│   │   ├── Bouton.ts          # Image button with hitbox
│   │   └── Affichable.ts      # Renderable/updateable interface
│   ├── creatures/             # Java creatures package
│   │   ├── Monstre.ts         # Base enemy (dual update overload)
│   │   ├── MechantZigZag.ts   # Zigzag enemy
│   │   ├── Boss.ts            # Base boss
│   │   ├── BossTerre.ts       # Earth boss (3 lasers)
│   │   ├── BossMars.ts        # Mars boss (1 laser)
│   │   └── BossLune.ts        # Moon boss (no lasers)
│   ├── pieces/                # Java pieces package
│   │   ├── Piece.ts           # Base piece (hitbox, drag & drop)
│   │   ├── Cockpit.ts         # Cockpit piece
│   │   ├── Moteur.ts          # Engine piece
│   │   ├── Nez.ts             # Nose piece (laser mount)
│   │   ├── Ailerons.ts        # Wing piece
│   │   ├── FuelTank.ts        # Fuel tank piece
│   │   ├── Structure.ts       # Structure piece
│   │   └── Direction.ts       # Direction type + helpers
│   ├── niveaux/               # Java niveaux package
│   │   ├── Niveau.ts          # Base level (spawn logic, boss scripts)
│   │   ├── Terre.ts           # Earth level
│   │   ├── Mars.ts            # Mars level
│   │   └── Arcade.ts          # Arcade level
│   └── states/                # Java states package (0–9)
│       ├── GameState.ts        # State base class
│       ├── StateHost.ts        # enterState/getState/getLastState interface
│       ├── MenuState.ts        # State 0 — main menu
│       ├── CutsceneStartState.ts # State 1 — intro cutscene
│       ├── HangarState.ts      # State 2 — ship builder
│       ├── DecollageState.ts   # State 3 — launch sequence
│       ├── FenetreJeuState.ts  # State 4 — main gameplay
│       ├── CutsceneMidState.ts # State 5 — mid-game cutscene
│       ├── CutsceneEndState.ts # State 6 — end-game cutscene
│       ├── FinPartieState.ts   # State 7 — game over
│       ├── OptionsState.ts     # State 8 — options menu
│       └── InstructionsState.ts# State 9 — instructions
└── public/
    ├── assets/                # Game images (copied from Java /assets)
    └── config/                # Leaderboard.txt + piece config files
```

## Porting Notes

### Java float semantics
Java `float` fields use 32-bit IEEE 754 precision. The port mirrors this with
`Math.fround()` in the `Vector2` accessors and `f32()` helper. Every accumulation
of `pousseeMax`, `ispTotal`, `debitMassiqueMax`, `fuelMax`, `masseMax` in
`Fusee.ts` is rounded through `f32()` to match Java's float arithmetic exactly.

### Java int division
Java `int / int` truncates toward zero. The port uses `Math.trunc()` or the
`i32()` helper wherever Java does integer division (e.g. `temps / 10` for
altitude, `getAccel() / 5` for thrust percentage).

### Java float toString
Java appends `.0` to integral float values (`2.0`, `100000.0`). The `javaNum()`
helper in `JavaNumbers.ts` replicates this for HUD display.

### DecimalFormat
Java's `DecimalFormat("####0.00")` rounds HALF_EVEN; JavaScript's `toFixed(2)`
rounds half away from zero. These differ only on exact `.xx5` ties, which float
velocities never produce exactly. Noted here for completeness.

### Shape intersection
Slick's `Shape.intersects()` uses a true segment-segment line intersection test
(`lineline2d`), not a bounding-box overlap. `Rectangle.intersects()` has two
code paths: a fast bbox test vs another Rectangle, and the generic segment test
vs other shapes (e.g. Polygon). Both are reproduced in `shapeIntersects.ts` and
`Rectangle.ts`.

### Polygon hitbox quirk
`Vaisseau.hitboxPoly` is the **shared** `Fusee` polygon mutated via `setX`/`setY`
(not a copy). `Monstre` hitboxes are rebuilt each update from image dimensions.
This matches the Java original exactly.

### Ship piece render scale (0.4)
Java's `Fusee.render` draws each piece with Slick's 3-arg
`Image.draw(x, y, scale)` where `scale = 0.4` — Slick multiplies the image's
natural size by it. The canvas equivalent is the 9-arg `drawImage` with
dest size = natural × 0.4. Drawing pieces at natural size (the canvas 3-arg
form) makes the in-game ship 2.5× too large and its pieces overlap; the
hangar, by contrast, draws pieces at natural size in both versions
(`Piece.render` uses the 2-arg form).

### Slick 8-arg draw takes CORNER coordinates, not sizes
`Background.render` uses Slick's
`Image.draw(x, y, x2, y2, srcx, srcy, srcx2, srcy2)` — the 3rd/4th and
7th/8th args are **corner coordinates** (bottom-right of dest / of source),
not widths/heights (see `Image.drawEmbedded`: `mywidth = x2 - x`). The
canvas equivalent is
`drawImage(img, srcx, srcy, srcx2-srcx, srcy2-srcy, x, y, x2-x, y2-y)`.
Mapping the args as sizes instead makes source rects extend past the image
bottom (e.g. `sy=H-c, sHeight=H` → `2H-c`); the browser then clips the
source and scales the dest proportionally, producing black gaps and
stretched star bands. The background image is exactly 550×800 (= W×H),
so with the correct corner mapping every source rect is in bounds and the
four draws tile the screen as four wrapped quadrants — no scaling anywhere.

### Shape.setX/setY track Slick's Shape.x/y fields, not points[0]
Slick's `Shape.setX(x)` translates every X coord by `dx = x - this.x`,
where `this.x` is the shape's own field — initialized by `Polygon`'s
constructor to the polygon's **minX** (same for `setY`/minY). The port's
`Polygon.ts` mirrors this with `shapeX`/`shapeY` fields. Deriving the delta
from `points[0]` instead misplaces the shape whenever the first point isn't
the leftmost/topmost, and an off-by-one in the index loop (`points[i+1]`
with odd `i` hits even indices = X coords, plus an out-of-bounds write)
corrupts the array every frame. Symptom with a corrupted ship hitbox: the
polygon sits at the top of the screen and every player laser exiting the
top edge intersects it, draining health while shooting.

### XOR precedence in effacerChoses
Java's `l.isDetruit() ^ l.getVectPos().y < -10 || ...` relies on Java's operator
precedence (`<` binds tighter than `^`, which binds tighter than `||`). The port
writes this with explicit parentheses: `(isDetruit !== (y < -10)) || ...`.
Note: JS booleans use `!==` for XOR (TS forbids `^` on booleans).

### LinkedHashSet → JS Set
Java's `listeAAfficher` is a `LinkedHashSet` (insertion-ordered, dedupes).
The port uses a JS `Set` to preserve both properties.

### State machine semantics
Slick's `StateBasedGame.init()` calls each state's `init()` exactly once at
startup; `enterState()` never re-inits. The port mirrors this: `Game.ts`
creates and inits all 10 states at boot, then swaps the current state on
`enterState()`. The first state registered (Menu, id 0) becomes current
without an `enterState` call (Slick's `addState` quirk).

Game1.java's history quirk: leaving state 9 (Instructions) pops **two** history
entries, then pushes the new id. `getLastState()` returns `history[size-2]`.
All mirrored in `Game.ts`.

### Timestep
The Java game targets **144 FPS** (`Main.java`:
`appgc.setTargetFrameRate(144)`; Slick's `GameContainer.updateAndRender`
ends with `Display.sync(targetFPS)`, so the logic loop runs ~144 times per
second regardless of monitor refresh). The port reproduces this with a fixed
accumulator at `TICK_MS = 1000/144 ≈ 6.944`, passing `t = 1000/144` per tick.

This matters because **the game's physics is frame-based, not time-based**:
`Vaisseau.update(int t)` ignores `t` entirely (accelerates by a fixed 0.0005
per tick; `tempsEntreTirs++` gates firing at FIRE_RATE=30 ticks;
`tempsEntreBouclier++` gates shield regen), and likewise `Background`
(`time % 3`), `FenetreJeu` (`temps++` → altitude) and `Monstre` (fire timer)
count ticks. Only `Laser`/`Asteroides`/`FuelTankPowerUp`/`Monstre` positions
scale by `t/1000.0f` (time-based, framerate-independent). Running the port at
60 ticks/s therefore made ship movement, fire rate, shield regen, background
scroll and altitude gain run at 60/144 = 0.417× the original speed — "much
slower" than the Java game. At 144 ticks/s all frame-based systems match the
original; time-based objects keep their per-second speed either way.

Java's `int` delta truncates the real elapsed ms (≈6 at 144 FPS) while the
port uses the exact float 6.944; the sub-millisecond difference per tick is
unobservable in gameplay.

### Font approximation
Slick's default `drawString` font is Courier New Bold 16px (from
`defaultfont.fnt`). The port approximates with `'16px "Courier New", monospace'`.
Glyph metrics may differ slightly; text positions match the Java original.

### Background stretch quirk
`Background.render()` makes 4 `drawImage` calls with source-rect cropping
(Slick's 8-arg `Image.draw`). The port reproduces this literally with
canvas `drawImage(img, srcX, srcY, srcW, srcH, destX, destY, destW, destH)`.
If the source image is not exactly 550×800, the stretching behavior matches
Slick's (it stretches to fill the destination rect).

### Leaderboard persistence
Java reads/writes `config/Leaderboard.txt`. The port uses a `localStorage` key
(`omega-orbital-leaderboard`). On first run, the shipped
`web/public/config/Leaderboard.txt` seeds the key (mirroring the Java game
directory that ships with a populated leaderboard). The Java parser quirk
(skip first line, seed bests from second, per-column max over the rest) is
reproduced in `Leaderboard.ts`.

### setCoordo tie-breaks
`Fusee.setCoordo()` traces the ship boundary using a JS `Map` (insertion order),
which produces the same vertex set as Java's `HashMap` for connected grid-aligned
ships. Degenerate tie-breaks (same corner visited in different orders) may
produce slightly different polygon vertex ordering, but the traced boundary is
identical for all reachable ship configurations.

### Infinite Mars loop
Java's `Niveau` constructor sets `IDniveau = 1`, so Mars levels reset it.
Beating the Mars boss loops back to Mars (infinite Mars loop). This is Java
behavior, preserved in the port.

### Arcade level uses TERRE images
Java's Menu builds the Arcade level with the TERRE image paths (background,
monstres, astéroides, boss). This quirk is preserved in `MenuState.ts`.

### nouvelleScene fuel tank quirk
Java's `FenetreJeu.nouvelleScene()` clears `listeAAfficher`, `listeLasers`,
`listeMonstre`, and `listeAsteroides` but **not** `listeFuelTank`. Leftover
fuel pickups from the previous level survive into the next one. Preserved.

### Options.isTerre XOR quirk
`FenetreJeu` and `Decollage` set `Options.isTerre(false)` only when
`(niveauActuel instanceof Arcade) !== (niveauActuel instanceof Mars)` — i.e.,
for **both** Arcade and Mars levels (XOR is true when exactly one is true).
The Hangar sets it to `true`. This gates the "Retour au hangar" button in
the Options menu. Preserved.

### Mouse button tracking
Java's `mouseReleased` fires on **any** mouse button. The port's
`InputManager.takeMouseUp()` tracks left-button releases only (button 0).
Right-click (button 2) is tracked separately via `takeRightClicks()` for
context menu suppression. The Decollage crash-recovery path uses
`takeMouseUp()` (left only), which is a minor deviation from Java's
any-button behavior, but unreachable in practice (the crash popup says
"Appuyez sur n'importe quelle touche" — keyboard, not mouse).
