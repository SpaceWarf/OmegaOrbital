/**
 * Leaderboard persistence — the web analogue of the Java game's
 * config/Leaderboard.txt file (read/written by FinPartie and CutsceneEnd).
 *
 * Java behaviour mirrored here (both readLeaderBoard() implementations):
 *  - the FIRST line of the file is skipped (a quirk of the original parser:
 *    `br.readLine()` is called once before the loop),
 *  - the second line seeds the "best" values, every later line raises a column
 *    only if it is larger (per-column maximum),
 *  - a missing/empty file leaves the bests at 0 (the Java catch branch).
 *
 * The file itself is replaced by a localStorage key; on first run the shipped
 * config/Leaderboard.txt (copied into public/) seeds the key, mirroring the
 * Java game directory that ships with a populated leaderboard file.
 */
const STORAGE_KEY = 'omega-orbital-leaderboard';

/** Seed the stored leaderboard from the shipped file, once. */
export function seedLeaderboardFromFile(text: string): void {
  if (localStorage.getItem(STORAGE_KEY) === null) {
    localStorage.setItem(STORAGE_KEY, text);
  }
}

/** Java saveScore(): append one "altitude-ast-kill" line (no trailing newline). */
export function saveScore(nbAltitude: number, nbAst: number, nbKill: number): void {
  const score = `${nbAltitude}-${nbAst}-${nbKill}`;
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing === null || existing === '') {
    localStorage.setItem(STORAGE_KEY, score);
  } else {
    localStorage.setItem(STORAGE_KEY, existing + '\n' + score);
  }
}

export interface LeaderboardBests {
  alt: number;
  ast: number;
  kill: number;
}

/**
 * Java readLeaderBoard(): skip the first stored line, seed bests from the second,
 * then take the per-column maximum over the rest. Missing/empty → all zeros.
 */
export function readLeaderBoard(): LeaderboardBests {
  let bestAlt = 0;
  let bestAst = 0;
  let bestKill = 0;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null || stored === '') {
    return { alt: bestAlt, ast: bestAst, kill: bestKill };
  }

  const lines = stored.split(/\r?\n/).filter((l) => l.trim() !== '');
  // Quirk: the first line is skipped (Java's pre-loop br.readLine()).
  let compteur = 0;
  for (let i = 1; i < lines.length; i++) {
    const tiret = lines[i].split('-');
    if (compteur < 1) {
      bestAlt = Number(tiret[0]);
      bestAst = Number(tiret[1]);
      bestKill = Number(tiret[2]);
    } else {
      if (bestAlt < Number(tiret[0])) bestAlt = Number(tiret[0]);
      if (bestAst < Number(tiret[1])) bestAst = Number(tiret[1]);
      if (bestKill < Number(tiret[2])) bestKill = Number(tiret[2]);
    }
    compteur++;
  }

  // Java casts the doubles to int for display.
  return { alt: Math.trunc(bestAlt), ast: Math.trunc(bestAst), kill: Math.trunc(bestKill) };
}