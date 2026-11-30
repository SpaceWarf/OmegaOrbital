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
 * menu des options
 * @author omega op
 */
public class Options extends BasicGameState {

    private Game1 game;
    private Bouton btnReprendre, btnRetourHangar, btnRetourMenu, btnInstructions, btnRetourHangarGrayed;
    private boolean isTerre = true;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 8;
    }

    /**
     * initialise les boutons
     * @param gc: le conteneur de ce jeu. N'est pas utilisé dans la méthode.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {

        game = (Game1) sbg;

        btnReprendre = new Bouton(new Image(ImageFiles.getBtnOptionsReprendre()));
        btnReprendre.setHitbox(new Rectangle(250, 125, 250, 100));

        btnRetourMenu = new Bouton(new Image(ImageFiles.getBtnOptionsRetourMenu()));
        btnRetourMenu.setHitbox(new Rectangle(250, 275, 250, 100));

        btnRetourHangar = new Bouton(new Image(ImageFiles.getBtnOptionsRetourHangar()));
        btnRetourHangar.setHitbox(new Rectangle(250, 425, 250, 100));
        
        btnRetourHangarGrayed = new Bouton(new Image(ImageFiles.getBtnOptionsRetourHangarGrayed()));
        btnRetourHangarGrayed.setHitbox(new Rectangle(250, 425, 250, 100));

        btnInstructions = new Bouton(new Image(ImageFiles.getBtnOptionsInstructions()));
        btnInstructions.setHitbox(new Rectangle(250, 575, 250, 100));
    }

    /**
     * affiche le menu d'options
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        g.drawImage(ImageFiles.getBackgroundOptions(), 0, 0);

        btnReprendre.render();
        btnInstructions.render();
        if (isTerre) {
            btnRetourHangar.render();
        } else {
            btnRetourHangarGrayed.render();
        }
        btnRetourMenu.render();
    }

    /**
     * 
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param i: le temps en millisecondes depuis la dernière update
     */
    @Override
    public void update(GameContainer gc, StateBasedGame sbg, int i) {

    }
    
    /**
     *
     * @param isTerre
     */
    public void isTerre(boolean isTerre){
        this.isTerre = isTerre;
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
     * Détecte l'action de la souris
     *
     * @param button: le bouton de souris pressé
     * @param x: la coordonnée en x de la souris
     * @param y: la coordonnée en y de la souris
     */
    @Override
    public void mousePressed(int button, int x, int y) {

        if (btnReprendre.getHitbox().contains(x, y)) {
            game.enterState(game.getLastState());
        }

        if (btnRetourHangar.getHitbox().contains(x, y) && isTerre) {
            game.enterState(2);
        }

        if (btnRetourMenu.getHitbox().contains(x, y)) {
            game.enterState(0);
        }

        if (btnInstructions.getHitbox().contains(x, y)) {
            game.enterState(9);
        }
    }

}
