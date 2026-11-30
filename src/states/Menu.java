package states;

import java.util.ArrayList;
import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Arcade;
import niveaux.Niveau;
import niveaux.Terre;
import objets.Bouton;
import objets.Fusee;
import objets.ImageFiles;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Rectangle;
import org.newdawn.slick.state.BasicGameState;
import org.newdawn.slick.state.StateBasedGame;
import pieces.Ailerons;
import pieces.Cockpit;
import pieces.Direction;
import pieces.FuelTank;
import pieces.Moteur;
import pieces.Nez;
import pieces.Piece;

/**
 * Le menu principal du jeu.
 *
 * @author omega op
 */
public class Menu extends BasicGameState {

    private StateBasedGame game;
    private Image imgBackground, imgPorteGauche, imgPorteDroite;
    private Bouton btnAventure, btnArcade, btnInstructions, btnQuitter;
    private ArrayList<Piece> listePiecesVaisseauBasique;
    private Niveau niveauActuel;

    /**
     * @return l'index de ce state
     */
    @Override
    public int getID() {
        return 0;
    }

    /**
     * Le niveau actuel est initialisé à la terre.
     */
    public Menu() {
        try {
            niveauActuel = new Terre(ImageFiles.getTerreBackground(), ImageFiles.getTerreMonstres(), ImageFiles.getTerreAsteroides(), ImageFiles.getTerreBoss());
        } catch (SlickException ex) {
            Logger.getLogger(Menu.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

    /**
     * Initialisation du menu avant de commencer le jeu. Les boutons, images et autres variables sont initialisées.
     * @param gc: le conteneur de ce jeu. N'est pas utilisé dans la méthode.
     * @param sbg: le jeu qui est joué.
     * @throws SlickException
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) throws SlickException {

        listePiecesVaisseauBasique = new ArrayList();
        initialiseVaisseau();
        game = sbg;
        imgBackground = ImageFiles.getMenuBackground();
        imgPorteGauche = ImageFiles.getPorteGauche();
        imgPorteDroite = ImageFiles.getPorteDroite();

        btnAventure = new Bouton(ImageFiles.getMenuBtnAventure());
        btnAventure.setHitbox(new Rectangle(180, 300, 391, 71));

        btnArcade = new Bouton(ImageFiles.getMenuBtnArcade());
        btnArcade.setHitbox(new Rectangle(180, 420, 391, 71));

        btnInstructions = new Bouton(ImageFiles.getMenuBtnInstructions());
        btnInstructions.setHitbox(new Rectangle(180, 540, 391, 71));

        btnQuitter = new Bouton(ImageFiles.getMenuBtnQuitter());
        btnQuitter.setHitbox(new Rectangle(180, 660, 391, 71));

    }

    /**
     * Affiche le menu 
     * @param gc: le conteneur de ce jeu.
     * @param sbg: le jeu qui est joué.
     * @param g la composante graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        g.drawImage(imgBackground, 100, 0);
        g.drawImage(imgPorteGauche, 0, 0);
        g.drawImage(imgPorteDroite, 650, 0);
        btnAventure.render();
        btnArcade.render();
        btnQuitter.render();
        btnInstructions.render();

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
     * Détecte l'action de la souris
     *
     * @param i: le bouton de souris pressé
     * @param i1: la coordonnée en x de la souris
     * @param i2: la coordonnée en y de la souris
     */
    @Override
    public void mousePressed(int i, int i1, int i2) {

        if (btnAventure.getHitbox().contains(i1, i2)) {
            ((Hangar) game.getState(2)).creerNouveauHangar(niveauActuel);
            game.enterState(1);
        }

        if (btnArcade.getHitbox().contains(i1, i2)) {
            Fusee.getInstance().construireVaisseau(listePiecesVaisseauBasique);
            try {
                ((FenetreJeu) game.getState(4)).nouvelleScene(new Arcade(ImageFiles.getTerreBackground(), ImageFiles.getTerreMonstres(), ImageFiles.getTerreAsteroides(), ImageFiles.getTerreBoss()), 1);
            } catch (SlickException ex) {
                Logger.getLogger(Menu.class.getName()).log(Level.SEVERE, null, ex);
            }
            game.enterState(4);
        }

        if (btnInstructions.getHitbox().contains(i1, i2)) {
            game.enterState(9);
        }

        if (btnQuitter.getHitbox().contains(i1, i2)) {
            System.exit(0);
        }

    }

    private void initialiseVaisseau() {
        try {
            Cockpit cockpit = new Cockpit(ImageFiles.getPieceCockpit());
            cockpit.setRectHitbox(new Rectangle(75, 75, 75, 75));
            cockpit.setMasse(500);

            FuelTank fuel = new FuelTank(ImageFiles.getPieceFuelTankBleu());
            fuel.setMasseTank(250);
            fuel.setMasseFuel(100000);
            fuel.setRectHitbox(new Rectangle(75, 150, 75, 75));

            Moteur moteur = new Moteur(ImageFiles.getPieceMoteurRose());
            moteur.setMasse(1500);
            moteur.setIspAir(12550);
            moteur.setIspVide(14525);
            moteur.setPoussee(2600);
            moteur.setRectHitbox(new Rectangle(75, 225, 75, 75));

            Nez nez = new Nez(ImageFiles.getPieceNezBleu());
            nez.setNbrLasers(1);
            nez.setMasse(30);
            nez.setPointe(Direction.HAUT);
            nez.setRectHitbox(new Rectangle(75, 0, 75, 75));

            Ailerons aileronDroit = new Ailerons(ImageFiles.getPieceAileronDuridDroite());
            aileronDroit.setMasse(25);
            aileronDroit.setAerodynamisme(30);
            aileronDroit.setRectHitbox(new Rectangle(150, 75, 75, 75));

            Ailerons aileronGauche = new Ailerons(ImageFiles.getPieceAileronDuridGauche());
            aileronGauche.setMasse(25);
            aileronGauche.setAerodynamisme(30);
            aileronGauche.setRectHitbox(new Rectangle(0, 75, 75, 75));

            listePiecesVaisseauBasique.add(cockpit);
            listePiecesVaisseauBasique.add(aileronDroit);
            listePiecesVaisseauBasique.add(aileronGauche);
            listePiecesVaisseauBasique.add(moteur);
            listePiecesVaisseauBasique.add(nez);
            listePiecesVaisseauBasique.add(fuel);

        } catch (SlickException ex) {
            Logger.getLogger(Fusee.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

}
