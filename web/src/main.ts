import { Game } from './core/Game';
import { InputManager } from './core/InputManager';
import { seedLeaderboardFromFile } from './core/Leaderboard';
import { loadImages } from './core/Assets';
import { MenuState } from './states/MenuState';
import { CutsceneStartState } from './states/CutsceneStartState';
import { HangarState } from './states/HangarState';
import { DecollageState } from './states/DecollageState';
import { FenetreJeuState } from './states/FenetreJeuState';
import { CutsceneMidState } from './states/CutsceneMidState';
import { CutsceneEndState } from './states/CutsceneEndState';
import { FinPartieState } from './states/FinPartieState';
import { OptionsState } from './states/OptionsState';
import { InstructionsState } from './states/InstructionsState';

// Original game display mode: 750×800 (see src/main/Main.java)
const GAME_WIDTH = 750;
const GAME_HEIGHT = 800;

/**
 * Every image path the Java game loads (src/objets/ImageFiles.java), in the
 * order ImageFiles' constructor loads them. Preloading everything up front
 * mirrors the Java startup (all images are loaded eagerly by the ImageFiles
 * singleton) and avoids mid-game loading hitches.
 */
const ALL_ASSETS: string[] = [
  // Décollage / level imagery
  'assets/Decollage/launch_bg_Mars.png',
  'assets/Sprites/monstre_mars.png',
  'assets/Astéroides/ast2_mars.png',
  'assets/Sprites/pacman_mars.png',
  'assets/Decollage/launch_bg.png',
  'assets/Sprites/monstre.png',
  'assets/Astéroides/ast4.png',
  'assets/Sprites/pacman.png',
  'assets/Sprites/lune.png',
  // Menu
  'assets/MenuPrincipal/MenuPrincipalBackground.png',
  'assets/Boutons/Options.png',
  'assets/Boutons/OptionsHg.png',
  'assets/MenuPrincipal/btnMenuAventureSpatiale.png',
  'assets/MenuPrincipal/btnMenuArcade.png',
  'assets/MenuPrincipal/btnMenuInstructions.png',
  'assets/MenuPrincipal/btnMenuQuitter.png',
  'assets/MenuPrincipal/porteGauche.png',
  'assets/MenuPrincipal/porteDroite.png',
  // Hangar
  'assets/Hangar/hangar_bg.png',
  'assets/Hangar/message.png',
  'assets/Boutons/trashCanBONNE.png',
  'assets/Boutons/flecheHaut.png',
  'assets/Boutons/flecheBas.png',
  'assets/Boutons/flecheDroite.png',
  'assets/Boutons/flecheGauche.png',
  'assets/Boutons/ToggleNez.png',
  'assets/Boutons/ToggleAilerons.png',
  'assets/Boutons/ToggleTank.png',
  'assets/Boutons/ToggleMoteurs.png',
  'assets/Boutons/ToggleAutre.png',
  'assets/Hangar/boutonDecollage.png',
  'assets/Decollage/boutonDecoller.png',
  // Pieces
  'assets/Pieces/cockpit.png',
  'assets/Pieces/corpsBleu.png',
  'assets/Pieces/Nez/nezBleuU.png',
  'assets/Pieces/ailesDuridD.png',
  'assets/Pieces/ailesDuridG.png',
  'assets/Pieces/moteurPink.png',
  'assets/Pieces/trouVide.png',
  'assets/Pieces/Nez/nezVertU.png',
  // Sprites
  'assets/Sprites/greenLaser.png',
  'assets/Sprites/greenLaserTurnt.png',
  'assets/Sprites/redLaser.png',
  'assets/Sprites/backgroundSeamless.jpg',
  'assets/Decollage/Explosion.gif',
  // HUD
  'assets/HUD/contour.png',
  'assets/HUD/barvie.png',
  'assets/HUD/vie.png',
  'assets/HUD/gage.png',
  'assets/HUD/fuel.png',
  'assets/HUD/shield.png',
  'assets/HUD/shieldUP.png',
  'assets/Sprites/fuelTank.png',
  // Hangar centre markers
  'assets/Hangar/centreRed.png',
  'assets/Hangar/centreGreen.png',
  // Options
  'assets/Options/backgroundOptions.png',
  'assets/Options/btnRetourMenu.png',
  'assets/Options/btnRetourHangar.png',
  'assets/Options/btnRetourHangarGrayed.png',
  'assets/Options/btnInstructions.png',
  'assets/Options/btnReprendre.png',
  // FinPartie / cutscenes / instructions
  'assets/FinPartie/deathscreen.png',
  'assets/FinPartie/classement.png',
  'assets/FinPartie/votrepartie.png',
  'assets/Cutscenes/cutsceneMid.png',
  'assets/Cutscenes/cutsceneStart.png',
  'assets/Cutscenes/cutsceneEnd.png',
  'assets/Decollage/MessageNoob.png',
  'assets/Instructions/instructions1.png',
  'assets/Instructions/instructions2.png',
  'assets/Instructions/instructions3.png',
  'assets/Instructions/flecheNext.png',
  'assets/Instructions/flechePrevious.png',
  'assets/Instructions/boutonSortir.png',
];

async function boot(): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  document.body.appendChild(canvas);

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not acquire 2D rendering context');
  }

  // Seed the leaderboard from the shipped config file (once), mirroring the
  // Java game directory that ships with a populated config/Leaderboard.txt.
  try {
    const res = await fetch('config/Leaderboard.txt');
    if (res.ok) {
      seedLeaderboardFromFile(await res.text());
    }
  } catch {
    // No shipped file — the leaderboard simply starts empty (bests = 0).
  }

  // Preload every image the Java game loads (fire-and-forget for the rest:
  // levels/creatures load their own imagery through the same cache).
  await loadImages(ALL_ASSETS);

  const input = new InputManager();
  input.attach(canvas);

  const game = new Game(context, input, GAME_WIDTH, GAME_HEIGHT);

  // Java Game1.initStatesList() order — the FIRST state registered (Menu, id 0)
  // becomes the current state without an enterState call (Slick addState quirk).
  game.registerState(0, () => new MenuState());
  game.registerState(4, () => new FenetreJeuState());
  game.registerState(2, () => new HangarState());
  game.registerState(3, () => new DecollageState());
  game.registerState(8, () => new OptionsState());
  game.registerState(7, () => new FinPartieState());
  game.registerState(5, () => new CutsceneMidState());
  game.registerState(9, () => new InstructionsState());
  game.registerState(1, () => new CutsceneStartState());
  game.registerState(6, () => new CutsceneEndState());

  game.start();

  // Debug handle (used by automated in-browser tests)
  (window as unknown as { __game?: Game }).__game = game;
}

void boot();