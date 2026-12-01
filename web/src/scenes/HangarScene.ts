import { Scene } from 'phaser';

/** Stub scene for Hangar (State 2) — not yet implemented */
export class HangarScene extends Scene {
  constructor() {
    super('hangar');
  }

  create(): void {
    console.log('[HangarScene] Coming soon — part builder');
    this.add.text(400, 300, 'Hangar (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
