package states;

import niveaux.Niveau;
import objets.Bouton;
import objets.ImageFiles;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 *
 * @author lyzedekiel
 */
public class CutsceneMid extends BasicGameState {

    private StateBasedGame game;
    private Niveau niveauActuel;
    private Bouton btnNext;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 5;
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
        btnNext = new Bouton(ImageFiles.getBtnNext());
        btnNext.setHitbox(new Rectangle(665, 710, 56, 42));
    }

    /**
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {
        g.drawImage(ImageFiles.getCutsceneMid(), 0, 0);
        btnNext.render();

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

    }

    /**
     *
     * @param key
     * @param c
     */
    @Override
    public void keyReleased(int key, char c) {

        if (key == Input.KEY_ENTER) {

            niveauActuel.setIDniveau(niveauActuel.getIDniveau() + 1);
            ((Decollage) game.getState(3)).nouveauDecollage(niveauActuel);
            game.enterState(3);
        }
    }

    /**
     *
     * @param niveauActuel
     */
    public void newCutscene(Niveau niveauActuel) {
        this.niveauActuel = niveauActuel;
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

        if (btnNext.getHitbox().contains(i1, i2)) {
            niveauActuel.setIDniveau(niveauActuel.getIDniveau() + 1);
            ((Decollage) game.getState(3)).nouveauDecollage(niveauActuel);
            game.enterState(3);

        }

    }

}
