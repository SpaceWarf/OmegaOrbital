import { Piece } from './Piece';
import { Direction } from './Direction';

/**
 * Moteur — port of pieces/Moteur.java.
 * A motor only accepts connections on its HAUT side (Java: accept override).
 */
export class Moteur extends Piece {
  private strPoussee = '';
  private strPoids = '';
  private strIspAir = '';
  private strIspVide = '';

  private pousseeValue = 0;
  private ispVideValue = 0;
  private ispAirValue = 0;

  constructor(fileName: string) {
    super(fileName);
  }

  getPoussee(): number {
    return this.pousseeValue;
  }

  setPoussee(poussee: number): void {
    this.pousseeValue = poussee;
  }

  getIspVide(): number {
    return this.ispVideValue;
  }

  setIspVide(ispVide: number): void {
    this.ispVideValue = ispVide;
  }

  getIspAir(): number {
    return this.ispAirValue;
  }

  setIspAir(ispAir: number): void {
    this.ispAirValue = ispAir;
  }

  override accept(_piece: Piece, dir: Direction, boole: boolean): boolean {
    if (dir !== 'HAUT') {
      boole = false;
    }
    return super.accept(_piece, dir, boole);
  }

  override retourneCopie(): Piece {
    const pie = new Moteur(this.getFileName());
    pie.setRectHitbox(this.getRectHitbox());
    pie.setMasse(this.getMasse());
    pie.setName(this.getName());
    pie.setIspAir(this.ispAirValue);
    pie.setIspVide(this.ispVideValue);
    pie.setPoussee(this.pousseeValue);
    return pie;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 82, [
      this.getName(),
      this.strPoids,
      this.strPoussee,
      this.strIspAir,
      this.strIspVide,
    ]);
  }

  protected override setMessagesVignette(): void {
    this.strPoids = `Poids: ${this.getMasse()} kg`;
    this.strPoussee = `Poussée: ${this.pousseeValue} N`;
    this.strIspAir = `ISP dans l'air: ${this.ispAirValue} s`;
    this.strIspVide = `ISP dans le vide: ${this.ispVideValue} s`;
  }
}
