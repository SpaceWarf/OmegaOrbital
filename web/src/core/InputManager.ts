/**
 * Input tracking — analogue of Slick's Input + mouse events.
 * Holds a snapshot of pressed keys (keyed by KeyboardEvent.code), queues of
 * mouse clicks/right-clicks in canvas coordinates, a mouse-up position, and a
 * queue of key releases (for Slick's keyReleased semantics).
 */
export interface MouseClick {
  x: number;
  y: number;
}

/** Cap for event queues so states that ignore them can't grow unbounded. */
const QUEUE_CAP = 256;

export class InputManager {
  private readonly pressed = new Set<string>();
  private clicks: MouseClick[] = [];
  private rightClicks: MouseClick[] = [];
  private releasedKeys: string[] = [];
  private mouseUpPos: MouseClick | null = null;
  private canvas: HTMLCanvasElement | null = null;

  private mouseXValue = 0;
  private mouseYValue = 0;

  /** Currently-held mouse buttons (Slick's Input.isMouseButtonDown analogue). */
  private readonly mouseButtons = new Set<number>();

  /** Attach keyboard + mouse listeners. Call once at startup. */
  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
    // Button state must clear even when the release happens outside the canvas.
    window.addEventListener('mouseup', this.onWindowMouseUp);
    canvas.addEventListener('mouseup', this.onMouseUp);
    canvas.addEventListener('mousemove', this.onMouseMove);
    // Right-click is a game input (piece vignette), not a context menu.
    canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  private onContextMenu = (e: Event): void => {
    e.preventDefault();
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    // Prevent the page from scrolling while playing
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
        e.code
      )
    ) {
      e.preventDefault();
    }
    this.pressed.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.pressed.delete(e.code);
    // Slick's keyReleased fires once per physical press — queue it.
    if (this.releasedKeys.length >= QUEUE_CAP) {
      this.releasedKeys = this.releasedKeys.slice(-64);
    }
    this.releasedKeys.push(e.code);
  };

  /** Convert a mouse event to canvas coordinates (handles CSS scaling). */
  private toCanvasCoords(e: MouseEvent): MouseClick {
    const rect = this.canvas!.getBoundingClientRect();
    const scaleX = this.canvas!.width / rect.width;
    const scaleY = this.canvas!.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  private onMouseDown = (e: MouseEvent): void => {
    const pos = this.toCanvasCoords(e);
    this.mouseButtons.add(e.button);
    if (e.button === 0) {
      this.pushClick(this.clicks, pos);
    } else if (e.button === 2) {
      this.pushClick(this.rightClicks, pos);
    }
  };

  private onWindowMouseUp = (e: MouseEvent): void => {
    this.mouseButtons.delete(e.button);
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      this.mouseUpPos = this.toCanvasCoords(e);
    }
  };

  /** Slick's Input.isMouseButtonDown — true while the button is held. */
  isMouseDown(button: 0 | 2): boolean {
    return this.mouseButtons.has(button);
  }

  private onMouseMove = (e: MouseEvent): void => {
    const pos = this.toCanvasCoords(e);
    this.mouseXValue = pos.x;
    this.mouseYValue = pos.y;
  };

  private pushClick(queue: MouseClick[], pos: MouseClick): void {
    if (queue.length >= QUEUE_CAP) {
      queue.splice(0, queue.length - 64);
    }
    queue.push(pos);
  }

  isKeyDown(code: string): boolean {
    return this.pressed.has(code);
  }

  /** Change the canvas cursor (e.g. 'pointer' when hovering a button). */
  setCursor(cursor: string): void {
    if (this.canvas) {
      this.canvas.style.cursor = cursor;
    }
  }

  /** Drain and return all left-clicks received since the last call. */
  takeClicks(): MouseClick[] {
    const clicks = this.clicks;
    this.clicks = [];
    return clicks;
  }

  /** Drain and return all right-clicks received since the last call. */
  takeRightClicks(): MouseClick[] {
    const clicks = this.rightClicks;
    this.rightClicks = [];
    return clicks;
  }

  /** Consume and return the mouse-up position, or null if none pending. */
  takeMouseUp(): MouseClick | null {
    const pos = this.mouseUpPos;
    this.mouseUpPos = null;
    return pos;
  }

  /** Drain and return all key-release codes (Slick keyReleased analogue). */
  takeKeyReleases(): string[] {
    const releases = this.releasedKeys;
    this.releasedKeys = [];
    return releases;
  }

  get mouseX(): number {
    return this.mouseXValue;
  }

  get mouseY(): number {
    return this.mouseYValue;
  }
}
