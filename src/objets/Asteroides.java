package objets;


import niveaux.Niveau;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;

/**
 *
 * @author Renaud
 */
public class Asteroides implements Affichable {

    private final Vector2f vectPos, vectSpeed;
    private final Image imgAsteroide;
    private Rectangle hitbox;
    private boolean detruit;

    /**
     *
     * @param pos la position de l'astéroide
     * @param speed la vitesse de l'astéroide
     * @param niveauActuel le niveau actuel pour avoir le bon astéroide pour chaque niveau
     * @throws SlickException
     * 
     */
    public Asteroides(Vector2f pos, Vector2f speed, Niveau niveauActuel) throws SlickException {
        this.vectPos = pos;
        this.vectSpeed = speed;
        imgAsteroide = niveauActuel.getAsteroides();
        detruit = false;
    }

    /**
     *
     * @param t temps depuis le dernier frame
     */
    @Override
    public void update(int t) {

        Vector2f realSpeed = vectSpeed.copy();
        realSpeed.scale((t / 1000.0f));
        vectPos.add(realSpeed);

        updateHitboxes();

    }

    /**
     * render l'image à l'écran
     */
    @Override
    public void render() {
       
        imgAsteroide.draw(vectPos.getX(), vectPos.getY());

    }

    /**
     *
     * @return si l,astéroide a été détruit
     */
    public boolean isDetruit() {
        return detruit;
    }

    /**
     *
     * @param detruit set le statut de l'astéroide
     */
    public void setDetruit(boolean detruit) {
        this.detruit = detruit;
    }

    /**
     *
     * @return le vector position
     */
    public Vector2f getVectPos() {
        return vectPos;
    }

    /**
     *
     * @return le hitbox de l'astéroide
     */
    public Rectangle getHitbox() {
        return hitbox;
    }

    /**
     *
     * @param hitbox set le hitbox de l'astéroide
     */
    public void setHitbox(Rectangle hitbox) {
        this.hitbox = hitbox;
    }

    /**
     *
     * @return la grandeur de l'astéroide
     */
    public int getHeight() {

        return imgAsteroide.getHeight();
    }

    /**
     *
     * @return la largeur de l'astéroide
     */
    public int getWidth() {

        return imgAsteroide.getWidth();
    }

    private void updateHitboxes() {
        setHitbox(new Rectangle((int) getVectPos().x, (int) getVectPos().y, getWidth(), getHeight()));
    }

}
