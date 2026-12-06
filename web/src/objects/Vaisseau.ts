import { Vector2 } from './Vector2';
import { Polygon } from './Polygon';
import { Fusee } from './Fusee';
import { Laser } from './Laser';
import { Direction, dirX, dirY } from '../pieces/Direction';
import { f32, i32 } from './JavaNumbers';

/**
 * Vaisseau — port of objets/Vaisseau.java (the player's ship physics).
 *
 * Java float semantics are preserved throughout:
 *  - vectPos/vectSpeed/vectAccelere/vectDerive are Vector2f (float32 via the
 *    Vector2 accessors).
 *  - pourcentagePoussee/masseRestante/fuelRestant/debitMassique/vieRestante
 *    are `double` — plain JS numbers.
 *  - getAccel() truncates a float sqrt to int; accelereMouvement casts the
 *    elapsed time and the resulting Y velocity through float32.
 */
export class Vaisseau {
  private readonly WIDTH = 550;
  private readonly HEIGHT = 800;
  private readonly FIRE_RATE = 30;
  private readonly SHIELD_RATE = 654;

  private tempsEntreTirs = 0;
  private tempsEntreBouclier = 0;
  private largeur = 0;

  private readonly VIE_TOTALE = 100;

  private masseMax = 0;
  private fuelMax = 0;
  private pousseeMax = 0;
  private iSpTotale = 0;
  private fuelRestant = 0;
  private debitMassique = 0;
  private masseRestante = 0;
  private pourcentagePoussee = 0;
  private vieRestante = 0;

  private bouclier = false;

  private vectPos: Vector2;
  private vectSpeed: Vector2;
  private vectAccelere: Vector2 = new Vector2(0, 0);
  private vectDerive: Vector2 = new Vector2(0, 0);
  private hitboxPoly: Polygon | null = null;

  constructor(pos: Vector2, speed: Vector2) {
    this.pourcentagePoussee = 0;
    this.vectPos = pos;
    this.vectSpeed = speed;
    this.tempsEntreTirs = this.FIRE_RATE;
    this.tempsEntreBouclier = this.SHIELD_RATE;
    this.vieRestante = this.VIE_TOTALE;
  }

  /** Java getAccel(): (int) of the float32 sqrt of the accelerated-momentum magnitude. */
  getAccel(): number {
    // Java: vectAccelere.x * 2000 * vectAccelere.x * 2000 is float arithmetic.
    const ax = f32(f32(f32(this.vectAccelere.x * 2000) * this.vectAccelere.x) * 2000);
    const ay = f32(f32(f32(this.vectAccelere.y * 2000) * this.vectAccelere.y) * 2000);
    return i32(Math.sqrt(f32(ax + ay)));
  }

  /** Java init(): pull the ship stats from the Fusee singleton and reset state. */
  init(): void {
    this.pousseeMax = Fusee.getInstance().getPousseeMax();
    this.pourcentagePoussee = 100;
    this.vieRestante = 100;
    this.iSpTotale = Fusee.getInstance().getIspTotal();
    this.fuelMax = Fusee.getInstance().getFuelMax();
    this.masseMax = Fusee.getInstance().getMasseMax();
    this.masseRestante = this.masseMax;
    this.fuelRestant = this.fuelMax;
    this.largeur = i32(Fusee.getInstance().getWidth());
    this.vectAccelere = new Vector2(0, 0);
    this.vectDerive = new Vector2(0, 0);
    this.setBouclier(true);
    this.hitboxPoly = Fusee.getInstance().getHitboxe();
  }

