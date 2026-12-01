import { Scene } from 'phaser';

/** Stub scene for CutsceneStart (State 1) — not yet implemented */
export class CutsceneStartScene extends Scene {
  constructor() {
    super('cutsceneStart');
  }

  create(): void {
    console.log('[CutsceneStartScene] Coming soon — intro cutscene');
    this.add.text(400, 300, 'CutsceneStart (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
