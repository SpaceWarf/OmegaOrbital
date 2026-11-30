import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Hangar / rocket builder — stub.
 * Full implementation: drag-and-drop parts, center of mass display,
 * thrust vector calculation.
 */
export default class HangarScene extends Phaser.Scene {
  constructor() {
    super({ key: Config.SCENE_HANGAR });
  }

  create(): void {
    // Background
    this.add.image(0, 0, 'hangar_bg').setDisplaySize(Config.WIDTH, Config.HEIGHT).setOrigin(0);

    this.add.text(250, 50, 'Hangar (en construction)', {
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.text(375, 150, 'Le constructeur de fusée sera ici.', {
      fontSize: '16px',
      color: '#aaaaaa',
      align: 'center',
    }).setOrigin(0.5);

    // Back button
    const back = this.add.text(50, Config.HEIGHT - 50, '< Retour au menu', {
      fontSize: '18px',
      color: '#88ff88',
      underline: true,
    }).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start(Config.SCENE_MENU));

    // Launch button (placeholder)
    const launch = this.add.image(375, Config.HEIGHT - 50, 'btn_decoller')
      .setScale(1)
      .setInteractive({ useHandCursor: true });
    launch.on('pointerdown', () => {
      // For now, go straight to main game with default ship
      this.scene.start(Config.SCENE_MAIN);
    });
  }
}
