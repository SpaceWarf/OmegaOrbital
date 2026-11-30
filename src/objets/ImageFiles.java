package objets;

import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;


public class ImageFiles {
/*
    return les images path de toutes nos images
    */
    private static final ImageFiles imageFile = new ImageFiles();
    private static Image terreBackground, terreMonstres, terreBoss, terreAsteroides, luneBoss;
    private static Image marsBackground, marsMonstres, marsBoss, marsAsteroides;
    private static Image menuBackground, btnOptions, btnOptionsHg, menuBtnAventure, menuBtnArcade, menuBtnInstructions, menuBtnQuitter, porteGauche, porteDroite;
    private static Image hangarBackground, hangarMessage, hangarBtnTrash, hangarBtnFlecheHaut, hangarBtnFlecheBas, hangarBtnFlecheDroite, hangarBtnFlecheGauche, hangarBtnOptions, centreMasse, centrePoussee, btnDecollage, btnDecoller;
    private static Image hangarOngletNez, hangarOngletAilerons, hangarOngletFuelTanks, hangarOngletMoteurs, hangarOngletAutre;
    private static String pieceCockpit, pieceFuelTankBleu, pieceNezBleu, pieceAileronDuridDroite, pieceAileronDuridGauche, pieceMoteurRose, pieceVide, pieceNezShoot;
    private static Image optionsBtnBack, laserVert, laserRouge, laserVertCote, gameBackground, explosion;
    private static Image hudContour, hudBarreVie, hudBarreFuel, hudFuel, hudVie, hudShield, hudPanel, hubShieldUp;
    private static Image backgroundOptions;
    private static String btnOptionsRetourHangar, btnOptionsRetourMenu, btnOptionsInstructions, btnOptionsReprendre, btnOptionsRetourHangarGrayed;
    private static Image deathScreen, classement, votrepartie, fuelTank;
    private static Image cutsceneMid, cutsceneStart, cutsceneEnd;
    private static Image popupDecollage;
    private static Image instructions1, instructions2, instructions3, btnNext, btnPrevious, btnSortir;

    /**
     * @return the instructions1
     */
    public static Image getInstructions1() {
        return instructions1;
    }

    /**
     * @return the instructions2
     */
    public static Image getInstructions2() {
        return instructions2;
    }

    /**
     * @return the instructions3
     */
    public static Image getInstructions3() {
        return instructions3;
    }

    /**
     * @return the btnNext
     */
    public static Image getBtnNext() {
        return btnNext;
    }

    /**
     * @return the btnPrevious
     */
    public static Image getBtnPrevious() {
        return btnPrevious;
    }

    /**
     * @return the btnOptionsRetourHangarGrayed
     */
    public static String getBtnOptionsRetourHangarGrayed() {
        return btnOptionsRetourHangarGrayed;
    }

    /**
     * @return the luneBoss
     */
    public static Image getLuneBoss() {
        return luneBoss;
    }

    /**
     * @return the btnDecollage
     */
    public static Image getBtnDecollage() {
        return btnDecollage;
    }

    /**
     * @return the btnDecoller
     */
    public static Image getBtnDecoller() {
        return btnDecoller;
    }

    /**
     * @param aBtnOptionsInstructions the btnOptionsInstructions to set
     */
    public static void setBtnOptionsInstructions(String aBtnOptionsInstructions) {
        btnOptionsInstructions = aBtnOptionsInstructions;
    }

    /**
     * @return the btnSortir
     */
    public static Image getBtnSortir() {
        return btnSortir;
    }

