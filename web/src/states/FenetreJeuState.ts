import { GameState } from './GameState';
import { Niveau } from '../niveaux/Niveau';
import { Background } from '../objects/Background';
import { Vaisseau } from '../objects/Vaisseau';
import { Laser } from '../objects/Laser';
import { Asteroides } from '../objects/Asteroides';
import { Monstre } from '../creatures/Monstre';
import { Boss } from '../creatures/Boss';
import { FuelTankPowerUp } from '../objects/FuelTankPowerUp';
import { Vector2 } from '../objects/Vector2';
import { Bouton } from '../objects/Bouton';
import { loadImage, tryGetImage } from '../core/Assets';
import { format2, javaNum } from '../objects/JavaNumbers';
import { Equations } from '../objects/Equations';
import { Arcade } from '../niveaux/Arcade';
import { Mars } from '../niveaux/Mars';

/**
 * State 4 — Main gameplay window. Port of states/FenetreJeu.java.
 *
 * The core game loop: altitude tracking, ship controls, collision detection,
 * enemy spawning, HUD rendering, and level script execution.
 */
export class FenetreJeuState extends GameState {
  private readonly POS_INIT_X = 250;
  private readonly POS_INIT_Y = 880;

  private nbast = 0;
  private nbkill = 0;
  private temps = 0;
  private altitude = 0;

  private listeLasers: Laser[] = [];
  private listeAsteroides: Asteroides[] = [];
  private listeMonstre: Monstre[] = [];
  private listeFuelTank: FuelTankPowerUp[] = [];
  private listeASupprimer: any[] = [];
  /** Java LinkedHashSet: insertion-ordered, dedupes. */
  private listeAAfficher: Set<any> = new Set();

  private background: Background | null = null;
  private btnOptions: Bouton | null = null;
  private vaisseau: Vaisseau | null = null;
  private niveauActuel: Niveau | null = null;

  private loaded = false;

  override init(game: import('../core/Game').Game): void {
    super.init(game);

    Promise.all([
      loadImage('assets/Sprites/backgroundSeamless.jpg'),
      loadImage('assets/Boutons/Options.png'),
    ]).then(() => {
      this.background = new Background();
      this.vaisseau = new Vaisseau(
        new Vector2(this.POS_INIT_X, this.POS_INIT_Y),
        new Vector2(0, 0)
      );

      this.btnOptions = new Bouton(tryGetImage('assets/Boutons/Options.png') ?? null);
      this.btnOptions.setHitbox(510, 0, 37, 40);

      this.listeAAfficher.add(this.background);
      this.listeAAfficher.add(this.vaisseau);
      this.listeAAfficher.add(this.btnOptions);
      this.loaded = true;
    });
  }

  /**
   * Called by Decollage state before entering gameplay: sets the active level,
   * resets counters, positions the ship, adjusts fuel.
   *
   * Java quirk preserved: nouvelleScene clears listeAAfficher/listeLasers/
   * listeMonstre/listeAsteroides but NOT listeFuelTank (leftover pickups from
   * the previous level survive into the next one).
   */
  nouvelleScene(niveauActuel: Niveau, fuelQuiReste: number): void {
    this.niveauActuel = niveauActuel;
    this.vaisseau!.init();
    this.altitude = 0;
    this.temps = 0;
    this.nbast = 0;
    this.nbkill = 0;
    this.vaisseau!.setVectPos(new Vector2(this.POS_INIT_X, this.POS_INIT_Y));
    this.vaisseau!.setVectSpeed(new Vector2(0, 0));
    this.vaisseau!.ajusteFuelRestant(fuelQuiReste);
    this.listeAAfficher.clear();
    this.listeAAfficher.add(this.background!);
    this.listeAAfficher.add(this.vaisseau!);
    this.listeAAfficher.add(this.btnOptions!);
    this.listeLasers = [];
    this.listeMonstre = [];
    this.listeAsteroides = [];
    // NOTE: listeFuelTank is NOT cleared here (Java quirk preserved).
  }

