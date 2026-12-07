import { Vector2 } from '../objects/Vector2';
import { Laser } from '../objects/Laser';
import type { Niveau } from '../niveaux/Niveau';
import { Boss } from './Boss';
import { loadImage } from '../core/Assets';

const LUNE_BOSS = 'assets/Sprites/lune.png';

/**
 * BossLune — port of creatures/BossLune.java.
 *
 * The Terre level's special boss (spawns at altitude 384400). 50 HP, fires NO
 * lasers (tireLaser is overridden to do nothing), same horizontal pacing as
 * the other bosses. Uses the lune.png sprite directly (not the level's boss
 * image).
 */
export class BossLune extends Boss {
  constructor(pos: Vector2, speed: Vector2, _niveauActuel: Niveau) {
    super(pos, speed, 150, _niveauActuel);
    this.vie = 50;
    this.imgPath = LUNE_BOSS;
    void loadImage(this.imgPath).catch(() => {});
  }

  override animerMonstre(_listeLasers: Laser[]): void {
    if (this.getVectPos().getY() >= 35) {
      if (this.getVectPos().x >= 0 && this.getVectPos().x <= 550 - 380) {
        this.vectSpeed.set(this.vectSpeed.getX() + 1, 0);
      } else {
        this.vectSpeed.set(this.vectSpeed.getX() - 1, 0);
      }
    }

    if (this.isDetruit()) {
      this.vectSpeed.set(this.vectSpeed.getX(), 30);
    }
  }

  override tirerLaser(_listeLasers: Laser[]): void {
    // BossLune never fires.
  }
}
