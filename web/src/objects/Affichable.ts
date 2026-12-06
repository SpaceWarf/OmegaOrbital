/**
 * Affichable — port of objets/Affichable.java.
 * Anything that can draw itself and tick (Bouton, Piece, ...).
 */
export interface Affichable {
  render(ctx: CanvasRenderingContext2D): void;
  update(t: number): void;
}
