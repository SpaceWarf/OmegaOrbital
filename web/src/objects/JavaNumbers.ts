/**
 * Java numeric semantics helpers.
 *
 * The original game mixes `float` (32-bit) and `double` (64-bit) fields and
 * casts explicitly ((float), (int)). JS only has doubles, so every place
 * where Java rounds to float32 or truncates to int is mirrored here with
 * Math.fround / Math.trunc to keep the physics and the displayed numbers
 * bit-faithful.
 */

/** Java float assignment: round a double to the nearest float32. */
export function f32(v: number): number {
  return Math.fround(v);
}

/** Java int assignment: truncate toward zero. */
export function i32(v: number): number {
  return Math.trunc(v);
}

/**
 * Java's Float.toString / Double.toString for the values this game displays.
 *
 * Java always appends ".0" to integral values ("2.0", "100000.0"); JS's
 * String() does not ("2"). For non-integral values the shortest round-trip
 * representation is used, which matches Java for the ordinary decimals this
 * game produces (9.81, 0.05, ...). Extreme magnitudes (<1e-4 or >=1e7) would
 * use scientific notation in Java — not reachable in gameplay, noted in the
 * README instead of handled.
 */
export function javaNum(n: number): string {
  if (Number.isInteger(n)) {
    return `${n}.0`;
  }
  return String(n);
}

/**
 * Java DecimalFormat("####0.00"): at least one integer digit (no grouping),
 * exactly two decimals. Java rounds HALF_EVEN; toFixed rounds half away from
 * zero — they differ only on exact .xx5 ties, which float velocities never
 * produce exactly. Noted in the README.
 */
export function format2(n: number): string {
  return n.toFixed(2);
}
