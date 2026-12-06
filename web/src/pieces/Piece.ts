import { Rectangle } from '../objects/Rectangle';
import { Affichable } from '../objects/Affichable';
import { Direction, VALEURS, getOppose, dirX, dirY } from './Direction';
import { tryGetImage, loadImage } from '../core/Assets';

/** Vignette text styling — Java used a TrueTypeFont("Times New Roman", BOLD, 12). */
export const VIGNETTE_FONT = 'bold 12px "Times New Roman", serif';

/**
 * Piece — port of pieces/Piece.java, the abstract base of all ship parts.
 *
 * A piece owns:
 *  - mapPiecesAttachees: the pieces attached to each of its four sides
 *  - rectHitbox and the derived side/centre hitboxes (setRectHitbox)
 *  - masse, name, vignette message strings
 *
 * Images are loaded fire-and-forget: render() reads the Assets cache by
 * fileName each frame, so an image appears as soon as it decodes.
 */
export abstract class Piece implements Affichable {
  /** Attached pieces by side — Java EnumMap<Direction, Piece> → Map. */
  protected mapPiecesAttachees: Map<Direction, Piece> = new Map();

  protected xVignette = 0;
  protected yVignette = 0;
  protected masseValue = 0;
  protected isPlacee = false;

  protected rectHitbox!: Rectangle;
  protected rectUp!: Rectangle;
  protected rectBottom!: Rectangle;
  protected rectDroite!: Rectangle;
  protected rectGauche!: Rectangle;
  protected rectCentre!: Rectangle;

  protected fileName: string;
  protected name = '';
  protected isCliquee = false;

  private x = 0;
  private y = 0;

  protected static readonly WIDTH = 75;
  protected static readonly HEIGHT = 75;
  protected static readonly HIT_WIDTH = 11;
  protected static readonly HIT_HEIGHT = 10;

  constructor(fileName: string) {
    this.fileName = fileName;
    this.name = '';
    // Fire-and-forget: the image appears in render() once decoded.
    void loadImage(fileName).catch(() => {
      console.error(`Pièce: image introuvable: ${fileName}`);
    });
  }

  get WIDTH(): number {
    return Piece.WIDTH;
  }

  get HEIGHT(): number {
    return Piece.HEIGHT;
  }

  /** Affiche l'image de la pièce selon sa position actuelle. */
  render(ctx: CanvasRenderingContext2D): void {
    const img = tryGetImage(this.fileName);
    if (img) {
      ctx.drawImage(img, this.x, this.y);
    }
  }

  update(_t: number): void {
    // Java subclasses leave this empty
  }

  /**
   * Définit la hitbox et définit en même temps les coordonnées (x,y), les
   * hitbox de côtés et la hitbox centrale à partir de la hitbox principale.
   */
  setRectHitbox(rectHitbox: Rectangle): void {
    this.rectHitbox = rectHitbox;
    this.setCoordo();
    this.setCotes();
    this.setRectCentre();
  }

  private setCoordo(): void {
    this.x = this.rectHitbox.getX();
    this.y = this.rectHitbox.getY();
  }

  private setCotes(): void {
    const W = Piece.WIDTH;
    const H = Piece.HEIGHT;
    const HW = Piece.HIT_WIDTH;
    const HH = Piece.HIT_HEIGHT;
    this.rectUp = new Rectangle(
      this.rectHitbox.getX() + (W - HW) / 2,
      this.rectHitbox.getY() - HH,
      HW,
      HH
    );
    this.rectBottom = new Rectangle(
      this.rectHitbox.getX() + (W - HW) / 2,
      this.rectHitbox.getY() + H,
      HW,
      HH
    );
    this.rectGauche = new Rectangle(
      this.rectHitbox.getX() - HH,
      this.rectHitbox.getY() + (H - HW) / 2,
      HH,
      HW
    );
    this.rectDroite = new Rectangle(
      this.rectHitbox.getX() + W,
      this.rectHitbox.getY() + (H - HW) / 2,
      HH,
      HW
    );
  }

