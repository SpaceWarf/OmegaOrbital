export class Vector2 {
  constructor(public x: number = 0, public y: number = 0) {}

  add(v: Vector2): Vector2 {
    return new Vector2(this.x + v.x, this.y + v.y);
  }

  sub(v: Vector2): Vector2 {
    return new Vector2(this.x - v.x, this.y - v.y);
  }

  mult(s: number): Vector2 {
    return new Vector2(this.x * s, this.y * s);
  }

  mag(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vector2 {
    const m = this.mag();
    if (m === 0) return new Vector2(0, 0);
    return new Vector2(this.x / m, this.y / m);
  }

  limit(max: number): Vector2 {
    if (this.mag() > max) return this.normalize().mult(max);
    return new Vector2(this.x, this.y);
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }
}
