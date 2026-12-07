import { Piece } from '../pieces/Piece';
import { Moteur } from '../pieces/Moteur';
import { Nez } from '../pieces/Nez';
import { Ailerons } from '../pieces/Ailerons';
import { FuelTank } from '../pieces/FuelTank';
import { Cockpit } from '../pieces/Cockpit';
import { Structure } from '../pieces/Structure';
import { Direction, dirX, dirY } from '../pieces/Direction';
import { Vector2 } from './Vector2';
import { Polygon } from './Polygon';
import { Equations } from './Equations';
import { f32 } from './JavaNumbers';

/**
 * Fusee — port of objets/Fusee.java (singleton).
 *
 * Builds the player's ship from the placed pieces: copies them (so the hangar
 * keeps its own instances), sorts by Y, computes the aggregate stats
 * (masseMax, fuelMax, pousseeMax, debitMassiqueMax, ispTotal, aero), the laser
 * muzzle offsets, the moment of inertia and the ship hitbox polygon.
 *
 * Java float semantics: pousseeMax/ispTotal/debitMassiqueMax/fuelMax/masseMax
 * are `float` fields — every accumulation is rounded through f32() to match.
 * momentInertie/aeroGauche/aeroDroite are `double` — plain numbers.
 */
export class Fusee {
  private static instance: Fusee | null = null;

  private listePieces: Piece[] = [];
  private listeLasers: Vector2[] = [];
  private laserMap: Map<string, { pos: Vector2; dir: Direction }> = new Map();

  private readonly scale = f32(0.4);
  private pousseeMax = 0;
  private ispTotal = 0;
  private debitMassiqueMax = 0;
  private fuelMax = 0;
  private masseMax = 0;

  private momentInertie = 0;
  private aeroGauche = 0;
  private aeroDroite = 0;

  private hitboxe: Polygon | null = null;

  private constructor() {
    // singleton
  }

  static getInstance(): Fusee {
    if (!Fusee.instance) {
      Fusee.instance = new Fusee();
    }
    return Fusee.instance;
  }

  /**
   * Java construireVaisseau(ArrayList<Piece>): copies each piece, sorts by Y,
   * normalises coordinates (subtract the top-most Y and the left-most X), and
   * computes every aggregate stat.
   */
  construireVaisseau(pieces: Piece[]): void {
    this.listePieces = [];
    this.listeLasers = [];
    this.laserMap = new Map();
    this.pousseeMax = 0;
    this.masseMax = 0;
    this.ispTotal = 0;
    this.debitMassiqueMax = 0;
    this.fuelMax = 0;
    this.aeroDroite = 0;
    this.aeroGauche = 0;

    for (const pie of pieces) {
      if (pie instanceof Nez) {
        this.listePieces.push(pie.retourneCopie());
      } else if (pie instanceof Moteur) {
        this.listePieces.push(pie.retourneCopie());
      } else if (pie instanceof Ailerons) {
        this.listePieces.push((pie as Ailerons).retourneCopie2());
      } else if (pie instanceof FuelTank) {
        this.listePieces.push(pie.retourneCopie());
      } else if (pie instanceof Cockpit) {
        this.listePieces.push(pie.retourneCopie());
      } else if (pie instanceof Structure) {
        this.listePieces.push(pie.retourneCopie());
      }
    }

    // Java Collections.sort(listePieces) — Piece.compareTo sorts by Y difference.
    // JS Array.sort is stable (like Java's TimSort), so equal-Y pieces keep
    // their relative order, matching the original.
    this.listePieces.sort((a, b) => a.getY() - b.getY());

    const hauteur = this.listePieces[0].getY();
    let largeur = 600;
    for (const pie of this.listePieces) {
      if (largeur > pie.getX()) {
        largeur = pie.getX();
      }

      pie.setY(pie.getY() - hauteur);
      // Java: float += double rounds the result back to float32.
      this.masseMax = f32(this.masseMax + pie.getMasse());
      if (pie instanceof FuelTank) {
        this.fuelMax = f32(this.fuelMax + (pie as FuelTank).getMasseFuel());
      }
      if (pie instanceof Moteur) {
        const m = pie as Moteur;
        this.pousseeMax = f32(this.pousseeMax + m.getPoussee());
        this.debitMassiqueMax = f32(
          this.debitMassiqueMax + f32(m.getPoussee() / m.getIspAir())
        );
      }

      if (pie instanceof Ailerons) {
        const a = pie as Ailerons;
        if (a.getCote() === 'DROITE') {
          this.aeroDroite += a.getAerodynamique() / 1000;
        } else {
          this.aeroGauche += a.getAerodynamique() / 1000;
        }
      }
    }

    // Java: float / float → float32 division.
    this.ispTotal = f32(this.pousseeMax / this.debitMassiqueMax);

    for (const pie of this.listePieces) {
      pie.setX(pie.getX() - largeur);
      if (pie instanceof Nez) {
        const nez = pie as Nez;
        for (let i = 1; i <= nez.getNbrLasers(); i++) {
          // Java float arithmetic: i / (nbrLasers + 1) is float division.
          const nbrLaser = f32(i / (nez.getNbrLasers() + 1));
          const sizeLaser = f32(40);
          const sizeBloc = f32(f32(75) * this.getScale());
          const pos = new Vector2(
            f32(
              f32(this.getScale() * pie.getX()) +
                Equations.calculePosLasers(
                  sizeLaser + 1,
                  sizeBloc,
                  dirX(nez.getPointe()),
                  nbrLaser,
                  14
                )
            ),
            f32(
              f32(this.getScale() * pie.getY()) +
                Equations.calculePosLasers(
                  sizeLaser + 1,
                  sizeBloc,
                  dirY(nez.getPointe()),
                  nbrLaser,
                  14
                )
            )
          );
          this.listeLasers.push(pos);
          this.laserMap.set(pos.key(), { pos, dir: nez.getPointe() });
        }
      }
    }

    this.trouveMomentInertie();
    this.setCoordo();
  }

