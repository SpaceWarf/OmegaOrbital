import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Cutscene screens — ported from CutsceneStart/Mid/End.java.
 * Static images displayed between game segments.
 */
export default class CutsceneScene extends Phaser.Scene {
  private cutsceneKey: string;
  private nextScene: string;

  constructor() {
    super({ key: Config.SCENE_CUTSCENE });
  }

  init(data?: { key?: string; next?: string }): void {
    this.cutsceneKey = data?.key ?? 'cutscene_mid';
    this.nextScene = data?.next ?? Config.SCENE_MAIN;
  }

  create(): void {
    this.add.image(375, 400, this.cutsceneKey).setScale(0.9).setOrigin(0.5);

    // Auto-advance after 3 seconds
    this.time.delayedCall(3000, () => {
      this.scene.start(this.nextScene);
    });

    // Or click to skip
    this.input.once('pointerdown', () => {
      this.scene.start(this.nextScene);
    });
  }
}
