package org.newdawn.slick.state.transition;

import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.GameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * Browser shim replacement for Slick2D's EmptyTransition.
 * Immediately complete — state switching happens in StateBasedGame itself.
 */
public class EmptyTransition implements Transition {

    public EmptyTransition() {
    }

    @Override
    public boolean isComplete() {
        return true;
    }

    @Override
    public void update(StateBasedGame sbg, GameContainer gc, int delta) throws SlickException {
    }

    @Override
    public void preRender(StateBasedGame sbg, GameContainer gc, Graphics g) throws SlickException {
    }

    @Override
    public void postRender(StateBasedGame sbg, GameContainer gc, Graphics g) throws SlickException {
    }

    @Override
    public void init(GameState from, GameState to) {
    }
}