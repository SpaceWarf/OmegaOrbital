import { Scene } from 'phaser';

/** Stub scene for Options (State 6 / pause menu) — not yet implemented */
export class OptionsScene extends Scene {
  constructor() {
    super('options');
  }

  create(): void {
    console.log('[OptionsScene] Coming soon — pause menu');
    this.add.text(400, 300, 'Options (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
