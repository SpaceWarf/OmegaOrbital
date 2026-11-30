package creatures;

import niveaux.Niveau;
import objets.Affichable;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Vector2f;


public abstract class Boss extends Monstre implements Affichable {

    /**
     *
     * @param pos : la position du boss
     * @param speed : sa vitesse
     * @param fireRate : la cadence de tire
     * @param niveauActuel : le niveau actuel dans lequel le boss doit spawner comme ya des boss different pour chaque niveau 
     * @throws SlickException 
     */
    public Boss(Vector2f pos, Vector2f speed, int fireRate, Niveau niveauActuel) throws SlickException {
        super(pos, speed, fireRate, niveauActuel);
    }
    
}
