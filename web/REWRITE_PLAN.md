# Omega Orbital Web — Rewrite Plan

## 1. Scope

| Category | Java (original) | Web (rewrite) |
|---|---|---|
| Source files | 40 Java files | ~15 TypeScript files |
| Total lines | ~7,600 | ~5,000 |
| Assets | 103 files (~8.3 MB) | Reused as-is |
| Libraries | Slick2D, LWJGL 2.x | Phaser 3, Web Audio API |
| Framework | Java 8 / Slick2D | TypeScript / Phaser 3 (WebGL) |
| Target | Desktop (Windows) | Browser (any platform) |

**Not included in v1:**
- Gamepad / controller input (JInput)
- Linux/macOS native DLLs
- Leaderboard persistence (server-side storage needed)
- Sound effects (were not in original assets)

---

## 2. Architecture Mapping

```
┌─────────────────────┐          ┌──────────────────────────┐
│ Java (original)     │          │ Web (Phaser 3)           │
├─────────────────────┤          ├──────────────────────────┤
│ Game1 (StateBasedGame) │  →   │ Game (Phaser.Scene-based)│
│ FenetreJeu          │          │ MainScene                │
│ Menu                │          │ MenuScene                │
│ Hangar              │          │ HangarScene              │
│ Decollage           │          │ LaunchScene              │
│ Options             │          │ OptionsScene             │
│ FinPartie           │          │ GameOverScene            │
│ Cutscene*           │          │ CutsceneScene            │
│ Instructions        │          │ InstructionsScene        │
│                     │          │                          │
│ Vaisseau (ship)     │          │ Ship (Player)            │
│ Laser               │          │ Laser (GameObject)       │
│ Asteroides          │          │ Asteroid (Enemy)         │
│ Monstre / Boss*     │          │ Enemy / Boss (Enemy)     │
│ FuelTankPowerUp     │          │ FuelPickup (Item)        │
│ Background          │          │ Background (TileSprite)  │
│ Bouton              │          │ Button (Container)       │
│                     │          │                          │
│ Fusee (rocket)      │          │ RocketBuilder            │
│ Piece*              │          │ Part (data class)        │
│ Niveau*             │          │ Level (data + script)    │
│ Equations           │          │ (removed or simplified)  │
└─────────────────────┘          └──────────────────────────┘

* Multiple files per logical group
```

---

## 3. Technology Stack

| Layer | Choice | Reason |
|---|---|---|
| Language | TypeScript | Type safety, modern JS, great Phaser tooling |
| Framework | Phaser 3.70+ | Mature 2D engine, WebGL+Canvas fallback, state machine |
| Audio | Web Audio API (via Phaser) | Built into Phaser 3 |
| Storage | localStorage | Leaderboard & settings (no server needed for v1) |
| Build | Vite | Fast HMR, TypeScript out of the box, bundle optimization |
| Graphics | Phaser Graphics + Textures | Sprite rendering, same visual style as original |

---

## 4. File Structure

