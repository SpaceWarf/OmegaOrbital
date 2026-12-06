import { GameState } from './GameState';

/**
 * State 4 — Main gameplay. Port of the Java gameplay state:
 * ship control, lasers, asteroids, enemies, score.
 */
export class GameplayState extends GameState {
  private elapsedTicks = 0;

  override update(): void {
    this.elapsedTicks++;

    if (this.game.keys.isKeyDown('Escape')) {
      // TODO: return to menu / open options
    }
  }

  override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

    ctx.fillStyle = '#0f0';
    ctx.textAlign = 'left';
    ctx.font = '16px monospace';
    ctx.fillText(`ticks: ${this.elapsedTicks}`, 10, 24);
    ctx.fillText('gameplay state (WIP)', 10, 48);
  }
}
