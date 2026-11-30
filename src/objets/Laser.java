package objets;


import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import pieces.Direction;


public class Laser implements Affichable {

    private Vector2f vectPos, vectSpeed;
    private Image imgProjectile;
    private Rectangle hitbox;
    private boolean detruit;
    private String couleur;
    /**
     *
     * @param pos position du laser
     * @param speed vitesse du laser
     * @param couleur du laser
     * @param dir direction du laser (haut ou bas )
     * @throws SlickException
     */
    public Laser(Vector2f pos, Vector2f speed, String couleur, Direction dir) throws SlickException {

        this.vectPos = pos;
        this.vectSpeed = speed;
        detruit = false;
        this.couleur = couleur;
        switch (couleur) {
            case "vert":
                if(dir==Direction.BAS||dir==Direction.HAUT){
                  imgProjectile = ImageFiles.getLaserVert();  
                }else{
                    imgProjectile = ImageFiles.getLaserVertCote();  
                }
                
                break;
            case "rouge":
                imgProjectile = ImageFiles.getLaserRouge();
                break;
        }
        updateHitboxes();
    }

    /**
     *
     */
    public Laser() {

        detruit = true;

    }

    /**
     *
     * @param t temps depuis le dernier frame
     * update les laser à l'écran
     */
    @Override
    public void update(int t) {

        Vector2f realSpeed = vectSpeed.copy();
        realSpeed.scale((t / 1000.0f));
        vectPos.add(realSpeed);
        updateHitboxes();
    }

    /**
     *
     * @return si le laser à toucher une cible ou quitter l'écran
     */
    public boolean isDetruit() {
        return detruit;
    }

    /**
     *
     * @param detruit set l'état du laser
     */
    public void setDetruit(boolean detruit) {
        this.detruit = detruit;
    }

    /**
     *
     * @return le vecteur positon du laser
     */
    public Vector2f getVectPos() {
        return vectPos;
    }

    /**
     *
     * @return le hitbox du laser
     */
    public Rectangle getHitbox() {
        return hitbox;
    }

    /**
     *
     * @param hitbox set le hitbox  du laser
     */
    public void setHitbox(Rectangle hitbox) {
        this.hitbox = hitbox;
    }

    /**
     *
     * @return la grandeur du laser
     */
    public int getHeight() {

        return imgProjectile.getHeight();
    }

    /**
     *
     * @return la largeur du laser
     */
    public int getWidth() {

        return imgProjectile.getWidth();
    }

    /**
     * render le laser à l'écran
     */
    @Override
    public void render() {
        imgProjectile.draw(vectPos.getX(), vectPos.getY());
    }

    private void updateHitboxes() {
        setHitbox(new Rectangle((int) getVectPos().x, (int) getVectPos().y, getWidth(), getHeight()));
    }

    /**
     * @return the couleur la couleur du laser
     */
    public String getCouleur() {
        return couleur;
    }

}