  getLasers(): Vector2[] {
    return this.listeLasers;
  }

  getLaserMap(): Map<string, { pos: Vector2; dir: Direction }> {
    return this.laserMap;
  }

  /**
   * Java render(x, y): draws each piece at (x + px*scale, y + py*scale),
   * SCALED by 0.4 — Slick's 3-arg Image.draw(x, y, scale) multiplies the
   * image's natural size by `scale`. The canvas equivalent is the 9-arg
   * drawImage with dest size = natural * scale.
   */
  render(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const s = this.getScale();
    for (const pie of this.listePieces) {
      const img = pie.getImg();
      if (img) {
        ctx.drawImage(
          img,
          f32(f32(pie.getX() * s) + x),
          f32(f32(pie.getY() * s) + y),
          img.naturalWidth * s,
          img.naturalHeight * s
        );
      }
    }
  }

  /** Java getHeight(): (last piece Y + its HEIGHT) * scale, as a float. */
  getHeight(): number {
    const last = this.listePieces[this.listePieces.length - 1];
    return f32(f32(last.getY() + last.HEIGHT) * this.getScale());
  }

  /**
   * Java setCoordo(): builds the ship hitbox polygon from the piece corners.
   *
   * The Java original keys a HashMap<Vector2f,Integer> by corner and counts
   * how many pieces own each corner (0 → 1 → 2 → 3 via repeated puts). Only
   * corners owned by an odd number of pieces (1 or 3) are kept — the "outer
   * boundary" corners. Java's HashMap iteration order is hash-based; this port
   * uses a JS Map (insertion order), which produces the same vertex set and,
   * for the connected grid-aligned ships the game allows, the same traced
   * boundary. Degenerate tie-breaks may differ (noted in the README).
   */
  private setCoordo(): void {
    const map = new Map<string, number>();
    const setCorner = (x: number, y: number, value: number): void => {
      const key = `${Math.floor(x)},${Math.floor(y)}`;
      map.set(key, value);
    };

    // First pass: every corner of every piece → 0.
    for (const pie of this.listePieces) {
      const s = this.getScale();
      setCorner(pie.getX() * s, pie.getY() * s, 0);
      setCorner(pie.getX() * s + pie.WIDTH * s, pie.getY() * s, 0);
      setCorner(pie.getX() * s, pie.getY() * s + pie.HEIGHT * s, 0);
      setCorner(pie.getX() * s + pie.WIDTH * s, pie.getY() * s + pie.HEIGHT * s, 0);
    }

    // Second pass: increment each corner (0 → 1, shared corners → 2, ...).
    for (const pie of this.listePieces) {
      const s = this.getScale();
      const inc = (x: number, y: number): void => {
        const key = `${Math.floor(x)},${Math.floor(y)}`;
        map.set(key, 1 + (map.get(key) ?? 0));
      };
      inc(pie.getX() * s, pie.getY() * s);
      inc(pie.getX() * s + pie.WIDTH * s, pie.getY() * s);
      inc(pie.getX() * s, pie.getY() * s + pie.HEIGHT * s);
      inc(pie.getX() * s + pie.WIDTH * s, pie.getY() * s + pie.HEIGHT * s);
    }

    // Keep corners owned by an odd number of pieces (value 1 or 3).
    const listeCo: Vector2[] = [];
    for (const [key, value] of map) {
      if (value === 1 || value === 3) {
        const [xs, ys] = key.split(',');
        listeCo.push(new Vector2(Number(xs), Number(ys)));
      }
    }

    // Java: plusEnHaut = the corner with the smallest length() from the
    // origin, ties broken by smallest Y (<= keeps the last on ties — iteration
    // order dependent, see README).
    let plusEnHaut = listeCo[0];
    for (const v of listeCo) {
      if (v.length() <= plusEnHaut.length() && v.getY() <= plusEnHaut.getY()) {
        plusEnHaut = v;
      }
    }

    // Spiral trace: alternate between "same Y, largest X" and "same X, largest
    // Y" steps, ported verbatim from the Java original (including its quirky
    // comparisons against listeCooEnOrdre.get(i)).
    const listeCooEnOrdre: Vector2[] = [plusEnHaut];
    this.removeFrom(listeCo, plusEnHaut);
    let y = true;
    const length = listeCo.length;
    for (let i = 0; i < length; i++) {
      let vivi: Vector2 | null = null;
      for (const v of listeCo) {
        if (v.getY() === listeCooEnOrdre[i].getY() && y) {
          if (vivi === null) {
            vivi = v;
          } else {
            if (vivi.getX() < listeCooEnOrdre[i].getX()) {
              if (v.getX() > vivi.getX()) {
                vivi = v;
              }
            } else {
              if (v.getX() > listeCooEnOrdre[i].getX() && v.getX() < vivi.getX()) {
                vivi = v;
              }
            }
          }
        } else if (v.getX() === listeCooEnOrdre[i].getX() && !y) {
          if (vivi === null) {
            vivi = v;
          } else {
            if (vivi.getY() < listeCooEnOrdre[i].getY()) {
              if (v.getY() > vivi.getY()) {
                vivi = v;
              }
            } else {
              if (v.getY() > listeCooEnOrdre[i].getY() && v.getY() < vivi.getY()) {
                vivi = v;
              }
            }
          }
        }
      }
      // Java adds `vivi` even when null (NPE on getX later); we mirror the
      // structure but skip nulls to avoid a hard crash on degenerate ships.
      if (vivi !== null) {
        listeCooEnOrdre.push(vivi);
      }
      this.removeAllFrom(listeCo, listeCooEnOrdre);
      y = !y;
    }

    const tabCoordos: number[] = [];
    for (const v of listeCooEnOrdre) {
      tabCoordos.push(v.getX());
      tabCoordos.push(v.getY());
    }

    this.setHitboxe(new Polygon(tabCoordos));
    this.hitboxe!.setX(20);
    this.hitboxe!.setY(30);
  }

