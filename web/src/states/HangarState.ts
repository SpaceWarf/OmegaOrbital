import { GameState } from './GameState';
import { Bouton } from '../objects/Bouton';
import { Affichable } from '../objects/Affichable';
import { Piece } from '../pieces/Piece';
import { Moteur } from '../pieces/Moteur';
import { Nez } from '../pieces/Nez';
import { Ailerons } from '../pieces/Ailerons';
import { FuelTank } from '../pieces/FuelTank';
import { Structure } from '../pieces/Structure';
import { Cockpit } from '../pieces/Cockpit';
import { Direction, VALEURS, getOppose, getAdjacent, dirX, dirY } from '../pieces/Direction';
import { Equations } from '../objects/Equations';
import { Rectangle } from '../objects/Rectangle';
import { Niveau } from '../niveaux/Niveau';
import { Terre } from '../niveaux/Terre';
import { Fusee } from '../objects/Fusee';
import { loadImage } from '../core/Assets';

/** Config files read by initialisePieces(), in the Java order. */
const CONFIG_FILES = ['Moteur', 'Ailerons', 'Nez', 'FuelTank', 'Structure'] as const;
type PieceKind = (typeof CONFIG_FILES)[number];

/**
 * State 2 — Hangar (rocket builder). Port of states/Hangar.java.
 *
 * The player assembles a ship from parts listed in config/*.txt:
 *  - tab buttons (Nez/Ailerons/Moteurs/Tank/Autre) list matching parts in the
 *    right-hand column at (600, 325 + n*78)
 *  - left-click a part to pick up a copy and drag it; release to place it when
 *    the ship is connected and not overlapping
 *  - right-click a placed/shown part for its info vignette
 *  - arrow keys / WASD move the whole ship; 0 resets it to the lone cockpit
 *  - ENTER / 1 / the décollage button fills holes and launches (state 3)
 *  - ESC / the options button opens Options (state 8)
 */
export class HangarState extends GameState {
  private imgBackground: HTMLImageElement | null = null;
  private imgMessage: HTMLImageElement | null = null;
  private imgCentreMasse: HTMLImageElement | null = null;
  private imgCentrePoussee: HTMLImageElement | null = null;
  private imgHudContour: HTMLImageElement | null = null;

  /** Button images kept so creerNouveauHangar can rebuild the buttons (Java re-instantiates them). */
  private btnImages: HTMLImageElement[] | null = null;

  private isPieceEnDeplacement = false;
  private isPiecePrecedemmentPlacee = false;
  private isAfficheTexte = false;

  private pieceDeplacee: Piece | null = null;
  private piecePrecedente: Piece | null = null;
  private cockpit: Piece | null = null;

  private btnTrash!: Bouton;
  private btnBas!: Bouton;
  private btnHaut!: Bouton;
  private btnGauche!: Bouton;
  private btnDroite!: Bouton;
  private btnNez!: Bouton;
  private btnTank!: Bouton;
  private btnMoteur!: Bouton;
  private btnAilerons!: Bouton;
  private btnOptions!: Bouton;
  private btnAutre!: Bouton;
  private btnDecollage!: Bouton;

  private listePiecesAPlacer: Piece[] = [];
  private listePiecesAffichees: Piece[] = [];
  private listePiecesPlacees: Piece[] = [];
  private listePieceBougee: Piece[] = [];
  private listeBoutons: Bouton[] = [];
  private listeAAfficher: Affichable[] = [];

  private readonly DIST_DEPLACEMENT = 5;
  private readonly LARGEUR_PIECE = 75;

  private messageTexte = '';
  private loaded = false;
  private loadError: string | null = null;

  /** Java Hangar.niveauActuel: the level the hangar will launch into. */
  private niveauActuel: Niveau | null = null;

  /** Cached config text (Java re-reads config/*.txt on every creerNouveauHangar). */
  private cfgTexts: string[] | null = null;

