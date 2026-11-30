package pieces;

import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Color;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;

public class Cockpit extends Piece {

    private String strPoids;

    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public Cockpit(String fileName) throws SlickException {
        super(fileName);
        this.fileName = fileName;
    }

    @Override
    public Piece retourneCopie() {
        try {
            Piece pie = new Cockpit(fileName);

            if (rectHitbox != null) {
                pie.setRectHitbox(rectHitbox);
            }
            pie.setMasse(masse);
            pie.setMessagesVignette();
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;
    }

    @Override
    public void renderVignette(Graphics g) {
        g.setColor(Color.yellow);
        g.fillRect(xVignette, yVignette, 150, 52);
        g.setFont(font);
        g.setColor(Color.black);
        g.drawString(name, xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette + 5, yVignette + 20);

    }

    @Override
    public void setMessagesVignette() {
        name = "Cockpit habitable de base";
        strPoids = "Poids: " + masse + " kg";
    }

    /**
     *
     * @param t temps entre les frames
     */
    @Override
    public void update(int t) {

    }

}
