package org.newdawn.slick;

import java.awt.image.BufferedImage;
import java.io.File;
import java.io.InputStream;
import javax.imageio.ImageIO;

/**
 * Browser shim replacement for Slick2D's Image.
 *
 * <p>Loads via {@code ImageIO} with a robust path resolution order so the
 * same game code works on desktop (relative paths) and under CheerpJ
 * (where {@code /app} is a read-only HTTP mount of the served web root
 * and the working directory is not guaranteed):</p>
 * <ol>
 *   <li>the path as given (relative to the working directory)</li>
 *   <li>{@code /app/} + path</li>
 *   <li>{@code /files/} + path</li>
 *   <li>classpath resource {@code /} + path</li>
 * </ol>
 *
 * <p>{@link #draw} renders onto the "current" {@link Graphics} context,
 * mirroring how real Slick images draw into the active GL context. This is
 * required because {@code Bouton.render()} and {@code Piece.render()} call
 * {@code img.draw(x, y)} directly, outside any {@code Graphics} parameter.</p>
 */
public class Image {

    /** Package-private: Graphics/TrueTypeFont in this package render it. */
    final BufferedImage image;

    private final int width;
    private final int height;

    /** True when running under CheerpJ (the /app virtual-FS mount exists). */
    private static final boolean BROWSER = isBrowser();

    private static boolean isBrowser() {
        try {
            return new File("/app").isDirectory();
        } catch (Throwable t) {
            return false;
        }
    }

    /**
     * CheerpJ 5.0's emulated JRE hangs inside {@code ImageIO.read} for JPEG
     * data (the bytes transfer fine; the decode never returns), and GIF
     * decoding is unverified. PNG decoding works, so the browser build ships
     * PNG siblings of every JPEG/GIF (see {@code AssetConverter}) and maps
     * those extensions onto them here. Desktop is untouched: the shim is not
     * used there at all.
     */
    private static String browserMap(String ref) {
        if (!BROWSER) {
            return ref;
        }
        String lower = ref.toLowerCase(java.util.Locale.ROOT);
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".gif")) {
            int dot = ref.lastIndexOf('.');
            return ref.substring(0, dot) + ".png";
        }
        return ref;
    }

    public Image(String ref) throws SlickException {
        BufferedImage img = load(browserMap(ref));
        if (img == null) {
            throw new SlickException("Failed to load image: " + ref);
        }
        this.image = img;
        this.width = img.getWidth();
        this.height = img.getHeight();
    }

    private static BufferedImage load(String ref) {
        BufferedImage img = readFile(new File(ref));
        if (img != null) {
            return img;
        }
        img = readFile(new File("/app/" + ref));
        if (img != null) {
            return img;
        }
        img = readFile(new File("/files/" + ref));
        if (img != null) {
            return img;
        }
        try {
            InputStream in = Image.class.getResourceAsStream("/" + ref);
            if (in != null) {
                try {
                    return ImageIO.read(in);
                } finally {
                    in.close();
                }
            }
        } catch (Exception ignored) {
            // fall through
        }
        return null;
    }

    private static BufferedImage readFile(File file) {
        try {
            if (file.exists() && file.canRead()) {
                // Read the bytes first, then decode from the array: under
                // CheerpJ the File-based ImageIO.read path is fine for PNG/GIF,
                // but going through a byte[] keeps the decode off the virtual
                // FS stream and costs nothing on desktop.
                byte[] data = readAllBytes(file);
                return ImageIO.read(new java.io.ByteArrayInputStream(data));
            }
        } catch (Exception ignored) {
            // fall through
        }
        return null;
    }

    private static byte[] readAllBytes(File file) throws java.io.IOException {
        java.io.InputStream in = new java.io.FileInputStream(file);
        try {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
            return out.toByteArray();
        } finally {
            in.close();
        }
    }

    public void draw(float x, float y) {
        Graphics current = Graphics.currentGraphics;
        if (current == null || image == null) {
            return;
        }
        current.awtGraphics().drawImage(image, (int) Math.round(x), (int) Math.round(y), null);
    }

    /**
     * Real Slick: {@code draw(x, y, scale)} draws the whole image scaled by
     * {@code scale} at (x, y) — bytecode delegates to
     * {@code draw(x, y, width * scale, height * scale)}.
     */
    public void draw(float x, float y, float scale) {
        draw(x, y, width * scale, height * scale);
    }

    /**
     * Real Slick: {@code draw(x, y, w, h)} scales the whole image to w×h
     * at (x, y) (bytecode: translate(x, y) + drawEmbedded(0, 0, w, h)).
     */
    public void draw(float x, float y, float w, float h) {
        Graphics current = Graphics.currentGraphics;
        if (current == null || image == null) {
            return;
        }
        // NOTE: the 5-arg java.awt.Graphics.drawImage(Image, x, y, w, h, obs)
        // overload takes the DESTINATION WIDTH/HEIGHT in args 3/4 (not a
        // bottom-right corner) — passing (x+w, y+h) here made every scaled
        // draw come out sized (x+w)x(y+h), which is what tore the ship apart.
        current.awtGraphics().drawImage(image,
                (int) Math.round(x), (int) Math.round(y),
                (int) Math.round(w), (int) Math.round(h), null);
    }

    /**
     * Real Slick: {@code draw(x1, y1, x2, y2, sx, sy, sw, sh)} draws the
     * source rectangle whose top-left is (sx, sy) and bottom-right is
     * (sw, sh) into the dest rectangle whose top-left is (x1, y1) and
     * bottom-right is (x2, y2). All four pairs are corner coordinates —
     * this is what {@code Background}'s scrolling calls rely on.
     */
    public void draw(float x1, float y1, float x2, float y2,
                     float sx, float sy, float sw, float sh) {
        Graphics current = Graphics.currentGraphics;
        if (current == null || image == null) {
            return;
        }
        int dx1 = (int) Math.round(x1);
        int dy1 = (int) Math.round(y1);
        int dx2 = (int) Math.round(x2);
        int dy2 = (int) Math.round(y2);
        int ix = (int) Math.round(sx);
        int iy = (int) Math.round(sy);
        // AWT's 9-arg drawImage(Image, x1, y1, x2, y2, sx, sy, dx, dy, obs)
        // takes the SOURCE rectangle as corner coordinates: top-left (sx, sy)
        // and bottom-right (dx, dy). The game passes (sw, sh) as the source
        // bottom-right, so forward them unchanged.
        current.awtGraphics().drawImage(image, dx1, dy1, dx2, dy2,
                ix, iy,
                (int) Math.round(sw), (int) Math.round(sh), null);
    }

    public int getWidth() {
        return width;
    }

    public int getHeight() {
        return height;
    }

    public float getScaleX() {
        return 1f;
    }

    public float getScaleY() {
        return 1f;
    }
}