```
web/
├── index.html                  # Entry point
├── vite.config.ts              # Build config
├── tsconfig.json
├── package.json
├── src/
│   ├── main.ts                 # Phaser boot
│   ├── scenes/
│   │   ├── MenuScene.ts        # Main menu (state 0)
│   │   ├── HangarScene.ts      # Rocket builder (state 2)
│   │   ├── LaunchScene.ts      # Launch sequence (state 3)
│   │   ├── MainScene.ts        # Main gameplay (state 4)
│   │   ├── OptionsScene.ts     # Options (state 8)
│   │   ├── GameOverScene.ts    # Game over + leaderboard (state 7)
│   │   ├── CutsceneScene.ts    # All cutscenes (states 6, 9, 10)
│   │   └── InstructionsScene.ts # Instructions (state 9)
│   │
│   ├── entities/
│   │   ├── Ship.ts             # Vaisseau — physics, fuel, shield
│   │   ├── Laser.ts            # Laser projectiles
│   │   ├── Asteroid.ts         # Asteroids
│   │   ├── Enemy.ts            # Monstre base class
│   │   ├── Boss.ts             # Boss base class
│   │   ├── BossTerre.ts        # Terre-specific boss AI
│   │   ├── BossMars.ts         # Mars-specific boss AI
│   │   ├── BossLune.ts         # Moon boss AI
│   │   ├── MechZigZag.ts       # MechantZigZag enemy pattern
│   │   └── FuelPickup.ts       # Fuel tank power-ups
│   │
│   ├── parts/                  # Rocket builder parts
│   │   ├── Part.ts             # Base Part data class
│   │   ├── Cockpit.ts          # Cockpit piece
│   │   ├── Engine.ts           # Moteur piece
│   │   ├── Nose.ts             # Nez piece
│   │   ├── Wing.ts             # Ailerons piece
│   │   └── FuelTank.ts         # Fuel tank piece
│   │
│   ├── levels/
│   │   ├── Level.ts            # Base level config
│   │   ├── TerreLevel.ts       # Earth level
│   │   ├── MarsLevel.ts        # Mars level
│   │   └── ArcadeLevel.ts      # Arcade mode
│   │
│   ├── ui/
│   │   ├── HUD.ts              # In-game HUD (health, fuel, altitude)
│   │   ├── Button.ts           # Reusable button
│   │   └── Background.ts       # Parallax background
│   │
│   ├── data/
│   │   ├── Config.ts           # Game constants
│   │   ├── Leaderboard.ts      # localStorage leaderboard
│   │   └── RocketConfig.ts     # Part data (replaces .txt config files)
│   │
│   ├── assets/                 # Symlink or copy of parent/assets/
│   └── utils/
│       └── Vector2.ts          # Simple 2D vector helper
│
├── public/
│   └── assets/                 # Symlink to ../../assets/
│
├── README.md
└── .gitignore
```

---

## 5. Migration Strategy — Phases

### Phase 1: Foundation (Week 1) ✅ DONE
- [x] Scaffolding: Vite + TypeScript + Phaser 3 project
- [x] Asset pipeline: symlink `assets/` from parent project
- [x] Boot scene + basic scene manager
- [x] Scene navigation (menu → game → game over)
- [x] **Deliverable:** A blank window that cycles through scenes

### Phase 2: Gameplay Core (Week 2–3)
- [ ] `Ship` entity with physics (thrust, drift, bounds)
- [ ] Laser shooting (fire rate, multiple turrets)
- [ ] Asteroid spawning and movement
- [ ] Collision detection (ship vs asteroid, laser vs enemy)
- [ ] Enemy spawning patterns (Monstre base class)
- [ ] **Deliverable:** Playable main level with basic combat

### Phase 3: Enemies & Bosses (Week 4)
- [ ] `MechantZigZag` movement pattern
- [ ] Boss AI (Terre, Mars, Lune bosses)
- [ ] Boss health, attack patterns
- [ ] Fuel pickup spawning and collection
- [ ] **Deliverable:** Full enemy roster + bosses

### Phase 4: Hangar / Rocket Builder (Week 5)
- [ ] Part inventory display
- [ ] Drag-and-drop part placement on grid
- [ ] Center of mass / thrust center visualization
- [ ] Part stats (mass, thrust, aerodynamics)
- [ ] Rocket hitbox generation
- [ ] **Deliverable:** Functional rocket builder

### Phase 5: Launch Sequence (Week 6)
- [ ] Physics-based launch (gravity, fuel burn, mass reduction)
- [ ] Altitude tracking
- [ ] Explosion animation
- [ ] Level transition
- [ ] **Deliverable:** Working launch sequence

### Phase 6: UI & Polish (Week 7)
- [ ] Main menu with all buttons
- [ ] In-game HUD (health bar, fuel bar, stats panel)
- [ ] Options screen (volume, controls)
- [ ] Instructions screen
- [ ] Game over screen + leaderboard (localStorage)
- [ ] Cutscenes (still images with transitions)
- [ ] Sound effects (Web Audio API, placeholder SFX if none exist)
- [ ] **Deliverable:** Feature-complete game

