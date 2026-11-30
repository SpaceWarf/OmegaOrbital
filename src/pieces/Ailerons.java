package pieces;

import java.util.EnumMap;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Color;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;

/**
 * @author Renaud
 */
public class Ailerons extends Piece {

    private String strPoids, strAero;
    private final EnumMap<Direction, String> listeNoms;
    private double aerodynamique;//pour définir comment l'aileron aide à avancer
    private Direction cote;

    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public Ailerons(String fileName) throws SlickException {
        super(fileName);
        this.fileName = fileName;
        cote = Direction.NONE;
        listeNoms = new EnumMap(Direction.class);
        setNames();

    }

   

    private void setNames() {
        String nameDroit = fileName.substring(0, fileName.length() - 4) + "D" + fileName.substring(fileName.length() - 4);
        String nameGauche = fileName.substring(0, fileName.length() - 4) + "G" + fileName.substring(fileName.length() - 4);
        listeNoms.put(Direction.DROITE, nameDroit);
        listeNoms.put(Direction.GAUCHE, nameGauche);
        listeNoms.put(Direction.NONE, fileName);
    }

    @Override
    public boolean accept(Piece pie, Direction dir, Boolean boole) {

        if (dir != Direction.GAUCHE && dir != Direction.DROITE) {
            boole = false;
        }

        return super.accept(pie, dir, boole);

    }

    @Override
    public void touche(Piece pie, Direction dir) {
        super.touche(pie, dir);
        if (mapPiecesAttachees.containsKey(Direction.DROITE) && mapPiecesAttachees.containsKey(Direction.GAUCHE) && !isPlacee) {
            retireTout();
        }
    }

    @Override
    public void placePiece() {
        super.placePiece();
        if (mapPiecesAttachees.containsKey(Direction.DROITE)) {
            setCote(Direction.GAUCHE);
            setImg(listeNoms.get(getCote()));
        } else if (mapPiecesAttachees.containsKey(Direction.GAUCHE)) {
            setCote(Direction.DROITE);
            setImg(listeNoms.get(getCote()));

        }
    }

    @Override
    public Piece retourneCopie() {

        try {
            Piece pie = new Ailerons(fileName);
            pie.setRectHitbox(rectHitbox);
            pie.setName(name);
            pie.setMasse(masse);
            ((Ailerons)pie).setAerodynamisme(aerodynamique);
            pie.setMessagesVignette();
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;
    }
   
    /**
     *
     * @return la copie de la piece
     */
    public Piece retourneCopie2() {

        try {
            Piece pie = new Ailerons(listeNoms.get(cote));
           
            pie.setRectHitbox(rectHitbox);
            pie.setName(name);
            pie.setMasse(masse);
            ((Ailerons)pie).setCote(cote);
            ((Ailerons)pie).setAerodynamisme(aerodynamique);
            pie.setMessagesVignette();
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;
    }

    /**
     * @return aerodynamique la quantité que l'ailerons améliore la controlabilité du vaisseau
     */
    public double getAerodynamique() {
        return aerodynamique;
    }

    /**
     * @param aerodynamique set la value de l'aérodynamisme
     */
    public void setAerodynamisme(double aerodynamique) {
        this.aerodynamique = aerodynamique;
    }

    @Override
    public void renderVignette( Graphics g) {
        g.setColor(Color.yellow);
        g.fillRect(xVignette, yVignette, 150, 52);
        g.setFont(font);
        g.setColor(Color.black);
        g.drawString(name, xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette+5, yVignette+20);
        g.drawString(strAero , xVignette+5, yVignette+35);
        
    }

    @Override
    public void setMessagesVignette() {
        strPoids = "Poids: "+masse+ " kg";
        strAero = "Correction: "+aerodynamique +" pixels/s";
    }

    /**
     * @return cote le coté du vaisseau
     */
    public Direction getCote() {
        return cote;
    }

    /**
     * @param cote set le cote
     */
    public void setCote(Direction cote) {
        this.cote = cote;
    }

    /**
     *
     * @param t temps entre les frames
     */
    @Override
    public void update(int t) {
        
    }

}
