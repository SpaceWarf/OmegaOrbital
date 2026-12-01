# Omega Orbital Web — Incremental Rewrite Plan

## Core Philosophy

**Build everything from the real assets, from step one.** Each phase produces a playable mimic of a specific game screen. We advance scene by scene in the order the player encounters them, using the original PNGs, button hitboxes, and visual layout to make each prototype look and behave like the original game.

Every step uses `console.log` for actions that will be implemented later — navigation goes to "TODO", mouse clicks log their intent, and game mechanics are stubbed. But the **visual layer is always real**: original backgrounds, buttons, HUD elements, and assets are placed at their correct positions and rendered correctly.

---

## Game Flow (Player Journey — matching original state machine)

Original states from `Game1.java`:

```
State 0: Menu (main menu)
 │
 ├─► Aventure Spatiale → State 1: CutsceneStart → State 2: Hangar → State 3: Décollage → State 4: Gameplay
 │
 ├─► Arcade → State 4: Gameplay (ArcadeLevel) — Direct, no Hangar
 │
 ├─► Instructions → State 9 (returns to caller via getLastState())
 │
 └─► Quitter → exit

State 8: Options (pause menu) ← accessible from Hangar, Décollage, Gameplay, Instructions (ESC)

State 5: CutsceneMid ← triggered after killing Terre boss, advances to Mars level
State 8: CutsceneEnd ← final cutscene with scores (replaces standalone Game Over screen)

State 7: FinPartie ← death screen (player dies during gameplay)
```

Full adventure flow:
```
Menu → CutsceneStart → Hangar → Décollage → Gameplay → (boss fight) → CutsceneMid → Décollage → Gameplay → (boss fight) → CutsceneEnd → Menu
```

---

## Phase 0: Foundation & Main Menu (State 0) — "Project Setup + The First Impression"

**Goal:** Scaffold the entire Vite + Phaser 3 project (boot scene, asset pipeline, config, scene manager) **and** use it to build the exact original main menu with all four buttons in their correct positions. The player starts the game and sees the real menu — clicking logs intent and transitions to a placeholder.

### Step 0a — Project Foundation

- [ ] Scaffolding: Vite + TypeScript + Phaser 3 project
- [ ] Asset pipeline: symlink `assets/` from parent project
- [ ] Asset loading: create an `AssetRegistry` that maps original image paths to Phaser texture keys (e.g. `MenuPrincipal/MenuPrincipalBackground.png` → `menuBg`)
- [ ] Boot scene + basic scene manager that can switch between named scenes
- [ ] Global config: resolution 800×600 (matches original), scene registry
- [ ] Data sharing: `GameStore` singleton (ship config, game mode) + `localStorage` leaderboard stub

### Step 0b — Main Menu (State 0)

**What to build (using real assets):**

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Background | `MenuPrincipal/MenuPrincipalBackground.png` | (100, 0), stretched | Static — starfield over Earth horizon |
| Left door | `MenuPrincipal/porteGauche.png` | (0, 0) | Static |
| Right door | `MenuPrincipal/porteDroite.png` | (650, 0) | Static |
| **Aventure Spatiale button** | `MenuPrincipal/btnMenuAventureSpatiale.png` | (180, 300), 391×71 | Click: `console.log("Start Adventure → CutsceneStart")` → go to CutsceneStartScene |
| **Arcade button** | `MenuPrincipal/btnMenuArcade.png` | (180, 420), 391×71 | Click: `console.log("Start Arcade → Gameplay")` → go to GameplayScene (Direct) |
| **Instructions button** | `MenuPrincipal/btnMenuInstructions.png` | (180, 540), 391×71 | Click: `console.log("→ Instructions")` → go to InstructionsScene |
| **Quit button** | `MenuPrincipal/btnMenuQuitter.png` | (180, 660), 391×71 | Click: `console.log("Quit")` — show "Quitter" message |

### Implementation notes:
- Button hover: Phaser `setInteractive()` + `on('pointerover')` / `('pointerout')` swap texture
- The original uses `Bouton` class with `Image` + `Rectangle` hitbox. In Phaser, this becomes a `container` with a `graphic` (for hover highlight) + `sprite` (for the button image), set to `setInteractive()` with the hitbox region matching the original Rectangle.
- All 4 button coordinates come directly from `Menu.java` lines 76–85.
- **Note on filenames:** The `boutonmenu_A_t.png` / `boutonmenu_A_f.png` etc. files exist in the directory but are **never loaded by the original code**. The code uses `btnMenuAventureSpatiale.png`, `btnMenuArcade.png`, `btnMenuInstructions.png`, and `btnMenuQuitter.png` (all loaded via `ImageFiles.java` lines 124–127).

