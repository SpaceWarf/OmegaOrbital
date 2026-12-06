import { Vector2 } from './Vector2';
import { Rectangle } from './Rectangle';
import type { Niveau } from '../niveaux/Niveau';
import { tryGetImage, loadImage } from '../core/Assets';
import { i32 } from './JavaNumbers';

/**
 * Asteroides — port of objets/Asteroides.java.
 *
 * The sprite comes from the current level (each niveau supplies its own
 * asteroid image). Loads fire-and-forget; render() reads the cache each frame.
 */
export class Asteroides {
  private readonly vectPos: Vector2;
  private readonly vectSpeed: Vector2;
  private readonly imgPath: string;
  private hitbox: Rectangle;
  private detruit = false;

  constructor(pos: Vector2, speed: Vector2, niveauActuel: Niveau) {
    this.vectPos = pos;
    this.vectSpeed = speed;
    this.imgPath = niveauActuel.getAsteroides();
    this.detruit = false;
    void loadImage(this.imgPath).catch(() => {
      console.error(`Asteroides: image introuvable: ${this.imgPath}`);
    });
    this.hitbox = new Rectangle(0, 0, 0, 0);
    this.updateHitboxes();
  }

  update(_t: number): void {
    const realSpeed = this.vectSpeed.copy();
    realSpeed.scale(_t / 1000);
    this.vectPos.add(realSpeed);
    this.updateHitboxes();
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
}
