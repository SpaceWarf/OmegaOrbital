import { GameState } from './GameState';
import { Vaisseau } from '../objects/Vaisseau';
import { Vector2 } from '../objects/Vector2';
import { Niveau } from '../niveaux/Niveau';
import { Terre } from '../niveaux/Terre';
import { Mars } from '../niveaux/Mars';
import { Arcade } from '../niveaux/Arcade';
import { Bouton } from '../objects/Bouton';
import { Fusee } from '../objects/Fusee';
import { loadImage, tryGetImage } from '../core/Assets';
import { javaNum } from '../objects/JavaNumbers';

/**
 * State 3 — Launch sequence (Decollage). Port of states/Decollage.java.
 *
 * The player adjusts thrust with Up/Down or W/S keys, then presses Enter/Space
 * or clicks the launch button to start the physics simulation. If the ship's
 * thrust-to-weight ratio is sufficient it climbs; if not, it crashes. Once the
 * ship reaches y <= -200 the gameplay window (state 4) takes over.
 */
export class DecollageState extends GameState {
  private vaisseau: Vaisseau | null = null;
  private imgBackground: HTMLImageElement | null = null;
  private imgPopUp: HTMLImageElement | null = null;
  private imgExplosion: HTMLImageElement | null = null;

  private crashed = false;
  private launched = false;

  private btnOptions: Bouton | null = null;
  private btnDecoller: Bouton | null = null;

