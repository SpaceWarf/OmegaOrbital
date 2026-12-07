import { Piece } from './Piece';

/**
 * FuelTank — port of pieces/FuelTank.java.
 * Note: getMasse() is overridden to return masse + masseFuel (the total).
 */
export class FuelTank extends Piece {
  private strPoids = '';
  private strFuel = '';
  private masseFuelValue = 0;
  private masseTankValue = 0;

  constructor(fileName: string) {
    super(fileName);
  }

  /** la masse du carburant */
  getMasseFuel(): number {
    return this.masseFuelValue;
  }

  setMasseFuel(masseFuel: number): void {
    this.masseFuelValue = masseFuel;
  }

  /** masseTank: la masse de la fuel tank (empty) */
  getMasseTank(): number {
    return this.masseTankValue;
  }

  setMasseTank(masseTank: number): void {
    this.masseTankValue = masseTank;
  }

  override getMasse(): number {
    return this.masseValue + this.masseFuelValue;
  }

  override retourneCopie(): Piece {
    const pie = new FuelTank(this.getFileName());
    pie.setName(this.getName());
    // Java passes the RAW masse field here (not getMasse(), which this class
    // overrides to include the fuel mass) — preserved exactly.
    pie.setMasse(this.masseValue);
    (pie as FuelTank).setMasseFuel(this.masseFuelValue);
    pie.setRectHitbox(this.getRectHitbox());
    // Java calls setMessagesVignette() again after the fuel mass is copied,
    // so the vignette shows the total. Preserved.
    pie.setMessagesVignette();
    return pie;
  }

  override renderVignette(ctx: CanvasRenderingContext2D): void {
    this.drawVignette(ctx, 52, [this.getName(), this.strPoids, this.strFuel]);
  }

  protected override setMessagesVignette(): void {
    this.strPoids = `Poids: ${this.getMasse()} kg`;
    this.strFuel = `Capacité: ${this.masseFuelValue} kg fuel`;
  }
}
