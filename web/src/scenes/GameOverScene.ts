import { Scene } from 'phaser';

/** Stub scene for GameOver (State 7 / FinPartie) — not yet implemented */
export class GameOverScene extends Scene {
  constructor() {
    super('gameOver');
  }

  create(): void {
    console.log('[GameOverScene] Coming soon — death screen');
    this.add.text(400, 300, 'Game Over (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
