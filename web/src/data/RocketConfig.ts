/**
 * Part data — replaces config/*.txt files.
 * Each part has visual, mass, and performance properties.
 * Values ported from Menu.java (default ship) and config files.
 */

export interface PartData {
  key: string;
  label: string;
  textureKey: string;
  width: number;
  height: number;
  mass: number;
  gridX?: number; // default grid position (center column = 0)
  gridY?: number; // vertical offset
}

export interface EngineData extends PartData {
  type: 'engine';
  thrust: number;     // pousseeMax
  ispAir: number;     // specific impulse in air
  ispVacuum: number;  // specific impulse in vacuum
}

export interface NoseData extends PartData {
  type: 'nose';
  hasLaser: boolean;
  laserCount: number;
  laserOffsetX: number;
  laserOffsetY: number;
}

export interface WingData extends PartData {
  type: 'wing';
  aerodynamics: number; // aerodynamisme — reduces drift
  side: 'left' | 'right';
}

export interface FuelTankData extends PartData {
  type: 'fuel';
  fuelCapacity: number;
}

export interface CockpitData extends PartData {
  type: 'cockpit';
}

export type RocketPart = CockpitData | EngineData | NoseData | WingData | FuelTankData;

// ── Default ship parts (from Menu.java.initialiseVaisseau()) ──────────────

export const DEFAULT_PARTS: RocketPart[] = [
  // Cockpit (center, bottom)
  {
    key: 'cockpit',
    label: 'Cockpit',
    textureKey: 'cockpit',
    width: 75,
    height: 75,
    mass: 500,
    type: 'cockpit',
    gridX: 0,
    gridY: 2,
  },
  // Fuel tank (center, above cockpit)
  {
    key: 'fuel_blue',
    label: 'Fuel Tank',
    textureKey: 'corpsBleu',
    width: 75,
    height: 75,
    mass: 250,
    fuelCapacity: 100000,
    type: 'fuel',
    gridX: 0,
    gridY: 3,
  },
  // Engine (center, above fuel)
  {
    key: 'engine_pink',
    label: 'Engine',
    textureKey: 'moteurPink',
    width: 75,
    height: 75,
    mass: 1500,
    thrust: 2600,
    ispAir: 12550,
    ispVacuum: 14525,
    type: 'engine',
    gridX: 0,
    gridY: 4,
  },
  // Nose (center, top)
  {
    key: 'nose_blue',
    label: 'Nose',
    textureKey: 'nezBleuU',
    width: 75,
    height: 75,
    mass: 30,
    hasLaser: true,
    laserCount: 1,
    laserOffsetX: 0,
    laserOffsetY: 0,
    type: 'nose',
    gridX: 0,
    gridY: 1,
  },
  // Right wing
  {
    key: 'wing_durid_right',
    label: 'Wing R',
    textureKey: 'ailesDuridD',
    width: 75,
    height: 75,
    mass: 25,
    aerodynamics: 30,
    type: 'wing',
    side: 'right',
    gridX: 1,
    gridY: 2,
  },
  // Left wing
  {
    key: 'wing_durid_left',
    label: 'Wing L',
    textureKey: 'ailesDuridG',
    width: 75,
    height: 75,
    mass: 25,
    aerodynamics: 30,
    type: 'wing',
    side: 'left',
    gridX: -1,
    gridY: 2,
  },
];
