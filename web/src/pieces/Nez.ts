import { Piece } from './Piece';
import { Direction } from './Direction';

/**
 * Nez — port of pieces/Nez.java.
 * The nose decides its orientation (pointeVers) when placed and swaps to the
 * matching image variant (U/B/D/G suffix) via listeNoms.
 */
export class Nez extends Piece {
  private strPoids = '';
  private strLasers = '';

  private nbrLasersValue = 0;
  private pointeVers: Direction = 'NONE';
  private readonly listeNoms: Map<Direction, string> = new Map();

  constructor(fileName: string) {
    super(fileName);
    this.pointeVers = 'NONE';
    this.initieNoms();
  }

  /** Java initieNoms(): derive the U/B/D/G image variant paths from the file name. */
  private initieNoms(): void {
    const f = this.getFileName();
    const base = f.substring(0, f.length - 5);
    const ext = f.substring(f.length - 4);
    this.listeNoms.set('HAUT', base + 'U' + ext);
    this.listeNoms.set('BAS', base + 'B' + ext);
    this.listeNoms.set('DROITE', base + 'D' + ext);
    this.listeNoms.set('GAUCHE', base + 'G' + ext);
    this.listeNoms.set('NONE', f);
  }

  /** la direction qui pointe */
  getPointe(): Direction {
    return this.pointeVers;
  }

  setPointe(dir: Direction): void {
    this.pointeVers = dir;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 52, [this.getName(), this.strPoids, this.strLasers]);
  }

  override touche(piece: Piece, dir: Direction): void {
    super.touche(piece, dir);
    if (this.getMap().size === 4 && !this.isPlaceeFlag()) {
      this.retireTout();
    }
  }

  override placePiece(): void {
    super.placePiece();
    const map = this.getMap();
    if (map.has('BAS') && !map.has('HAUT')) {
      this.pointeVers = 'HAUT';
      this.setImg(this.listeNoms.get(this.pointeVers)!);
    } else if (map.has('HAUT') && !map.has('BAS')) {
      this.pointeVers = 'BAS';
      this.setImg(this.listeNoms.get(this.pointeVers)!);
    } else if (map.has('DROITE')) {
      this.pointeVers = 'GAUCHE';
      this.setImg(this.listeNoms.get(this.pointeVers)!);
    } else if (map.has('GAUCHE')) {
      this.pointeVers = 'DROITE';
      this.setImg(this.listeNoms.get(this.pointeVers)!);
    }
  }

  /** le nombre de laser que peut tirer le nez */
  getNbrLasers(): number {
    return this.nbrLasersValue;
  }

  setNbrLasers(nbrLasers: number): void {
    this.nbrLasersValue = nbrLasers;
  }

  override retourneCopie(): Piece {
    const pie = new Nez(this.listeNoms.get(this.pointeVers)!);
    pie.setName(this.getName());
    pie.setMasse(this.getMasse());
    pie.setNbrLasers(this.nbrLasersValue);
    pie.setRectHitbox(this.getRectHitbox());
    (pie as Nez).setPointe(this.pointeVers);
    return pie;
  }

  protected override setMessagesVignette(): void {
    this.strPoids = `Poids: ${this.getMasse()} kg`;
    this.strLasers = `Canons: ${this.nbrLasersValue}`;
  }
}
