package objets;


import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;

public class FuelTankPowerUp implements Affichable {

    private final Vector2f vectPos, vectSpeed;
    private final Image imgFuelTank;
    private Rectangle hitbox;
    private boolean detruit;

    /**
     *
     * @param pos position des fuel tanks
     * @param speed vitesse des fuel tanks
     * @throws SlickException
     */
    public FuelTankPowerUp(Vector2f pos, Vector2f speed) throws SlickException {
        this.vectPos = pos;
        this.vectSpeed = speed;
        detruit = false;
        imgFuelTank=ImageFiles.getFuelTank();
    }

    /**
     *
     * @param t temps depuis le dernier frame
     * update ce qui apparait à l'écran
     */
    @Override
    public void update(int t) {

        Vector2f realSpeed = vectSpeed.copy();
        realSpeed.scale((t / 1000.0f));
        vectPos.add(realSpeed);
        updateHitboxes();

    }

    /**
     * render les images à l'écran
     */
    @Override
    public void render() {
       
        imgFuelTank.draw(vectPos.getX(), vectPos.getY());

    }

    /**
     *
     * @return si le fueltank est détruit
     */
    public boolean isDetruit() {
        return detruit;
    }

    /**
     *
     * @param detruit set si la fuel tank est detruit
     */
    public void setDetruit(boolean detruit) {
        this.detruit = detruit;
    }

    /**
     *
     * @return le vecteur position
     */
    public Vector2f getVectPos() {
        return vectPos;
    }

    /**
     *
     * @return le hit box des fueltanks
     */
    public Rectangle getHitbox() {
        return hitbox;
    }

    /**
     *
     * @param hitbox set le hitbox des fueltanks
     */
    public void setHitbox(Rectangle hitbox) {
        this.hitbox = hitbox;
    }

    /**
     *
     * @return la grandeur des fueltanks
     */
    public int getHeight() {

        return imgFuelTank.getHeight();
    }

    /**
     *
     * @return la largeur des fueltanks
     */
    public int getWidth() {

        return imgFuelTank.getWidth();
    }

    private void updateHitboxes() {
        setHitbox(new Rectangle((int) getVectPos().x, (int) getVectPos().y, getWidth(), getHeight()));
    }

}
