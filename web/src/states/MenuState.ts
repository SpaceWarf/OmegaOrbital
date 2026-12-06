import { GameState } from './GameState';
import { PlaceholderState } from './PlaceholderState';
import { CutsceneStartState } from './CutsceneStartState';
import { InstructionsState } from './InstructionsState';
import { GameplayState } from './GameplayState';
import { loadImage } from '../core/Assets';
import { Bouton } from '../objects/Bouton';

/**
 * State 0 — Main Menu. Port of states/Menu.java.
 *
 * Layout (matches the Java original, 750×800 display):
 * - MenuPrincipalBackground.png (550×800) drawn at (100, 0)
 * - porteGauche.png (100×800) at (0, 0), porteDroite.png at (650, 0)
 * - 4 image buttons with hitboxes at x=180, y=300/420/540/660 (391×71)
 */
export class MenuState extends GameState {
  private background: HTMLImageElement | null = null;
  private porteGauche: HTMLImageElement | null = null;
  private porteDroite: HTMLImageElement | null = null;

  private btnAventure!: Bouton;
  private btnArcade!: Bouton;
  private btnInstructions!: Bouton;
  private btnQuitter!: Bouton;

  private loaded = false;
  private loadError: string | null = null;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/MenuPrincipal/MenuPrincipalBackground.png'),
      loadImage('assets/MenuPrincipal/porteGauche.png'),
      loadImage('assets/MenuPrincipal/porteDroite.png'),
      loadImage('assets/MenuPrincipal/btnMenuAventureSpatiale.png'),
      loadImage('assets/MenuPrincipal/btnMenuArcade.png'),
      loadImage('assets/MenuPrincipal/btnMenuInstructions.png'),
      loadImage('assets/MenuPrincipal/btnMenuQuitter.png'),
    ])
      .then(([bg, pg, pd, aventure, arcade, instructions, quitter]) => {
        this.background = bg;
        this.porteGauche = pg;
        this.porteDroite = pd;

        // Hitboxes copied from Menu.java init()
        this.btnAventure = new Bouton(aventure);
        this.btnAventure.setHitbox(180, 300, 391, 71);

        this.btnArcade = new Bouton(arcade);
        this.btnArcade.setHitbox(180, 420, 391, 71);

        this.btnInstructions = new Bouton(instructions);
        this.btnInstructions.setHitbox(180, 540, 391, 71);

        this.btnQuitter = new Bouton(quitter);
        this.btnQuitter.setHitbox(180, 660, 391, 71);

        this.loaded = true;
      })
      .catch((err: Error) => {
        this.loadError = err.message;
        console.error(err);
      });
  }

  override update(): void {
    if (!this.loaded) return;

    // Hover cursor feedback (the Java original has none, but the web should)
    const mx = this.game.keys.mouseX;
    const my = this.game.keys.mouseY;
    const hovering =
      this.btnAventure.contains(mx, my) ||
      this.btnArcade.contains(mx, my) ||
      this.btnInstructions.contains(mx, my) ||
      this.btnQuitter.contains(mx, my);
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');

    // Port of Menu.java mousePressed(int, int, int)
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnAventure.contains(click.x, click.y)) {
        // Java: enterState(1) — the cutscene start, which leads to the Hangar (2)
        this.game.changeState(
          new CutsceneStartState(() =>
            this.game.changeState(
              new PlaceholderState('Hangar — Atelier de fusée', () =>
                this.game.changeState(new MenuState())
              )
            )
          )
        );
        return;
      }

      if (this.btnArcade.contains(click.x, click.y)) {
        // Java: builds the basic ship and starts the Arcade level (state 4)
        this.game.changeState(new GameplayState());
        return;
      }

      if (this.btnInstructions.contains(click.x, click.y)) {
        // Java: game.enterState(9)
        this.game.changeState(
          new InstructionsState(() => this.game.changeState(new MenuState()))
        );
        return;
      }

      if (this.btnQuitter.contains(click.x, click.y)) {
        // Java: System.exit(0) — browsers won't let us close a tab we didn't open
        this.quit();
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

    // Port of Menu.java render()
    if (this.background) ctx.drawImage(this.background, 100, 0);
    if (this.porteGauche) ctx.drawImage(this.porteGauche, 0, 0);
    if (this.porteDroite) ctx.drawImage(this.porteDroite, 650, 0);

    this.btnAventure.render(ctx);
    this.btnArcade.render(ctx);
    this.btnQuitter.render(ctx);
    this.btnInstructions.render(ctx);
  }

  override dispose(): void {
    this.game.keys.setCursor('default');
  }

  private quit(): void {
    window.close();
    // If the browser refuses to close the tab, show a farewell message
    window.setTimeout(() => {
      // Still open — the user can close the tab manually
      console.info('Oméga Orbital: you can close this tab.');
    }, 300);
  }
}
