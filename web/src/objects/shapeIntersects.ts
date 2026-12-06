/**
 * Slick Shape.intersects — faithful port of
 * org.newdawn.slick.geom.Shape.intersects(Shape).
 *
 * Slick does NOT use bounding boxes here: it runs the classic line-line
 * intersection formula (Paul Bourke's lineline2d) over every edge pair of the
 * two shapes, with UA/UB parametric parameters in [0,1]. Consequences that the
 * Java game exhibits and this port preserves:
 *  - a shape fully contained inside another (no edge crossing) reports
 *    "intersects == false"
 *  - parallel/collinear edges (zero denominator) yield NaN/Infinity and are
 *    rejected by the >=0/<=1 comparisons
 *
 * Java computes the subtractions in float32 then promotes to double; the
 * coordinates that reach here are always small integers (hitbox coords), where
 * float32 and double arithmetic agree exactly, so plain JS doubles suffice.
 *
 * `closed` mirrors Shape.closed(): Slick polygons/rectangles are closed, so
 * the edge loop wraps the last point back to the first (iNext = (i+2) % len).
 */
export function shapeIntersects(
  pointsA: number[],
  pointsB: number[]
): boolean {
  const lenA = pointsA.length;
  const lenB = pointsB.length;

  for (let i = 0; i < lenA; i += 2) {
    let iNext = i + 2;
    if (iNext >= lenA) {
      iNext = 0;
    }

    for (let j = 0; j < lenB; j += 2) {
      let jNext = j + 2;
      if (jNext >= lenB) {
        jNext = 0;
      }

      // Java: (points[iNext] - points[i]) is float arithmetic, then (double).
      // All coordinates here are integers, so float32 == double exactly.
      const denominator =
        (pointsA[iNext + 1] - pointsA[i + 1]) *
          (pointsB[jNext] - pointsB[j]) -
        (pointsA[iNext] - pointsA[i]) *
          (pointsB[jNext + 1] - pointsB[j + 1]);

      const unknownA =
        ((pointsA[iNext] - pointsA[i]) *
          (pointsB[j + 1] - pointsA[i + 1]) -
          (pointsA[iNext + 1] - pointsA[i + 1]) *
            (pointsB[j] - pointsA[i])) /
        denominator;

      const unknownB =
        ((pointsB[jNext] - pointsB[j]) *
          (pointsB[j + 1] - pointsA[i + 1]) -
          (pointsB[jNext + 1] - pointsB[j + 1]) *
            (pointsB[j] - pointsA[i])) /
        denominator;

      if (
        unknownA >= 0 &&
        unknownA <= 1 &&
        unknownB >= 0 &&
        unknownB <= 1
      ) {
        return true;
      }
    }
  }

  return false;
}
