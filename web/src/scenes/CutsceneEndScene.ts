import { Scene } from 'phaser';

/** Stub scene for CutsceneEnd (State 8 / final cutscene) — not yet implemented */
export class CutsceneEndScene extends Scene {
  constructor() {
    super('cutsceneEnd');
  }

  create(): void {
    console.log('[CutsceneEndScene] Coming soon — final cutscene');
    this.add.text(400, 300, 'CutsceneEnd (coming soon)', {
      font: '24px monospace',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
  }
}
