package states;

import java.io.BufferedReader;
import java.io.BufferedWriter;

import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Arcade;
import niveaux.Mars;
import objets.Bouton;
import objets.ImageFiles;
import objets.WebPaths;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.Input;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;

/**
 * Le message de game over de la fin
 * @author omega op
 */
public class FinPartie extends BasicGameState {

    private int nbAltitude, nbAst, nbKill, bestNbAltitude = 0, bestNbAst = 0, bestNbKill = 0;
    private StateBasedGame game;
    private Bouton btnRetourMenu;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 7;
    }

    /**
     * Initialise les variables de score
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {
        game = sbg;
        bestNbAltitude = 0;
        bestNbAst = 0;
        bestNbKill = 0;

    }

    /**
     * Affiche l'état
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        g.drawImage(ImageFiles.getDeathScreen(), 0, 0);
        g.drawImage(ImageFiles.getClassement(), 360, 400);
        g.drawImage(ImageFiles.getVotrepartie(), 10, 400);

        btnRetourMenu = new Bouton(new Image(ImageFiles.getBtnOptionsRetourMenu()));
        btnRetourMenu.setHitbox(new Rectangle(250, 700, 250, 100));
        btnRetourMenu.render();

        g.drawString("Altitude: " + nbAltitude + " km", 70, 500);
        g.drawString("Astéroides detruits: " + nbAst, 70, 530);
        g.drawString("Monstres tués: " + nbKill, 70, 560);

        g.drawString("Altitude: " + bestNbAltitude + " km", 420, 500);
        g.drawString("Astéroides detruits: " + bestNbAst, 420, 530);
        g.drawString("Monstres tués: " + bestNbKill, 420, 560);

        g.drawLine(357, 410, 357, 610);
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
     * Crée un nouveau tableau des scores
     * @param altitude l'altitude obtenue par le joueur
     * @param nbAst le nombre d'astéroides détruits par le joueur
     * @param nbKill le nombre de monstres tués par le joueur
     */
    public void newEndGame(int altitude, int nbAst, int nbKill) {

        this.nbAltitude = altitude;
        this.nbAst = nbAst;
        this.nbKill = nbKill;
        saveScore();
        readLeaderBoard();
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
            game.enterState(8);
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
        if (btnRetourMenu.getHitbox().contains(x, y)) {
            game.enterState(0);
        }
    }

    private void readLeaderBoard() {
        BufferedReader br;
        double bestAltTemp = 0;
        double bestnbAstTemp = 0;
        double bestnbKillTemp = 0;

        int compteur = 0;
        try {
            //leaderboard
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/Leaderboard.txt")));

            br.readLine();
            String str = br.readLine();
            while (str != null) {
                String[] tiret = str.split("-");
                if (compteur < 1) {
                    bestAltTemp = Double.parseDouble(tiret[0]);
                    bestnbAstTemp = Double.parseDouble(tiret[1]);
                    bestnbKillTemp = Double.parseDouble(tiret[2]);
                } else {
                    if (bestAltTemp < Double.parseDouble(tiret[0])) {
                        bestAltTemp = Double.parseDouble(tiret[0]);
                    }
                    if (bestnbAstTemp < Double.parseDouble(tiret[1])) {
                        bestnbAstTemp = Double.parseDouble(tiret[1]);
                    }
                    if (bestnbKillTemp < Double.parseDouble(tiret[2])) {
                        bestnbKillTemp = Double.parseDouble(tiret[2]);
                    }

                }
                compteur++;
                str = br.readLine();
            }
            br.close();

            bestNbAltitude = (int) bestAltTemp;
            bestNbAst = (int) bestnbAstTemp;
            bestNbKill = (int) bestnbKillTemp;

        } catch (IOException ex) {
            Logger.getLogger(FinPartie.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

    private void saveScore() {
        FileWriter fw = null;
        try {
            String score = nbAltitude + "-" + nbAst + "-" + nbKill;
            fw = new FileWriter(WebPaths.writePath("config/Leaderboard.txt"), true);
            try (BufferedWriter bw = new BufferedWriter(fw)) {
                bw.newLine();
                bw.write(score);
            }
        } catch (IOException ex) {
            Logger.getLogger(FinPartie.class.getName()).log(Level.SEVERE, null, ex);
        } finally {
            try {
                fw.close();
            } catch (IOException ex) {
                Logger.getLogger(FinPartie.class.getName()).log(Level.SEVERE, null, ex);
            }
        }
    }

}
