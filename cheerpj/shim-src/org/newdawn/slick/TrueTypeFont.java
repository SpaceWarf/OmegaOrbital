package org.newdawn.slick;

import java.awt.FontMetrics;
import java.awt.image.BufferedImage;

/**
 * Browser shim replacement for Slick2D's TrueTypeFont.
 *
 * <p>Real Slick rasterizes glyphs through OpenGL; here text is drawn with
 * Java2D onto whatever Graphics2D context is current (see
 * {@link Graphics#currentGraphics}). The game constructs this font in
 * {@code Piece} and passes it to {@code Graphics.setFont}, so
 * {@link #drawString} must render through the current frame's context.</p>
 */
public class TrueTypeFont implements Font {

    private final java.awt.Font awtFont;

    /** Scratch context used only for font metrics. */
    private static final java.awt.Graphics METRICS = createMetricsGraphics();

    private static java.awt.Graphics createMetricsGraphics() {
        BufferedImage bi = new BufferedImage(1, 1, BufferedImage.TYPE_INT_ARGB);
        return bi.createGraphics();
    }

    public TrueTypeFont(java.awt.Font font, boolean antiAlias) {
        this.awtFont = font;
    }

    public TrueTypeFont(java.awt.Font font, boolean antiAlias, char[] map) {
        this(font, antiAlias);
    }

    public int getWidth(String text) {
        FontMetrics fm = METRICS.getFontMetrics(awtFont);
        return fm.stringWidth(text);
    }

    public int getHeight() {
        return METRICS.getFontMetrics(awtFont).getHeight();
    }

    public int getHeight(String text) {
        return METRICS.getFontMetrics(awtFont).getHeight();
    }

    public int getLineHeight() {
        return METRICS.getFontMetrics(awtFont).getHeight();
    }

    public void drawString(float x, float y, String text) {
        drawString(x, y, text, Color.white);
    }

    public void drawString(float x, float y, String text, Color color) {
        Graphics current = Graphics.currentGraphics;
        if (current == null) {
            return;
        }
        java.awt.Graphics g = current.awtGraphics();
        g.setFont(awtFont);
        g.setColor(color == null ? Color.white.toAWT() : color.toAWT());
        // Real Slick places the TOP of the glyph cell at y (its drawQuad spans
        // y .. y + charHeight); AWT places the BASELINE at y. Shifting by the
        // ascent makes browser text land where the desktop build puts it.
        int ascent = METRICS.getFontMetrics(awtFont).getAscent();
        g.drawString(text, (int) Math.round(x), (int) Math.round(y) + ascent);
    }

    public void drawString(float x, float y, String text, Color color, int ha, int va) {
        drawString(x, y, text, color);
    }
}