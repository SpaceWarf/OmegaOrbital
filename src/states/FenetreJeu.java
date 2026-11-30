package states;

import creatures.Boss;
import creatures.Monstre;
import java.text.DecimalFormat;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import niveaux.Arcade;
import niveaux.Mars;
import niveaux.Niveau;
import objets.Affichable;
import objets.Asteroides;
import objets.Background;
import objets.Bouton;
import objets.Equations;
import objets.FuelTankPowerUp;
import objets.ImageFiles;
import objets.Laser;
import objets.Vaisseau;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * La fenetre de jeu
 *
 * @author omega op
 */
public class FenetreJeu extends BasicGameState {

    private StateBasedGame game;

    private final int POS_INIT_X = 250, POS_INIT_Y = 880;
    private int nbast, nbkill, temps;
    private float altitude = 0;

    private List<Laser> listeLasers;
    private List<Asteroides> listeAsteroides;
    private List<Monstre> listeMonstre;
    private List<FuelTankPowerUp> listeFuelTank;
    private List<Object> listeASupprimer;
    private Set<Affichable> listeAAfficher;

    private Background background;
    private Bouton btnOptions;
    private Vaisseau vaisseau;
    private Input input;
    private Niveau niveauActuel;
    private DecimalFormat df;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 4;
    }

    /**
     * Initialise les variables et objets
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {
        this.game = sbg;

        background = new Background();

        df = new DecimalFormat("####0.00");
        input = gc.getInput();
        vaisseau = new Vaisseau(new Vector2f(POS_INIT_X, POS_INIT_Y), new Vector2f(0, 0));

        btnOptions = new Bouton(ImageFiles.getBtnOptions());
        btnOptions.setHitbox(new Rectangle(510, 0, 37, 40));

        listeLasers = new ArrayList();
        listeAsteroides = new ArrayList();
        listeMonstre = new ArrayList();
        listeFuelTank = new ArrayList();
        listeASupprimer = new ArrayList();
        listeAAfficher = new LinkedHashSet();

        listeAAfficher.add(background);
        listeAAfficher.add(vaisseau);
        listeAAfficher.add(btnOptions);

    }

    /**
     * Affiche la fenetre de jeu
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        for (Affichable a : listeAAfficher) {
            a.render();
        }

        g.drawImage(ImageFiles.getHudContour(), 550, 0);

        if (vaisseau.isBouclier()) {
            ImageFiles.getHubShieldUp().draw(612, 647);
        } else {
            ImageFiles.getHubShield().draw(612, 647 + ImageFiles.getHubShield().getHeight() - vaisseau.getTempsEntreBouclier() / 6, 12, vaisseau.getTempsEntreBouclier() / 6);
        }

        ImageFiles.getHubVie().draw(588, 492 + ImageFiles.getHubVie().getHeight() - Equations.calculeTailleImage(vaisseau.getVieRestante(), vaisseau.getVIE_TOTALE(), ImageFiles.getHubVie().getHeight()), ImageFiles.getHubVie().getWidth(), Equations.calculeTailleImage(vaisseau.getVieRestante(), vaisseau.getVIE_TOTALE(),
                ImageFiles.getHubVie().getHeight()));
        
        g.drawImage(ImageFiles.getHudBarreVie(), 568, 455);
        
        ImageFiles.getHudFuel().draw(650, 502 + ImageFiles.getHudFuel().getHeight() - Equations.calculeTailleImage(vaisseau.getFuelRestant(), vaisseau.getFuelMax(), ImageFiles.getHudFuel().getHeight()), ImageFiles.getHudFuel().getWidth(), Equations.calculeTailleImage(vaisseau.getFuelRestant(), vaisseau.getFuelMax(),
                ImageFiles.getHudFuel().getHeight()));

        g.drawImage(ImageFiles.getHudBarreFuel(), 643, 496);

        g.drawString("Altitude: ", 555, 75);
        g.drawString(altitude + " km", 560, 95);

        g.drawString("Astéroides detruits: ", 555, 115);
        g.drawString("" + nbast, 560, 135);

        g.drawString("Monstres tués: ", 555, 155);
        g.drawString("" + nbkill, 560, 175);

        g.drawString("Accélération: ", 555, 195);
        g.drawString("" + vaisseau.getAccel(), 560, 215);

        g.drawString("Vitesse coté: ", 555, 235);
        g.drawString("" + df.format(vaisseau.getVectSpeed().x), 560, 255);

        g.drawString("Vitesse haut: ", 555, 275);
        g.drawString("" + df.format(vaisseau.getVectSpeed().y * -1), 560, 295);
        
        niveauActuel.render(g);
    }

    /**
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param t: le temps en millisecondes depuis la dernière update
     * @throws SlickException
     */
    @Override
    public void update(GameContainer gc, StateBasedGame sbg, int t) throws SlickException {

        temps++;
        altitude = (temps / 10) + 1;

        for (Affichable a : listeAAfficher) {
            a.update(t);
        }
        background.bougeCote(vaisseau.getVectSpeed().x);
        niveauActuel.scriptNiveau(listeMonstre, listeAsteroides, listeFuelTank, altitude, nbast, nbkill, vaisseau, sbg);
        detecteCommandes();

        testeMort();

        detecteCollisionLasers();
        detecteCollisionVaisseau();
        detecteCollisionCote();
        effacerChoses();

        for (Monstre m : listeMonstre) {

            if (!m.isDetruit()) {

                m.update(t, t, listeLasers);

            }

        }

        listeAAfficher.addAll(listeLasers);
        listeAAfficher.addAll(listeMonstre);
        listeAAfficher.addAll(listeAsteroides);
        listeAAfficher.addAll(listeFuelTank);

    }

    /**
     *
     * @param niveauActuel
     * @param fuelQuiReste
     */
    public void nouvelleScene(Niveau niveauActuel, double fuelQuiReste) {

        this.niveauActuel = niveauActuel;
        vaisseau.init();
        altitude = 0;
        temps = 0;
        nbast = 0;
        nbkill = 0;
        vaisseau.setVectPos(new Vector2f(POS_INIT_X, POS_INIT_Y));
        vaisseau.setVectSpeed(new Vector2f(0, 0));
        vaisseau.ajusteFuelRestant(fuelQuiReste);
        listeAAfficher.clear();
        listeLasers.clear();
        listeMonstre.clear();
        listeAsteroides.clear();
        listeAAfficher.add(background);
        listeAAfficher.add(vaisseau);
        listeAAfficher.add(btnOptions);

    }

    /**
     * Détecte l'action de la souris
     *
     * @param i: le bouton de souris pressé
     * @param i1: la coordonnée en x de la souris
     * @param i2: la coordonnée en y de la souris
     */
    @Override
    public void mousePressed(int i, int i1, int i2) {

        if (btnOptions.getHitbox().contains(i1, i2)) {

            if (niveauActuel instanceof Arcade ^ niveauActuel instanceof Mars) {
                ((Options) game.getState(8)).isTerre(false);

            }
            game.enterState(8);
        }
    }

    /**
     *
     */
    public void detecteCommandes() {

        if (input.isKeyDown(Input.KEY_W) || input.isKeyDown(Input.KEY_UP)) {
            vaisseau.throttleUp();
        }

        if (input.isKeyDown(Input.KEY_A) || input.isKeyDown(Input.KEY_LEFT)) {
            detecteCollisionCote();
            vaisseau.moveLeft();

        }

        if (input.isKeyDown(Input.KEY_S) || input.isKeyDown(Input.KEY_DOWN)) {

            vaisseau.throttleDown();
        }

        if (input.isKeyDown(Input.KEY_D) || input.isKeyDown(Input.KEY_RIGHT)) {
            detecteCollisionCote();
            vaisseau.moveRight();
        }

        if (input.isMouseButtonDown(Input.MOUSE_LEFT_BUTTON) ^ input.isKeyDown(Input.KEY_SPACE)) {

            vaisseau.tirerLasers(listeLasers);
        }

    }

    /**
     *
     * @param key
     * @param c
     */
    @Override
    public void keyReleased(int key, char c) {
        if (key == Input.KEY_ESCAPE) {
            if (niveauActuel instanceof Arcade ^ niveauActuel instanceof Mars) {
                ((Options) game.getState(8)).isTerre(false);

            }
            game.enterState(8);
        }
        if (key == Input.KEY_A || key == Input.KEY_D || key == Input.KEY_W || key == Input.KEY_S || key == Input.KEY_DOWN || key == Input.KEY_UP || key == Input.KEY_LEFT || key == Input.KEY_RIGHT) {
            vaisseau.stop();
        }

    }

    /**
     *
     */
    public void effacerChoses() {

        for (Asteroides a : listeAsteroides) {

            if (a.isDetruit()) {
                nbast++;
                listeASupprimer.add(a);
            }
            if (a.getVectPos().y > 810) {
                listeASupprimer.add(a);
            }

        }

        for (Monstre m : listeMonstre) {

            if (m.isDetruit()) {
                if(m.isPlayerKill()){
                    nbkill++;
                }
                listeASupprimer.add(m);
            }
            if (m.getVectPos().y > 810) {
                listeASupprimer.add(m);
            }

        }
        for (FuelTankPowerUp f : listeFuelTank) {
            if (f.isDetruit()) {
                listeASupprimer.add(f);
            }
            if (f.getVectPos().y > 810) {
                listeASupprimer.add(f);
            }
        }

        for (Laser l : listeLasers) {

            if (l.isDetruit() ^ l.getVectPos().y < -10 || l.getVectPos().y > 820 || l.getVectPos().x > 560 || l.getVectPos().x < -10) {

                listeASupprimer.add(l);
            }

        }

        listeLasers.removeAll(listeASupprimer);
        listeMonstre.removeAll(listeASupprimer);
        listeAsteroides.removeAll(listeASupprimer);
        listeFuelTank.removeAll(listeASupprimer);
        listeAAfficher.removeAll(listeASupprimer);
        listeASupprimer.clear();

    }

    /**
     *
     */
    public void detecteCollisionLasers() {

        for (Laser l : listeLasers) {
            if (l.getHitbox() != null) {
                for (Monstre m : listeMonstre) {
                    if (m.getHitbox().intersects(l.getHitbox())) {

                        l.setDetruit(true);
                        m.getsShot(l.getCouleur());
                    }
                }

                for (Asteroides a : listeAsteroides) {

                    if (a.getHitbox().intersects(l.getHitbox())) {

                        a.setDetruit(true);
                        l.setDetruit(true);

                    }

                }
            }
        }
    }

    /**
     *
     */
    public void detecteCollisionVaisseau() {

        for (Asteroides a : listeAsteroides) {

            if (a.getHitbox().intersects(vaisseau.getHitbox())) {
                a.setDetruit(true);
                vaisseau.diminueVie(0.2);

            }

        }

        for (FuelTankPowerUp f : listeFuelTank) {
            int fuelTank = 2500;
            if (f.getHitbox().intersects(vaisseau.getHitbox())) {
                f.setDetruit(true);
                if (vaisseau.getFuelMax() < vaisseau.getFuelRestant() + fuelTank) {
                    vaisseau.ajusteFuelRestant(1);
                } else {
                    vaisseau.ajouteFuelRestant(fuelTank);

                }
            }
        }

        for (Monstre m : listeMonstre) {

            if (m.getHitbox() == null) {

            } else if (m instanceof Boss && m.getHitbox().intersects(vaisseau.getHitbox())) {
                vaisseau.diminueVie(0.5);

            } else if (m.getHitbox().intersects(vaisseau.getHitbox())) {

                m.setDetruit(true);
                vaisseau.diminueVie(0.05);

            }
        }

        for (Laser l : listeLasers) {

            if (l.getHitbox() == null) {

            } else if (l.getHitbox().intersects(vaisseau.getHitbox())) {

                l.setDetruit(true);
                vaisseau.diminueVie(0.1);

            }
        }
    }

    /**
     *
     */
    public void testeMort() {

        if (vaisseau.getVieRestante() <= 0) {

            ((FinPartie) game.getState(7)).newEndGame((int) altitude, nbast, nbkill);
            game.enterState(7);

        }

    }

    /**
     *
     * @return
     */
    public int getNbkill() {
        return nbkill;
    }

    /**
     *
     * @return
     */
    public int getNbast() {
        return nbast;
    }

    /**
     *
     * @return
     */
    public float getAltitude() {
        return altitude;
    }

    private void detecteCollisionCote() {

        float y = vaisseau.getVectPos().y;

        if (vaisseau.getVectPos().x < 0) {

            vaisseau.setVectSpeed(new Vector2f(0, 0));
            vaisseau.setVectPos(new Vector2f(2, y));
        }

        if (vaisseau.getVectPos().x > 550 - vaisseau.getWidth()) {
            int x = 550 - vaisseau.getWidth();
            vaisseau.setVectSpeed(new Vector2f(0, 0));
            vaisseau.setVectPos(new Vector2f(x - 2, y));
        }

    }

}
