package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's ControlledInputReciever
 * (note: the real Slick spells it "Reciever" — kept for binary compatibility).
 */
public interface ControlledInputReciever {

    void setInput(Input input);

    boolean isAcceptingInput();

    void inputEnded();

    void inputStarted();
}