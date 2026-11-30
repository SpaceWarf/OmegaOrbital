package creatures;

import java.util.List;
import niveaux.Niveau;
import objets.Affichable;
import objets.Laser;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Vector2f;

/**
 *
 * @author Renaud
 */
public class MechantZigZag extends Monstre implements Affichable {

    /**
     *
     * @param pos position des monstres
     * @param speed vitesse des monstres
     * @param niveauActuel le niveau actuel dans lequel le monstre doit spawner comme ya des monstres different pour chaque niveau 
     * @throws SlickException
     */
    public MechantZigZag(Vector2f pos, Vector2f speed, Niveau niveauActuel) throws SlickException {
        super(pos, speed, 150, niveauActuel);
        imgMonstre = niveauActuel.getMobs();
        vie = 1;
    }

    /**
     *
     * @param listeLasers liste de lasers
     * controle les tirs des monstres
     */
    @Override
    public void animerMonstre(List<Laser> listeLasers) {
//549 pour pas que les montres spawn direct sur les cotés
        if (getVectPos().x <= 1 || getVectPos().x >= (550 - getWidth())) {
            vectSpeed.set(-vectSpeed.getX(), 200);

        }

    }

}
