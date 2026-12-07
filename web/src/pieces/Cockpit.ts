import { Piece } from './Piece';

/**
 * Cockpit — port of pieces/Cockpit.java.
 * Note: setMessagesVignette() overwrites the piece name with a fixed label
 * (Java behaviour, preserved).
 */
export class Cockpit extends Piece {
  private strPoids = '';

  constructor(fileName: string) {
    super(fileName);
  }

  override retourneCopie(): Piece {
    const pie = new Cockpit(this.getFileName());
    if (this.getRectHitbox()) {
      pie.setRectHitbox(this.getRectHitbox());
    }
    pie.setMasse(this.getMasse());
    return pie;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 52, [this.getName(), this.strPoids]);
  }

  protected override setMessagesVignette(): void {
    this.name = 'Cockpit habitable de base';
    this.strPoids = `Poids: ${this.getMasse()} kg`;
  }
}
