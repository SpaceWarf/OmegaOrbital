import type { Game } from '../core/Game';

/**
 * Base class for all game states. Mirrors the Java game's state machine:
 *
 * | # | Java state     | TS state          |
 * |---|----------------|-------------------|
 * | 0 | Menu           | MenuState         |
 * | 1 | Cutscene start | CutsceneStartState|
 * | 2 | Hangar         | HangarState       |
 * | 3 | Decollage      | DecollageState    |
 * | 4 | FenetreJeu     | FenetreJeuState   |
 * | 5 | Cutscene mid   | CutsceneMidState  |
 * | 6 | Cutscene end   | CutsceneEndState  |
 * | 7 | FinPartie      | FinPartieState    |
 * | 8 | Options        | OptionsState      |
 * | 9 | Instructions   | InstructionsState |
 *
 * Slick calls each state's init() exactly once at startup; enterState() never
 * re-inits (see core/Game.ts). Input events (key releases, mouse clicks) are
 * queued by the InputManager and drained by the current state's update().
 */
export abstract class GameState {
  protected game!: Game;

  init(game: Game): void {
    this.game = game;
  }

  /**
   * Fixed-timestep logic tick (144 Hz — Main.java's setTargetFrameRate(144)),
   * like Slick's Game.update(GameContainer, int).
   * `t` is the elapsed time in milliseconds since the last tick (1000/144 ≈ 6.944).
   */
  abstract update(t: number): void;

  /** Per-frame rendering. */
  abstract render(ctx: CanvasRenderingContext2D): void;

  /** Called when leaving this state for another (unused by the registry port). */
  dispose(): void {
    // nothing by default
  }
}