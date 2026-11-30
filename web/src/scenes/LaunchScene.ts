import { Scene } from 'phaser';

export class LaunchScene extends Scene {
  constructor() { super('LaunchScene'); }

  create() {
    this.cameras.main.setBackgroundColor('#000000');

    this.add.text(512, 180, 'LAUNCH SEQUENCE', {
      fontSize: '48px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 280, 'Initializing systems...', {
      fontSize: '24px',
      fill: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 340, 'T-minus: [COUNTDOWN NOT IMPLEMENTED]', {
      fontSize: '20px',
      fill: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 384, 'LAUNCH SCENE — placeholder', {
      fontSize: '24px',
      fill: '#aaaaaa',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 500, 'Press ESC for menu', {
      fontSize: '18px',
      fill: '#666666',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    escKey.on('down', () => {
      this.scene.start('MenuScene');
    });
  }
}
