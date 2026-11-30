import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Loads all assets from the parent project's assets/ folder.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: Config.SCENE_BOOT });
  }

  preload(): void {
    // All assets loaded from /assets/ (served from public/ symlink)
    // Background
    this.load.image(Config.ASSET_BACKGROUND, '/assets/Sprites/backgroundSeamless.jpg');

    // Ship parts
    this.load.image(Config.ASSET_SHIP_COCKPIT, '/assets/Pieces/cockpit.png');
    this.load.image('corpsBleu', '/assets/Pieces/corpsBleu.png');
    this.load.image('corpsVert', '/assets/Pieces/corpsVert.png');
    this.load.image('moteurPink', '/assets/Pieces/moteurPink.png');
    this.load.image('moteurNoel', '/assets/Pieces/moteurNoel.png');
    this.load.image('ailesDuridD', '/assets/Pieces/ailesDuridD.png');
    this.load.image('ailesDuridG', '/assets/Pieces/ailesDuridG.png');
    this.load.image('nezBleuU', '/assets/Pieces/Nez/nezBleuU.png');
    this.load.image('nezVertU', '/assets/Pieces/Nez/nezVertU.png');
    this.load.image('nezRougeU', '/assets/Pieces/Nez/nezRougeU.png');
    this.load.image('trouVide', '/assets/Pieces/trouVide.png');
    this.load.image('structure1', '/assets/Pieces/structure1.png');
    this.load.image('structure2', '/assets/Pieces/structure2.png');
    this.load.image('ailesWow', '/assets/Pieces/ailesWow.png');

    // Projectiles
    this.load.image(Config.ASSET_LASER_GREEN, '/assets/Sprites/greenLaser.png');
    this.load.image(Config.ASSET_LASER_RED, '/assets/Sprites/redLaser.png');
    this.load.image('laser_green_turnt', '/assets/Sprites/greenLaserTurnt.png');

    // Enemies
    this.load.image('monstre', '/assets/Sprites/monstre.png');
    this.load.image('monstre_mars', '/assets/Sprites/monstre_mars.png');
    this.load.image('pacman', '/assets/Sprites/pacman.png');
    this.load.image('pacman_mars', '/assets/Sprites/pacman_mars.png');
    this.load.image('lune', '/assets/Sprites/lune.png');
    this.load.image('fuelTank', '/assets/Sprites/fuelTank.png');

    // Asteroids
    this.load.image('ast4', '/assets/Ast%C3%A9roides/ast4.png');
    this.load.image('ast2_mars', '/assets/Ast%C3%A9roides/ast2_mars.png');

    // Explosions & effects
    this.load.image('explosion', '/assets/Decollage/Explosion.gif');

    // HUD
    this.load.image('hud_contour', '/assets/HUD/contour.png');
    this.load.image('hud_barvie', '/assets/HUD/barvie.png');
    this.load.image('hud_vie', '/assets/HUD/vie.png');
    this.load.image('hud_barfuel', '/assets/HUD/gage.png');
    this.load.image('hud_fuel', '/assets/HUD/fuel.png');
    this.load.image('hud_shield', '/assets/HUD/shield.png');
    this.load.image('hud_shield_up', '/assets/HUD/shieldUP.png');

    // Menu
    this.load.image('menu_bg', '/assets/MenuPrincipal/MenuPrincipalBackground.png');
    this.load.image('btn_aventure', '/assets/MenuPrincipal/btnMenuAventureSpatiale.png');
    this.load.image('btn_arcade', '/assets/MenuPrincipal/btnMenuArcade.png');
    this.load.image('btn_instructions', '/assets/MenuPrincipal/btnMenuInstructions.png');
    this.load.image('btn_quitter', '/assets/MenuPrincipal/btnMenuQuitter.png');
    this.load.image('porte_gauche', '/assets/MenuPrincipal/porteGauche.png');
    this.load.image('porte_droite', '/assets/MenuPrincipal/porteDroite.png');

    // Buttons
    this.load.image('btn_options', '/assets/Boutons/Options.png');
    this.load.image('btn_fleche_haut', '/assets/Boutons/flecheHaut.png');
    this.load.image('btn_fleche_bas', '/assets/Boutons/flecheBas.png');
    this.load.image('btn_fleche_droite', '/assets/Boutons/flecheDroite.png');
    this.load.image('btn_fleche_gauche', '/assets/Boutons/flecheGauche.png');
    this.load.image('btn_trash', '/assets/Boutons/trashCanBONNE.png');
    this.load.image('btn_toggle_nez', '/assets/Boutons/ToggleNez.png');
    this.load.image('btn_toggle_ail', '/assets/Boutons/ToggleAilerons.png');
    this.load.image('btn_toggle_fuel', '/assets/Boutons/ToggleTank.png');
    this.load.image('btn_toggle_moteur', '/assets/Boutons/ToggleMoteurs.png');
    this.load.image('btn_toggle_autre', '/assets/Boutons/ToggleAutre.png');

    // Hangar
    this.load.image('hangar_bg', '/assets/Hangar/hangar_bg.png');
    this.load.image('hangar_message', '/assets/Hangar/message.png');
    this.load.image('centre_red', '/assets/Hangar/centreRed.png');
    this.load.image('centre_green', '/assets/Hangar/centreGreen.png');
    this.load.image('btn_decollage', '/assets/Hangar/boutonDecollage.png');

    // Launch
    this.load.image('launch_bg', '/assets/Decollage/launch_bg.png');
    this.load.image('launch_bg_mars', '/assets/Decollage/launch_bg_Mars.png');
    this.load.image('btn_decoller', '/assets/Decollage/boutonDecoller.png');
    this.load.image('popup_noob', '/assets/Decollage/MessageNoob.png');

    // Options
    this.load.image('options_bg', '/assets/Options/backgroundOptions.png');
    this.load.image('btn_retour_menu', '/assets/Options/btnRetourMenu.png');
    this.load.image('btn_retour_hangar', '/assets/Options/btnRetourHangar.png');
    this.load.image('btn_reprendre', '/assets/Options/btnReprendre.png');

    // Game over
    this.load.image('deathscreen', '/assets/FinPartie/deathscreen.png');
    this.load.image('classement', '/assets/FinPartie/classement.png');
    this.load.image('votrepartie', '/assets/FinPartie/votrepartie.png');

    // Cutscenes
    this.load.image('cutscene_start', '/assets/Cutscenes/cutsceneStart.png');
    this.load.image('cutscene_mid', '/assets/Cutscenes/cutsceneMid.png');
    this.load.image('cutscene_end', '/assets/Cutscenes/cutsceneEnd.png');

    // Instructions
    this.load.image('instr1', '/assets/Instructions/instructions1.png');
    this.load.image('instr2', '/assets/Instructions/instructions2.png');
    this.load.image('instr3', '/assets/Instructions/instructions3.png');
    this.load.image('btn_next', '/assets/Instructions/flecheNext.png');
    this.load.image('btn_prev', '/assets/Instructions/flechePrevious.png');
    this.load.image('btn_sortir', '/assets/Instructions/boutonSortir.png');

    // Level backgrounds
    this.load.image('launch_bg_default', '/assets/Decollage/launch_bg.png');
  }

  create(): void {
    this.scene.start(Config.SCENE_MENU);
  }
}
