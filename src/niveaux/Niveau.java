package niveaux;

import creatures.BossMars;
import creatures.BossTerre;
import creatures.MechantZigZag;
import creatures.Monstre;
import java.util.List;
import java.util.Random;
import java.util.logging.Level;
import java.util.logging.Logger;
import objets.Asteroides;
import objets.FuelTankPowerUp;
import objets.Vaisseau;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import org.newdawn.slick.state.StateBasedGame;
import states.FenetreJeu;

public class Niveau {

    private final Image backgroundImg, mobsImg, asteroidesImg, bossImg;

    /**
     * chiffre associer au niveau
     */
    protected int IDniveau;

    /**
     * la gravité de chaque niveau
     */
    protected double gravite;

    /**
     * le boss et si le boss de la terre a spawné
     */
    protected Monstre boss;
    protected boolean bossTerreSpawned,
            /**
             * si le boss de mars a spawné et si le boss a été tué
             */
            bossMarsSpawned, bossKilled;

    /**
     * l'image du cut scene
     */
    protected Image imgCutscene;

    /**
     *
     * @param background l'image du background
     * @param mobs l'image des monstres
     * @param asteroides l'image des astéroide
     * @param boss l'image du boss
     */
    public Niveau(Image background, Image mobs, Image asteroides, Image boss) {

        IDniveau = 1;
        this.backgroundImg = background;
        this.mobsImg = mobs;
        this.asteroidesImg = asteroides;
        this.bossImg = boss;
        bossKilled = false;
    }

    /**
     *
     * @param g la composante graphique si le boss a été tuer, afficher à
     * l'écran la string suivante
     */
    public void render(Graphics g) {
        if (bossKilled) {

            g.drawString("BOSS DEFEATED", 250, 150);
            g.drawString("PROCEED TO THE TOP OF THE SCREEN TO CONTINUE", 100, 200);

        }
    }

    /**
     *
     * @param listeMonstre liste des monstres afficher à l'écran fait spawner
     * les monstres, ils ont une position aléatoire et une chance de spawner de
     * 1% (le calcule est fait 144 fois par seconde)
     */
    public void spawnMobs(List<Monstre> listeMonstre) {

        Monstre monstre;

        Random rndPosition = new Random(), rndSpawn = new Random(), rndSpeed = new Random();
        int posXmonstre;

        try {

            if (rndSpawn.nextInt(100) == 1) {
//+1 pour pas qui spawn sur la bordure
                posXmonstre = rndPosition.nextInt(500)+1;

                monstre = new MechantZigZag(new Vector2f(posXmonstre, -20), new Vector2f((rndSpeed.nextInt(200) + 100) * (rndSpeed.nextInt(3) - 2), 100), this);
                monstre.updateHitboxes();
                listeMonstre.add(monstre);
            }

        } catch (SlickException ex) {
            Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    /**
     *
     * @param listeAsteroides liste des astéroides afficher à l'écran fait
     * spawner les astéroide, position aléatoire et un spawn rate de 1%
     */
    public void spawnAsteroides(List<Asteroides> listeAsteroides) {

        Asteroides asteroides;
        Random rndPosition = new Random(), rndSpawn = new Random();
        int posXasteroide;

        try {

            if (rndSpawn.nextInt(100) == 1) {

                posXasteroide = rndPosition.nextInt(495);
                asteroides = new Asteroides(new Vector2f(posXasteroide, -20), new Vector2f(0, 400), this);
                asteroides.setHitbox(new Rectangle((int) asteroides.getVectPos().x, (int) asteroides.getVectPos().y, asteroides.getWidth(), asteroides.getHeight()));
                listeAsteroides.add(asteroides);

            }

        } catch (SlickException ex) {
            Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    /**
     *
     * @param listeFuelTank liste des fueltank power up à l'écran fait
     * apparaitre les fuels tanks qui sont des power up 1/10000 chance de
     * spawner
     */
    public void spawnFuelTank(List<FuelTankPowerUp> listeFuelTank) {

        FuelTankPowerUp fuelTank;
        Random rndPosition = new Random(), rndSpawn = new Random();
        int posXfuelTank;

        try {

            if (rndSpawn.nextInt(10000) == 1) {

                posXfuelTank = rndPosition.nextInt(495);
                fuelTank = new FuelTankPowerUp(new Vector2f(posXfuelTank, -10), new Vector2f(0, 100));
                fuelTank.setHitbox(new Rectangle((int) fuelTank.getVectPos().x, (int) fuelTank.getVectPos().y, fuelTank.getWidth(), fuelTank.getHeight()));
                listeFuelTank.add(fuelTank);

            }

        } catch (SlickException ex) {
            Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    /**
     *
     * @param listeMonstre liste de monstre à l'écran fait spawner le bon
     * monstre selon le niveau
     */
    public void spawnBoss(List<Monstre> listeMonstre) {

        try {
            switch (IDniveau) {

                case 1:
                    if (!bossTerreSpawned) {
                        boss = new BossTerre(new Vector2f(50, -240), new Vector2f(0, 90), this);
                        boss.setHitbox(new Rectangle((int) boss.getVectPos().x, (int) boss.getVectPos().y, boss.getWidth(), boss.getHeight()));
                        listeMonstre.add(boss);
                        bossTerreSpawned = true;
                    }
                    break;

                case 2:
                    if (!bossMarsSpawned) {
                        boss = new BossMars(new Vector2f(50, -240), new Vector2f(0, 90), this);
                        boss.setHitbox(new Rectangle((int) boss.getVectPos().x, (int) boss.getVectPos().y, boss.getWidth(), boss.getHeight()));
                        listeMonstre.add(boss);
                        bossMarsSpawned = true;
                    }
                    break;

            }

        } catch (SlickException ex) {
            Logger.getLogger(Niveau.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

    /**
     * si le boss a ete tuer on peut changer de niveau
     */
    public void changerNiveau() {
        bossKilled = true;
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
    public void scriptNiveau(List<Monstre> listeMonstre, List<Asteroides> listeAsteroides, List<FuelTankPowerUp> listeFuelTank, float altitude, int nbAst, int nbKill, Vaisseau vaisseau, StateBasedGame sbg) {
    }

    /**
     *
     * @return la bonne image de background
     */
    public Image getBackground() {
        return backgroundImg;
    }

    /**
     *
     * @return l'image des astéroides
     */
    public Image getAsteroides() {
        return asteroidesImg;
    }

    /**
     *
     * @return l'image du boss
     */
    public Image getBoss() {
        return bossImg;
    }

    /**
     *
     * @return l'image des monstres
     */
    public Image getMobs() {
        return mobsImg;
    }

    /**
     *
     * @return le chiffre du niveau
     */
    public int getIDniveau() {
        return IDniveau;
    }

    /**
     *
     * @param IDniveau set le chiffre du niveau
     */
    public void setIDniveau(int IDniveau) {
        this.IDniveau = IDniveau;
    }

    /**
     *
     * @return la gravié propre au niveau
     */
    public double getGravite() {
        return gravite;
    }

    /**
     *
     * @return l'image du cutscene
     */
    public Image getImgCutscene() {
        return imgCutscene;
    }

}
