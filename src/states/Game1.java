package states;

import java.util.ArrayList;
import org.newdawn.slick.GameContainer;
import org.newdawn.slick.SlickException;
import org.newdawn.slick.state.StateBasedGame;
import org.newdawn.slick.state.transition.Transition;

/**
 * Le jeu global qui contient tous les states
 * @author omega op
 */
public class Game1 extends StateBasedGame {

    private final ArrayList<Integer> listeStatesEntres;

    /**
     *
     * @param gamename le nom du jeu
     */
    public Game1(String gamename) {
        super(gamename);
        listeStatesEntres = new ArrayList();
        listeStatesEntres.add(0);
    }

    /**
     * Ajoute tous les états du jeu à la liste
     * @param gc le conteneur du jeu
     * @throws SlickException
     */
    @Override
    public void initStatesList(GameContainer gc) throws SlickException {
        addState(new Menu());
        addState(new FenetreJeu());
        addState(new Hangar());
        addState(new Decollage());
        addState(new Options());
        addState(new FinPartie());
        addState(new CutsceneMid());
        addState(new Instructions());
        addState(new CutsceneStart());
        addState(new CutsceneEnd());
    }

    /**
     *
     * Passe à un autre state
     * Enregistre le state ou on est rendu.
     * @param id l'index du state ou aller
     */
    @Override
    public void enterState(int id) {
        if(this.getCurrentStateID()==9){
            listeStatesEntres.remove(listeStatesEntres.size() - 1);
            listeStatesEntres.remove(listeStatesEntres.size() - 1);
        }
        
        listeStatesEntres.add(id);
        super.enterState(id);
    }

    /**
     *
     * @return le state précédant celui ou on se trouve
     */
    public int getLastState() {
        return listeStatesEntres.get(listeStatesEntres.size() - 2);
    }

}