  override init(game: import('../core/Game').Game): void {
    super.init(game);
    this.resetLists();
    // Java Hangar.init(): niveauActuel = new Terre(terre images)
    this.niveauActuel = new Terre(
      'assets/Decollage/launch_bg.png',
      'assets/Sprites/monstre.png',
      'assets/Astéroides/ast4.png',
      'assets/Sprites/pacman.png'
    );

    const imgPromises = Promise.all([
      loadImage('assets/Hangar/hangar_bg.png'),
      loadImage('assets/Hangar/message.png'),
      loadImage('assets/Hangar/centreRed.png'),
      loadImage('assets/Hangar/centreGreen.png'),
      loadImage('assets/HUD/contour.png'),
      loadImage('assets/Boutons/trashCanBONNE.png'),
      loadImage('assets/Boutons/flecheBas.png'),
      loadImage('assets/Boutons/flecheHaut.png'),
      loadImage('assets/Boutons/flecheGauche.png'),
      loadImage('assets/Boutons/flecheDroite.png'),
      loadImage('assets/Boutons/ToggleNez.png'),
      loadImage('assets/Boutons/ToggleAilerons.png'),
      loadImage('assets/Boutons/ToggleMoteurs.png'),
      loadImage('assets/Boutons/ToggleTank.png'),
      loadImage('assets/Boutons/ToggleAutre.png'),
      loadImage('assets/Boutons/OptionsHg.png'),
      loadImage('assets/Hangar/boutonDecollage.png'),
    ]);

    const cfgPromises = Promise.all(
      CONFIG_FILES.map((name) =>
        fetch(`config/${name}.txt`)
          .then((r) => {
            if (!r.ok) throw new Error(`config/${name}.txt: HTTP ${r.status}`);
            return r.text();
          })
      )
    );

    Promise.all([imgPromises, cfgPromises])
      .then(([imgs, cfgs]) => {
        const [
          bg, msg, centreMasse, centrePoussee, contour,
          trash, flecheBas, flecheHaut, flecheGauche, flecheDroite,
          toggleNez, toggleAilerons, toggleMoteurs, toggleTank, toggleAutre,
          optionsHg, boutonDecollage,
        ] = imgs;

        this.imgBackground = bg;
        this.imgMessage = msg;
        this.imgCentreMasse = centreMasse;
        this.imgCentrePoussee = centrePoussee;
        this.imgHudContour = contour;
        this.cfgTexts = cfgs;

        this.instancieBoutons([trash, flecheBas, flecheHaut, flecheGauche, flecheDroite, toggleNez, toggleAilerons, toggleMoteurs, toggleTank, toggleAutre, optionsHg, boutonDecollage]);
        this.initialisePieces(cfgs);
        this.loaded = true;
      })
      .catch((err: Error) => {
        this.loadError = err.message;
        console.error(err);
      });
  }

  private resetLists(): void {
    this.listePiecesAPlacer = [];
    this.listePiecesAffichees = [];
    this.listePiecesPlacees = [];
    this.listePieceBougee = [];
    this.listeBoutons = [];
    this.listeAAfficher = [];
    this.isPieceEnDeplacement = false;
    this.isPiecePrecedemmentPlacee = false;
    this.pieceDeplacee = null;
    this.piecePrecedente = null;
    this.cockpit = null;
  }

  override update(): void {
    if (!this.loaded) return;

    // Java update(): pieces with zero mass (empty fillers) leave the placed list
    for (const p of this.listePiecesPlacees) {
      if (p.getMasse() === 0) {
        this.listePieceBougee.push(p);
      }
    }
    this.listeAAfficher = [];
    this.listePiecesPlacees = this.listePiecesPlacees.filter(
      (p) => !this.listePieceBougee.some((b) => b.equals(p))
    );
    this.listePieceBougee = [];

    if (this.isPieceEnDeplacement && this.pieceDeplacee) {
      // Java: the dragged piece's hitbox follows the mouse (top-left at cursor)
      this.pieceDeplacee.setRectHitbox(
        new Rectangle(
          this.game.keys.mouseX,
          this.game.keys.mouseY,
          this.pieceDeplacee.WIDTH,
          this.pieceDeplacee.HEIGHT
        )
      );
      this.listeAAfficher.push(this.pieceDeplacee);
    }

    this.listeAAfficher.push(...this.listePiecesPlacees);
    this.listeAAfficher.push(...this.listePiecesAffichees);
    this.listeAAfficher.push(...this.listeBoutons);

    this.deplacerVaisseau();
    this.gererSouris();
    this.gererClavier();
  }

