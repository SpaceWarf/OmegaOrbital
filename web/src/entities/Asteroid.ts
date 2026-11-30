import Phaser from 'phaser';

/**
 * Asteroid — ported from Asteroides.java.
 */
export default class Asteroid {
  private scene: Phaser.Scene;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  isDestroyed = false;

  private sprite!: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    velocityX: number,
    velocityY: number,
    textureKey: string
  ) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.velocityX = velocityX;
    this.velocityY = velocityY;

    this.sprite = scene.add.image(x, y, textureKey);
    this.sprite.setScale(0.5);
    this.sprite.setOrigin(0.5);
  }

  update(delta: number): void {
    const scale = delta / 16.67;
    this.x += this.velocityX * scale;
    this.y += this.velocityY * scale;
    this.sprite.setPosition(this.x, this.y);

    // Off-screen check
    if (this.y > 810 || this.y < -50 || this.x < -50 || this.x > 600) {
      this.destroy();
    }
  }

  getHitbox(): [number, number, number, number] {
    return [this.x - 15, this.y - 15, 30, 30];
  }

  destroy(): void {
    this.isDestroyed = true;
    if (this.sprite) this.sprite.destroy();
  }
}
