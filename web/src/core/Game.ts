import { GameState } from '../states/GameState';
import { InputManager } from './InputManager';

/**
 * Core game loop — a TypeScript analogue of Slick's BasicGameLoop.
 * Runs update() at a fixed 60 ticks/second with render() following,
 * matching the tick-based logic of the original Java game.
 */
export class Game {
  private readonly context: CanvasRenderingContext2D;
  private readonly input: InputManager;
  private readonly width: number;
  private readonly height: number;

  private state: GameState | null = null;
  private running = false;

  private static readonly TICK_NANOS = 1_000_000_000 / 60;

  constructor(
    context: CanvasRenderingContext2D,
    input: InputManager,
    width: number,
    height: number
  ) {
    this.context = context;
    this.input = input;
    this.width = width;
    this.height = height;
  }

  /** Switch to a new game state (menu, gameplay, hangar, ...). */
  changeState(state: GameState): void {
    if (this.state) {
      this.state.dispose();
    }
    this.state = state;
    state.init(this);
  }

  get canvasWidth(): number {
    return this.width;
  }

  get canvasHeight(): number {
    return this.height;
  }

  get ctx(): CanvasRenderingContext2D {
    return this.context;
  }

  get keys(): InputManager {
    return this.input;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    let accumulator = 0;

    const frame = (now: number): void => {
      if (!this.running) return;
      const elapsed = Math.min(now - last, 250); // clamp huge gaps (tab switch)
      last = now;
      accumulator += elapsed;

      while (accumulator >= Game.TICK_NANOS / 1_000_000) {
        this.state?.update();
        accumulator -= Game.TICK_NANOS / 1_000_000;
      }

      this.render();
      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }

  stop(): void {
    this.running = false;
  }

  private render(): void {
    this.context.clearRect(0, 0, this.width, this.height);
    this.state?.render(this.context);
  }
}
