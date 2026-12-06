package org.newdawn.slick.state.transition;

import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.GameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * Browser shim replacement for Slick2D's Transition interface.
 * The game imports this type but never implements it; the shim's
 * StateBasedGame switches states immediately, so transitions are inert.
 */
public interface Transition {

    void update(StateBasedGame sbg, GameContainer gc, int delta) throws SlickException;

    void preRender(StateBasedGame sbg, GameContainer gc, Graphics g) throws SlickException;

    void postRender(StateBasedGame sbg, GameContainer gc, Graphics g) throws SlickException;

    boolean isComplete();

    void init(GameState from, GameState to);
}