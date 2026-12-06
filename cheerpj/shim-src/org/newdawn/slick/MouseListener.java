package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's MouseListener.
 */
public interface MouseListener extends ControlledInputReciever {

    void mouseWheelMoved(int rotationNotches);

    void mouseClicked(int button, int x, int y, int clickCount);

    void mousePressed(int button, int x, int y);

    void mouseReleased(int button, int x, int y);

    void mouseMoved(int x, int y, int dx, int dy);

    void mouseDragged(int x, int y, int dx, int dy);
}