package pieces;

import java.awt.Font;
import java.io.Serializable;
import java.util.EnumMap;
import java.util.logging.Level;
import java.util.logging.Logger;
import objets.Affichable;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.Image;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.TrueTypeFont;
import org.newdawn.slick.geom.Rectangle;

/**
 * Classe mère de toutes les pièces (éléments du vaisseau)
 */
public abstract class Piece implements Comparable, Affichable, Serializable {

    /**
     * Associe à chaque côté de la pièce une autre pièce qui y est attachée
     */
    protected EnumMap<Direction, Piece> mapPiecesAttachees;

    /**
     * L'emplacement en x de la vignette informative par rapport à cette pièce
     */
    protected int xVignette;

    /**
     * L'emplacement en y de la vignette informative par rapport à cette pièce
     */
    protected int yVignette;

    /**
     * la masse de la piece en kg
     */
    protected double masse;

    /**
     * Si la piece est placée ou non
     */
    protected boolean isPlacee;

    /**
     * Le rectangle définissant l'endroit ou la piece peut être cliquée
     */
    protected Rectangle rectHitbox;

    /**
     * Le rectangle définissant la limite ou on peut connecter une autre pièce
     * au dessus de cette pièce
     */
    protected Rectangle rectUp;

    /**
     * Le rectangle définissant la limite ou on peut connecter une autre pièce
     * au dessous de cette pièce
     */
    protected Rectangle rectBottom;

    /**
     * Le rectangle définissant la limite ou on peut connecter une autre pièce à
     * rectDroite de cette pièce
     */
    protected Rectangle rectDroite;

    /**
     * Le rectangle définissant la limite ou on peut connecter une autre pièce à
     * rectGauche de cette pièce
     */
    protected Rectangle rectGauche;

    /**
     * Le rectangle définissant la limite ou une autre pièce est considérée
     * superposée à celle-ci
     */
    protected Rectangle rectCentre;

    /**
     * L'emplacement de l'image de la pièce
     */
    protected String fileName;

    /**
     * Le nom de la pièce
     */
    protected String name;

    /**
     * La police de caractère de la vignette informative
     */
    public TrueTypeFont font;

    private Image img;

    private boolean isCliquee;

    private int x;
    private int y;
    private final int WIDTH = 75, HIT_WIDTH = 11, HIT_HEIGHT = 10, HEIGHT = 75;

    /**
     * Constructeur de la pièce
     *
     * @param fileName: l'emplacement de l'image de la pièce
     * @throws SlickException
     */
    public Piece(String fileName) throws SlickException {

        this.mapPiecesAttachees = new EnumMap<>(Direction.class);
        this.fileName = fileName;
        img = new Image(fileName);
        isCliquee = false;
        name = "";
        Font awtFont;
        awtFont = new Font("Times New Roman", Font.BOLD, 12);
        font = new TrueTypeFont(awtFont, false);

    }

    /**
     * Affiche l'image de la pièce selon sa position actuelle
     */
    @Override
    public void render() {
        getImg().draw(getX(), getY());
    }

    /**
     * Définit la hitbox et définit en même temps les coordonnées (x,y), les
     * hitbox de cotés et la hitbox centrale à partir de la hitbox principale.
     *
     * @param rectHitbox la hitbox de la pièce
     */
    public void setRectHitbox(Rectangle rectHitbox) {
        this.rectHitbox = rectHitbox;
        
        setCoordo();
        setCotes();
        setRectCentre();
    }

    private void setCoordo() {
        setX((int)rectHitbox.getX());
        setY((int)rectHitbox.getY());
    }

    private void setCotes() {

        rectUp = new Rectangle(getRectHitbox().getX() + ((WIDTH - HIT_WIDTH) / 2), getRectHitbox().getY() - HIT_HEIGHT, HIT_WIDTH, HIT_HEIGHT);
        rectBottom = new Rectangle(getRectHitbox().getX() + ((WIDTH - HIT_WIDTH) / 2), getRectHitbox().getY() + HEIGHT, HIT_WIDTH, HIT_HEIGHT);
        rectGauche = new Rectangle(getRectHitbox().getX() - HIT_HEIGHT, getRectHitbox().getY() + ((HEIGHT - HIT_HEIGHT) / 2), HIT_HEIGHT, HIT_WIDTH);
        rectDroite = new Rectangle(getRectHitbox().getX() + WIDTH, getRectHitbox().getY() + ((HEIGHT - HIT_HEIGHT) / 2), HIT_HEIGHT, HIT_WIDTH);
    }

    private void setRectCentre() {
        rectCentre = new Rectangle(getRectHitbox().getX() + (WIDTH - HIT_WIDTH) / 2, getRectHitbox().getY() + (HEIGHT - HIT_WIDTH) / 2, HIT_WIDTH, HIT_WIDTH);
    }

