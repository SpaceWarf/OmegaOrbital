package org.newdawn.slick.geom;

/**
 * Browser shim replacement for Slick2D's Shape.
 *
 * <p>Provides the geometry surface the game uses: {@code getX}/{@code getY},
 * {@code contains(float, float)} (ray-casting point-in-polygon), and
 * {@code intersects(Shape)} (edge-intersection + containment). {@code
 * setX}/{@code setY} shift the points array by the delta, exactly like the
 * real Slick Shape — the game relies on this to move the ship's Polygon
 * hitbox ({@code Vaisseau.java:450}).</p>
 */
public abstract class Shape implements java.io.Serializable {

    private static final long serialVersionUID = 1L;

    protected float[] points;
    protected float x;
    protected float y;

    public Shape() {
        points = new float[0];
    }

    protected abstract void createPoints();

    public float getX() {
        return x;
    }

    public float getY() {
        return y;
    }

    /** Shifts all points (and the origin) by the delta — matches real Slick. */
    public void setX(float x) {
        if (x != this.x) {
            float diff = x - this.x;
            this.x = x;
            if (points == null || points.length == 0) {
                createPoints();
            }
            for (int i = 0; i < points.length; i += 2) {
                points[i] += diff;
            }
        }
    }

    /** Shifts all points (and the origin) by the delta — matches real Slick. */
    public void setY(float y) {
        if (y != this.y) {
            float diff = y - this.y;
            this.y = y;
            if (points == null || points.length == 0) {
                createPoints();
            }
            for (int i = 1; i < points.length; i += 2) {
                points[i] += diff;
            }
        }
    }

    public void setLocation(float x, float y) {
        setX(x);
        setY(y);
    }

    public float[] getPoints() {
        return points;
    }

    public int getPointCount() {
        return points == null ? 0 : points.length / 2;
    }

    /** Ray-casting point-in-polygon test over the points array. */
    public boolean contains(float px, float py) {
        if (points == null || points.length < 6) {
            return false;
        }
        boolean inside = false;
        int n = points.length / 2;
        for (int i = 0, j = n - 1; i < n; j = i++) {
            float xi = points[i * 2];
            float yi = points[i * 2 + 1];
            float xj = points[j * 2];
            float yj = points[j * 2 + 1];
            if (((yi > py) != (yj > py))
                    && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
                inside = !inside;
            }
        }
        return inside;
    }

    /** Edge-intersection + containment test against another shape. */
    public boolean intersects(Shape other) {
        if (other == null) {
            return false;
        }
        float[] a = this.points;
        float[] b = other.getPoints();
        if (a == null || b == null || a.length < 6 || b.length < 6) {
            return false;
        }
        int na = a.length / 2;
        int nb = b.length / 2;
        // containment: any vertex of one shape inside the other
        for (int i = 0; i < nb; i++) {
            if (contains(b[i * 2], b[i * 2 + 1])) {
                return true;
            }
        }
        for (int i = 0; i < na; i++) {
            if (other.contains(a[i * 2], a[i * 2 + 1])) {
                return true;
            }
        }
        // edge-edge intersection
        for (int i = 0; i < na; i++) {
            float ax1 = a[i * 2];
            float ay1 = a[i * 2 + 1];
            float ax2 = a[((i + 1) % na) * 2];
            float ay2 = a[((i + 1) % na) * 2 + 1];
            for (int j = 0; j < nb; j++) {
                float bx1 = b[j * 2];
                float by1 = b[j * 2 + 1];
                float bx2 = b[((j + 1) % nb) * 2];
                float by2 = b[((j + 1) % nb) * 2 + 1];
                if (segmentsIntersect(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2)) {
                    return true;
                }
            }
        }
        return false;
    }

    private static float cross(float ax, float ay, float bx, float by, float px, float py) {
        return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    }

    private static boolean segmentsIntersect(float x1, float y1, float x2, float y2,
                                             float x3, float y3, float x4, float y4) {
        float d1 = cross(x3, y3, x4, y4, x1, y1);
        float d2 = cross(x3, y3, x4, y4, x2, y2);
        float d3 = cross(x1, y1, x2, y2, x3, y3);
        float d4 = cross(x1, y1, x2, y2, x4, y4);
        return (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))
                && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)));
    }

    @Override
    public String toString() {
        return getClass().getSimpleName() + "[x=" + x + ", y=" + y + "]";
    }
}