import { GameState } from './GameState';
import { HangarState } from './HangarState';
import { FenetreJeuState } from './FenetreJeuState';
import { Terre } from '../niveaux/Terre';
import { Arcade } from '../niveaux/Arcade';
import { Niveau } from '../niveaux/Niveau';
import { Fusee } from '../objects/Fusee';
import { Cockpit } from '../pieces/Cockpit';
import { FuelTank } from '../pieces/FuelTank';
import { Moteur } from '../pieces/Moteur';
import { Nez } from '../pieces/Nez';
import { Ailerons } from '../pieces/Ailerons';
import { Piece } from '../pieces/Piece';
import { Direction } from '../pieces/Direction';
import { Rectangle } from '../objects/Rectangle';
import { loadImage } from '../core/Assets';
import { Bouton } from '../objects/Bouton';

/** Asset paths for the Earth level imagery (ImageFiles.java). */
const TERRE_IMAGES = {
  background: 'assets/Decollage/launch_bg.png',
  monstres: 'assets/Sprites/monstre.png',
  asteroides: 'assets/Astéroides/ast4.png',
  boss: 'assets/Sprites/pacman.png',
};

/**
 * State 0 — Main Menu. Port of states/Menu.java.
 *
 * Layout (matches the Java original, 750×800 display):
 * - MenuPrincipalBackground.png (550×800) drawn at (100, 0)
 * - porteGauche.png (100×800) at (0, 0), porteDroite.png at (650, 0)
 * - 4 image buttons with hitboxes at x=180, y=300/420/540/660 (391×71)
 *
 * Menu.java keeps a `niveauActuel` field (a Terre level, created in the
 * constructor) that is handed to the Hangar when the player clicks "Aventure
 * Spatiale". The Arcade button builds the basic ship (initialiseVaisseau) and
 * jumps straight into the gameplay window with an Arcade level — note the Java
 * original builds the Arcade level with the TERRE images (quirk preserved).
 */
export class MenuState extends GameState {
  private background: HTMLImageElement | null = null;
  private porteGauche: HTMLImageElement | null = null;
  private porteDroite: HTMLImageElement | null = null;

  private btnAventure!: Bouton;
  private btnArcade!: Bouton;
  private btnInstructions!: Bouton;
  private btnQuitter!: Bouton;

  /** Java Menu.niveauActuel: a Terre level created in the constructor. */
  private niveauActuel: Niveau;

  /** Java Menu.listePiecesVaisseauBasique: the basic ship built by initialiseVaisseau(). */
  private listePiecesVaisseauBasique: Piece[] = [];

  private loaded = false;
  private loadError: string | null = null;

  constructor() {
    super();
    // Java Menu(): niveauActuel = new Terre(terre images)
    this.niveauActuel = new Terre(
      TERRE_IMAGES.background,
      TERRE_IMAGES.monstres,
      TERRE_IMAGES.asteroides,
      TERRE_IMAGES.boss
    );
  }

  override init(game: import('../core/Game').Game): void {
    super.init(game);
    this.initialiseVaisseau();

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

  /**
   * Java Menu.initialiseVaisseau(): builds the basic ship used by the Arcade
   * mode — cockpit (500 kg), blue fuel tank (250 kg tank + 100000 kg fuel),
   * pink motor (1500 kg, 2600 thrust), blue nose (1 laser, 30 kg) and two
   * durid wings (25 kg, aero 30).
   */
  private initialiseVaisseau(): void {
    const cockpit = new Cockpit('assets/Pieces/cockpit.png');
    cockpit.setRectHitbox(new Rectangle(75, 75, 75, 75));
    cockpit.setMasse(500);

    const fuel = new FuelTank('assets/Pieces/corpsBleu.png');
    fuel.setMasseTank(250);
    fuel.setMasseFuel(100000);
    fuel.setRectHitbox(new Rectangle(75, 150, 75, 75));

    const moteur = new Moteur('assets/Pieces/moteurPink.png');
    moteur.setMasse(1500);
    moteur.setIspAir(12550);
    moteur.setIspVide(14525);
    moteur.setPoussee(2600);
    moteur.setRectHitbox(new Rectangle(75, 225, 75, 75));

    const nez = new Nez('assets/Pieces/Nez/nezBleuU.png');
    nez.setNbrLasers(1);
    nez.setMasse(30);
    nez.setPointe('HAUT' as Direction);
    nez.setRectHitbox(new Rectangle(75, 0, 75, 75));

    const aileronDroit = new Ailerons('assets/Pieces/ailesDuridD.png');
    aileronDroit.setMasse(25);
    aileronDroit.setAerodynamisme(30);
    aileronDroit.setRectHitbox(new Rectangle(150, 75, 75, 75));

    const aileronGauche = new Ailerons('assets/Pieces/ailesDuridG.png');
    aileronGauche.setMasse(25);
    aileronGauche.setAerodynamisme(30);
    aileronGauche.setRectHitbox(new Rectangle(0, 75, 75, 75));

    // Java add order: cockpit, aileronDroit, aileronGauche, moteur, nez, fuel
    this.listePiecesVaisseauBasique.push(cockpit);
    this.listePiecesVaisseauBasique.push(aileronDroit);
    this.listePiecesVaisseauBasique.push(aileronGauche);
    this.listePiecesVaisseauBasique.push(moteur);
    this.listePiecesVaisseauBasique.push(nez);
    this.listePiecesVaisseauBasique.push(fuel);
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
        // Java: ((Hangar) game.getState(2)).creerNouveauHangar(niveauActuel); enterState(1)
        const hangar = this.game.getState(2) as HangarState;
        hangar.creerNouveauHangar(this.niveauActuel);
        this.game.enterState(1);
        return;
      }

      if (this.btnArcade.contains(click.x, click.y)) {
        // Java: builds the basic ship and starts the Arcade level (state 4)
        Fusee.getInstance().construireVaisseau(this.listePiecesVaisseauBasique);
        const fenetreJeu = this.game.getState(4) as FenetreJeuState;
        // Quirk preserved: the Arcade level is built with the TERRE images.
        fenetreJeu.nouvelleScene(
          new Arcade(
            TERRE_IMAGES.background,
            TERRE_IMAGES.monstres,
            TERRE_IMAGES.asteroides,
            TERRE_IMAGES.boss
          ),
          1
        );
        this.game.enterState(4);
        return;
      }

      if (this.btnInstructions.contains(click.x, click.y)) {
        // Java: game.enterState(9)
        this.game.enterState(9);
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