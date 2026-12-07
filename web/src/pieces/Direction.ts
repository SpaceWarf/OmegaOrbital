/**
 * Direction — port of pieces/Direction.java (Java enum).
 *
 * Note the original's coordinate convention (preserved exactly):
 * HAUT.posY = +1, BAS.posY = -1, GAUCHE.posX = +1, DROITE.posX = -1.
 * The `adjacent` pairing (BAS→DROITE, HAUT→GAUCHE, DROITE→HAUT, GAUCHE→BAS)
 * is also copied verbatim — it drives the corner-filling in remplisTrous().
 */
export type Direction = 'HAUT' | 'BAS' | 'GAUCHE' | 'DROITE' | 'NONE';

interface DirectionMeta {
  opposite: Direction;
  adjacent: Direction;
  posX: number;
  posY: number;
}

const META: Record<Direction, DirectionMeta> = {
  HAUT: { opposite: 'BAS', adjacent: 'GAUCHE', posX: 0, posY: 1 },
  BAS: { opposite: 'HAUT', adjacent: 'DROITE', posX: 0, posY: -1 },
  GAUCHE: { opposite: 'DROITE', adjacent: 'BAS', posX: 1, posY: 0 },
  DROITE: { opposite: 'GAUCHE', adjacent: 'HAUT', posX: -1, posY: 0 },
  NONE: { opposite: 'NONE', adjacent: 'NONE', posX: 0, posY: 0 },
};

export function getOppose(dir: Direction): Direction {
  return META[dir].opposite;
}

export function getAdjacent(dir: Direction): Direction {
  return META[dir].adjacent;
}

export function dirX(dir: Direction): number {
  return META[dir].posX;
}

export function dirY(dir: Direction): number {
  return META[dir].posY;
}

/** Java Direction.valeurs(): the four real directions, in enum order. */
export const VALEURS: readonly Direction[] = ['HAUT', 'BAS', 'GAUCHE', 'DROITE'];
