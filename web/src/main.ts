import { GAME_WIDTH, GAME_HEIGHT } from './data/Config';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { LaunchScene } from './scenes/LaunchScene';
import { MainScene } from './scenes/MainScene';
import { OptionsScene } from './scenes/OptionsScene';
import { GameOverScene } from './scenes/GameOverScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#000000',
  parent: 'game',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  scene: [BootScene, MenuScene, LaunchScene, MainScene, OptionsScene, GameOverScene],
  render: {
    antialias: true,
    pixelArt: false,
  },
};

let game: Phaser.Game;

try {
  game = new Phaser.Game(config);
  console.log('[Omega] Game created — renderer:', game.renderer.type === Phaser.WEBGL ? 'WebGL' : 'Canvas2D');
} catch (err: unknown) {
  console.error('[Omega] Phaser init failed:', err);
  const gameDiv = document.getElementById('game');
  if (gameDiv) {
    gameDiv.innerHTML = `<div style="color:#ff4444;font-family:monospace;padding:20px;font-size:18px;text-align:center;">
      ⚠ Phaser failed to initialize<br><br>
      <pre style="font-size:12px;text-align:left;white-space:pre-wrap;">${String(err)}</pre>
    </div>`;
  }
}
