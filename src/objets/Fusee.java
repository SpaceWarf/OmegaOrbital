package objets;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Polygon;
import org.newdawn.slick.geom.Vector2f;
import pieces.Ailerons;
import pieces.Cockpit;
import pieces.Direction;
import pieces.FuelTank;
import pieces.Moteur;
import pieces.Nez;
import pieces.Piece;
import pieces.Structure;

/**
 * La Fusée est une classe
 *
 */
public class Fusee {

    private static final Fusee instance = new Fusee();

    private ArrayList<Piece> listePieces;
    private ArrayList<Vector2f> listeLasers;
    private HashMap<Vector2f, Direction> laserMap;

    private final float scale = 0.4f;
    private float pousseeMax, ispTotal, debitMassiqueMax, fuelMax, masseMax;

    private double momentInertie, aeroGauche, aeroDroite;

    private Polygon hitboxe;

    private Fusee() {

    }

    /**
     *
     * @return la fusée
     */
    public static Fusee getInstance() {
        return instance;
    }

    /**
     *
     * @param pieces la liste de pièces composant le vaisseau
     */
    public void construireVaisseau(ArrayList<Piece> pieces) {
        listePieces = new ArrayList();
        listeLasers = new ArrayList();
        laserMap = new HashMap();
        pousseeMax = 0;
        masseMax = 0;
        ispTotal = 0;
        debitMassiqueMax = 0;
        fuelMax = 0;
        aeroDroite = 0;
        aeroGauche = 0;

        for (Piece pie : pieces) {
            if (pie instanceof Nez) {
                listePieces.add(((Nez) pie).retourneCopie());
            } else if (pie instanceof Moteur) {
                listePieces.add(((Moteur) pie).retourneCopie());
            } else if (pie instanceof Ailerons) {
                listePieces.add(((Ailerons) pie).retourneCopie2());
            } else if (pie instanceof FuelTank) {
                listePieces.add(((FuelTank) pie).retourneCopie());
            } else if (pie instanceof Cockpit) {
                listePieces.add(((Cockpit) pie).retourneCopie());
            } else if (pie instanceof Structure) {
                listePieces.add(((Structure) pie).retourneCopie());
            }
        }

        Collections.sort(listePieces);
        int hauteur = listePieces.get(0).getY();
        int largeur = 600;
        for (Piece pie : listePieces) {

            if (largeur > pie.getX()) {
                largeur = pie.getX();
            }

            pie.setY(pie.getY() - hauteur);
            masseMax += pie.getMasse();
            if (pie instanceof FuelTank) {
                fuelMax += ((FuelTank) pie).getMasseFuel();
            }
            if (pie instanceof Moteur) {
                pousseeMax += ((Moteur) pie).getPoussee();
                debitMassiqueMax += (((Moteur) pie).getPoussee()) / (((Moteur) pie).getIspAir());
            }

            if (pie instanceof Ailerons) {
                if (((Ailerons) pie).getCote() == Direction.DROITE) {
                    aeroDroite += ((Ailerons) pie).getAerodynamique() / 1000;
                } else {
                    aeroGauche += ((Ailerons) pie).getAerodynamique() / 1000;
                }
            }
        }

        ispTotal = pousseeMax / debitMassiqueMax;

        for (Piece pie : listePieces) {
            pie.setX(pie.getX() - largeur);
            if (pie instanceof Nez) {
                for (float i = 1; i <= ((Nez) pie).getNbrLasers(); i++) {
                    float nbrLaser = i / (((Nez) pie).getNbrLasers() + 1);
                    float sizeLaser = 40;
                    float sizeBloc = 75 * getScale();
                    Vector2f pos = new Vector2f(getScale() * pie.getX() + Equations.calculePosLasers(sizeLaser + 1, sizeBloc, ((Nez) pie).getPointe().getX(), nbrLaser, 14), getScale() * pie.getY() + Equations.calculePosLasers(sizeLaser + 1, sizeBloc, ((Nez) pie).getPointe().getY(), nbrLaser, 14));
                    listeLasers.add(pos);
                    laserMap.put(pos, ((Nez) pie).getPointe());
                }

            }
        }

        trouveMomentInertie();
        setCoordo();
    }

    /**
     *
     * @return
     */
    public Iterable<Vector2f> getLasers() {

        return listeLasers;
    }

    /**
     *
     * @return
     */
    public HashMap<Vector2f, Direction> getLaserMap() {
        return laserMap;
    }

    /**
     *
     * @param x
     * @param y
     */
    public void render(float x, float y) {

        for (Piece pie : listePieces) {
            {
                pie.getImg().draw((pie.getX() * getScale()) + x, getScale() * pie.getY() + y, getScale());

            }
        }
    }

    /**
     *
     * @return
     */
    public float getHeight() {
        return (listePieces.get(listePieces.size() - 1).getY() + listePieces.get(listePieces.size() - 1).getHEIGHT()) * getScale();
    }

