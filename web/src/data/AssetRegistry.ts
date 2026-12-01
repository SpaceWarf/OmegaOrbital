/**
 * Asset registry — maps original file paths to Phaser texture keys.
 *
 * Every path here corresponds to a real file in the `assets/` directory.
 * Texture keys are lowercase, underscore-free identifiers used when
 * loading and referencing sprites in Phaser.
 */

export const AssetRegistry: Record<string, string> = {
  // ── Main Menu (MenuPrincipal) ──────────────────────────────────
  menuBg: 'MenuPrincipal/MenuPrincipalBackground.png',
  porteGauche: 'MenuPrincipal/porteGauche.png',
  porteDroite: 'MenuPrincipal/porteDroite.png',
  btnAventure: 'MenuPrincipal/btnMenuAventureSpatiale.png',
  btnArcade: 'MenuPrincipal/btnMenuArcade.png',
  btnInstructions: 'MenuPrincipal/btnMenuInstructions.png',
  btnQuitter: 'MenuPrincipal/btnMenuQuitter.png',

  // ── Instructions ───────────────────────────────────────────────
  instructions1: 'Instructions/instructions1.png',
  instructions2: 'Instructions/instructions2.png',
  instructions3: 'Instructions/instructions3.png',
  flecheNext: 'Instructions/flecheNext.png',
  flechePrevious: 'Instructions/flechePrevious.png',
  btnSortir: 'Instructions/boutonSortir.png',

  // ── Cutscenes ──────────────────────────────────────────────────
  cutsceneStart: 'Cutscenes/cutsceneStart.png',
  cutsceneMid: 'Cutscenes/cutsceneMid.png',
  cutsceneEnd: 'Cutscenes/cutsceneEnd.png',

  // ── Hangar ─────────────────────────────────────────────────────
  hangarBg: 'Hangar/hangar_bg.png',
  hangarMessage: 'Hangar/message.png',
  hangarCentreMass: 'Hangar/centreRed.png',
  hangarCentrePush: 'Hangar/centreGreen.png',
  hangarLaunchBtn: 'Hangar/boutonDecollage.png',

  // ── Launch / Décollage ─────────────────────────────────────────
  launchBg: 'Decollage/launch_bg.png',
  launchBgMars: 'Decollage/launch_bg_Mars.png',
  launchPopup: 'Decollage/MessageNoob.png',
  launchBtn: 'Decollage/boutonDecoller.png',
  explosion: 'Decollage/Explosion.gif',

  // ── HUD ────────────────────────────────────────────────────────
  hudContour: 'HUD/contour.png',
  hudLifeBg: 'HUD/barvie.png',
  hudLife: 'HUD/vie.png',
  hudFuelBg: 'HUD/gage.png',
  hudFuel: 'HUD/fuel.png',
  hudShield: 'HUD/shield.png',
  hudShieldUp: 'HUD/shieldUP.png',

  // ── Buttons (global) ───────────────────────────────────────────
  btnToggleNez: 'Boutons/ToggleNez.png',
  btnToggleAilerons: 'Boutons/ToggleAilerons.png',
  btnToggleTank: 'Boutons/ToggleTank.png',
  btnToggleMoteurs: 'Boutons/ToggleMoteurs.png',
  btnToggleAutre: 'Boutons/ToggleAutre.png',
  btnTrash: 'Boutons/trashCanBONNE.png',
  btnOptionsHg: 'Boutons/OptionsHg.png',
  btnOptions: 'Boutons/Options.png',
  btnFlècheHaut: 'Boutons/flecheHaut.png',
  btnFlècheBas: 'Boutons/flecheBas.png',
  btnFlècheGauche: 'Boutons/flecheGauche.png',
  btnFlècheDroite: 'Boutons/flecheDroite.png',

  // ── Options ────────────────────────────────────────────────────
  optionsBg: 'Options/backgroundOptions.png',
  btnReprendre: 'Options/btnReprendre.png',
  btnRetourMenu: 'Options/btnRetourMenu.png',
  btnRetourHangar: 'Options/btnRetourHangar.png',
  btnInstructionsOpt: 'Options/btnInstructions.png',

  // ── Particles / Sprites ────────────────────────────────────────
  backgroundSeamless: 'Sprites/backgroundSeamless.jpg',
  cockpit: 'Pieces/cockpit.png',
  laserRouge: 'Sprites/redLaser.png',
  laserVert: 'Sprites/greenLaser.png',
  laserVertCote: 'Sprites/greenLaserTurnt.png',
  fuelTank: 'Sprites/fuelTank.png',
  terreMonstres: 'Sprites/monstre.png',
  marsMonstres: 'Sprites/monstre_mars.png',
  terreBoss: 'Sprites/pacman.png',
  marsBoss: 'Sprites/pacman_mars.png',
  luneBoss: 'Sprites/lune.png',
  ast4: 'Astéroides/ast4.png',
  ast2Mars: 'Astéroides/ast2_mars.png',

  // ── Part: Cockpit ──────────────────────────────────────────────
  pieceCockpit: 'Pieces/cockpit.png',

  // ── Part: Nez (nose cones) ─────────────────────────────────────
  nezBleuU: 'Pieces/Nez/nezBleuU.png',
  nezBleuD: 'Pieces/Nez/nezBleuD.png',
  nezBleuG: 'Pieces/Nez/nezBleuG.png',
  nezBleuB: 'Pieces/Nez/nezBleuB.png',
  nezRougeU: 'Pieces/Nez/nezRougeU.png',
  nezRougeD: 'Pieces/Nez/nezRougeD.png',
  nezRougeG: 'Pieces/Nez/nezRougeG.png',
  nezRougeB: 'Pieces/Nez/nezRougeB.png',
  nezVertU: 'Pieces/Nez/nezVertU.png',
  nezVertD: 'Pieces/Nez/nezVertD.png',
  nezVertG: 'Pieces/Nez/nezVertG.png',
  nezVertB: 'Pieces/Nez/nezVertB.png',

  // ── Part: Ailerons (fins) ──────────────────────────────────────
  ailesDurid: 'Pieces/ailesDurid.png',
  ailesDuridD: 'Pieces/ailesDuridD.png',
  ailesDuridG: 'Pieces/ailesDuridG.png',
  ailesWow: 'Pieces/ailesWow.png',
  ailesWowD: 'Pieces/ailesWowD.png',
  ailesWowG: 'Pieces/ailesWowG.png',

  // ── Part: Réservoirs (fuel tanks) ──────────────────────────────
  pieceFuelTankBleu: 'Pieces/corpsBleu.png',
  pieceFuelTankVert: 'Pieces/corpsVert.png',

  // ── Part: Moteurs (engines) ────────────────────────────────────
  pieceMoteurRose: 'Pieces/moteurPink.png',
  pieceMoteurNoel: 'Pieces/moteurNoel.png',
  pieceMoteurNoelOld: 'Pieces/moteurNoelOLD.png',

  // ── Part: Autre (structures) ───────────────────────────────────
  pieceStructure1: 'Pieces/structure1.png',
  pieceStructure2: 'Pieces/structure2.png',
  pieceVide: 'Pieces/trouVide.png',
};