    private ImageFiles() {

        try {
            marsBackground = new Image("assets/Decollage/launch_bg_Mars.png");
            marsMonstres = new Image("assets/Sprites/monstre_mars.png");
            marsAsteroides = new Image("assets/Astéroides/ast2_mars.png");
            marsBoss = new Image("assets/Sprites/pacman_mars.png");

            terreBackground = new Image("assets/Decollage/launch_bg.png");
            terreMonstres = new Image("assets/Sprites/monstre.png");
            terreAsteroides = new Image("assets/Astéroides/ast4.png");
            terreBoss = new Image("assets/Sprites/pacman.png");
            luneBoss = new Image("assets/Sprites/lune.png");

            menuBackground = new Image("assets/MenuPrincipal/MenuPrincipalBackground.png");
            btnOptions = new Image("assets/Boutons/Options.png");
            btnOptionsHg = new Image("assets/Boutons/OptionsHg.png");

            menuBtnAventure = new Image("assets/MenuPrincipal/btnMenuAventureSpatiale.png");
            menuBtnArcade = new Image("assets/MenuPrincipal/btnMenuArcade.png");
            menuBtnInstructions = new Image("assets/MenuPrincipal/btnMenuInstructions.png");
            menuBtnQuitter = new Image("assets/MenuPrincipal/btnMenuQuitter.png");
            porteGauche = new Image("assets/MenuPrincipal/porteGauche.png");
            porteDroite = new Image("assets/MenuPrincipal/porteDroite.png");

            hangarBackground = new Image("assets/Hangar/hangar_bg.png");
            hangarMessage = new Image("assets/Hangar/message.png");
            hangarBtnTrash = new Image("assets/Boutons/trashCanBONNE.png");
            hangarBtnFlecheHaut = new Image("assets/Boutons/flecheHaut.png");
            hangarBtnFlecheBas = new Image("assets/Boutons/flecheBas.png");
            hangarBtnFlecheDroite = new Image("assets/Boutons/flecheDroite.png");
            hangarBtnFlecheGauche = new Image("assets/Boutons/flecheGauche.png");
            hangarBtnOptions = new Image("assets/Boutons/Options.png");
            hangarOngletNez = new Image("assets/Boutons/ToggleNez.png");
            hangarOngletAilerons = new Image("assets/Boutons/ToggleAilerons.png");
            hangarOngletFuelTanks = new Image("assets/Boutons/ToggleTank.png");
            hangarOngletMoteurs = new Image("assets/Boutons/ToggleMoteurs.png");
            hangarOngletAutre = new Image("assets/Boutons/ToggleAutre.png");
            btnDecollage = new Image("assets/Hangar/boutonDecollage.png");
            btnDecoller = new Image("assets/Decollage/boutonDecoller.png");

            pieceCockpit = "assets/Pieces/cockpit.png";
            pieceFuelTankBleu = "assets/Pieces/corpsBleu.png";
            pieceNezBleu = "assets/Pieces/Nez/nezBleuU.png";
            pieceAileronDuridDroite = "assets/Pieces/ailesDuridD.png";
            pieceAileronDuridGauche = "assets/Pieces/ailesDuridG.png";
            pieceMoteurRose = "assets/Pieces/moteurPink.png";
            pieceVide = "assets/Pieces/trouVide.png";
            pieceNezShoot = "assets/Pieces/Nez/nezVertU.png";

            laserVert = new Image("assets/Sprites/greenLaser.png");
            laserVertCote = new Image("assets/Sprites/greenLaserTurnt.png");
            laserRouge = new Image("assets/Sprites/redLaser.png");

            gameBackground = new Image("assets/Sprites/backgroundSeamless.jpg");

            explosion = new Image("assets/Decollage/Explosion.gif");

            hudContour = new Image("assets/HUD/contour.png");
            hudBarreVie = new Image("assets/HUD/barvie.png");
            hudVie = new Image("assets/HUD/vie.png");
            hudBarreFuel = new Image("assets/HUD/gage.png");
            hudFuel = new Image("assets/HUD/fuel.png");
            hudShield = new Image("assets/HUD/shield.png");
            hubShieldUp = new Image("assets/HUD/shieldUP.png");

            fuelTank = new Image("assets/Sprites/fuelTank.png");

            centreMasse = new Image("assets/Hangar/centreRed.png");
            centrePoussee = new Image("assets/Hangar/centreGreen.png");

            backgroundOptions = new Image("assets/Options/backgroundOptions.png");

            btnOptionsRetourMenu = "assets/Options/btnRetourMenu.png";
            btnOptionsRetourHangar = "assets/Options/btnRetourHangar.png";
            btnOptionsRetourHangarGrayed = "assets/Options/btnRetourHangarGrayed.png";
            btnOptionsInstructions = "assets/Options/btnInstructions.png";
            btnOptionsReprendre = "assets/Options/btnReprendre.png";

            deathScreen = new Image("assets/FinPartie/deathscreen.png");
            classement = new Image("assets/FinPartie/classement.png");
            votrepartie = new Image("assets/FinPartie/votrepartie.png");

            cutsceneMid = new Image("assets/Cutscenes/cutsceneMid.png");
            cutsceneStart = new Image("assets/Cutscenes/cutsceneStart.png");
            cutsceneEnd = new Image("assets/Cutscenes/cutsceneEnd.png");

            popupDecollage = new Image("assets/Decollage/MessageNoob.png");

            instructions1 = new Image("assets/Instructions/instructions1.png");
            instructions2 = new Image("assets/Instructions/instructions2.png");
            instructions3 = new Image("assets/Instructions/instructions3.png");
            btnNext = new Image("assets/Instructions/flecheNext.png");
            btnPrevious = new Image("assets/Instructions/flechePrevious.png");
            btnSortir = new Image("assets/Instructions/boutonSortir.png");

        } catch (SlickException ex) {
            Logger.getLogger(ImageFiles.class.getName()).log(Level.SEVERE, null, ex);
        }

    }

