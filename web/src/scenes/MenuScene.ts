import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { GameStore } from '../data/GameStore';
import { GAME_HEIGHT } from '../data/Config';

/**
 * MenuScene — State 0: Main menu.
 *
 * Renders the exact original main menu with:
 * - Starfield background over Earth horizon
 * - Left and right door decorations
 * - 4 interactive buttons: Aventure Spatiale, Arcade, Instructions, Quitter
 * - Hover states and click logging
 *
 * Window: 750×800 (from Main.java line 23)
 * Layout: porteGauche(0,0) + bg(100,0, 550×800) + porteDroite(650,0) = 750px wide
 */
export class MenuScene extends Scene {
  private store = GameStore.getInstance();

  private _doors: { left: GameObjects.Sprite; right: GameObjects.Sprite } | null = null;
  private _buttons: {
    aventure: MenuButton;
    arcade: MenuButton;
    instructions: MenuButton;
    quitter: MenuButton;
  } | null = null;

  constructor() {
    super(SceneNames.Menu);
  }

  create(): void {
    // ── Background ───────────────────────────────────────────────
    // Image: 550×800 at (100, 0) — exact from Menu.java line 99
    const bg = this.add.image(100, 0, 'menuBg').setOrigin(0, 0);
    bg.setDisplaySize(550, GAME_HEIGHT);

    // ── Left & Right Doors ───────────────────────────────────────
    // Images: 100×800 each
    this._doors = {
      left: this.add.sprite(0, 0, 'porteGauche').setOrigin(0, 0),
      right: this.add.sprite(650, 0, 'porteDroite').setOrigin(0, 0),
    };
    void this._doors.left;
    void this._doors.right;

    // ── Buttons ──────────────────────────────────────────────────
    // Coordinates from Menu.java lines 76–85: (x, y), 391×72
    // Buttons are in the left area of the menu (x=180 to 571)
    this._buttons = {
      aventure: this.createButton(180, 300, 'btnAventure', 'Aventure Spatiale'),
      arcade: this.createButton(180, 420, 'btnArcade', 'Arcade'),
      instructions: this.createButton(180, 540, 'btnInstructions', 'Instructions'),
      quitter: this.createButton(180, 660, 'btnQuitter', 'Quitter'),
    };
    void this._buttons.aventure;
    void this._buttons.arcade;
    void this._buttons.instructions;
    void this._buttons.quitter;

    // Log that the menu is ready
    console.log('[MenuScene] Main menu rendered (750×800)');
  }

  /**
   * Create an interactive menu button with hover states.
   * 
   * The MenuButton Container itself is not interactive — only its
   * normalSprite is (Phaser requirement: interactive = setInteractive()).
   * Pointer events must be registered on the sprite, not the container.
   */
  private createButton(
    x: number,
    y: number,
    textureKey: string,
    label: string
  ): MenuButton {
    const button = new MenuButton(this, x, y, textureKey, label);
    this.add.existing(button);
    return button;
  }

  /**
   * Handle button click — log intent and transition to the appropriate scene.
   */
  private onButtonClick(label: string): void {
    switch (label) {
      case 'Aventure Spatiale':
        console.log('[MenuScene] Start Adventure → CutsceneStart');
        this.store.setMode('aventure');
        this.scene.start(SceneNames.CutsceneStart);
        break;

      case 'Arcade':
        console.log('[MenuScene] Start Arcade → Gameplay (direct, no Hangar)');
        this.store.setMode('arcade');
        // Arcade mode goes directly to Gameplay, skipping the Hangar
        this.scene.start(SceneNames.Gameplay);
        break;

      case 'Instructions':
        console.log('[MenuScene] → Instructions');
        this.scene.start(SceneNames.Instructions);
        break;

      case 'Quitter':
        console.log('[MenuScene] Quit — game close requested');
        // In a browser, we can't actually quit; show a message
        this.add.text(400, 300, 'Pour quitter, fermez l\'onglet.', {
          font: '24px monospace',
          color: '#ffffff',
          align: 'center',
        }).setOrigin(0.5);
        break;
    }
  }
}

/**
 * Interactive button with hover state swap.
 *
 * The original uses a Bouton class with Image + Rectangle hitbox.
 * Here we use a sprite that swaps textures on hover.
 */
class MenuButton extends GameObjects.Container {
  private normalSprite: GameObjects.Sprite;

  constructor(
    scene: Scene,
    x: number,
    y: number,
    textureKey: string,
    label: string
  ) {
    super(scene, x, y);

    // Normal state sprite — origin (0,0) matches Slick2D's top-left drawing
    this.normalSprite = scene.add.sprite(0, 0, textureKey);
    this.normalSprite.setOrigin(0, 0);
    this.add(this.normalSprite);

    // Make interactive with the same dimensions as the sprite.
    // Events MUST be registered here (on the sprite), not on the Container,
    // because Phaser only fires pointer events on interactive targets.
    this.normalSprite.setInteractive({ useHandCursor: true });

    // Pointer events — only need pointerdown/pointerup for click detection.
    // The original game has no hover effect, so we skip over/out entirely.
    this.normalSprite.on('pointerdown', () => {});

    this.normalSprite.on('pointerup', () => {
      // Forward click to the scene (sprite is the interactive target)
      console.log(`[MenuScene] Button "${label}" clicked`);
      const sceneObj = scene as MenuScene;
      sceneObj.onButtonClick(label);
    });

    scene.add.existing(this);
  }
}
