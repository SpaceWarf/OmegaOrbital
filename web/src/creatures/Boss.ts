import { Vector2 } from '../objects/Vector2';
import type { Niveau } from '../niveaux/Niveau';
import { Monstre } from './Monstre';

/**
 * Boss — port of creatures/Boss.java (abstract boss base).
 * Adds nothing beyond Monstre in the Java original; kept for type fidelity
 * (FenetreJeu tests `m instanceof Boss` to apply the 0.5-damage collision).
 */
export abstract class Boss extends Monstre {
  constructor(pos: Vector2, speed: Vector2, fireRate: number, niveauActuel: Niveau) {
    super(pos, speed, fireRate, niveauActuel);
  }
}