**Deliverable:** A working Vite/Phaser project that boots into the main menu — looks exactly like the original screenshot. Player can see the menu, hover buttons, click them (logs the action), and switch scenes.

## Phase 1.5: CutsceneStart (State 1) — "The Briefing"

**Goal:** The intro cutscene that plays after choosing "Aventure Spatiale". Shows the story text with a "Next" button.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneStart.png` | (0, 0), full-screen | Shows: cartoon commander portrait, logo, story text ("Bienvenue commandant! Votre mission aujourd'hui est simple: sauver le monde...") |
| **Next button** | `Instructions/flecheNext.png` | (655, 715), 56×42 | Click: `console.log("→ Hangar")` → go to HangarScene |

### Implementation notes:
- Original hitbox: `Rectangle(655, 715, 56, 42)` (CutsceneStart.java line 40)
- ENTER key also advances (line 77)
- After pressing Next → `game.enterState(2)` → HangarScene

**Deliverable:** Intro cutscene with the story text and Next button. Visually identical to the screenshot.

---

## Phase 2: Instructions (State 9) — "The Tutorial"

**Goal:** 3-page instruction manual with navigation. Exact visual match.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| **Page 1** | `Instructions/instructions1.png` | (0, 0) | Full-screen. Shows: "Bonjour commandant...", game goal, ship building explanation, part types, controls |
| **Page 2** | `Instructions/instructions2.png` | (0, 0) | Full-screen. Shows: part types detail (nez, ailerons, réservoirs, moteurs, autres) |
| **Page 3** | `Instructions/instructions3.png` | (0, 0) | Full-screen. Shows: launch sequence, HUD explanation, controls |
| **Next button** | `Instructions/flecheNext.png` | (690, 750), 56×42 | Page 1→2, Page 2→3. Click: change page |
| **Previous button** | `Instructions/flechePrevious.png` | (630, 750), 56×42 | Page 2→1, Page 3→2. Click: change page |
| **Exit button** | `Instructions/boutonSortir.png` | (645, 700), 90×44 | Click: `console.log("← Back to caller")` → return to MenuScene or OptionsScene |

### Implementation notes:
- `page` variable: 1, 2, or 3 (matches original `Instructions.java` line 23)
- Page 1 shows only "Next". Page 2 shows both. Page 3 shows only "Previous". (Matches lines 128–132)
- ESC key → return to last state (log the action)
- `btnSortir` is rendered on ALL pages (line 90 in Instructions.java)

**Deliverable:** 3-page instruction manual with forward/back/exit navigation. Visually identical to original.

---

## Phase 3: Hangar — Part 1 (State 2) — "The Build View"

**Goal:** The hangar screen with background, message box, and the basic grid. No part placement yet — just the empty hangar that looks correct.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Background | `Hangar/hangar_bg.png` | (0, 0), full-screen | Static hangar interior |
| Message box | `Hangar/message.png` | (40, 30) | Static — shows "Magnificent hangar! You must make sublime vessel. Go! Press ENTER to launch." |
| Centre de masse marker | `Hangar/centreRed.png` | Calculated (currently center) | Red "M" circle — placeholder position |
| Centre de poussée marker | `Hangar/centreGreen.png` | Calculated (currently center) | Green "P" circle — placeholder position |
| HUD contour | `HUD/contour.png` | (550, 0) | Right-side HUD panel outline |
| **Nez tab** | `Boutons/ToggleNez.png` | (585, 70), 134×34 | Click: shows nez parts panel |
| **Ailerons tab** | `Boutons/ToggleAilerons.png` | (585, 115), 134×34 | Click: shows ailerons parts panel |
| **Réservoirs tab** | `Boutons/ToggleTank.png` | (585, 160), 134×34 | Click: shows fuel tank parts panel |
| **Moteurs tab** | `Boutons/ToggleMoteurs.png` | (585, 200), 134×34 | Click: shows engines parts panel |
| **Autre tab** | `Boutons/ToggleAutre.png` | (585, 240), 134×34 | Click: shows other parts panel |
| **Trash** | `Boutons/trashCanBONNE.png` | (580, 720), 50×62 | Click: `console.log("Clear rocket")` |
| **Options (gear)** | `Boutons/OptionsHg.png` | (650, 720), 60×65 | Click: → OptionsScene |
| **Launch button** | `Hangar/boutonDecollage.png` | (460, 750), 80×42 | Click: `console.log("→ Décollage")` → go to LaunchScene |
| **Arrow buttons** | `Boutons/flecheHaut.png`, `flecheBas.png`, `flecheGauche.png`, `flecheDroite.png` | (50,130), (50,210), (5,175), (80,175) | Click: move entire ship on grid |

### Implementation notes:
- The original loads part data from `config/Moteur.txt`, `config/Ailerons.txt`, etc. For this phase, we log the intent to load parts.
- The cockpit is pre-placed at (260, 360) with a hitbox of 75×75 — render the cockpit sprite at this position as a starting point.
- `ENTREE/ENTER` key → log and navigate to launch.
- `ESC` key → navigate to OptionsScene.
- `0` key → reset (clear placed pieces, keep cockpit only).
- Arrow keys + WASD → move placed ship pieces (log the movement).

**Deliverable:** Empty hangar that looks correct. Cockpit is visible. All UI buttons are in place. Keyboard/mouse events are captured and logged.

---

## Phase 4: Hangar — Part 2 (State 2) — "Drag & Drop Parts"

**Goal:** Full part placement system. Click a part tab → see parts on the right → drag a part onto the grid → it snaps to the grid.

### What to build (using real assets):

#### Part sprites (right-side panel, one per type):

**Nez (nose cones)** — 12 directional variants across 3 colors:
| Variant | Up (U) | Down (D) | Left/Gauche (G) | Right/Droite (D) |
|---|---|---|---|---|
| **Bleu** | `Pieces/Nez/nezBleuU.png` | `nezBleuD.png` | `nezBleuG.png` | `nezBleuB.png` |
| **Rouge** | `Pieces/Nez/nezRougeU.png` | `nezRougeD.png` | `nezRougeG.png` | `nezRougeB.png` |
| **Vert** | `Pieces/Nez/nezVertU.png` | `nezVertD.png` | `nezVertG.png` | `nezVertB.png` |

- Default blue nose used by basic ship: `nezBleuU.png` (ImageFiles.java line 149)
- Default shooting nose: `nezVertU.png` as `pieceNezShoot` (line 154)
- Position on right panel: (600, 325), (600, 403), (600, 481) — one per color (show 4 directions when clicked)

**Ailerons (fins)** — 6 variants:
| Name | File |
|---|---|
| Durid (center pair) | `Pieces/ailesDurid.png` |
| Durid Droite (right) | `Pieces/ailesDuridD.png` |
| Durid Gauche (left) | `Pieces/ailesDuridG.png` |
| Wow (center pair) | `Pieces/ailesWow.png` |
| Wow Droite (right) | `Pieces/ailesWowD.png` |
| Wow Gauche (left) | `Pieces/ailesWowG.png` |
| Position on right panel: | Stacked at x=600, y starting 325, 78px apart |

**Réservoirs (fuel tanks)** — 2 variants:
| Name | File |
|---|---|
| Bleu (default fuel tank) | `Pieces/corpsBleu.png` (loaded as `pieceFuelTankBleu` in ImageFiles.java line 148) |
| Vert | `Pieces/corpsVert.png` |
| Position on right panel: | Stacked at x=600 |

**Moteurs (engines)** — 3 variants:
| Name | File |
|---|---|
| Pink (default engine) | `Pieces/moteurPink.png` (loaded as `pieceMoteurRose` in ImageFiles.java line 152) |
| Noel | `Pieces/moteurNoel.png` |
| Noel Old | `Pieces/moteurNoelOLD.png` |
| Position on right panel: | Stacked at x=600 |

**Autre (structures)** — 3 variants:
| Name | File |
|---|---|
| Structure 1 | `Pieces/structure1.png` |
| Structure 2 | `Pieces/structure2.png` |
| Empty hole (fills gaps) | `Pieces/trouVide.png` (loaded as `pieceVide` in ImageFiles.java line 153) |
| Position on right panel: | Stacked at x=600 |

**Cockpit** — 1 variant:
| Name | File |
|---|---|
| Cockpit (always placed on grid) | `Pieces/cockpit.png` (loaded as `pieceCockpit` in ImageFiles.java line 147) |

### Behavior:
- Click a tab → show that category's parts on the right panel at 75×75 each, spaced 78px apart
- Click a part → create a draggable copy, follow mouse
- Click ESCAPE or SPACE → release the piece (snap to grid)
- Right-click (button 1) → show piece preview/vignette at mouse position (original line 398–412)
- Drop on empty grid cell → check adjacency rules (piece type compatibility) → if valid, place it
- Drop overlapping another piece → reject, snap back
- Dragging an already-placed piece → remove it from grid, drag it, drop again
- `isConnected()` check: all placed pieces must form a connected graph (BFS/DFS from cockpit)
- After placing, recalculate centre de masse (red "M") and centre de poussée (green "P")

### Grid system:
- 75×75 pixel grid
- Pieces snap to grid coordinates (multiples of 75)
- Adjacency is checked by rectangle intersection (original uses `getRectCentre().intersects()`)

**Deliverable:** Functional rocket builder with drag-and-drop part placement. Looks exactly like the original hangar screenshots.

---

## Phase 5: Launch Sequence (State 3) — "Prêt à Décoller"

**Goal:** The launch pad screen with the built rocket, stats panel, and the ability to launch (or crash).

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Background | `Decollage/launch_bg.png` (Terre) or `launch_bg_Mars.png` | (0, 0) | Launch pad scene — grass field with launch tower |
| Rocket | Composed from placed pieces | On launch pad | Renders the assembled rocket |
| HUD contour | `HUD/contour.png` | (550, 0) | Right panel outline |
| Launch popup (top-left) | `Decollage/MessageNoob.png` | Used as `imgPopUp` in Decollage.java line 56 | Shows "Appuyez sur Entrée pour décoller!" text overlay |
| Launch button | `Decollage/boutonDecoller.png` | (578, 350), 146×171 | Big yellow "Décoller" button |
| Options (gear) | `Boutons/Options.png` | (510, 0), 37×40 | → OptionsScene |
| Explosion | `Decollage/Explosion.gif` | Centered on ship on crash | Animated explosion |

### Stats panel (right side, text overlay):
```
Poussée totale:      [total thrust value]
Isp total:           [total Isp value]
Fuel total:          [total fuel value]
Débit massique max.: [max mass flow]
Rapport poussée-masse: [thrust-to-mass ratio]
Gravité:             [planet gravity]
Poussée:             [current throttle %]
Fuel restant:        [remaining fuel]
Masse restante:      [remaining mass]
```

### Status message (color-coded):
- **Green:** thrust/mass ratio ≥ gravity → "Votre vaisseau est prêt à décoller."
- **Yellow:** ratio within 2 of gravity → "Votre vaisseau risque de s'écraser."
- **Red:** ratio < gravity - 2 → "Votre vaisseau va s'écraser."

### Behavior:
- `ENTER` / `SPACE` / click "Décoller" → start launch sequence
- W/UP → increase throttle (%). S/D/DOWN → decrease throttle (%)
- During launch: ship rises, fuel burns, mass decreases
- If ship reaches y ≤ -200 → success, go to gameplay (Phase 7)
- If ship reaches y ≥ 600 → crash, show explosion popup → click to return to hangar
- ESC → OptionsScene

**Deliverable:** Launch screen with stats, throttle control, working launch/crash logic.

---

## Phase 6: Options (State 8) — "Pause Menu"

**Goal:** The pause/options screen with all navigation options.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Background | `Options/backgroundOptions.png` | (0, 0), full-screen | Diamond plate texture |
| **Reprendre** | `Options/btnReprendre.png` | (250, 125), 250×100 | Click: return to previous scene |
| **Retour Menu** | `Options/btnRetourMenu.png` | (250, 275), 250×100 | Click: → MenuScene |
| **Retour Hangar** | `Options/btnRetourHangar.png` (or grayed version) | (250, 425), 250×100 | Enabled only for Terre mode. Click: → HangarScene |
| **Instructions** | `Options/btnInstructions.png` | (250, 575), 250×100 | Click: → InstructionsScene |

### Behavior:
- `ESC` → return to last state
- `isTerre` flag: if true (adventure mode), "Retour Hangar" is active. If false (arcade/Mars), show grayed button and disable.

**Deliverable:** Fully functional pause menu. All buttons work and navigate correctly.

---

## Phase 7: Gameplay — Part 1 (State 4) — "The Core Loop"

**Goal:** The main gameplay scene. Ship in space, HUD working, basic movement and shooting. No enemies yet.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Space background | `Sprites/backgroundSeamless.jpg` | (0, 0), full-screen | **Seamless tileable background** that scrolls horizontally with ship movement (original `Background.java` lines 27–34: 4-way tiling) |
| Ship | Composed from placed pieces (cockpit + ailerons + engine + nose + fuel) | Bottom center (250, 880) | Player-controlled |
| HUD contour | `HUD/contour.png` | (550, 0) | Right panel |
| Life bar | `HUD/barvie.png` | (568, 455) | Background of health bar |
| Life meter | `HUD/vie.png` | (588, ...) | Fills from bottom, drains as health decreases |
| Fuel bar | `HUD/gage.png` | (643, 496) | Background of fuel bar (loaded as `hudBarreFuel` in ImageFiles.java line 167) |
| Fuel meter | `HUD/fuel.png` | (650, ...) | Fills from bottom, drains as fuel burns |
| Shield icon | `HUD/shield.png` (empty) / `shieldUP.png` (active) | (612, 647) | Shows shield status |

### HUD stats (text overlay):
```
Altitude:          [altitude] km
Astéroides détruits: [count]
Monstres tués:     [count]
Accélération:      [acceleration]
Vitesse coté:      [lateral speed]
Vitesse haut:      [vertical speed]
```

### Controls:
- W/UP → throttle up (ship accelerates upward, fuel burns)
- S/DOWN → throttle down (reduces thrust)
- A/LEFT → move left
- D/RIGHT → move right
- SPACE or mouse click → fire lasers (if ship has nose cones with lasers)
- ESC → OptionsScene

### Ship physics:
- Vector2-based movement (match original Java physics)
- `velocity += acceleration` (thrust), apply drift
- Boundaries: left wall at x=0, right wall at x=550-shipWidth, bottom at y=600 (crash line)
- Fuel consumption: proportional to throttle percentage

### Laser system:
- Red lasers from nose cones: `Sprites/redLaser.png` (loaded as `laserRouge` in ImageFiles.java line 158)
- Green lasers from Mars enemies: `Sprites/greenLaser.png` (loaded as `laserVert` line 156)
- Green lasers (sideways): `Sprites/greenLaserTurnt.png` (loaded as `laserVertCote` line 157)
- Laser fire rate: controlled by nose cone specs
- Lasers travel upward and are destroyed when off-screen

**Deliverable:** Player can fly the ship in space with correct HUD. Ship crashes if it hits the bottom. Laser firing works.

---

## Phase 8: Gameplay — Part 2 (State 4) — "Enemies & Asteroids"

**Goal:** Add asteroids, enemies, and collision detection.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Asteroids (Terre) | `Astéroides/ast4.png` | Spawn top, move down | Destroyed by lasers or ship collision |
| Asteroids (Mars) | `Astéroides/ast2_mars.png` | Mars level only | Same behavior, different sprite |
| Enemies (Terre) | `Sprites/monstre.png` | Spawn top, move in patterns | Damaged by lasers, killed on contact (loaded as `terreMonstres` in ImageFiles.java line 115) |
| Enemies (Mars) | `Sprites/monstre_mars.png` | Mars level only | Same behavior, different sprite (loaded as `marsMonstres` line 110) |
| Boss (Terre) | `Sprites/pacman.png` | Spawn after altitude ≥ 2500km | BossTerre — killed on contact, triggers CutsceneMid (loaded as `terreBoss` line 117) |
| Boss (Mars) | `Sprites/pacman_mars.png` | Mars level only | BossMars — same behavior (loaded as `marsBoss` line 112) |
| Boss (Lune/Moon) | `Sprites/lune.png` | Spawn at altitude 384400km | BossLune — final boss (loaded as `luneBoss` line 118) |
| Fuel pickups | `Sprites/fuelTank.png` | Spawn randomly (1/10000 chance per frame) | Collectible: +2500 fuel (loaded as `fuelTank` line 172) |

### Enemy behaviors (from `Niveau.java`):
- `Monstre` base class: movement patterns (zigzag, straight down)
  - `MechantZigZag`: spawns at random x (1–500), y=-20, speed randomized
  - Spawn rate: 1% per frame (~144 times/sec)
- `Boss` subclasses: Terre, Mars, Lune bosses with unique attack patterns
  - Terre boss spawns at altitude ≥ 2500, position (50, -240), speed (0, 90)
  - Mars boss spawns similarly
  - Lune boss spawns at altitude 384400km (Moon distance in km)
- Asteroids: random spawn rate (1% per frame), random x position (0–495), constant downward speed (400)
- Fuel pickups: very rare spawn (1/10000), slower fall speed (100)

### Collision detection:
- Laser ↔ Asteroid → both destroyed
- Laser ↔ Enemy → enemy takes damage, laser destroyed
- Ship ↔ Asteroid → ship loses 0.2 HP
- Ship ↔ Enemy → enemy destroyed, ship loses 0.05 HP
- Ship ↔ Boss → ship loses 0.5 HP
- Ship ↔ Laser (enemy) → ship loses 0.1 HP
- Ship ↔ Fuel pickup → +2500 fuel (capped at max)

### Level scripts:
- `TerreLevel` → spawn asteroids (altitude < 1000), spawn mobs (altitude ≥ 1000), spawn boss (altitude ≥ 2500)
- `MarsLevel` → Mars variant
- `ArcadeLevel` → arcade mode variant
- Script runs each frame: `scriptNiveau(listeMonstre, listeAsteroides, listeFuelTank, altitude, nbast, nbkill, vaisseau)`

### Boss progression:
1. Kill Terre boss → **CutsceneMid** → Mars level
2. Kill Mars boss → **CutsceneMid** → returns to Mars level (loop, original has no Mars cutscene)
3. Kill Lune boss (at 384400km) → **CutsceneEnd** → Game Over → Menu

**Deliverable:** Full gameplay loop with enemies, asteroids, pickups, collisions, death, and boss progression.

---

## Phase 9: Cutscenes — "Story Beats"

**Goal:** Add all three cutscene screens with their exact behavior.

### CutsceneMid (State 5) — "Post-Boss Transition"

Triggered after killing the Terre boss. The player must reach the top of the screen to advance.

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneMid.png` | (0, 0), full-screen | Mid-game story image |
| **Next button** | `Instructions/flecheNext.png` | (665, 710), 56×42 | Advances to Mars level → `game.enterState(3)` (DécollageScene) |

