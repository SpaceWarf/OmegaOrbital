import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.Locale;
import javax.imageio.ImageIO;

/**
 * Converts raster assets that CheerpJ's emulated JRE cannot decode into PNG
 * siblings for the browser build.
 *
 * <p>CheerpJ 5.0's JRE hangs inside {@code ImageIO.read} for JPEG data
 * (verified empirically: the bytes transfer fine, the decode never returns),
 * and GIF decoding is unverified. PNG decoding works. This tool runs on the
 * desktop JDK — where ImageIO decodes everything — and writes PNG copies of
 * every {@code .jpg}/{@code .jpeg}/{@code .gif} under the source tree into
 * the destination tree, preserving relative paths. The browser shim maps
 * {@code .jpg}/{@code .jpeg}/{@code .gif} references onto the {@code .png}
 * siblings when running under CheerpJ.</p>
 *
 * <p>The game only ever loads these as static images (Slick {@code Image}),
 * so a first-frame PNG of an animated GIF is behaviourally equivalent.</p>
 *
 * <p>Usage: {@code java AssetConverter <srcAssetsDir> <destAssetsDir>}</p>
 */
public class AssetConverter {

    public static void main(String[] args) throws IOException {
        if (args.length != 2) {
            System.err.println("usage: AssetConverter <srcAssetsDir> <destAssetsDir>");
            System.exit(2);
        }
        final Path src = Paths.get(args[0]).toAbsolutePath().normalize();
        final Path dest = Paths.get(args[1]).toAbsolutePath().normalize();
        if (!Files.isDirectory(src)) {
            System.err.println("AssetConverter: source directory not found: " + src);
            System.exit(1);
        }

        final int[] converted = { 0 };
        Files.walkFileTree(src, new SimpleFileVisitor<Path>() {
            @Override
            public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                String name = file.getFileName().toString().toLowerCase(Locale.ROOT);
                if (name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".gif")) {
                    Path out = dest.resolve(src.relativize(file).resolveSibling(baseName(file) + ".png"));
                    Files.createDirectories(out.getParent());
                    BufferedImage img = ImageIO.read(file.toFile());
                    if (img == null) {
                        throw new IOException("AssetConverter: ImageIO could not read " + file);
                    }
                    if (!ImageIO.write(img, "png", out.toFile())) {
                        throw new IOException("AssetConverter: no PNG writer available for " + file);
                    }
                    converted[0]++;
                    System.out.println("AssetConverter: " + src.relativize(file) + " -> " + dest.relativize(out));
                }
                return FileVisitResult.CONTINUE;
            }
        });
        System.out.println("AssetConverter: " + converted[0] + " file(s) converted");
    }

    /** File name without its extension (case preserved). */
    private static String baseName(Path file) {
        String name = file.getFileName().toString();
        int dot = name.lastIndexOf('.');
        return dot <= 0 ? name : name.substring(0, dot);
    }
}