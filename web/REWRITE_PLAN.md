# Omega Orbital Web — Incremental Rewrite Plan

## Core Philosophy

**Build everything from the real assets, from step one.** Each phase produces a playable mimic of a specific game screen. We advance scene by scene in the order the player encounters them, using the original PNGs, button hitboxes, and visual layout to make each prototype look and behave like the original game.

Every step uses `console.log` for actions that will be implemented later — navigation goes to "TODO", mouse clicks log their intent, and game mechanics are stubbed. But the **visual layer is always real**: original backgrounds, buttons, HUD elements, and assets are placed at their correct positions and rendered correctly.

---

## Window Dimensions

**750×800** (from `Main.java` line 23: `appgc.setDisplayMode(750, 800, false)`)

**Layout structure:**
- **Left area (playable):** x=0 to x=550 (width 550)
- **Right area (HUD panel):** x=550 to x=750 (width 200)
- **Top:** y=0
- **Bottom:** y=800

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

State 5: CutsceneMid ← triggered after killing Terre boss, advances to Mars level
State 6: CutsceneEnd ← final cutscene with scores (after Lune boss)
State 7: FinPartie ← death screen (player dies during gameplay)
State 8: Options (pause menu) ← accessible from Hangar, Décollage, Gameplay, Instructions (ESC)
```

Full adventure flow:
```
Menu → CutsceneStart → Hangar → Décollage → Gameplay → (boss fight) → CutsceneMid → Décollage → Gameplay → (boss fight) → CutsceneEnd → Menu
```

---

## Phase 0: Foundation & Main Menu (State 0) — "Project Setup + The First Impression"

**Goal:** Scaffold the entire Vite + Phaser 3 project (boot scene, asset pipeline, config, scene manager) **and** use it to build the exact original main menu with all four buttons in their correct positions. The player starts the game and sees the real menu — clicking logs intent and transitions to a placeholder.

### Step 0a — Project Foundation

- [x] Scaffolding: Vite + TypeScript + Phaser 3 project
- [x] Asset pipeline: symlink `assets/` from parent project
- [x] Asset loading: create an `AssetRegistry` that maps original image paths to Phaser texture keys
- [x] Boot scene + basic scene manager that can switch between named scenes
- [x] Global config: resolution **750×800** (matches original), scene registry
- [x] Data sharing: `GameStore` singleton (ship config, game mode) + `localStorage` leaderboard stub

### Step 0b — Main Menu (State 0)

**Window: 750×800**
**Layout:** `porteGauche(0,0, 100×800)` + `bg(100,0, 550×800)` + `porteDroite(650,0, 100×800)` = 750px wide

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Background | `MenuPrincipal/MenuPrincipalBackground.png` | (100, 0) | 550×800 | Menu.java line 99 |
| Left door | `MenuPrincipal/porteGauche.png` | (0, 0) | 100×800 | Menu.java line 100 |
| Right door | `MenuPrincipal/porteDroite.png` | (650, 0) | 100×800 | Menu.java line 101 |
| **Aventure Spatiale button** | `MenuPrincipal/btnMenuAventureSpatiale.png` | (180, 300) | 391×72 | Menu.java line 76 |
| **Arcade button** | `MenuPrincipal/btnMenuArcade.png` | (180, 420) | 391×72 | Menu.java line 79 |
| **Instructions button** | `MenuPrincipal/btnMenuInstructions.png` | (180, 540) | 391×72 | Menu.java line 82 |
| **Quit button** | `MenuPrincipal/btnMenuQuitter.png` | (180, 660) | 391×72 | Menu.java line 85 |

### Implementation notes:
- Button hover: Phaser `setInteractive()` + `on('pointerover')` / `('pointerout')` swap texture
- The original uses `Bouton` class with `Image` + `Rectangle` hitbox. In Phaser, this becomes a `container` with a `graphic` (for hover highlight) + `sprite` (for the button image), set to `setInteractive()` with the hitbox region matching the original Rectangle.
- All 4 button coordinates come directly from `Menu.java` lines 76–85.
- **Note on filenames:** The `boutonmenu_A_t.png` / `boutonmenu_A_f.png` etc. files exist in the directory but are **never loaded by the original code**. The code uses `btnMenuAventureSpatiale.png`, `btnMenuArcade.png`, `btnMenuInstructions.png`, and `btnMenuQuitter.png` (all loaded via `ImageFiles.java` lines 124–127).

**Deliverable:** A working Vite/Phaser project that boots into the main menu — looks exactly like the original screenshot. Player can see the menu, hover buttons, click them (logs the action), and switch scenes.

---

## Phase 1: CutsceneStart (State 1) — "The Briefing"

**Goal:** The intro cutscene that plays after choosing "Aventure Spatiale". Shows the story text with a "Next" button.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneStart.png` | (0, 0) | Full-screen | CutsceneStart.java line 52 |
| **Next button** | `Instructions/flecheNext.png` | (655, 715) | 56×42 | CutsceneStart.java line 40 |

