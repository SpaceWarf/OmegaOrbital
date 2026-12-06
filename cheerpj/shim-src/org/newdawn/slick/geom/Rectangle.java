package org.newdawn.slick.geom;

/**
 * Browser shim replacement for Slick2D's Rectangle.
 */
public class Rectangle extends Shape {

    private static final long serialVersionUID = 1L;

    protected float width;
    protected float height;

    public Rectangle(float x, float y, float width, float height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        createPoints();
    }

    @Override
    protected void createPoints() {
        points = new float[]{x, y, x + width, y, x + width, y + height, x, y + height};
    }

    @Override
    public boolean contains(float px, float py) {
        return px >= x && px < x + width && py >= y && py < y + height;
    }

    @Override
    public boolean intersects(Shape other) {
        if (other instanceof Rectangle) {
            Rectangle r = (Rectangle) other;
            return x < r.x + r.width && r.x < x + width
                    && y < r.y + r.height && r.y < y + height;
        }
        return super.intersects(other);
    }

    public float getWidth() {
        return width;
    }

    public float getHeight() {
        return height;
    }

    public void setBounds(float x, float y, float width, float height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        createPoints();
    }

    public void setSize(float width, float height) {
        this.width = width;
        this.height = height;
        createPoints();
    }

    @Override
    public String toString() {
        return "Rectangle[x=" + x + ", y=" + y + ", w=" + width + ", h=" + height + "]";
    }
}