  override update(t: number): void {
    if (!this.loaded || !this.niveauActuel || !this.vaisseau) return;

    this.temps++;
    // Java: altitude = (temps / 10) + 1 — int division, stored in a float.
    this.altitude = Math.trunc(this.temps / 10) + 1;

    for (const a of this.listeAAfficher) {
      if (typeof a.update === 'function') a.update(t);
    }
    this.background!.bougeCote(this.vaisseau.getVectSpeed().x);
    this.niveauActuel.scriptNiveau(
      this.listeMonstre,
      this.listeAsteroides,
      this.listeFuelTank,
      this.altitude,
      this.nbast,
      this.nbkill,
      this.vaisseau,
      this.game as unknown as import('./StateHost').StateHost
    );
    this.detecteCommandes();

    this.testeMort();

    this.detecteCollisionLasers();
    this.detecteCollisionVaisseau();
    this.detecteCollisionCote();
    this.effacerChoses();

    for (const m of this.listeMonstre) {
      if (!m.isDetruit()) {
        m.update(t, t, this.listeLasers);
      }
    }

    for (const l of this.listeLasers) this.listeAAfficher.add(l);
    for (const m of this.listeMonstre) this.listeAAfficher.add(m);
    for (const a of this.listeAsteroides) this.listeAAfficher.add(a);
    for (const f of this.listeFuelTank) this.listeAAfficher.add(f);

    this.gererEntrees();
  }

  /**
   * Java keyReleased(): ESC → Options (with the Arcade^Mars XOR quirk),
   * WASD/arrows → vaisseau.stop(). Java mousePressed(): the options button.
   */
  private gererEntrees(): void {
    const keys = this.game.keys;

    for (const code of keys.takeKeyReleases()) {
      if (code === 'Escape') {
        // Java XOR quirk: set Options.isTerre(false) for Arcade ^ Mars levels.
        if (
          (this.niveauActuel instanceof Arcade) !==
          (this.niveauActuel instanceof Mars)
        ) {
          const options = this.game.getState(8) as import('./OptionsState').OptionsState;
          options.isTerre(false);
        }
        this.game.enterState(8);
        return;
      }
      if (
        code === 'KeyA' || code === 'KeyD' || code === 'KeyW' || code === 'KeyS' ||
        code === 'ArrowDown' || code === 'ArrowUp' || code === 'ArrowLeft' || code === 'ArrowRight'
      ) {
        this.vaisseau!.stop();
      }
    }

    for (const click of keys.takeClicks()) {
      if (this.btnOptions!.contains(click.x, click.y)) {
        // Java XOR quirk: set Options.isTerre(false) for Arcade ^ Mars levels.
        if (
          (this.niveauActuel instanceof Arcade) !==
          (this.niveauActuel instanceof Mars)
        ) {
          const options = this.game.getState(8) as import('./OptionsState').OptionsState;
          options.isTerre(false);
        }
        this.game.enterState(8);
        return;
      }
    }
  }

  private detecteCommandes(): void {
    const keys = this.game.keys;
    const vaisseau = this.vaisseau!;

    if (keys.isKeyDown('KeyW') || keys.isKeyDown('ArrowUp')) {
      vaisseau.throttleUp();
    }
    if (keys.isKeyDown('KeyA') || keys.isKeyDown('ArrowLeft')) {
      this.detecteCollisionCote();
      vaisseau.moveLeft();
    }
    if (keys.isKeyDown('KeyS') || keys.isKeyDown('ArrowDown')) {
      vaisseau.throttleDown();
    }
    if (keys.isKeyDown('KeyD') || keys.isKeyDown('ArrowRight')) {
      this.detecteCollisionCote();
      vaisseau.moveRight();
    }
    // Java XOR: fire when mouse button OR space is held, not both.
    // (JS booleans use !== for XOR; Java uses ^ which works on booleans.)
    if (keys.isMouseDown(0) !== keys.isKeyDown('Space')) {
      vaisseau.tirerLasers(this.listeLasers);
    }
  }