    private void setCoordo() {
        HashMap<Vector2f, Integer> map = new HashMap();
        ArrayList<Float> listeCoo = new ArrayList();
        ArrayList<Vector2f> listeCooEnOrdre = new ArrayList();
        ArrayList<Vector2f> listeCo = new ArrayList();
        for (Piece pie : listePieces) {
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale)), 0);
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale)), 0);
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale)), 0);
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale)), 0);
        }
        for (Piece pie : listePieces) {
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale)), 1 + map.get(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale))));
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale)), 1 + map.get(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale))));
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale)), 1 + map.get(new Vector2f((float) Math.floor(pie.getX() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale))));
            map.put(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale)), 1 + map.get(new Vector2f((float) Math.floor(pie.getX() * scale + pie.getWIDTH() * scale), (float) Math.floor(pie.getY() * scale + pie.getHEIGHT() * scale))));
        }

        for (Map.Entry<Vector2f, Integer> entry : map.entrySet()) {
            if (entry.getValue() == 1 || entry.getValue() == 3) {
                listeCo.add(entry.getKey());
            }
        }

        Vector2f plusEnHaut = listeCo.get(0);
        for (Vector2f v : listeCo) {
            if (v.length() <= plusEnHaut.length()&&v.getY()<=plusEnHaut.getY()) {
                plusEnHaut = v;
            }
        }

        listeCooEnOrdre.add(plusEnHaut);
        listeCo.remove(plusEnHaut);
        boolean y = true;
        int length = listeCo.size();
        for (int i = 0; i < length; i++) {
            Vector2f vivi = null;
            for (Vector2f v : listeCo) {
                if (v.getY() == listeCooEnOrdre.get(i).getY() && y) {
                    if (vivi == null) {
                        vivi = v;
                    } else {
                        if (vivi.getX() < listeCooEnOrdre.get(i).getX()) {
                            if (v.getX() > vivi.getX()) {
                                vivi = v;
                            }
                        } else {
                            if (v.getX() > listeCooEnOrdre.get(i).getX() && v.getX() < vivi.getX()) {
                                vivi = v;
                            }
                        }
                    }
                } else if (v.getX() == listeCooEnOrdre.get(i).getX() && !y) { //&& --> ||
                    if (vivi == null) {
                        vivi = v;
                    } else {
                        if (vivi.getY() < listeCooEnOrdre.get(i).getY()) {
                            if (v.getY() > vivi.getY()) {
                                vivi = v;
                            }
                        } else {
                            if (v.getY() > listeCooEnOrdre.get(i).getY() && v.getY() < vivi.getY()) {
                                vivi = v;
                            }
                        }
                    }
                }
            }
            listeCooEnOrdre.add(vivi);
            listeCo.removeAll(listeCooEnOrdre);

            y = !y;
        }
        for (Vector2f v : listeCooEnOrdre) {
            listeCoo.add(v.getX());
            listeCoo.add(v.getY());
        }

        float[] tabCoordos = new float[listeCoo.size()];
        for (int i = 0; i < listeCoo.size(); i++) {
            tabCoordos[i] = listeCoo.get(i);
        }
        setHitboxe(new Polygon(tabCoordos));
        hitboxe.setX(20);
        hitboxe.setY(30);
    }

    /**
     *
     * @return
     */
    public float getWidth() {
        int blah = 0;
        float returns = 0f;
        try {
            Piece piece;
            piece = new Nez(ImageFiles.getPieceNezBleu());

            for (Piece pie : listePieces) {
                if (pie.getX() > blah) {
                    blah = pie.getX();
                    piece = pie;
                }
            }

            returns = (blah + piece.getWIDTH()) * getScale();
        } catch (SlickException ex) {
            Logger.getLogger(Fusee.class.getName()).log(Level.SEVERE, null, ex);
        }
        return returns;
    }

    /**
     *
     * @param poussee
     * @return
     */
    public double getVitesseAngulaire(double poussee) {
        return poussee * (getCenterPousseex() - getCenterMassx()) / momentInertie;
    }

    /**
     *p est la masse surfacique d'une pièce pie
     */
    public void trouveMomentInertie() {
        momentInertie = 0;
        for (Piece pie : listePieces) {
            double p = pie.getMasse() / (pie.getWIDTH() * pie.getHEIGHT());
            momentInertie += Equations.calculeInertie(getCenterMassx(), getCenterMassy(), pie.getWIDTH(), pie.getX(), pie.getY(), p);
        }
    }

    /**
     *
     * @return
     */
    public float getIspTotal() {
        return ispTotal;
    }

    /**
     *
     * @return
     */
    public float getPousseeMax() {

        return pousseeMax;
    }

    /**
     *
     * @return
     */
    public double getFuelMax() {

        return fuelMax;
    }

    /**
     *
     * @return
     */
    public float getDebitMassiqueMax() {

        return debitMassiqueMax;
    }

    /**
     *
     * @return
     */
    public float getMasseMax() {

        return masseMax;
    }

    /**
     *
     * @return
     */
    public float getCenterMassx() {
        return Equations.calculeCentreDeMasse(listePieces).x;
    }

    /**
     *
     * @return
     */
    public float getCenterMassy() {
        return Equations.calculeCentreDeMasse(listePieces).y;
    }

    /**
     *
     * @return
     */
    public float getCenterPousseex() {
        return Equations.calculeCentreDePoussee(listePieces).x;
    }

    /**
     *
     * @return
     */
    public float getCenterPousseey() {
        return Equations.calculeCentreDePoussee(listePieces).y;
    }

    /**
     * @return the scale
     */
    public float getScale() {
        return scale;
    }

    /**
     * @return the hitboxe
     */
    public Polygon getHitboxe() {
        return hitboxe;
    }

    /**
     * @param hitboxe the hitboxe to set
     */
    public void setHitboxe(Polygon hitboxe) {
        this.hitboxe = hitboxe;
    }

    /**
     * @return the aeroDroite
     */
    public double getAeroDroite() {
        return aeroDroite;
    }

    /**
     * @return the aeroGauche
     */
    public double getAeroGauche() {
        return aeroGauche;
    }

}
