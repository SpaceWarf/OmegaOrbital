import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { GAME_HEIGHT } from '../data/Config';

/**
 * CutsceneStartScene — State 1: The Briefing.
 *
 * Renders the intro cutscene image with a Next button.
 * Press ENTER or click the button to advance to the Hangar (State 2).
 *
 * Window: 750×800 (from Main.java line 23)
 */
export class CutsceneStartScene extends Scene {
  private nextBtn: GameObjects.Sprite;
  private _isHovered = false;

  constructor() {
    super(SceneNames.CutsceneStart);
  }

  create(): void {
    // ── Cutscene image ───────────────────────────────────────────
    // Image: full-screen at (0, 0) — CutsceneStart.java line 52
    const bg = this.add.image(0, 0, 'cutsceneStart');
    bg.setOrigin(0, 0);
    bg.setDisplaySize(750, GAME_HEIGHT);

    // ── Next button ──────────────────────────────────────────────
    // Position: (655, 715), size 56×42 — CutsceneStart.java lines 39–40
    this.nextBtn = this.add.sprite(655, 715, 'flecheNext');
    this.nextBtn.setOrigin(0, 0);
    this.nextBtn.setInteractive({ useHandCursor: true });
    this.add.existing(this.nextBtn);

    // Keyboard input — ENTER advances — CutsceneStart.java line 77
    this.input.keyboard?.on('keydown-ENTER', () => {
      console.log('[CutsceneStartScene] ENTER pressed → advance to Hangar');
      this.advance();
    });

    // Button click — CutsceneStart.java line 92
    this.nextBtn.on('pointerdown', () => {});
    this.nextBtn.on('pointerup', () => {
      console.log('[CutsceneStartScene] Next button clicked → advance to Hangar');
      this.advance();
    });

    // Log that the cutscene is ready
    console.log('[CutsceneStartScene] Intro cutscene rendered (750×800)');
  }

  /** Advance to the Hangar scene (State 2). */
  private advance(): void {
    this.scene.start(SceneNames.Hangar);
  }
}
