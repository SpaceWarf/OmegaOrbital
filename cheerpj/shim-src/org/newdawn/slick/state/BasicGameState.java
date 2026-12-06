package org.newdawn.slick.state;

import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;

/**
 * Browser shim replacement for Slick2D's BasicGameState.
 *
 * <p>Mirrors the real class exactly: every input/state method is an inert
 * no-op except {@link #getID()}, which is abstract. Note that, like real
 * Slick, this class does NOT provide {@code init}/{@code render}/{@code
 * update} — concrete game states implement them from the
 * {@link GameState} interface.</p>
 */
public abstract class BasicGameState implements GameState {

    @Override
    public void inputStarted() {
    }

    @Override
    public boolean isAcceptingInput() {
        return true;
    }

    @Override
    public void setInput(Input input) {
    }

    @Override
    public void inputEnded() {
    }

    @Override
    public abstract int getID();

    @Override
    public void controllerButtonPressed(int controllerId, int buttonId) {
    }

    @Override
    public void controllerButtonReleased(int controllerId, int buttonId) {
    }

    @Override
    public void controllerDownPressed(int controllerId) {
    }

    @Override
    public void controllerDownReleased(int controllerId) {
    }

    @Override
    public void controllerLeftPressed(int controllerId) {
    }

    @Override
    public void controllerLeftReleased(int controllerId) {
    }

    @Override
    public void controllerRightPressed(int controllerId) {
    }

    @Override
    public void controllerRightReleased(int controllerId) {
    }

    @Override
    public void controllerUpPressed(int controllerId) {
    }

    @Override
    public void controllerUpReleased(int controllerId) {
    }

    @Override
    public void keyPressed(int key, char c) {
    }

    @Override
    public void keyReleased(int key, char c) {
    }

    @Override
    public void mouseMoved(int x, int y, int dx, int dy) {
    }

    @Override
    public void mouseDragged(int x, int y, int dx, int dy) {
    }

    @Override
    public void mouseClicked(int button, int x, int y, int clickCount) {
    }

    @Override
    public void mousePressed(int button, int x, int y) {
    }

    @Override
    public void mouseReleased(int button, int x, int y) {
    }

    @Override
    public void mouseWheelMoved(int rotationNotches) {
    }

    @Override
    public void enter(GameContainer gc, StateBasedGame sbg) throws SlickException {
    }

    @Override
    public void leave(GameContainer gc, StateBasedGame sbg) throws SlickException {
    }
}