- ENTER key also advances (CutsceneMid.java line 79)
- After pressing Next: increments level ID (`setIDniveau(IDniveau + 1)`), creates new Decollage state → launch for next level

### CutsceneEnd (State 8) — "Mission Complete"

Shown after killing the Lune boss and reaching the end.

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneEnd.png` | (0, 0), full-screen | Final story image |
| "Votre partie" | `FinPartie/votrepartie.png` | (10, 405) | "Your game" label |
| "Classement" | `FinPartie/classement.png` | (360, 405) | "Best scores" label |
| **Menu button** | `Options/btnRetourMenu.png` (reused) | (250, 675), 250×100 | Click/ENTER: `game.enterState(0)` → MenuScene |

### Stats displayed (on both CutsceneEnd and FinPartie/Death screen):
```
Votre partie:                    Classement:
Altitude:     [current] km       Altitude:     [best] km
Astéroides détruits: [current]   Astéroides détruits: [best]
Monstres tués:  [current]        Monstres tués:  [best]
```
- Leaderboard: reads/writes `config/Leaderboard.txt` → Web: use `localStorage` (JSON array of `{altitude, asteroids, kills}`)

### FinPartie (State 7) — "Game Over" (Death screen)

Shown when player dies during gameplay (life ≤ 0).

| Element | Asset | Position | Behavior |
|---|---|---|---|
| Background | `FinPartie/deathscreen.png` | (0, 0) | Death screen background |
| "Votre partie" | `FinPartie/votrepartie.png` | (10, 400) | "Your game" label |
| "Classement" | `FinPartie/classement.png` | (360, 400) | "Best scores" label |
| **Return button** | `Options/btnRetourMenu.png` (reused) | (250, 700), 250×100 | Click: `game.enterState(0)` → MenuScene |

**Note:** The original `FinPartie.java` uses y=400 for labels and y=700 for the button. `CutsceneEnd.java` uses y=405 and y=675 (slight offset).

**Deliverable:** All three cutscene screens with score display and navigation.

---

## Phase 10: Polish

**Goal:** Polish touches, transitions, and remaining details.

### What to build (using real assets):

| Element | Asset | Position | Behavior |
|---|---|---|---|
| **Explosion animation** | `Decollage/Explosion.gif` | Centered on ship on crash | Animated explosion (rendered in launch crash popup) |

### Polish items:
- Button hover effects (already in Phase 1, extend to all scenes)
- Smooth transitions between scenes (fade)
- Seamless background scrolling (`Sprites/backgroundSeamless.jpg` tiles in 4 directions based on ship horizontal movement, original `Background.java` lines 27–34)
- Sound placeholders (Web Audio API — no SFX in original, but framework in place)

**Deliverable:** Complete game with all screens, transitions, and polish.

---

## Asset Inventory (for reference)

### Menu (Phase 1) — **loaded via ImageFiles.java lines 120–129**
```
MenuPrincipal/MenuPrincipalBackground.png
MenuPrincipal/porteGauche.png
MenuPrincipal/porteDroite.png
MenuPrincipal/btnMenuAventureSpatiale.png
MenuPrincipal/btnMenuArcade.png
MenuPrincipal/btnMenuInstructions.png
MenuPrincipal/btnMenuQuitter.png
```

### Cutscenes (Phases 1.5, 9) — **loaded via ImageFiles.java lines 189–193**
```
Cutscenes/cutsceneStart.png   (intro — Phase 1.5)
Cutscenes/cutsceneMid.png     (post-boss — Phase 9)
Cutscenes/cutsceneEnd.png     (end — Phase 9)
```

### Instructions (Phase 2) — **loaded via ImageFiles.java lines 195–200**
```
Instructions/instructions1.png
Instructions/instructions2.png
Instructions/instructions3.png
Instructions/flecheNext.png
Instructions/flechePrevious.png
Instructions/boutonSortir.png
```

### Hangar (Phases 3–4) — **loaded via ImageFiles.java lines 131–145, 174–175**
```
Hangar/hangar_bg.png
Hangar/message.png
Hangar/centreRed.png
Hangar/centreGreen.png
Hangar/boutonDecollage.png
Boutons/trashCanBONNE.png
Boutons/ToggleNez.png
Boutons/ToggleAilerons.png
Boutons/ToggleTank.png
Boutons/ToggleMoteurs.png
Boutons/ToggleAutre.png
Boutons/OptionsHg.png
Boutons/flecheHaut.png
Boutons/flecheBas.png
Boutons/flecheGauche.png
Boutons/flecheDroite.png
```

### Hangar Parts (Phase 4) — **loaded via ImageFiles.java lines 147–154**
```
Pieces/cockpit.png            (loaded as pieceCockpit)
Pieces/corpsBleu.png          (loaded as pieceFuelTankBleu)
Pieces/moteurPink.png         (loaded as pieceMoteurRose)
Pieces/trouVide.png           (loaded as pieceVide)

