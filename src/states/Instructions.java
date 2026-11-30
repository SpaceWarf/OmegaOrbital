package states;

import objets.Bouton;
import objets.ImageFiles;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * Menu d'instructions
 *
 * @author omega op
 */
public class Instructions extends BasicGameState {

    private Game1 game;
    private static Image instructions1, instructions2, instructions3;
    private int page = 1;
    private Bouton btnPrevious, btnNext, btnSortir;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 9;
    }

    /**
     * Initialise le menu
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {
        
        this.game = (Game1) sbg;
        
        instructions1 = ImageFiles.getInstructions1();
        instructions2 = ImageFiles.getInstructions2();
        instructions3 = ImageFiles.getInstructions3();

        btnNext = new Bouton(ImageFiles.getBtnNext());
        btnNext.setHitbox(new Rectangle(690, 750, 56, 42));

        btnPrevious = new Bouton(ImageFiles.getBtnPrevious());
        btnPrevious.setHitbox(new Rectangle(630, 750, 56, 42));

        btnSortir = new Bouton(ImageFiles.getBtnSortir());
        btnSortir.setHitbox(new Rectangle(645, 700, 90, 44));
    }

    /**
     * Affiche le menu d'instructions
     *
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        switch (page) {

            case 1:
                g.drawImage(instructions1, 0, 0);
                btnNext.render();
                break;

            case 2:
                g.drawImage(instructions2, 0, 0);
                btnNext.render();
                btnPrevious.render();
                break;

            case 3:
                g.drawImage(instructions3, 0, 0);
                btnPrevious.render();
                break;
        }

        btnSortir.render();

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
     * Détecte les touches pressées
     *
     * @param key: la touche qui a été relachée
     * @param c: le caractère de la touche relachée
     */
    @Override
    public void keyReleased(int key, char c) {
        if (key == Input.KEY_ESCAPE) {
            game.enterState(game.getLastState());
        }
    }

    /**
     *
     * @param button
     * @param x
     * @param y
     */
    @Override
    public void mousePressed(int button, int x, int y) {

        if (btnNext.getHitbox().contains(x, y) && (page == 1 ^ page == 2)) {
            page++;
        }
        if (btnPrevious.getHitbox().contains(x, y) && (page == 2 ^ page == 3)) {
            page--;
        }
        if (btnSortir.getHitbox().contains(x, y)) {
            game.enterState(game.getLastState());
        }
    }

}
