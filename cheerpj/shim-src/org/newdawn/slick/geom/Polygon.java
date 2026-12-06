package org.newdawn.slick.geom;

/**
 * Browser shim replacement for Slick2D's Polygon.
 *
 * <p>Points are absolute (x, y pairs). {@code setX}/{@code setY} inherit
 * Shape's point-shifting behaviour, which the game uses to move the ship's
 * hitbox ({@code Vaisseau.java:450-451}).</p>
 */
public class Polygon extends Shape {

    private static final long serialVersionUID = 1L;

    public Polygon() {
        points = new float[0];
    }

    public Polygon(float[] points) {
        if (points == null) {
            this.points = new float[0];
        } else {
            this.points = points.clone();
        }
    }

    @Override
    protected void createPoints() {
        // Points are supplied via the constructor; nothing to regenerate.
    }

    public void addPoint(float x, float y) {
        float[] old = this.points;
        this.points = new float[old.length + 2];
        System.arraycopy(old, 0, this.points, 0, old.length);
        this.points[old.length] = x;
        this.points[old.length + 1] = y;
    }

    public Polygon copy() {
        return new Polygon(points.clone());
    }

    @Override
    public String toString() {
        return "Polygon[" + points.length / 2 + " points]";
    }
}