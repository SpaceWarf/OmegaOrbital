import Phaser from 'phaser';
import Config from '../data/Config';
import { Leaderboard, ScoreEntry } from '../data/Leaderboard';

/**
 * Game over screen — ported from FinPartie.java.
 * Shows player score and leaderboard (localStorage).
 */
export default class GameOverScene extends Phaser.Scene {
  private score: { altitude: number; asteroids: number; kills: number } = {
    altitude: 0,
    asteroids: 0,
    kills: 0,
  };

  constructor() {
    super({ key: Config.SCENE_GAME_OVER });
  }

  init(data: { altitude: number; asteroids: number; kills: number }): void {
    this.score = data;
  }

  create(): void {
    // Background
    this.add.image(0, 0, 'deathscreen').setDisplaySize(Config.WIDTH, Config.HEIGHT).setOrigin(0);

    // Player score
    this.add.text(375, 120, 'Fin de partie', {
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    const scoreText = this.add.text(375, 200,
      `Altitude: ${this.score.altitude} km\n` +
      `Astéroides détruits: ${this.score.asteroids}\n` +
      `Monstres tués: ${this.score.kills}`,
      {
        fontSize: '18px',
        color: '#cccccc',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Leaderboard
    this.add.text(375, 350, 'Meilleurs scores', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffcc00',
    }).setOrigin(0.5);

    const entries = Leaderboard.getAll();
    const leaderboardText = entries.length === 0
      ? 'Aucun score enregistré'
      : entries.map((e, i) =>
          `#${i + 1}  Alt: ${e.altitude} km  Ast: ${e.asteroids}  Tués: ${e.kills}`
        ).join('\n');

    this.add.text(375, 400, leaderboardText, {
      fontSize: '14px',
      color: '#aaaaaa',
      align: 'center',
      wordWrap: { width: 500 },
    }).setOrigin(0.5);

    // Buttons
    const retry = this.add.text(250, Config.HEIGHT - 60, 'Rejouer', {
      fontSize: '18px',
      color: '#88ff88',
      underline: true,
    }).setInteractive({ useHandCursor: true });
    retry.on('pointerdown', () => this.scene.start(Config.SCENE_MAIN));

    const menu = this.add.text(500, Config.HEIGHT - 60, 'Menu principal', {
      fontSize: '18px',
      color: '#88ff88',
      underline: true,
    }).setInteractive({ useHandCursor: true });
    menu.on('pointerdown', () => this.scene.start(Config.SCENE_MENU));
  }
}
