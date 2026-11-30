package pieces;

import java.util.EnumMap;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Color;

import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;

/**
 *
 * @author Renaud
 */
public class Nez extends Piece {

    private String strPoids, strLasers;

    private int nbrLasers;
    private Direction pointeVers;
    private final EnumMap<Direction, String> listeNoms;

    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public Nez(String fileName) throws SlickException {
        super(fileName);
        pointeVers = Direction.NONE;
        listeNoms = new EnumMap(Direction.class);
        initieNoms();

    }

    private void initieNoms() {
        String nomHaut = fileName.substring(0, fileName.length() - 5) + "U" + fileName.substring(fileName.length() - 4, fileName.length());
        String nomBas = fileName.substring(0, fileName.length() - 5) + "B" + fileName.substring(fileName.length() - 4, fileName.length());
        String nomDroite = fileName.substring(0, fileName.length() - 5) + "D" + fileName.substring(fileName.length() - 4, fileName.length());
        String nomGauche = fileName.substring(0, fileName.length() - 5) + "G" + fileName.substring(fileName.length() - 4, fileName.length());
        listeNoms.put(Direction.HAUT, nomHaut);
        listeNoms.put(Direction.BAS, nomBas);
        listeNoms.put(Direction.DROITE, nomDroite);
        listeNoms.put(Direction.GAUCHE, nomGauche);
        listeNoms.put(Direction.NONE, fileName);
    }

    /**
     *
     * @return la direction qui pointe
     */
    public Direction getPointe() {
        return pointeVers;
    }

    /**
     *
     * @param dir la direction des lasers
     */
    public void setPointe(Direction dir) {
        pointeVers = dir;
    }

    @Override
    public void renderVignette(Graphics g) {

        g.setColor(Color.yellow);
        g.fillRect(xVignette, yVignette, 150, 52);
        g.setFont(font);
        g.setColor(Color.black);
        g.drawString(name, xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette + 5, yVignette + 20);
        g.drawString(strLasers, xVignette + 5, yVignette + 35);
    }

    @Override
    public void touche(Piece pie, Direction dir) {
        super.touche(pie, dir);
        if (mapPiecesAttachees.size() == 4 && !isPlacee) {
            retireTout();
        }
    }

    @Override
    public void placePiece() {
        super.placePiece();
        if (mapPiecesAttachees.containsKey(Direction.BAS) && !mapPiecesAttachees.containsKey(Direction.HAUT)) {
            pointeVers = Direction.HAUT;
            setImg(listeNoms.get(pointeVers));

        } else if (mapPiecesAttachees.containsKey(Direction.HAUT) && !mapPiecesAttachees.containsKey(Direction.BAS)) {
            pointeVers = Direction.BAS;
            setImg(listeNoms.get(pointeVers));

        } else if (mapPiecesAttachees.containsKey(Direction.DROITE)) {
            pointeVers = Direction.GAUCHE;
            setImg(listeNoms.get(pointeVers));

        } else if (mapPiecesAttachees.containsKey(Direction.GAUCHE)) {
            pointeVers = Direction.DROITE;
            setImg(listeNoms.get(pointeVers));

        }
    }

    /**
     *
     * @return le nombre de laser que peut tirer le nez
     */
    public int getNbrLasers() {
        return nbrLasers;
    }

    @Override
    public Piece retourneCopie() {
        Piece pie;
        try {
            pie = new Nez(listeNoms.get(pointeVers));
            pie.setName(name);
            pie.setMasse(masse);
            ((Nez) pie).setNbrLasers(nbrLasers);

            pie.setRectHitbox(rectHitbox);
            pie.setMessagesVignette();
            ((Nez) pie).setPointe(pointeVers);
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;

    }

    /**
     * @param nbrLasers determine le nombre de laser qui peut etre tirer
     */
    public void setNbrLasers(int nbrLasers) {
        this.nbrLasers = nbrLasers;
    }

    @Override
    public void setMessagesVignette() {
        strPoids = "Poids: " + masse + " kg";
        strLasers = "Canons: " + nbrLasers;
    }

    /**
     *
     * @param t temps depuis le dernier frame
     */
    @Override
    public void update(int t) {

    }
}