### Implementation notes:
- ENTER key also advances (line 77)
- After pressing Next → `game.enterState(2)` → HangarScene

**Deliverable:** Intro cutscene with the story text and Next button.

---

## Phase 2: Instructions (State 9) — "The Tutorial"

**Goal:** 3-page instruction manual with navigation. Exact visual match.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| **Page 1** | `Instructions/instructions1.png` | (0, 0) | Full-screen | Instructions.java line 74 |
| **Page 2** | `Instructions/instructions2.png` | (0, 0) | Full-screen | Instructions.java line 79 |
| **Page 3** | `Instructions/instructions3.png` | (0, 0) | Full-screen | Instructions.java line 84 |
| **Next button** | `Instructions/flecheNext.png` | (690, 750) | 56×42 | Instructions.java line 51 |
| **Previous button** | `Instructions/flechePrevious.png` | (630, 750) | 56×42 | Instructions.java line 54 |
| **Exit button** | `Instructions/boutonSortir.png` | (645, 700) | 90×44 | Instructions.java line 57 |

### Implementation notes:
- `page` variable: 1, 2, or 3 (Instructions.java line 23)
- Page 1 shows only "Next". Page 2 shows both. Page 3 shows only "Previous". (lines 128–132)
- ESC key → return to last state
- `btnSortir` is rendered on ALL pages (line 90)

**Deliverable:** 3-page instruction manual with forward/back/exit navigation.

---

## Phase 3: Hangar — Part 1 (State 2) — "The Build View"

**Goal:** The hangar screen with background, message box, and the basic grid. No part placement yet — just the empty hangar that looks correct.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Background | `Hangar/hangar_bg.png` | (0, 0) | Full-screen | Hangar.java line 122 |
| Message box | `Hangar/message.png` | (40, 30) | — | Hangar.java line 123 |
| Centre de masse marker | `Hangar/centreRed.png` | Calculated (center) | — | Hangar.java line 130 |
| Centre de poussée marker | `Hangar/centreGreen.png` | Calculated (center) | — | Hangar.java line 132 |
| HUD contour | `HUD/contour.png` | (550, 0) | — | Hangar.java line 136 |
| **Nez tab** | `Boutons/ToggleNez.png` | (585, 70) | 134×34 | Hangar.java line 533 |
| **Ailerons tab** | `Boutons/ToggleAilerons.png` | (585, 115) | 134×34 | Hangar.java line 534 |
| **Réservoirs tab** | `Boutons/ToggleTank.png` | (585, 160) | 134×34 | Hangar.java line 536 |
| **Moteurs tab** | `Boutons/ToggleMoteurs.png` | (585, 200) | 134×34 | Hangar.java line 535 |
| **Autre tab** | `Boutons/ToggleAutre.png` | (585, 240) | 134×34 | Hangar.java line 538 |
| **Trash** | `Boutons/trashCanBONNE.png` | (580, 720) | 50×62 | Hangar.java line 528 |
| **Options (gear)** | `Boutons/OptionsHg.png` | (650, 720) | 60×65 | Hangar.java line 537 |
| **Launch button** | `Hangar/boutonDecollage.png` | (460, 750) | 80×42 | Hangar.java line 539 |
| **Arrow Up** | `Boutons/flecheHaut.png` | (50, 130) | 42×56 | Hangar.java line 530 |
| **Arrow Down** | `Boutons/flecheBas.png` | (50, 210) | 42×56 | Hangar.java line 529 |
| **Arrow Left** | `Boutons/flecheGauche.png` | (5, 175) | 56×42 | Hangar.java line 531 |
| **Arrow Right** | `Boutons/flecheDroite.png` | (80, 175) | 56×42 | Hangar.java line 532 |

