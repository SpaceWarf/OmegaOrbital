package states;

import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Arcade;
import niveaux.Mars;
import niveaux.Niveau;
import niveaux.Terre;
import objets.Bouton;
import objets.Fusee;
import objets.ImageFiles;
import objets.Vaisseau;
import org.newdawn.slick.Color;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.geom.Vector2f;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 *
 * @author lyzedekiel
 */
public class Decollage extends BasicGameState {

    private Vaisseau vaisseau;
    private Image imgBackground, imgPopUp, imgExplosion;
    private Boolean crashed = false, launched = false;
    private Bouton btnOptions, btnDecoller;
    private StateBasedGame game;
    private Niveau niveauActuel;
    private Input input;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 3;
    }

    /**
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {

        game = sbg;
        imgPopUp = ImageFiles.getPopupDecollage();

        btnOptions = new Bouton(ImageFiles.getBtnOptions());
        btnOptions.setHitbox(new Rectangle(510, 0, 37, 40));

        btnDecoller = new Bouton(ImageFiles.getBtnDecoller());
        btnDecoller.setHitbox(new Rectangle(578, 350, 146, 171));

        input = new Input(800);

        imgExplosion = ImageFiles.getExplosion();
        vaisseau = new Vaisseau(new Vector2f(250, 500), new Vector2f(0, 0));

    }

    /**
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g: la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        g.drawImage(ImageFiles.getHudContour(), 550, 0);

        g.drawImage(imgBackground, 0, 0);

        g.drawString("Appuyez sur Entrée pour décoller!", 50, 50);

        g.drawString("Poussée totale: ", 560, 125);
        g.drawString("" + Fusee.getInstance().getPousseeMax(), 565, 145);

        g.drawString("Isp total: ", 560, 165);
        g.drawString("" + Fusee.getInstance().getIspTotal(), 565, 185);

        g.drawString("Fuel total: ", 560, 205);
        g.drawString("" + Fusee.getInstance().getFuelMax(), 565, 225);

        g.drawString("Débit massique max.: ", 560, 245);
        g.drawString("" + Fusee.getInstance().getDebitMassiqueMax(), 565, 265);

        g.drawString("Rapport poussée-masse: ", 560, 455);
        g.drawString("" + (vaisseau.getPousseeMax() / vaisseau.getMasseMax()), 565, 475);

        g.drawString("Gravité: ", 560, 495);
        g.drawString("" + niveauActuel.getGravite(), 565, 515);

        if (((vaisseau.getPousseeMax() / vaisseau.getMasseMax()) >= niveauActuel.getGravite()) && vaisseau.getFuelRestant() > 0) {
            g.setColor(Color.green);
            g.drawString("Votre vaisseau", 560, 570);
            g.drawString("est prêt à décoller.", 560, 590);
            g.setColor(Color.white);
        } else if ((vaisseau.getPousseeMax() / vaisseau.getMasseMax()) < niveauActuel.getGravite() && ((vaisseau.getPousseeMax() / vaisseau.getMasseMax()) > niveauActuel.getGravite() - 2) && vaisseau.getFuelRestant() > 0) {
            g.setColor(Color.yellow);
            g.drawString("Votre vaisseau", 560, 570);
            g.drawString("risque de s'écraser.", 560, 590);
            g.setColor(Color.white);
        } else {
            g.setColor(Color.red);
            g.drawString("Votre vaisseau", 560, 570);
            g.drawString("va s'écraser.", 560, 590);
            g.setColor(Color.white);
        }

        g.drawString("Poussée: ", 565, 645);
        g.drawString("" + vaisseau.getPoucentagePoussee(), 570, 665);

        g.drawString("Fuel restant: ", 565, 695);
        g.drawString("" + vaisseau.getFuelRestant(), 570, 715);

        g.drawString("Masse restante: ", 565, 735);
        g.drawString("" + vaisseau.getMasseRestante(), 570, 755);

        btnOptions.render();
        btnDecoller.render();
        vaisseau.render();

        if (crashed) {
            g.drawImage(imgPopUp, 86, 100);
            g.drawImage(imgExplosion, vaisseau.getVectPos().x + vaisseau.getWidth() / 2 - imgExplosion.getWidth() / 2, vaisseau.getVectPos().y + vaisseau.getHeight() / 2 - imgExplosion.getHeight() / 2);
        }

    }

    /**
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param i: le temps en millisecondes depuis la dernière update
     * @throws SlickException
     */
    @Override
    public void update(GameContainer gc, StateBasedGame sbg, int i) throws SlickException {

        if (launched && !crashed) {

            vaisseau.updateRessources();
            vaisseau.accelereMouvement(i, niveauActuel.getGravite());
            calculeCrashed();
        }

        if (vaisseau.getVectPos().y <= -200) {
            ((FenetreJeu) game.getState(4)).nouvelleScene(niveauActuel, vaisseau.getFuelRestant() / vaisseau.getFuelMax());

            game.enterState(4);
        }

        ajusterThrottle();
    }

    /**
     *
     * @param nouveauNiveau
     *
     */
    public void nouveauDecollage(Niveau nouveauNiveau) {
        
        this.niveauActuel = nouveauNiveau;
        
        try {

            if (niveauActuel == null) {

                niveauActuel = new Terre(ImageFiles.getTerreBackground(), ImageFiles.getTerreMonstres(), ImageFiles.getTerreAsteroides(), ImageFiles.getTerreBoss());

            }

            switch (niveauActuel.getIDniveau()) {
                case 1:
                    niveauActuel = new Terre(ImageFiles.getTerreBackground(), ImageFiles.getTerreMonstres(), ImageFiles.getTerreAsteroides(), ImageFiles.getTerreBoss());
                    break;
                case 2:
                    niveauActuel = new Mars(ImageFiles.getMarsBackground(), ImageFiles.getMarsMonstres(), ImageFiles.getMarsAsteroides(), ImageFiles.getMarsBoss());
                    break;
            }

        } catch (SlickException ex) {
            Logger.getLogger(Decollage.class.getName()).log(Level.SEVERE, null, ex);
        }
        
        vaisseau.init();
        vaisseau.setVectPos(new Vector2f(250, 500));
        vaisseau.setVectSpeed(new Vector2f(0, 0));
        vaisseau.setAcceleration(new Vector2f(0, 0.25f));
        crashed = false;
        launched = false;
        imgBackground = niveauActuel.getBackground();
    }

    /**
     * Détecte l'action de la souris
     *
     * @param i: le bouton de souris pressé
     * @param i1: la coordonnée en x de la souris
     * @param i2: la coordonnée en y de la souris
     */
    @Override
    public void mouseReleased(int i, int i1, int i2) {
        if (crashed) {
            game.enterState(2);
        }
    }

    /**
     *
     * @param key
     * @param c
     */
    @Override
    public void keyReleased(int key, char c) {

        if (crashed) {
            game.enterState(2);
        }

        if (key == Input.KEY_ESCAPE) {

            if (niveauActuel instanceof Arcade ^ niveauActuel instanceof Mars) {
                ((Options) game.getState(8)).isTerre(false);

            }
            game.enterState(8);
        }

        if (key == Input.KEY_ENTER || key == Input.KEY_SPACE) {

            launched = true;
        }

    }

    /**
     *
     */
    public void ajusterThrottle() {

        if (input.isKeyDown(Input.KEY_UP) || input.isKeyDown(Input.KEY_W)) {
            if (vaisseau.getPoucentagePoussee() < 100) {
                vaisseau.setPourcentagePoussee(vaisseau.getPoucentagePoussee() + 1);
            }
        }
        if (input.isKeyDown(Input.KEY_DOWN) || input.isKeyDown(Input.KEY_S)) {
            if (vaisseau.getPoucentagePoussee() > 0) {
                vaisseau.setPourcentagePoussee(vaisseau.getPoucentagePoussee() - 1);
            }
        }
    }

    /**
     * Détecte l'action de la souris
     *
     * @param button: le bouton de souris pressé
     * @param x: la coordonnée en x de la souris
     * @param y: la coordonnée en y de la souris
     */
    @Override
    public void mousePressed(int button, int x, int y) {

        if (btnOptions.getHitbox().contains(x, y)) {
            if (niveauActuel instanceof Arcade ^ niveauActuel instanceof Mars) {
                ((Options) game.getState(8)).isTerre(false);

            }
            game.enterState(8);
        }

        if (btnDecoller.getHitbox().contains(x, y)) {
            launched = true;
        }

    }

    /**
     *
     */
    public void calculeCrashed() {

        if (vaisseau.getVectPos().y >= 600) {
            vaisseau.setPourcentagePoussee(0);
            vaisseau.setVectSpeed(new Vector2f(0, 0));
            crashed = true;
        }

    }

}
