package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's ControllerListener.
 * No gamepad support in the browser shim; all methods are inert.
 */
public interface ControllerListener extends ControlledInputReciever {

    void controllerLeftPressed(int controllerId);

    void controllerLeftReleased(int controllerId);

    void controllerRightPressed(int controllerId);

    void controllerRightReleased(int controllerId);

    void controllerUpPressed(int controllerId);

    void controllerUpReleased(int controllerId);

    void controllerDownPressed(int controllerId);

    void controllerDownReleased(int controllerId);

    void controllerButtonPressed(int controllerId, int buttonId);

    void controllerButtonReleased(int controllerId, int buttonId);
}