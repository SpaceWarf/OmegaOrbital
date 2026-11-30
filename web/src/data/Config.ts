import Phaser from 'phaser';

export const GAME_WIDTH = 1024;
export const GAME_HEIGHT = 768;

export const COLORS = {
  spaceBlack: 0x000000,
  starWhite: 0xffffff,
  shipGreen: 0x00ff00,
  laserRed: 0xff0000,
  asteroidGrey: 0x888888,
  hudGreen: 0x00ff00,
  fuelYellow: 0xffff00,
  healthRed: 0xff0000,
};

export const KEYS = {
  throttleUp: Phaser.Input.Keyboard.KeyCodes.W,
  throttleDown: Phaser.Input.Keyboard.KeyCodes.S,
  rotateLeft: Phaser.Input.Keyboard.KeyCodes.A,
  rotateRight: Phaser.Input.Keyboard.KeyCodes.D,
  fire: Phaser.Input.Keyboard.KeyCodes.SPACE,
};
