package objets;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.geom.Polygon;
import org.newdawn.slick.geom.Vector2f;
import pieces.Direction;
import pieces.Moteur;

public class Vaisseau implements Affichable {

    ArrayList<Moteur> listeMoteurs = new ArrayList();
    private Vector2f vectPos, vectSpeed, vectAccelere, vectDerive;
    private Polygon hitboxPoly;

    private final int WIDTH = 550, HEIGHT = 800, FIRE_RATE = 30, SHIELD_RATE = 654;
    private int tempsEntreTirs, tempsEntreBouclier, largeur;
    private final double VIE_TOTALE = 100;
    private double masseMax, fuelMax, pousseeMax, iSpTotale, fuelRestant, debitMassique, masseRestante, pourcentagePoussee, vieRestante;

    private boolean bouclier;

    /**
     *
     * @param pos position du vaisseau
     * @param speed vitesse du vaisseau
     * @throws SlickException
     */
    public Vaisseau(Vector2f pos, Vector2f speed) throws SlickException {
        pourcentagePoussee = 0;
        this.vectPos = pos;
        this.vectSpeed = speed;
        tempsEntreTirs = FIRE_RATE;
        tempsEntreBouclier = SHIELD_RATE;
        vieRestante = VIE_TOTALE;
    }

    /**
     *
     * @return l'acceleration et le mouvement du vaisseau
     *  Calcule le momentum du vaisseau
     */
    public int getAccel() {
        int accel = (int) (Math.sqrt(vectAccelere.x * 2000 * vectAccelere.x * 2000 + vectAccelere.y * 2000 * vectAccelere.y * 2000));
        return accel;
    }

    /**
     * initialise les variable du vaisseau
     */
    public void init() {
        pousseeMax = Fusee.getInstance().getPousseeMax();
        pourcentagePoussee = 100;
        vieRestante = 100;
        iSpTotale = Fusee.getInstance().getIspTotal();
        fuelMax = Fusee.getInstance().getFuelMax();
        masseMax = Fusee.getInstance().getMasseMax();
        masseRestante = masseMax;
        fuelRestant = fuelMax;
        largeur = (int) Fusee.getInstance().getWidth();
        vectAccelere = new Vector2f(0, 0);
        vectDerive = new Vector2f(0, 0);
        setBouclier(true);
        hitboxPoly = Fusee.getInstance().getHitboxe();
    }

    /**
     *
     * @param t temps depuis le dernier frame
     * update la vie, le shield, la vitesse et le mouvement du vaisseau
     */
    @Override
    public void update(int t) {
        if (!bouclier) {
            tempsEntreBouclier++;
            if (tempsEntreBouclier > SHIELD_RATE) {
                bouclier = true;
                tempsEntreBouclier = SHIELD_RATE;
            }
        }
        tempsEntreTirs++;
        calculeDerive();
        vectSpeed.add(vectAccelere);
        vectSpeed.add(vectDerive);
        vectPos.add(vectSpeed);

        ajustePos();
        updateHitboxes();
        updateRessources();

        if (vectPos.x <= 0 || vectPos.x > WIDTH - getWidth() - 1) {
            vectSpeed.x = 0;
        }
        if (vectPos.y >= HEIGHT - getHeight() || vectPos.y <= 0) {
            vectSpeed.y = 0;
        }

    }

    /**
     * render ce qui est à l'écran
     */
    @Override
    public void render() {

        Fusee.getInstance().render(vectPos.getX(), vectPos.getY());
    }

    /**
     * augmentent le momentum vers le haut
     */
    public void throttleUp() {
        if (fuelRestant > 0) {
            if (vectPos.y > 0) {
                vectAccelere.y -= 0.0005;
            }
        }

    }

    /**
     * diminue le momentum vers le haut pour ensuite aller vers le bas 
     */
    public void throttleDown() {
        if (fuelRestant > 0) {
            if (vectPos.y < HEIGHT - getHeight()) {
                vectAccelere.y += 0.0005;
            }

        }

    }

    /**
     * ajoute du momentum vers la droite
     */
    public void moveRight() {
        if (fuelRestant > 0) {
            if (vectPos.x < WIDTH - getWidth()) {
                vectAccelere.x += 0.0005;

            }

        }
    }

    /**
     *ajoute du momentum vers la gauche
     */
    public void moveLeft() {
        if (fuelRestant > 0) {
            if (vectPos.x > 0) {

                vectAccelere.x -= 0.0005;
            }

        }

    }

    /**
     * arrete l'ajout de momentum
     */
    public void stop() {

        vectAccelere.x = 0;
        vectAccelere.y = 0;
    }

