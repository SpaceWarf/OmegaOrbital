/**
 * Simple 2D vector helper — replaces Java Vector2f.
 * Mutable for performance (matching original behavior).
 */
export class Vector2 {
  x: number;
  y: number;

  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(other: Vector2): this {
    this.x = other.x;
    this.y = other.y;
    return this;
  }

  add(v: Vector2): this {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  sub(v: Vector2): this {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  mult(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  mag(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): this {
    const m = this.mag();
    if (m > 0) this.mult(1 / m);
    return this;
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }

  distanceTo(other: Vector2): number {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /** Rectangle intersection (AABB) — matches Java Rectangle.intersects() */
  intersectsRect(
    ox: number, oy: number, ow: number, oh: number,
    ix: number, iy: number, iw: number, ih: number
  ): boolean {
    return !(ix + iw < ox || ix > ox + ow || iy + ih < oy || iy > oy + oh);
  }
}