  private setRectCentre(): void {
    this.rectCentre = new Rectangle(
      this.rectHitbox.getX() + (Piece.WIDTH - Piece.HIT_WIDTH) / 2,
      this.rectHitbox.getY() + (Piece.HEIGHT - Piece.HIT_WIDTH) / 2,
      Piece.HIT_WIDTH,
      Piece.HIT_WIDTH
    );
  }

  /**
   * Passe à travers les pièces touchées par celle-ci et s'y attache de leur
   * côté. Crée la hitbox selon la position actuelle.
   */
  placePiece(): void {
    for (const dir of this.mapPiecesAttachees.keys()) {
      const neighbour = this.mapPiecesAttachees.get(dir)!;
      neighbour.touche(this, getOppose(dir));
      this.x = neighbour.getX() + neighbour.WIDTH * dirPos(dir, 'x');
      this.y = neighbour.getY() + neighbour.HEIGHT * dirPos(dir, 'y');
      this.setRectHitbox(new Rectangle(this.x, this.y, Piece.WIDTH, Piece.HEIGHT));
    }
  }

  /** Détache la pièce de toutes les pièces qu'elle touchait, de leur côté. */
  detruitPiece(): void {
    for (const dir of [...this.mapPiecesAttachees.keys()]) {
      this.mapPiecesAttachees.get(dir)!.retireDir(getOppose(dir));
    }
  }

  /** Redonne la pièce attachée à ce côté de cette pièce. */
  toucheQuoi(dir: Direction): Piece | undefined {
    return this.mapPiecesAttachees.get(dir);
  }

  /** Indique si la pièce touche à une autre pièce par ce côté. */
  isToucheCa(dir: Direction): boolean {
    return this.mapPiecesAttachees.has(dir);
  }

  /** Attache une pièce à un côté de cette pièce. */
  touche(piece: Piece, dir: Direction): void {
    this.mapPiecesAttachees.set(dir, piece);
  }

  /** Enlève la pièce située dans la direction donnée. */
  retireDir(dir: Direction): void {
    this.mapPiecesAttachees.delete(dir);
  }

  /** Retire toutes les pièces de tous les côtés de cette pièce. */
  retireTout(): void {
    this.mapPiecesAttachees.clear();
  }

  /**
   * Trouve la direction sur laquelle la pièce donnée touche cette pièce.
   * (Java: trouveDirectionTouchee — note the original's inverted naming,
   * preserved exactly.)
   */
  trouveDirectionTouchee(rectPiece: Rectangle): Direction {
    let celleLa: Direction = 'NONE';
    if (!rectPiece.intersects(this.getRectCentre())) {
      if (rectPiece.intersects(this.getRectBottom()) && !this.mapPiecesAttachees.has('BAS')) {
        celleLa = 'HAUT';
      }
      if (rectPiece.intersects(this.getRectUp()) && !this.mapPiecesAttachees.has('HAUT')) {
        celleLa = 'BAS';
      }
      if (rectPiece.intersects(this.getRectDroite()) && !this.mapPiecesAttachees.has('DROITE')) {
        celleLa = 'GAUCHE';
      }
      if (rectPiece.intersects(this.getRectGauche()) && !this.mapPiecesAttachees.has('GAUCHE')) {
        celleLa = 'DROITE';
      }
    }
    return celleLa;
  }

  /**
   * Cherche si cette pièce accepterait de s'attacher à la pièce donnée par la
   * direction donnée. (Java: Piece.accept — the attachment rules live here;
   * Moteur and Ailerons add their own on top via override + super.accept.)
   *
   * Rules (verbatim from Java):
   *  - on ne peut pas s'attacher un moteur par le haut
   *  - on ne peut pas s'attacher qu'en dessous d'un nez (pointe must match)
   *  - on ne peut pas s'attacher au haut d'un aileron ou par le côté de la
   *    diagonale
   */
  accept(piece: Piece, dir: Direction, boole: boolean): boolean {
    if (dir === 'HAUT' && 'getPoussee' in piece) {
      // Duck-type check for Moteur — avoids a circular import (Moteur extends Piece)
      boole = false;
    }
    if ('getPointe' in piece) {
      // Nez: only attachable on the side it points toward
      const pointe = (piece as unknown as { getPointe(): Direction }).getPointe();
      if (pointe !== dir) {
        boole = false;
      }
    }
    if ('getCote' in piece) {
      // Ailerons
      if (dir === 'BAS') {
        boole = false;
      }
      const cote = (piece as unknown as { getCote(): Direction }).getCote();
      if (dir === getOppose(cote)) {
        boole = false;
      }
    }
    return boole;
  }