### Implementation notes:
- The original loads part data from `config/Moteur.txt`, `config/Ailerons.txt`, etc.
- **Cockpit pre-placed:** (260, 360), hitbox 75×75 (Hangar.java line 637)
- `ENTREE/ENTER` key → log and navigate to launch (line 222)
- `ESC` key → navigate to OptionsScene (line 228)
- `0` key → reset, keep cockpit only (line 233)
- Arrow keys + WASD → move placed ship pieces (lines 251–261)

**Deliverable:** Empty hangar that looks correct. Cockpit is visible. All UI buttons are in place. Keyboard/mouse events are captured and logged.

---

## Phase 4: Hangar — Part 2 (State 2) — "Drag & Drop Parts"

**Goal:** Full part placement system. Click a part tab → see parts on the right → drag a part onto the grid → it snaps to the grid.

### Part sprites (right-side panel, one per type):

**Nez (nose cones)** — 12 directional variants across 3 colors:
| Variant | Up (U) | Down (D) | Left (G) | Right (B) |
|---|---|---|---|---|
| **Bleu** | `Pieces/Nez/nezBleuU.png` | `nezBleuD.png` | `nezBleuG.png` | `nezBleuB.png` |
| **Rouge** | `Pieces/Nez/nezRougeU.png` | `nezRougeD.png` | `nezRougeG.png` | `nezRougeB.png` |
| **Vert** | `Pieces/Nez/nezVertU.png` | `nezVertD.png` | `nezVertG.png` | `nezVertB.png` |

- Default blue nose: `nezBleuU.png` (loaded as `pieceNezBleu`, ImageFiles.java line 149)
- Default shooting nose: `nezVertU.png` as `pieceNezShoot` (line 154)
- **Panel position:** x=600, y starting at 325, 78px apart (Hangar.java line 291)

**Ailerons (fins)** — 6 variants:
| Name | File |
|---|---|
| Durid (center pair) | `Pieces/ailesDurid.png` |
| Durid Droite (right) | `Pieces/ailesDuridD.png` |
| Durid Gauche (left) | `Pieces/ailesDuridG.png` |
| Wow (center pair) | `Pieces/ailesWow.png` |
| Wow Droite (right) | `Pieces/ailesWowD.png` |
| Wow Gauche (left) | `Pieces/ailesWowG.png` |

**Réservoirs (fuel tanks)** — 2 variants:
| Name | File |
|---|---|
| Bleu (default) | `Pieces/corpsBleu.png` (loaded as `pieceFuelTankBleu`, ImageFiles.java line 148) |
| Vert | `Pieces/corpsVert.png` |

**Moteurs (engines)** — 3 variants:
| Name | File |
|---|---|
| Pink (default) | `Pieces/moteurPink.png` (loaded as `pieceMoteurRose`, line 152) |
| Noel | `Pieces/moteurNoel.png` |
| Noel Old | `Pieces/moteurNoelOLD.png` |

**Autre (structures)** — 3 variants:
| Name | File |
|---|---|
| Structure 1 | `Pieces/structure1.png` |
| Structure 2 | `Pieces/structure2.png` |
| Empty hole | `Pieces/trouVide.png` (loaded as `pieceVide`, line 153) |

**Cockpit** — 1 variant: `Pieces/cockpit.png` (loaded as `pieceCockpit`, line 147)

### Behavior (from Hangar.java):
- Click tab → show that category's parts on right panel (75×75 each, 78px apart at x=600)
- Click part → create draggable copy
- Right-click (button 1) → show piece preview/vignette at mouse position (lines 397–412)
- Drop on empty grid cell → check adjacency rules → if valid, place it
- Drop overlapping another piece → reject
- Dragging placed piece → remove, drag, drop again
- `isConnected()` check: all pieces must form connected graph from cockpit (BFS, line 475)
- After placing, recalculate centre de masse and centre de poussée

**Grid system:** 75×75 pixel grid, pieces snap to grid coordinates.

---

## Phase 5: Launch Sequence (State 3) — "Prêt à Décoller"

**Goal:** The launch pad screen with the built rocket, stats panel, and the ability to launch (or crash).

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Background | `Decollage/launch_bg.png` (Terre) or `launch_bg_Mars.png` | (0, 0) | Full-screen | Decollage.java line 83 |
| HUD contour | `HUD/contour.png` | (550, 0) | — | Decollage.java line 81 |
| Launch popup | `Decollage/MessageNoob.png` | (86, 100) | — | Decollage.java line 136 |
| **Launch button** | `Decollage/boutonDecoller.png` | (578, 350) | 146×171 | Decollage.java line 62 |
| **Options (gear)** | `Boutons/Options.png` | (510, 0) | 37×40 | Decollage.java line 59 |
| Explosion | `Decollage/Explosion.gif` | Centered on ship | — | Decollage.java line 137 |

