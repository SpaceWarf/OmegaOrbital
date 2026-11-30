import Phaser from 'phaser';

/**
 * Reusable button component — ported from Bouton.java.
 * Shows a texture and responds to pointer events.
 */
export default class Button extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Image;
  private hitbox: Phaser.Geom.Rectangle;
  private callback: () => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    callback: () => void
  ) {
    super(scene, x, y);

    this.sprite = scene.add.image(0, 0, textureKey);
    this.callback = callback;

    const w = this.sprite.displayWidth || 100;
    const h = this.sprite.displayHeight || 40;
    this.hitbox = new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h);

    this.add(this.sprite);
    this.setInteractive(this.hitbox, Phaser.Geom.Rectangle.Contains);

    this.sprite.setInteractive();
    this.sprite.on('pointerover', () => this.sprite.setScale(1.05));
    this.sprite.on('pointerout', () => this.sprite.setScale(1));
    this.sprite.on('pointerdown', () => this.callback());

    scene.add.existing(this);
  }

  setHitbox(x: number, y: number, w: number, h: number): void {
    this.setPosition(x, y);
    this.hitbox = new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h);
  }

  contains(pointX: number, pointY: number): boolean {
    const localX = pointX - this.x;
    const localY = pointY - this.y;
    return Phaser.Geom.Rectangle.Contains(this.hitbox, localX, localY);
  }

  destroy(): void {
    this.sprite.destroy();
    super.destroy();
  }
}
