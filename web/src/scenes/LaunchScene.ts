import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Launch sequence — stub.
 * Physics-based ascent with gravity, fuel burn, and altitude tracking.
 */
export default class LaunchScene extends Phaser.Scene {
  constructor() {
    super({ key: Config.SCENE_LAUNCH });
  }

  create(): void {
    this.add.image(0, 0, 'launch_bg_default').setDisplaySize(Config.WIDTH, Config.HEIGHT).setOrigin(0);

    const text = this.add.text(375, 300, 'Lancement...', {
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Animate the text
    this.tweens.add({
      targets: text,
      alpha: 0,
      duration: 1500,
      delay: 2000,
      onComplete: () => {
        this.scene.start(Config.SCENE_MAIN);
      },
    });
  }
}
