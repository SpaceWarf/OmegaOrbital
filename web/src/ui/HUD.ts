import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * In-game HUD — ported from FenetreJeu.render().
 * Shows health bar, fuel bar, stats panel.
 */
export default class HUD {
  private scene: Phaser.Scene;

  // Background panel
  private panel!: Phaser.GameObjects.Image;

  // Health
  private healthBar!: Phaser.GameObjects.Image;
  private healthFill!: Phaser.GameObjects.Graphics;
  private shieldIndicator!: Phaser.GameObjects.Image;

  // Fuel
  private fuelBar!: Phaser.GameObjects.Image;
  private fuelFill!: Phaser.GameObjects.Graphics;

  // Stats text
  private statsText!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // HUD background panel
    this.panel = scene.add.image(650, 0, 'hud_contour');

    // Health bar (barvie)
    this.healthBar = scene.add.image(568, 475, 'hud_barvie');
    this.healthBar.setScale(0.3);
    this.healthFill = scene.add.graphics();
    this.healthFill.setAlpha(0.8);

    // Shield indicator
    this.shieldIndicator = scene.add.image(612, 647, 'hud_shield_up').setScale(0.3);

    // Fuel bar (gage)
    this.fuelBar = scene.add.image(643, 516, 'hud_barfuel');
    this.fuelBar.setScale(0.3);
    this.fuelFill = scene.add.graphics();
    this.fuelFill.setAlpha(0.8);

    // Stats text
    this.statsText = scene.add.text(555, 75, '', {
      fontSize: '14px',
      color: '#ffffff',
      align: 'left',
    });
  }

  update(
    health: number,
    fuel: number,
    maxFuel: number,
    shieldActive: boolean,
    shieldCooldown: number,
    altitude: number,
    asteroidsDestroyed: number,
    enemiesKilled: number,
    acceleration: number,
    lateralSpeed: number
  ): void {
    // Update health bar fill
    this.healthFill.clear();
    const healthPercent = Math.max(0, health / Config.SHIP_MAX_HEALTH);
    if (healthPercent > 0) {
      this.healthFill.fillStyle(0xff0000, 1);
      this.healthFill.fillRect(
        568,
        475,
        60 * healthPercent * 0.3,
        12 * 0.3
      );
    }

    // Update fuel bar fill
    this.fuelFill.clear();
    const fuelPercent = Math.max(0, fuel / maxFuel);
    if (fuelPercent > 0) {
      this.fuelFill.fillStyle(0xffff00, 1);
      this.fuelFill.fillRect(
        643,
        516,
        60 * fuelPercent * 0.3,
        12 * 0.3
      );
    }

    // Shield indicator
    this.shieldIndicator.setTexture(shieldActive ? 'hud_shield_up' : 'hud_shield');

    // Stats
    this.statsText.setText(
      `Altitude: ${altitude.toFixed(1)} km\n` +
      `Astéroides: ${asteroidsDestroyed}\n` +
      `Monstres tués: ${enemiesKilled}\n` +
      `Accélération: ${Math.round(acceleration)}\n` +
      `Vitesse coté: ${lateralSpeed.toFixed(1)}`
    );
  }

  destroy(): void {
    this.panel.destroy();
    this.healthBar.destroy();
    this.healthFill.destroy();
    this.fuelBar.destroy();
    this.fuelFill.destroy();
    this.shieldIndicator.destroy();
    this.statsText.destroy();
  }
}
