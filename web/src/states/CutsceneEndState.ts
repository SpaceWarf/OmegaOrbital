import { GameState } from './GameState';
import { Bouton } from '../objects/Bouton';
import { loadImage } from '../core/Assets';
import { saveScore, readLeaderBoard } from '../core/Leaderboard';

/**
 * State 6 — End-game cutscene (after beating the Mars boss). Port of states/CutsceneEnd.java.
 *
 * Displays cutsceneEnd.png full-screen with a "menu" button at (250, 675, 250, 100).
 * ENTER or clicking the button returns to the main menu (state 0). The state also
 * displays the player's score and the all-time best (from the leaderboard).
 *
 * newCutsceneEnd(altitude, nbAst, nbKill) is called by Mars.scriptNiveau before
 * entering: it saves the score to the leaderboard and reads the best values.
 */
export class CutsceneEndState extends GameState {
  private image: HTMLImageElement | null = null;
  private btnMenu: Bouton | null = null;
  private imgClassement: HTMLImageElement | null = null;
  private imgVotrepartie: HTMLImageElement | null = null;

  private nbAltitude = 0;
  private nbAst = 0;
  private nbKill = 0;
  private bestNbAltitude = 0;
  private bestNbAst = 0;
  private bestNbKill = 0;

  private loaded = false;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Cutscenes/cutsceneEnd.png'),
      loadImage('assets/Options/btnRetourMenu.png'),
      loadImage('assets/FinPartie/classement.png'),
      loadImage('assets/FinPartie/votrepartie.png'),
    ]).then(([image, menu, classement, votrepartie]) => {
      this.image = image;
      this.imgClassement = classement;
      this.imgVotrepartie = votrepartie;

      // Hitbox copied from CutsceneEnd.java init()
      this.btnMenu = new Bouton(menu);
      this.btnMenu.setHitbox(250, 675, 250, 100);

      this.loaded = true;
    });
  }

  /**
   * Called by Mars.scriptNiveau before entering: records the player's score,
   * saves it to the leaderboard, and reads the best values.
   */
  newCutsceneEnd(altitude: number, nbAst: number, nbKill: number): void {
    this.nbAltitude = altitude;
    this.nbAst = nbAst;
    this.nbKill = nbKill;
    saveScore(this.nbAltitude, this.nbAst, this.nbKill);
    const bests = readLeaderBoard();
    this.bestNbAltitude = bests.alt;
    this.bestNbAst = bests.ast;
    this.bestNbKill = bests.kill;
  }

  override update(): void {
    if (!this.loaded) return;

    // Java keyReleased: ENTER → main menu.
    for (const code of this.game.keys.takeKeyReleases()) {
      if (code === 'Enter') {
        this.game.enterState(0);
        return;
      }
    }

    // Hover cursor feedback
    const hovering = this.btnMenu!.contains(this.game.keys.mouseX, this.game.keys.mouseY);
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Java mousePressed
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnMenu!.contains(click.x, click.y)) {
        this.game.enterState(0);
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

    // Port of CutsceneEnd.java render()
    if (this.image) ctx.drawImage(this.image, 0, 0);
    this.btnMenu!.render(ctx);

    if (this.imgClassement) ctx.drawImage(this.imgClassement, 360, 405);
    if (this.imgVotrepartie) ctx.drawImage(this.imgVotrepartie, 10, 405);

    // Text labels (Slick default font ~16px Courier)
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Altitude: ${this.nbAltitude} km`, 70, 505);
    ctx.fillText(`Astéroides detruits: ${this.nbAst}`, 70, 535);
    ctx.fillText(`Monstres tués: ${this.nbKill}`, 70, 565);

    ctx.fillText(`Altitude: ${this.bestNbAltitude} km`, 420, 505);
    ctx.fillText(`Astéroides detruits: ${this.bestNbAst}`, 420, 535);
    ctx.fillText(`Monstres tués: ${this.bestNbKill}`, 420, 565);

    // Vertical divider line (Slick drawLine → canvas lineTo)
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(357, 415);
    ctx.lineTo(357, 615);
    ctx.stroke();
  }
}