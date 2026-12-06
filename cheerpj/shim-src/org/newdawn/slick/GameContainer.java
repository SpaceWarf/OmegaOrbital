package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's GameContainer.
 *
 * <p>The game only uses {@link #getInput()} from the container; the rest of
 * the real container surface (display mode, frame rate, FPS overlay) lives on
 * {@link AppGameContainer}, matching how {@code main.Main} uses it.</p>
 */
public abstract class GameContainer {

    private final Input input = new Input();

    public Input getInput() {
        return input;
    }
}