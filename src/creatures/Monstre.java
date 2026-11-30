package creatures;

import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Niveau;
import objets.Affichable;
import objets.Laser;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import pieces.Direction;
import states.FenetreJeu;

public class Monstre implements Affichable {

    protected final Vector2f vectPos, vectSpeed;

    protected Image imgMonstre;
    protected int vie,
            fireRate,
            tempsEntreTirs;

    private Rectangle hitbox;
    private boolean detruit, playerKill;

    /**
     * @param pos position des monstres
     * @param speed vitesse des monstres
     * @param niveauActuel le niveau actuel dans lequel le monstre doit spawner
     * comme il y a des monstres different pour chaque niveau
     * @param fireRate cadence de tirs des monstres
     * @throws SlickException
     */
    public Monstre(Vector2f pos, Vector2f speed, int fireRate, Niveau niveauActuel) throws SlickException {

        this.vectPos = pos;
        this.vectSpeed = speed;
        this.fireRate = fireRate;
        tempsEntreTirs = fireRate;
        detruit = false;
        playerKill=false;
    }

    /**
     * chaque fois que la methode est appeler le monstre perd une vie
     * si la vie du montre atteint 0 il meure
     * @param couleurLaser couleur du laser
     */
    public void getsShot(String couleurLaser) {
        vie--;
        if (vie == 0) {
            setDetruit(true);
        }
        if(couleurLaser.equals("vert")){
            playerKill=true;
        }
    }

    /**
     *
     * @param t le nombre de temps depuis le dernier frame alors 1/144 de secondes
     * @param y meme chose que t
     * @param listeLasers liste des lasers
     * 
     * update tout ce qui a a l'écran 
     * position des monstre, laser des monstre et leurs hitboxes respectifs
     */
    public void update(int t, int y, List<Laser> listeLasers) {

        Vector2f realSpeed = vectSpeed.copy();

        vectPos.add(realSpeed.scale(t / 1000.0f));

        updateHitboxes();

        animerMonstre(listeLasers);

        tempsEntreTirs++;

        tirerLaser(listeLasers);

    }

    /**
     *
     * @param listeLasers liste des lasers
     * controle les tirs des lasers (couleurs, direction, position)
     */
    public void tirerLaser(List<Laser> listeLasers) {

        if (tempsEntreTirs > fireRate) {
            try {
                listeLasers.add(new Laser(new Vector2f(vectPos.x + getWidth() / 2, vectPos.y + getHeight() + 5), new Vector2f(0, 800), "rouge", Direction.BAS));

                tempsEntreTirs = 0;

            } catch (SlickException ex) {
                Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
            }
        }

    }

    /**
     * render le monstre à sa position
     */
    @Override
    public void render() {
        imgMonstre.draw(vectPos.getX(), (vectPos.getY()));

    }

    /**
     *
     * @return si le monstre est tué
     */
    public boolean isDetruit() {
        return detruit;
    }

    /**
     *
     * @param detruit set le monstre a détruit
     */
    public void setDetruit(boolean detruit) {
        this.detruit = detruit;
    }

    /**
     *
     * @return le vecteur posistion
     */
    public Vector2f getVectPos() {
        return vectPos;
    }

    /**
     *
     * @return le hitbox
     */
    public Rectangle getHitbox() {
        return hitbox;
    }

    /**
     *
     * @param hitbox set le hitbox
     */
    public void setHitbox(Rectangle hitbox) {
        this.hitbox = hitbox;
    }

    /**
     *
     * @return la grandeur de l'image utilisé pour les monstres
     */
    public int getHeight() {

        return imgMonstre.getHeight();
    }

    /**
     *
     *@return la grandeur de l'image utilisé pour les monstres
     */
    public int getWidth() {

        return imgMonstre.getWidth();
    }

    /**
     * update les hitbox par rapport a la position du monstre
     */
    public void updateHitboxes() {
        setHitbox(new Rectangle((int) getVectPos().x, (int) getVectPos().y, getWidth(), getHeight()));
    }

    /**
     *
     * @param vie donne le nombre de vie de chaque monstres
     */
    public void setVie(int vie) {
        this.vie = vie;
    }

    /**
     *
     * @return le nombre de vie du monstre
     */
    public int getVie() {
        return vie;
    }

    /**
     *
     * @param listeLasers 
     */
    public void animerMonstre(List<Laser> listeLasers) {

    }

    /**
     *
     * @param t temps entre chaque frames 
     * utiliser pour les enfant de la classe monstre
     */
    @Override
    public void update(int t) {

    }

    /**
     * @return si le joueur est mort
     */
    public boolean isPlayerKill() {
        return playerKill;
    }

}
