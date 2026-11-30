import Phaser from 'phaser';
import Config from '../data/Config';
import Button from '../ui/Button';

/**
 * Main menu — ported from Menu.java
 */
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: Config.SCENE_MENU });
  }

  create(): void {
    // Background
    this.add.image(100, 0, 'menu_bg');
    this.add.image(0, 0, 'porte_gauche');
    this.add.image(650, 0, 'porte_droite');

    // Buttons with hitbox positions from Menu.java
    this.createButton(
      'btn_aventure', 180, 300, 391, 71,
      () => this.scene.start(Config.SCENE_HANGAR)
    );
    this.createButton(
      'btn_arcade', 180, 420, 391, 71,
      () => {
        // Arcade mode: use default ship, skip hangar
        this.scene.start(Config.SCENE_MAIN);
      }
    );
    this.createButton(
      'btn_instructions', 180, 540, 391, 71,
      () => this.scene.start(Config.SCENE_INSTRUCTIONS)
    );
    this.createButton(
      'btn_quitter', 180, 660, 391, 71,
      () => {
        // In browser: show a message instead of closing
        this.showQuitMessage();
      }
    );

    // Title
    this.add.text(250, 40, 'Oméga Orbital', {
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0);
  }

  private createButton(
    textureKey: string,
    x: number, y: number,
    w: number, h: number,
    callback: () => void
  ): void {
    const btn = new Button(this, x, y, textureKey, callback);
    btn.setHitbox(x + w / 2, y + h / 2, w, h);
  }

  private showQuitMessage(): void {
    // Browser can't close the tab programmatically.
    // Show a dialog and reload to "reset".
    this.add.rectangle(375, 400, 400, 200, 0x000000, 0.85);
    const msg = this.add.text(375, 320, 'Fermer la page\nou recharger pour recommencer', {
      fontSize: '18px',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
    const btn = this.add.text(375, 480, '[ Recharger la page ]', {
      fontSize: '16px',
      color: '#88ff88',
      underline: true,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => location.reload());
    btn.on('pointerover', () => btn.setStyle({ color: '#ffffff' }));
    btn.on('pointerout', () => btn.setStyle({ color: '#88ff88' }));
  }
}
