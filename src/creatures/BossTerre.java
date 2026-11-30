package creatures;

import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Niveau;
import objets.Affichable;
import objets.Laser;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Vector2f;
import pieces.Direction;
import states.FenetreJeu;


public class BossTerre extends Boss implements Affichable {

    /**
     *
    * @param pos : la position du boss
     * @param speed : sa vitesse
     * @param niveauActuel : le niveau actuel dans lequel le boss doit spawner comme ya des boss different pour chaque niveau 
     * @throws SlickException
     */
    public BossTerre(Vector2f pos, Vector2f speed, Niveau niveauActuel) throws SlickException {

        super(pos, speed, 150, niveauActuel);
        vie = 30;
        imgMonstre = niveauActuel.getBoss();
    }

    /**
     *
     * @param listeLasers listes de lasers
     */
    @Override
    public void animerMonstre(List<Laser> listeLasers) {

        if (vectPos.getY() >= 35) {

            if (getVectPos().x >= 0 && getVectPos().x <= (550 - 380)) {
                vectSpeed.set(vectSpeed.getX() + 1, 0);

            } else {
                vectSpeed.set(vectSpeed.getX() - 1, 0);
            }

        }

        if (isDetruit()) {
            vectSpeed.set(vectSpeed.getX(), 30);
        }

    }

    /**
     *
     * @param listeLasers
     * controle les lasers du boss
     */
    @Override
    public void tirerLaser(List<Laser> listeLasers) {
        if (tempsEntreTirs > fireRate) {
            try {
                listeLasers.add(new Laser(new Vector2f(vectPos.x + 30, vectPos.y + getHeight() + 5), new Vector2f(0, 800), "rouge", Direction.BAS));
                listeLasers.add(new Laser(new Vector2f(vectPos.x + getWidth() / 2, vectPos.y + getHeight() + 5), new Vector2f(0, 800), "rouge", Direction.BAS));
                listeLasers.add(new Laser(new Vector2f(vectPos.x + getWidth() - 30, vectPos.y + getHeight() + 5), new Vector2f(0, 800), "rouge", Direction.BAS));
                tempsEntreTirs = 0;

            } catch (SlickException ex) {
                Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
            }
        }
    }

}