    /**
     * diminue la masse du vaisseau plus le fuel descend
     */
    public void diminuerMasse() {

        masseRestante = masseMax - (fuelMax - fuelRestant);

    }

    /**
     * enleve le fuel utiliser de la fueltank
     */ 
    public void brulerFuel() {

        if (fuelRestant > 0) {
            fuelRestant = fuelRestant - calculerDebitMassique();
        }
    }

    /**
     *
     * @return la comsomation de carburant du moteur
     */
    public double calculerDebitMassique() {

        debitMassique = ((pourcentagePoussee / 100) * pousseeMax) / iSpTotale;

        return debitMassique;
    }

    /**
     * change les quantité de ressources pendant le jeux
     */
    public void updateRessources() {

        if (fuelRestant > 0) {
            pourcentagePoussee = getAccel() / 5;
            brulerFuel();
            diminuerMasse();

        } else {
            fuelRestant = 0;
            masseRestante = masseMax - fuelMax;
            pourcentagePoussee = 0;
        }

    }

    /**
     *
     * @param t temps depuis le dernier frame
     * @param gravite gravité du niveau
     */
    public void accelereMouvement(int t, double gravite) {

        float delta = (float) t / 1000;
        double acceleration = ((((pourcentagePoussee / 100) * pousseeMax) / masseRestante) - gravite);
        double vitesseY = vectSpeed.getY() + ((acceleration) * delta);
        vectSpeed.set(vectSpeed.x, (float) (vitesseY));
        vectPos.set(vectPos.x, vectPos.y - vectSpeed.y);

    }

    /**
     *
     * @param listeLasers liste des laser tirer
     * tire les pew pew
     */
    public void tirerLasers(List<Laser> listeLasers) {

        if (tempsEntreTirs > FIRE_RATE && fuelRestant > 0) {
            for (Map.Entry<Vector2f, Direction> e : Fusee.getInstance().getLaserMap().entrySet()) {
                try {
                    listeLasers.add(new Laser(new Vector2f(vectPos.getX() + e.getKey().getX(), vectPos.getY() + e.getKey().getY()), new Vector2f(e.getValue().getX() * -1500, e.getValue().getY() * -1500), "vert", e.getValue()));
                    fuelRestant -= 1;
                } catch (SlickException ex) {
                    Logger.getLogger(Vaisseau.class.getName()).log(Level.SEVERE, null, ex);
                }
            }
            tempsEntreTirs = 0;
        }

    }

    /**
     *
     * @return vecteur position
     */
    public Vector2f getVectPos() {
        return vectPos;
    }

    /**
     *
     * @return le hitbox de la fusée
     */
    public Polygon getHitbox() {
        return getHitboxPoly();
    }

    /**
     *
     * @return la grandeur de la fusée
     */
    public int getHeight() {

        return (int) Fusee.getInstance().getHeight();
    }

    /**
     *
     * @return la largeur de la fusée
     */
    public int getWidth() {

        return largeur;
    }

    /**
     *
     * @return la poussée maximum que les moteurs peuvent output
     */
    public double getPousseeMax() {
        return pousseeMax;
    }

    /**
     *
     * @param thrust set la poussée maximum
     */
    public void setPousseeMax(float thrust) {
        this.pousseeMax = thrust;
    }

    /**
     *
     * @return la totale du vaisseau incluant le carburant
     */
    public double getMasseMax() {
        return masseMax;
    }

    /**
     *
     * @param masse set la masse
     */
    public void setMasseMax(float masse) {
        this.masseMax = masse;
    }

    /**
     *
     * @return la capacité des moteus 
     */
    public double getImpulsionSpecifiqueTotale() {
        return iSpTotale;
    }

    /**
     *
     * @return la quantité de fuel maximum
     */
    public double getFuelMax() {
        return fuelMax;
    }

    /**
     *
     * @param fuelTotal determine la quantité de fuel maximum
     */
    public void setFuelMax(float fuelTotal) {
        this.fuelMax = fuelTotal;
    }

    /**
     *
     * @return la consommation de carburant des moteus
     */
    public double getDebitMassique() {
        return debitMassique;
    }

    /**
     *
     * @param debitMassique determine la consommation de carburant des moteus
     */
    public void setDebitMassique(float debitMassique) {
        this.debitMassique = debitMassique;
    }

    /**
     *
     * @return la quantité de fuel qui reste 
     */
    public double getFuelRestant() {
        return fuelRestant;
    }

    /**
     *
     * @param proportion de fuel qui peut etre bruler selon la grandeur du vaisseau
     */
    public void ajusteFuelRestant(double proportion) {
        fuelRestant = fuelMax * proportion;
    }