    /**
     * Passe à travers les pieces touchées par celle-ci et s'y attache de leur
     * côté. Crée la hitbox selon la position actuelle.
     */
    public void placePiece() {
        for (Direction dir : mapPiecesAttachees.keySet()) {
            mapPiecesAttachees.get(dir).touche(this, dir.getOppose());
            setX(mapPiecesAttachees.get(dir).getX() + mapPiecesAttachees.get(dir).getWIDTH() * dir.getX());
            setY(mapPiecesAttachees.get(dir).getY() + mapPiecesAttachees.get(dir).getHEIGHT() * dir.getY());
            setRectHitbox(new Rectangle(getX(), getY(), WIDTH, HEIGHT));
        }
    }

    /**
     * détache la pièce de toutes les pièces qu'elle touchait, de leur côté
     */
    public void detruitPiece() {
        for (Direction dir : mapPiecesAttachees.keySet()) {
            mapPiecesAttachees.get(dir).retireDir(dir.getOppose());
        }
    }

    /**
     * Redonne la pièce attachée à ce côté de cette pièce
     *
     * @param dir la direction pour laquelle on veut la pièce
     * @return la pièce attachée à cette direction
     */
    public Piece toucheQuoi(Direction dir) {
        return mapPiecesAttachees.get(dir);
    }

    /**
     * Indique si la pièce touche à une autre pièce par ce côté
     *
     * @param dir la direction pour laquelle on veut connaître la valeur
     * @return vrai si cette piece touche à une autre dans cette direction
     */
    public boolean isToucheCa(Direction dir) {
        return mapPiecesAttachees.containsKey(dir);
    }

    /**
     * Attache une pièce à un côté de cette pièce
     *
     * @param piece la pièce à attacher
     * @param dir la direction ou attacher la pièce
     */
    public void touche(Piece piece, Direction dir) {
        mapPiecesAttachees.put(dir, piece);
    }

    /**
     * Enlève la pièce située dans la direction donnée
     *
     * @param dir la direction de laquelle enlever une pièce
     */
    public void retireDir(Direction dir) {
        mapPiecesAttachees.remove(dir);
    }

    /**
     * Retire toutes les pièces des tous les côtés de cette pièce
     */
    public void retireTout() {
        mapPiecesAttachees.clear();
    }

    /**
     * Trouve la direction que la piece donnée en paramètre touche sur cette
     * pièce La pièce ne doit pas toucher au rectCentre La direction ne doit pas
     * être déjà occupée par une autre pièce
     *
     * @param rectPiece la hitbox de la piece dont on veut connaître la position
     * @return la direction que la pièce a touché
     */
    public Direction trouveDirectionTouchee(Rectangle rectPiece) {

        Direction celleLa = Direction.NONE;
        if (!rectPiece.intersects(getRectCentre())) {

            if (rectPiece.intersects(getRectBottom()) && !mapPiecesAttachees.containsKey(Direction.BAS)) {
                celleLa = Direction.HAUT;

            }
            if (rectPiece.intersects(getRectUp()) && !mapPiecesAttachees.containsKey(Direction.HAUT)) {
                celleLa = Direction.BAS;

            }
            if (rectPiece.intersects(getRectDroite()) && !mapPiecesAttachees.containsKey(Direction.DROITE)) {
                celleLa = Direction.GAUCHE;

            }
            if (rectPiece.intersects(getRectGauche()) && !mapPiecesAttachees.containsKey(Direction.GAUCHE)) {
                celleLa = Direction.DROITE;

            }
        }

        return celleLa;
    }

    /**
     *
     * Cherche si cette pièce accepterait ou non de s'attacher à la pièce donnée
     * par la direction donnée On ne peut pas s'attacher un moteur par le haut
     * On ne peut pas s'attacher qu'au dessous d'un nez On ne peut pas
     * s'attacher au haut d'un aileron ou par le côté de la diagonale
     *
     * @param piece la pièce à laquelle on veut s'attacher
     * @param dir la direction par laquelle on veut s'attacher à la pièce
     * @param boole la condition précédente: si elle est fausse, ça ne passera
     * pas
     * @return si la pièce peut ou non s'attacher à cet endroit
     */
    public boolean accept(Piece piece, Direction dir, Boolean boole) {

        if (dir == Direction.HAUT && piece instanceof Moteur) {
            boole = false;
        }
        if (piece instanceof Nez) {
            if (((Nez) piece).getPointe() != dir) {
                boole = false;
            }
        }
        if (piece instanceof Ailerons) {
            if (dir == Direction.BAS) {
                boole = false;
            }
            if (dir == ((Ailerons) piece).getCote().getOppose()) {
                boole = false;
            }
        }

        return boole;
    }

    /**
     * Redonne la carte des pièces attachées à celle-ci
     *
     * @return mapPiecesAttachees
     */
    public EnumMap<Direction, Piece> getMap() {
        return mapPiecesAttachees;
    }

