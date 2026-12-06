package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's Graphics.
 *
 * <p>Wraps the {@link java.awt.Graphics} of the frame's back buffer and
 * exposes exactly the drawing surface the game uses: {@code drawImage},
 * {@code drawLine}, {@code drawString}, {@code fillRect}, {@code setColor},
 * {@code setFont}. Like real Slick, {@link #drawString} delegates to the
 * current {@link Font} with the current color, and a static
 * {@link #currentGraphics} context lets bare {@code Image.draw}/{@code
 * TrueTypeFont.drawString} calls find the active frame's rendering context.</p>
 */
public class Graphics {

    /**
     * The graphics context of the frame currently being rendered.
     * Set by AppGameContainer before each {@code Game.render} call; used by
     * {@link Image#draw} and {@link TrueTypeFont#drawString} so that direct
     * image/font drawing (e.g. {@code Bouton.render}) lands on screen.
     */
    static Graphics currentGraphics;

    private final java.awt.Graphics awt;
    private Color currentColor = Color.white;
    private Font font;

    Graphics(java.awt.Graphics awt) {
        this.awt = awt;
        this.font = new TrueTypeFont(
                new java.awt.Font("SansSerif", java.awt.Font.PLAIN, 12), false);
    }

    /** Package-private accessor for same-package shim classes. */
    java.awt.Graphics awtGraphics() {
        return awt;
    }

    public void setColor(Color color) {
        currentColor = color == null ? Color.white : color;
    }

    public void setFont(Font font) {
        this.font = font == null
                ? new TrueTypeFont(new java.awt.Font("SansSerif", java.awt.Font.PLAIN, 12), false)
                : font;
    }

    public void resetFont() {
        setFont(null);
    }

    public void drawString(String text, float x, float y) {
        if (text == null) {
            return;
        }
        font.drawString(x, y, text, currentColor);
    }

    public void drawImage(Image img, float x, float y) {
        if (img == null || img.image == null) {
            return;
        }
        awt.drawImage(img.image, (int) Math.round(x), (int) Math.round(y), null);
    }

    public void drawLine(float x1, float y1, float x2, float y2) {
        awt.drawLine((int) Math.round(x1), (int) Math.round(y1),
                (int) Math.round(x2), (int) Math.round(y2));
    }

    public void fillRect(float x, float y, float w, float h) {
        awt.fillRect((int) Math.round(x), (int) Math.round(y),
                (int) Math.round(w), (int) Math.round(h));
    }

    public void drawRect(float x, float y, float w, float h) {
        awt.drawRect((int) Math.round(x), (int) Math.round(y),
                (int) Math.round(w), (int) Math.round(h));
    }
}