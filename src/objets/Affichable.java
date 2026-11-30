/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package objets;


public interface Affichable {

    /**
     *
     */
    public void render();

    /**
     *
     * @param t le temps depuis le dernier frame
     * donnne la possibilié d'update les classes qui implements l'interface
     */
    public void update(int t);
}
