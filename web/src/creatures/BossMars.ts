import { Vector2 } from '../objects/Vector2';
import { Laser } from '../objects/Laser';
import type { Niveau } from '../niveaux/Niveau';
import { Boss } from './Boss';
import { loadImage } from '../core/Assets';

/**
 * BossMars — port of creatures/BossMars.java.
 *
 * 50 HP, fires a single red laser every 30 ticks (faster than BossTerre).
 * Same horizontal pacing as BossTerre once Y >= 35; drifts at Y velocity 30
 * when destroyed.
 */
export class BossMars extends Boss {
  constructor(pos: Vector2, speed: Vector2, niveauActuel: Niveau) {
    super(pos, speed, 30, niveauActuel);
    this.vie = 50;
    this.imgPath = niveauActuel.getBoss();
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

  override tirerLaser(listeLasers: Laser[]): void {
    if (this.tempsEntreTirs > this.fireRate) {
      listeLasers.push(
        new Laser(
          new Vector2(this.getVectPos().x + this.getWidth() / 2, this.getVectPos().y + this.getHeight() + 5),
          new Vector2(0, 800),
          'rouge',
          'BAS'
        )
      );
      this.tempsEntreTirs = 0;
    }
  }
}