### Ship position:
- **Starting:** (250, 500) — Decollage.java line 67
- **Success threshold:** y ≤ -200 → go to Gameplay (line 159)
- **Crash line:** y ≥ 600 → crash (line 295)

### Stats panel text positions (Decollage.java):
```
x=560, y=125: "Poussée totale: "
x=565, y=145: [thrust value]
x=560, y=165: "Isp total: "
x=565, y=185: [Isp value]
x=560, y=205: "Fuel total: "
x=565, y=225: [fuel value]
x=560, y=245: "Débit massique max.: "
x=565, y=265: [max mass flow]
x=560, y=455: "Rapport poussée-masse: "
x=565, y=475: [ratio]
x=560, y=495: "Gravité: "
x=565, y=515: [gravity]
x=560, y=570: "Votre vaisseau est prêt à décoller." (green) / "risque de s'écraser." (yellow) / "va s'écraser." (red)
x=560, y=590: (second line of status)
x=565, y=645: "Poussée: "
x=570, y=665: [throttle %]
x=565, y=695: "Fuel restant: "
x=570, y=715: [remaining fuel]
x=565, y=735: "Masse restante: "
x=570, y=755: [remaining mass]
```

### Controls:
- `ENTER` / `SPACE` / click "Décoller" → start launch (lines 242–244, 284–286)
- W/UP → increase throttle (%), S/DOWN → decrease (lines 254–263)
- `ESC` → OptionsScene (lines 233–239)

**Deliverable:** Launch screen with stats, throttle control, working launch/crash logic.

---

## Phase 6: Options (State 8) — "Pause Menu"

**Goal:** The pause/options screen with all navigation options.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Background | `Options/backgroundOptions.png` | (0, 0) | Full-screen | Options.java line 69 |
| **Reprendre** | `Options/btnReprendre.png` | (250, 125) | 250×100 | Options.java line 43 |
| **Retour Menu** | `Options/btnRetourMenu.png` | (250, 275) | 250×100 | Options.java line 46 |
| **Retour Hangar** | `Options/btnRetourHangar.png` | (250, 425) | 250×100 | Options.java line 49 |
| **Retour Hangar (grayed)** | `Options/btnRetourHangarGrayed.png` | (250, 425) | 250×100 | Options.java line 52 |
| **Instructions** | `Options/btnInstructions.png` | (250, 575) | 250×100 | Options.java line 55 |

### Behavior:
- `ESC` → return to last state (Options.java line 110)
- `isTerre` flag: if true, "Retour Hangar" is active (normal button); if false, show grayed button and disable

---

## Phase 7: Gameplay — Part 1 (State 4) — "The Core Loop"

**Goal:** The main gameplay scene. Ship in space, HUD working, basic movement and shooting. No enemies yet.

### Window layout (FenetreJeu.java):
- **Playable area:** x=0 to x=550
- **HUD panel:** x=550 to x=750
- **Ship starting position:** (250, 880) — FenetreJeu.java line 40 (below the 800px screen, rises up)

### Assets:

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Space background | `Sprites/backgroundSeamless.jpg` | (0, 0) | 550×800 | Background.java line 9 |
| Ship | Composed from pieces | (250, 880) | — | FenetreJeu.java line 40 |
| HUD contour | `HUD/contour.png` | (550, 0) | — | FenetreJeu.java line 114 |
| Life bar bg | `HUD/barvie.png` | (568, 455) | — | FenetreJeu.java line 125 |
| Life bar fill | `HUD/vie.png` | (588, 492) | — | FenetreJeu.java line 122 |
| Fuel bar bg | `HUD/gage.png` | (643, 496) | — | FenetreJeu.java line 130 |
| Fuel bar fill | `HUD/fuel.png` | (650, 502) | — | FenetreJeu.java line 127 |
| Shield (empty) | `HUD/shield.png` | (612, 647) | — | FenetreJeu.java line 119 |
| Shield (active) | `HUD/shieldUP.png` | (612, 647) | — | FenetreJeu.java line 117 |
| Options (gear) | `Boutons/Options.png` | (510, 0) | 37×40 | FenetreJeu.java line 83 |

