import Phaser from 'phaser';
import Config from '../data/Config';
import { Vector2 } from '../utils/Vector2';
import { Leaderboard, ScoreEntry } from '../data/Leaderboard';
import Ship from '../entities/Ship';
import Laser from '../entities/Laser';
import Asteroid from '../entities/Asteroid';
import Enemy from '../entities/Enemy';
import FuelPickup from '../entities/FuelPickup';
import HUD from '../ui/HUD';

/**
 * Main gameplay scene — ported from FenetreJeu.java.
 * Handles player ship, enemies, asteroids, lasers, collisions, and HUD.
 */
export default class MainScene extends Phaser.Scene {
  private ship!: Ship;
  private lasers!: Phaser.GameObjects.Group;
  private asteroids!: Phaser.GameObjects.Group;
  private enemies!: Phaser.GameObjects.Group;
  private fuelPickups!: Phaser.GameObjects.Group;
  private toRemove: Phaser.GameObjects.GameObject[] = [];

  private hud!: HUD;
  private score = { asteroids: 0, kills: 0 };
  private altitude = 0;
  private frameCount = 0;

  // Level config (switchable between Terre, Mars, etc.)
  private levelConfig = {
    gravity: Config.GRAVITY_TERRE,
    bgKey: 'launch_bg_default',
    asteroidKey: 'ast4',
    enemyKey: 'monstre',
    bossKey: 'pacman',
    enemyPattern: this.terrePattern.bind(this),
  };

  constructor() {
    super({ key: Config.SCENE_MAIN });
  }

  create(): void {
    // Background
    this.add.image(0, 0, Config.ASSET_BACKGROUND)
      .setDisplaySize(Config.WIDTH, Config.HEIGHT)
      .setOrigin(0);

    // Ship
    this.ship = new Ship(this, 250, 700);

    // Groups
    this.lasers = this.add.group();
    this.asteroids = this.add.group();
    this.enemies = this.add.group();
    this.fuelPickups = this.add.group();

    // HUD
    this.hud = new HUD(this);

    // Options button
    this.createOptionsButton();

    // Pause on Escape
    this.input.keyboard.on('keydown-ESC', () => {
      this.scene.start(Config.SCENE_OPTIONS);
    });
  }

  update(time: number, delta: number): void {
    this.frameCount++;
    this.altitude = this.frameCount / 10 + 1;

    // Update ship
    this.ship.update(delta);

    // Draw ship
    this.ship.render(this.ship.position.x, this.ship.position.y);

    // Level script (spawn enemies, asteroids, pickups)
    this.levelConfig.enemyPattern(time, delta);

    // Input handling
    this.handleInput();

    // Ship bounds
    this.clampShip();

    // Check death
    if (this.ship.health <= 0) {
      this.gameOver();
      return;
    }

    // Update HUD
    this.hud.update(
      this.ship.health,
      this.ship.fuel,
      this.ship.maxFuel,
      this.ship.hasShield,
      this.ship.shieldCooldown,
      this.altitude,
      this.score.asteroids,
      this.score.kills,
      this.ship.acceleration.mag(),
      this.ship.velocity.x
    );

    // Collisions
    this.checkShipCollisions();

    // Cleanup off-screen objects
    this.cleanup();
  }

