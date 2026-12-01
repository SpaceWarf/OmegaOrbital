/**
 * Scene keys matching the original Java StateBasedGame states.
 *
 * State 0: Menu (main menu)
 * State 1: CutsceneStart (intro cutscene)
 * State 2: Hangar (part builder)
 * State 3: Décollage (launch sequence)
 * State 4: Gameplay (space combat)
 * State 5: CutsceneMid (post-Terre boss cutscene)
 * State 6: Options (pause menu) — mapped to OptionsScene
 * State 7: FinPartie (death screen) — mapped to GameOverScene
 * State 8: CutsceneEnd (final cutscene) — mapped to CutsceneEndScene
 * State 9: Instructions (tutorial)
 */

export enum SceneNames {
  /** Boot scene — preload assets and switch to MenuScene */
  Boot = 'boot',

  /** State 0: Main menu */
  Menu = 'menu',

  /** State 1: Intro cutscene */
  CutsceneStart = 'cutsceneStart',

  /** State 2: Hangar / part builder */
  Hangar = 'hangar',

  /** State 3: Launch sequence */
  Launch = 'launch',

  /** State 4: Gameplay / space combat */
  Gameplay = 'gameplay',

  /** State 5: Mid-game cutscene (post-Terre boss) */
  CutsceneMid = 'cutsceneMid',

  /** State 6: Options / pause menu (mapped from State 8 in plan) */
  Options = 'options',

  /** State 7: Game over / death screen (mapped from FinPartie) */
  GameOver = 'gameOver',

  /** State 8: Final cutscene (mapped from CutsceneEnd in plan) */
  CutsceneEnd = 'cutsceneEnd',

  /** State 9: Instructions / tutorial */
  Instructions = 'instructions',
}
