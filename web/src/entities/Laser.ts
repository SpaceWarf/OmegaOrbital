import Phaser from 'phaser';
import { Vector2 } from '../utils/Vector2';

/**
 * Laser projectile — ported from Laser.java.
 */
export default class Laser {
  private scene: Phaser.Scene;
  position: Vector2;
  velocity: Vector2;
  isDestroyed = false;

  private graphics!: Phaser.GameObjects.Graphics;
  private color: string;
  private direction: Vector2;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    couleur: string,
    direction: Vector2
  ) {
    this.scene = scene;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(
      direction.x * -1500,
      direction.y * -1500
    );
    this.color = couleur;
    this.direction = direction;

    // Create visual (line)
    this.graphics = scene.add.graphics();
    this.draw();
  }

  update(delta: number): void {
    const scale = delta / 16.67; // normalize to ~60fps
    this.position.x += this.velocity.x * scale * 0.01;
    this.position.y += this.velocity.y * scale * 0.01;
    this.draw();

    // Mark as destroyed if off-screen
    if (
      this.position.y < -10 ||
      this.position.y > 820 ||
      this.position.x > 560 ||
      this.position.x < -10
    ) {
      this.destroy();
    }
  }

  private draw(): void {
    this.graphics.clear();
    const colorMap: Record<string, number> = {
      vert: 0x00ff00,
      rouge: 0xff0000,
    };
    const c = colorMap[this.color] ?? 0x00ff00;
    this.graphics.fillStyle(c, 1);
    this.graphics.fillRect(
      this.position.x - 2,
      this.position.y - 5,
      4,
      10
    );
  }

  getHitbox(): [number, number, number, number] {
    return [this.position.x - 2, this.position.y - 5, 4, 10];
  }

  destroy(): void {
    this.isDestroyed = true;
    if (this.graphics) this.graphics.destroy();
  }
}
