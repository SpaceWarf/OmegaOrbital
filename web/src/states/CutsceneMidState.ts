import { GameState } from './GameState';
import { Niveau } from '../niveaux/Niveau';
import { Bouton } from '../objects/Bouton';
import { loadImage } from '../core/Assets';

/**
 * State 5 — Mid-game cutscene (after beating the Earth boss). Port of states/CutsceneMid.java.
 *
 * Displays cutsceneMid.png full-screen with a "next" arrow button at (665, 710, 56, 42).
 * ENTER or clicking the button advances to the Mars launch sequence (state 3) by
 * incrementing the level's IDniveau and calling nouveauDecollage on the Decollage state.
 */
export class CutsceneMidState extends GameState {
  private image: HTMLImageElement | null = null;
  private btnNext: Bouton | null = null;
  private niveauActuel: Niveau | null = null;

  private loaded = false;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Cutscenes/cutsceneMid.png'),
      loadImage('assets/Instructions/flecheNext.png'),
    ]).then(([image, next]) => {
      this.image = image;

      // Hitbox copied from CutsceneMid.java init()
      this.btnNext = new Bouton(next);
      this.btnNext.setHitbox(665, 710, 56, 42);

      this.loaded = true;
    });
  }

  /**
   * Called by Terre.scriptNiveau before entering: stores the level so the
   * keyReleased/mousePressed handlers can advance it to Mars.
   */
  newCutscene(niveauActuel: Niveau): void {
    this.niveauActuel = niveauActuel;
  }

  override update(): void {
    if (!this.loaded) return;

    // Java keyReleased: ENTER → advance to Mars launch.
    for (const code of this.game.keys.takeKeyReleases()) {
      if (code === 'Enter') {
        this.avancer();
        return;
      }
    }

    // Hover cursor feedback
    const hovering = this.btnNext!.contains(this.game.keys.mouseX, this.game.keys.mouseY);
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Java mousePressed
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnNext!.contains(click.x, click.y)) {
        this.avancer();
        return;
      }
    }
  }

  private avancer(): void {
    if (!this.niveauActuel) return;
    this.niveauActuel.setIDniveau(this.niveauActuel.getIDniveau() + 1);
    const decollage = this.game.getState(3) as import('./DecollageState').DecollageState;
    decollage.nouveauDecollage(this.niveauActuel);
    this.game.enterState(3);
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

    // Port of CutsceneMid.java render()
    if (this.image) ctx.drawImage(this.image, 0, 0);
    this.btnNext!.render(ctx);
  }
}