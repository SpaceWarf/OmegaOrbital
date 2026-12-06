package states;

import java.io.BufferedReader;
import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;
import niveaux.Niveau;
import niveaux.Terre;
import objets.Affichable;
import objets.Bouton;
import objets.Equations;
import objets.Fusee;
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
import pieces.Ailerons;
import pieces.Cockpit;
import pieces.Direction;
import pieces.FuelTank;
import pieces.Moteur;
import pieces.Nez;
import pieces.Piece;
import pieces.Structure;

/**
 *
 * Cette classe représente l'état du jeu ou on construit son vaisseau.
 *
 */
public class Hangar extends BasicGameState {

    private Image imgBackground;
    private Image imgMessage;
    private Image imgCentreMasse;
    private Image imgCentrePoussee;

    private boolean isPieceEnDeplacement = false, isPiecePrecedemmentPlacee = false, isAfficheTexte = false;

    private StateBasedGame game;

    private Piece pieceDeplacee;
    private Piece piecePrecedente;
    private Piece cockpit;

    private Bouton btnTrash, btnBas, btnHaut, btnGauche, btnDroite, btnNez, btnTank, btnMoteur, btnAilerons, btnOptions, btnAutre, btnDecollage;

    private ArrayList<Piece> listePiecesAPlacer;
    private ArrayList<Piece> listePiecesAffichees;
    private ArrayList<Piece> listePiecesPlacees;
    private ArrayList<Piece> listePieceBougee;
    private ArrayList<Bouton> listeBoutons;
    private ArrayList<Affichable> listeAAfficher;

    private final int DIST_DEPLACEMENT = 5;
    private final int LARGEUR_PIECE = 75;

    private Input input;

    private Niveau niveauActuel;

    private String messageTexte;

    /**
     * Donne l'indice de l'état hangar (1)
     *
     * @return l'indice qui identifie cet état du jeu.
     */
    @Override
    public int getID() {
        return 2;
    }