### HUD text positions (FenetreJeu.java lines 132–148):
```
"Altitude: "           → (555, 75),  value → (560, 95)
"Astéroides detruits:" → (555, 115), value → (560, 135)
"Monstres tués: "      → (555, 155), value → (560, 175)
"Accélération: "       → (555, 195), value → (560, 215)
"Vitesse coté: "       → (555, 235), value → (560, 255)
"Vitesse haut: "       → (555, 275), value → (560, 295)
```

### Ship physics (Vaisseau.java):
- Width/Height bounds: WIDTH=550, HEIGHT=800 (Vaisseau.java line 20)
- Boundaries: left x=0, right x=550-width, top y=0, bottom y=800-height (line 95–100)
- Fire rate: 30 ticks (line 21)
- Shield cooldown: 654 ticks (line 21)
- Max life: 100 (line 22)

### Controls:
- W/UP → throttle up (throttleUp, line 116)
- S/DOWN → throttle down (throttleDown, line 128)
- A/LEFT → move left (moveLeft, line 154)
- D/RIGHT → move right (moveRight, line 141)
- SPACE or left mouse → fire lasers (tireLasers, line 242)
- ESC → OptionsScene (FenetreJeu.java lines 282–288)

### Background scrolling (Background.java):
- 4-way tiling: background tiles in all 4 directions based on ship horizontal speed
- `bougeCote(speed)`: shifts the seamless background horizontally

---

## Phase 8: Gameplay — Part 2 (State 4) — "Enemies & Asteroids"

### Assets:

| Element | Asset | Source |
|---|---|---|
| Asteroids (Terre) | `Astéroides/ast4.png` | terreAsteroides |
| Asteroids (Mars) | `Astéroides/ast2_mars.png` | marsAsteroides |
| Enemies (Terre) | `Sprites/monstre.png` | terreMonstres |
| Enemies (Mars) | `Sprites/monstre_mars.png` | marsMonstres |
| Boss (Terre) | `Sprites/pacman.png` | terreBoss |
| Boss (Mars) | `Sprites/pacman_mars.png` | marsBoss |
| Boss (Lune) | `Sprites/lune.png` | luneBoss |
| Fuel pickups | `Sprites/fuelTank.png` | fuelTank |
| Lasers (red) | `Sprites/redLaser.png` | laserRouge |
| Lasers (green) | `Sprites/greenLaser.png` | laserVert |
| Lasers (green side) | `Sprites/greenLaserTurnt.png` | laserVertCote |

### Enemy behaviors:
- **Asteroids:** spawn at random x (0–495), constant downward speed (400), removed when y > 810 (FenetreJeu.java lines 300–310)
- **Enemies:** spawn patterns vary by level, removed when y > 810 (lines 312–323)
- **Fuel pickups:** very rare spawn (2500 fuel), removed on collection or y > 810 (lines 325–333)
- **Lasers:** removed when off-screen (y < -10, y > 820, x > 560, x < -10) (lines 334–341)

### Collision damage (FenetreJeu.java detecteCollisionVaisseau):
| Collision | Damage |
|---|---|
| Ship ↔ Asteroid | -0.2 HP, asteroid destroyed |
| Ship ↔ Enemy | -0.05 HP, enemy destroyed |
| Ship ↔ Boss | -0.5 HP |
| Ship ↔ Laser (enemy) | -0.1 HP, laser destroyed |
| Ship ↔ Fuel pickup | +2500 fuel (capped at max) |

### Boss progression:
1. Kill Terre boss → **CutsceneMid** → Mars level
2. Kill Mars boss → **CutsceneMid** → returns to Mars level (loop)
3. Kill Lune boss (at 384400km) → **CutsceneEnd** → Game Over → Menu

---

## Phase 9: Cutscenes & Scores — "Story Beats"

### CutsceneMid (State 5) — "Post-Boss Transition"

