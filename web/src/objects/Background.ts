import { tryGetImage, loadImage } from '../core/Assets';

const GAME_BACKGROUND = 'assets/Sprites/backgroundSeamless.jpg';

/**
 * Background — port of objets/Background.java (the scrolling starfield).
 *
 * The Java original draws the seamless background four times with source-rect
 * cropping (Slick's 8-arg Image.draw). IMPORTANT: Slick's 8-arg form takes
 * CORNER coordinates, not sizes:
 *
 *   Slick:  img.draw(x, y, x2, y2, srcx, srcy, srcx2, srcy2)
 *     → dest rect (x,y)-(x2,y2), source rect (srcx,srcy)-(srcx2,srcy2)
 *   canvas: ctx.drawImage(img, srcx, srcy, srcx2-srcx, srcy2-srcy,
 *                          x, y, x2-x, y2-y)
 *
 * The image is exactly WIDTH×HEIGHT (550×800), so every source rect maps
 * 1:1 onto its dest rect — the screen is split into four quadrants at
 * x = WIDTH - spaceCote and y = counter, wrapping the image on both axes
 * (vertical scroll via counter, horizontal wrap via spaceCote). No scaling
 * happens anywhere; treating the 3rd/4th args as widths would stretch the
 * source rects past the image bounds and leave transparent gaps.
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
    //
    // CRITICAL: Slick's 8-arg draw(x, y, x2, y2, srcx, srcy, srcx2, srcy2)
    // takes CORNER coordinates, not sizes (see Image.drawEmbedded:
    // mywidth = x2 - x). The canvas equivalent is:
    //   drawImage(img, srcx, srcy, srcx2-srcx, srcy2-srcy,
    //              x, y, x2-x, y2-y)
    //
    // The four calls tile the whole 550x800 screen as four quadrants split
    // at x = W - spaceCote and y = counter, wrapping the seamless image on
    // both axes (vertical scroll via counter, horizontal wrap via spaceCote).
    // The image is exactly W x H, so every source rect stays in bounds.
    //
    // Java: draw(W - sc, 0, W, c, 0, H - c, sc, H)
    ctx.drawImage(img, 0, H - c, sc, c, W - sc, 0, sc, c);
    // Java: draw(0, 0, W - sc, c, sc, H - c, W, H)
    ctx.drawImage(img, sc, H - c, W - sc, c, 0, 0, W - sc, c);
    // Java: draw(W - sc, c, W, H, 0, 0, sc, H - c)
    ctx.drawImage(img, 0, 0, sc, H - c, W - sc, c, sc, H - c);
    // Java: draw(0, c, W - sc, H, sc, 0, W, H - c)
    ctx.drawImage(img, sc, 0, W - sc, H - c, 0, c, W - sc, H - c);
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
