/**
 * Leaderboard — persisted in localStorage.
 * Replaces config/Leaderboard.txt.
 * Format: altitude-asteroids-kills
 */

const STORAGE_KEY = 'omega_leaderboard';

export interface ScoreEntry {
  altitude: number;
  asteroids: number;
  kills: number;
  timestamp: number;
}

export class Leaderboard {
  private static MAX_ENTRIES = 30;

  static getAll(): ScoreEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static add(score: ScoreEntry): void {
    const entries = this.getAll();
    entries.push({ ...score, timestamp: Date.now() });
    // Sort by altitude descending
    entries.sort((a, b) => b.altitude - a.altitude);
    // Keep top N
    const trimmed = entries.slice(0, this.MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }

  static clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}
