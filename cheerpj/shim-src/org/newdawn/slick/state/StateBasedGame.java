package org.newdawn.slick.state;

import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Input;
import org.newdawn.slick.InputListener;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.transition.Transition;

/**
 * Browser shim replacement for Slick2D's StateBasedGame.
 *
 * <p>Replicates the real semantics that the game relies on:</p>
 * <ul>
 *   <li>{@link #init} is final: it calls {@code initStatesList}, then
 *       {@code init(gc, this)} on every registered state, then
 *       {@code enter} on the current state.</li>
 *   <li>{@link #addState} keys states by {@code getID()}; the first added
 *       state becomes the current state (real Slick does this via a
 *       placeholder state with ID -1; here a null check serves the same
 *       purpose).</li>
 *   <li>{@code enterState(int)} is overridable (Game1 overrides it) and
 *       switches immediately — behaviorally identical to the real
 *       EmptyTransition path, which completes within the same frame.</li>
 * </ul>
 */
public abstract class StateBasedGame implements org.newdawn.slick.Game, InputListener {

    private final java.util.HashMap<Integer, GameState> states = new java.util.HashMap<Integer, GameState>();

    private GameState currentState;
    private GameContainer container;
    private String name;

    public StateBasedGame(String name) {
        this.name = name;
    }

    public abstract void initStatesList(GameContainer gc) throws SlickException;

    public final void init(GameContainer gc) throws SlickException {
        this.container = gc;
        initStatesList(gc);
        for (GameState state : states.values()) {
            state.init(gc, this);
        }
        if (currentState != null) {
            currentState.enter(gc, this);
        }
    }

    public void addState(GameState state) {
        states.put(Integer.valueOf(state.getID()), state);
        if (currentState == null || currentState.getID() == -1) {
            currentState = state;
        }
    }

    public int getStateCount() {
        return states.size();
    }

    public int getCurrentStateID() {
        return currentState == null ? -1 : currentState.getID();
    }

    public GameState getState(int id) {
        return states.get(Integer.valueOf(id));
    }

    public void enterState(int id) {
        enterState(id, null, null);
    }

    public void enterState(int id, Transition inTransition, Transition outTransition) {
        GameState next = getState(id);
        if (next == null) {
            throw new RuntimeException("No game state registered with the ID: " + id);
        }
        try {
            if (currentState != null) {
                currentState.leave(container, this);
            }
            currentState = next;
            currentState.enter(container, this);
        } catch (SlickException ex) {
            throw new RuntimeException(ex);
        }
    }

    public void update(GameContainer gc, int delta) throws SlickException {
        if (currentState != null) {
            currentState.update(gc, this, delta);
        }
    }

    public void render(GameContainer gc, Graphics g) throws SlickException {
        if (currentState != null) {
            currentState.render(gc, this, g);
        }
    }

    public boolean closeRequested() {
        return false;
    }

    public String getTitle() {
        return name;
    }

    // --- InputListener forwarding (the container dispatches directly to the
    // current state, but these mirror the real class's API) ---

    @Override
    public void keyPressed(int key, char c) {
        if (currentState != null) {
            currentState.keyPressed(key, c);
        }
    }

    @Override
    public void keyReleased(int key, char c) {
        if (currentState != null) {
            currentState.keyReleased(key, c);
        }
    }

    @Override
    public void mouseWheelMoved(int rotationNotches) {
        if (currentState != null) {
            currentState.mouseWheelMoved(rotationNotches);
        }
    }

    @Override
    public void mouseClicked(int button, int x, int y, int clickCount) {
        if (currentState != null) {
            currentState.mouseClicked(button, x, y, clickCount);
        }
    }

    @Override
    public void mousePressed(int button, int x, int y) {
        if (currentState != null) {
            currentState.mousePressed(button, x, y);
        }
    }

    @Override
    public void mouseReleased(int button, int x, int y) {
        if (currentState != null) {
            currentState.mouseReleased(button, x, y);
        }
    }

    @Override
    public void mouseMoved(int x, int y, int dx, int dy) {
        if (currentState != null) {
            currentState.mouseMoved(x, y, dx, dy);
        }
    }

    @Override
    public void mouseDragged(int x, int y, int dx, int dy) {
        if (currentState != null) {
            currentState.mouseDragged(x, y, dx, dy);
        }
    }

    @Override
    public void inputStarted() {
    }

    @Override
    public void inputEnded() {
    }

    @Override
    public boolean isAcceptingInput() {
        return true;
    }

    @Override
    public void setInput(Input input) {
    }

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
}