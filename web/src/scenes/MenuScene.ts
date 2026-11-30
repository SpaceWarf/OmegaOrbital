import { Scene } from 'phaser';
import { KEYS } from '../data/Config';

export class MenuScene extends Scene {
  constructor() { super('MenuScene'); }

  create() {
    // Black background
    this.cameras.main.setBackgroundColor('#000000');

    // Title
    this.add.text(512, 180, 'OMÉGA ORBITAL PORT', {
      fontSize: '56px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(512, 240, 'Web Port', {
      fontSize: '28px',
      fill: '#88ff88',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Decorative line
    this.add.graphics()
      .lineStyle(1, 0x00ff00, 0.3)
      .lineBetween(256, 270, 768, 270);

    // Instructions
    this.add.text(512, 460, 'Press SPACE to start', {
      fontSize: '22px',
      fill: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Menu options
    this.add.text(512, 530, '[ LAUNCH ]', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 570, '[ OPTIONS ]', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 610, '[ INSTRUCTIONS ]', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(512, 650, '[ CREDITS ]', {
      fontSize: '20px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Space bar to transition to game
    const spaceKey = this.input.keyboard.addKey(KEYS.fire);
    spaceKey.on('down', () => {
      this.scene.start('MainScene');
    });
  }
}
