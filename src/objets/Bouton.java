package objets;


import org.newdawn.slick.Image;
import org.newdawn.slick.geom.Rectangle;


public class Bouton implements Affichable{

    private final Image img;
    private int posX;
    private int posY;

    private Rectangle hitbox;

    /**
     *
     * @param img l'image des bouton
     */
    public Bouton(Image img) {

        this.img = img;
    }

    /**
     *
     * @param x position en x 
     * @param y position en y
     */
    public void render(int x, int y) {
        img.draw(x, y);
     
    }

    /**
     * render l'image à l'écran
     */
    @Override
    public void render() {
        img.draw(posX, posY);
       
    }

    /**
     *
     * @return le hitbox du bouton
     */
    public Rectangle getHitbox() {
        return hitbox;
    }

    /**
     *
     * @param hitbox set le hitbox du bouton 
     */
    public void setHitbox(Rectangle hitbox) {
        this.hitbox = hitbox;
        posX = (int)hitbox.getX();
        posY = (int)hitbox.getY();
    }

    /**
     *
     * @param t le temps depuis le dernier frame
     */
    @Override
    public void update(int t){
        
    }

    /**
     *
     * @return le to string pour avoir l'information de l'image
     */
    @Override
    public String toString() {

        return img.toString();
    }

}
