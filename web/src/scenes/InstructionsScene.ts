import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { GAME_HEIGHT } from '../data/Config';

/**
 * InstructionsScene — State 9: The Tutorial.
 *
 * 3-page instruction manual with forward/back/exit navigation.
 * Exact visual match of the original game.
 *
 * Window: 750×800 (from Main.java line 23)
 */
export class InstructionsScene extends Scene {
  private currentPage = 1;
  private btnNext: GameObjects.Sprite | null = null;
  private btnPrevious: GameObjects.Sprite | null = null;
  private btnSortir: GameObjects.Sprite | null = null;
  private pageImages: GameObjects.Image[] = [];

  constructor() {
    super(SceneNames.Instructions);
  }

  create(): void {
    // ── Page images ──────────────────────────────────────────────
    // All 3 pages are full-screen at (0, 0) — Instructions.java lines 74, 79, 84
    for (let i = 1; i <= 3; i++) {
      const key = `instructions${i}` as 'instructions1' | 'instructions2' | 'instructions3';
      const img = this.add.image(0, 0, key);
      img.setOrigin(0, 0);
      img.setDisplaySize(750, GAME_HEIGHT);
      img.setVisible(i === 1); // Only page 1 visible initially
      this.pageImages.push(img);
    }

    // ── Exit button (rendered on ALL pages) ──────────────────────
    // Position: (645, 700), size 90×44 — Instructions.java line 57
    this.btnSortir = this.add.sprite(645, 700, 'btnSortir');
    this.btnSortir.setOrigin(0, 0);
    this.btnSortir.setInteractive({ useHandCursor: true });
    this.add.existing(this.btnSortir);
    this.btnSortir.on('pointerdown', () => {});
    this.btnSortir.on('pointerup', () => {
      console.log('[InstructionsScene] Exit clicked → return to last state');
      this.goBack();
    });

    // ── Next button (pages 1 & 2) ────────────────────────────────
    // Position: (690, 750), size 56×42 — Instructions.java line 51
    this.btnNext = this.add.sprite(690, 750, 'flecheNext');
    this.btnNext.setOrigin(0, 0);
    this.btnNext.setInteractive({ useHandCursor: true });
    this.add.existing(this.btnNext);
    this.btnNext.on('pointerdown', () => {});
    this.btnNext.on('pointerup', () => {
      console.log('[InstructionsScene] Next clicked → next page');
      if (this.currentPage < 3) {
        this.currentPage++;
        this.updateVisibility();
      }
    });
    this.btnNext.setVisible(true); // Visible on pages 1 & 2

    // ── Previous button (pages 2 & 3) ───────────────────────────
    // Position: (630, 750), size 56×42 — Instructions.java line 54
    this.btnPrevious = this.add.sprite(630, 750, 'flechePrevious');
    this.btnPrevious.setOrigin(0, 0);
    this.btnPrevious.setInteractive({ useHandCursor: true });
    this.add.existing(this.btnPrevious);
    this.btnPrevious.on('pointerdown', () => {});
    this.btnPrevious.on('pointerup', () => {
      console.log('[InstructionsScene] Previous clicked → prev page');
      if (this.currentPage > 1) {
        this.currentPage--;
        this.updateVisibility();
      }
    });
    this.btnPrevious.setVisible(false); // Not visible on page 1

    // ── Keyboard: ESC returns to last state ─────────────────────
    this.input.keyboard?.on('keydown-ESCAPE', () => {
      console.log('[InstructionsScene] ESC → return to last state');
      this.goBack();
    });

    // Log that the instructions are ready
    console.log('[InstructionsScene] Tutorial rendered (750×800)');
  }

  /** Update visibility of pages and buttons based on current page. */
  private updateVisibility(): void {
    // Page images
    this.pageImages.forEach((img, idx) => {
      img.setVisible(idx + 1 === this.currentPage);
    });

    // Next button: visible on pages 1 & 2 (not page 3)
    if (this.btnNext) {
      this.btnNext.setVisible(this.currentPage === 1 || this.currentPage === 2);
    }

    // Previous button: visible on pages 2 & 3 (not page 1)
    if (this.btnPrevious) {
      this.btnPrevious.setVisible(this.currentPage === 2 || this.currentPage === 3);
    }
  }

  /** Return to the last state (Menu or any scene that navigated here). */
  private goBack(): void {
    // In a browser, return to the main menu since we can't track the "last state"
    this.scene.start(SceneNames.Menu);
  }
}
