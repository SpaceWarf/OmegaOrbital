import Phaser from 'phaser';

/**
 * Enemy base class — ported from Monstre.java.
 * Enemies move downward and can be destroyed by lasers.
 */
export default class Enemy {
  protected scene: Phaser.Scene;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  health = 5;
  isDestroyed = false;

  protected sprite!: Phaser.GameObjects.Image;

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

    // Off-screen
    if (this.y > 810 || this.y < -100 || this.x < -50 || this.x > 600) {
      this.destroy();
    }
  }

  getHitbox(): [number, number, number, number] {
    return [this.x - 20, this.y - 20, 40, 40];
  }

  takeDamage(amount: number): void {
    this.health -= amount;
    if (this.health <= 0) {
      this.destroy();
    }
  }

  destroy(): void {
    this.isDestroyed = true;
    if (this.sprite) this.sprite.destroy();
  }
}