  /** Redonne la carte des pièces attachées à celle-ci. */
  getMap(): Map<Direction, Piece> {
    return this.mapPiecesAttachees;
  }

  /** Définit la carte des pièces autour de celle-ci (Java: setMap). */
  setMap(map: Map<Direction, Piece>): void {
    this.mapPiecesAttachees = map;
  }

  getRectHitbox(): Rectangle {
    return this.rectHitbox;
  }

  getRectUp(): Rectangle {
    return this.rectUp;
  }

  getRectBottom(): Rectangle {
    return this.rectBottom;
  }

  getRectGauche(): Rectangle {
    return this.rectGauche;
  }

  getRectDroite(): Rectangle {
    return this.rectDroite;
  }

  getRectCentre(): Rectangle {
    return this.rectCentre;
  }

  getX(): number {
    return this.x;
  }

  getY(): number {
    return this.y;
  }

  setX(x: number): void {
    this.x = x;
  }

  setY(y: number): void {
    this.y = y;
  }

  getFileName(): string {
    return this.fileName;
  }

  setFileName(fileName: string): void {
    this.fileName = fileName;
  }

  getImg(): HTMLImageElement | undefined {
    return tryGetImage(this.fileName);
  }

  /** Change l'image de la pièce (used by Nez/Ailerons orientation swaps). */
  setImg(name: string): void {
    this.fileName = name;
    void loadImage(name).catch(() => {
      console.error(`Pièce: image introuvable: ${name}`);
    });
  }

  isPlaceeFlag(): boolean {
    return this.isPlacee;
  }

  setPlacee(placee: boolean): void {
    this.isPlacee = placee;
  }

  isCliqueeFlag(): boolean {
    return this.isCliquee;
  }

  setCliquee(cliquee: boolean): void {
    this.isCliquee = cliquee;
  }

  setxVignette(xVignette: number): void {
    this.xVignette = xVignette;
  }

  setyVignette(yVignette: number): void {
    this.yVignette = yVignette;
  }

  getName(): string {
    return this.name;
  }

  setName(name: string): void {
    this.name = name;
  }

  /** la masse de la pièce en kg */
  getMasse(): number {
    return this.masseValue;
  }

  /** Définit la masse (et régénère les messages de la vignette). */
  setMasse(masse: number): void {
    this.masseValue = masse;
    this.setMessagesVignette();
  }

  /** Définit les strings à utiliser dans la vignette informative. */
  protected abstract setMessagesVignette(): void;

  /** Redonne une pièce ayant des valeurs identiques à celle-ci, sans en garder la carte. */
  abstract retourneCopie(): Piece;

  /** Affiche une vignette informative contenant les paramètres de la pièce. */
  abstract renderVignette(ctx: CanvasRenderingContext2D): void;

  /** Java equality (Object.equals by default; Structure overrides it). */
  equals(other: Piece): boolean {
    return this === other;
  }

  /**
   * Shared vignette renderer: yellow box + black text lines at the click
   * position. Java drew each line with drawString at +5/+20/+35/... (15px
   * apart, top-left origin — matched with textBaseline 'top').
   */
  protected drawVignette(ctx: CanvasRenderingContext2D, height: number, lines: string[]): void {
    ctx.fillStyle = 'yellow';
    ctx.fillRect(this.xVignette, this.yVignette, 150, height);
    ctx.font = VIGNETTE_FONT;
    ctx.fillStyle = 'black';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((line, i) => {
      ctx.fillText(line, this.xVignette + 5, this.yVignette + 5 + i * 15);
    });
  }
}

/** Direction component lookup helper (posX/posY from Direction.ts). */
function dirPos(dir: Direction, component: 'x' | 'y'): number {
  return component === 'x' ? dirX(dir) : dirY(dir);
}

// Re-export VALEURS for consumers that only import from Piece.
export { VALEURS };
