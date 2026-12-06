package objets;

import java.io.File;

/**
 * Environment-aware path resolution for the game's config files.
 *
 * <p>On the desktop build nothing changes: paths stay exactly as the original
 * game used them (relative to the working directory).</p>
 *
 * <p>Under CheerpJ the browser filesystem is different: {@code /app} is a
 * read-only HTTP mount of the served web root (where the seeded
 * {@code config/*.txt} files live) and {@code /files} is the only writable,
 * persistent location. So:</p>
 * <ul>
 *   <li>{@link #readPath} prefers the writable copy under {@code /files}
 *       (a leaderboard the player has appended to) and falls back to the
 *       read-only seed under {@code /app};</li>
 *   <li>{@link #writePath} always targets {@code /files}, creating parent
 *       directories as needed.</li>
 * </ul>
 */
public class WebPaths {

    private static final boolean WEB = detectWeb();

    private WebPaths() {
    }

    private static boolean detectWeb() {
        try {
            return new File("/app").isDirectory();
        } catch (SecurityException ex) {
            return false;
        }
    }

    public static boolean isWeb() {
        return WEB;
    }

    /**
     * Resolves a config-relative path (e.g. {@code "config/Leaderboard.txt"})
     * for reading. Desktop: unchanged relative path. CheerpJ: the persistent
     * {@code /files} copy when it exists, otherwise the read-only {@code /app}
     * seed.
     */
    public static String readPath(String rel) {
        if (!WEB) {
            return rel;
        }
        File inFiles = new File("/files/" + rel);
        if (inFiles.exists() && inFiles.canRead()) {
            return inFiles.getPath();
        }
        return "/app/" + rel;
    }

    /**
     * Resolves a config-relative path for writing. Desktop: unchanged relative
     * path. CheerpJ: always under the writable {@code /files} mount, creating
     * parent directories when needed.
     */
    public static String writePath(String rel) {
        if (!WEB) {
            return rel;
        }
        File file = new File("/files/" + rel);
        File parent = file.getParentFile();
        if (parent != null && !parent.isDirectory()) {
            parent.mkdirs();
        }
        return file.getPath();
    }
}
