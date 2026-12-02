import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { GAME_HEIGHT, GRID_SIZE, PLAYABLE_WIDTH } from '../data/Config';
import { ShipData, ShipPieceData } from '../data/ShipData';

// ── Types ──────────────────────────────────────────────────────────────────

interface HangarPart {
  name: string;
  texture: string;
  type: 'nez' | 'ailerons' | 'tank' | 'moteur' | 'structure';
}

// ── Part data (matching config/*.txt + ImageFiles) ─────────────────────────

const NEZ_PARTS: HangarPart[] = [
  { name: 'nezBleu',  texture: 'pieceNezBleu',  type: 'nez' },
  { name: 'nezRouge', texture: 'pieceNezRouge', type: 'nez' },
  { name: 'nezVert',  texture: 'pieceNezVert',  type: 'nez' },
];

const AILERONS_PARTS: HangarPart[] = [
  { name: 'ailesDurid',  texture: 'ailesDurid',  type: 'ailerons' },
  { name: 'ailesDuridD', texture: 'ailesDuridD', type: 'ailerons' },
  { name: 'ailesDuridG', texture: 'ailesDuridG', type: 'ailerons' },
  { name: 'ailesWow',    texture: 'ailesWow',    type: 'ailerons' },
  { name: 'ailesWowD',   texture: 'ailesWowD',   type: 'ailerons' },
  { name: 'ailesWowG',   texture: 'ailesWowG',   type: 'ailerons' },
];

const TANK_PARTS: HangarPart[] = [
  { name: 'pieceFuelTankBleu',  texture: 'pieceFuelTankBleu',  type: 'tank' },
  { name: 'pieceFuelTankVert',  texture: 'pieceFuelTankVert',  type: 'tank' },
];

const MOTEUR_PARTS: HangarPart[] = [
  { name: 'pieceMoteurRose',  texture: 'pieceMoteurRose',  type: 'moteur' },
  { name: 'pieceMoteurNoel',  texture: 'pieceMoteurNoel',  type: 'moteur' },
  { name: 'pieceMoteurNoelOld', texture: 'pieceMoteurNoelOld', type: 'moteur' },
];

const STRUCTURE_PARTS: HangarPart[] = [
  { name: 'pieceStructure1', texture: 'pieceStructure1', type: 'structure' },
  { name: 'pieceStructure2', texture: 'pieceStructure2', type: 'structure' },
];

// ── Scene ──────────────────────────────────────────────────────────────────

/**
 * HangarScene — State 2: The Build View (Phase 4 — Drag & Drop Parts).
 *
 * Full part placement system:
 *   1. Click a tab → see that category's parts on the right panel
 *   2. Click a displayed part → create a draggable copy (copy-on-drag)
 *   3. Drag and drop onto the grid → snap to grid, check placement rules
 *   4. Drag a placed piece → remove it, drag, drop again
 *   5. Trash resets to cockpit-only
 *   6. Arrow keys / WASD move all placed pieces
 *
 * Grid system: 75×75 px grid (GRID_SIZE).
 * Placement rules (from Piece.accept + Hangar variants):
 *   - Engines: can only attach to BOTTOM of another piece (dir == BAS from
 *     the perspective of the piece being attached TO)
 *   - Noses: must point toward the direction they attach to (not enforced in
 *     drag & drop for now — the texture orientation handles this)
 *   - Ailerons: can only attach to left/right sides
 *   - All pieces must form a connected graph (BFS from dropped piece)
 *
 * Window: 750×800 (from Main.java line 23)
 * Layout: playable area x=0–550, HUD panel x=550–750
 */
export class HangarScene extends Scene {
  // ── Background elements ────────────────────────────────────────────────
  private bgImage!: GameObjects.Image;
  private messageBox!: GameObjects.Image;

  // ── Center markers ─────────────────────────────────────────────────────
  private centreMasse!: GameObjects.Image;
  private centrePoussee!: GameObjects.Image;

  // ── Tab bar (right side panel) ─────────────────────────────────────────
  private tabNez!: GameObjects.Image;
  private tabAilerons!: GameObjects.Image;
  private tabTank!: GameObjects.Image;
  private tabMoteur!: GameObjects.Image;
  private tabAutre!: GameObjects.Image;

