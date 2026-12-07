import { GameState } from '../states/GameState';
import { InputManager } from './InputManager';
import type { StateHost } from '../states/StateHost';

/**
 * Core game loop + state registry — the TypeScript analogue of Slick's
 * StateBasedGame (as specialised by the game's Game1 subclass).
 *
 * State machine semantics (verified against the Slick source):
 *  - Every registered state's init() is called exactly ONCE at startup
 *    (Slick's StateBasedGame.init iterates states.values() and calls init on
 *    each); enterState() never re-inits.
 *  - The FIRST state registered becomes the current state without any
 *    enterState call (Slick's addState: `if (currentState.getID() == -1)`).
 *  - Game1.java keeps a history list starting with [0]; its enterState override
 *    pops TWO entries when leaving state 9 (Instructions), then pushes the new
 *    id. getLastState() returns history[size-2]. All of that is mirrored here.
 *  - Slick swaps the current state on the next update tick after enterState;
 *    this port swaps synchronously (accepted as equivalent — no observable
 *    difference on reachable paths, see README).
 *
 * The update loop runs at a fixed 144 ticks/second and passes t = 1000/144
 * (6.944 ms) to each state's update(). The Java original targets 144 FPS
 * (Main.java: setTargetFrameRate(144); Slick's GameContainer syncs the loop
 * to that rate), and the game's physics is FRAME-BASED — Vaisseau.update
 * ignores its `t` parameter entirely (vectSpeed.add(vectAccelere) per tick,
 * tempsEntreTirs++, tempsEntreBouclier++), as do Background (time % 3),
 * FenetreJeu (temps++ → altitude) and Monstre (fire timer). At 60 ticks/s
 * every frame-based system therefore ran at 60/144 = 0.417× the original
 * speed (slow ship movement, half the fire rate); 144 ticks/s restores it.
 * See README.
 */
export class Game implements StateHost {
  private readonly context: CanvasRenderingContext2D;
  private readonly input: InputManager;
  private readonly width: number;
  private readonly height: number;

  private readonly factories = new Map<number, (game: Game) => GameState>();
  private readonly states = new Map<number, GameState>();

  /** Game1.java: listeStatesEntres = new ArrayList(); add(0). */
  private readonly history: number[] = [0];
  private current: GameState | null = null;
  private currentStateID = -1;

  private running = false;

  /**
   * The Java game's logic tick: Main.java sets setTargetFrameRate(144), and
   * Slick's GameContainer syncs its loop to that rate (Display.sync(targetFPS)
   * after each updateAndRender). The game's physics is frame-based (see the
   * class comment), so the port must tick at 144/s to match movement, fire
   * rate, shield regen, background scroll and altitude gain.
   */
  static readonly TICK_MS = 1000 / 144;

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

  /**
   * Register a state (Java: Game1.initStatesList → addState). The state is
   * created and init()'d immediately — exactly once, like Slick. The first
   * state registered becomes the current state (Slick's addState quirk).
   */
  registerState(id: number, factory: (game: Game) => GameState): void {
    this.factories.set(id, factory);
    const state = factory(this);
    state.init(this);
    this.states.set(id, state);
    if (this.current === null) {
      this.current = state;
      this.currentStateID = id;
    }
  }

  /** Java StateBasedGame.getState(id): fetch a registered state (never null here). */
  getState(id: number): GameState {
    const state = this.states.get(id);
    if (!state) {
      throw new Error(`No game state registered with the ID: ${id}`);
    }
    return state;
  }

  /** Java Game1.getLastState(): the previously-entered state ID. */
  getLastState(): number {
    return this.history[this.history.length - 2];
  }

  /** Java Game1.enterState(id): history bookkeeping + state swap. */
  enterState(id: number): void {
    // Game1.java quirk: leaving Instructions (9) pops two history entries.
    if (this.currentStateID === 9) {
      this.history.pop();
      this.history.pop();
    }
    this.history.push(id);

    const next = this.getState(id);
    this.current = next;
    this.currentStateID = id;
    // Web addition: reset the cursor when swapping states so a 'pointer'
    // cursor never sticks over non-button content.
    this.input.setCursor('default');
  }

  /** The currently active state (for debugging / introspection). */
  get currentState(): GameState | null {
    return this.current;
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
    const tickMs = Game.TICK_MS;

    const frame = (now: number): void => {
      if (!this.running) return;
      const elapsed = Math.min(now - last, 250); // clamp huge gaps (tab switch)
      last = now;
      accumulator += elapsed;

      while (accumulator >= tickMs) {
        this.current?.update(tickMs);
        accumulator -= tickMs;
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
    this.current?.render(this.context);
  }
}