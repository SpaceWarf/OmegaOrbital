import type { Game } from '../core/Game';

/**
 * Base class for all game states. Mirrors the Java game's state machine:
 *
 * | # | Java state    | TS state        |
 * |---|---------------|-----------------|
 * | 0 | Main Menu     | MenuState       |
 * | 1 | Cutscene start| CutsceneState   |
 * | 2 | Hangar        | HangarState     |
 * | 3 | Decollage     | LaunchState     |
 * | 4 | Main gameplay | GameplayState   |
 * | 5 | Cutscene mid  | CutsceneState   |
 * | 6 | Cutscene end  | CutsceneState   |
 * | 7 | Game over     | GameOverState   |
 * | 8 | Options       | OptionsState    |
 * | 9 | Instructions  | InstructionsState|
 */
export abstract class GameState {
  protected game!: Game;

  init(game: Game): void {
    this.game = game;
  }

  /** Fixed-timestep logic tick (60 Hz), like Slick's Game.update(GameContainer, int). */
  abstract update(): void;

  /** Per-frame rendering. */
  abstract render(ctx: CanvasRenderingContext2D): void;

  /** Called when leaving this state for another. */
  dispose(): void {
    // nothing by default
  }
}
