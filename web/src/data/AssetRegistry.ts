/**
 * Asset registry — maps original file paths to Phaser texture keys.
 *
 * Every path here corresponds to a real file in the `assets/` directory.
 * Texture keys are lowercase, underscore-free identifiers used when
 * loading and referencing sprites in Phaser.
 */

export const AssetRegistry: Record<string, string> = {
  // ── Main Menu (MenuPrincipal) ──────────────────────────────────
  menuBg: 'assets/MenuPrincipal/MenuPrincipalBackground.png',
  porteGauche: 'assets/MenuPrincipal/porteGauche.png',
  porteDroite: 'assets/MenuPrincipal/porteDroite.png',
  btnAventure: 'assets/MenuPrincipal/btnMenuAventureSpatiale.png',
  btnArcade: 'assets/MenuPrincipal/btnMenuArcade.png',
  btnInstructions: 'assets/MenuPrincipal/btnMenuInstructions.png',
  btnQuitter: 'assets/MenuPrincipal/btnMenuQuitter.png',
  hoverAventure: 'assets/MenuPrincipal/boutonmenu_A_t.png',
  hoverArcade: 'assets/MenuPrincipal/boutonmenu_Arc_t.png',
  hoverQuitter: 'assets/MenuPrincipal/boutonmenu_quit_t.png',

  // ── Instructions ───────────────────────────────────────────────
  instructions1: 'assets/Instructions/instructions1.png',
  instructions2: 'assets/Instructions/instructions2.png',
  instructions3: 'assets/Instructions/instructions3.png',
  flecheNext: 'assets/Instructions/flecheNext.png',
  flechePrevious: 'assets/Instructions/flechePrevious.png',
  btnSortir: 'assets/Instructions/boutonSortir.png',

  // ── Cutscenes ──────────────────────────────────────────────────
  cutsceneStart: 'assets/Cutscenes/cutsceneStart.png',
  cutsceneMid: 'assets/Cutscenes/cutsceneMid.png',
  cutsceneEnd: 'assets/Cutscenes/cutsceneEnd.png',

  // ── Hangar ─────────────────────────────────────────────────────
  hangarBg: 'assets/Hangar/hangar_bg.png',
  hangarMessage: 'assets/Hangar/message.png',
  hangarCentreMass: 'assets/Hangar/centreRed.png',
  hangarCentrePush: 'assets/Hangar/centreGreen.png',
  hangarLaunchBtn: 'assets/Hangar/boutonDecollage.png',

  // ── Launch / Décollage ─────────────────────────────────────────
  launchBg: 'assets/Decollage/launch_bg.png',
  launchBgMars: 'assets/Decollage/launch_bg_Mars.png',
  launchPopup: 'assets/Decollage/MessageNoob.png',
  launchBtn: 'assets/Decollage/boutonDecoller.png',
  explosion: 'assets/Decollage/Explosion.gif',

  // ── HUD ────────────────────────────────────────────────────────
  hudContour: 'assets/HUD/contour.png',
  hudLifeBg: 'assets/HUD/barvie.png',
  hudLife: 'assets/HUD/vie.png',
  hudFuelBg: 'assets/HUD/gage.png',
  hudFuel: 'assets/HUD/fuel.png',
  hudShield: 'assets/HUD/shield.png',
  hudShieldUp: 'assets/HUD/shieldUP.png',

  // ── Buttons (global) ───────────────────────────────────────────
  btnToggleNez: 'assets/Boutons/ToggleNez.png',
  btnToggleAilerons: 'assets/Boutons/ToggleAilerons.png',
  btnToggleTank: 'assets/Boutons/ToggleTank.png',
  btnToggleMoteurs: 'assets/Boutons/ToggleMoteurs.png',
  btnToggleAutre: 'assets/Boutons/ToggleAutre.png',
  btnTrash: 'assets/Boutons/trashCanBONNE.png',
  btnOptionsHg: 'assets/Boutons/OptionsHg.png',
  btnOptions: 'assets/Boutons/Options.png',
  btnFlècheHaut: 'assets/Boutons/flecheHaut.png',
  btnFlècheBas: 'assets/Boutons/flecheBas.png',
  btnFlècheGauche: 'assets/Boutons/flecheGauche.png',
  btnFlècheDroite: 'assets/Boutons/flecheDroite.png',

  // ── Options ────────────────────────────────────────────────────
  optionsBg: 'assets/Options/backgroundOptions.png',
  btnReprendre: 'assets/Options/btnReprendre.png',
  btnRetourMenu: 'assets/Options/btnRetourMenu.png',
  btnRetourHangar: 'assets/Options/btnRetourHangar.png',
  btnInstructionsOpt: 'assets/Options/btnInstructions.png',

  // ── Particles / Sprites ────────────────────────────────────────
  backgroundSeamless: 'assets/Sprites/backgroundSeamless.jpg',
  cockpit: 'assets/Pieces/cockpit.png',
  laserRouge: 'assets/Sprites/redLaser.png',
  laserVert: 'assets/Sprites/greenLaser.png',
  laserVertCote: 'assets/Sprites/greenLaserTurnt.png',
  fuelTank: 'assets/Sprites/fuelTank.png',
  terreMonstres: 'assets/Sprites/monstre.png',
  marsMonstres: 'assets/Sprites/monstre_mars.png',
  terreBoss: 'assets/Sprites/pacman.png',
  marsBoss: 'assets/Sprites/pacman_mars.png',
  luneBoss: 'assets/Sprites/lune.png',
  ast4: 'assets/Astéroides/ast4.png',
  ast2Mars: 'assets/Astéroides/ast2_mars.png',

  // ── Part: Cockpit ──────────────────────────────────────────────
  pieceCockpit: 'assets/Pieces/cockpit.png',

  // ── Part: Nez (nose cones) ─────────────────────────────────────
  nezBleuU: 'assets/Pieces/Nez/nezBleuU.png',
  nezBleuD: 'assets/Pieces/Nez/nezBleuD.png',
  nezBleuG: 'assets/Pieces/Nez/nezBleuG.png',
  nezBleuB: 'assets/Pieces/Nez/nezBleuB.png',
  nezRougeU: 'assets/Pieces/Nez/nezRougeU.png',
  nezRougeD: 'assets/Pieces/Nez/nezRougeD.png',
  nezRougeG: 'assets/Pieces/Nez/nezRougeG.png',
  nezRougeB: 'assets/Pieces/Nez/nezRougeB.png',
  nezVertU: 'assets/Pieces/Nez/nezVertU.png',
  nezVertD: 'assets/Pieces/Nez/nezVertD.png',
  nezVertG: 'assets/Pieces/Nez/nezVertG.png',
  nezVertB: 'assets/Pieces/Nez/nezVertB.png',

  // ── Part: Ailerons (fins) ──────────────────────────────────────
  ailesDurid: 'assets/Pieces/ailesDurid.png',
  ailesDuridD: 'assets/Pieces/ailesDuridD.png',
  ailesDuridG: 'assets/Pieces/ailesDuridG.png',
  ailesWow: 'assets/Pieces/ailesWow.png',
  ailesWowD: 'assets/Pieces/ailesWowD.png',
  ailesWowG: 'assets/Pieces/ailesWowG.png',

  // ── Part: Réservoirs (fuel tanks) ──────────────────────────────
  pieceFuelTankBleu: 'assets/Pieces/corpsBleu.png',
  pieceFuelTankVert: 'assets/Pieces/corpsVert.png',

  // ── Part: Moteurs (engines) ────────────────────────────────────
  pieceMoteurRose: 'assets/Pieces/moteurPink.png',
  pieceMoteurNoel: 'assets/Pieces/moteurNoel.png',
  pieceMoteurNoelOld: 'assets/Pieces/moteurNoelOLD.png',

  // ── Part: Autre (structures) ───────────────────────────────────
  pieceStructure1: 'assets/Pieces/structure1.png',
  pieceStructure2: 'assets/Pieces/structure2.png',
  pieceVide: 'assets/Pieces/trouVide.png',
};