  /** Java keyReleased(): 1/ENTER launches, ESC opens options, 0 resets, SPACE drops. */
  private gererClavier(): void {
    for (const code of this.game.keys.takeKeyReleases()) {
      if (code === 'Digit1' || code === 'Enter') {
        this.lancerDecollage();
        return;
      }
      if (code === 'Escape') {
        // Java: ((Options) game.getState(8)).isTerre(true); game.enterState(8);
        const options = this.game.getState(8) as import('./OptionsState').OptionsState;
        options.isTerre(true);
        this.game.enterState(8);
        return;
      }
      if (code === 'Digit0') {
        this.listePiecesPlacees = [];
        if (this.cockpit) {
          this.listePiecesPlacees.push(this.cockpit);
        }
        this.reinitCockpit();
      }
      if (code === 'Space') {
        if (this.isPieceEnDeplacement && this.cockpit && this.isConnected(this.cockpit)) {
          this.isPieceEnDeplacement = false;
        }
      }
    }
  }

  /** Java mousePressed(i, i1, i2) + mouseReleased, processed from input queues. */
  private gererSouris(): void {
    // Right-click: info vignettes (Java: i == 1 branch)
    for (const pos of this.game.keys.takeRightClicks()) {
      for (const pie of [...this.listePiecesPlacees, ...this.listePiecesAffichees]) {
        if (pie.getRectHitbox().contains(pos.x, pos.y)) {
          pie.setCliquee(true);
          pie.setxVignette(pos.x);
          pie.setyVignette(pos.y);
        }
      }
    }

    // Left-click (Java: i == 0 branch)
    for (const click of this.game.keys.takeClicks()) {
      if (this.btnBas.contains(click.x, click.y)) {
        this.move(this.LARGEUR_PIECE);
      } else if (this.btnHaut.contains(click.x, click.y)) {
        this.move(-this.LARGEUR_PIECE);
      } else if (this.btnGauche.contains(click.x, click.y)) {
        this.translate(-this.LARGEUR_PIECE);
      } else if (this.btnDroite.contains(click.x, click.y)) {
        this.translate(this.LARGEUR_PIECE);
      } else if (this.btnNez.contains(click.x, click.y)) {
        this.afficherPiecesType('Nez');
      } else if (this.btnAilerons.contains(click.x, click.y)) {
        this.afficherPiecesType('Ailerons');
      } else if (this.btnMoteur.contains(click.x, click.y)) {
        this.afficherPiecesType('Moteur');
      } else if (this.btnTank.contains(click.x, click.y)) {
        this.afficherPiecesType('FuelTank');
      } else if (this.btnAutre.contains(click.x, click.y)) {
        this.afficherPiecesType('Structure');
      } else if (this.btnOptions.contains(click.x, click.y)) {
        // Java: ((Options) game.getState(8)).isTerre(true); game.enterState(8);
        const options = this.game.getState(8) as import('./OptionsState').OptionsState;
        options.isTerre(true);
        this.game.enterState(8);
        return;
      } else if (this.btnTrash.contains(click.x, click.y)) {
        this.listePiecesPlacees = [];
        if (this.cockpit) {
          this.listePiecesPlacees.push(this.cockpit);
        }
        this.reinitCockpit();
      } else if (this.btnDecollage.contains(click.x, click.y)) {
        this.lancerDecollage();
        return;
      } else {
        this.pickUpPiece(click.x, click.y);
      }
    }

    // Mouse release: try to place the dragged piece (Java: mouseReleased)
    if (this.game.keys.takeMouseUp()) {
      if (this.isPieceEnDeplacement && this.pieceDeplacee) {
        this.trouveSiOnPlace();
        this.isPieceEnDeplacement = false;
      }
      for (const pie of this.listePiecesAPlacer) {
        if (pie.isCliqueeFlag()) pie.setCliquee(false);
      }
      for (const pie of this.listePiecesPlacees) {
        if (pie.isCliqueeFlag()) pie.setCliquee(false);
      }
    }

    // Hover cursor feedback (web addition, consistent with other states)
    const mx = this.game.keys.mouseX;
    const my = this.game.keys.mouseY;
    const hovering = this.listeBoutons.some((b) => b.contains(mx, my));
    this.game.keys.setCursor(hovering ? 'pointer' : 'default');
  }

