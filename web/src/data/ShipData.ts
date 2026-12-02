/**
 * ShipData — singleton store for the ship built in the Hangar.
 *
 * Used to pass ship piece data from HangarScene (where pieces are placed)
 * to LaunchScene (where the ship is rendered and physics are applied)
 * and GameplayScene (where the built ship flies).
 */

export interface ShipPieceData {
  texture: string;
  x: number;       // grid x (75px cells)
  y: number;       // grid y (75px cells)
  mass: number;    // piece mass in kg
  fuelMass?: number; // additional fuel mass for tanks
  type: 'nez' | 'ailerons' | 'tank' | 'moteur' | 'structure' | 'cockpit';
}

export class ShipData {
  private static instance: ShipData;
  private pieces: ShipPieceData[] = [];

  private constructor() {}

  static getInstance(): ShipData {
    if (!ShipData.instance) {
      ShipData.instance = new ShipData();
    }
    return ShipData.instance;
  }

  /** Replace all pieces (called from HangarScene reset/launch). */
  setPieces(pieces: ShipPieceData[]): void {
    this.pieces = pieces;
  }

  /** Get the current set of pieces. */
  getPieces(): ShipPieceData[] {
    return [...this.pieces];
  }

  /** Add a single piece (called during drag & drop in HangarScene). */
  addPiece(piece: ShipPieceData): void {
    this.pieces.push(piece);
  }

  /** Calculate total mass of all pieces. */
  getTotalMass(): number {
    return this.pieces.reduce((sum, p) => sum + p.mass + (p.fuelMass || 0), 0);
  }

  /** Calculate total fuel mass (from fuel tanks). */
  getTotalFuelMass(): number {
    return this.pieces.reduce((sum, p) => sum + (p.fuelMass || 0), 0);
  }

  /** Calculate total thrust (from engines). */
  getTotalThrust(): number {
    return this.pieces
      .filter((p) => p.type === 'moteur')
      .reduce((sum) => sum + 5000, 0); // 5000 N per engine (default)
  }

  /** Check if the ship has at least one engine. */
  hasEngines(): boolean {
    return this.pieces.some((p) => p.type === 'moteur');
  }
}
