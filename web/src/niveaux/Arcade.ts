import { Niveau } from './Niveau';
import { Monstre } from '../creatures/Monstre';
import { Asteroides } from '../objects/Asteroides';
import { FuelTankPowerUp } from '../objects/FuelTankPowerUp';
import { Vaisseau } from '../objects/Vaisseau';
import type { StateHost } from '../states/StateHost';

/**
 * Arcade — port of niveaux/Arcade.java.
 *
 * Endless mode: gravity 0 (the Niveau default); the boss respawns every 2500
 * altitude (altitude % BOSS_SPAWN_ALT === 0) and killing it merely re-arms the
 * spawn flag — the game never ends. Note the Java original builds the Arcade
 * level with the TERRE images (Menu.java quirk preserved by the caller).
 */
export class Arcade extends Niveau {
  private readonly BOSS_SPAWN_ALT = 2500;

  constructor(background: string, mobs: string, asteroides: string, boss: string) {
    super(background, mobs, asteroides, boss);
  }

  override scriptNiveau(
    listeMonstre: Monstre[],
    listeAsteroides: Asteroides[],
    listeFuelTank: FuelTankPowerUp[],
    altitude: number,
    _nbAst: number,
    _nbKill: number,
    _vaisseau: Vaisseau,
    _sbg: StateHost
  ): void {
    this.spawnFuelTank(listeFuelTank);

    if (altitude % this.BOSS_SPAWN_ALT === 0) {
      this.spawnBoss(listeMonstre);
    }

    if (this.boss !== null && this.boss.isDetruit()) {
      this.bossTerreSpawned = false;
    }

    if (altitude < 1000) {
      this.spawnAsteroides(listeAsteroides);
    } else if (altitude >= 1000 && altitude < 2000) {
      this.spawnMobs(listeMonstre);
    } else if (this.boss !== null && !this.boss.isDetruit()) {
      // empty branch — spawns nothing while a boss is alive
    } else {
      this.spawnMobs(listeMonstre);
      this.spawnAsteroides(listeAsteroides);
    }
  }
}