Pieces/Nez/nezBleuU.png       (loaded as pieceNezBleu)
Pieces/Nez/nezVertU.png       (loaded as pieceNezShoot)
Pieces/Nez/ailesDuridD.png    (loaded as pieceAileronDuridDroite)
Pieces/Nez/ailesDuridG.png    (loaded as pieceAileronDuridGauche)

Pieces/Nez/nezBleuD.png
Pieces/Nez/nezBleuG.png
Pieces/Nez/nezBleuB.png
Pieces/Nez/nezRouge.png
Pieces/Nez/nezRougeU.png
Pieces/Nez/nezRougeD.png
Pieces/Nez/nezRougeG.png
Pieces/Nez/nezRougeB.png
Pieces/Nez/nezVertD.png
Pieces/Nez/nezVertG.png
Pieces/Nez/nezVertB.png

Pieces/ailesDurid.png
Pieces/ailesDuridD.png
Pieces/ailesDuridG.png
Pieces/ailesWow.png
Pieces/ailesWowD.png
Pieces/ailesWowG.png

Pieces/corpsVert.png

Pieces/moteurNoel.png
Pieces/moteurNoelOLD.png

Pieces/structure1.png
Pieces/structure2.png
```

### Launch (Phase 5) — **loaded via ImageFiles.java lines 109–119, 162–163**
```
Decollage/launch_bg.png       (Terre background — loaded as terreBackground line 114)
Decollage/launch_bg_Mars.png  (Mars background — loaded as marsBackground line 109)
Decollage/boutonDecoller.png  (loaded as btnDecoller line 145)
Decollage/MessageNoob.png     (loaded as popupDecollage line 193)
Decollage/Explosion.gif       (loaded as explosion line 162)
```

### HUD (Phases 5–8) — **loaded via ImageFiles.java lines 164–170**
```
HUD/contour.png               (loaded as hudContour)
HUD/vie.png                   (loaded as hudVie / hubVie)
HUD/shield.png                (loaded as hudShield / hubShield)
HUD/shieldUP.png              (loaded as hubShieldUp)
HUD/barvie.png                (loaded as hudBarreVie)
HUD/gage.png                  (loaded as hudBarreFuel)
HUD/fuel.png                  (loaded as hudFuel)
```

### Options (Phase 6) — **loaded via ImageFiles.java lines 177–184**
```
Options/backgroundOptions.png
Options/btnReprendre.png
Options/btnRetourMenu.png
Options/btnRetourHangar.png
Options/btnRetourHangarGrayed.png
Options/btnInstructions.png
Boutons/Options.png           (loaded as btnOptions)
Boutons/OptionsHg.png         (loaded as btnOptionsHg)
```

### Sprites (Phases 7–8) — **loaded via ImageFiles.java lines 109–118, 156–158, 172**
```
Sprites/backgroundSeamless.jpg  (game background — loaded as gameBackground line 160)
Sprites/redLaser.png            (loaded as laserRouge)
Sprites/greenLaser.png          (loaded as laserVert)
Sprites/greenLaserTurnt.png     (loaded as laserVertCote)
Sprites/fuelTank.png            (loaded as fuelTank)
Sprites/monstre.png             (Terre enemies — loaded as terreMonstres)
Sprites/monstre_mars.png        (Mars enemies — loaded as marsMonstres)
Sprites/pacman.png              (Terre boss — loaded as terreBoss)
Sprites/pacman_mars.png         (Mars boss — loaded as marsBoss)
Sprites/lune.png                (Lune boss — loaded as luneBoss)
```

### Asteroids (Phase 8) — **loaded via ImageFiles.java lines 111, 116**
```
Astéroides/ast4.png             (Terre asteroids — loaded as terreAsteroides)
Astéroides/ast2_mars.png        (Mars asteroids — loaded as marsAsteroides)
```

### Game Over / CutsceneEnd (Phase 9) — **loaded via ImageFiles.java lines 185–187**
```
FinPartie/deathscreen.png
FinPartie/votrepartie.png
FinPartie/classement.png
```

### 🚫 Unused asset (orphan — never loaded by code)
```
Boutons/back.png                — exists in directory but never referenced
```

---

## Phase Dependency Graph

```
Phase 0: Foundation
    │
    ├──► Phase 1: Main Menu (State 0) ─────────────────────┐
    │   └─► Aventure → Phase 1.5                           │
    ├──► Phase 1.5: CutsceneStart (State 1) ────────────────┼──► Phase 3: Hangar Part 1 (State 2)
    │   └─► Arcade → Phase 7 (Direct)                     │
    │                                                        │
    ├──► Phase 2: Instructions (State 9) ───────────────────┤ (used by Menu and Options)
    ├──► Phase 3: Hangar Part 1 (State 2) ──────────────────┼──► Phase 4: Hangar Part 2
    ├──► Phase 4: Hangar Part 2 ────────────────────────────┼──► Phase 5: Launch (State 3)
    ├──► Phase 5: Launch ───────────────────────────────────┼──► Phase 7: Gameplay Part 1 (State 4)
    │   └─► Success → Phase 7                                │
    ├──► Phase 6: Options (State 8) ────────────────────────┤ (ESC from anywhere)
    ├──► Phase 7: Gameplay Part 1 ──────────────────────────┼──► Phase 8: Gameplay Part 2
    │                                                        │
    ├──► Phase 8: Gameplay Part 2 ──────────────────────────┼──► (boss killed → Phase 9)
    │                                                        │
    └──► Phase 9: Cutscenes (States 5, 8, 7) ───────────────┘
        (CutsceneMid after Terre boss, CutsceneEnd after Lune boss,
         FinPartie on death — all feed back to Menu or Launch)
