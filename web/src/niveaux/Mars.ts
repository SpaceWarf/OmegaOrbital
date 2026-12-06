import { Niveau } from './Niveau';
import { Monstre } from '../creatures/Monstre';
import { Asteroides } from '../objects/Asteroides';
import { FuelTankPowerUp } from '../objects/FuelTankPowerUp';
import { Vaisseau } from '../objects/Vaisseau';
import { i32 } from '../objects/JavaNumbers';
import type { StateHost } from '../states/StateHost';
import type { CutsceneEndState } from '../states/CutsceneEndState';

/**
 * Mars — port of niveaux/Mars.java.
 *
 * Mars gravity 3.771; identical altitude script to Terre, but killing the boss
 * hands control to state 6 (CutsceneEnd) with the score figures.
 */
export class Mars extends Niveau {
  private readonly GRAVITE = 3.771;
  private readonly BOSS_SPAWN_ALT = 2500;

  constructor(background: string, mobs: string, asteroides: string, boss: string) {
    super(background, mobs, asteroides, boss);
  }

  override scriptNiveau(
    listeMonstre: Monstre[],
    listeAsteroides: Asteroides[],
    listeFuelTank: FuelTankPowerUp[],
    altitude: number,
    nbAst: number,
    nbKill: number,
    vaisseau: Vaisseau,
    sbg: StateHost
  ): void {
    this.spawnFuelTank(listeFuelTank);

    if (altitude < 1000) {
      this.spawnAsteroides(listeAsteroides);
    } else if (altitude >= 1000 && altitude < 2000) {
      this.spawnMobs(listeMonstre);
    } else if (altitude >= 2000 && altitude < this.BOSS_SPAWN_ALT) {
      this.spawnMobs(listeMonstre);
      this.spawnAsteroides(listeAsteroides);
    } else if (altitude >= this.BOSS_SPAWN_ALT) {
      this.spawnBoss(listeMonstre);
    }

    if (this.boss !== null && this.boss.isDetruit()) {
      this.changerNiveau();
      if (vaisseau.getVectPos().getY() <= 0) {
        const cutscene = sbg.getState(6) as unknown as CutsceneEndState;
        cutscene.newCutsceneEnd(i32(altitude), nbAst, nbKill);
        sbg.enterState(6);
      }
    }
  }

  override getGravite(): number {
    return this.GRAVITE;
  }
}