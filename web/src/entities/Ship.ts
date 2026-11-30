import Phaser from 'phaser';
import Config from '../data/Config';
import { Vector2 } from '../utils/Vector2';
import Laser from './Laser';
import RocketConfig, { DEFAULT_PARTS, RocketPart } from '../data/RocketConfig';

/**
 * Player ship — ported from Vaisseau.java.
 * Handles thrust, fuel, shield, drift, and laser firing.
 */
export default class Ship {
  private scene: Phaser.Scene;

  // Physics (Vector2f equivalents)
  position: Vector2;
  velocity: Vector2;
  acceleration: Vector2;
  drift: Vector2;

  // Stats
  maxHealth = Config.SHIP_MAX_HEALTH;
  health = Config.SHIP_MAX_HEALTH;
  maxFuel = 100000;
  fuel = 100000;
  hasShield = true;
  shieldCooldown = 0;

  // Dimensions
  width = 75;
  height = 225; // total height of assembled rocket
  playAreaWidth = Config.SHIP_WIDTH;

  // Config
  fireRate = Config.SHIP_FIRE_RATE;
  shieldRate = Config.SHIP_SHIELD_RATE;
  private fireTimer = 0;

  // Parts (rocket composition)
  parts: RocketPart[] = [...DEFAULT_PARTS];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.acceleration = new Vector2(0, 0);
    this.drift = new Vector2(0, 0);
  }

  /** Update physics per frame */
  update(delta: number): void {
    // Shield recharge
    if (!this.hasShield) {
      this.shieldCooldown++;
      if (this.shieldCooldown >= this.shieldRate) {
        this.hasShield = true;
        this.shieldCooldown = this.shieldRate;
      }
    }

    this.fireTimer++;

    // Calculate drift (rotational instability based on vertical acceleration)
    this.calculateDrift();

    // Apply acceleration and drift to velocity
    this.velocity.add(this.acceleration.clone());
    this.velocity.add(this.drift.clone());

    // Apply velocity to position
    this.position.add(this.velocity.clone());

    // Reset acceleration each frame (thrust is applied per key press)
    this.acceleration.set(0, 0);

    // Burn fuel based on thrust usage
    if (this.fuel > 0) {
      this.burnFuel();
    } else {
      this.fuel = 0;
    }
  }

  /** Render the ship by drawing its parts */
  render(x: number, y: number): void {
    // For now, draw a simple representation.
    // In the full version, this would assemble parts from the rocket builder.
    const { scene, position, width, height } = this;

    // Body (cockpit + fuel tank stack)
    scene.add.rectangle(x + width / 2, y + height / 2, width, height, 0x4488cc);

    // Cockpit (bottom)
    scene.add.rectangle(x + width / 2, y + height - 38, width, 38, 0x66aaff);

    // Engine (top)
    scene.add.rectangle(x + width / 2, y + 19, width, 38, 0xff66aa);

    // Nose (very top)
    scene.add.rectangle(x + width / 2, y + 6, 38, 19, 0x66cc66);

    // Wings
    scene.add.rectangle(x + width + 38, y + 38, width, 38, 0x888888); // right
    scene.add.rectangle(x - 38, y + 38, width, 38, 0x888888);          // left

    // Laser nozzle
    scene.add.rectangle(x + width / 2, y - 5, 38, 10, 0x00ff00);
  }

  /** Get the ship's hitbox as a rectangle (x, y, w, h) */
  getHitbox(): [number, number, number, number] {
    return [
      this.position.x,
      this.position.y,
      this.width,
      this.height,
    ];
  }

  // ── Movement ──────────────────────────────────────────────────────

  throttleUp(): void {
    if (this.fuel > 0 && this.position.y > 0) {
      this.acceleration.y -= Config.SHIP_THRUST;
    }
  }

  throttleDown(): void {
    if (this.fuel > 0 && this.position.y < this.playAreaWidth - this.height) {
      this.acceleration.y += Config.SHIP_THRUST;
    }
  }

  moveLeft(): void {
    if (this.fuel > 0 && this.position.x > 0) {
      this.acceleration.x -= Config.SHIP_THRUST;
    }
  }

  moveRight(): void {
    if (this.fuel > 0 && this.position.x < this.playAreaWidth - this.width) {
      this.acceleration.x += Config.SHIP_THRUST;
    }
  }

  stopLateral(): void {
    this.acceleration.x = 0;
  }

  stopVertical(): void {
    this.acceleration.y = 0;
  }

  stop(): void {
    this.acceleration.set(0, 0);
  }

  // ── Combat ────────────────────────────────────────────────────────

  shoot(lasersGroup: Phaser.GameObjects.Group): void {
    if (this.fireTimer > this.fireRate && this.fuel > 0) {
      // Fire from nose position
      const laser = new Laser(
        this.scene,
        this.position.x + this.width / 2,
        this.position.y,
        'vert',
        new Vector2(0, -1)
      );
      lasersGroup.add(laser);
      this.fuel -= 1;
      this.fireTimer = 0;
    }
  }

  // ── Resources ─────────────────────────────────────────────────────

  private burnFuel(): void {
    const thrustPercent = this.acceleration.mag() / 5;
    const fuelConsumption = ((thrustPercent / 100) * 2600) / 14525; // poussee / isp
    this.fuel = Math.max(0, this.fuel - fuelConsumption);
  }

  takeDamage(percent: number): void {
    if (this.hasShield) {
      this.hasShield = false;
      this.shieldCooldown = 0;
    } else {
      this.health -= this.maxHealth * percent;
    }
  }

  addFuel(amount: number): void {
    this.fuel = Math.min(this.fuel + amount, this.maxFuel);
  }

  private calculateDrift(): void {
    // Rotational drift from asymmetric thrust
    const driftMagnitude = this.acceleration.y * Config.DRIFT_FACTOR;

    this.drift.x = driftMagnitude;

    // Aerodynamic damping from wings (simplified — real version reads from parts)
    if (this.drift.x < 0) {
      this.drift.x += 30; // right wing damping
      if (this.drift.x > 0) this.drift.x = 0;
    } else if (this.drift.x > 0) {
      this.drift.x -= 30; // left wing damping
      if (this.drift.x < 0) this.drift.x = 0;
    }
  }
}
