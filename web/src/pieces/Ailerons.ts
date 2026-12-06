import { Piece } from './Piece';
import { Direction } from './Direction';

/**
 * Ailerons — port of pieces/Ailerons.java.
 * Wings only accept GAUCHE/DROITE connections and flip their image variant
 * (D/G suffix) depending on which side they end up on.
 */
export class Ailerons extends Piece {
  private strPoids = '';
  private strAero = '';
  private readonly listeNoms: Map<Direction, string> = new Map();
  private aerodynamiqueValue = 0;
  private coteValue: Direction = 'NONE';

  constructor(fileName: string) {
    super(fileName);
    this.coteValue = 'NONE';
    this.setNames();
  }

  /** Java setNames(): derive the D/G image variant paths from the file name. */
  private setNames(): void {
    const f = this.getFileName();
    const base = f.substring(0, f.length - 4);
    const ext = f.substring(f.length - 4);
    this.listeNoms.set('DROITE', base + 'D' + ext);
    this.listeNoms.set('GAUCHE', base + 'G' + ext);
    this.listeNoms.set('NONE', f);
  }

  override accept(_piece: Piece, dir: Direction, boole: boolean): boolean {
    if (dir !== 'GAUCHE' && dir !== 'DROITE') {
      boole = false;
    }
    return super.accept(_piece, dir, boole);
  }

  override touche(piece: Piece, dir: Direction): void {
    super.touche(piece, dir);
    const map = this.getMap();
    if (map.has('DROITE') && map.has('GAUCHE') && !this.isPlaceeFlag()) {
      this.retireTout();
    }
  }

  override placePiece(): void {
    super.placePiece();
    const map = this.getMap();
    if (map.has('DROITE')) {
      this.setCote('GAUCHE');
      this.setImg(this.listeNoms.get(this.getCote())!);
    } else if (map.has('GAUCHE')) {
      this.setCote('DROITE');
      this.setImg(this.listeNoms.get(this.getCote())!);
    }
  }

  override retourneCopie(): Piece {
    const pie = new Ailerons(this.getFileName());
    pie.setRectHitbox(this.getRectHitbox());
    pie.setName(this.getName());
    pie.setMasse(this.getMasse());
    (pie as Ailerons).setAerodynamisme(this.aerodynamiqueValue);
    return pie;
  }

  /** Java retourneCopie2(): a copy that keeps the wing's current side variant. */
  retourneCopie2(): Piece {
    const pie = new Ailerons(this.listeNoms.get(this.coteValue)!);
    pie.setRectHitbox(this.getRectHitbox());
    pie.setName(this.getName());
    pie.setMasse(this.getMasse());
    (pie as Ailerons).setCote(this.coteValue);
    (pie as Ailerons).setAerodynamisme(this.aerodynamiqueValue);
    return pie;
  }

  /** aerodynamique: how much the wing improves ship controllability */
  getAerodynamique(): number {
    return this.aerodynamiqueValue;
  }

  setAerodynamisme(aerodynamique: number): void {
    this.aerodynamiqueValue = aerodynamique;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 52, [this.getName(), this.strPoids, this.strAero]);
  }

  protected override setMessagesVignette(): void {
    this.strPoids = `Poids: ${this.getMasse()} kg`;
    this.strAero = `Correction: ${this.aerodynamiqueValue} pixels/s`;
  }

  /** le côté du vaisseau */
  getCote(): Direction {
    return this.coteValue;
  }

  setCote(cote: Direction): void {
    this.coteValue = cote;
  }
}
