import { Scene } from 'phaser';

export class OptionsScene extends Scene {
  constructor() { super('OptionsScene'); }

  create() {
    this.cameras.main.setBackgroundColor('#000000');

    this.add.text(512, 120, 'OPTIONS', {
      fontSize: '48px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.graphics()
      .lineStyle(1, 0x00ff00, 0.3)
      .lineBetween(350, 150, 674, 150);

    // Placeholder options
    const options = [
      'AUDIO: [NOT IMPLEMENTED]',
      'CONTROLS: WASD + SPACE',
      'GRAPHICS: FULLSCREEN / WINDOWED',
      'LANGUAGE: ENGLISH',
    ];

    options.forEach((option, i) => {
      this.add.text(512, 220 + i * 40, option, {
        fontSize: '20px',
        fill: '#aaaaaa',
        fontFamily: 'monospace',
      }).setOrigin(0.5);
    });

    this.add.text(512, 420, 'Placeholder — Options not yet implemented', {
      fontSize: '18px',
      fill: '#666666',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 480, 'Press ESC for menu', {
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
