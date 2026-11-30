/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package pieces;

public enum Direction {

    /**
     *
     */
    HAUT,

    /**
     *
     */
    BAS,

    /**
     *
     */
    GAUCHE,

    /**
     *
     */
    DROITE,

    /**
     *
     */
    NONE;

    private Direction opposite;
    private Direction adjacent;
    private int posX;
    private int posY;

    static {
        BAS.opposite = HAUT;
        HAUT.opposite = BAS;
        DROITE.opposite = GAUCHE;
        GAUCHE.opposite = DROITE;
        NONE.opposite = NONE;

        BAS.adjacent = DROITE;
        HAUT.adjacent = GAUCHE;
        DROITE.adjacent = HAUT;
        GAUCHE.adjacent = BAS;
        NONE.adjacent = NONE;

        BAS.posX = 0;
        BAS.posY = -1;

        HAUT.posX = 0;
        HAUT.posY = 1;

        GAUCHE.posX = 1;
        GAUCHE.posY = 0;

        DROITE.posX = -1;
        DROITE.posY = 0;

    }

    /**
     *
     * @return
     */
    public Direction getOppose() {
        return opposite;
    }

    /**
     *
     * @return
     */
    public int getX() {
        return posX;
    }

    /**
     *
     * @return
     */
    public int getY() {
        return posY;
    }

    /**
     *
     * @return
     */
    public Direction getAdjacent() {
        return adjacent;
    }

    /**
     *
     * @return
     */
    public static Direction[] valeurs() {
        return new Direction[]{HAUT, BAS, GAUCHE, DROITE};
    }

}
