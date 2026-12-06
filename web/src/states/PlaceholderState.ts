import { GameState } from './GameState';

/**
 * Placeholder for game states not yet ported to TypeScript.
 * Shows a message and returns to the menu on click or Escape.
 */
export class PlaceholderState extends GameState {
  private label: string;
  private onReturn: () => void;

  constructor(label: string, onReturn: () => void) {
    super();
    this.label = label;
    this.onReturn = onReturn;
  }

  override update(): void {
    if (this.game.keys.isKeyDown('Escape') || this.game.keys.takeClicks().length > 0) {
      this.onReturn();
    }
  }

  override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(this.label, this.game.canvasWidth / 2, this.game.canvasHeight / 2 - 20);
    ctx.font = '16px monospace';
    ctx.fillText('(not yet ported — click or press ESC to return)', this.game.canvasWidth / 2, this.game.canvasHeight / 2 + 20);
  }
}