  private testeMort(): void {
    if (this.vaisseau!.getVieRestante() <= 0) {
      // Call FinPartie state to record the score, then transition.
      const finPartie = this.game.getState(7) as import('./FinPartieState').FinPartieState;
      finPartie.newEndGame(Math.trunc(this.altitude), this.nbast, this.nbkill);
      this.game.enterState(7);
    }
  }

  private detecteCollisionLasers(): void {
    for (const l of this.listeLasers) {
      // Java: l.getHitbox() != null check, then m.getHitbox().intersects(...)
      // (Monstre hitboxes can be null before the first update; Laser hitboxes
      // are always set in the constructor.)
      const lHitbox = l.getHitbox();
      if (lHitbox) {
        for (const m of this.listeMonstre) {
          if (m.getHitbox() && m.getHitbox()!.intersects(lHitbox)) {
            l.setDetruit(true);
            m.getsShot(l.getCouleur());
          }
        }
        for (const a of this.listeAsteroides) {
          if (a.getHitbox().intersects(lHitbox)) {
            a.setDetruit(true);
            l.setDetruit(true);
          }
        }
      }
    }
  }

  private detecteCollisionVaisseau(): void {
    const vaisseau = this.vaisseau!;
    const vaisseauHitbox = vaisseau.getHitbox();

    for (const a of this.listeAsteroides) {
      // Java: a.getHitbox().intersects(vaisseau.getHitbox()) — no null check
      // (the ship hitbox is always set after init(); the asteroid hitbox is
      // always set in the constructor).
      if (vaisseauHitbox && a.getHitbox().intersects(vaisseauHitbox)) {
        a.setDetruit(true);
        vaisseau.diminueVie(0.2);
      }
    }

    for (const f of this.listeFuelTank) {
      const fuelTank = 2500;
      if (vaisseauHitbox && f.getHitbox().intersects(vaisseauHitbox)) {
        f.setDetruit(true);
        if (vaisseau.getFuelMax() < vaisseau.getFuelRestant() + fuelTank) {
          vaisseau.ajusteFuelRestant(1);
        } else {
          vaisseau.ajouteFuelRestant(fuelTank);
        }
      }
    }

    for (const m of this.listeMonstre) {
      if (!m.getHitbox()) {
        // skip null hitboxes
      } else if (m instanceof Boss && vaisseauHitbox && m.getHitbox()!.intersects(vaisseauHitbox)) {
        vaisseau.diminueVie(0.5);
      } else if (vaisseauHitbox && m.getHitbox()!.intersects(vaisseauHitbox)) {
        m.setDetruit(true);
        vaisseau.diminueVie(0.05);
      }
    }

    for (const l of this.listeLasers) {
      if (!l.getHitbox()) {
        // skip null hitboxes
      } else if (vaisseauHitbox && l.getHitbox()!.intersects(vaisseauHitbox)) {
        l.setDetruit(true);
        vaisseau.diminueVie(0.1);
      }
    }
  }

  private detecteCollisionCote(): void {
    const vaisseau = this.vaisseau!;
    const y = vaisseau.getVectPos().y;

    if (vaisseau.getVectPos().x < 0) {
      vaisseau.setVectSpeed(new Vector2(0, 0));
      vaisseau.setVectPos(new Vector2(2, y));
    }
    if (vaisseau.getVectPos().x > 550 - vaisseau.getWidth()) {
      const x = 550 - vaisseau.getWidth();
      vaisseau.setVectSpeed(new Vector2(0, 0));
      vaisseau.setVectPos(new Vector2(x - 2, y));
    }
  }

