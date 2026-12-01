import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { CutsceneStartScene } from './scenes/CutsceneStartScene';
import { HangarScene } from './scenes/HangarScene';
import { LaunchScene } from './scenes/LaunchScene';
import { GameplayScene } from './scenes/GameplayScene';
import { CutsceneMidScene } from './scenes/CutsceneMidScene';
import { OptionsScene } from './scenes/OptionsScene';
import { GameOverScene } from './scenes/GameOverScene';
import { CutsceneEndScene } from './scenes/CutsceneEndScene';
import { InstructionsScene } from './scenes/InstructionsScene';
import { GAME_WIDTH, GAME_HEIGHT } from './data/Config';

/**
 * Phaser 3 configuration — matches the original game resolution.
 */
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.WEBGL,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    MenuScene,
    CutsceneStartScene,
    HangarScene,
    LaunchScene,
    GameplayScene,
    CutsceneMidScene,
    OptionsScene,
    GameOverScene,
    CutsceneEndScene,
    InstructionsScene,
  ],
};

/** Create the game */
new Phaser.Game(config);

// Log that the game has started
console.log('[Main] Omega Orbital Web — Phaser 3 game initialized');
console.log(`[Main] Resolution: ${GAME_WIDTH}×${GAME_HEIGHT}`);
