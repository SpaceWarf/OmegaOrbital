import { Scene } from 'phaser';

/** Stub scene for Launch (State 3) — not yet implemented */
export class LaunchScene extends Scene {
  constructor() {
    super('launch');
  }

  create(): void {
    console.log('[LaunchScene] Coming soon — launch sequence');
    this.add.text(400, 300, 'Launch (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
