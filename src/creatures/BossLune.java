package creatures;

import java.util.List;
import niveaux.Niveau;
import objets.Affichable;
import objets.ImageFiles;
import objets.Laser;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Vector2f;

public class BossLune extends Boss implements Affichable {

    /**
     *
     * @param pos : la position du boss
     * @param speed : sa vitesse
     * @param niveauActuel : le niveau actuel dans lequel le boss doit spawner comme ya des boss different pour chaque niveau 
     * @throws SlickException
     */
    public BossLune(Vector2f pos, Vector2f speed, Niveau niveauActuel) throws SlickException {

        super(pos, speed, 150, niveauActuel);
        vie = 50;
        imgMonstre = ImageFiles.getLuneBoss();
    }

    /**
     *
     * @param listeLasers la liste de laser
     * le pattern de mouvement du boss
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
     */
    @Override
    public void tirerLaser(List<Laser> listeLasers) {
    }

}
