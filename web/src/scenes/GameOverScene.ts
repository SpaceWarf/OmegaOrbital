import { Scene } from 'phaser';

export class GameOverScene extends Scene {
  constructor() { super('GameOverScene'); }

  create() {
    this.cameras.main.setBackgroundColor('#000000');

    this.add.text(512, 180, 'GAME OVER', {
      fontSize: '56px',
      fill: '#ff0000',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.graphics()
      .lineStyle(1, 0xff0000, 0.3)
      .lineBetween(350, 210, 674, 210);

    // Stats placeholder
    this.add.text(512, 280, 'SCORE: 0', {
      fontSize: '28px',
      fill: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 330, 'LEVEL: 1', {
      fontSize: '24px',
      fill: '#aaaaaa',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 400, 'Placeholder — Leaderboard not yet implemented', {
      fontSize: '18px',
      fill: '#666666',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 460, 'Press ESC for menu', {
      fontSize: '18px',
      fill: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    escKey.on('down', () => {
      this.scene.start('MenuScene');
    });
  }
}
