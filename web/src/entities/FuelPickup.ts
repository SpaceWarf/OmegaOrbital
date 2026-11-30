import Phaser from 'phaser';

/**
 * Fuel tank power-up — ported from FuelTankPowerUp.java.
 */
export default class FuelPickup {
  private scene: Phaser.Scene;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  isDestroyed = false;

  private sprite!: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 1;

    this.sprite = scene.add.image(x, y, 'fuelTank');
    this.sprite.setScale(0.3);
    this.sprite.setOrigin(0.5);
  }

  update(delta: number): void {
    const scale = delta / 16.67;
    this.y += this.velocityY * scale;
    this.sprite.setPosition(this.x, this.y);

    if (this.y > 810) {
      this.destroy();
    }
  }

  getHitbox(): [number, number, number, number] {
    return [this.x - 10, this.y - 10, 20, 20];
  }

  destroy(): void {
    this.isDestroyed = true;
    if (this.sprite) this.sprite.destroy();
  }
}
