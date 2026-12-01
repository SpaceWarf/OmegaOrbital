import { Scene } from 'phaser';
import { SceneNames } from '../data/SceneNames';
import { AssetRegistry } from '../data/AssetRegistry';

/**
 * BootScene — preload all assets and switch to MenuScene.
 *
 * This is the very first scene that runs. It loads every image
 * from the AssetRegistry and then transitions to the main menu.
 */
export class BootScene extends Scene {
  constructor() {
    super(SceneNames.Boot);
  }

  preload(): void {
    // Load every asset from the registry
    const entries = Object.entries(AssetRegistry);
    for (const [key, path] of entries) {
      this.load.image(key, path);
    }

    // Log progress
    this.load.on('progress', (value: number) => {
      console.log(`[BootScene] Loading assets: ${(value * 100).toFixed(0)}%`);
    });

    // Log completion
    this.load.on('complete', () => {
      console.log('[BootScene] All assets loaded, switching to MenuScene');
    });
  }

  create(): void {
    // Transition to the main menu
    this.scene.start(SceneNames.Menu);
  }
}
