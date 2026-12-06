import { GameState } from './GameState';
import { GameplayState } from './GameplayState';

/**
 * State 0 — Main Menu. Port of the Java main menu screen.
 */
export class MenuState extends GameState {
  private blinkTimer = 0;
  private showPrompt = true;

  override update(): void {
    this.blinkTimer++;
    if (this.blinkTimer >= 30) {
      this.blinkTimer = 0;
      this.showPrompt = !this.showPrompt;
    }

    if (this.game.keys.isKeyDown('Space') || this.game.keys.isKeyDown('Enter')) {
      this.game.changeState(new GameplayState());
    }
  }

  override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px monospace';
    ctx.fillText('OMÉGA ORBITAL', this.game.canvasWidth / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Ingénieur Spatial', this.game.canvasWidth / 2, 240);

    if (this.showPrompt) {
      ctx.font = '18px monospace';
      ctx.fillText('Press SPACE to start', this.game.canvasWidth / 2, 500);
    }
  }
}