    /**
     * @return the imageFile
     */
    public static ImageFiles getImageFile() {
        return imageFile;
    }

    /**
     * @return the hudVie
     */
    public static Image getHudVie() {
        return hudVie;
    }

    /**
     * @return the hudShield
     */
    public static Image getHudShield() {
        return hudShield;
    }

    /**
     * @return the hudPanel
     */
    public static Image getHudPanel() {
        return hudPanel;
    }
//    private static Image hudContour, hudBarreVie, hudBarreFuel, hudFuel,hubVie , hubShield, ;

    /**
     * @return the hubShieldUp
     */
    public static Image getHubShieldUp() {
        return hubShieldUp;
    }

    /**
     * @return the pieceVide
     */
    public static String getPieceVide() {
        return pieceVide;
    }

    /**
     * @return the backgroundOptions
     */
    public static Image getBackgroundOptions() {
        return backgroundOptions;
    }

    /**
     * @return the btnOptionsRetourHangar
     */
    public static String getBtnOptionsRetourHangar() {
        return btnOptionsRetourHangar;
    }

    /**
     * @return the btnOptionsRetourMenu
     */
    public static String getBtnOptionsRetourMenu() {
        return btnOptionsRetourMenu;
    }

    /**
     * @return the btnOptionsInstructions
     */
    public static String getBtnOptionsInstructions() {
        return btnOptionsInstructions;
    }

    /**
     * @return the btnOptionsReprendre
     */
    public static String getBtnOptionsReprendre() {
        return btnOptionsReprendre;
    }

    /**
     * @return the menuBtnInstructions
     */
    public static Image getMenuBtnInstructions() {
        return menuBtnInstructions;
    }

    /**
     * @return the deathScreen
     */
    public static Image getDeathScreen() {
        return deathScreen;
    }

    /**
     * @return the classement
     */
    public static Image getClassement() {
        return classement;
    }

    /**
     * @return the votrepartie
     */
    public static Image getVotrepartie() {
        return votrepartie;
    }

    /**
     * @return the fuelTank
     */
    public static Image getFuelTank() {
        return fuelTank;
    }

    /**
     * @return the laserVertCote
     */
    public static Image getLaserVertCote() {
        return laserVertCote;
    }

    /**
     * @return the pieceNezShoot
     */
    public static String getPieceNezShoot() {
        return pieceNezShoot;
    }

    /**
     * @return the optionsBtnBack
     */
    public static Image getOptionsBtnBack() {
        return optionsBtnBack;
    }

    /**
     * @return the popupDecollage
     */
    public static Image getPopupDecollage() {
        return popupDecollage;
    }

    /**
     * @return the cutsceneMid
     */
    public static Image getCutsceneMid() {
        return cutsceneMid;
    }

    /**
     * @return the cutsceneStart
     */
    public static Image getCutsceneStart() {
        return cutsceneStart;
    }

    /**
     * @return the cutsceneEnd
     */
    public static Image getCutsceneEnd() {
        return cutsceneEnd;
    }

    /**
     * @return the terreBackground
     */
    public static Image getTerreBackground() {
        return terreBackground;
    }

    /**
     * @return the terreMonstres
     */
    public static Image getTerreMonstres() {
        return terreMonstres;
    }

    /**
     * @return the terreBoss
     */
    public static Image getTerreBoss() {
        return terreBoss;
    }

    /**
     * @return the terreAsteroides
     */
    public static Image getTerreAsteroides() {
        return terreAsteroides;
    }

    /**
     * @return the marsBackground
     */
    public static Image getMarsBackground() {
        return marsBackground;
    }

    /**
     * @return the marsMonstres
     */
    public static Image getMarsMonstres() {
        return marsMonstres;
    }

    /**
     * @return the marsBoss
     */
    public static Image getMarsBoss() {
        return marsBoss;
    }

    /**
     * @return the marsAsteroides
     */
    public static Image getMarsAsteroides() {
        return marsAsteroides;
    }

    /**
     * @return the menuBackground
     */
    public static Image getMenuBackground() {
        return menuBackground;
    }

    /**
     * @return the menuBtnOptions
     */
    public static Image getBtnOptions() {
        return btnOptions;
    }

    /**
     * @return the menuBtnAventure
     */
    public static Image getMenuBtnAventure() {
        return menuBtnAventure;
    }

    /**
     * @return the menuBtnArcade
     */
    public static Image getMenuBtnArcade() {
        return menuBtnArcade;
    }

    /**
     * @return the menuBtnQuitter
     */
    public static Image getMenuBtnQuitter() {
        return menuBtnQuitter;
    }

