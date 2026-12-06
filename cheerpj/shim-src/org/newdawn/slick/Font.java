package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's Font interface.
 * Mirrors the real interface signatures exactly.
 */
public interface Font {

    int getWidth(String text);

    int getHeight(String text);

    int getLineHeight();

    void drawString(float x, float y, String text);

    void drawString(float x, float y, String text, Color color);

    void drawString(float x, float y, String text, Color color, int ha, int va);
}