    /**
     * Retourne le rectangle définissant la limite ou on peut connecter une
     * autre pièce au dessus de cette pièce
     *
     * @return rectHitbox
     */
    public Rectangle getRectHitbox() {
        return rectHitbox;
    }

    /**
     * @return le rectangle définissant la limite ou on peut connecter une autre
     * pièce au dessus de cette pièce
     */
    public Rectangle getRectUp() {

        return rectUp;
    }

    /**
     *
     * @return le rectangle définissant la limite ou on peut connecter une autre
     * pièce au dessous de cette pièce
     */
    public Rectangle getRectBottom() {

        return rectBottom;
    }

    /**
     * @return le rectangle définissant la limite ou on peut connecter une autre
     * pièce à gauche de cette pièce
     */
    public Rectangle getRectGauche() {

        return rectGauche;
    }

    /**
     * @return le rectangle définissant la limite ou on peut connecter une autre
     * pièce à droite de cette pièce
     */
    public Rectangle getRectDroite() {

        return rectDroite;
    }

    /**
     * @return le rectangle définissant la limite ou une autre pièce est
     * considérée superposée à celle-ci
     */
    public Rectangle getRectCentre() {
        return rectCentre;
    }

    /**
     * @return the x
     */
    public int getX() {
        return x;
    }

    /**
     * @return the y
     */
    public int getY() {
        return y;
    }

    /**
     * @return the img
     */
    public Image getImg() {
        return img;
    }

    /**
     * @return the WIDTH
     */
    public int getWIDTH() {
        return WIDTH;
    }

    /**
     * @return the HEIGHT
     */
    public int getHEIGHT() {
        return HEIGHT;
    }

    /**
     * @return la masse
     */
    public double getMasse() {
        return masse;
    }

    /**
     * @return the fileName
     */
    public String getFileName() {
        return fileName;
    }

    /**
     * @return si cette pièce a déja été placée
     */
    public boolean isPlacee() {
        return isPlacee;
    }

    /**
     * @return si la pièce a été cliquée
     */
    public boolean isCliquee() {
        return isCliquee;
    }

    /**
     * @return le nom de la pièce
     */
    public String getName() {
        return name;
    }

    /**
     * Définit la carte des pièces autour de celle-ci
     *
     * @param map la carte des pièces autour de celle-ci
     */
    public void setMap(EnumMap<Direction, Piece> map) {
        mapPiecesAttachees = map;
    }

    /**
     * Définit la coordonnée en x de la pièce
     *
     * @param x la coordonnée en x de la pièce
     */
    public void setX(int x) {
        this.x = x;
    }

    /**
     * Définit la coordonnée en y de la pièce
     *
     * @param y la coordonnée en y de la pièce
     */
    public void setY(int y) {
        this.y = y;
    }

    /**
     * Définit la masse et en profite pour définir les messages des vignettes,
     * puisque ça devrait être la dernière variable définie
     *
     * @param masse the masse to set
     */
    public void setMasse(double masse) {
        this.masse = masse;
        setMessagesVignette();
    }

    /**
     * @param name the img to set
     */
    public void setImg(String name) {
        try {
            img = new Image(name);
        } catch (SlickException ex) {
            Logger.getLogger(Piece.class.getName()).log(Level.SEVERE, null, ex);
        }
    }

    /**
     * @param fileName the fileName to set
     */
    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    /**
     * @param placee si la pièce est placée ou non
     */
    public void setPlacee(boolean placee) {
        this.isPlacee = placee;
    }

    /**
     * @param xVignette la position en x de la vignette informative
     */
    public void setxVignette(int xVignette) {
        this.xVignette = xVignette;
    }

    /**
     * @param yVignette la position en y de la vignette informative
     */
    public void setyVignette(int yVignette) {
        this.yVignette = yVignette;
    }

    /**
     * @param cliquee si la pièce a été cliquée ou non
     */
    public void setCliquee(boolean cliquee) {
        this.isCliquee = cliquee;
    }

    /**
     * @param name le nom de la pièce
     */
    public void setName(String name) {
        this.name = name;

    }

    /**
     * Compare cette pièce à une autre en comparant leurs positions en y
     *
     * @param o l'objet à comparer
     * @return la différence en y
     */
    @Override
    public int compareTo(Object o) {
        int difference;
        if (o instanceof Piece) {
            difference = getY() - ((Piece) o).getY();
        } else {
            difference = 0;
        }
        return difference;
    }

    /**
     * Redonne une pièce ayant des valeurs identiques à celle-ci, sans en garder
     * la carte
     *
     * @return une pièce copie
     */
    public abstract Piece retourneCopie();

    /**
     * Affiche une vignette informative contenant les paramètres de la pièce
     *
     * @param g l'élément graphique
     */
    public abstract void renderVignette(Graphics g);

    /**
     * Définit les strings à utiliser dans la vignette informative
     */
    protected abstract void setMessagesVignette();

}
