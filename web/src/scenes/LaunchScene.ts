import { Scene, GameObjects } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { ShipData } from '../data/ShipData';
import { GAME_HEIGHT, TOP_SUCCESS_Y, BOTTOM_CRASH_LINE } from '../data/Config';

/**
 * LaunchScene — State 3: The Launch Sequence (Décollage).
 *
 * The launch pad screen with the built rocket, stats panel,
 * throttle control, and the ability to launch (or crash).
 *
 * Physics (from Vaisseau.java + Decollage.java):
 *   - Ship starts at (250, 500)
 *   - Success: y <= -200 → go to Gameplay (State 4)
 *   - Crash:   y >= 600  → crash animation, click to return to Hangar
 *   - Throttle: W/UP (+1%), S/DOWN (-1%), 0–100%
 *   - Fuel burns: debitMassique = (throttle% * maxThrust) / ispTotal
 *   - Acceleration = (throttle% * maxThrust / mass) - gravity
 *
 * Window: 750×800 (from Main.java line 23)
 * Layout: playable area x=0–550, HUD panel x=550–750
 */
export class LaunchScene extends Scene {
  // ── Background ────────────────────────────────────────────────────────
  private bgImage!: GameObjects.Image;

  // ── HUD ───────────────────────────────────────────────────────────────
  private hudContour!: GameObjects.Image;

  // ── Ship rendering ────────────────────────────────────────────────────
  // We render the pieces built in the Hangar, scaled down (scale=0.4)
  // and positioned together as one ship.
  private shipGroup!: GameObjects.Group;
  private shipY = 500;

  // ── Stats panel (text) ────────────────────────────────────────────────
  private statsTexts: GameObjects.Text[] = [];

  // ── Buttons ───────────────────────────────────────────────────────────
  private btnLaunch!: GameObjects.Sprite;
  private btnOptions!: GameObjects.Sprite;

  // ── Explosion / popup (shown on crash) ────────────────────────────────
  private explosion!: GameObjects.Image;
  private popup!: GameObjects.Sprite;
  private shipVy = 0;
  private isCrashed = false;
  private isLaunched = false;

  // ── Throttle ──────────────────────────────────────────────────────────
  private throttle = 0; // 0–100

  // ── Ship stats (from Fusee/Vaisseau) ──────────────────────────────────
  private maxThrust = 0;
  private ispTotal = 0;
  private fuelMax = 0;
  private massMax = 0;
  private fuelRemaining = 0;
  private massRemaining = 0;
  private maxMassFlow = 0;
  private gravity = 9.8; // default Earth

  constructor() {
    super(SceneNames.Launch);
  }

