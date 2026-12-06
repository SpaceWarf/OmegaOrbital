package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's Game interface.
 * Mirrors the real org.newdawn.slick.Game signatures exactly.
 */
public interface Game {

    void init(GameContainer gc) throws SlickException;

    void update(GameContainer gc, int delta) throws SlickException;

    void render(GameContainer gc, Graphics g) throws SlickException;

    boolean closeRequested();

    String getTitle();
}