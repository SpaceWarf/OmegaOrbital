import { GameState } from './GameState';
import { loadImage } from '../core/Assets';
import { Bouton } from '../objects/Bouton';

/**
 * State 1 — Cutscene start. Port of states/CutsceneStart.java.
 *
 * A full-screen intro image with a "next" arrow button (bottom-right).
 * ENTER or clicking the arrow advances to the Hangar (state 2).
 */
export class CutsceneStartState extends GameState {
  private image: HTMLImageElement | null = null;
  private btnNext!: Bouton;

  private loaded = false;
  private loadError: string | null = null;

  /** Called when advancing (ENTER or the next arrow) — Java: enterState(2). */
  private readonly onAdvance: () => void;

  constructor(onAdvance: () => void) {
    super();
    this.onAdvance = onAdvance;
  }

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Cutscenes/cutsceneStart.png'),
      // Same arrow image the Instructions screen uses (ImageFiles.getBtnNext)
      loadImage('assets/Instructions/flecheNext.png'),
    ])
      .then(([image, next]) => {
        this.image = image;

        // Hitbox copied from CutsceneStart.java init()
        this.btnNext = new Bouton(next);
        this.btnNext.setHitbox(655, 715, 56, 42);

        this.loaded = true;
      })
      .catch((err: Error) => {
        this.loadError = err.message;
        console.error(err);
      });
  }

  override update(): void {
    if (!this.loaded) return;

    // Java: keyReleased KEY_ENTER -> enterState(2)
    if (this.game.keys.isKeyDown('Enter')) {
      this.onAdvance();
      return;
    }

    // Hover cursor feedback
    const hovering = this.btnNext.contains(this.game.keys.mouseX, this.game.keys.mouseY);
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Port of CutsceneStart.java mousePressed
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnNext.contains(click.x, click.y)) {
        this.onAdvance();
        return;
      }
    }
  }

  override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

    if (!this.loaded) {
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '20px monospace';
      ctx.fillText(
        this.loadError ? `Erreur de chargement: ${this.loadError}` : 'Chargement...',
        this.game.canvasWidth / 2,
        this.game.canvasHeight / 2
      );
      return;
    }

    // Port of CutsceneStart.java render()
    if (this.image) ctx.drawImage(this.image, 0, 0);
    this.btnNext.render(ctx);
  }

  override dispose(): void {
    this.game.keys.setCursor('default');
  }
}