    /**
     *
     * @param fuelTank le nombre de fueltotale selon le nombre de fueltank
     */
    public void ajouteFuelRestant(double fuelTank) {
        fuelRestant = fuelRestant + fuelTank;
    }

    /**
     *
     * @return le % de la poussée maximal du vaisseau
     */
    public double getPoucentagePoussee() {
        return pourcentagePoussee;
    }

    /**
     *
     * @param pourcentagePoussee determine le % de poussée
     */
    public void setPourcentagePoussee(double pourcentagePoussee) {
        this.pourcentagePoussee = pourcentagePoussee;
    }

    /**
     *  
     * @return la masse restante de carburant 
     */
    public double getMasseRestante() {
        return masseRestante;
    }

    /**
     *
     * @return le nombre de vie qui reste au joueur
     */
    public double getVieRestante() {
        return vieRestante;
    }

    /**
     *
     * @param pourcentage le %  de vie quon pert a chaque collision
     */
    public void diminueVie(double pourcentage) {
        if (isBouclier()) {
            setBouclier(false);
            setTempsEntreBouclier(0);
        } else {
            vieRestante -= VIE_TOTALE * pourcentage;
        }

    }

    /**
     * remet la vie au max, utilisé a chaque nouvelle partie
     */
    public void remetVieANeuf() {
        vieRestante = VIE_TOTALE;
    }

    /**
     *
     * @return la vie maximale
     */
    public double getVIE_TOTALE() {
        return VIE_TOTALE;
    }

    private void updateHitboxes() {
        getHitboxPoly().setX((int) getVectPos().x);
        getHitboxPoly().setY((int) getVectPos().y);
    }

    /**
     *
     * @return le vecteur de vitesse du vaisseau
     */
    public Vector2f getVectSpeed() {
        return vectSpeed;
    }

    /**
     *
     * @param vectSpeed determine le vecteur de poussée du vaisseau
     */
    public void setVectSpeed(Vector2f vectSpeed) {
        this.vectSpeed = vectSpeed;
    }

    /**
     *
     * @param acceleration determine l'acceleration vaisseau
     */
    public void setAcceleration(Vector2f acceleration) {
        this.vectAccelere = acceleration;
    }

    /**
     *
     * @param vectPos vecteur la position
     */
    public void setVectPos(Vector2f vectPos) {
        this.vectPos = vectPos;
    }

    /**
     *
     * @return la cadence de tire
     */
    public int getFIRE_RATE() {
        return FIRE_RATE;
    }

    /**
     *
     * @return le temps entre les tirs
     */
    public int getTempsEntreTirs() {
        return tempsEntreTirs;
    }

    /**
     *
     * @param tempsEntreTirs le temps entre les tirs
     */
    public void setTempsEntreTirs(int tempsEntreTirs) {
        this.tempsEntreTirs = tempsEntreTirs;
    }

    private void ajustePos() {
        if (vectPos.y > HEIGHT - getHeight()) {
            vectPos.y = HEIGHT - getHeight();
        }
        if (vectPos.x >= WIDTH - getWidth()) {

            vectPos.x = WIDTH - getWidth();
        }
        if (vectPos.x < 0) {

            vectPos.x = 0;
        }
        if (vectPos.y < 0) {
            vectPos.y = 0;
        }
    }

    private void calculeDerive() {
        vectDerive.x = (float) Fusee.getInstance().getVitesseAngulaire(vectAccelere.y) * 25000000;

        if (vectDerive.x < 0) {
            vectDerive.x += Fusee.getInstance().getAeroGauche();

            if (vectDerive.x > 0) {
                vectDerive.x = 0;
            }
        } else if (vectDerive.x > 0) {

            vectDerive.x -= Fusee.getInstance().getAeroDroite();
            if (vectDerive.x < 0) {
                vectDerive.x = 0;
            }
        }

    }

    /**
     * @return the bouclier si le bouclier à été toucher
     */
    public boolean isBouclier() {
        return bouclier;
    }

    /**
     * @param bouclier determine le statut du bouclier 
     */
    public void setBouclier(boolean bouclier) {
        this.bouclier = bouclier;
    }

    /**
     * @return tempsEntreBouclier le temps de recharge des bouclier
     */
    public int getTempsEntreBouclier() {
        return tempsEntreBouclier;
    }

    /**
     * @param tempsEntreBouclier determine le temps entre les bouclier 
     */
    public void setTempsEntreBouclier(int tempsEntreBouclier) {
        this.tempsEntreBouclier = tempsEntreBouclier;
    }

    /**
     * @return hitboxPoly la hitbox du vaisseau
     */
    public Polygon getHitboxPoly() {
        return hitboxPoly;
    }

}
