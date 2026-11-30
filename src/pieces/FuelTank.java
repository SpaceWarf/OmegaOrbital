package pieces;

import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Color;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;

/**
 *
 * @author Renaud
 */
public class FuelTank extends Piece {

    private String strPoids, strFuel;
    private double masseFuel, masseTank;//pour obtenir la masse totale, utiliser getMasse()

    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public FuelTank(String fileName) throws SlickException {
        super(fileName);
        this.fileName = fileName;
    }

    /**
     *
     * @return la masse du carburant
     */
    public double getMasseFuel() {
        return masseFuel;
    }

    /**
     *
     * @param masseFuel la masse du carburant
     * determiner la masse du carburant
     */
    public void setMasseFuel(double masseFuel) {
        this.masseFuel = masseFuel;
    }

    /**
     * @return masseTank la masse de la fuel tank
     */
    public double getMasseTank() {
        return masseTank;
    }

    /**
     * @param masseTank determine la masse de la fueltank
     */
    public void setMasseTank(double masseTank) {
        this.masseTank = masseTank;
    }


    @Override
    public Piece retourneCopie() {
         
        try {
            Piece pie = new FuelTank(fileName);
            pie.setName(name);
            pie.setMasse(masse);
            ((FuelTank)pie).setMasseFuel(masseFuel);
            
            pie.setRectHitbox(rectHitbox);
            pie.setMessagesVignette();
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;
    }

    @Override
    public void renderVignette( Graphics g) {
        g.setColor(Color.yellow);
        g.fillRect(xVignette, yVignette, 150, 52);
        g.setFont(font);
        g.setColor(Color.black);
        g.drawString(name, xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette+5, yVignette+20);
        g.drawString(strFuel, xVignette+5, yVignette+35);
    }

    @Override
    public void setMessagesVignette() {
        strPoids ="Poids: "+masse +" kg";
        strFuel = "Capacité: "+masseFuel +" kg fuel";
    }

    /**
     *
     * @param t temps entre les frames
     */
    @Override
    public void update(int t) {
        
    }
    @Override
    public double getMasse(){
        return masse + masseFuel;
    }
}
