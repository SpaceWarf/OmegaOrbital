import { Piece } from './Piece';

/**
 * Structure — port of pieces/Structure.java.
 * Note: equals() is overridden to be position-based (Java: x/y equality,
 * constant hashCode). Used by Hangar.remplisTrous() to dedupe filler pieces.
 */
export class Structure extends Piece {
  private strPoids = '';

  constructor(fileName: string) {
    super(fileName);
  }

  override retourneCopie(): Piece {
    const pie = new Structure(this.getFileName());
    pie.setRectHitbox(this.getRectHitbox());
    pie.setMasse(this.getMasse());
    pie.setName(this.getName());
    return pie;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 52, [this.getName(), this.strPoids]);
  }

  protected override setMessagesVignette(): void {
    this.strPoids = `Poids: ${this.getMasse()} kg`;
  }

  /** Java Structure.equals: position-based equality (x/y). */
  override equals(other: Piece): boolean {
    if (other instanceof Structure) {
      return other.getX() === this.getX() && other.getY() === this.getY();
    }
    return false;
  }
}
