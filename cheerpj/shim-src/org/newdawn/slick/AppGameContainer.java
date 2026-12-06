package org.newdawn.slick;

import java.awt.BorderLayout;
import java.awt.Canvas;
import java.awt.Dimension;
import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import java.awt.image.BufferStrategy;
import javax.swing.JFrame;
import org.newdawn.slick.state.GameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * Browser shim replacement for Slick2D's AppGameContainer.
 *
 * <p>Creates a non-resizable {@link JFrame} containing a {@link Canvas} with
 * a double-buffered {@link BufferStrategy}, runs the game loop on the calling
 * (main) thread, and translates AWT key/mouse events into Slick-style input:
 * shared key/mouse state (polled via {@link Input}) plus a discrete event
 * queue drained once per frame and dispatched to the current
 * {@link StateBasedGame} state — mirroring Slick's single-threaded input
 * model.</p>
 *
 * <p>Key values produced by {@link #toSlickKey} match the real Slick
 * {@code Input.KEY_*} constants, so game code comparing against them works
 * unchanged.</p>
 */
public class AppGameContainer extends GameContainer {

    private final Game game;

    private int width = 800;
    private int height = 600;
    private boolean fullscreen;
    private int targetFrameRate = 60;
    private boolean showFPS;

    private volatile boolean running;

    public AppGameContainer(Game game) throws SlickException {
        this.game = game;
    }

    public void setDisplayMode(int width, int height, boolean fullscreen) {
        this.width = width;
        this.height = height;
        this.fullscreen = fullscreen;
    }

    public void setTargetFrameRate(int fps) {
        this.targetFrameRate = fps;
    }

    public void setShowFPS(boolean showFPS) {
        this.showFPS = showFPS;
    }

    public boolean isFullscreen() {
        return fullscreen;
    }

    public void setFullscreen(boolean fullscreen) {
        this.fullscreen = fullscreen;
    }

    public void setTitle(String title) {
        // Frame title is applied in start(); nothing else to do.
    }

    public void start() throws SlickException {
        final JFrame frame = new JFrame(game.getTitle());
        frame.setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
        frame.setResizable(false);

        final Canvas canvas = new Canvas();
        canvas.setFocusable(true);
        canvas.setPreferredSize(new Dimension(width, height));
        frame.add(canvas, BorderLayout.CENTER);
        frame.pack();

        installInputListeners(canvas);

        frame.addWindowListener(new WindowAdapter() {
            @Override
            public void windowClosing(WindowEvent e) {
                running = false;
            }
        });

        frame.setVisible(true);
        canvas.requestFocusInWindow();

        // Draw through the canvas's own graphics context: under CheerpJ the
        // Canvas is backed by a DOM canvas whose 2D context receives the
        // pixels directly, and BufferStrategy double buffering is not needed.
        final java.awt.Graphics drawGraphics = canvas.getGraphics();
        if (drawGraphics == null) {
            throw new SlickException("canvas.getGraphics() returned null");
        }
        // Atomic frame presentation: each frame is rendered into an offscreen
        // back buffer and blitted to the canvas in ONE drawImage operation, so
        // the display never shows a partially drawn (torn) frame. Without this,
        // CheerpJ's canvas can be composited mid-frame and assets flicker.
        final java.awt.image.BufferedImage backBuffer = new java.awt.image.BufferedImage(
                width, height, java.awt.image.BufferedImage.TYPE_INT_RGB);

        game.init(this);

        running = true;
        long lastTime = System.currentTimeMillis();
        final long frameTime = targetFrameRate > 0 ? 1000L / targetFrameRate : 0;
        int frameCount = 0;

        while (running) {
            long frameStart = System.currentTimeMillis();
            frameCount++;

            drainInputEvents();

            int delta = (int) (frameStart - lastTime);
            lastTime = frameStart;
            if (delta > 100) {
                delta = 100;
            }
            if (delta < 0) {
                delta = 0;
            }

            game.update(this, delta);

            // Render the whole frame offscreen, then present it with one
            // atomic drawImage (see backBuffer above).
            java.awt.Graphics2D back = backBuffer.createGraphics();
            back.setColor(java.awt.Color.BLACK);
            back.fillRect(0, 0, width, height);
            Graphics g = new Graphics(back);
            Graphics.currentGraphics = g;
            game.render(this, g);
            back.dispose();
            drawGraphics.drawImage(backBuffer, 0, 0, null);

            if (frameTime > 0) {
                long elapsed = System.currentTimeMillis() - frameStart;
                long sleep = frameTime - elapsed;
                if (sleep > 0) {
                    try {
                        Thread.sleep(sleep);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }
    }

    // --- Input translation -------------------------------------------------

    private void installInputListeners(final Canvas canvas) {
        canvas.addKeyListener(new KeyAdapter() {
            @Override
            public void keyPressed(KeyEvent e) {
                int key = toSlickKey(e.getKeyCode());
                Input.setKeyDown(key, true);
                Input.enqueue(new Object[]{Input.EVT_KEY_PRESSED, key, e.getKeyChar()});
            }

            @Override
            public void keyReleased(KeyEvent e) {
                int key = toSlickKey(e.getKeyCode());
                Input.setKeyDown(key, false);
                Input.enqueue(new Object[]{Input.EVT_KEY_RELEASED, key, e.getKeyChar()});
            }
        });

        canvas.addMouseListener(new MouseAdapter() {
            @Override
            public void mousePressed(MouseEvent e) {
                int button = toSlickButton(e.getButton());
                Input.setMouseButtonDown(button, true);
                Input.enqueue(new Object[]{Input.EVT_MOUSE_PRESSED, button, e.getX(), e.getY()});
            }

            @Override
            public void mouseReleased(MouseEvent e) {
                int button = toSlickButton(e.getButton());
                Input.setMouseButtonDown(button, false);
                Input.enqueue(new Object[]{Input.EVT_MOUSE_RELEASED, button, e.getX(), e.getY()});
            }

            @Override
            public void mouseClicked(MouseEvent e) {
                Input.enqueue(new Object[]{Input.EVT_MOUSE_CLICKED,
                        toSlickButton(e.getButton()), e.getX(), e.getY(), e.getClickCount()});
            }
        });

        canvas.addMouseMotionListener(new java.awt.event.MouseMotionAdapter() {
            @Override
            public void mouseMoved(MouseEvent e) {
                Input.setMousePosition(e.getX(), e.getY());
                Input.enqueue(new Object[]{Input.EVT_MOUSE_MOVED, e.getX(), e.getY(), 0, 0});
            }

            @Override
            public void mouseDragged(MouseEvent e) {
                Input.setMousePosition(e.getX(), e.getY());
                Input.enqueue(new Object[]{Input.EVT_MOUSE_DRAGGED, e.getX(), e.getY(), 0, 0});
            }
        });
    }

    private void drainInputEvents() {
        Object[] ev;
        while ((ev = Input.EVENT_QUEUE.poll()) != null) {
            dispatchEvent(ev);
        }
    }

    private void dispatchEvent(Object[] ev) {
        GameState current = currentState();
        if (current == null) {
            return;
        }
        int type = (Integer) ev[0];
        switch (type) {
            case Input.EVT_KEY_PRESSED:
                current.keyPressed((Integer) ev[1], (Character) ev[2]);
                break;
            case Input.EVT_KEY_RELEASED:
                current.keyReleased((Integer) ev[1], (Character) ev[2]);
                break;
            case Input.EVT_MOUSE_PRESSED:
                current.mousePressed((Integer) ev[1], (Integer) ev[2], (Integer) ev[3]);
                break;
            case Input.EVT_MOUSE_RELEASED:
                current.mouseReleased((Integer) ev[1], (Integer) ev[2], (Integer) ev[3]);
                break;
            case Input.EVT_MOUSE_CLICKED:
                current.mouseClicked((Integer) ev[1], (Integer) ev[2], (Integer) ev[3], (Integer) ev[4]);
                break;
            case Input.EVT_MOUSE_MOVED:
                current.mouseMoved((Integer) ev[1], (Integer) ev[2], 0, 0);
                break;
            case Input.EVT_MOUSE_DRAGGED:
                current.mouseDragged((Integer) ev[1], (Integer) ev[2], 0, 0);
                break;
            case Input.EVT_MOUSE_WHEEL:
                current.mouseWheelMoved((Integer) ev[1]);
                break;
            default:
                break;
        }
    }

    private GameState currentState() {
        if (game instanceof StateBasedGame) {
            StateBasedGame sbg = (StateBasedGame) game;
            return sbg.getState(sbg.getCurrentStateID());
        }
        return null;
    }

    /**
     * Maps AWT key codes onto the real Slick Input.KEY_* values.
     * Unknown keys map to -1 (never matches a game key check).
     */
    static int toSlickKey(int keyCode) {
        switch (keyCode) {
            case KeyEvent.VK_ESCAPE:
                return Input.KEY_ESCAPE;
            case KeyEvent.VK_0:
                return Input.KEY_0;
            case KeyEvent.VK_1:
                return Input.KEY_1;
            case KeyEvent.VK_2:
                return Input.KEY_2;
            case KeyEvent.VK_3:
                return Input.KEY_3;
            case KeyEvent.VK_4:
                return Input.KEY_4;
            case KeyEvent.VK_5:
                return Input.KEY_5;
            case KeyEvent.VK_6:
                return Input.KEY_6;
            case KeyEvent.VK_7:
                return Input.KEY_7;
            case KeyEvent.VK_8:
                return Input.KEY_8;
            case KeyEvent.VK_9:
                return Input.KEY_9;
            case KeyEvent.VK_W:
                return Input.KEY_W;
            case KeyEvent.VK_ENTER:
                return Input.KEY_ENTER;
            case KeyEvent.VK_A:
                return Input.KEY_A;
            case KeyEvent.VK_S:
                return Input.KEY_S;
            case KeyEvent.VK_D:
                return Input.KEY_D;
            case KeyEvent.VK_SPACE:
                return Input.KEY_SPACE;
            case KeyEvent.VK_UP:
                return Input.KEY_UP;
            case KeyEvent.VK_DOWN:
                return Input.KEY_DOWN;
            case KeyEvent.VK_LEFT:
                return Input.KEY_LEFT;
            case KeyEvent.VK_RIGHT:
                return Input.KEY_RIGHT;
            default:
                return -1;
        }
    }

    /** Maps AWT mouse buttons onto Slick MOUSE_* values. */
    static int toSlickButton(int awtButton) {
        switch (awtButton) {
            case MouseEvent.BUTTON1:
                return Input.MOUSE_LEFT_BUTTON;
            case MouseEvent.BUTTON3:
                return Input.MOUSE_RIGHT_BUTTON;
            case MouseEvent.BUTTON2:
                return Input.MOUSE_MIDDLE_BUTTON;
            default:
                return awtButton;
        }
    }
}