  /** Java mousePressed else-branch: pick up a piece copy under the cursor. */
  private pickUpPiece(x: number, y: number): void {
    for (const piece of this.listePiecesAffichees) {
      if (piece.getRectHitbox().contains(x, y)) {
        this.isPieceEnDeplacement = true;
        this.pieceDeplacee = piece.retourneCopie();
      }
    }
    for (const piece of this.listePiecesPlacees) {
      if (piece.getRectHitbox().contains(x, y) && !piece.equals(this.cockpit!)) {
        this.isPiecePrecedemmentPlacee = true;
        this.isPieceEnDeplacement = true;
        this.pieceDeplacee = piece.retourneCopie();
        this.piecePrecedente = piece.retourneCopie();
        this.piecePrecedente.setMap(piece.getMap());
        piece.detruitPiece();
        this.listePieceBougee.push(piece);
      }
    }
  }

  /** Uses arrow keys / WASD to move the whole ship continuously. */
  private deplacerVaisseau(): void {
    if (this.game.keys.isKeyDown('ArrowDown') || this.game.keys.isKeyDown('KeyS')) {
      this.move(this.DIST_DEPLACEMENT);
    }
    if (this.game.keys.isKeyDown('ArrowUp') || this.game.keys.isKeyDown('KeyW')) {
      this.move(-this.DIST_DEPLACEMENT);
    }
    if (this.game.keys.isKeyDown('ArrowLeft') || this.game.keys.isKeyDown('KeyA')) {
      this.translate(-this.DIST_DEPLACEMENT);
    }
    if (this.game.keys.isKeyDown('ArrowRight') || this.game.keys.isKeyDown('KeyD')) {
      this.translate(this.DIST_DEPLACEMENT);
    }
  }

  private move(i: number): void {
    for (const pie of this.listePiecesPlacees) {
      pie.setRectHitbox(new Rectangle(pie.getX(), pie.getY() + i, pie.WIDTH, pie.HEIGHT));
    }
  }

  private translate(i: number): void {
    for (const pie of this.listePiecesPlacees) {
      pie.setRectHitbox(new Rectangle(pie.getX() + i, pie.getY(), pie.WIDTH, pie.HEIGHT));
    }
  }

  private reinitCockpit(): void {
    this.cockpit?.retireTout();
  }

  /** Java instancieBoutons(): the 12 hangar buttons with their hitboxes. */
  private instancieBoutons(imgs: HTMLImageElement[]): void {
    const [
      trash, flecheBas, flecheHaut, flecheGauche, flecheDroite,
      toggleNez, toggleAilerons, toggleMoteurs, toggleTank, toggleAutre,
      optionsHg, boutonDecollage,
    ] = imgs;
    this.btnImages = imgs;
    this.btnTrash = new Bouton(trash);
    this.btnTrash.setHitbox(580, 720, 50, 62);

    this.btnBas = new Bouton(flecheBas);
    this.btnBas.setHitbox(50, 210, 42, 56);

    this.btnHaut = new Bouton(flecheHaut);
    this.btnHaut.setHitbox(50, 130, 42, 56);

    this.btnGauche = new Bouton(flecheGauche);
    this.btnGauche.setHitbox(5, 175, 56, 42);

    this.btnDroite = new Bouton(flecheDroite);
    this.btnDroite.setHitbox(80, 175, 56, 42);

    this.btnNez = new Bouton(toggleNez);
    this.btnNez.setHitbox(585, 70, 134, 34);

    this.btnAilerons = new Bouton(toggleAilerons);
    this.btnAilerons.setHitbox(585, 115, 134, 34);

    this.btnMoteur = new Bouton(toggleMoteurs);
    this.btnMoteur.setHitbox(585, 200, 134, 34);

    this.btnTank = new Bouton(toggleTank);
    this.btnTank.setHitbox(585, 160, 134, 34);

    this.btnOptions = new Bouton(optionsHg);
    this.btnOptions.setHitbox(650, 720, 60, 65);

    this.btnAutre = new Bouton(toggleAutre);
    this.btnAutre.setHitbox(585, 240, 134, 34);

    this.btnDecollage = new Bouton(boutonDecollage);
    this.btnDecollage.setHitbox(460, 750, 80, 42);

    this.listeBoutons = [
      this.btnTrash,
      this.btnBas,
      this.btnHaut,
      this.btnGauche,
      this.btnDroite,
      this.btnNez,
      this.btnAilerons,
      this.btnTank,
      this.btnMoteur,
      this.btnOptions,
      this.btnAutre,
      this.btnDecollage,
    ];
  }

