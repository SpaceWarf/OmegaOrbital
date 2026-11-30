package objets;

import java.util.ArrayList;
import java.util.HashMap;
import org.newdawn.slick.geom.Vector2f;
import pieces.Direction;
import pieces.Moteur;
import pieces.Piece;

public class Equations {

    /**
     *
     * @param tempsEcoule depuis le decollage en seconde
     * @param fuelTotal quantité d'essence totale
     * @param pousseeTotale force des moteurs
     * @param debitMassique consommation de carburant
     */
    public void burnFuel(int tempsEcoule, double fuelTotal, double pousseeTotale, double debitMassique) {

        if (((tempsEcoule * 145) / 1000 == 1)) {

            fuelTotal -= (pousseeTotale * debitMassique) / 10000;

        }

    }

    /**
     * Calcule le moment d'inertie d'une pièce selon la formule exposée dans le
     * rapport
     *
     * @param xAxe la position en x du centre de rotation
     * @param yAxe la position en y du centre de rotation
     * @param largeur la largeur/hauteur d'un bloc
     * @param xCarre la position en x de la pièce
     * @param yCarre la position en y de la pièce
     * @param masseSurfacique la masse par unité d'aire de la pièce
     * @return le moment d'inertie du vaisseau
     */
    public static double calculeInertie(float xAxe, float yAxe, int largeur, int xCarre, int yCarre, double masseSurfacique) {
        double momentIner;
        float distX = xCarre - xAxe;
        if (distX < 0) {
            distX = distX * -1;
        }
        float distY = yCarre - yAxe;
        if (distY < 0) {
            distY = distY * -1;
        }
        momentIner = 2 * Math.pow(largeur, 2) + 3 * largeur * (distX + distY) + 3 * (Math.pow(distX, 2) + Math.pow(distY, 2));
        momentIner = masseSurfacique * largeur * largeur * momentIner / 3;
        return momentIner;
    }

    /**
     * Trouve à l'aide d'une petite formule la position initiale du coin du
     * laser selon la direction dans laquelle il est tiré
     *
     * @param sizeLaser la grandeur du laser
     * @param sizeBloc la largeur d'une pièce
     * @param dir l'orientation du laser
     * @param nbrLaser la position du laser parmi ceux tirés par le nez, ex, 1/3
     * donne le premier laser de deux, 3/4 donne le troisième laser de trois
     * @param largeurLaser la largeur du laser
     * @return la position du laser
     */
    public static float calculePosLasers(float sizeLaser, float sizeBloc, int dir, float nbrLaser, int largeurLaser) {
        return dir * -sizeLaser + (1 - dir) * (nbrLaser * sizeBloc - largeurLaser / 2);
    }

    /**
     * Calcule le centre de masse du vaisseau par rapport à la masse et aux
     * coordonnées de chaque pièce
     *
     * @param listePieces liste de toutes les pieces
     * @return le centre de masse du vaisseau
     */
    public static Vector2f calculeCentreDeMasse(ArrayList<Piece> listePieces) {
        int centerMassx = 0;
        int centerMassy = 0;
        int masseTotale = 0;
        for (Piece pie : listePieces) {
            centerMassx += pie.getMasse() * (pie.getX() + pie.getWIDTH() / 2);
            centerMassy += pie.getMasse() * (pie.getY() + pie.getHEIGHT() / 2);
            masseTotale += pie.getMasse();
        }
        if (masseTotale != 0) {
            centerMassx /= masseTotale;
            centerMassy /= masseTotale;
        }
        return new Vector2f(centerMassx, centerMassy);
    }

    /**
     * Calcule le centre de poussée du vaisseau par rapport à la poussée et les
     * coordonnées de chaque moteur
     *
     * @param listePieces liste de toutes les pieces
     * @return le centre de la poussée
     */
    public static Vector2f calculeCentreDePoussee(ArrayList<Piece> listePieces) {
        int centerPousseex = 0;
        int centerPousseey = 0;
        int pousseeTotale = 0;
        for (Piece pie : listePieces) {
            if (pie instanceof Moteur) {
                centerPousseex += ((Moteur) pie).getPoussee() * (pie.getX() + pie.getWIDTH() / 2);
                centerPousseey += ((Moteur) pie).getPoussee() * (pie.getY() + pie.getHEIGHT() / 2);
                pousseeTotale += ((Moteur) pie).getPoussee();
            }
        }
        if (pousseeTotale != 0) {
            centerPousseex /= pousseeTotale;
            centerPousseey /= pousseeTotale;
        }
        return new Vector2f(centerPousseex, centerPousseey);
    }

    /**
     * Ajuste une image par rapport à une proportion de substance restante
     *
     * @param quantiteRestante la quantite restante
     * @param quantiteTotale la quantité totale
     * @param hauteurImage la hauteur de l'image à ajuster
     * @return
     */
    public static int calculeTailleImage(double quantiteRestante, double quantiteTotale, int hauteurImage) {
        double scale = quantiteRestante / quantiteTotale;
        return (int) (scale * hauteurImage);
    }

    /**
     * Cette méthode trouve si la pièce touche à au moins une autre. Elle
     * appelle la méthode à nouveau pour chaque pièce qui touche à celle-ci.
     * Chaque pièce qui en touche une autre devient "vraie" dans le hashmap. Au
     * final, toutes les pièces "fausses" ne toucheront pas à la première
     * pièce...
     *
     * @param pie la pièce dont on veut savoir la connection
     * @param map la carte de toutes les pièces
     */
    public static void recursConnect(Piece pie, HashMap<Piece, Boolean> map) {
        for (Direction dir : Direction.valeurs()) {
            if (pie.isToucheCa(dir)) {
                if (!map.get(pie.toucheQuoi(dir))) {
                    map.put(pie.toucheQuoi(dir), true);
                    recursConnect(pie.toucheQuoi(dir), map);
                }
            }
        }
    }
}
