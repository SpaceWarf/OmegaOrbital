import { GameState } from './GameState';
import { loadImage } from '../core/Assets';
import { Bouton } from '../objects/Bouton';

/**
 * State 9 — Instructions. Port of states/Instructions.java.
 *
 * Three full-screen instruction pages (750×800) with arrow buttons to
 * page forward/back and a "sortir" (exit) button, all in the bottom-right
 * corner at the same coordinates as the Java original.
 */
export class InstructionsState extends GameState {
  private static readonly PAGES = [
    'assets/Instructions/instructions1.png',
    'assets/Instructions/instructions2.png',
    'assets/Instructions/instructions3.png',
  ];

  private pages: HTMLImageElement[] = [];
  private btnNext!: Bouton;
  private btnPrevious!: Bouton;
  private btnSortir!: Bouton;

  private page = 1; // Java: private int page = 1
  private loaded = false;
  private loadError: string | null = null;

  /** Called when leaving (ESC or the sortir button) — the Java version
   *  uses game.enterState(game.getLastState()). */
  private readonly onBack: () => void;

  constructor(onBack: () => void) {
    super();
    this.onBack = onBack;
  }

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      ...InstructionsState.PAGES.map(loadImage),
      loadImage('assets/Instructions/flecheNext.png'),
      loadImage('assets/Instructions/flechePrevious.png'),
      loadImage('assets/Instructions/boutonSortir.png'),
    ])
      .then(([p1, p2, p3, next, previous, sortir]) => {
        this.pages = [p1, p2, p3];

        // Hitboxes copied from Instructions.java init()
        this.btnNext = new Bouton(next);
        this.btnNext.setHitbox(690, 750, 56, 42);

        this.btnPrevious = new Bouton(previous);
        this.btnPrevious.setHitbox(630, 750, 56, 42);

        this.btnSortir = new Bouton(sortir);
        this.btnSortir.setHitbox(645, 700, 90, 44);

        this.loaded = true;
      })
      .catch((err: Error) => {
        this.loadError = err.message;
        console.error(err);
      });
  }

  override update(): void {
    if (!this.loaded) return;

    // ESC returns to the previous state (Java: keyReleased KEY_ESCAPE)
    if (this.game.keys.isKeyDown('Escape')) {
      this.onBack();
      return;
    }

    // Hover cursor feedback
    const mx = this.game.keys.mouseX;
    const my = this.game.keys.mouseY;
    const hovering = this.visibleButtons().some((b) => b.contains(mx, my));
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Port of Instructions.java mousePressed(int, int, int).
    // Java gates next on (page == 1 ^ page == 2) and previous on
    // (page == 2 ^ page == 3) — i.e. next works on pages 1-2, previous
    // on pages 2-3, which is simply page bounds checking.
    for (const click of this.game.keys.takeClicks()) {
      if (this.page < 3 && this.btnNext.contains(click.x, click.y)) {
        this.page++;
      } else if (this.page > 1 && this.btnPrevious.contains(click.x, click.y)) {
        this.page--;
      } else if (this.btnSortir.contains(click.x, click.y)) {
        this.onBack();
        return;
      }
    }
  }

  /** Buttons visible on the current page (Java render switch). */
  private visibleButtons(): Bouton[] {
    if (this.page === 1) return [this.btnNext, this.btnSortir];
    if (this.page === 2) return [this.btnNext, this.btnPrevious, this.btnSortir];
    return [this.btnPrevious, this.btnSortir];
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

    // Port of Instructions.java render()
    const page = this.pages[this.page - 1];
    if (page) ctx.drawImage(page, 0, 0);

    if (this.page < 3) this.btnNext.render(ctx);
    if (this.page > 1) this.btnPrevious.render(ctx);
    this.btnSortir.render(ctx);
  }

  override dispose(): void {
    this.game.keys.setCursor('default');
  }
}