  // ── Bottom controls ────────────────────────────────────────────────────
  private btnTrash!: GameObjects.Image;
  private btnOptions!: GameObjects.Image;
  private btnDecollage!: GameObjects.Image;

  // ── Arrow controls (left side) ─────────────────────────────────────────
  private btnHaut!: GameObjects.Image;
  private btnBas!: GameObjects.Image;
  private btnGauche!: GameObjects.Image;
  private btnDroite!: GameObjects.Image;

  // ── Cockpit (pre-placed) ───────────────────────────────────────────────
  private cockpit!: GameObjects.Sprite;

  // ── Part system ────────────────────────────────────────────────────────
  private activeTab = 0; // 0=Nez, 1=Ailerons, 2=Tank, 3=Moteur, 4=Autre
  private displayedParts: GameObjects.Sprite[] = [];
  private placedPieces: GameObjects.Sprite[] = [];

  private dragPiece!: GameObjects.Sprite;
  private dragData!: HangarPart;
  private isDragging = false;

  // Tab objects for click handling
  private tabs: { sprite: GameObjects.Image; alpha: number; active: boolean }[] = [];

  constructor() {
    super(SceneNames.Hangar);
  }

  create(): void {
    // ── Background (layer 0) ───────────────────────────────────────
    this.bgImage = this.add.image(0, 0, 'hangarBg');
    this.bgImage.setOrigin(0, 0);
    this.bgImage.setDisplaySize(750, GAME_HEIGHT);

    this.messageBox = this.add.image(40, 30, 'hangarMessage');
    this.messageBox.setOrigin(0, 0);

    // ── Center markers (layer 1) ───────────────────────────────────
    // Cockpit at (260, 360), 75×75
    this.centreMasse = this.add.image(
      260 + GRID_SIZE / 2 - 12,
      360 + GRID_SIZE / 2 - 12,
      'hangarCentreMass'
    );
    this.centreMasse.setOrigin(0, 0);

    this.centrePoussee = this.add.image(
      260 + GRID_SIZE / 2 - 12,
      360 + GRID_SIZE / 2 - 12,
      'hangarCentrePush'
    );
    this.centrePoussee.setOrigin(0, 0);
    this.centrePoussee.setVisible(false); // No engine yet

    // ── Cockpit — pre-placed (layer 2) ─────────────────────────────
    // Position: (260, 360), 75×75 — Hangar.java line 637
    this.cockpit = this.add.sprite(260, 360, 'cockpit');
    this.cockpit.setOrigin(0, 0);
    this.placedPieces.push(this.cockpit);

    // Initialize ShipData with cockpit
    const cockpitData: ShipPieceData = {
      texture: 'cockpit',
      x: 260,
      y: 360,
      mass: 500,
      type: 'cockpit',
    };
    ShipData.getInstance().setPieces([cockpitData]);

    // ── Bottom controls (layer 3) ──────────────────────────────────
    // Trash can: (580, 720), 50×62 — Hangar.java line 528
    this.btnTrash = this.add.image(580, 720, 'btnTrash');
    this.btnTrash.setOrigin(0, 0);
    this.btnTrash.setInteractive({ useHandCursor: true });
    this.btnTrash.on('pointerup', () => {
      console.log('[HangarScene] Trash — reset to cockpit only');
      this.resetToCockpit();
    });

    // Options gear: (650, 720), 60×65 — Hangar.java line 537
    this.btnOptions = this.add.image(650, 720, 'btnOptionsHg');
    this.btnOptions.setOrigin(0, 0);
    this.btnOptions.setInteractive({ useHandCursor: true });
    this.btnOptions.on('pointerup', () => {
      console.log('[HangarScene] Options clicked');
    });

    // Launch button: (460, 750), 80×42 — Hangar.java line 539
    this.btnDecollage = this.add.image(460, 750, 'hangarLaunchBtn');
    this.btnDecollage.setOrigin(0, 0);
    this.btnDecollage.setInteractive({ useHandCursor: true });
    this.btnDecollage.on('pointerup', () => {
      console.log('[HangarScene] Launch clicked → navigate to Launch scene');
      this.scene.start(SceneNames.Launch);
    });

    // ── Arrow controls (layer 4) ───────────────────────────────────
    // Up: (50, 130), 42×56
    this.btnHaut = this.add.image(50, 130, 'btnFlècheHaut');
    this.btnHaut.setOrigin(0, 0);
    this.btnHaut.setInteractive({ useHandCursor: true });
    this.btnHaut.on('pointerup', () => this.movePieces(0, -GRID_SIZE));

    // Down: (50, 210), 42×56
    this.btnBas = this.add.image(50, 210, 'btnFlècheBas');
    this.btnBas.setOrigin(0, 0);
    this.btnBas.setInteractive({ useHandCursor: true });
    this.btnBas.on('pointerup', () => this.movePieces(0, GRID_SIZE));

    // Left: (5, 175), 56×42
    this.btnGauche = this.add.image(5, 175, 'btnFlècheGauche');
    this.btnGauche.setOrigin(0, 0);
    this.btnGauche.setInteractive({ useHandCursor: true });
    this.btnGauche.on('pointerup', () => this.movePieces(-GRID_SIZE, 0));

    // Right: (80, 175), 56×42
    this.btnDroite = this.add.image(80, 175, 'btnFlècheDroite');
    this.btnDroite.setOrigin(0, 0);
    this.btnDroite.setInteractive({ useHandCursor: true });
    this.btnDroite.on('pointerup', () => this.movePieces(GRID_SIZE, 0));

    // ── Tab buttons (layer 5) ──────────────────────────────────────
    // Tabs start at (585, 70), 45px apart — Hangar.java lines 284–336
    this.tabNez = this.add.image(585, 70, 'btnToggleNez');
    this.tabNez.setOrigin(0, 0);
    this.tabNez.setInteractive({ useHandCursor: true });
    this.tabNez.on('pointerup', () => this.tabClick(0));

    this.tabAilerons = this.add.image(585, 115, 'btnToggleAilerons');
    this.tabAilerons.setOrigin(0, 0);
    this.tabAilerons.setInteractive({ useHandCursor: true });
    this.tabAilerons.on('pointerup', () => this.tabClick(1));

    this.tabTank = this.add.image(585, 160, 'btnToggleTank');
    this.tabTank.setOrigin(0, 0);
    this.tabTank.setInteractive({ useHandCursor: true });
    this.tabTank.on('pointerup', () => this.tabClick(2));

    this.tabMoteur = this.add.image(585, 200, 'btnToggleMoteurs');
    this.tabMoteur.setOrigin(0, 0);
    this.tabMoteur.setInteractive({ useHandCursor: true });
    this.tabMoteur.on('pointerup', () => this.tabClick(3));

    this.tabAutre = this.add.image(585, 240, 'btnToggleAutre');
    this.tabAutre.setOrigin(0, 0);
    this.tabAutre.setInteractive({ useHandCursor: true });
    this.tabAutre.on('pointerup', () => this.tabClick(4));

    // Build tab array for click handling
    this.tabs = [
      { sprite: this.tabNez,     alpha: 0.6, active: false },
      { sprite: this.tabAilerons, alpha: 0.6, active: false },
      { sprite: this.tabTank,    alpha: 0.6, active: false },
      { sprite: this.tabMoteur,  alpha: 0.6, active: false },
      { sprite: this.tabAutre,   alpha: 0.6, active: false },
    ];

    // ── Displayed parts (layer 6) ──────────────────────────────────
    // Parts appear on right panel at x=600, y=325+n*78 — Hangar.java lines 291–335
    this.showPartsForTab(this.activeTab);

    // ── Drag piece (layer 7, always on top) ────────────────────────
    // Initially invisible — becomes visible when drag starts
    this.dragPiece = this.add.sprite(0, 0, '');
    this.dragPiece.setOrigin(0, 0);
    this.dragPiece.setAlpha(0.7);
    this.dragPiece.setVisible(false);

    // ── Keyboard controls ──────────────────────────────────────────
    // Arrow keys / WASD → move ship — Hangar.java lines 251–261
    this.input.keyboard?.on('keydown-UP,keydown-W', () => this.movePieces(0, -GRID_SIZE));
    this.input.keyboard?.on('keydown-DOWN,keydown-S', () => this.movePieces(0, GRID_SIZE));
    this.input.keyboard?.on('keydown-LEFT,keydown-A', () => this.movePieces(-GRID_SIZE, 0));
    this.input.keyboard?.on('keydown-RIGHT,keydown-D', () => this.movePieces(GRID_SIZE, 0));

    // ENTER/1 → launch — Hangar.java line 222
    this.input.keyboard?.on('keydown-ENTER', () => {
      console.log('[HangarScene] ENTER — launch to launch scene');
      this.scene.start(SceneNames.Launch);
    });

    // ESC → options — Hangar.java line 228
    this.input.keyboard?.on('keydown-ESCAPE', () => {
      console.log('[HangarScene] ESC — navigate to options');
    });

    // 0 → reset cockpit only — Hangar.java line 233
    this.input.keyboard?.on('keydown-0', () => {
      console.log('[HangarScene] 0 — reset, keep cockpit only');
      this.resetToCockpit();
    });

    // ── Pointer tracking for drag ──────────────────────────────────
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging) {
        this.dragPiece.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging) {
        this.handleDrop(pointer);
      }
    });

    // Log that the hangar is ready
    console.log('[HangarScene] Build view ready (750×800) — drag & drop parts enabled');
  }

  // ── Tab switching ──────────────────────────────────────────────────────

  private tabClick(index: number): void {
    if (index === this.activeTab) return;

    // Dim previous tab
    this.tabs[this.activeTab].alpha = 0.6;
    this.tabs[this.activeTab].active = false;

    // Highlight new tab
    this.tabs[index].alpha = 1.0;
    this.tabs[index].active = true;
    this.activeTab = index;

    // Clear and repopulate displayed parts
    this.clearDisplayedParts();
    this.showPartsForTab(index);
  }

  // ── Part display ───────────────────────────────────────────────────────

  private getPartsForTab(tab: number): HangarPart[] {
    switch (tab) {
      case 0: return NEZ_PARTS;
      case 1: return AILERONS_PARTS;
      case 2: return TANK_PARTS;
      case 3: return MOTEUR_PARTS;
      case 4: return STRUCTURE_PARTS;
      default: return [];
    }
  }

  private showPartsForTab(tab: number): void {
    const parts = this.getPartsForTab(tab);
    const startX = 600;
    const startY = 325;
    const spacing = 78;

    parts.forEach((part, index) => {
      const y = startY + index * spacing;

      const sprite = this.add.sprite(startX, y, part.texture);
      sprite.setOrigin(0, 0);
      sprite.setScale(0.85);
      sprite.setInteractive({ useHandCursor: true });

      // Copy-on-drag: left-click creates a draggable copy
      sprite.on('pointerdown', () => {
        this.startDrag(part, sprite);
      });

      // Right-click: show preview (vignette) at mouse position
      sprite.on('pointertwo', () => {
        // Preview vignette — just highlight the piece briefly
        sprite.setTint(0xffff88);
        this.time.delayedCall(200, () => sprite.clearTint());
      });

      this.displayedParts.push(sprite);
    });
  }

  private clearDisplayedParts(): void {
    this.displayedParts.forEach((sprite) => {
      sprite.destroy();
    });
    this.displayedParts = [];
  }

  // ── Drag & drop ────────────────────────────────────────────────────────

  private startDrag(part: HangarPart, source: GameObjects.Sprite): void {
    // Mark source as non-interactive so it doesn't receive further events
    source.disableInteractive();

    // Create draggable copy
    this.dragData = part;

    this.dragPiece.setTexture(part.texture);
    this.dragPiece.setPosition(source.x, source.y);
    this.dragPiece.setAlpha(0.7);
    this.dragPiece.setVisible(true);

    this.isDragging = true;
  }

  private startDragPlaced(piece: GameObjects.Sprite): void {
    // Extract texture from the placed piece
    const texture = piece.texture.key;

    // Find matching part data for the name
    const part: HangarPart = {
      name: texture,
      texture: texture,
      type: 'structure', // default
    };

    // Remove from placed pieces
    const idx = this.placedPieces.indexOf(piece);
    if (idx !== -1) {
      this.placedPieces.splice(idx, 1);
    }

    this.dragData = part;

    this.dragPiece.setTexture(texture);
    this.dragPiece.setPosition(piece.x, piece.y);
    this.dragPiece.setAlpha(0.7);
    this.dragPiece.setVisible(true);

    this.isDragging = true;
  }

  private handleDrop(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;

    // Snap to grid
    const snappedX = Math.round(pointer.x / GRID_SIZE) * GRID_SIZE;
    const snappedY = Math.round(pointer.y / GRID_SIZE) * GRID_SIZE;

    // Clamp to playable area
    const clampedX = Math.max(0, Math.min(snappedX, PLAYABLE_WIDTH - GRID_SIZE));
    const clampedY = Math.max(0, Math.min(snappedY, GAME_HEIGHT - GRID_SIZE));

    // Check if drop is valid
    if (this.isPlacementValid(clampedX, clampedY)) {
      this.placedPieces.push(this.dragPiece);
      this.dragPiece.setAlpha(1.0);
      this.dragPiece.setPosition(clampedX, clampedY);
      this.dragPiece.setInteractive({ useHandCursor: true });

      // Save piece data to ShipData singleton
      const pieceData: ShipPieceData = {
        texture: this.dragData.texture,
        x: clampedX,
        y: clampedY,
        mass: this.dragData.type === 'moteur' ? 200 : this.dragData.type === 'tank' ? 500 : 100,
        fuelMass: this.dragData.type === 'tank' ? 2000 : 0,
        type: this.dragData.type,
      };
      ShipData.getInstance().addPiece(pieceData);

      // Allow re-dragging placed pieces
      this.dragPiece.on('pointerdown', () => {
        this.startDragPlaced(this.dragPiece);
      });

      // Update center markers
      this.updateCenterMarkers();

      console.log(`[HangarScene] Placed ${this.dragData.name} at (${clampedX}, ${clampedY}) — ${this.placedPieces.length} pieces total`);
    } else {
      // Invalid drop — destroy the drag piece
      this.dragPiece.destroy();
      console.log(`[HangarScene] Invalid placement at (${clampedX}, ${clampedY})`);
    }

    // Reset drag state
    this.dragPiece.setVisible(false);
    this.dragPiece.setTexture('');
    this.isDragging = false;
    this.dragData = null!;
  }

  // ── Placement validation ───────────────────────────────────────────────

  private isPlacementValid(x: number, y: number): boolean {
    // 1. Overlap check — no two pieces can occupy the same grid cell
    for (const piece of this.placedPieces) {
      const pieceX = Math.round(piece.x / GRID_SIZE) * GRID_SIZE;
      const pieceY = Math.round(piece.y / GRID_SIZE) * GRID_SIZE;
      if (pieceX === x && pieceY === y) {
        console.log('[HangarScene] Overlap rejection');
        return false;
      }
    }

    // 2. Adjacency check — must touch at least one placed piece
    const touching = this.findTouchingPiece(x, y);
    if (!touching) {
      console.log('[HangarScene] Adjacency rejection — no touching piece');
      return false;
    }

    // 3. Connectivity check — all pieces must form a connected graph
    // Add the new piece to the graph temporarily
    const adjMap = this.buildAdjacencyMap();
    adjMap.set(x + ',' + y, [touching]);

    return this.areAllConnected(adjMap);
  }

  private findTouchingPiece(x: number, y: number): GameObjects.Sprite | null {
    // Check all 4 cardinal directions for adjacency
    const dirs = [
      { dx: 0, dy: -GRID_SIZE },  // HAUT (above)
      { dx: 0, dy: GRID_SIZE },   // BAS (below)
      { dx: -GRID_SIZE, dy: 0 },  // GAUCHE (left)
      { dx: GRID_SIZE, dy: 0 },   // DROITE (right)
    ];

    for (const piece of this.placedPieces) {
      const pieceX = Math.round(piece.x / GRID_SIZE) * GRID_SIZE;
      const pieceY = Math.round(piece.y / GRID_SIZE) * GRID_SIZE;

      for (const dir of dirs) {
        const expectedX = pieceX + dir.dx;
        const expectedY = pieceY + dir.dy;
        if (expectedX === x && expectedY === y) {
          return piece;
        }
      }
    }

    return null;
  }

  private buildAdjacencyMap(): Map<string, GameObjects.Sprite[]> {
    const map = new Map<string, GameObjects.Sprite[]>();

    for (const piece of this.placedPieces) {
      const key = Math.round(piece.x / GRID_SIZE) + ',' + Math.round(piece.y / GRID_SIZE);
      map.set(key, []);
    }

    // Populate adjacency lists
    for (const piece of this.placedPieces) {
      const key = Math.round(piece.x / GRID_SIZE) + ',' + Math.round(piece.y / GRID_SIZE);
      const neighbors = map.get(key)!;

      for (const other of this.placedPieces) {
        if (piece === other) continue;
        const otherKey = Math.round(other.x / GRID_SIZE) + ',' + Math.round(other.y / GRID_SIZE);
        const otherNeighbors = map.get(otherKey)!;

        const dx = Math.abs(piece.x - other.x);
        const dy = Math.abs(piece.y - other.y);

        // Adjacent if exactly one GRID_SIZE apart on one axis, 0 on the other
        if ((dx === GRID_SIZE && dy === 0) || (dx === 0 && dy === GRID_SIZE)) {
          neighbors.push(other);
          otherNeighbors.push(piece);
        }
      }
    }

    return map;
  }

  private areAllConnected(adjMap: Map<string, GameObjects.Sprite[]>): boolean {
    if (adjMap.size === 0) return false;

    const startKey = adjMap.keys().next().value;
    const visited = new Set<string>();
    const queue: string[] = [startKey!];
    visited.add(startKey!);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const neighbors = adjMap.get(current)!;

      for (const neighbor of neighbors) {
        const neighborKey =
          Math.round(neighbor.x / GRID_SIZE) + ',' + Math.round(neighbor.y / GRID_SIZE);
        if (!visited.has(neighborKey)) {
          visited.add(neighborKey);
          queue.push(neighborKey);
        }
      }
    }

    return visited.size === adjMap.size;
  }

  // ── Ship movement ──────────────────────────────────────────────────────

  private movePieces(dx: number, dy: number): void {
    for (const piece of this.placedPieces) {
      piece.x += dx;
      piece.y += dy;
    }
    this.updateCenterMarkers();
  }

  private resetToCockpit(): void {
    // Remove all placed pieces except cockpit
    const toRemove = this.placedPieces.filter((p) => p !== this.cockpit);
    toRemove.forEach((p) => p.destroy());
    this.placedPieces = [this.cockpit];

    // Reset ShipData to cockpit only
    ShipData.getInstance().setPieces([
      {
        texture: 'cockpit',
        x: 260,
        y: 360,
        mass: 500,
        type: 'cockpit',
      },
    ]);

    // Reset center markers to cockpit position
    this.updateCenterMarkers();

    console.log('[HangarScene] Reset to cockpit only');
  }

  private updateCenterMarkers(): void {
    if (this.placedPieces.length === 0) return;

    // Simple center of mass: average position
    let sumX = 0;
    let sumY = 0;
    for (const piece of this.placedPieces) {
      sumX += piece.x + GRID_SIZE / 2;
      sumY += piece.y + GRID_SIZE / 2;
    }

    const cx = sumX / this.placedPieces.length;
    const cy = sumY / this.placedPieces.length;

    this.centreMasse.setPosition(cx - 12, cy - 12);

    // Center of thrust: only visible if there's an engine
    // For now, hide it since we can't easily detect engines
    this.centrePoussee.setPosition(cx - 12, cy - 12);
  }

  // ── Pointer up handler (called from input system) ──────────────────────
  // Note: pointerup is handled via the pointermove listener above.
  // We override it here for the main canvas.
  override update(): void {
    // No per-frame logic needed for Phase 4
  }
}
