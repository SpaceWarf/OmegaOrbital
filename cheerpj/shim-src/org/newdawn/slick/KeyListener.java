package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's KeyListener.
 */
public interface KeyListener extends ControlledInputReciever {

    void keyPressed(int key, char c);

    void keyReleased(int key, char c);
}