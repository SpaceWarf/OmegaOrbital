import { Niveau } from './Niveau';
import { Monstre } from '../creatures/Monstre';
import { BossLune } from '../creatures/BossLune';
import { Asteroides } from '../objects/Asteroides';
import { FuelTankPowerUp } from '../objects/FuelTankPowerUp';
import { Vaisseau } from '../objects/Vaisseau';
import { Vector2 } from '../objects/Vector2';
import { Rectangle } from '../objects/Rectangle';
import { i32 } from '../objects/JavaNumbers';
import type { StateHost } from '../states/StateHost';
import type { CutsceneMidState } from '../states/CutsceneMidState';

const CUTSCENE_MID_IMG = 'assets/Cutscenes/cutscenefinale.png';

/**
 * Terre — port of niveaux/Terre.java.
 *
 * Earth gravity 9.81; boss spawns at altitude 2500; a BossLune appears once
 * altitude hits exactly 384400. Killing the boss and touching the top of the
 * screen hands control to state 5 (CutsceneMid).
 */
export class Terre extends Niveau {
  private readonly GRAVITE = 9.81;
  private readonly BOSS_SPAWN_ALT = 2500;
  private lune: Monstre | null = null;
  private luneSpawned = false;

  constructor(background: string, mobs: string, asteroides: string, boss: string) {
    super(background, mobs, asteroides, boss);
    this.imgCutscene = CUTSCENE_MID_IMG;
  }

  override scriptNiveau(
    listeMonstre: Monstre[],
    listeAsteroides: Asteroides[],
    listeFuelTank: FuelTankPowerUp[],
    altitude: number,
    _nbAst: number,
    _nbKill: number,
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
        const cutscene = sbg.getState(5) as unknown as CutsceneMidState;
        cutscene.newCutscene(this);
        sbg.enterState(5);
      }
    }

    if (altitude === 384400) {
      if (!this.luneSpawned) {
        this.lune = new BossLune(new Vector2(50, -240), new Vector2(0, 90), this);
        this.lune.setHitbox(
          new Rectangle(
            i32(this.lune.getVectPos().getX()),
            i32(this.lune.getVectPos().getY()),
            this.lune.getWidth(),
            this.lune.getHeight()
          )
        );
        listeMonstre.push(this.lune);
        this.luneSpawned = true;
      }
    }
  }

  override getGravite(): number {
    return this.GRAVITE;
  }
}