  /**
   * Java initialisePieces(): reads config/*.txt (nom-piece-masse-...) and
   * builds the parts catalog, then creates the starting cockpit.
   */
  private initialisePieces(cfgs: string[]): void {
    // Java skips the first line (the header) of each config file.
    const rows = (text: string): string[] =>
      text.split(/\r?\n/).slice(1).filter((l) => l.trim() !== '');

    // Moteurs: nom-piece-masse-IspAir-IspVide-Poussee
    for (const line of rows(cfgs[0])) {
      const t = line.split('-');
      const m = new Moteur(t[1]);
      m.setName(t[0]);
      m.setIspAir(Number(t[3]));
      m.setIspVide(Number(t[4]));
      m.setPoussee(Number(t[5]));
      m.setMasse(Number(t[2]));
      this.listePiecesAPlacer.push(m);
    }
    // Ailerons: nom-piece-masse-aerodynamisme
    for (const line of rows(cfgs[1])) {
      const t = line.split('-');
      const a = new Ailerons(t[1]);
      a.setName(t[0]);
      a.setAerodynamisme(Number(t[3]));
      a.setMasse(Number(t[2]));
      this.listePiecesAPlacer.push(a);
    }
    // Nez: nom-piece-masse-nbrLasers
    for (const line of rows(cfgs[2])) {
      const t = line.split('-');
      const n = new Nez(t[1]);
      n.setName(t[0]);
      n.setNbrLasers(parseInt(t[3], 10));
      n.setMasse(Number(t[2]));
      this.listePiecesAPlacer.push(n);
    }
    // FuelTank: nom-piece-masse-capacite
    for (const line of rows(cfgs[3])) {
      const t = line.split('-');
      const f = new FuelTank(t[1]);
      f.setName(t[0]);
      f.setMasseFuel(Number(t[3]));
      f.setMasse(Number(t[2]));
      this.listePiecesAPlacer.push(f);
    }
    // Structures: nom-piece-masse
    for (const line of rows(cfgs[4])) {
      const t = line.split('-');
      const s = new Structure(t[1]);
      s.setName(t[0]);
      s.setMasse(Number(t[2]));
      this.listePiecesAPlacer.push(s);
    }

    // The starting cockpit (Java: new Rectangle(260, 360, 75, 75), masse 500)
    this.cockpit = new Cockpit('assets/Pieces/cockpit.png');
    this.cockpit.setRectHitbox(new Rectangle(260, 360, 75, 75));
    this.cockpit.setMasse(500);
    this.listePiecesPlacees.push(this.cockpit);
  }

  /** Tab button: list the matching parts in the right-hand column. */
  private afficherPiecesType(kind: PieceKind): void {
    this.listePiecesAffichees = [];
    let nbr = 0;
    for (const piece of this.listePiecesAPlacer) {
      const match =
        (kind === 'Nez' && piece instanceof Nez) ||
        (kind === 'Ailerons' && piece instanceof Ailerons) ||
        (kind === 'Moteur' && piece instanceof Moteur) ||
        (kind === 'FuelTank' && piece instanceof FuelTank) ||
        (kind === 'Structure' && piece instanceof Structure);
      if (match) {
        this.listePiecesAffichees.push(piece);
        piece.setRectHitbox(new Rectangle(600, 325 + nbr * 78, 75, 75));
        nbr++;
      }
    }
  }

