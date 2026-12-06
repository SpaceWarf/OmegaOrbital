package org.newdawn.slick.state;

import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.InputListener;
import org.newdawn.slick.SlickException;

/**
 * Browser shim replacement for Slick2D's GameState interface.
 * Mirrors the real interface signatures exactly.
 */
public interface GameState extends InputListener {

    int getID();

    void init(GameContainer gc, StateBasedGame sbg) throws SlickException;

    void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException;

    void update(GameContainer gc, StateBasedGame sbg, int delta) throws SlickException;

    void enter(GameContainer gc, StateBasedGame sbg) throws SlickException;

    void leave(GameContainer gc, StateBasedGame sbg) throws SlickException;
}