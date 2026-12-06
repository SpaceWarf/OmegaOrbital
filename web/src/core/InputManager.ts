/**
 * Keyboard input tracking — analogue of Slick's Input class.
 * Holds a snapshot of pressed keys keyed by KeyboardEvent.code.
 */
export class InputManager {
  private readonly pressed = new Set<string>();

  onKeyDown = (e: KeyboardEvent): void => {
    // Prevent the page from scrolling while playing
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(e.code)
    ) {
      e.preventDefault();
    }
    this.pressed.add(e.code);
  };

  onKeyUp = (e: KeyboardEvent): void => {
    this.pressed.delete(e.code);
  };

  isKeyDown(code: string): boolean {
    return this.pressed.has(code);
  }
}