  /**
   * Java trouveSiOnPlace(): decide whether the dragged piece can be placed.
   * A piece is placed when it is connected to the cockpit and not overlapping
   * another piece's centre; otherwise a previously-placed piece is restored.
   */
  private trouveSiOnPlace(): void {
    if (!this.pieceDeplacee) return;

    let superpose = true;
    const toucheQuoi = new Map<Piece, Direction>();

    for (const pie of this.listePiecesPlacees) {
      if (pie.getRectCentre().intersects(this.pieceDeplacee.getRectHitbox())) {
        superpose = false;
      }
      toucheQuoi.set(pie, pie.trouveDirectionTouchee(this.pieceDeplacee.getRectHitbox()));
    }

    for (const [pie, dir] of toucheQuoi) {
      if (dir !== 'NONE') {
        if (this.pieceDeplacee.accept(pie, dir, true)) {
          this.pieceDeplacee.touche(pie, dir);
        }
      }
    }

    if (this.isConnected(this.pieceDeplacee) && superpose) {
      this.pieceDeplacee.placePiece();
      this.pieceDeplacee.setPlacee(true);
      this.listePiecesPlacees.push(this.pieceDeplacee);
    } else {
      // Java: restore the previously-placed piece if the cockpit is disconnected
      if (this.isPiecePrecedemmentPlacee && this.cockpit && !this.isConnected(this.cockpit)) {
        this.piecePrecedente!.placePiece();
        this.piecePrecedente!.setPlacee(true);
        this.listePiecesPlacees.push(this.piecePrecedente!);
      }
    }
  }

  /** Java isConnected(): true when every placed piece is connected to `piece`. */
  private isConnected(piece: Piece): boolean {
    const map = new Map<Piece, boolean>();
    for (const pie of this.listePiecesPlacees) {
      map.set(pie, false);
    }
    map.set(piece, true);
    Equations.recursConnect(piece, map);
    return ![...map.values()].some((v) => !v);
  }

  /**
   * Java remplisTrous(): fill empty adjacent cells with zero-mass "trouVide"
   * structures before launch. Ported line-for-line, including the original's
   * quirks (the start piece is never marked by recursConnect, so it is the one
   * that gets re-added).
   */
  private remplisTrous(): void {
    const mapVides = new Map<Piece, boolean>();

    for (const pie of this.listePiecesPlacees) {
      for (const dir of VALEURS) {
        if (!pie.isToucheCa(dir)) {
          const piece = new Structure('assets/Pieces/trouVide.png');
          piece.setRectHitbox(
            new Rectangle(pie.getX() - dirX(dir) * 75, pie.getY() - dirY(dir) * 75, 75, 75)
          );
          piece.setMasse(0);

          let endroitVide = true;
          for (const pie2 of this.listePiecesPlacees) {
            if (piece.getRectHitbox().intersects(pie2.getRectCentre())) {
              endroitVide = false;
            }
          }

          let isUnique = true;
          for (const s of mapVides.keys()) {
            if (s.equals(piece)) {
              isUnique = false;
            }
          }

          if (endroitVide && isUnique) {
            mapVides.set(piece, false);
          }
        }
        if (!pie.isToucheCa(dir) && !pie.isToucheCa(getAdjacent(dir))) {
          const structure = new Structure('assets/Pieces/trouVide.png');
          structure.setRectHitbox(
            new Rectangle(
              pie.getX() - (dirX(dir) + dirX(getAdjacent(dir))) * 75,
              pie.getY() - (dirY(dir) + dirY(getAdjacent(dir))) * 75,
              75,
              75
            )
          );
          structure.setMasse(0);

          let endroitVide = true;
          for (const pie2 of this.listePiecesPlacees) {
            if (structure.getRectHitbox().intersects(pie2.getRectCentre())) {
              endroitVide = false;
            }
          }

          let isUnique = true;
          for (const s of mapVides.keys()) {
            if (s.equals(structure)) {
              isUnique = false;
            }
          }

          if (endroitVide && isUnique) {
            mapVides.set(structure, false);
          }
        }
      }
    }

    let piecePlusAGauche: Piece = new Structure('assets/Pieces/trouVide.png');
    if (this.cockpit) {
      piecePlusAGauche.setRectHitbox(this.cockpit.getRectHitbox());
    }

    for (const p of mapVides.keys()) {
      for (const c of mapVides.keys()) {
        const dir = p.trouveDirectionTouchee(c.getRectHitbox());
        if (dir !== 'NONE') {
          p.touche(c, getOppose(dir));
        }
      }
      if (p.getX() < piecePlusAGauche.getX()) {
        piecePlusAGauche = p;
      }
    }

    Equations.recursConnect(piecePlusAGauche, mapVides);

    for (const [piece, value] of mapVides) {
      if (!value) {
        this.listePiecesPlacees.push(piece);
      }
    }
  }

