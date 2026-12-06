import { Game } from './core/Game';
import { InputManager } from './core/InputManager';
import { MenuState } from './states/MenuState';

// Original game display mode: 750×800 (see src/main/Main.java)
const GAME_WIDTH = 750;
const GAME_HEIGHT = 800;

const canvas = document.createElement('canvas');
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;
document.body.appendChild(canvas);

const context = canvas.getContext('2d');
if (!context) {
  throw new Error('Could not acquire 2D rendering context');
}

const input = new InputManager();
input.attach(canvas);

const game = new Game(context, input, GAME_WIDTH, GAME_HEIGHT);
game.changeState(new MenuState());
game.start();

// Debug handle (used by automated in-browser tests)
(window as unknown as { __game?: Game }).__game = game;
