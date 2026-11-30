import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Options screen — stub.
 * Volume controls, key remapping, fullscreen toggle.
 */
export default class OptionsScene extends Phaser.Scene {
  constructor() {
    super({ key: Config.SCENE_OPTIONS });
  }

  create(): void {
    // Background
    this.add.image(0, 0, 'options_bg').setDisplaySize(Config.WIDTH, Config.HEIGHT).setOrigin(0);

    this.add.text(375, 100, 'Options', {
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Return to menu button
    const back = this.add.text(375, 250, '< Retour au menu', {
      fontSize: '20px',
      color: '#88ff88',
      underline: true,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start(Config.SCENE_MENU));

    // Resume button
    const resume = this.add.text(375, 320, 'Continuer le jeu', {
      fontSize: '20px',
      color: '#88ff88',
      underline: true,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    resume.on('pointerdown', () => {
      // Find previous scene and resume it
      const main = this.scene.get(Config.SCENE_MAIN);
      if (main) this.scene.start(Config.SCENE_MAIN);
    });

    // Escape key
    this.input.keyboard!.on('keydown-ESC', () => {
      const main = this.scene.get(Config.SCENE_MAIN);
      if (main) this.scene.start(Config.SCENE_MAIN);
    });
  }
}
