package org.newdawn.slick;

import java.util.concurrent.ConcurrentLinkedQueue;

/**
 * Browser shim replacement for Slick2D's Input.
 *
 * <p>All key/mouse state is held in static fields shared by every Input
 * instance, because the game polls a detached {@code new Input(800)}
 * (see {@code Hangar}) alongside {@code gc.getInput()}. Real Slick would
 * never feed the detached instance; here both see the same state.</p>
 *
 * <p>Key constants use the exact values of the real Slick Input class, so
 * game code comparing against {@code Input.KEY_*} behaves identically.</p>
 *
 * <p>AWT event listeners (running on the event dispatch thread) update the
 * shared arrays and enqueue discrete events; the game loop drains the queue
 * once per frame and dispatches to the current state, mirroring Slick's
 * single-threaded input model.</p>
 */
public class Input {

    // --- Key constants: exact values from the real org.newdawn.slick.Input ---
    public static final int KEY_ESCAPE = 1;
    public static final int KEY_1 = 2;
    public static final int KEY_2 = 3;
    public static final int KEY_3 = 4;
    public static final int KEY_4 = 5;
    public static final int KEY_5 = 6;
    public static final int KEY_6 = 7;
    public static final int KEY_7 = 8;
    public static final int KEY_8 = 9;
    public static final int KEY_9 = 10;
    public static final int KEY_0 = 11;
    public static final int KEY_MINUS = 12;
    public static final int KEY_EQUALS = 13;
    public static final int KEY_BACK = 14;
    public static final int KEY_TAB = 15;
    public static final int KEY_Q = 16;
    public static final int KEY_W = 17;
    public static final int KEY_E = 18;
    public static final int KEY_R = 19;
    public static final int KEY_T = 20;
    public static final int KEY_Y = 21;
    public static final int KEY_U = 22;
    public static final int KEY_I = 23;
    public static final int KEY_O = 24;
    public static final int KEY_P = 25;
    public static final int KEY_LBRACKET = 26;
    public static final int KEY_RBRACKET = 27;
    public static final int KEY_RETURN = 28;
    public static final int KEY_ENTER = 28;
    public static final int KEY_LCONTROL = 29;
    public static final int KEY_A = 30;
    public static final int KEY_S = 31;
    public static final int KEY_D = 32;
    public static final int KEY_F = 33;
    public static final int KEY_G = 34;
    public static final int KEY_H = 35;
    public static final int KEY_J = 36;
    public static final int KEY_K = 37;
    public static final int KEY_L = 38;
    public static final int KEY_SEMICOLON = 39;
    public static final int KEY_APOSTROPHE = 40;
    public static final int KEY_GRAVE = 41;
    public static final int KEY_LSHIFT = 42;
    public static final int KEY_BACKSLASH = 43;
    public static final int KEY_Z = 44;
    public static final int KEY_X = 45;
    public static final int KEY_C = 46;
    public static final int KEY_V = 47;
    public static final int KEY_B = 48;
    public static final int KEY_N = 49;
    public static final int KEY_M = 50;
    public static final int KEY_COMMA = 51;
    public static final int KEY_PERIOD = 52;
    public static final int KEY_SLASH = 53;
    public static final int KEY_RSHIFT = 54;
    public static final int KEY_MULTIPLY = 55;
    public static final int KEY_LMENU = 56;
    public static final int KEY_SPACE = 57;
    public static final int KEY_CAPITAL = 58;
    public static final int KEY_F1 = 59;
    public static final int KEY_F2 = 60;
    public static final int KEY_F3 = 61;
    public static final int KEY_F4 = 62;
    public static final int KEY_F5 = 63;
    public static final int KEY_F6 = 64;
    public static final int KEY_F7 = 65;
    public static final int KEY_F8 = 66;
    public static final int KEY_F9 = 67;
    public static final int KEY_F10 = 68;
    public static final int KEY_NUMLOCK = 69;
    public static final int KEY_SCROLL = 70;
    public static final int KEY_NUMPAD7 = 71;
    public static final int KEY_NUMPAD8 = 72;
    public static final int KEY_NUMPAD9 = 73;
    public static final int KEY_NUMPAD4 = 75;
    public static final int KEY_NUMPAD5 = 76;
    public static final int KEY_NUMPAD3 = 77;
    public static final int KEY_NUMPAD1 = 79;
    public static final int KEY_NUMPAD2 = 80;
    public static final int KEY_NUMPAD0 = 82;
    public static final int KEY_NUMPADDECIMAL = 83;
    public static final int KEY_F11 = 87;
    public static final int KEY_F12 = 88;
    public static final int KEY_NUMPADEQUALS = 93;
    public static final int KEY_KANA = 112;
    public static final int KEY_CONVERT = 113;
    public static final int KEY_INITIAL = 121;

