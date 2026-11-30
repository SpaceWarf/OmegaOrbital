package niveaux;

import creatures.BossLune;
import java.util.List;
import objets.Asteroides;
import creatures.Monstre;
import java.util.logging.Level;
import java.util.logging.Logger;
import objets.FuelTankPowerUp;
import objets.ImageFiles;
import objets.Vaisseau;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import org.newdawn.slick.state.StateBasedGame;
import states.CutsceneMid;

public class Terre extends Niveau {

    private final double GRAVITE = 9.81;
    private final int BOSS_SPAWN_ALT = 2500;
    private Monstre lune;
    private boolean luneSpawned = false;

    /**
     *
     * @param background l'image de background
     * @param monstres les types de monstre
     * @param asteroides types d'astéroides
     * @param boss types de boss
     * @throws SlickException
     */
    public Terre(Image background, Image monstres, Image asteroides, Image boss) throws SlickException {
        super(background, monstres, asteroides, boss);
        imgCutscene = ImageFiles.getCutsceneMid();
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

                ((CutsceneMid) sbg.getState(5)).newCutscene(this);
                sbg.enterState(5);

            }
        }

        if (altitude == 384400) {
            try {
                if (!luneSpawned) {
                    lune = new BossLune(new Vector2f(50, -240), new Vector2f(0, 90), this);
                    lune.setHitbox(new Rectangle((int) lune.getVectPos().x, (int) lune.getVectPos().y, lune.getWidth(), lune.getHeight()));
                    listeMonstre.add(lune);
                    luneSpawned = true;
                }
            } catch (SlickException ex) {
                Logger.getLogger(Terre.class.getName()).log(Level.SEVERE, null, ex);
            }
        }

    }

    /**
     *
     * @return la gravité de la terre
     */
    @Override
    public double getGravite() {
        return GRAVITE;
    }

}
