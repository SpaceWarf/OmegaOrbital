import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { GAME_HEIGHT, HUD_START_X, GRID_SIZE } from '../data/Config';

/**
 * HangarScene — State 2: The Build View.
 *
 * The hangar screen with background, message box, cockpit (pre-placed),
 * all UI buttons, and navigation controls. Part placement (Phase 4)
 * comes later.
 *
 * Window: 750×800 (from Main.java line 23)
 * Layout: playable area x=0–550, HUD panel x=550–750
 */
export class HangarScene extends Scene {
  // ── Background elements ────────────────────────────────────────
  private bgImage!: GameObjects.Image;
  private messageBox!: GameObjects.Image;
  private hudContour!: GameObjects.Image;

  // ── Center markers ─────────────────────────────────────────────
  private centreMasse!: GameObjects.Image;
  private centrePoussee!: GameObjects.Image;

  // ── Category tabs (right side panel) ───────────────────────────
  private tabNez!: GameObjects.Image;
  private tabAilerons!: GameObjects.Image;
  private tabMoteur!: GameObjects.Image;
  private tabTank!: GameObjects.Image;
  private tabAutre!: GameObjects.Image;

  // ── Bottom controls ────────────────────────────────────────────
  private btnTrash!: GameObjects.Image;
  private btnOptions!: GameObjects.Image;
  private btnDecollage!: GameObjects.Image;

  // ── Arrow controls (left side) ─────────────────────────────────
  private btnHaut!: GameObjects.Image;
  private btnBas!: GameObjects.Image;
  private btnGauche!: GameObjects.Image;
  private btnDroite!: GameObjects.Image;

  // ── Cockpit (pre-placed) ───────────────────────────────────────
  private cockpit!: GameObjects.Image;

  constructor() {
    super(SceneNames.Hangar);
  }

