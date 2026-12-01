import { Scene } from 'phaser';

/** Stub scene for CutsceneMid (State 5) — not yet implemented */
export class CutsceneMidScene extends Scene {
  constructor() {
    super('cutsceneMid');
  }

  create(): void {
    console.log('[CutsceneMidScene] Coming soon — mid-game cutscene');
    this.add.text(400, 300, 'CutsceneMid (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
