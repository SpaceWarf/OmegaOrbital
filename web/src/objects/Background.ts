import { tryGetImage, loadImage } from '../core/Assets';

const GAME_BACKGROUND = 'assets/Sprites/backgroundSeamless.jpg';

/**
 * Background — port of objets/Background.java (the scrolling starfield).
 *
 * The Java original draws the seamless background four times with source-rect
 * cropping (Slick's 8-arg Image.draw) to tile it vertically as it scrolls.
 * The canvas equivalent is drawImage with source/destination rectangles.
 *
 *   Slick:  img.draw(destX, destY, destW, destH, srcX, srcY, srcW, srcH)
 *   canvas: ctx.drawImage(img, srcX, srcY, srcW, srcH, destX, destY, destW, destH)
 */
export class Background {
  private readonly HEIGHT = 800;
  private readonly WIDTH = 550;
  private counter = 0;
  private time = 0;
  private spaceCote = 0;

  private readonly imgPath = GAME_BACKGROUND;

  constructor() {
    this.counter = 0;
    this.time = 0;
    this.spaceCote = 0;
    void loadImage(this.imgPath).catch(() => {
      console.error(`Background: image introuvable: ${this.imgPath}`);
    });
  }

  render(ctx: CanvasRenderingContext2D): void {
    const img = tryGetImage(this.imgPath);
    if (!img) return;

    const W = this.WIDTH;
    const H = this.HEIGHT;
    const sc = this.spaceCote;
    const c = this.counter;

    // Port of Background.render()'s four draw calls, in the same order.
    // Slick draw(x, y, w, h, srcX, srcY, srcW, srcH) →
    // canvas drawImage(img, srcX, srcY, srcW, srcH, x, y, w, h).
    ctx.drawImage(img, 0, H - c, sc, H, W - sc, 0, W, c);
    ctx.drawImage(img, sc, H - c, W, H, 0, 0, W - sc, c);
    ctx.drawImage(img, 0, 0, sc, H - c, W - sc, c, W, H);
    ctx.drawImage(img, sc, 0, W, H - c, 0, c, W - sc, H);
  }

  update(_t: number): void {
    this.time++;
    if (this.time % 3 === 0) {
      this.counter++;
    }
    this.counter = this.counter % this.HEIGHT;
  }

  /** Java bougeCote(speed): shift the horizontal scroll by the ship's X velocity. */
  bougeCote(speed: number): void {
    this.spaceCote += speed / 8;

    if (this.spaceCote < 0) {
      this.spaceCote += this.WIDTH;
    } else {
      this.spaceCote = this.spaceCote % this.WIDTH;
    }
  }
}