  /** Java ArrayList.remove(Object) — value equality (Vector2f.equals). */
  private removeFrom(list: Vector2[], v: Vector2): void {
    const idx = list.findIndex((e) => e.equals(v));
    if (idx !== -1) list.splice(idx, 1);
  }

  /** Java ArrayList.removeAll(Collection) — value equality. */
  private removeAllFrom(list: Vector2[], others: Vector2[]): void {
    for (let i = list.length - 1; i >= 0; i--) {
      if (others.some((o) => o.equals(list[i]))) {
        list.splice(i, 1);
      }
    }
  }

  /**
   * Java getWidth(): (right-most piece X + its WIDTH) * scale. The Java
   * original creates a throwaway Nez as a fallback when no piece has X > 0;
   * with at least one placed piece (the cockpit) the fallback never wins.
   */
  getWidth(): number {
    let blah = 0;
    let piece: Piece | null = null;
    for (const pie of this.listePieces) {
      if (pie.getX() > blah) {
        blah = pie.getX();
        piece = pie;
      }
    }
    if (piece === null) {
      return 0;
    }
    return f32(f32(blah + piece.WIDTH) * this.getScale());
  }

  /** Java getVitesseAngulaire(poussee): poussee * (thrustCenterX - massCenterX) / momentInertie. */
  getVitesseAngulaire(poussee: number): number {
    return (poussee * (this.getCenterPousseex() - this.getCenterMassx())) / this.momentInertie;
  }

  /** Java trouveMomentInertie(): sums the per-piece inertia (p = surface density). */
  trouveMomentInertie(): void {
    this.momentInertie = 0;
    for (const pie of this.listePieces) {
      const p = pie.getMasse() / (pie.WIDTH * pie.HEIGHT);
      this.momentInertie += Equations.calculeInertie(
        this.getCenterMassx(),
        this.getCenterMassy(),
        pie.WIDTH,
        pie.getX(),
        pie.getY(),
        p
      );
    }
  }

  getIspTotal(): number {
    return this.ispTotal;
  }

  getPousseeMax(): number {
    return this.pousseeMax;
  }

  getFuelMax(): number {
    return this.fuelMax;
  }

  getDebitMassiqueMax(): number {
    return this.debitMassiqueMax;
  }

  getMasseMax(): number {
    return this.masseMax;
  }

  getCenterMassx(): number {
    return Equations.calculeCentreDeMasse(this.listePieces).x;
  }

  getCenterMassy(): number {
    return Equations.calculeCentreDeMasse(this.listePieces).y;
  }

  getCenterPousseex(): number {
    return Equations.calculeCentreDePoussee(this.listePieces).x;
  }

  getCenterPousseey(): number {
    return Equations.calculeCentreDePoussee(this.listePieces).y;
  }

  getScale(): number {
    return this.scale;
  }

  getHitboxe(): Polygon | null {
    return this.hitboxe;
  }

  setHitboxe(hitboxe: Polygon): void {
    this.hitboxe = hitboxe;
  }

  getAeroDroite(): number {
    return this.aeroDroite;
  }

  getAeroGauche(): number {
    return this.aeroGauche;
  }
}