    /**
     *
     * Méthode qui initialise le hangar avant de commencer le jeu. On définit
     * que le premier niveau serait la terre. On instancie les boutons. On
     * instancie les pièces.
     *
     * @param gc: le conteneur de ce jeu. N'est pas utilisé dans la méthode.
     * @param sbg: le jeu qui est joué.
     */
    @Override
    public void init(GameContainer gc, StateBasedGame sbg) {

        try {
            niveauActuel = new Terre(ImageFiles.getTerreBackground(), ImageFiles.getTerreMonstres(), ImageFiles.getTerreAsteroides(), ImageFiles.getTerreBoss());
            input = new Input(800);
            game = sbg;
            imgBackground = ImageFiles.getHangarBackground();
            imgMessage = ImageFiles.getHangarMessage();
            imgCentreMasse = ImageFiles.getCentreMasse();
            imgCentrePoussee = ImageFiles.getCentrePoussee();
            messageTexte = "";
        } catch (SlickException ex) {
            Logger.getLogger(Hangar.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    /**
     * Affiche le hangar
     *
     * @param gc: le conteneur de ce jeu. N'est pas utilisé dans la méthode.
     * @param sbg: le jeu qui est joué. N'est pas utilisé dans la méthode.
     * @param g: l'élément graphique
     * @throws SlickException
     */
    @Override
    public void render(GameContainer gc, StateBasedGame sbg, Graphics g) throws SlickException {

        g.drawImage(imgBackground, 0, 0);
        g.drawImage(imgMessage, 40, 30);

        //g.setColor(Color.yellow);
        //afficher tous les objets d'un coup
        for (Affichable a : listeAAfficher) {
            a.render();
        }
        g.drawImage(imgCentreMasse, Equations.calculeCentreDeMasse(listePiecesPlacees).x - imgCentreMasse.getWidth() / 2, Equations.calculeCentreDeMasse(listePiecesPlacees).y - imgCentreMasse.getHeight() / 2);
        if (Equations.calculeCentreDePoussee(listePiecesPlacees).length() != 0) {
            g.drawImage(imgCentrePoussee, Equations.calculeCentreDePoussee(listePiecesPlacees).x - imgCentrePoussee.getWidth() / 2, Equations.calculeCentreDePoussee(listePiecesPlacees).y - imgCentrePoussee.getHeight() / 2);
        }
        //on veut que les vignettes soient au dessus de tout, alors on les affiche en dernier

        g.drawImage(ImageFiles.getHudContour(), 550, 0);

        for (Bouton b : listeBoutons) {
            b.render();
        }
        for (Piece p : listePiecesAffichees) {
            p.render();
        }
        for (Affichable a : listeAAfficher) {
            if (a instanceof Piece) {
                if (((Piece) a).isCliquee()) {
                    ((Piece) a).renderVignette(g);
                }
            }
        }

        if (isAfficheTexte) {
            g.drawString(messageTexte, 100, 650);
        }

    }

    /**
     * Met le hangar à jour
     *
     * @param gc: le conteneur de ce jeu. N'est pas utilisé dans la méthode.
     * @param sbg: le jeu qui est joué. N'est pas utilisé dans la méthode.
     * @param i: le temps en millisecondes depuis la dernière update
     * @throws SlickException
     */
    @Override
    public void update(GameContainer gc, StateBasedGame sbg, int i) throws SlickException {
        for (Piece p : listePiecesPlacees) {
            if (p.getMasse() == 0) {
                listePieceBougee.add(p);
            }
        }
        listeAAfficher.clear();
        listePiecesPlacees.removeAll(listePieceBougee);
        listePieceBougee.clear();

        if (isPieceEnDeplacement) {
            pieceDeplacee.setRectHitbox(new Rectangle(input.getMouseX(), input.getMouseY(), pieceDeplacee.getWIDTH(), pieceDeplacee.getHEIGHT()));
            listeAAfficher.add(pieceDeplacee);
        }

        listeAAfficher.addAll(listePiecesPlacees);
        listeAAfficher.addAll(listePiecesAffichees);
        listeAAfficher.addAll(listeBoutons);

        déplacerVaisseau();
    }

    /**
     * Crée un nouveau hangar avec un nouveau niveau après Appelé chaque fois
     * qu'on se prépare à entrer dans le hangar une nouvelle fois
     *
     * @param niveauActuel: le niveau par lequel le jeu commencera par la suite.
     */
    public void creerNouveauHangar(Niveau niveauActuel) {
        try {
            listePiecesAPlacer = new ArrayList();
            listePiecesAffichees = new ArrayList();
            listePiecesPlacees = new ArrayList();
            listePieceBougee = new ArrayList();
            listeBoutons = new ArrayList();
            listeAAfficher = new ArrayList();
            this.niveauActuel = niveauActuel;

            instancieBoutons();
            initialisePieces();

        } catch (SlickException ex) {
            Logger.getLogger(Hangar.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

    /**
     * Détecte les touches pressées
     *
     * @param key: la touche qui a été relachée
     * @param c: le caractère de la touche relachée
     */
    @Override
    public void keyReleased(int key, char c) {

        if (key == Input.KEY_1 || key == Input.KEY_ENTER) {
            remplisTrous();
            Fusee.getInstance().construireVaisseau(listePiecesPlacees);
            ((Decollage) game.getState(3)).nouveauDecollage(niveauActuel);
            game.enterState(3);
        }
        if (key == Input.KEY_ESCAPE) {

            ((Options) game.getState(8)).isTerre(true);
            game.enterState(8);
        }
        if (key == Input.KEY_0) {
            listePiecesPlacees.clear();
            listePiecesPlacees.add(cockpit);
            reinitCockpit();
        }
        if (key == Input.KEY_SPACE) {
            if (isPieceEnDeplacement && isConnected(cockpit)) {
                isPieceEnDeplacement = false;
            }
        }
    }

    /**
     * Utilise les flèches du clavier pour déplacer le vaisseau de façon
     * continue
     */
    public void déplacerVaisseau() {

        if (input.isKeyDown(Input.KEY_DOWN) || input.isKeyDown(Input.KEY_S)) {
            move(DIST_DEPLACEMENT);
        }
        if (input.isKeyDown(Input.KEY_UP) || input.isKeyDown(Input.KEY_W)) {
            move(-DIST_DEPLACEMENT);
        }
        if (input.isKeyDown(Input.KEY_LEFT) || input.isKeyDown(Input.KEY_A)) {
            translate(-DIST_DEPLACEMENT);
        }
        if (input.isKeyDown(Input.KEY_RIGHT) || input.isKeyDown(Input.KEY_D)) {
            translate(DIST_DEPLACEMENT);
        }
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

        if (i == 0) {
            if (btnBas.getHitbox().contains(i1, i2)) {
                move(LARGEUR_PIECE);
            } else if (btnHaut.getHitbox().contains(i1, i2)) {
                move(-LARGEUR_PIECE);
            } else if (btnGauche.getHitbox().contains(i1, i2)) {
                translate(-LARGEUR_PIECE);
            } else if (btnDroite.getHitbox().contains(i1, i2)) {
                translate(LARGEUR_PIECE);
            } else if (btnNez.getHitbox().contains(i1, i2)) {

                listePiecesAffichees.clear();
                int nbr = 0;
                for (Piece img : listePiecesAPlacer) {
                    if (img instanceof Nez) {
                        listePiecesAffichees.add(img);
                        img.setRectHitbox(new Rectangle(600, 325 + (nbr * 78), 75, 75));
                        nbr++;
                    }
                }

            } else if (btnAilerons.getHitbox().contains(i1, i2)) {
                listePiecesAffichees.clear();
                int nbr = 0;
                for (Piece piece : listePiecesAPlacer) {
                    if (piece instanceof Ailerons) {
                        listePiecesAffichees.add(piece);
                        piece.setRectHitbox(new Rectangle(600, 325 + (nbr * 78), 75, 75));
                        nbr++;
                    }
                }
            } else if (btnMoteur.getHitbox().contains(i1, i2)) {
                listePiecesAffichees.clear();
                int nbr = 0;
                for (Piece piece : listePiecesAPlacer) {
                    if (piece instanceof Moteur) {
                        listePiecesAffichees.add(piece);
                        piece.setRectHitbox(new Rectangle(600, 325 + (nbr * 78), 75, 75));
                        nbr++;
                    }
                }
            } else if (btnTank.getHitbox().contains(i1, i2)) {
                listePiecesAffichees.clear();
                int nbr = 0;
                for (Piece piece : listePiecesAPlacer) {
                    if (piece instanceof FuelTank) {
                        listePiecesAffichees.add(piece);
                        piece.setRectHitbox(new Rectangle(600, 325 + (nbr * 78), 75, 75));
                        nbr++;
                    }
                }
            } else if (btnAutre.getHitbox().contains(i1, i2)) {
                listePiecesAffichees.clear();
                int nbr = 0;
                for (Piece piece : listePiecesAPlacer) {
                    if (piece instanceof Structure) {
                        listePiecesAffichees.add(piece);
                        piece.setRectHitbox(new Rectangle(600, 325 + (nbr * 78), 75, 75));
                        nbr++;
                    }
                }
            } else if (btnOptions.getHitbox().contains(i1, i2)) {
                ((Options) game.getState(8)).isTerre(true);
                game.enterState(8);
            } else if (btnTrash.getHitbox().contains(i1, i2)) {
                listePiecesPlacees.clear();
                listePiecesPlacees.add(cockpit);
                reinitCockpit();
            } else if (btnDecollage.getHitbox().contains(i1, i2)) {

                remplisTrous();
                Fusee.getInstance().construireVaisseau(listePiecesPlacees);
                ((Decollage) game.getState(3)).nouveauDecollage(niveauActuel);
                game.enterState(3);

            } else {
                for (Piece piece : listePiecesAffichees) {
                    if (piece.getRectHitbox().contains(i1, i2)) {

                        isPieceEnDeplacement = true;
                        if (piece instanceof Nez) {
                            pieceDeplacee = ((Nez) piece).retourneCopie();
                        } else if (piece instanceof Moteur) {
                            pieceDeplacee = ((Moteur) piece).retourneCopie();
                        } else if (piece instanceof Ailerons) {
                            pieceDeplacee = ((Ailerons) piece).retourneCopie();
                        } else if (piece instanceof FuelTank) {
                            pieceDeplacee = ((FuelTank) piece).retourneCopie();
                        } else if (piece instanceof Structure) {
                            pieceDeplacee = ((Structure) piece).retourneCopie();
                        }
                    }
                }
                for (Piece piece : listePiecesPlacees) {
                    if (piece.getRectHitbox().contains(i1, i2) && !piece.equals(cockpit)) {
                        isPiecePrecedemmentPlacee = true;
                        isPieceEnDeplacement = true;
                        if (piece instanceof Nez) {
                            pieceDeplacee = ((Nez) piece).retourneCopie();
                            piecePrecedente = ((Nez) piece).retourneCopie();
                        } else if (piece instanceof Moteur) {
                            pieceDeplacee = ((Moteur) piece).retourneCopie();
                            piecePrecedente = ((Moteur) piece).retourneCopie();
                        } else if (piece instanceof Ailerons) {
                            pieceDeplacee = ((Ailerons) piece).retourneCopie();
                            piecePrecedente = ((Ailerons) piece).retourneCopie();
                        } else if (piece instanceof FuelTank) {
                            pieceDeplacee = ((FuelTank) piece).retourneCopie();
                            piecePrecedente = ((FuelTank) piece).retourneCopie();
                        } else if (piece instanceof Structure) {
                            pieceDeplacee = ((Structure) piece).retourneCopie();
                            piecePrecedente = ((Structure) piece).retourneCopie();
                        }
                        piecePrecedente.setMap(piece.getMap());
                        piece.detruitPiece();
                        listePieceBougee.add(piece);

                    }

                }
            }

        } else if (i == 1) {
            for (Piece pie : listePiecesPlacees) {
                if (pie.getRectHitbox().contains(i1, i2)) {

                    pie.setCliquee(true);
                    pie.setxVignette(i1);
                    pie.setyVignette(i2);
                }
            }
            for (Piece pie : listePiecesAffichees) {
                if (pie.getRectHitbox().contains(i1, i2)) {
                    pie.setCliquee(true);
                    pie.setxVignette(i1);
                    pie.setyVignette(i2);
                }
            }
        }
    }

    /**
     * Détecte le relâchement de la souris
     *
     * @param i: le bouton de souris relaché
     * @param i1: la coordonnée en x de la souris
     * @param i2: la coordonnée en y de la souris
     */
    @Override
    public void mouseReleased(int i, int i1, int i2) {
        if (isPieceEnDeplacement) {
            trouveSiOnPlace();
            isPieceEnDeplacement = false;
        }
        for (Piece pie : listePiecesAPlacer) {
            if (pie.isCliquee()) {
                pie.setCliquee(false);
            }
        }
        for (Piece pie : listePiecesPlacees) {
            if (pie.isCliquee()) {
                pie.setCliquee(false);
            }
        }
    }

    private void trouveSiOnPlace() {
        boolean superpose = true;
        HashMap<Piece, Direction> toucheQuoi = new HashMap();

        for (Piece pie : listePiecesPlacees) {
            if (pie.getRectCentre().intersects(pieceDeplacee.getRectHitbox())) {
                superpose = false;
            }
            toucheQuoi.put(pie, pie.trouveDirectionTouchee(pieceDeplacee.getRectHitbox()));
        }

        for (Piece pie : toucheQuoi.keySet()) {
            if (toucheQuoi.get(pie) != Direction.NONE) {
                if (pieceDeplacee.accept(pie, toucheQuoi.get(pie), true)) {
                    pieceDeplacee.touche(pie, toucheQuoi.get(pie));
                }
            }
        }

        if (isConnected(pieceDeplacee) && superpose) {
            pieceDeplacee.placePiece();
            pieceDeplacee.setPlacee(true);
            listePiecesPlacees.add(pieceDeplacee);
        } else {
            //afficheMessage("Vous ne pouvez pas placer le " + pieceDeplacee.getName() + " comme ça");
            if (isPiecePrecedemmentPlacee && !isConnected(cockpit)) {
                piecePrecedente.placePiece();
                piecePrecedente.setPlacee(true);
                listePiecesPlacees.add(piecePrecedente);
            }
        }

    }

    private boolean isConnected(Piece piece) {

        HashMap<Piece, Boolean> map = new HashMap();

        for (Piece pie : listePiecesPlacees) {

            map.put(pie, false);
        }
        map.put(piece, true);

        Equations.recursConnect(piece, map);
        return !map.containsValue(false);
    }


    private void afficheMessage(String imgMessage) {
        messageTexte = imgMessage;
        isAfficheTexte = true;
    }

    private void move(int i) {
        for (Piece pie : listePiecesPlacees) {
            pie.setRectHitbox(new Rectangle(pie.getX(), pie.getY() + i, pie.getWIDTH(), pie.getHEIGHT()));
        }
    }

    private void translate(int i) {
        for (Piece pie : listePiecesPlacees) {
            pie.setRectHitbox(new Rectangle(pie.getX() + i, pie.getY(), pie.getWIDTH(), pie.getHEIGHT()));
        }
    }

    private void reinitCockpit() {

        cockpit.retireTout();

    }

    private void instancieBoutons() {

        btnTrash = new Bouton(ImageFiles.getHangarBtnTrash());
        btnBas = new Bouton(ImageFiles.getHangarBtnFlecheBas());
        btnHaut = new Bouton(ImageFiles.getHangarBtnFlecheHaut());
        btnGauche = new Bouton(ImageFiles.getHangarBtnFlecheGauche());
        btnDroite = new Bouton(ImageFiles.getHangarBtnFlecheDroite());
        btnNez = new Bouton(ImageFiles.getHangarOngletNez());
        btnAilerons = new Bouton(ImageFiles.getHangarOngletAilerons());
        btnMoteur = new Bouton(ImageFiles.getHangarOngletMoteurs());
        btnTank = new Bouton(ImageFiles.getHangarOngletFuelTanks());
        btnOptions = new Bouton(ImageFiles.getHangarBtnOptionsHg());
        btnAutre = new Bouton(ImageFiles.getHangarOngletAutre());
        btnDecollage = new Bouton(ImageFiles.getBtnDecollage());

        btnTrash.setHitbox(new Rectangle(580, 720, 50, 62));
        btnBas.setHitbox(new Rectangle(50, 210, 42, 56));
        btnHaut.setHitbox(new Rectangle(50, 130, 42, 56));
        btnGauche.setHitbox(new Rectangle(5, 175, 56, 42));
        btnDroite.setHitbox(new Rectangle(80, 175, 56, 42));
        btnNez.setHitbox(new Rectangle(585, 70, 134, 34));//
        btnAilerons.setHitbox(new Rectangle(585, 115, 134, 34));//
        btnMoteur.setHitbox(new Rectangle(585, 200, 134, 34));//
        btnTank.setHitbox(new Rectangle(585, 160, 134, 34));//
        btnOptions.setHitbox(new Rectangle(650, 720, 60, 65));
        btnAutre.setHitbox(new Rectangle(585, 240, 134, 34));//
        btnDecollage.setHitbox(new Rectangle(460, 750, 80, 42));

        listeBoutons.add(btnTrash);
        listeBoutons.add(btnBas);
        listeBoutons.add(btnHaut);
        listeBoutons.add(btnGauche);
        listeBoutons.add(btnDroite);
        listeBoutons.add(btnNez);
        listeBoutons.add(btnAilerons);
        listeBoutons.add(btnTank);
        listeBoutons.add(btnMoteur);
        listeBoutons.add(btnOptions);
        listeBoutons.add(btnAutre);
        listeBoutons.add(btnDecollage);

    }

    private void initialisePieces() throws SlickException {

        BufferedReader br;
        try {
            int compteur = 0;
            //moteurs
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/Moteur.txt")));
            br.readLine();
            String str = br.readLine();
            String[] tabLignes;
            while (str != null) {
                tabLignes = str.split("-");
                listePiecesAPlacer.add(new Moteur(tabLignes[1]));
                listePiecesAPlacer.get(compteur).setName(tabLignes[0]);

                ((Moteur) listePiecesAPlacer.get(compteur)).setIspAir(Double.parseDouble(tabLignes[3]));
                ((Moteur) listePiecesAPlacer.get(compteur)).setIspVide(Double.parseDouble(tabLignes[4]));
                ((Moteur) listePiecesAPlacer.get(compteur)).setPoussee(Double.parseDouble(tabLignes[5]));
                listePiecesAPlacer.get(compteur).setMasse(Double.parseDouble(tabLignes[2]));
                compteur++;
                str = br.readLine();
            }
            br.close();
            //ailerons
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/Ailerons.txt")));
            br.readLine();
            str = br.readLine();
            while (str != null) {
                tabLignes = str.split("-");
                listePiecesAPlacer.add(new Ailerons(tabLignes[1]));
                listePiecesAPlacer.get(compteur).setName(tabLignes[0]);

                ((Ailerons) listePiecesAPlacer.get(compteur)).setAerodynamisme(Double.parseDouble(tabLignes[3]));
                listePiecesAPlacer.get(compteur).setMasse(Double.parseDouble(tabLignes[2]));
                compteur++;
                str = br.readLine();
            }
            br.close();
            //nez
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/Nez.txt")));
            br.readLine();
            str = br.readLine();
            while (str != null) {
                tabLignes = str.split("-");
                listePiecesAPlacer.add(new Nez(tabLignes[1]));
                listePiecesAPlacer.get(compteur).setName(tabLignes[0]);
                ((Nez) listePiecesAPlacer.get(compteur)).setNbrLasers(Integer.parseInt(tabLignes[3]));
                listePiecesAPlacer.get(compteur).setMasse(Double.parseDouble(tabLignes[2]));
                compteur++;
                str = br.readLine();
            }
            br.close();
            //tank
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/FuelTank.txt")));
            br.readLine();
            str = br.readLine();
            while (str != null) {
                tabLignes = str.split("-");
                listePiecesAPlacer.add(new FuelTank(tabLignes[1]));
                listePiecesAPlacer.get(compteur).setName(tabLignes[0]);
                ((FuelTank) listePiecesAPlacer.get(compteur)).setMasseFuel(Double.parseDouble(tabLignes[3]));
                listePiecesAPlacer.get(compteur).setMasse(Double.parseDouble(tabLignes[2]));
                compteur++;
                str = br.readLine();
            }
            br.close();
            //Structures
            br = new BufferedReader(new FileReader(WebPaths.readPath("config/Structure.txt")));
            br.readLine();
            str = br.readLine();
            while (str != null) {
                tabLignes = str.split("-");
                listePiecesAPlacer.add(new Structure(tabLignes[1]));
                listePiecesAPlacer.get(compteur).setName(tabLignes[0]);
                listePiecesAPlacer.get(compteur).setMasse(Double.parseDouble(tabLignes[2]));
                compteur++;
                str = br.readLine();
            }
            br.close();

            cockpit = new Cockpit(ImageFiles.getPieceCockpit());
            cockpit.setRectHitbox(new Rectangle(260, 360, 75, 75));
            cockpit.setMasse(500);
            listePiecesPlacees.add(cockpit);

        } catch (FileNotFoundException ex) {
            Logger.getLogger(Hangar.class.getName()).log(Level.SEVERE, null, ex);
        } catch (IOException ex) {
            Logger.getLogger(Hangar.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    private void remplisTrous() {
        try {
            HashMap<Piece, Boolean> mapVides = new HashMap();
            Boolean endroitVide, isUnique;
            for (Piece pie : listePiecesPlacees) {
                for (Direction dir : Direction.valeurs()) {
                    if (!pie.isToucheCa(dir)) {
                        endroitVide = true;
                        isUnique = true;

                        Structure piece = new Structure(ImageFiles.getPieceVide());
                        piece.setRectHitbox(new Rectangle(pie.getX() - dir.getX() * 75, pie.getY() - dir.getY() * 75, 75, 75));
                        piece.setMasse(0);

                        for (Piece pie2 : listePiecesPlacees) {
                            if (piece.getRectHitbox().intersects(pie2.getRectCentre())) {
                                endroitVide = false;
                            }
                        }

                        for (Piece s : mapVides.keySet()) {
                            if (s.equals(piece)) {
                                isUnique = false;
                            }
                        }

                        if (endroitVide && isUnique) {
                            mapVides.put(piece, false);
                        }
                    }
                    if (!pie.isToucheCa(dir) && !pie.isToucheCa(dir.getAdjacent())) {
                        endroitVide = true;
                        isUnique = true;

                        Structure structure = new Structure(ImageFiles.getPieceVide());
                        structure.setRectHitbox(new Rectangle(pie.getX() - (dir.getX() + dir.getAdjacent().getX()) * 75, pie.getY() - (dir.getY() + dir.getAdjacent().getY()) * 75, 75, 75));
                        structure.setMasse(0);

                        for (Piece pie2 : listePiecesPlacees) {
                            if (structure.getRectHitbox().intersects(pie2.getRectCentre())) {
                                endroitVide = false;
                            }
                        }

                        for (Piece s : mapVides.keySet()) {
                            if (s.equals(structure)) {
                                isUnique = false;
                            }
                        }

                        if (endroitVide && isUnique) {
                            mapVides.put(structure, false);
                        }
                    }
                }
            }

            Structure piecePlusAGauche = new Structure(ImageFiles.getPieceVide());
            piecePlusAGauche.setRectHitbox(cockpit.getRectHitbox());

            for (Piece p : mapVides.keySet()) {
                for (Piece c : mapVides.keySet()) {
                    if (p.trouveDirectionTouchee(c.getRectHitbox()) != Direction.NONE) {
                        p.touche(c, p.trouveDirectionTouchee(c.getRectHitbox()).getOppose());
                    }
                }
                if (p.getX() < piecePlusAGauche.getX()) {
                    piecePlusAGauche = (Structure) p;
                }
            }

            Equations.recursConnect(piecePlusAGauche, mapVides);

            for (Map.Entry<Piece, Boolean> entry : mapVides.entrySet()) {
                if (!entry.getValue()) {
                    listePiecesPlacees.add(entry.getKey());

                }
            }

        } catch (SlickException ex) {
            Logger.getLogger(Hangar.class.getName()).log(Level.SEVERE, null, ex);
        }
    }
}