    /**
     * @return the hangarBackground
     */
    public static Image getHangarBackground() {
        return hangarBackground;
    }

    /**
     * @return the hangarMessage
     */
    public static Image getHangarMessage() {
        return hangarMessage;
    }

    /**
     * @return the hangarBtnTrash
     */
    public static Image getHangarBtnTrash() {
        return hangarBtnTrash;
    }

    /**
     * @return the hangarBtnFlecheHaut
     */
    public static Image getHangarBtnFlecheHaut() {
        return hangarBtnFlecheHaut;
    }

    /**
     * @return the hangarBtnFlecheBas
     */
    public static Image getHangarBtnFlecheBas() {
        return hangarBtnFlecheBas;
    }

    /**
     * @return the hangarBtnFlecheDroite
     */
    public static Image getHangarBtnFlecheDroite() {
        return hangarBtnFlecheDroite;
    }

    /**
     * @return the hangarBtnFlecheGauche
     */
    public static Image getHangarBtnFlecheGauche() {
        return hangarBtnFlecheGauche;
    }

    /**
     * @return the hangarBtnOptions
     */
    public static Image getHangarBtnOptions() {
        return hangarBtnOptions;
    }

    /**
     * @return the hangarOngletNez
     */
    public static Image getHangarOngletNez() {
        return hangarOngletNez;
    }

    /**
     * @return the hangarOngletAilerons
     */
    public static Image getHangarOngletAilerons() {
        return hangarOngletAilerons;
    }

    /**
     * @return the hangarOngletFuelTanks
     */
    public static Image getHangarOngletFuelTanks() {
        return hangarOngletFuelTanks;
    }

    /**
     * @return the hangarOngletMoteurs
     */
    public static Image getHangarOngletMoteurs() {
        return hangarOngletMoteurs;
    }

    /**
     * @return the hangarOngletAutre
     */
    public static Image getHangarOngletAutre() {
        return hangarOngletAutre;
    }

    /**
     * @return the pieceCockpit
     */
    public static String getPieceCockpit() {
        return pieceCockpit;
    }

    /**
     * @return the laserVert
     */
    public static Image getLaserVert() {
        return laserVert;
    }

    /**
     * @return the laserRouge
     */
    public static Image getLaserRouge() {
        return laserRouge;
    }

    /**
     * @return the gameBackground
     */
    public static Image getGameBackground() {
        return gameBackground;
    }

    /**
     * @return the pieceFuelTankBleu
     */
    public static String getPieceFuelTankBleu() {
        return pieceFuelTankBleu;
    }

    /**
     * @return the pieceNezBleu
     */
    public static String getPieceNezBleu() {
        return pieceNezBleu;
    }

    /**
     * @return the pieceAileronDuridDroite
     */
    public static String getPieceAileronDuridDroite() {
        return pieceAileronDuridDroite;
    }

    /**
     * @return the pieceAileronDuridGauche
     */
    public static String getPieceAileronDuridGauche() {
        return pieceAileronDuridGauche;
    }

    /**
     * @return the pieceMoteurRose
     */
    public static String getPieceMoteurRose() {
        return pieceMoteurRose;
    }

    /**
     * @return the explosion
     */
    public static Image getExplosion() {
        return explosion;
    }

    /**
     * @return the hudContour
     */
    public static Image getHudContour() {
        return hudContour;
    }

    /**
     * @return the centreMasse
     */
    public static Image getCentreMasse() {
        return centreMasse;
    }

    /**
     * @return the centrePoussee
     */
    public static Image getCentrePoussee() {
        return centrePoussee;
    }

    /**
     * @return the hudBarreVie
     */
    public static Image getHudBarreVie() {
        return hudBarreVie;
    }

    /**
     * @return the hudBarreFuel
     */
    public static Image getHudBarreFuel() {
        return hudBarreFuel;
    }

    /**
     * @return the hudFuel
     */
    public static Image getHudFuel() {
        return hudFuel;
    }

    /**
     * @return the btnOptionsHg
     */
    public static Image getHangarBtnOptionsHg() {
        return getBtnOptionsHg();
    }

    /**
     * @return the btnOptionsHg
     */
    public static Image getBtnOptionsHg() {
        return btnOptionsHg;
    }

    /**
     * @return the porteGauche
     */
    public static Image getPorteGauche() {
        return porteGauche;
    }

    /**
     * @return the porteDroite
     */
    public static Image getPorteDroite() {
        return porteDroite;
    }

    /**
     * @return the hubVie
     */
    public static Image getHubVie() {
        return getHudVie();
    }

    /**
     * @return the hubShield
     */
    public static Image getHubShield() {
        return getHudShield();
    }
}