  private handleInput(): void {
    const keys = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
    }) as Record<string, Phaser.Input.Keyboard.Key>;

    if (Phaser.Input.Keyboard.JustDown(keys.up) || keys.up.isDown) {
      this.ship.throttleUp();
    }
    if (keys.down.isDown) {
      this.ship.throttleDown();
    }
    if (keys.left.isDown) {
      this.ship.moveLeft();
    }
    if (keys.right.isDown) {
      this.ship.moveRight();
    }
    if (keys.left.isUp && keys.right.isUp) {
      this.ship.stopLateral();
    }
    if (keys.up.isUp && keys.down.isUp) {
      this.ship.stopVertical();
    }

    // Shoot on space or left mouse
    const shooting = keys.space.isDown || this.input.activePointer.isDown;
    if (shooting) {
      this.ship.shoot(this.lasers);
    }
  }

  private clampShip(): void {
    const w = this.ship.width;
    const h = this.ship.height;
    const playW = Config.SHIP_WIDTH - w;

    if (this.ship.position.x < 0) {
      this.ship.position.x = 0;
      this.ship.velocity.x = 0;
    }
    if (this.ship.position.x > playW) {
      this.ship.position.x = playW;
      this.ship.velocity.x = 0;
    }
    if (this.ship.position.y < 0) {
      this.ship.position.y = 0;
      this.ship.velocity.y = 0;
    }
    if (this.ship.position.y > Config.HEIGHT - h) {
      this.ship.position.y = Config.HEIGHT - h;
      this.ship.velocity.y = 0;
    }
  }

  // ── Level Spawning ────────────────────────────────────────────────

  private terrePattern(time: number, delta: number): void {
    // Spawn asteroids periodically
    if (this.frameCount % 60 === 0) {
      this.spawnAsteroid();
    }

    // Spawn enemies
    if (this.frameCount % 120 === 0) {
      this.spawnEnemy();
    }

    // Spawn fuel pickups occasionally
    if (this.frameCount % 300 === 0) {
      this.spawnFuelPickup();
    }
  }

  private spawnAsteroid(): void {
    const x = Phaser.Math.Between(0, Config.SHIP_WIDTH - 40);
    const asteroid = new Asteroid(
      this,
      x,
      -50,
      Phaser.Math.Between(-1, 1) * 0.3,
      Phaser.Math.Between(1, 3),
      this.levelConfig.asteroidKey
    );
    this.asteroids.add(asteroid);
  }

  private spawnEnemy(): void {
    const x = Phaser.Math.Between(0, Config.SHIP_WIDTH - 40);
    const enemy = new Enemy(
      this,
      x,
      -50,
      Phaser.Math.Between(-1, 1) * 0.5,
      Phaser.Math.Between(0.5, 1.5),
      this.levelConfig.enemyKey
    );
    this.enemies.add(enemy);
  }

  private spawnFuelPickup(): void {
    const x = Phaser.Math.Between(50, Config.SHIP_WIDTH - 50);
    const pickup = new FuelPickup(this, x, -50);
    this.fuelPickups.add(pickup);
  }

  // ── Collisions ────────────────────────────────────────────────────

  private checkShipCollisions(): void {
    // Laser vs asteroids
    this.lasers.getChildren().forEach((laserObj) => {
      const laser = laserObj as Laser;
      if (laser.isDestroyed) return;

      // vs asteroids
      this.asteroids.getChildren().forEach((astObj) => {
        const ast = astObj as Asteroid;
        if (ast.isDestroyed) return;
        if (this.rectsIntersect(laser.getHitbox(), ast.getHitbox())) {
          laser.destroy();
          ast.destroy();
          this.score.asteroids++;
        }
      });

      // vs enemies
      this.enemies.getChildren().forEach((enemyObj) => {
        const enemy = enemyObj as Enemy;
        if (enemy.isDestroyed) return;
        if (this.rectsIntersect(laser.getHitbox(), enemy.getHitbox())) {
          laser.destroy();
          enemy.takeDamage(1);
        }
      });
    });

    // Ship vs asteroids
    this.asteroids.getChildren().forEach((astObj) => {
      const ast = astObj as Asteroid;
      if (ast.isDestroyed) return;
      if (this.rectsIntersect(this.ship.getHitbox(), ast.getHitbox())) {
        ast.destroy();
        this.ship.takeDamage(0.2);
      }
    });

    // Ship vs enemies
    this.enemies.getChildren().forEach((enemyObj) => {
      const enemy = enemyObj as Enemy;
      if (enemy.isDestroyed) return;
      if (this.rectsIntersect(this.ship.getHitbox(), enemy.getHitbox())) {
        enemy.destroy();
        this.ship.takeDamage(0.05);
      }
    });

    // Ship vs fuel pickups
    this.fuelPickups.getChildren().forEach((fpObj) => {
      const fp = fpObj as FuelPickup;
      if (fp.isDestroyed) return;
      if (this.rectsIntersect(this.ship.getHitbox(), fp.getHitbox())) {
        fp.destroy();
        this.ship.addFuel(2500);
      }
    });
  }

  private rectsIntersect(
    ax: number, ay: number, aw: number, ah: number,
    bx: number, by: number, bw: number, bh: number
  ): boolean {
    return !(bx + bw < ax || bx > ax + aw || by + bh < ay || by > ay + ah);
  }

  // ── Cleanup ───────────────────────────────────────────────────────

  private cleanup(): void {
    const allGroups = [this.lasers, this.asteroids, this.enemies, this.fuelPickups];

    allGroups.forEach((group) => {
      group.getChildren().forEach((obj) => {
        const o = obj as Phaser.GameObjects.Image;
        if (o.y > Config.HEIGHT + 50 || o.y < -100 || o.x > Config.WIDTH + 50 || o.x < -100) {
          o.destroy();
        }
      });
    });
  }

  // ── Options ───────────────────────────────────────────────────────

  private createOptionsButton(): void {
    const btn = this.add.image(Config.WIDTH - 18, 20, 'btn_options');
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      this.scene.start(Config.SCENE_OPTIONS);
    });
  }

  // ── Game Over ─────────────────────────────────────────────────────

  private gameOver(): void {
    // Save score
    Leaderboard.add({
      altitude: Math.floor(this.altitude),
      asteroids: this.score.asteroids,
      kills: this.score.kills,
    });

    // Transition to game over scene
    this.scene.start(Config.SCENE_GAME_OVER, {
      altitude: Math.floor(this.altitude),
      asteroids: this.score.asteroids,
      kills: this.score.kills,
    });
  }
}
