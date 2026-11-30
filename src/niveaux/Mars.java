package niveaux;

import java.util.List;
import objets.Asteroides;
import creatures.Monstre;
import objets.FuelTankPowerUp;
import objets.Vaisseau;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.StateBasedGame;
import states.CutsceneEnd;

/**
 *
 * @author Renaud
 */
public class Mars extends Niveau {

    private final double GRAVITE = 3.771;
    private final int BOSS_SPAWN_ALT = 2500;

    /**
     *
     * @param background l'image de background
     * @param monstres les types de monstre
     * @param asteroides types d'astéroides
     * @param boss types de boss
     * @throws SlickException
     */
    public Mars(Image background, Image monstres, Image asteroides, Image boss) throws SlickException {
        super(background, monstres, asteroides, boss);

    }

    /**
     *
     * @param listeMonstre la liste contenant les monstres
     * @param listeAsteroides la liste contenant les asteroides
     * @param listeFuelTank liste contenant les fueltank
     * @param altitude l'altitude du joueur
     * @param nbAst le nombre d'astéroide detruit
     * @param nbKill meme chose pour les monstre
     * @param vaisseau le vaisseau du joueur
     * @param sbg le jeu qui est joué.
     */
    @Override
    public void scriptNiveau(List<Monstre> listeMonstre, List<Asteroides> listeAsteroides,
            List<FuelTankPowerUp> listeFuelTank, float altitude, int nbAst, int nbKill, Vaisseau vaisseau, StateBasedGame sbg) {

        spawnFuelTank(listeFuelTank);

        if (altitude < 1000) {
            spawnAsteroides(listeAsteroides);
        } else if (altitude >= 1000 && altitude < 2000) {
            spawnMobs(listeMonstre);
        } else if (altitude >= 2000 && altitude < BOSS_SPAWN_ALT) {
            spawnMobs(listeMonstre);
            spawnAsteroides(listeAsteroides);
        } else if (altitude >= BOSS_SPAWN_ALT) {
            spawnBoss(listeMonstre);
        }

        if (boss != null && boss.isDetruit()) {
            changerNiveau();
            if (vaisseau.getVectPos().y <= 0) {
                ((CutsceneEnd) sbg.getState(6)).newCutsceneEnd((int) altitude, nbAst, nbKill);
                sbg.enterState(6);

            }
        }

    }

    /**
     *
     * @return la valeur de la gravité sur mars 
     */
    @Override
    public double getGravite() {
        return GRAVITE;
    }

}
