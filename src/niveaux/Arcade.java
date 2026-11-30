package niveaux;

import java.util.List;
import objets.Asteroides;
import creatures.Monstre;
import objets.FuelTankPowerUp;
import objets.Vaisseau;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.StateBasedGame;

public class Arcade extends Niveau {

    private final int BOSS_SPAWN_ALT =2500;

    /**
     *
     * @param background l'image de background 
     * @param monstres les types de monstre
     * @param asteroides types d'astéroides
     * @param boss types de boss
     * @throws SlickException
     */
    public Arcade(Image background, Image monstres, Image asteroides, Image boss) throws SlickException {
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
    public void scriptNiveau(List<Monstre> listeMonstre, List<Asteroides> listeAsteroides, List<FuelTankPowerUp> listeFuelTank, float altitude, int nbAst, int nbKill, Vaisseau vaisseau, StateBasedGame sbg) {

        spawnFuelTank(listeFuelTank);
        
        if (altitude % BOSS_SPAWN_ALT == 0) {
            spawnBoss(listeMonstre);
        }

        if (boss != null && boss.isDetruit()) {
            bossTerreSpawned = false;
        }
        
        if (altitude < 1000) {
           spawnAsteroides(listeAsteroides);

        } else if ((altitude >= 1000 && altitude < 2000)) {
            spawnMobs(listeMonstre);

        } else if (boss != null && !boss.isDetruit()) {
        } else {
            spawnMobs(listeMonstre);
            spawnAsteroides(listeAsteroides);
        }

    }

}