  create(): void {
    // ── Background ───────────────────────────────────────────────
    // Image: full-screen at (0, 0) — Hangar.java line 122
    this.bgImage = this.add.image(0, 0, 'hangarBg');
    this.bgImage.setOrigin(0, 0);
    this.bgImage.setDisplaySize(750, GAME_HEIGHT);

    // ── Message box ──────────────────────────────────────────────
    // Position: (40, 30) — Hangar.java line 123
    this.messageBox = this.add.image(40, 30, 'hangarMessage');
    this.messageBox.setOrigin(0, 0);

    // ── Center of mass / thrust markers (initially at cockpit position) ──
    // Cockpit at (260, 360), 75×75 — Hangar.java line 637
    // Centre de masse: Hangar.java line 130
    this.centreMasse = this.add.image(
      260 + GRID_SIZE / 2 - 12,
      360 + GRID_SIZE / 2 - 12,
      'hangarCentreMass'
    );
    this.centreMasse.setOrigin(0, 0);

    // Centre de poussée: Hangar.java line 132 (hidden if no thrust)
    this.centrePoussee = this.add.image(
      260 + GRID_SIZE / 2 - 12,
      360 + GRID_SIZE / 2 - 12,
      'hangarCentrePush'
    );
    this.centrePoussee.setOrigin(0, 0);
    this.centrePoussee.setVisible(false); // No engine yet, so no thrust

    // ── HUD contour ──────────────────────────────────────────────
    // Position: (550, 0) — Hangar.java line 136
    this.hudContour = this.add.image(HUD_START_X, 0, 'hudContour');
    this.hudContour.setOrigin(0, 0);

    // ── Category tabs (right side panel) ─────────────────────────
    // Tabs start at (585, 70), 78px apart — Hangar.java lines 291–336
    this.tabNez = this.add.image(585, 70, 'btnToggleNez');
    this.tabNez.setOrigin(0, 0);
    this.tabNez.setInteractive({ useHandCursor: true });
    this.tabNez.on('pointerdown', () => {});
    this.tabNez.on('pointerup', () => {
      console.log('[HangarScene] Nez tab clicked');
    });

    this.tabAilerons = this.add.image(585, 115, 'btnToggleAilerons');
    this.tabAilerons.setOrigin(0, 0);
    this.tabAilerons.setInteractive({ useHandCursor: true });
    this.tabAilerons.on('pointerdown', () => {});
    this.tabAilerons.on('pointerup', () => {
      console.log('[HangarScene] Ailerons tab clicked');
    });

    this.tabTank = this.add.image(585, 160, 'btnToggleTank');
    this.tabTank.setOrigin(0, 0);
    this.tabTank.setInteractive({ useHandCursor: true });
    this.tabTank.on('pointerdown', () => {});
    this.tabTank.on('pointerup', () => {
      console.log('[HangarScene] Tank tab clicked');
    });

    this.tabMoteur = this.add.image(585, 200, 'btnToggleMoteurs');
    this.tabMoteur.setOrigin(0, 0);
    this.tabMoteur.setInteractive({ useHandCursor: true });
    this.tabMoteur.on('pointerdown', () => {});
    this.tabMoteur.on('pointerup', () => {
      console.log('[HangarScene] Moteur tab clicked');
    });

    this.tabAutre = this.add.image(585, 240, 'btnToggleAutre');
    this.tabAutre.setOrigin(0, 0);
    this.tabAutre.setInteractive({ useHandCursor: true });
    this.tabAutre.on('pointerdown', () => {});
    this.tabAutre.on('pointerup', () => {
      console.log('[HangarScene] Autre tab clicked');
    });

    // ── Bottom controls ──────────────────────────────────────────
    // Trash can: (580, 720), 50×62 — Hangar.java line 528
    this.btnTrash = this.add.image(580, 720, 'btnTrash');
    this.btnTrash.setOrigin(0, 0);
    this.btnTrash.setInteractive({ useHandCursor: true });
    this.btnTrash.on('pointerdown', () => {});
    this.btnTrash.on('pointerup', () => {
      console.log('[HangarScene] Trash clicked — reset');
    });

    // Options gear: (650, 720), 60×65 — Hangar.java line 537
    this.btnOptions = this.add.image(650, 720, 'btnOptionsHg');
    this.btnOptions.setOrigin(0, 0);
    this.btnOptions.setInteractive({ useHandCursor: true });
    this.btnOptions.on('pointerdown', () => {});
    this.btnOptions.on('pointerup', () => {
      console.log('[HangarScene] Options clicked');
    });

    // Launch button: (460, 750), 80×42 — Hangar.java line 539
    this.btnDecollage = this.add.image(460, 750, 'hangarLaunchBtn');
    this.btnDecollage.setOrigin(0, 0);
    this.btnDecollage.setInteractive({ useHandCursor: true });
    this.btnDecollage.on('pointerdown', () => {});
    this.btnDecollage.on('pointerup', () => {
      console.log('[HangarScene] Launch clicked — navigate to Launch scene');
      this.scene.start(SceneNames.Launch);
    });

    // ── Arrow controls (left side) ───────────────────────────────
    // Up: (50, 130), 42×56 — Hangar.java line 530
    this.btnHaut = this.add.image(50, 130, 'btnFlècheHaut');
    this.btnHaut.setOrigin(0, 0);
    this.btnHaut.setInteractive({ useHandCursor: true });
    this.btnHaut.on('pointerdown', () => {});
    this.btnHaut.on('pointerup', () => {
      console.log('[HangarScene] Move up');
    });

    // Down: (50, 210), 42×56 — Hangar.java line 529
    this.btnBas = this.add.image(50, 210, 'btnFlècheBas');
    this.btnBas.setOrigin(0, 0);
    this.btnBas.setInteractive({ useHandCursor: true });
    this.btnBas.on('pointerdown', () => {});
    this.btnBas.on('pointerup', () => {
      console.log('[HangarScene] Move down');
    });

    // Left: (5, 175), 56×42 — Hangar.java line 531
    this.btnGauche = this.add.image(5, 175, 'btnFlècheGauche');
    this.btnGauche.setOrigin(0, 0);
    this.btnGauche.setInteractive({ useHandCursor: true });
    this.btnGauche.on('pointerdown', () => {});
    this.btnGauche.on('pointerup', () => {
      console.log('[HangarScene] Move left');
    });

    // Right: (80, 175), 56×42 — Hangar.java line 532
    this.btnDroite = this.add.image(80, 175, 'btnFlècheDroite');
    this.btnDroite.setOrigin(0, 0);
    this.btnDroite.setInteractive({ useHandCursor: true });
    this.btnDroite.on('pointerdown', () => {});
    this.btnDroite.on('pointerup', () => {
      console.log('[HangarScene] Move right');
    });

    // ── Cockpit (pre-placed) ─────────────────────────────────────
    // Position: (260, 360), 75×75 — Hangar.java line 637
    this.cockpit = this.add.image(260, 360, 'cockpit');
    this.cockpit.setOrigin(0, 0);

    // ── Keyboard controls ────────────────────────────────────────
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
    });

    // Arrow keys / WASD → move ship — Hangar.java lines 251–261
    this.input.keyboard?.on('keydown-UP,keydown-W', () => {
      console.log('[HangarScene] Move up (key)');
    });
    this.input.keyboard?.on('keydown-DOWN,keydown-S', () => {
      console.log('[HangarScene] Move down (key)');
    });
    this.input.keyboard?.on('keydown-LEFT,keydown-A', () => {
      console.log('[HangarScene] Move left (key)');
    });
    this.input.keyboard?.on('keydown-RIGHT,keydown-D', () => {
      console.log('[HangarScene] Move right (key)');
    });

    // Log that the hangar is ready
    console.log('[HangarScene] Build view rendered (750×800) — cockpit pre-placed at (260, 360)');
  }
}