  private niveauActuel: Niveau | null = null;
  private loaded = false;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Decollage/MessageNoob.png'),
      loadImage('assets/Boutons/Options.png'),
      loadImage('assets/Decollage/boutonDecoller.png'),
      loadImage('assets/Decollage/Explosion.gif'),
    ]).then(([popUp, optsBtn, decBtn, explosion]) => {
      this.imgPopUp = popUp;
      this.imgExplosion = explosion;

      this.vaisseau = new Vaisseau(new Vector2(250, 500), new Vector2(0, 0));

      this.btnOptions = new Bouton(optsBtn);
      this.btnOptions.setHitbox(510, 0, 37, 40);

      this.btnDecoller = new Bouton(decBtn);
      this.btnDecoller.setHitbox(578, 350, 146, 171);

      this.loaded = true;
    });
  }

  /**
   * Called by CutsceneMid before entering: sets up the level and resets the ship.
   */
  nouveauDecollage(nouveauNiveau: Niveau): void {
    this.niveauActuel = nouveauNiveau;

    // Java switch on IDniveau: 1 → Terre, 2 → Mars
    const id = this.niveauActuel.getIDniveau();
    if (id === 1) {
      this.niveauActuel = new Terre(
        'assets/Decollage/launch_bg.png',
        'assets/Sprites/monstre.png',
        'assets/Astéroides/ast4.png',
        'assets/Sprites/pacman.png'
      );
    } else if (id === 2) {
      this.niveauActuel = new Mars(
        'assets/Decollage/launch_bg_Mars.png',
        'assets/Sprites/monstre_mars.png',
        'assets/Astéroides/ast2_mars.png',
        'assets/Sprites/pacman_mars.png'
      );
    }

    this.vaisseau!.init();
    this.vaisseau!.setVectPos(new Vector2(250, 500));
    this.vaisseau!.setVectSpeed(new Vector2(0, 0));
    this.vaisseau!.setAcceleration(new Vector2(0, 0.25));
    this.crashed = false;
    this.launched = false;
    this.imgBackground = tryGetImage(this.niveauActuel.getBackground()) ?? null;
  }

  override update(t: number): void {
    if (!this.loaded || !this.vaisseau || !this.niveauActuel) return;

    if (this.launched && !this.crashed) {
      this.vaisseau.updateRessources();
      this.vaisseau.accelereMouvement(t, this.niveauActuel.getGravite());
      this.calculeCrashed();
    }

    if (this.vaisseau.getVectPos().getY() <= -200) {
      // Hand off to the gameplay window with the remaining fuel fraction.
      const fenetreJeu = this.game.getState(4) as import('./FenetreJeuState').FenetreJeuState;
      const fuelRestant = this.vaisseau.getFuelRestant();
      const fuelMax = this.vaisseau.getFuelMax();
      fenetreJeu.nouvelleScene(this.niveauActuel, fuelRestant / fuelMax);
      this.game.enterState(4);
    }

    this.ajusterThrottle();
    this.gererEntrees();
    this.gererSouris();
  }

  /** Java mousePressed: options button → state 8, launch button → launched=true. */
  private gererSouris(): void {
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnOptions!.contains(click.x, click.y)) {
        // XOR quirk: set Options.isTerre(false) for Arcade ^ Mars levels.
        if ((this.niveauActuel instanceof Arcade) !==
            (this.niveauActuel instanceof Mars)) {
          const options = this.game.getState(8) as import('./OptionsState').OptionsState;
          options.isTerre(false);
        }
        this.game.enterState(8);
        return;
      }
      if (this.btnDecoller!.contains(click.x, click.y)) {
        this.launched = true;
      }
    }
  }

  /** Java keyReleased + mouseReleased: crashed → Hangar, ESC → Options, Enter/Space → launch. */
  private gererEntrees(): void {
    const keys = this.game.keys;

    // Key releases (Java: keyReleased)
    for (const code of keys.takeKeyReleases()) {
      if (this.crashed) {
        // Any key release while crashed returns to the Hangar (state 2).
        this.game.enterState(2);
        return;
      }
      if (code === 'Escape') {
        // XOR quirk: set Options.isTerre(false) for Arcade ^ Mars levels.
        if ((this.niveauActuel instanceof Arcade) !==
            (this.niveauActuel instanceof Mars)) {
          const options = this.game.getState(8) as import('./OptionsState').OptionsState;
          options.isTerre(false);
        }
        this.game.enterState(8);
        return;
      }
      if (code === 'Enter' || code === 'Space') {
        this.launched = true;
      }
    }

    // Mouse release (Java: mouseReleased) — any button while crashed → Hangar.
    if (this.crashed && keys.takeMouseUp()) {
      this.game.enterState(2);
    }
  }

  private ajusterThrottle(): void {
    const keys = this.game.keys;
    if (keys.isKeyDown('ArrowUp') || keys.isKeyDown('KeyW')) {
      if (this.vaisseau!.getPoucentagePoussee() < 100) {
        this.vaisseau!.setPourcentagePoussee(this.vaisseau!.getPoucentagePoussee() + 1);
      }
    }
    if (keys.isKeyDown('ArrowDown') || keys.isKeyDown('KeyS')) {
      if (this.vaisseau!.getPoucentagePoussee() > 0) {
        this.vaisseau!.setPourcentagePoussee(this.vaisseau!.getPoucentagePoussee() - 1);
      }
    }
  }

  private calculeCrashed(): void {
    if (this.vaisseau!.getVectPos().getY() >= 600) {
      this.vaisseau!.setPourcentagePoussee(0);
      this.vaisseau!.setVectSpeed(new Vector2(0, 0));
      this.crashed = true;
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

    const hudContour = tryGetImage('assets/HUD/contour.png');
    if (hudContour) ctx.drawImage(hudContour, 550, 0);

    if (this.imgBackground) ctx.drawImage(this.imgBackground, 0, 0);

    // Text labels (Slick default font ~16px Courier)
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Appuyez sur Entrée pour décoller!', 50, 50);

    const fusee = Fusee.getInstance();
    ctx.fillText('Poussée totale: ', 560, 125);
    ctx.fillText(`${fusee.getPousseeMax()}`, 565, 145);

    ctx.fillText('Isp total: ', 560, 165);
    ctx.fillText(`${javaNum(fusee.getIspTotal())}`, 565, 185);

    ctx.fillText('Fuel total: ', 560, 205);
    ctx.fillText(`${fusee.getFuelMax()}`, 565, 225);

    ctx.fillText('Débit massique max.: ', 560, 245);
    ctx.fillText(`${javaNum(fusee.getDebitMassiqueMax())}`, 565, 265);

    const ratio = this.vaisseau!.getPousseeMax() / this.vaisseau!.getMasseMax();
    const gravite = this.niveauActuel!.getGravite();
    ctx.fillText('Rapport poussée-masse: ', 560, 455);
    ctx.fillText(`${javaNum(ratio)}`, 565, 475);

    ctx.fillText('Gravité: ', 560, 495);
    ctx.fillText(`${javaNum(gravite)}`, 565, 515);

    // Warning message: green/yellow/red based on thrust ratio vs gravity
    if (ratio >= gravite && this.vaisseau!.getFuelRestant() > 0) {
      ctx.fillStyle = '#0f0';
      ctx.fillText('Votre vaisseau', 560, 570);
      ctx.fillText("est prêt à décoller.", 560, 590);
      ctx.fillStyle = '#fff';
    } else if (ratio < gravite && ratio > gravite - 2 && this.vaisseau!.getFuelRestant() > 0) {
      ctx.fillStyle = '#ff0';
      ctx.fillText('Votre vaisseau', 560, 570);
      ctx.fillText("risque de s'écraser.", 560, 590);
      ctx.fillStyle = '#fff';
    } else {
      ctx.fillStyle = '#f00';
      ctx.fillText('Votre vaisseau', 560, 570);
      ctx.fillText("va s'écraser.", 560, 590);
      ctx.fillStyle = '#fff';
    }

    ctx.fillText('Poussée: ', 565, 645);
    ctx.fillText(`${this.vaisseau!.getPoucentagePoussee()}`, 570, 665);

    ctx.fillText('Fuel restant: ', 565, 695);
    ctx.fillText(`${javaNum(this.vaisseau!.getFuelRestant())}`, 570, 715);

    ctx.fillText('Masse restante: ', 565, 735);
    ctx.fillText(`${javaNum(this.vaisseau!.getMasseRestante())}`, 570, 755);

    this.btnOptions!.render(ctx);
    this.btnDecoller!.render(ctx);
    this.vaisseau!.render(ctx);

    if (this.crashed) {
      if (this.imgPopUp) ctx.drawImage(this.imgPopUp, 86, 100);
      if (this.imgExplosion) {
        const vx = this.vaisseau!.getVectPos().getX();
        const vy = this.vaisseau!.getVectPos().getY();
        const vw = this.vaisseau!.getWidth();
        const vh = this.vaisseau!.getHeight();
        ctx.drawImage(
          this.imgExplosion,
          vx + vw / 2 - this.imgExplosion.naturalWidth / 2,
          vy + vh / 2 - this.imgExplosion.naturalHeight / 2
        );
      }
    }
  }
}