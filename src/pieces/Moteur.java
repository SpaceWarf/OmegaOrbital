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
public class Moteur extends Piece {

    private String strPoussee, strPoids, strIspAir, strIspVide;
    private double Poussee, ispVide, ispAir;

    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public Moteur(String fileName) throws SlickException {
        super(fileName);
    }

    /**
     *
     * @return la poussée des moteurs
     */
    public double getPoussee() {
        return Poussee;
    }

    /**
     *
     * @param Poussee determine la poussée des moteurs
     */
    public void setPoussee(double Poussee) {
        this.Poussee = Poussee;
    }

    /**
     *
     * @return 
     */
    public double getIspVide() {
        return ispVide;
    }

    @Override
    public boolean accept(Piece pie, Direction dir, Boolean boole) {

        if (dir != Direction.HAUT) {
            boole = false;
        }

        return super.accept(pie, dir, boole);

    }

    /**
     *
     * @param ispVide
     */
    public void setIspVide(double ispVide) {
        this.ispVide = ispVide;
    }

    @Override
    public Piece retourneCopie() {

        try {
            Piece pie = new Moteur(fileName);

            pie.setRectHitbox(rectHitbox);
            pie.setMasse(masse);
            pie.setName(name);
            ((Moteur) pie).setIspAir(ispAir);
            ((Moteur) pie).setIspVide(ispVide);
            ((Moteur) pie).setPoussee(Poussee);
            pie.setMessagesVignette();
            return pie;
        } catch (SlickException ex) {
            Logger.getLogger(Nez.class.getName()).log(Level.SEVERE, null, ex);
        }
        return null;
    }

    /**
     * @return the ispAir
     */
    public double getIspAir() {
        return ispAir;
    }

    /**
     * @param ispAir 
     */
    public void setIspAir(double ispAir) {
        this.ispAir = ispAir;
    }

    @Override
    public void renderVignette(Graphics g) {
        g.setColor(Color.yellow);
        g.fillRect(xVignette, yVignette, 150, 82);
        g.setFont(font);
        g.setColor(Color.black);
        g.drawString(name, xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette + 5, yVignette + 20);
        g.drawString(strPoussee, xVignette + 5, yVignette + 35);
        g.drawString(strIspAir, xVignette + 5, yVignette + 50);
        g.drawString(strIspVide, xVignette + 5, yVignette + 65);
    }

    @Override
    public void setMessagesVignette() {
        strPoids = "Poids: " + masse + " kg";
        strPoussee = "Poussée: " + Poussee + " N";
        strIspAir = "ISP dans l'air: " + ispAir + " s";
        strIspVide = "ISP dans le vide: " + ispVide + " s";
    }

    /**
     *
     * @param t temps depuis le dernier frame
     */
    @Override
    public void update(int t) {

    }

}
