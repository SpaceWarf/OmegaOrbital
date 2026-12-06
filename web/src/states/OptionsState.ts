import { GameState } from './GameState';
import { Bouton } from '../objects/Bouton';
import { loadImage } from '../core/Assets';

/**
 * State 8 — Options menu. Port of states/Options.java.
 *
 * Four buttons stacked vertically at x=250, y=125/275/425/575 (250×100 each):
 *  - Reprendre (resume): back to the previous state (game.getLastState())
 *  - Retour au menu: main menu (state 0)
 *  - Retour au hangar: only enabled when isTerre (state 2)
 *  - Instructions: state 9
 *
 * The `isTerre` flag is an instance field that persists across state transitions
 * (the Options state instance is kept alive by the Game registry). It is set to
 * false by FenetreJeu/Decollage when the current level is Arcade or Mars, and
 * to true by the Hangar. When false, the "Retour au hangar" button is drawn
 * grayed out and clicking it does nothing.
 */
export class OptionsState extends GameState {
  private imgBackground: HTMLImageElement | null = null;

  private btnReprendre: Bouton | null = null;
  private btnRetourMenu: Bouton | null = null;
  private btnRetourHangar: Bouton | null = null;
  private btnRetourHangarGrayed: Bouton | null = null;
  private btnInstructions: Bouton | null = null;

  private isTerreValue = true;
  private loaded = false;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Options/backgroundOptions.png'),
      loadImage('assets/Options/btnReprendre.png'),
      loadImage('assets/Options/btnRetourMenu.png'),
      loadImage('assets/Options/btnRetourHangar.png'),
      loadImage('assets/Options/btnRetourHangarGrayed.png'),
      loadImage('assets/Options/btnInstructions.png'),
    ]).then(([bg, reprendre, menu, hangar, hangarGrayed, instructions]) => {
      this.imgBackground = bg;

      // Hitboxes copied from Options.java init()
      this.btnReprendre = new Bouton(reprendre);
      this.btnReprendre.setHitbox(250, 125, 250, 100);

      this.btnRetourMenu = new Bouton(menu);
      this.btnRetourMenu.setHitbox(250, 275, 250, 100);

      this.btnRetourHangar = new Bouton(hangar);
      this.btnRetourHangar.setHitbox(250, 425, 250, 100);

      this.btnRetourHangarGrayed = new Bouton(hangarGrayed);
      this.btnRetourHangarGrayed.setHitbox(250, 425, 250, 100);

      this.btnInstructions = new Bouton(instructions);
      this.btnInstructions.setHitbox(250, 575, 250, 100);

      this.loaded = true;
    });
  }

  /** Java isTerre(boolean): set the flag that gates the "Retour au hangar" button. */
  isTerre(isTerre: boolean): void {
    this.isTerreValue = isTerre;
  }

  override update(): void {
    if (!this.loaded) return;

    // Java keyReleased: ESC → back to the previous state.
    for (const code of this.game.keys.takeKeyReleases()) {
      if (code === 'Escape') {
        this.game.enterState(this.game.getLastState());
        return;
      }
    }

    // Hover cursor feedback
    const mx = this.game.keys.mouseX;
    const my = this.game.keys.mouseY;
    const hovering =
      this.btnReprendre!.contains(mx, my) ||
      this.btnRetourMenu!.contains(mx, my) ||
      (this.isTerreValue && this.btnRetourHangar!.contains(mx, my)) ||
      this.btnInstructions!.contains(mx, my);
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Java mousePressed
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnReprendre!.contains(click.x, click.y)) {
        this.game.enterState(this.game.getLastState());
        return;
      }
      if (this.btnRetourHangar!.contains(click.x, click.y) && this.isTerreValue) {
        this.game.enterState(2);
        return;
      }
      if (this.btnRetourMenu!.contains(click.x, click.y)) {
        this.game.enterState(0);
        return;
      }
      if (this.btnInstructions!.contains(click.x, click.y)) {
        this.game.enterState(9);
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
      ctx.fillText('Chargement...', this.game.canvasWidth / 2, this.game.canvasHeight / 2);
      return;
    }

    // Port of Options.java render()
    if (this.imgBackground) ctx.drawImage(this.imgBackground, 0, 0);

    this.btnReprendre!.render(ctx);
    this.btnInstructions!.render(ctx);
    if (this.isTerreValue) {
      this.btnRetourHangar!.render(ctx);
    } else {
      this.btnRetourHangarGrayed!.render(ctx);
    }
    this.btnRetourMenu!.render(ctx);
  }
}