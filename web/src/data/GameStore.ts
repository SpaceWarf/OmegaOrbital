/**
 * GameStore singleton — shared game state between scenes.
 *
 * Replaces the original Java static fields and passes data
 * (ship config, game mode, score, etc.) between scenes.
 */

export interface ShipConfig {
  /** Name of the ship */
  name: string;
  /** Pieces the player has assembled in the hangar */
  pieces: ShipPiece[];
}

export interface ShipPiece {
  /** Texture key of the piece */
  textureKey: string;
  /** Grid position (x, y) snapped to GRID_SIZE multiples */
  gridX: number;
  gridY: number;
  /** Rotation in degrees (0, 90, 180, 270) */
  rotation: number;
}

export type GameMode = 'aventure' | 'arcade';

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: string;
}

/** Singleton that holds cross-scene game data */
export class GameStore {
  private static _instance: GameStore;

  private _mode: GameMode = 'aventure';
  private _ship: ShipConfig | null = null;
  private _score: number = 0;
  private _altitude: number = 0;
  private _health: number = 1;
  private _fuel: number = 0;
  private _maxFuel: number = 0;
  private _leaderboard: LeaderboardEntry[] = [];

  private constructor() {
    this._loadLeaderboard();
  }

  static getInstance(): GameStore {
    if (!GameStore._instance) {
      GameStore._instance = new GameStore();
    }
    return GameStore._instance;
  }

  // ── Mode ───────────────────────────────────────────────────────

  get mode(): GameMode {
    return this._mode;
  }

  setMode(mode: GameMode): void {
    this._mode = mode;
  }

  // ── Ship ───────────────────────────────────────────────────────

  get ship(): ShipConfig | null {
    return this._ship;
  }

  setShip(config: ShipConfig): void {
    this._ship = config;
  }

  // ── Score ──────────────────────────────────────────────────────

  get score(): number {
    return this._score;
  }

  setScore(score: number): void {
    this._score = score;
  }

  addScore(points: number): void {
    this._score += points;
  }

  // ── Altitude ───────────────────────────────────────────────────

  get altitude(): number {
    return this._altitude;
  }

  setAltitude(altitude: number): void {
    this._altitude = altitude;
  }

  // ── Health ─────────────────────────────────────────────────────

  get health(): number {
    return this._health;
  }

  setHealth(health: number): void {
    this._health = Math.max(0, Math.min(1, health));
  }

  // ── Fuel ───────────────────────────────────────────────────────

  get fuel(): number {
    return this._fuel;
  }

  set fuel(value: number) {
    this._fuel = Math.max(0, Math.min(this._maxFuel, value));
  }

  get maxFuel(): number {
    return this._maxFuel;
  }

  setMaxFuel(value: number): void {
    this._maxFuel = value;
    this._fuel = value; // Reset fuel to max when changing capacity
  }

  // ── Leaderboard (localStorage) ─────────────────────────────────

  private _loadLeaderboard(): void {
    try {
      const data = localStorage.getItem('omega_orbital_leaderboard');
      if (data) {
        this._leaderboard = JSON.parse(data);
      }
    } catch {
      this._leaderboard = [];
    }
  }

  get leaderboard(): LeaderboardEntry[] {
    return [...this._leaderboard];
  }

  addLeaderboardEntry(entry: LeaderboardEntry): void {
    this._leaderboard.push(entry);
    // Sort descending by score
    this._leaderboard.sort((a, b) => b.score - a.score);
    // Keep top 10
    this._leaderboard = this._leaderboard.slice(0, 10);
    this._saveLeaderboard();
  }

  private _saveLeaderboard(): void {
    try {
      localStorage.setItem('omega_orbital_leaderboard', JSON.stringify(this._leaderboard));
    } catch {
      // Silently fail if localStorage is full
      console.warn('Failed to save leaderboard to localStorage');
    }
  }

  // ── Reset ──────────────────────────────────────────────────────

  /** Reset all mutable state (called between games) */
  reset(): void {
    this._score = 0;
    this._altitude = 0;
    this._health = 1;
    this._fuel = 0;
    this._maxFuel = 0;
    this._ship = null;
  }
}
