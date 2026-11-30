package main;

import states.Game1;
import states.FenetreJeu;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.AppGameContainer;
import org.newdawn.slick.SlickException;

public class Main {

    /**
     *
     * @param args apres 2 ans d'informatique on ne sait pas cest quoi le args
     */
    public static void main(String[] args) {

        try {

            AppGameContainer appgc;
            appgc = new AppGameContainer(new Game1("Oméga Orbitale: Ingénieur Spatial"));

            appgc.setDisplayMode(750, 800, false);
            appgc.setTargetFrameRate(144);
            appgc.setShowFPS(false);
            appgc.start();

        } catch (SlickException ex) {
            Logger.getLogger(FenetreJeu.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

}
