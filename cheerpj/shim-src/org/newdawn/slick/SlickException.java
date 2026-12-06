package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's SlickException.
 * Same package/class name so unmodified game code compiles and runs.
 */
public class SlickException extends Exception {

    private static final long serialVersionUID = 1L;

    public SlickException() {
        super();
    }

    public SlickException(String message) {
        super(message);
    }

    public SlickException(String message, Throwable cause) {
        super(message, cause);
    }

    public SlickException(Throwable cause) {
        super(cause);
    }
}