  create(): void {
    // ── Background ─────────────────────────────────────────────────────
    // Use Terre background by default (can be switched for Mars)
    this.bgImage = this.add.image(0, 0, 'launchBg');
    this.bgImage.setOrigin(0, 0);
    this.bgImage.setDisplaySize(750, GAME_HEIGHT);

    // ── HUD contour ────────────────────────────────────────────────────
    this.hudContour = this.add.image(550, 0, 'hudContour');
    this.hudContour.setOrigin(0, 0);

    // ── Build ship from Hangar pieces ──────────────────────────────────
    // The pieces built in HangarScene are stored as placedPieces.
    // We'll render them as a scaled composite group.
    this.shipGroup = this.add.group();
    this.buildShipDisplay();

    // ── Launch button ──────────────────────────────────────────────────
    // Position: (578, 350), 146×171 — Decollage.java line 62
    this.btnLaunch = this.add.sprite(578, 350, 'launchBtn');
    this.btnLaunch.setOrigin(0, 0);
    this.btnLaunch.setInteractive({ useHandCursor: true });
    this.btnLaunch.on('pointerup', () => {
      if (!this.isLaunched) {
        this.isLaunched = true;
      }
    });

    // ── Options button ─────────────────────────────────────────────────
    // Position: (510, 0), 37×40 — Decollage.java line 59
    this.btnOptions = this.add.sprite(510, 0, 'btnOptions');
    this.btnOptions.setOrigin(0, 0);
    this.btnOptions.setInteractive({ useHandCursor: true });
    this.btnOptions.on('pointerup', () => {
      console.log('[LaunchScene] Options clicked → Options scene');
      this.scene.start(SceneNames.Options);
    });

    // ── Explosion (hidden initially) ───────────────────────────────────
    this.explosion = this.add.image(0, 0, 'explosion');
    this.explosion.setVisible(false);

    // ── Popup (hidden initially) ───────────────────────────────────────
    // Decollage.java line 136
    this.popup = this.add.sprite(86, 100, 'launchPopup');
    this.popup.setOrigin(0, 0);
    this.popup.setVisible(false);

    // ── Keyboard controls ──────────────────────────────────────────────
    // ENTER / SPACE → launch — Decollage.java line 242
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.isLaunched) this.isLaunched = true;
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.isLaunched) this.isLaunched = true;
    });

    // ESC → options — Decollage.java line 233
    this.input.keyboard?.on('keydown-ESCAPE', () => {
      console.log('[LaunchScene] ESC → Options scene');
      this.scene.start(SceneNames.Options);
    });

    // W/UP → increase throttle, S/DOWN → decrease — Decollage.java lines 254–263
    this.input.keyboard?.on('keydown-UP,keydown-W', () => {
      if (this.throttle < 100) {
        this.throttle = Math.min(100, this.throttle + 1);
        this.updateStatsText();
      }
    });
    this.input.keyboard?.on('keydown-DOWN,keydown-S', () => {
      if (this.throttle > 0) {
        this.throttle = Math.max(0, this.throttle - 1);
        this.updateStatsText();
      }
    });

    // ── Initialize ship stats ──────────────────────────────────────────
    this.initShipStats();
    this.updateStatsText();

    console.log('[LaunchScene] Launch sequence ready — Throttle 0–100% with W/S, Launch with ENTER/SPACE/click');
  }

  // ── Ship display ───────────────────────────────────────────────────────

  private buildShipDisplay(): void {
    // Get the pieces built in HangarScene
    const pieces = ShipData.getInstance().getPieces();

    if (pieces.length === 0) {
      // No pieces placed — just show a cockpit
      const cockpit = this.add.sprite(250, 500, 'cockpit');
      cockpit.setOrigin(0.5, 0.5);
      this.shipGroup.add(cockpit);
      return;
    }

    // Render each piece as a scaled sprite, grouped together
    const SCALE = 0.4; // Fusee.java scale = 0.4

    // Find the min X and Y to center the ship
    let minX = Infinity;
    let minY = Infinity;
    for (const p of pieces) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
    }

    // Add each piece to the group
    for (const p of pieces) {
      const baseX = (p.x - minX) * SCALE + 250;
      const baseY = (p.y - minY) * SCALE + 500;
      const sprite = this.add.sprite(baseX, baseY, p.texture);
      sprite.setOrigin(0, 0);
      sprite.setScale(SCALE);
      sprite.setData('baseX', baseX);
      sprite.setData('baseY', baseY);
      this.shipGroup.add(sprite);
    }

    console.log(`[LaunchScene] Ship rendered with ${pieces.length} pieces (scale ${SCALE})`);
  }

  // ── Ship stats ─────────────────────────────────────────────────────────

  private initShipStats(): void {
    // Get ship data from ShipData singleton
    const pieces = ShipData.getInstance().getPieces();

    if (pieces.length === 0) {
      // Default values for an empty ship
      this.maxThrust = 0;
      this.ispTotal = 0;
      this.fuelMax = 0;
      this.massMax = 500; // cockpit only
      this.maxMassFlow = 0;
      this.gravity = 9.8;
      return;
    }

    // Calculate total mass, thrust, fuel from pieces
    let totalMass = 0;
    let totalFuel = 0;
    let totalThrust = 0;

    for (const p of pieces) {
      totalMass += p.mass + (p.fuelMass || 0);

      if (p.type === 'tank') {
        totalFuel += p.fuelMass || 0;
      }

      if (p.type === 'moteur') {
        totalThrust += 5000; // default engine thrust
      }
    }

    this.massMax = totalMass;
    this.fuelMax = totalFuel;
    this.maxThrust = totalThrust;
    this.massRemaining = totalMass;
    this.fuelRemaining = totalFuel;

    // Calculate ISP: totalThrust / massFlow
    if (totalThrust > 0) {
      this.maxMassFlow = totalThrust / 300; // approximate
      this.ispTotal = totalThrust / this.maxMassFlow;
    } else {
      this.ispTotal = 300;
      this.maxMassFlow = totalThrust > 0 ? totalThrust / 300 : 0;
    }

    this.gravity = 9.8; // Earth gravity

    console.log(`[LaunchScene] Ship stats: mass=${totalMass.toFixed(1)}, fuel=${totalFuel.toFixed(1)}, thrust=${totalThrust}, isp=${this.ispTotal.toFixed(1)}`);
  }

  // ── Stats text panel ───────────────────────────────────────────────────

  private updateStatsText(): void {
    const white = '#ffffff';
    const green = '#00ff00';
    const yellow = '#ffff00';
    const red = '#ff0000';

    const thrustRatio = this.massMax > 0 ? this.maxThrust / this.massMax : 0;
    const canLaunch = thrustRatio >= this.gravity && this.fuelRemaining > 0;
    const riskCrash = thrustRatio < this.gravity && thrustRatio > this.gravity - 2 && this.fuelRemaining > 0;

    const statusColor = canLaunch ? green : riskCrash ? yellow : red;
    const statusText = canLaunch ? 'est prêt à décoller.' : riskCrash ? 'risque de s\'écraser.' : 'va s\'écraser.';

    // Build stats lines
    const lines = [
      { text: 'Poussée totale: ', color: white, x: 560, y: 125 },
      { text: this.maxThrust.toFixed(0), color: white, x: 565, y: 145 },
      { text: 'Isp total: ', color: white, x: 560, y: 165 },
      { text: this.ispTotal.toFixed(0), color: white, x: 565, y: 185 },
      { text: 'Fuel total: ', color: white, x: 560, y: 205 },
      { text: this.fuelMax.toFixed(0), color: white, x: 565, y: 225 },
      { text: 'Débit massique max.: ', color: white, x: 560, y: 245 },
      { text: this.maxMassFlow.toFixed(0), color: white, x: 565, y: 265 },
      { text: 'Rapport poussée-masse: ', color: white, x: 560, y: 455 },
      { text: thrustRatio.toFixed(2), color: white, x: 565, y: 475 },
      { text: 'Gravité: ', color: white, x: 560, y: 495 },
      { text: this.gravity.toFixed(1), color: white, x: 565, y: 515 },
    ];

    // Status message (line 570–590)
    lines.push({ text: 'Votre vaisseau', color: statusColor, x: 560, y: 570 });
    lines.push({ text: statusText, color: statusColor, x: 560, y: 590 });

    // Bottom stats
    lines.push(
      { text: 'Poussée: ', color: white, x: 565, y: 645 },
      { text: this.throttle + '%', color: white, x: 570, y: 665 },
      { text: 'Fuel restant: ', color: white, x: 565, y: 695 },
      { text: this.fuelRemaining.toFixed(0), color: white, x: 570, y: 715 },
      { text: 'Masse restante: ', color: white, x: 565, y: 735 },
      { text: this.massRemaining.toFixed(0), color: white, x: 570, y: 755 },
    );

    // Clear old stats texts
    this.statsTexts.forEach((t) => t.destroy());
    this.statsTexts = [];

    // Create new stats texts
    for (const line of lines) {
      const text = this.add.text(line.x, line.y, line.text, {
        font: '16px monospace',
        color: line.color,
      });
      this.statsTexts.push(text);
    }
  }

  // ── Physics update (called each frame) ─────────────────────────────────

  override update(_time: number, _delta: number): void {
    if (this.isCrashed || !this.isLaunched) return;

    // Update resources (fuel burn, mass decrease)
    this.updateResources();

    // Calculate acceleration
    const delta = 16 / 1000; // ~60fps in seconds
    const effectiveThrust =
      (this.throttle / 100) * this.maxThrust / this.massRemaining;
    const acceleration = effectiveThrust - this.gravity;

    // Update velocity and position (Decollage.java line 155)
    this.shipVy += acceleration * delta;
    this.shipY -= this.shipVy;

    // Update mass remaining (Decollage.java line 177)
    this.massRemaining =
      this.massMax - (this.fuelMax - this.fuelRemaining);

    // Update stats text periodically
    this.updateStatsText();

    // Check crash condition (Decollage.java line 295)
    if (this.shipY >= BOTTOM_CRASH_LINE) {
      this.crash();
      return;
    }

    // Check success condition (Decollage.java line 159)
    if (this.shipY <= TOP_SUCCESS_Y) {
      this.success();
      return;
    }

    // Update ship visual position — shift all children vertically
    this.shipGroup.getChildren().forEach((child: any) => {
      child.y = child.getData('baseY')! + this.shipY - 500;
    });

    // Simulate flame/thrust effect when throttle > 0
    // (Would need a flame sprite — skip for now)
  }

  private updateResources(): void {
    if (this.fuelRemaining <= 0) {
      this.throttle = 0;
      this.fuelRemaining = 0;
      this.massRemaining = this.massMax - this.fuelMax;
      return;
    }

    // Fuel burn: debitMassique = (throttle% * maxThrust) / ispTotal
    const debitMassique = (this.throttle / 100) * this.maxThrust / this.ispTotal;
    this.fuelRemaining = Math.max(0, this.fuelRemaining - debitMassique);
  }

  // ── Crash ──────────────────────────────────────────────────────────────

  private crash(): void {
    this.isCrashed = true;
    this.throttle = 0;
    this.shipVy = 0;

    // Position explosion at ship center
    this.explosion.setPosition(this.shipY);
    this.explosion.setVisible(true);

    // Show popup
    this.popup.setVisible(true);

    console.log('[LaunchScene] 💥 CRASHED — click to return to Hangar');

    // Click anywhere to return to Hangar
    this.input.once('pointerdown', () => {
      this.scene.start(SceneNames.Hangar);
    });
  }

  // ── Success ────────────────────────────────────────────────────────────

  private success(): void {
    console.log('[LaunchScene] 🚀 SUCCESS — transitioning to Gameplay');

    // Store fuel ratio for the gameplay scene
    // FenetreJeu.nouvelleScene(niveauActuel, vaisseau.getFuelRestant() / vaisseau.getFuelMax())

    this.scene.start(SceneNames.Gameplay);
  }
}
