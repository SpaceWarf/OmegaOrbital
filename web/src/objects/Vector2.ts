/**
 * Vector2 — analogue of org.newdawn.slick.geom.Vector2f.
 *
 * Java's Vector2f stores float (32-bit) components; JS numbers are doubles.
 * To keep the physics bit-faithful to the original, every component goes
 * through Math.fround (float32) on write, exactly like a Java float field.
 * Reads return the stored float32 value.
 */
export class Vector2 {
  private _x: number;
  private _y: number;

  constructor(x = 0, y = 0) {
    this._x = Math.fround(x);
    this._y = Math.fround(y);
  }

  get x(): number {
    return this._x;
  }

  set x(v: number) {
    this._x = Math.fround(v);
  }

  get y(): number {
    return this._y;
  }

  set y(v: number) {
    this._y = Math.fround(v);
  }

  set(x: number, y: number): this {
    this._x = Math.fround(x);
    this._y = Math.fround(y);
    return this;
  }

  /** Java Vector2f.add — mutates this. */
  add(v: Vector2): this {
    this._x = Math.fround(this._x + v._x);
    this._y = Math.fround(this._y + v._y);
    return this;
  }

  /** Java Vector2f.copy. */
  copy(): Vector2 {
    return new Vector2(this._x, this._y);
  }

  /** Java Vector2f.scale — mutates this. */
  scale(s: number): this {
    this._x = Math.fround(this._x * s);
    this._y = Math.fround(this._y * s);
    return this;
  }

  /** Java Vector2f.length. */
  length(): number {
    return Math.sqrt(this._x * this._x + this._y * this._y);
  }

  getX(): number {
    return this._x;
  }

  getY(): number {
    return this._y;
  }

  /** Java Vector2f.equals — value equality (used as HashMap keys in Fusee). */
  equals(other: Vector2): boolean {
    return this._x === other._x && this._y === other._y;
  }

  /** Stable string key for Map usage (Java HashMap uses equals/hashCode). */
  key(): string {
    return `${this._x},${this._y}`;
  }

  toString(): string {
    return `(${this._x},${this._y})`;
  }
}
