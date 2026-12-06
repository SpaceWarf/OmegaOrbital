import { Game } from './core/Game';
import { InputManager } from './core/InputManager';
import { MenuState } from './states/MenuState';

const GAME_WIDTH = 770;
const GAME_HEIGHT = 860;

const canvas = document.createElement('canvas');
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;
document.body.appendChild(canvas);

const context = canvas.getContext('2d');
if (!context) {
  throw new Error('Could not acquire 2D rendering context');
}

const input = new InputManager();
window.addEventListener('keydown', input.onKeyDown);
window.addEventListener('keyup', input.onKeyUp);

const game = new Game(context, input, GAME_WIDTH, GAME_HEIGHT);
game.changeState(new MenuState());
game.start();
