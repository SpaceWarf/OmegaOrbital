/**
 * StateHost — the port's analogue of Slick's StateBasedGame, as seen by the
 * level scripts (niveaux). Java levels call `sbg.getState(5)` / `sbg.enterState(5)`
 * to hand control to a cutscene/gameplay state; here the level calls the host's
 * enterState with the Java state ID.
 *
 * The concrete implementation lives in core/Game.ts; this interface breaks the
 * niveaux → states → core import cycle.
 */
export interface StateHost {
  /** Java game.enterState(id): switch to the state with this Java ID. */
  enterState(id: number): void;
  /** Java game.getState(id): fetch (or create) the state instance for this ID. */
  getState(id: number): import('../states/GameState').GameState;
  /** Java game.getLastState(): the previously-entered state ID. */
  getLastState(): number;
}