    // Arrow keys: real Slick uses these extended values.
    public static final int KEY_UP = 200;
    public static final int KEY_LEFT = 203;
    public static final int KEY_RIGHT = 205;
    public static final int KEY_DOWN = 208;

    // Mouse button constants: exact values from the real Slick Input.
    public static final int MOUSE_LEFT_BUTTON = 0;
    public static final int MOUSE_RIGHT_BUTTON = 1;
    public static final int MOUSE_MIDDLE_BUTTON = 2;

    // --- Discrete event type codes (queue payload[0]) ---
    static final int EVT_KEY_PRESSED = 0;
    static final int EVT_KEY_RELEASED = 1;
    static final int EVT_MOUSE_PRESSED = 2;
    static final int EVT_MOUSE_RELEASED = 3;
    static final int EVT_MOUSE_CLICKED = 4;
    static final int EVT_MOUSE_MOVED = 5;
    static final int EVT_MOUSE_DRAGGED = 6;
    static final int EVT_MOUSE_WHEEL = 7;

    // --- Shared state (written by AWT listeners, read by the game loop) ---
    private static final boolean[] keysDown = new boolean[256];
    private static final boolean[] mouseButtons = new boolean[10];
    private static volatile int mouseX = 0;
    private static volatile int mouseY = 0;
    private static final Object LOCK = new Object();

    /** Discrete events produced by AWT listeners, drained once per frame. */
    static final ConcurrentLinkedQueue<Object[]> EVENT_QUEUE = new ConcurrentLinkedQueue<Object[]>();

    /**
     * Real Slick has this constructor (allocates internal arrays for a
     * detached input source). Here every instance shares the static state,
     * so the detached {@code new Input(800)} in Hangar sees real input.
     */
    public Input(int bufferSize) {
    }

    public Input() {
    }

    // --- Polling API used by the game ---

    public boolean isKeyDown(int key) {
        return keyInRange(key) && readKey(key);
    }

    public boolean isKeyReleased(int key) {
        return !isKeyDown(key);
    }

    public boolean isMousePressed(int button) {
        return buttonInRange(button) && readMouseButton(button);
    }

    /** Held-down state of a mouse button (FenetreJeu polls this). */
    public boolean isMouseButtonDown(int button) {
        return buttonInRange(button) && readMouseButton(button);
    }

    public boolean isMouseReleased(int button) {
        return !isMousePressed(button);
    }

    public int getMouseX() {
        return mouseX;
    }

    public int getMouseY() {
        return mouseY;
    }

    public int getRelativeMouseX() {
        return mouseX;
    }

    public int getRelativeMouseY() {
        return mouseY;
    }

    public boolean isMouseInView() {
        return true;
    }

    public boolean isKeyDown(char c) {
        return false;
    }

    // --- Mutators used by AppGameContainer's AWT listeners (EDT) ---

    static void setKeyDown(int key, boolean down) {
        if (key >= 0 && key < keysDown.length) {
            synchronized (LOCK) {
                keysDown[key] = down;
            }
        }
    }

    static void setMouseButtonDown(int button, boolean down) {
        if (button >= 0 && button < mouseButtons.length) {
            synchronized (LOCK) {
                mouseButtons[button] = down;
            }
        }
    }

    static void setMousePosition(int x, int y) {
        mouseX = x;
        mouseY = y;
    }

    static void enqueue(Object[] event) {
        EVENT_QUEUE.add(event);
    }

    private boolean readKey(int key) {
        synchronized (LOCK) {
            return keysDown[key];
        }
    }

    private boolean readMouseButton(int button) {
        synchronized (LOCK) {
            return mouseButtons[button];
        }
    }

    private static boolean keyInRange(int key) {
        return key >= 0 && key < keysDown.length;
    }

    private static boolean buttonInRange(int button) {
        return button >= 0 && button < mouseButtons.length;
    }
}