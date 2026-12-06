package org.newdawn.slick.geom;

/**
 * Browser shim replacement for Slick2D's Vector2f.
 * Mirrors the real class's public API (public x/y fields plus the methods
 * the game and its creatures use).
 */
public class Vector2f implements java.io.Serializable {

    private static final long serialVersionUID = 1L;

    public float x;
    public float y;

    public Vector2f() {
    }

    public Vector2f(float[] values) {
        if (values != null && values.length > 0) {
            x = values[0];
        }
        if (values != null && values.length > 1) {
            y = values[1];
        }
    }

    public Vector2f(double theta) {
        x = (float) Math.cos(theta);
        y = (float) Math.sin(theta);
    }

    public Vector2f(Vector2f target) {
        if (target != null) {
            x = target.x;
            y = target.y;
        }
    }

    public Vector2f(float x, float y) {
        this.x = x;
        this.y = y;
    }

    public void set(Vector2f target) {
        if (target != null) {
            x = target.x;
            y = target.y;
        }
    }

    public Vector2f set(float x, float y) {
        this.x = x;
        this.y = y;
        return this;
    }

    public Vector2f set(float[] values) {
        if (values != null && values.length > 0) {
            x = values[0];
        }
        if (values != null && values.length > 1) {
            y = values[1];
        }
        return this;
    }

    public Vector2f add(Vector2f target) {
        x += target.x;
        y += target.y;
        return this;
    }

    public Vector2f add(double value) {
        x += value;
        y += value;
        return this;
    }

    public Vector2f sub(Vector2f target) {
        x -= target.x;
        y -= target.y;
        return this;
    }

    public Vector2f sub(double value) {
        x -= value;
        y -= value;
        return this;
    }

    public Vector2f scale(float scale) {
        x *= scale;
        y *= scale;
        return this;
    }

    public Vector2f normalise() {
        float length = length();
        if (length != 0) {
            x /= length;
            y /= length;
        }
        return this;
    }

    public Vector2f getNormal() {
        return new Vector2f(-y, x).normalise();
    }

    public Vector2f getPerpendicular() {
        return new Vector2f(-y, x);
    }

    public float length() {
        return (float) Math.sqrt(x * x + y * y);
    }

    public float lengthSquared() {
        return x * x + y * y;
    }

    public float distance(Vector2f target) {
        float dx = x - target.x;
        float dy = y - target.y;
        return (float) Math.sqrt(dx * dx + dy * dy);
    }

    public float distanceSquared(Vector2f target) {
        float dx = x - target.x;
        float dy = y - target.y;
        return dx * dx + dy * dy;
    }

    public float dot(Vector2f target) {
        return x * target.x + y * target.y;
    }

    public Vector2f negate() {
        return new Vector2f(-x, -y);
    }

    public Vector2f negateLocal() {
        x = -x;
        y = -y;
        return this;
    }

    public Vector2f copy() {
        return new Vector2f(x, y);
    }

    public float getX() {
        return x;
    }

    public float getY() {
        return y;
    }

    public void setTheta(double theta) {
        float length = length();
        x = (float) (length * Math.cos(theta));
        y = (float) (length * Math.sin(theta));
    }

    public double getTheta() {
        return Math.atan2(y, x);
    }

    public void projectOntoUnit(Vector2f target, Vector2f result) {
        if (target != null && result != null) {
            float d = dot(target) / target.lengthSquared();
            result.set(target.x * d, target.y * d);
        }
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (!(obj instanceof Vector2f)) {
            return false;
        }
        Vector2f other = (Vector2f) obj;
        return Float.floatToIntBits(x) == Float.floatToIntBits(other.x)
                && Float.floatToIntBits(y) == Float.floatToIntBits(other.y);
    }

    @Override
    public int hashCode() {
        int hash = 7;
        hash = 31 * hash + Float.floatToIntBits(x);
        hash = 31 * hash + Float.floatToIntBits(y);
        return hash;
    }

    @Override
    public String toString() {
        return "<" + x + ", " + y + ">";
    }
}