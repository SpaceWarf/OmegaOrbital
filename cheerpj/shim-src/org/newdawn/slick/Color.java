package org.newdawn.slick;

/**
 * Browser shim replacement for Slick2D's Color.
 * Only the constants and constructors the game uses are provided,
 * plus a bridge to java.awt.Color for rendering.
 */
public class Color {

    public static final Color black = new Color(0, 0, 0);
    public static final Color white = new Color(255, 255, 255);
    public static final Color red = new Color(255, 0, 0);
    public static final Color green = new Color(0, 255, 0);
    public static final Color blue = new Color(0, 0, 255);
    public static final Color yellow = new Color(255, 255, 0);
    public static final Color cyan = new Color(0, 255, 255);
    public static final Color magenta = new Color(255, 0, 255);
    public static final Color orange = new Color(255, 128, 0);
    public static final Color gray = new Color(128, 128, 128);
    public static final Color lightGray = new Color(192, 192, 192);
    public static final Color darkGray = new Color(64, 64, 64);
    public static final Color pink = new Color(255, 175, 175);

    private final int r;
    private final int g;
    private final int b;
    private final int a;

    public Color(int r, int g, int b) {
        this(r, g, b, 255);
    }

    public Color(int r, int g, int b, int a) {
        this.r = clamp(r);
        this.g = clamp(g);
        this.b = clamp(b);
        this.a = clamp(a);
    }

    public Color(int rgb) {
        this((rgb >> 16) & 0xFF, (rgb >> 8) & 0xFF, rgb & 0xFF, (rgb >> 24) & 0xFF);
    }

    public Color(float r, float g, float b) {
        this(toByte(r), toByte(g), toByte(b), 255);
    }

    public Color(float r, float g, float b, float a) {
        this(toByte(r), toByte(g), toByte(b), toByte(a));
    }

    public Color(String name) {
        java.awt.Color awt = java.awt.Color.decode(name);
        this.r = awt.getRed();
        this.g = awt.getGreen();
        this.b = awt.getBlue();
        this.a = awt.getAlpha();
    }

    public java.awt.Color toAWT() {
        return new java.awt.Color(r, g, b, a);
    }

    public int getRed() {
        return r;
    }

    public int getGreen() {
        return g;
    }

    public int getBlue() {
        return b;
    }

    public int getAlpha() {
        return a;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (!(obj instanceof Color)) {
            return false;
        }
        Color other = (Color) obj;
        return r == other.r && g == other.g && b == other.b && a == other.a;
    }

    @Override
    public int hashCode() {
        return (a << 24) | (r << 16) | (g << 8) | b;
    }

    @Override
    public String toString() {
        return "Color[" + r + "," + g + "," + b + "," + a + "]";
    }

    private static int clamp(int v) {
        return v < 0 ? 0 : (v > 255 ? 255 : v);
    }

    private static int toByte(float v) {
        int i = Math.round(v * 255);
        return clamp(i);
    }
}