Triggered after killing the Terre boss.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneMid.png` | (0, 0) | Full-screen | CutsceneMid.java line 54 |
| **Next button** | `Instructions/flecheNext.png` | (665, 710) | 56×42 | CutsceneMid.java line 42 |

- ENTER key also advances (line 79)
- After pressing Next: increments level ID (`setIDniveau(IDniveau + 1)`), creates new Decollage → launch for next level

### CutsceneEnd (State 6) — "Mission Complete"

Shown after killing the Lune boss and reaching the end.

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Cutscene image | `Cutscenes/cutsceneEnd.png` | (0, 0) | Full-screen | CutsceneEnd.java line 57 |
| "Votre partie" label | `FinPartie/votrepartie.png` | (10, 405) | — | CutsceneEnd.java line 61 |
| "Classement" label | `FinPartie/classement.png` | (360, 405) | — | CutsceneEnd.java line 60 |
| **Menu button** | `Options/btnRetourMenu.png` | (250, 675) | 250×100 | CutsceneEnd.java line 45 |

### FinPartie (State 7) — "Game Over" (Death screen)

Shown when player dies during gameplay (life ≤ 0).

| Element | Asset | Position | Size | Source |
|---|---|---|---|---|
| Background | `FinPartie/deathscreen.png` | (0, 0) | — | FinPartie.java line 67 |
| "Votre partie" label | `FinPartie/votrepartie.png` | (10, 400) | — | FinPartie.java line 69 |
| "Classement" label | `FinPartie/classement.png` | (360, 400) | — | FinPartie.java line 68 |
| **Return button** | `Options/btnRetourMenu.png` | (250, 700) | 250×100 | FinPartie.java line 72 |

### Stats displayed (y-offsets from label positions):
```
Votre partie:                    Classement:
Altitude:     [current] km (y+100) Altitude:     [best] km (y+100)
Astéroides détruits: [current]    Astéroides détruits: [best]
Monstres tués:  [current]         Monstres tués:  [best]
```
- **CutsceneEnd:** labels at y=405, stats at y=505/535/565, divider line (357,415) to (357,615)
- **FinPartie:** labels at y=400, stats at y=500/530/560, divider line (357,410) to (357,610)
- Leaderboard: reads/writes `config/Leaderboard.txt` → Web: use `localStorage`

---

## Phase 10: Polish

| Element | Asset | Source |
|---|---|---|
| **Explosion animation** | `Decollage/Explosion.gif` | Decollage.java |

### Polish items:
- Button hover effects (extend to all scenes)
- Smooth transitions between scenes (fade)
- Seamless background scrolling (Background.java 4-way tiling)
- Sound placeholders (Web Audio API)

---

## Asset Inventory (verified against ImageFiles.java)

### Menu (State 0) — `ImageFiles.java lines 120–129`
```
MenuPrincipal/MenuPrincipalBackground.png
MenuPrincipal/porteGauche.png
MenuPrincipal/porteDroite.png
MenuPrincipal/btnMenuAventureSpatiale.png
MenuPrincipal/btnMenuArcade.png
MenuPrincipal/btnMenuInstructions.png
MenuPrincipal/btnMenuQuitter.png
```

### Cutscenes (States 1, 5, 6) — `ImageFiles.java lines 189–193`
```
Cutscenes/cutsceneStart.png   (State 1)
Cutscenes/cutsceneMid.png     (State 5)
Cutscenes/cutsceneEnd.png     (State 6)
```

### Instructions (State 9) — `ImageFiles.java lines 195–200`
```
Instructions/instructions1.png
Instructions/instructions2.png
Instructions/instructions3.png
Instructions/flecheNext.png
Instructions/flechePrevious.png
Instructions/boutonSortir.png
```

### Hangar (State 2) — `ImageFiles.java lines 131–145, 174–175`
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

### Hangar Parts — `ImageFiles.java lines 147–154`
```
Pieces/cockpit.png            (pieceCockpit)
Pieces/corpsBleu.png          (pieceFuelTankBleu)
Pieces/moteurPink.png         (pieceMoteurRose)
Pieces/trouVide.png           (pieceVide)
Pieces/Nez/nezBleuU.png       (pieceNezBleu)
Pieces/Nez/nezVertU.png       (pieceNezShoot)
Pieces/ailesDuridD.png        (pieceAileronDuridDroite)
Pieces/ailesDuridG.png        (pieceAileronDuridGauche)
```

### Launch (State 3) — `ImageFiles.java lines 109–119, 162–163`
```
Decollage/launch_bg.png       (terreBackground)
Decollage/launch_bg_Mars.png  (marsBackground)
Decollage/boutonDecoller.png  (btnDecoller)
Decollage/MessageNoob.png     (popupDecollage)
Decollage/Explosion.gif       (explosion)
```

### HUD — `ImageFiles.java lines 164–170`
```
HUD/contour.png               (hudContour)
HUD/vie.png                   (hudVie/hubVie)
HUD/shield.png                (hudShield/hubShield)
HUD/shieldUP.png              (hubShieldUp)
HUD/barvie.png                (hudBarreVie)
HUD/gage.png                  (hudBarreFuel)
HUD/fuel.png                  (hudFuel)
```

### Options (State 8) — `ImageFiles.java lines 177–184`
```
Options/backgroundOptions.png
Options/btnReprendre.png
Options/btnRetourMenu.png
Options/btnRetourHangar.png
Options/btnRetourHangarGrayed.png
Options/btnInstructions.png
Boutons/Options.png           (btnOptions)
Boutons/OptionsHg.png         (btnOptionsHg)
```

### Sprites — `ImageFiles.java lines 109–118, 156–158, 172`
```
Sprites/backgroundSeamless.jpg  (gameBackground)
Sprites/redLaser.png            (laserRouge)
Sprites/greenLaser.png          (laserVert)
Sprites/greenLaserTurnt.png     (laserVertCote)
Sprites/fuelTank.png            (fuelTank)
Sprites/monstre.png             (terreMonstres)
Sprites/monstre_mars.png        (marsMonstres)
Sprites/pacman.png              (terreBoss)
Sprites/pacman_mars.png         (marsBoss)
Sprites/lune.png                (luneBoss)
```

### Asteroids — `ImageFiles.java lines 111, 116`
```
Astéroides/ast4.png             (terreAsteroides)
Astéroides/ast2_mars.png        (marsAsteroides)
```

### Game Over / CutsceneEnd (States 7, 6) — `ImageFiles.java lines 185–187`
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
    │   └─► Aventure → Phase 2: CutsceneStart               │
    ├──► Phase 2: CutsceneStart (State 1) ──────────────────┼──► Phase 3: Hangar
    │   └─► Arcade → Phase 7 (Direct)                     │
    │                                                        │
    ├──► Phase 4: Instructions (State 9) ───────────────────┤ (used by Menu and Options)
    ├──► Phase 3: Hangar (State 2) ─────────────────────────┼──► Phase 5: Launch (State 3)
    ├──► Phase 5: Launch ───────────────────────────────────┼──► Phase 7: Gameplay (State 4)
    │   └─► Success → Phase 7                                │
    ├──► Phase 6: Options (State 8) ────────────────────────┤ (ESC from anywhere)
    ├──► Phase 7: Gameplay (State 4) ───────────────────────┼──► (boss killed → Phase 8)
    │                                                        │
    └──► Phase 8: Cutscenes & Scores (States 5, 6, 7) ──────┘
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
| 6 | `CutsceneEnd` | CutsceneEndScene | Final cutscene + scores |
| 7 | `FinPartie` | GameOverScene | Death screen |
| 8 | `Options` | OptionsScene | Pause menu |
| 9 | `Instructions` | InstructionsScene | Tutorial |

---

Every phase is a **working prototype** of its screen. After Phase 0, the player can start the game and interact with the menu. After Phase 2, they can read instructions. After Phase 3, they can walk into the hangar. After Phase 5, they can launch. After Phase 7, they can fight enemies. After Phase 8, the full adventure loop is playable. Each phase makes the game more complete, always using real assets.

---

## Learnings & Gotchas

### Phaser Scale Mode
- `Phaser.Scale.FIT` resizes the canvas to fit the browser window — use `Phaser.Scale.NONE` to lock to the configured resolution (750×800).
- Always verify dimensions in the browser after config changes — dev server may serve a stale build.

### Phaser vs Slick2D Origin — Critical
- **Phaser sprites default to center origin `(0.5, 0.5)`.** Slick2D draws from top-left `(0, 0)`.
- This means **every sprite that uses original game coordinates must call `setOrigin(0, 0)`**, or it will be shifted by half its image dimensions.
- Verified: Phaser and Slick2D use the same convention (width first, height second) — they are NOT inverted.
- Affected scenes: MenuScene (buttons), and all future scenes placing sprites using original coordinates. **Apply `setOrigin(0, 0)` to every sprite that references a position from the original Java code.**
- Background images and full-screen elements that use `(0, 0)` origin explicitly are safe; it's positioned elements that are at risk.

### Build Cache
- After making code changes, always reload the browser page — the dev server may serve a cached version of a previous build.
