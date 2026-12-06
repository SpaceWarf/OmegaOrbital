import { Affichable } from './Affichable';

/**
 * Bouton — port of objets/Bouton.java.
 * An image-based button with a rectangular hitbox, positioned by its hitbox
 * (same as the Java version: render draws the image at the hitbox origin).
 */
export class Bouton implements Affichable {
  private img: HTMLImageElement | null = null;
  private hitbox = { x: 0, y: 0, w: 0, h: 0 };

  constructor(img: HTMLImageElement | null) {
    this.img = img;
  }

  setHitbox(x: number, y: number, w: number, h: number): void {
    this.hitbox = { x, y, w, h };
  }

  contains(x: number, y: number): boolean {
    const { x: bx, y: by, w, h } = this.hitbox;
    return x >= bx && x < bx + w && y >= by && y < by + h;
  }

  getHitbox(): { x: number; y: number; w: number; h: number } {
    return this.hitbox;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.img) {
      ctx.drawImage(this.img, this.hitbox.x, this.hitbox.y);
    }
  }

  update(_t: number): void {
    // Java Bouton.update is empty
  }
}
