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

  constructor(points: number[]) {
    this.points = points.slice();
  }

  getPoints(): number[] {
    return this.points;
  }

  /** Java Shape.setX — translates every point by the delta. */
  setX(x: number): void {
    const delta = x - this.points[0];
    for (let i = 0; i < this.points.length; i += 2) {
      this.points[i] += delta;
    }
  }

  /** Java Shape.setY — translates every point by the delta. */
  setY(y: number): void {
    const delta = y - this.points[1];
    for (let i = 1; i < this.points.length; i += 2) {
      this.points[i + 1] += delta;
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
