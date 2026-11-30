/**
 * Global game constants — ported from Java source.
 */
export default class Config {
  // Screen dimensions (from Main.java: setDisplayMode(750, 800, false))
  static readonly WIDTH = 750;
  static readonly HEIGHT = 800;

  // Ship constants (from Vaisseau.java)
  static readonly SHIP_FIRE_RATE = 30;              // frames between shots
  static readonly SHIP_SHIELD_RATE = 654;           // frames before shield recharges
  static readonly SHIP_MAX_HEALTH = 100;
  static readonly SHIP_THRUST = 0.0005;             // acceleration per frame
  static readonly SHIP_WIDTH = 550;                 // playable area width (excluding HUD)

  // Physics
  static readonly DRIFT_FACTOR = 25000000;          // rotational drift multiplier

  // HUD area (right side, ~200px wide)
  static readonly HUD_OFFSET_X = 550;

  // Level constants
  static readonly GRAVITY_TERRE = 9.8;
  static readonly GRAVITY_MARS = 3.71;
  static readonly GRAVITY_LUNE = 1.62;

  // Scene keys
  static readonly SCENE_BOOT = 'BootScene';
  static readonly SCENE_MENU = 'MenuScene';
  static readonly SCENE_HANGAR = 'HangarScene';
  static readonly SCENE_LAUNCH = 'LaunchScene';
  static readonly SCENE_MAIN = 'MainScene';
  static readonly SCENE_OPTIONS = 'OptionsScene';
  static readonly SCENE_GAME_OVER = 'GameOverScene';
  static readonly SCENE_CUTSCENE = 'CutsceneScene';
  static readonly SCENE_INSTRUCTIONS = 'InstructionsScene';

  // Asset keys
  static readonly ASSET_BACKGROUND = 'bg_seamless';
  static readonly ASSET_SHIP_COCKPIT = 'cockpit';
  static readonly ASSET_LASER_GREEN = 'laser_green';
  static readonly ASSET_LASER_RED = 'laser_red';
}
