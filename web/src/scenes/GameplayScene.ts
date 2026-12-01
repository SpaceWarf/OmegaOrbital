import { Scene } from 'phaser';

/** Stub scene for Gameplay (State 4) — not yet implemented */
export class GameplayScene extends Scene {
  constructor() {
    super('gameplay');
  }

  create(): void {
    console.log('[GameplayScene] Coming soon — space combat');
    this.add.text(400, 300, 'Gameplay (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
