import { Scene } from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, KEYS, COLORS } from '../data/Config';

export class MainScene extends Scene {
  constructor() { super('MainScene'); }

  create() {
    // Black background
    this.cameras.main.setBackgroundColor('#000000');

    // HUD placeholder
    this.add.text(16, 16, 'FUEL: ---  HEALTH: ---', {
      fontSize: '18px',
      fill: '#00ff00',
      fontFamily: 'monospace',
    });

    // Controls hint
    this.add.text(16, 40, 'WASD: Move  |  SPACE: Fire  |  ESC: Menu', {
      fontSize: '14px',
      fill: '#666666',
      fontFamily: 'monospace',
    });

    // Center message
    this.add.text(512, 384, 'MAIN SCENE — Gameplay placeholder', {
      fontSize: '28px',
      fill: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // ESC to go back to menu
    const escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    escKey.on('down', () => {
      this.scene.start('MenuScene');
    });
  }

  update() {
    // Placeholder for game loop — Phase 2+
  }
}