  private effacerChoses(): void {
    for (const a of this.listeAsteroides) {
      if (a.isDetruit()) {
        this.nbast++;
        this.listeASupprimer.push(a);
      }
      if (a.getVectPos().y > 810) {
        this.listeASupprimer.push(a);
      }
    }

    for (const m of this.listeMonstre) {
      if (m.isDetruit()) {
        if (m.isPlayerKill()) {
          this.nbkill++;
        }
        this.listeASupprimer.push(m);
      }
      if (m.getVectPos().y > 810) {
        this.listeASupprimer.push(m);
      }
    }

    for (const f of this.listeFuelTank) {
      if (f.isDetruit() || f.getVectPos().y > 810) {
        this.listeASupprimer.push(f);
      }
    }

    for (const l of this.listeLasers) {
      // Java XOR precedence: (isDetruit ^ (y < -10)) || y > 820 || x > 560 || x < -10
      // JS booleans use !== for XOR (Java's ^ works on booleans; TS forbids it).
      if ((l.isDetruit() !== (l.getVectPos().y < -10)) || l.getVectPos().y > 820 || l.getVectPos().x > 560 || l.getVectPos().x < -10) {
        this.listeASupprimer.push(l);
      }
    }

    const removeSet = new Set(this.listeASupprimer);
    this.listeLasers = this.listeLasers.filter((x) => !removeSet.has(x));
    this.listeMonstre = this.listeMonstre.filter((x) => !removeSet.has(x));
    this.listeAsteroides = this.listeAsteroides.filter((x) => !removeSet.has(x));
    this.listeFuelTank = this.listeFuelTank.filter((x) => !removeSet.has(x));
    for (const x of removeSet) this.listeAAfficher.delete(x);
    this.listeASupprimer = [];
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

    for (const a of this.listeAAfficher) {
      if (typeof a.render === 'function') {
        a.render(ctx);
      }
    }

    const hudContour = tryGetImage('assets/HUD/contour.png');
    if (hudContour) ctx.drawImage(hudContour, 550, 0);

    const vaisseau = this.vaisseau!;
    const shield = tryGetImage('assets/HUD/shield.png');
    const shieldUp = tryGetImage('assets/HUD/shieldUP.png');
    if (vaisseau.isBouclier()) {
      if (shieldUp) ctx.drawImage(shieldUp, 612, 647);
    } else {
      if (shield) {
        const h = Math.trunc(vaisseau.getTempsEntreBouclier() / 6);
        ctx.drawImage(shield, 612, 647 + shield.height - h, 12, h);
      }
    }

    const vie = tryGetImage('assets/HUD/vie.png');
    if (vie) {
      const h = Equations.calculeTailleImage(
        vaisseau.getVieRestante(),
        vaisseau.getVIE_TOTALE(),
        vie.height
      );
      ctx.drawImage(vie, 588, 492 + vie.height - h, vie.width, h);
    }

    const barreVie = tryGetImage('assets/HUD/barvie.png');
    if (barreVie) ctx.drawImage(barreVie, 568, 455);

    const fuel = tryGetImage('assets/HUD/fuel.png');
    if (fuel) {
      const h = Equations.calculeTailleImage(
        vaisseau.getFuelRestant(),
        vaisseau.getFuelMax(),
        fuel.height
      );
      ctx.drawImage(fuel, 650, 502 + fuel.height - h, fuel.width, h);
    }

    const barreFuel = tryGetImage('assets/HUD/gage.png');
    if (barreFuel) ctx.drawImage(barreFuel, 643, 496);

    // Text labels (Slick default font ~16px Courier)
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Altitude: ', 555, 75);
    // Java: altitude is a float → String concatenation appends ".0"
    ctx.fillText(`${javaNum(this.altitude)} km`, 560, 95);

    ctx.fillText('Astéroides detruits: ', 555, 115);
    ctx.fillText(`${this.nbast}`, 560, 135);

    ctx.fillText('Monstres tués: ', 555, 155);
    ctx.fillText(`${this.nbkill}`, 560, 175);

    ctx.fillText('Accélération: ', 555, 195);
    ctx.fillText(`${vaisseau.getAccel()}`, 560, 215);

    ctx.fillText('Vitesse coté: ', 555, 235);
    ctx.fillText(format2(vaisseau.getVectSpeed().x), 560, 255);

    ctx.fillText('Vitesse haut: ', 555, 275);
    ctx.fillText(format2(vaisseau.getVectSpeed().y * -1), 560, 295);

    if (this.niveauActuel) {
      this.niveauActuel.render(ctx, (text, x, y) => {
        ctx.fillText(text, x, y);
      });
    }
  }
}