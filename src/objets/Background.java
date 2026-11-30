package objets;

import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;


public class Background implements Affichable {

    private final int HEIGHT = 800, WIDTH = 550;
    private int counter, time;
    private float spaceCote;

    private final Image imgBackground;

    /**
     *
     * @throws SlickException
     */
    public Background() throws SlickException {
        imgBackground = ImageFiles.getGameBackground();
        counter = 0;
        time = 0;
        spaceCote = 0;
    }

    /**
     * render le background defilant
     */
    @Override
    public void render() {
        imgBackground.draw(WIDTH - spaceCote, 0, WIDTH, counter, 0, HEIGHT - counter, spaceCote, HEIGHT);
        imgBackground.draw(0, 0, WIDTH - spaceCote, counter, spaceCote, HEIGHT - counter, WIDTH, HEIGHT);
        imgBackground.draw(WIDTH - spaceCote, counter, WIDTH, HEIGHT, 0, 0, spaceCote, HEIGHT - counter);
        imgBackground.draw(0, counter, WIDTH - spaceCote, HEIGHT, spaceCote, 0, WIDTH, HEIGHT - counter);
    }

    /**
     *
     * @param t temps depuis le dernier frame
     */
    @Override
    public void update(int t) {

        time++;
        if (time % 3 == 0) {
            counter++;
        }
        counter = counter % HEIGHT;
    }

    /**
     *
     * @param speed la vitesse de défilement
     */
    public void bougeCote(float speed) {

        spaceCote += speed / 8;

        if (spaceCote < 0) {
            spaceCote += WIDTH;
        } else {
            spaceCote = spaceCote % WIDTH;
        }

    }

}
