import { Vector2 } from './Vector2';
import { Rectangle } from './Rectangle';
import { Direction } from '../pieces/Direction';
import { loadImage, tryGetImage } from '../core/Assets';
import { i32 } from './JavaNumbers';

/** Asset paths for the laser sprites (Java: ImageFiles.getLaserVert/Rouge/Cote). */
const LASER_VERT = 'assets/Sprites/greenLaser.png';
const LASER_VERT_COTE = 'assets/Sprites/greenLaserTurnt.png';
const LASER_ROUGE = 'assets/Sprites/redLaser.png';

/**
 * Laser — port of objets/Laser.java.
 *
 * The sprite is chosen by colour and direction: green lasers pointing UP/DOWN
 * use the vertical sprite, green lasers pointing sideways use the rotated
 * sprite, red lasers (monster fire) use the red sprite. Images load
 * fire-and-forget; render() reads the cache each frame.
 */
export class Laser {
  private vectPos: Vector2;
  private vectSpeed: Vector2;
  private imgPath: string;
  private hitbox: Rectangle;
  private detruit = false;
  private couleur: string;

  constructor(pos: Vector2, speed: Vector2, couleur: string, dir: Direction) {
    this.vectPos = pos;
    this.vectSpeed = speed;
    this.detruit = false;
    this.couleur = couleur;

    switch (couleur) {
      case 'vert':
        this.imgPath = dir === 'BAS' || dir === 'HAUT' ? LASER_VERT : LASER_VERT_COTE;
        break;
      case 'rouge':
        this.imgPath = LASER_ROUGE;
        break;
      default:
        this.imgPath = LASER_VERT;
        break;
    }
    void loadImage(this.imgPath).catch(() => {
      console.error(`Laser: image introuvable: ${this.imgPath}`);
    });

    this.hitbox = new Rectangle(0, 0, 0, 0);
    this.updateHitboxes();
  }

  /** Java update(t): move by speed * (t/1000) and refresh the hitbox. */
  update(_t: number): void {
    const realSpeed = this.vectSpeed.copy();
    realSpeed.scale(_t / 1000);
    this.vectPos.add(realSpeed);
    this.updateHitboxes();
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

  getHitbox(): Rectangle {
    return this.hitbox;
  }

  setHitbox(hitbox: Rectangle): void {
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

  render(ctx: CanvasRenderingContext2D): void {
    const img = tryGetImage(this.imgPath);
    if (img) {
      ctx.drawImage(img, this.vectPos.getX(), this.vectPos.getY());
    }
  }

  private updateHitboxes(): void {
    this.setHitbox(
      new Rectangle(
        i32(this.getVectPos().x),
        i32(this.getVectPos().y),
        this.getWidth(),
        this.getHeight()
      )
    );
  }

  getCouleur(): string {
    return this.couleur;
  }
}
