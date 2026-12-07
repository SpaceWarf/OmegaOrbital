import { shapeIntersects } from './shapeIntersects';
import type { Rectangle } from './Rectangle';

/**
 * Polygon — analogue of org.newdawn.slick.geom.Polygon (the ship hitbox).
 *
 * Slick's Polygon stores alternating x/y coordinates and supports setX/setY
 * (translate) plus intersects() against other shapes. Java's Shape.intersects
 * uses a true segment-segment intersection test (see shapeIntersects.ts), NOT
 * a bounding-box test — this port reproduces that exactly, including the
 * original's containment blind spot (a shape fully inside another reports no
 * intersection).
 */
export class Polygon {
  private points: number[];
  /**
   * Slick's Shape.x / Shape.y fields. Slick's Polygon constructor initializes
   * them to the polygon's minX/minY, and Shape.setX/setY track them:
   * setX(x) translates every X coord by (x - this.x) and sets this.x = x.
   * The port mirrors this exactly — deriving the delta from points[0] instead
   * would misplace the shape whenever the first point isn't the leftmost.
   */
  private shapeX: number;
  private shapeY: number;

  constructor(points: number[]) {
    this.points = points.slice();
    // Slick's Polygon(float[]) constructor: x = minX, y = minY.
    this.shapeX = Infinity;
    this.shapeY = Infinity;
    for (let i = 0; i < this.points.length; i += 2) {
      if (this.points[i] < this.shapeX) this.shapeX = this.points[i];
    }
    for (let i = 1; i < this.points.length; i += 2) {
      if (this.points[i] < this.shapeY) this.shapeY = this.points[i];
    }
  }

  getPoints(): number[] {
    return this.points;
  }

  /** Java Shape.setX: translate every X coord by (x - this.x), track this.x. */
  setX(x: number): void {
    if (x !== this.shapeX) {
      const dx = x - this.shapeX;
      this.shapeX = x;
      for (let i = 0; i < this.points.length; i += 2) {
        this.points[i] += dx;
      }
    }
  }

  /** Java Shape.setY: translate every Y coord by (y - this.y), track this.y. */
  setY(y: number): void {
    if (y !== this.shapeY) {
      const dy = y - this.shapeY;
      this.shapeY = y;
      for (let i = 1; i < this.points.length; i += 2) {
        this.points[i] += dy;
      }
    }
  }

  getMinX(): number {
    let min = Infinity;
    for (let i = 0; i < this.points.length; i += 2) {
      if (this.points[i] < min) min = this.points[i];
    }
    return min;
  }

  getMinY(): number {
    let min = Infinity;
    for (let i = 1; i < this.points.length; i += 2) {
      if (this.points[i + 1] < min) min = this.points[i + 1];
    }
    return min;
  }

  getMaxX(): number {
    let max = -Infinity;
    for (let i = 0; i < this.points.length; i += 2) {
      if (this.points[i] > max) max = this.points[i];
    }
    return max;
  }

  getMaxY(): number {
    let max = -Infinity;
    for (let i = 1; i < this.points.length; i += 2) {
      if (this.points[i + 1] > max) max = this.points[i + 1];
    }
    return max;
  }

  /**
   * Java Shape.intersects(Shape): true segment-segment intersection test over
   * every edge pair (Slick's lineline2d formula). Used for ship-polygon vs
   * asteroid/monster/laser rectangles in FenetreJeu.
   */
  intersects(other: { getPoints(): number[] }): boolean {
    return shapeIntersects(this.points, other.getPoints());
  }

  /** Convenience: intersect against an axis-aligned rectangle's edges. */
  intersectsRect(rect: Rectangle): boolean {
    return this.intersects(rect);
  }
}
