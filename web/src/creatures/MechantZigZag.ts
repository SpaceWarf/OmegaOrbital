import { Vector2 } from '../objects/Vector2';
import { Laser } from '../objects/Laser';
import type { Niveau } from '../niveaux/Niveau';
import { Monstre } from './Monstre';

/**
 * MechantZigZag — port of creatures/MechantZigZag.java.
 *
 * A 1-HP zig-zagging monster: bounces off the left/right screen edges (its
 * X velocity is negated and Y set to 200 on contact), fires a red laser every
 * 150 ticks (the base Monstre.tirerLaser behaviour).
 */
export class MechantZigZag extends Monstre {
  constructor(pos: Vector2, speed: Vector2, niveauActuel: Niveau) {
    super(pos, speed, 150, niveauActuel);
    this.imgPath = niveauActuel.getMobs();
    this.vie = 1;
    void import('../core/Assets').then(({ loadImage }) => {
      loadImage(this.imgPath).catch(() => {});
    });
  }

  override animerMonstre(_listeLasers: Laser[]): void {
    // 549 pour pas que les montres spawn direct sur les cotés
    if (this.getVectPos().x <= 1 || this.getVectPos().x >= 550 - this.getWidth()) {
      this.vectSpeed.set(-this.vectSpeed.getX(), 200);
    }
  }
}
