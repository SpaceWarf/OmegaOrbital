/**
 * Global game constants matching the original Java game.
 */

/** Resolution matching the original game window (Main.java line 23) */
export const GAME_WIDTH = 750;
export const GAME_HEIGHT = 800;

/** Grid size used in the Hangar for piece placement */
export const GRID_SIZE = 75;

/** Left wall boundary in gameplay */
export const LEFT_WALL = 0;

/** Right wall boundary in gameplay (HUD panel starts at 550) */
export const RIGHT_WALL = 550;

/** Bottom crash line in launch sequence */
export const BOTTOM_CRASH_LINE = 600;

/** Top success threshold for launch sequence */
export const TOP_SUCCESS_Y = -200;

/** Playable area width (left of HUD panel) */
export const PLAYABLE_WIDTH = 550;

/** HUD panel starts at x=550, width=200 */
export const HUD_START_X = 550;