  /** Java keyReleased 1/ENTER + btnDecollage: build the ship and launch. */
  private lancerDecollage(): void {
    this.remplisTrous();
    Fusee.getInstance().construireVaisseau(this.listePiecesPlacees);
    const decollage = this.game.getState(3) as import('./DecollageState').DecollageState;
    decollage.nouveauDecollage(this.niveauActuel!);
    this.game.enterState(3);
  }

  /**
   * Java Hangar.creerNouveauHangar(Niveau): called by the menu's "Aventure
   * Spatiale" button — resets the hangar lists, stores the level and rebuilds
   * the parts catalog + starting cockpit.
   */
  creerNouveauHangar(niveauActuel: Niveau): void {
    this.resetLists();
    this.niveauActuel = niveauActuel;
    if (this.btnImages) this.instancieBoutons(this.btnImages);
    if (this.cfgTexts) this.initialisePieces(this.cfgTexts);
  }

  override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

    if (!this.loaded) {
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '20px monospace';
      ctx.fillText(
        this.loadError ? `Erreur de chargement: ${this.loadError}` : 'Chargement...',
        this.game.canvasWidth / 2,
        this.game.canvasHeight / 2
      );
      return;
    }

    // Port of Hangar.java render() — same draw order (pieces are drawn twice
    // in the Java original via listeAAfficher + explicit loops; we draw once).
    if (this.imgBackground) ctx.drawImage(this.imgBackground, 0, 0);
    if (this.imgMessage) ctx.drawImage(this.imgMessage, 40, 30);

    for (const a of this.listeAAfficher) {
      a.render(ctx);
    }

    const cm = Equations.calculeCentreDeMasse(this.listePiecesPlacees);
    if (this.imgCentreMasse) {
      ctx.drawImage(
        this.imgCentreMasse,
        cm.x - this.imgCentreMasse.naturalWidth / 2,
        cm.y - this.imgCentreMasse.naturalHeight / 2
      );
    }
    const cp = Equations.calculeCentreDePoussee(this.listePiecesPlacees);
    if (Math.hypot(cp.x, cp.y) !== 0 && this.imgCentrePoussee) {
      ctx.drawImage(
        this.imgCentrePoussee,
        cp.x - this.imgCentrePoussee.naturalWidth / 2,
        cp.y - this.imgCentrePoussee.naturalHeight / 2
      );
    }

    // The vignettes must sit above everything, so they are drawn last.
    if (this.imgHudContour) ctx.drawImage(this.imgHudContour, 550, 0);

    for (const b of this.listeBoutons) {
      b.render(ctx);
    }
    for (const p of this.listePiecesAffichees) {
      p.render(ctx);
    }
    for (const a of this.listeAAfficher) {
      if (a instanceof Piece && a.isCliqueeFlag()) {
        a.renderVignette(ctx);
      }
    }

    if (this.isAfficheTexte) {
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '12px monospace';
      ctx.fillText(this.messageTexte, 100, 650);
    }
  }

  override dispose(): void {
    this.game.keys.setCursor('default');
  }
}



