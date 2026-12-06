import { shapeIntersects } from './shapeIntersects';
import type { Polygon } from './Polygon';

/**
 * Rectangle — port of org.newdawn.slick.geom.Rectangle (the subset the game uses).
 * Coordinates are floats in Java; we keep them as numbers.
 *
 * Slick's Rectangle.intersects(Shape) has two code paths:
 *  - vs another Rectangle: a fast bounding-box overlap test
 *  - vs any other Shape (e.g. Polygon): the generic segment-segment test
 * Both paths are reproduced here.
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

  /** Java Shape.getPoints(): the four corners, as alternating x/y. */
  getPoints(): number[] {
    return [
      this.x, this.y,
      this.x + this.w, this.y,
      this.x + this.w, this.y + this.h,
      this.x, this.y + this.h,
    ];
  }

  /** Java Rectangle.contains(x, y): point inside (edges inclusive on min, exclusive on max). */
  contains(px: number, py: number): boolean {
    return px >= this.x && px < this.x + this.w && py >= this.y && py < this.y + this.h;
  }

  /** Java Rectangle.intersects(Shape): bounding-box test vs Rectangle, segment test vs Polygon. */
  intersects(other: Rectangle | Polygon): boolean {
    if (other instanceof Rectangle) {
      // Slick's Rectangle-vs-Rectangle fast path (bounding-box overlap).
      return (
        this.x < other.x + other.w &&
        this.x + this.w > other.x &&
        this.y < other.y + other.h &&
        this.y + this.h > other.y
      );
    }
    // Slick's Rectangle-vs-other-Shape path: generic segment-segment test.
    return shapeIntersects(this.getPoints(), other.getPoints());
  }
}