  /** Java update(t): shield regen, fire cooldown, drift, position integration, clamping. */
  update(_t: number): void {
    if (!this.bouclier) {
      this.tempsEntreBouclier++;
      if (this.tempsEntreBouclier > this.SHIELD_RATE) {
        this.bouclier = true;
        this.tempsEntreBouclier = this.SHIELD_RATE;
      }
    }
    this.tempsEntreTirs++;
    this.calculeDerive();
    this.vectSpeed.add(this.vectAccelere);
    this.vectSpeed.add(this.vectDerive);
    this.vectPos.add(this.vectSpeed);

    this.ajustePos();
    this.updateHitboxes();
    this.updateRessources();

    if (this.vectPos.x <= 0 || this.vectPos.x > this.WIDTH - this.getWidth() - 1) {
      this.vectSpeed.x = 0;
    }
    if (this.vectPos.y >= this.HEIGHT - this.getHeight() || this.vectPos.y <= 0) {
      this.vectSpeed.y = 0;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    Fusee.getInstance().render(ctx, this.vectPos.getX(), this.vectPos.getY());
  }

  /** Java throttleUp(): add downward momentum (screen Y grows downward). */
  throttleUp(): void {
    if (this.fuelRestant > 0) {
      if (this.vectPos.y > 0) {
        this.vectAccelere.y -= 0.0005;
      }
    }
  }

  /** Java throttleDown(): add upward momentum. */
  throttleDown(): void {
    if (this.fuelRestant > 0) {
      if (this.vectPos.y < this.HEIGHT - this.getHeight()) {
        this.vectAccelere.y += 0.0005;
      }
    }
  }

  moveRight(): void {
    if (this.fuelRestant > 0) {
      if (this.vectPos.x < this.WIDTH - this.getWidth()) {
        this.vectAccelere.x += 0.0005;
      }
    }
  }

  moveLeft(): void {
    if (this.fuelRestant > 0) {
      if (this.vectPos.x > 0) {
        this.vectAccelere.x -= 0.0005;
      }
    }
  }

  stop(): void {
    this.vectAccelere.x = 0;
    this.vectAccelere.y = 0;
  }

  /** Java diminuerMasse(): remaining mass drops as fuel is burned. */
  diminuerMasse(): void {
    this.masseRestante = this.masseMax - (this.fuelMax - this.fuelRestant);
  }

  /** Java brulerFuel(): subtract the current mass flow from the remaining fuel. */
  brulerFuel(): void {
    if (this.fuelRestant > 0) {
      this.fuelRestant = this.fuelRestant - this.calculerDebitMassique();
    }
  }

  /** Java calculerDebitMassique(): ((poussée%/100) * pousseeMax) / ispTotal — all double. */
  calculerDebitMassique(): number {
    this.debitMassique = (this.pourcentagePoussee / 100) * this.pousseeMax / this.iSpTotale;
    return this.debitMassique;
  }

  /** Java updateRessources(): recompute thrust %, burn fuel, update mass. */
  updateRessources(): void {
    if (this.fuelRestant > 0) {
      // Java: getAccel() / 5 is int division (both operands int).
      this.pourcentagePoussee = i32(this.getAccel() / 5);
      this.brulerFuel();
      this.diminuerMasse();
    } else {
      this.fuelRestant = 0;
      this.masseRestante = this.masseMax - this.fuelMax;
      this.pourcentagePoussee = 0;
    }
  }

  /**
   * Java accelereMouvement(t, gravite): integrate vertical motion under thrust
   * and gravity. `float delta = (float) t / 1000` and the Y velocity cast
   * through float32 are preserved.
   */
  accelereMouvement(t: number, gravite: number): void {
    const delta = f32(t / 1000);
    const acceleration = (this.pourcentagePoussee / 100) * this.pousseeMax / this.masseRestante - gravite;
    const vitesseY = this.vectSpeed.getY() + acceleration * delta;
    this.vectSpeed.set(this.vectSpeed.x, f32(vitesseY));
    this.vectPos.set(this.vectPos.x, f32(this.vectPos.y - this.vectSpeed.y));
  }

  /** Java tirerLasers(): spawn one laser per Nez muzzle when the cooldown elapses. */
  tirerLasers(listeLasers: Laser[]): void {
    if (this.tempsEntreTirs > this.FIRE_RATE && this.fuelRestant > 0) {
      for (const { pos, dir } of this.fuseeLaserEntries()) {
        listeLasers.push(
          new Laser(
            new Vector2(
              f32(this.vectPos.getX() + pos.getX()),
              f32(this.vectPos.getY() + pos.getY())
            ),
            new Vector2(dirX(dir) * -1500, dirY(dir) * -1500),
            'vert',
            dir
          )
        );
        this.fuelRestant -= 1;
      }
      this.tempsEntreTirs = 0;
    }
  }

  /** Iterate the Fusee laser map (Java HashMap entrySet). */
  private fuseeLaserEntries(): { pos: Vector2; dir: Direction }[] {
    return [...Fusee.getInstance().getLaserMap().values()];
  }

  getVectPos(): Vector2 {
    return this.vectPos;
  }

  getHitbox(): Polygon | null {
    return this.hitboxPoly;
  }

  getHeight(): number {
    return i32(Fusee.getInstance().getHeight());
  }

  getWidth(): number {
    return this.largeur;
  }

  getPousseeMax(): number {
    return this.pousseeMax;
  }

  setPousseeMax(thrust: number): void {
    this.pousseeMax = thrust;
  }

  getMasseMax(): number {
    return this.masseMax;
  }

  setMasseMax(masse: number): void {
    this.masseMax = masse;
  }

  getImpulsionSpecifiqueTotale(): number {
    return this.iSpTotale;
  }

  getFuelMax(): number {
    return this.fuelMax;
  }

  setFuelMax(fuelTotal: number): void {
    this.fuelMax = fuelTotal;
  }

  getDebitMassique(): number {
    return this.debitMassique;
  }

  setDebitMassique(debitMassique: number): void {
    this.debitMassique = debitMassique;
  }

  getFuelRestant(): number {
    return this.fuelRestant;
  }

  /** Java ajusteFuelRestant(proportion): fuelRestant = fuelMax * proportion. */
  ajusteFuelRestant(proportion: number): void {
    this.fuelRestant = this.fuelMax * proportion;
  }

  /** Java ajouteFuelRestant(fuelTank): add a power-up's worth of fuel. */
  ajouteFuelRestant(fuelTank: number): void {
    this.fuelRestant = this.fuelRestant + fuelTank;
  }

  getPoucentagePoussee(): number {
    return this.pourcentagePoussee;
  }

  setPourcentagePoussee(pourcentagePoussee: number): void {
    this.pourcentagePoussee = pourcentagePoussee;
  }

  getMasseRestante(): number {
    return this.masseRestante;
  }

  getVieRestante(): number {
    return this.vieRestante;
  }

  /**
   * Java diminueVie(pourcentage): the first hit drops the shield (and starts
   * its recharge timer); subsequent hits subtract VIE_TOTALE * pourcentage.
   */
  diminueVie(pourcentage: number): void {
    if (this.isBouclier()) {
      this.setBouclier(false);
      this.setTempsEntreBouclier(0);
    } else {
      this.vieRestante -= this.VIE_TOTALE * pourcentage;
    }
  }

  remetVieANeuf(): void {
    this.vieRestante = this.VIE_TOTALE;
  }

  getVIE_TOTALE(): number {
    return this.VIE_TOTALE;
  }

  private updateHitboxes(): void {
    this.hitboxPoly!.setX(i32(this.getVectPos().x));
    this.hitboxPoly!.setY(i32(this.getVectPos().y));
  }

  getVectSpeed(): Vector2 {
    return this.vectSpeed;
  }

  setVectSpeed(vectSpeed: Vector2): void {
    this.vectSpeed = vectSpeed;
  }

  setAcceleration(acceleration: Vector2): void {
    this.vectAccelere = acceleration;
  }

  setVectPos(vectPos: Vector2): void {
    this.vectPos = vectPos;
  }

  getFIRE_RATE(): number {
    return this.FIRE_RATE;
  }

  getTempsEntreTirs(): number {
    return this.tempsEntreTirs;
  }

  setTempsEntreTirs(tempsEntreTirs: number): void {
    this.tempsEntreTirs = tempsEntreTirs;
  }

  /** Java ajustePos(): clamp the ship position to the play field. */
  private ajustePos(): void {
    if (this.vectPos.y > this.HEIGHT - this.getHeight()) {
      this.vectPos.y = this.HEIGHT - this.getHeight();
    }
    if (this.vectPos.x >= this.WIDTH - this.getWidth()) {
      this.vectPos.x = this.WIDTH - this.getWidth();
    }
    if (this.vectPos.x < 0) {
      this.vectPos.x = 0;
    }
    if (this.vectPos.y < 0) {
      this.vectPos.y = 0;
    }
  }

  /**
   * Java calculeDerive(): the angular-velocity drift is cast to float32, then
   * damped by the wing aerodynamics (left/right).
   */
  private calculeDerive(): void {
    this.vectDerive.x = f32(
      f32(Fusee.getInstance().getVitesseAngulaire(this.vectAccelere.y)) * 25000000
    );

    if (this.vectDerive.x < 0) {
      this.vectDerive.x += Fusee.getInstance().getAeroGauche();
      if (this.vectDerive.x > 0) {
        this.vectDerive.x = 0;
      }
    } else if (this.vectDerive.x > 0) {
      this.vectDerive.x -= Fusee.getInstance().getAeroDroite();
      if (this.vectDerive.x < 0) {
        this.vectDerive.x = 0;
      }
    }
  }

  isBouclier(): boolean {
    return this.bouclier;
  }

  setBouclier(bouclier: boolean): void {
    this.bouclier = bouclier;
  }

  getTempsEntreBouclier(): number {
    return this.tempsEntreBouclier;
  }

  setTempsEntreBouclier(tempsEntreBouclier: number): void {
    this.tempsEntreBouclier = tempsEntreBouclier;
  }

  getHitboxPoly(): Polygon | null {
    return this.hitboxPoly;
  }
}