### Phase 7: Optimization & Deployment (Week 8)
- [ ] Texture atlas (sprite sheet optimization)
- [ ] Asset lazy loading
- [ ] Responsive scaling (fits different screen sizes)
- [ ] Performance profiling
- [ ] Deploy to GitHub Pages or Vercel
- [ ] **Deliverable:** Shipped web game

---

## 6. Key Technical Decisions

### Phaser 3 Scene System vs Slick2D State Machine
- Slick2D uses `StateBasedGame` with `BasicGameState`
- Phaser 3 uses `Scene` objects with explicit `preload/create/update` lifecycle
- Mapping is 1:1 — each game state becomes a Scene
- `game.enterState(id)` → `this.scene.start('SceneName')`

### Physics
- Slick2D had no built-in physics — game used manual Vector2 math
- Phaser 3 has Arcade Physics (built-in) but the original uses custom physics
- **Decision:** Use manual Vector2 math (matching original) wrapped in Phaser's update loop. Phaser Arcade Physics can be added later for simpler interactions.

### Collision Detection
- Slick2D: `Rectangle.intersects()` and `Polygon.intersects()`
- Phaser: `this.physics.collide()` or `this.physics.overlap()` or manual distance checks
- **Decision:** Use Phaser's Arcade Physics for simple AABB, manual for polygon (ship)

### Input
- Slick2D: `Input.isKeyDown()`, `isMouseButtonDown()`
- Phaser: `this.input.keyboard.addKey()`, `this.input.mouse`
- **Decision:** Map W/A/S/D to Phaser keyboard input, mouse for buttons

### Assets
- Slick2D: `new Image("assets/foo.png")` — classpath resource loading
- Phaser: `this.load.image('key', 'assets/foo.png')` — preloading
- **Decision:** Preload all assets per scene during `preload()`, cache globally

### Leaderboard Persistence
- Original: writes to `config/Leaderboard.txt` on disk
- Web: `localStorage.setItem('omegaLeaderboard', JSON.stringify(data))`
- **Decision:** Use localStorage for v1. Server-side leaderboard requires backend (future).

### Config Files
- Original: `config/Moteur.txt`, `config/Ailerons.txt` — plain text part data
- Web: TypeScript data objects in `data/RocketConfig.ts`
- **Decision:** Hard-code part data as TypeScript const objects. Easier to maintain.

---

## 7. Code Comparison — Ship Physics

**Java (original):**
```java
public void update(int t) {
    calculeDerive();
    vectSpeed.add(vectAccelere);
    vectSpeed.add(vectDerive);
    vectPos.add(vectSpeed);
    ajustePos(); // clamp to screen bounds
}

public void throttleUp() {
    if (fuelRestant > 0 && vectPos.y > 0) {
        vectAccelere.y -= 0.0005;
    }
}
```

**TypeScript (target):**
```typescript
update(dt: number): void {
    this.drift();
    this.velocity.add(this.acceleration);
    this.velocity.add(this.driftVec);
    this.position.add(this.velocity);
    this.clampPosition();
}

throttleUp(): void {
    if (this.fuel > 0 && this.y > 0) {
        this.acceleration.y -= 0.0005;
    }
}
```

The physics logic is nearly identical — just different syntax. The main work is porting the game logic, not redesigning it.

---

## 8. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Phaser learning curve | Low | Medium | Phaser docs are excellent; 2D sprite rendering is straightforward |
| Performance on low-end devices | Medium | Low | Phaser WebGL is fast; fallback to Canvas |
| Touch support needed | Low | Low | Desktop-first; can add touch later |
| Asset loading failures | Low | Low | Preload scenes; verify all paths |
| Leaderboard needs server | Medium | Low | localStorage for v1; plan REST API for v2 |
| Original game balance unclear | Low | Low | Replicate original values; iterate after baseline works |

---

## 9. Not in Scope (v2+)

- Multiplayer / online leaderboard
- Touch/mobile support
- Procedural level generation
- New assets / art overhaul
- Sound effects / music
- Save/load game state
- Modding support
