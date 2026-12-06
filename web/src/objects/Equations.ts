import { Piece } from '../pieces/Piece';
import { Moteur } from '../pieces/Moteur';
import { VALEURS } from '../pieces/Direction';

/** Simple 2D vector — Java used org.newdawn.slick.geom.Vector2f. */
export interface Vec2 {
  x: number;
  y: number;
}

/**
 * Equations — port of objets/Equations.java.
 *
 * NOTE: the Java original uses `int` accumulators for the centre-of-mass /
 * centre-of-thrust sums (each += truncates toward zero, and WIDTH/2 is int
 * division). The truncation is preserved here with Math.trunc so the marker
 * positions match the Java game pixel-for-pixel.
 */
export class Equations {
  /**
   * Calcule le centre de masse du vaisseau par rapport à la masse et aux
   * coordonnées de chaque pièce.
   */
  static calculeCentreDeMasse(listePieces: Piece[]): Vec2 {
    let centerMassx = 0;
    let centerMassy = 0;
    let masseTotale = 0;
    for (const pie of listePieces) {
      // Java int arithmetic: truncate each accumulation and the /2 below.
      centerMassx = Math.trunc(
        centerMassx + pie.getMasse() * (pie.getX() + Math.trunc(pie.WIDTH / 2))
      );
      centerMassy = Math.trunc(
        centerMassy + pie.getMasse() * (pie.getY() + Math.trunc(pie.HEIGHT / 2))
      );
      masseTotale += pie.getMasse();
    }
    if (masseTotale !== 0) {
      centerMassx = Math.trunc(centerMassx / masseTotale);
      centerMassy = Math.trunc(centerMassy / masseTotale);
    }
    return { x: centerMassx, y: centerMassy };
  }

  /**
   * Calcule le centre de poussée du vaisseau par rapport à la poussée et aux
   * coordonnées de chaque moteur.
   */
  static calculeCentreDePoussee(listePieces: Piece[]): Vec2 {
    let centerPousseex = 0;
    let centerPousseey = 0;
    let pousseeTotale = 0;
    for (const pie of listePieces) {
      if (pie instanceof Moteur) {
        const m = pie as Moteur;
        centerPousseex = Math.trunc(
          centerPousseex + m.getPoussee() * (pie.getX() + Math.trunc(pie.WIDTH / 2))
        );
        centerPousseey = Math.trunc(
          centerPousseey + m.getPoussee() * (pie.getY() + Math.trunc(pie.HEIGHT / 2))
        );
        pousseeTotale += m.getPoussee();
      }
    }
    if (pousseeTotale !== 0) {
      centerPousseex = Math.trunc(centerPousseex / pousseeTotale);
      centerPousseey = Math.trunc(centerPousseey / pousseeTotale);
    }
    return { x: centerPousseex, y: centerPousseey };
  }

  /**
   * Cette méthode trouve si la pièce touche à au moins une autre. Elle appelle
   * la méthode à nouveau pour chaque pièce qui touche à celle-ci. Chaque pièce
   * qui en touche une autre devient "vraie" dans le hashmap. Au final, toutes
   * les pièces "fausses" ne toucheront pas à la première pièce...
   *
   * (Java: recursConnect — note it never marks the starting piece itself.)
   */
  static recursConnect(pie: Piece, map: Map<Piece, boolean>): void {
    for (const dir of VALEURS) {
      if (pie.isToucheCa(dir)) {
        const neighbour = pie.toucheQuoi(dir);
        if (neighbour && !map.get(neighbour)) {
          map.set(neighbour, true);
          Equations.recursConnect(neighbour, map);
        }
      }
    }
  }

  /**
   * Calcule le moment d'inertie d'une pièce selon la formule exposée dans le
   * rapport. (Used by gameplay/Decollage — ported ahead of need.)
   */
  static calculeInertie(
    xAxe: number,
    yAxe: number,
    largeur: number,
    xCarre: number,
    yCarre: number,
    masseSurfacique: number
  ): number {
    let distX = xCarre - xAxe;
    if (distX < 0) distX = distX * -1;
    let distY = yCarre - yAxe;
    if (distY < 0) distY = distY * -1;
    let momentIner =
      2 * Math.pow(largeur, 2) +
      3 * largeur * (distX + distY) +
      3 * (Math.pow(distX, 2) + Math.pow(distY, 2));
    momentIner = (masseSurfacique * largeur * largeur * momentIner) / 3;
    return momentIner;
  }
  /**
   * Trouve à l'aide d'une petite formule la position initiale du coin du laser
   * selon la direction dans laquelle il est tiré.
   */
  static calculePosLasers(
    sizeLaser: number,
    sizeBloc: number,
    dir: number,
    nbrLaser: number,
    largeurLaser: number
  ): number {
    return dir * -sizeLaser + (1 - dir) * (nbrLaser * sizeBloc - largeurLaser / 2);
  }

  /** Ajuste une image par rapport à une proportion de substance restante. */
  static calculeTailleImage(
    quantiteRestante: number,
    quantiteTotale: number,
    hauteurImage: number
  ): number {
    const scale = quantiteRestante / quantiteTotale;
    return Math.trunc(scale * hauteurImage);
  }

  /** Consommation de carburant (Java: burnFuel — kept for the Decollage port). */
  burnFuel(
    tempsEcoule: number,
    fuelTotal: number,
    pousseeTotale: number,
    debitMassique: number
  ): number {
    if ((tempsEcoule * 145) / 1000 === 1) {
      fuelTotal -= (pousseeTotale * debitMassique) / 10000;
    }
    return fuelTotal;
  }
}
