import { Scene } from 'phaser';

export class BootScene extends Scene {
  constructor() { super('BootScene'); }

  create() {
    console.log('[Omega] BootScene.create() called');
    console.log('[Omega] Canvas width:', this.scale.width, 'height:', this.scale.height);
    console.log('[Omega] Renderer type:', this.game.renderer.type === Phaser.WEBGL ? 'WebGL' : 'Canvas2D');
    this.cameras.main.setBackgroundColor('#000000');
    this.scene.start('MenuScene');
  }
}
