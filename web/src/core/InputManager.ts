/**
 * Input tracking — analogue of Slick's Input + mouse events.
 * Holds a snapshot of pressed keys (keyed by KeyboardEvent.code) and a
 * queue of mouse clicks in canvas coordinates, consumed by game states.
 */
export interface MouseClick {
  x: number;
  y: number;
}

export class InputManager {
  private readonly pressed = new Set<string>();
  private clicks: MouseClick[] = [];
  private canvas: HTMLCanvasElement | null = null;

  private mouseXValue = 0;
  private mouseYValue = 0;

  /** Attach keyboard + mouse listeners. Call once at startup. */
  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('mousemove', this.onMouseMove);
  }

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
    if (e.button === 0) {
      this.clicks.push(this.toCanvasCoords(e));
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    const pos = this.toCanvasCoords(e);
    this.mouseXValue = pos.x;
    this.mouseYValue = pos.y;
  };

  isKeyDown(code: string): boolean {
    return this.pressed.has(code);
  }

  /** Change the canvas cursor (e.g. 'pointer' when hovering a button). */
  setCursor(cursor: string): void {
    if (this.canvas) {
      this.canvas.style.cursor = cursor;
    }
  }

  /** Drain and return all mouse clicks received since the last call. */
  takeClicks(): MouseClick[] {
    const clicks = this.clicks;
    this.clicks = [];
    return clicks;
  }

  get mouseX(): number {
    return this.mouseXValue;
  }

  get mouseY(): number {
    return this.mouseYValue;
  }
}
