import { Vector2 } from '../objects/Vector2';
import { Rectangle } from '../objects/Rectangle';
import { Laser } from '../objects/Laser';
import type { Niveau } from '../niveaux/Niveau';
import { tryGetImage } from '../core/Assets';
import { i32 } from '../objects/JavaNumbers';

/**
 * Monstre — port of creatures/Monstre.java (the base enemy).
 *
 * A monster drifts at a constant velocity, has a hitbox derived from its sprite
 * size, fires a red laser downward every `fireRate` ticks, and dies after `vie`
 * hits. The sprite path comes from the current level (each niveau supplies its
 * own monster image).
 */
export class Monstre {
  protected readonly vectPos: Vector2;
  protected readonly vectSpeed: Vector2;

  protected imgPath: string;
  protected vie = 0;
  protected fireRate = 0;
  protected tempsEntreTirs = 0;

  private hitbox: Rectangle | null = null;
  private detruit = false;
  private playerKill = false;

  constructor(pos: Vector2, speed: Vector2, fireRate: number, _niveauActuel: Niveau) {
    this.vectPos = pos;
    this.vectSpeed = speed;
    this.fireRate = fireRate;
    this.tempsEntreTirs = fireRate;
    this.detruit = false;
    this.playerKill = false;
    this.imgPath = '';
  }

  /**
   * Java getsShot(couleurLaser): lose one life; at zero the monster is
   * destroyed. A green (player) laser marks the kill as player-caused.
   */
  getsShot(couleurLaser: string): void {
    this.vie--;
    if (this.vie === 0) {
      this.setDetruit(true);
    }
    if (couleurLaser === 'vert') {
      this.playerKill = true;
    }
  }

  /**
   * Java Monstre has two update overloads:
   *  - update(int t) — the Affichable one, EMPTY (FenetreJeu's generic
   *    listeAAfficher loop calls it; monsters are NOT moved by it)
   *  - update(int t, int y, List<Laser>) — the real one (movement, hitboxes,
   *    firing), called explicitly by FenetreJeu.update
   */
  update(_t: number): void;
  update(_t: number, _y: number, listeLasers: Laser[]): void;
  update(_t: number, _y?: number, listeLasers?: Laser[]): void {
    if (listeLasers === undefined) return; // Affichable.update(int) is empty in Java

    const realSpeed = this.vectSpeed.copy();
    this.vectPos.add(realSpeed.scale(_t / 1000));

    this.updateHitboxes();
    this.animerMonstre(listeLasers);

    this.tempsEntreTirs++;
    this.tirerLaser(listeLasers);
  }

  /** Java tirerLaser(): fire one red laser downward when the cooldown elapses. */
  tirerLaser(listeLasers: Laser[]): void {
    if (this.tempsEntreTirs > this.fireRate) {
      listeLasers.push(
        new Laser(
          new Vector2(this.vectPos.x + i32(this.getWidth() / 2), this.vectPos.y + this.getHeight() + 5),
          new Vector2(0, 800),
          'rouge',
          'BAS'
        )
      );
      this.tempsEntreTirs = 0;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const img = tryGetImage(this.imgPath);
    if (img) {
      ctx.drawImage(img, this.vectPos.getX(), this.vectPos.getY());
    }
  }

  isDetruit(): boolean {
    return this.detruit;
  }

  setDetruit(detruit: boolean): void {
    this.detruit = detruit;
  }

  getVectPos(): Vector2 {
    return this.vectPos;
  }

  getHitbox(): Rectangle | null {
    return this.hitbox;
  }

  setHitbox(hitbox: Rectangle | null): void {
    this.hitbox = hitbox;
  }

  getHeight(): number {
    const img = tryGetImage(this.imgPath);
    return img ? img.naturalHeight : 0;
  }

  getWidth(): number {
    const img = tryGetImage(this.imgPath);
    return img ? img.naturalWidth : 0;
  }

  /** Java updateHitboxes(): hitbox = sprite-sized rect at the monster position. */
  updateHitboxes(): void {
    this.setHitbox(
      new Rectangle(
        i32(this.getVectPos().x),
        i32(this.getVectPos().y),
        this.getWidth(),
        this.getHeight()
      )
    );
  }

  setVie(vie: number): void {
    this.vie = vie;
  }

  getVie(): number {
    return this.vie;
  }

  /** Java animerMonstre(): base does nothing; subclasses override (ZigZag, Boss*). */
  animerMonstre(_listeLasers: Laser[]): void {
    // empty in the base class
  }

  isPlayerKill(): boolean {
    return this.playerKill;
  }
}
