/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */

package pieces;

import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.Color;
import org.newdawn.slick.Graphics;
import org.newdawn.slick.SlickException;

/**
 *
 * @author 1352630
 */
public class Structure extends Piece{
    
 private String strPoids;
 
    /**
     *
     * @param fileName le path pour arriver a l'image de la piece
     * @throws SlickException
     */
    public Structure(String fileName) throws SlickException {
        super(fileName);
        this.fileName = fileName;
    }


    @Override
    public Piece retourneCopie() {
        try {
            Piece pie = new Structure(fileName);
            pie.setRectHitbox(rectHitbox);
            pie.setMasse(masse);
            pie.setMessagesVignette();
            pie.setName(name);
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
        g.drawString(name , xVignette + 5, yVignette + 5);
        g.drawString(strPoids, xVignette + 5, yVignette + 20);
    }

    @Override
    public void setMessagesVignette() {
        strPoids = "Poids: " + masse+ " kg";
    }

    /**
     *
     * @param t temps depuis le dernier frame
     */
    @Override
    public void update(int t) {
       
    }
    
    /**
     *
     * @param o 
     * @return
     */
    @Override
    public boolean equals(Object o){
        boolean leMeme = false;
        if(o instanceof Structure){
            if(((Structure)o).getX() == getX()&&((Structure)o).getY() == getY()){
                leMeme = true;
            }
        }
        return leMeme;
    }

    /**
     *
     * @return
     */
    @Override
    public int hashCode() {
        int hash = 3;
        return hash;
    }
    
}
