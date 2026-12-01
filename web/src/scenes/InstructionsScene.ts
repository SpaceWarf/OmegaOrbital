import { Scene } from 'phaser';

/** Stub scene for Instructions (State 9) — not yet implemented */
export class InstructionsScene extends Scene {
  constructor() {
    super('instructions');
  }

  create(): void {
    console.log('[InstructionsScene] Coming soon — tutorial');
    this.add.text(400, 300, 'Instructions (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
