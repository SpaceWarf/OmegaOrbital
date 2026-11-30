import { Game as PhaserGame } from 'phaser';
import Config from './data/Config';
import BootScene from './scenes/BootScene';
import MenuScene from './scenes/MenuScene';
import HangarScene from './scenes/HangarScene';
import LaunchScene from './scenes/LaunchScene';
import MainScene from './scenes/MainScene';
import OptionsScene from './scenes/OptionsScene';
import GameOverScene from './scenes/GameOverScene';
import CutsceneScene from './scenes/CutsceneScene';
import InstructionsScene from './scenes/InstructionsScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: Config.WIDTH,
  height: Config.HEIGHT,
  backgroundColor: '#000000',
  parent: 'app',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    MenuScene,
    HangarScene,
    LaunchScene,
    MainScene,
    OptionsScene,
    GameOverScene,
    CutsceneScene,
    InstructionsScene,
  ],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
};

const game = new PhaserGame(config);