```

---

## Original State Reference Table

| State | Class | Scene Name | Description |
|---|---|---|---|
| 0 | `Menu` | MenuScene | Main menu |
| 1 | `CutsceneStart` | CutsceneStartScene | Intro cutscene |
| 2 | `Hangar` | HangarScene | Rocket builder |
| 3 | `Decollage` | LaunchScene | Launch sequence |
| 4 | `FenetreJeu` | GameplayScene | Main gameplay |
| 5 | `CutsceneMid` | CutsceneMidScene | Post-boss transition |
| 6 | *(not in Game1.initStatesList)* | — | *(unused in original)* |
| 7 | `FinPartie` | GameOverScene | Death screen |
| 8 | `CutsceneEnd` | CutsceneEndScene | Final cutscene + scores |
| 9 | `Instructions` | InstructionsScene | Tutorial |

Note: `Game1.java` adds states in the order `[0, 1(FenetreJeu), 2(Hangar), 3(Decollage), 4(Options), 5(FinPartie), 6(CutsceneMid), 7(Instructions), 8(CutsceneStart), 9(CutsceneEnd)]` — but the actual `getID()` return values define the real state indices, which are what the table above shows. The `addState()` call order is just registration order, not state ID.

---

Every phase is a **working prototype** of its screen. After Phase 1, the player can start the game and interact with the menu. After Phase 2, they can read instructions. After Phase 3, they can walk into the hangar. After Phase 5, they can launch. After Phase 8, they can fight bosses. After Phase 9, the full adventure loop is playable. Each phase makes the game more complete, always using real assets.
