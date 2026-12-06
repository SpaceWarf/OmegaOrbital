/**
 * Rectangle — port of org.newdawn.slick.geom.Rectangle (the subset the game uses).
 * Coordinates are floats in Java; we keep them as numbers.
 */
export class Rectangle {
  x: number;
  y: number;
  w: number;
  h: number;

  constructor(x: number, y: number, w: number, h: number) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  getX(): number {
    return this.x;
  }

  getY(): number {
    return this.y;
  }

  getWidth(): number {
    return this.w;
  }

  getHeight(): number {
    return this.h;
  }

  /** Java Rectangle.contains(x, y): point inside (edges inclusive on min, exclusive on max). */
  contains(px: number, py: number): boolean {
    return px >= this.x && px < this.x + this.w && py >= this.y && py < this.y + this.h;
  }

  /** Java Rectangle.intersects: true if the two rectangles overlap. */
  intersects(other: Rectangle): boolean {
    return (
      this.x + this.w > other.x &&
      other.x + other.w > this.x &&
      this.y + this.h > other.y &&
      other.y + other.h > this.y
    );
  }
}
