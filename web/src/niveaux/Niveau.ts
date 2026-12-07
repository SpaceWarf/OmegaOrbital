import { Monstre } from '../creatures/Monstre';
import { BossTerre } from '../creatures/BossTerre';
import { BossMars } from '../creatures/BossMars';
import { MechantZigZag } from '../creatures/MechantZigZag';
import { Asteroides } from '../objects/Asteroides';
import { FuelTankPowerUp } from '../objects/FuelTankPowerUp';
import { Vaisseau } from '../objects/Vaisseau';
import { Vector2 } from '../objects/Vector2';
import { Rectangle } from '../objects/Rectangle';
import { loadImage } from '../core/Assets';
import { i32 } from '../objects/JavaNumbers';
import type { StateHost } from '../states/StateHost';

/**
 * Niveau — port of niveaux/Niveau.java (the base level script).
 *
 * Holds the level's image paths (background/mobs/asteroides/boss), the gravity,
 * the boss reference and the spawn-rate scripts. Spawn chances use
 * Math.random() to mirror java.util.Random.nextInt:
 *  - mobs:      nextInt(100) === 1   (1%)
 *  - asteroides: nextInt(100) === 1  (1%)
 *  - fuelTank:  nextInt(10000) === 1 (0.01%)
 *
 * Image paths are strings (loaded fire-and-forget); the Java original held
 * Image objects, but the cache-backed tryGetImage pattern keeps render() working
 * whether or not the image has decoded yet.
 */
export class Niveau {
  protected IDniveau = 1;
  protected gravite = 0;

  protected boss: Monstre | null = null;
  protected bossTerreSpawned = false;
  protected bossMarsSpawned = false;
  protected bossKilled = false;

  protected imgCutscene: string;

  private backgroundPath: string;
  private mobsPath: string;
  private asteroidesPath: string;
  private bossPath: string;

  constructor(background: string, mobs: string, asteroides: string, boss: string) {
    this.IDniveau = 1;
    this.backgroundPath = background;
    this.mobsPath = mobs;
    this.asteroidesPath = asteroides;
    this.bossPath = boss;
    this.bossKilled = false;
    this.imgCutscene = '';
    // Fire-and-forget preload of the level imagery.
    void Promise.all([background, mobs, asteroides, boss].map(loadImage)).catch(() => {});
  }

  /** Java render(g): "BOSS DEFEATED" banner once the boss is killed. */
  render(_ctx: CanvasRenderingContext2D, drawText: (s: string, x: number, y: number) => void): void {
    if (this.bossKilled) {
      drawText('BOSS DEFEATED', 250, 150);
      drawText('PROCEED TO THE TOP OF THE SCREEN TO CONTINUE', 100, 200);
    }
  }

  /** Java spawnMobs: 1% chance per tick to spawn a MechantZigZag at a random X. */
  spawnMobs(listeMonstre: Monstre[]): void {
    if (nextInt(100) === 1) {
      // +1 pour pas qui spawn sur la bordure
      const posXmonstre = nextInt(500) + 1;
      const monstre = new MechantZigZag(
        new Vector2(posXmonstre, -20),
        new Vector2((nextInt(200) + 100) * (nextInt(3) - 2), 100),
        this
      );
      monstre.updateHitboxes();
      listeMonstre.push(monstre);
    }
  }

  /** Java spawnAsteroides: 1% chance per tick to spawn an asteroid at a random X. */
  spawnAsteroides(listeAsteroides: Asteroides[]): void {
    if (nextInt(100) === 1) {
      const posXasteroide = nextInt(495);
      const asteroides = new Asteroides(new Vector2(posXasteroide, -20), new Vector2(0, 400), this);
      asteroides.setHitbox(
        new Rectangle(i32(asteroides.getVectPos().x), i32(asteroides.getVectPos().y), asteroides.getWidth(), asteroides.getHeight())
      );
      listeAsteroides.push(asteroides);
    }
  }

  /** Java spawnFuelTank: 0.01% chance per tick to spawn a fuel power-up. */
  spawnFuelTank(listeFuelTank: FuelTankPowerUp[]): void {
    if (nextInt(10000) === 1) {
      const posXfuelTank = nextInt(495);
      const fuelTank = new FuelTankPowerUp(new Vector2(posXfuelTank, -10), new Vector2(0, 100));
      fuelTank.setHitbox(
        new Rectangle(i32(fuelTank.getVectPos().x), i32(fuelTank.getVectPos().y), fuelTank.getWidth(), fuelTank.getHeight())
      );
      listeFuelTank.push(fuelTank);
    }
  }

  /** Java spawnBoss: spawn the level's boss (Terre→BossTerre, Mars→BossMars). */
  spawnBoss(listeMonstre: Monstre[]): void {
    switch (this.IDniveau) {
      case 1:
        if (!this.bossTerreSpawned) {
          this.boss = new BossTerre(new Vector2(50, -240), new Vector2(0, 90), this);
          this.boss.setHitbox(
            new Rectangle(i32(this.boss.getVectPos().x), i32(this.boss.getVectPos().y), this.boss.getWidth(), this.boss.getHeight())
          );
          listeMonstre.push(this.boss);
          this.bossTerreSpawned = true;
        }
        break;

      case 2:
        if (!this.bossMarsSpawned) {
          this.boss = new BossMars(new Vector2(50, -240), new Vector2(0, 90), this);
          this.boss.setHitbox(
            new Rectangle(i32(this.boss.getVectPos().x), i32(this.boss.getVectPos().y), this.boss.getWidth(), this.boss.getHeight())
          );
          listeMonstre.push(this.boss);
          this.bossMarsSpawned = true;
        }
        break;
    }
  }

  /** Java changerNiveau(): mark the boss killed so the level can be left. */
  changerNiveau(): void {
    this.bossKilled = true;
  }

  /** Java scriptNiveau(): the base level does nothing; subclasses override. */
  scriptNiveau(
    _listeMonstre: Monstre[],
    _listeAsteroides: Asteroides[],
    _listeFuelTank: FuelTankPowerUp[],
    _altitude: number,
    _nbAst: number,
    _nbKill: number,
    _vaisseau: Vaisseau,
    _sbg: StateHost
  ): void {
    // empty in the base class
  }

  getBackground(): string {
    return this.backgroundPath;
  }

  getAsteroides(): string {
    return this.asteroidesPath;
  }

  getBoss(): string {
    return this.bossPath;
  }

  getMobs(): string {
    return this.mobsPath;
  }

  getIDniveau(): number {
    return this.IDniveau;
  }

  setIDniveau(IDniveau: number): void {
    this.IDniveau = IDniveau;
  }

  getGravite(): number {
    return this.gravite;
  }

  getImgCutscene(): string {
    return this.imgCutscene;
  }
}

/** java.util.Random.nextInt(bound) analogue (uniform integer in [0, bound)). */
export function nextInt(bound: number): number {
  return Math.floor(Math.random() * bound);
}
