import { Vector2 } from '../objects/Vector2';
import { Laser } from '../objects/Laser';
import type { Niveau } from '../niveaux/Niveau';
import { Boss } from './Boss';
import { loadImage } from '../core/Assets';

/**
 * BossTerre — port of creatures/BossTerre.java.
 *
 * 30 HP, fires a 3-laser spread every 150 ticks. Paces horizontally once it
 * reaches Y >= 35 (accelerating +1/-1 per tick between the screen edges);
 * when destroyed its Y velocity is set to 30 (it drifts off-screen).
 */
export class BossTerre extends Boss {
  constructor(pos: Vector2, speed: Vector2, niveauActuel: Niveau) {
    super(pos, speed, 150, niveauActuel);
    this.vie = 30;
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
      const x = this.getVectPos().x;
      const y = this.getVectPos().y + this.getHeight() + 5;
      // Three red lasers: left, centre, right of the boss.
      listeLasers.push(new Laser(new Vector2(x + 30, y), new Vector2(0, 800), 'rouge', 'BAS'));
      listeLasers.push(new Laser(new Vector2(x + this.getWidth() / 2, y), new Vector2(0, 800), 'rouge', 'BAS'));
      listeLasers.push(new Laser(new Vector2(x + this.getWidth() - 30, y), new Vector2(0, 800), 'rouge', 'BAS'));
      this.tempsEntreTirs = 0;
    }
  }
}
