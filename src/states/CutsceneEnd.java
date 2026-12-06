package states;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.util.logging.Level;
import java.util.logging.Logger;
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

public class CutsceneEnd extends BasicGameState {

    private StateBasedGame game;
    private Bouton btnMenu;
    private int nbAltitude, nbKill, nbAst, bestNbAltitude, bestNbAst, bestNbKill;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 6;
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
        btnMenu = new Bouton(new Image(ImageFiles.getBtnOptionsRetourMenu()));
        btnMenu.setHitbox(new Rectangle(250, 675, 250, 100));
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
        g.drawImage(ImageFiles.getCutsceneEnd(), 0, 0);
        btnMenu.render();

        g.drawImage(ImageFiles.getClassement(), 360, 405);
        g.drawImage(ImageFiles.getVotrepartie(), 10, 405);

        g.drawString("Altitude: " + nbAltitude + " km", 70, 505);
        g.drawString("Astéroides detruits: " + nbAst, 70, 535);
        g.drawString("Monstres tués: " + nbKill, 70, 565);

        g.drawString("Altitude: " + bestNbAltitude + " km", 420, 505);
        g.drawString("Astéroides detruits: " + bestNbAst, 420, 535);
        g.drawString("Monstres tués: " + bestNbKill, 420, 565);

        g.drawLine(357, 415, 357, 615);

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
            game.enterState(0);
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

        if (btnMenu.getHitbox().contains(x, y)) {
            game.enterState(0);
        }
    }

    /**
     *
     * @param altitude
     * @param nbAst
     * @param nbKill
     */
    public void newCutsceneEnd(int altitude, int nbAst, int nbKill) {

        this.nbAltitude = altitude;
        this.nbAst = nbAst;
        this.nbKill = nbKill;
        saveScore();
        readLeaderBoard();
    }

    private void saveScore() {
        FileWriter fw = null;
        try {
            String score = nbAltitude + "-" + nbAst + "-" + nbKill;
            fw = new FileWriter(WebPaths.writePath("config/Leaderboard.txt"), true);
            BufferedWriter bw = new BufferedWriter(fw);
            bw.newLine();
            bw.write(score);

            bw.close();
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
                String[] shizz = str.split("-");
                if (compteur < 1) {
                    bestAltTemp = Double.parseDouble(shizz[0]);
                    bestnbAstTemp = Double.parseDouble(shizz[1]);
                    bestnbKillTemp = Double.parseDouble(shizz[2]);
                } else {
                    if (bestAltTemp < Double.parseDouble(shizz[0])) {
                        bestAltTemp = Double.parseDouble(shizz[0]);
                    }
                    if (bestnbAstTemp < Double.parseDouble(shizz[1])) {
                        bestnbAstTemp = Double.parseDouble(shizz[1]);
                    }
                    if (bestnbKillTemp < Double.parseDouble(shizz[2])) {
                        bestnbKillTemp = Double.parseDouble(shizz[2]);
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

}
