import * as THREE from 'three';
import { SectionDef } from '../content/sections';
import { Station } from './Station';

import { createRadioTower, animateRadioTower } from './objects/RadioTower';
import { createEquationSphere, animateEquationSphere } from './objects/EquationSphere';
import { createProbabilityCloud, animateProbabilityCloud } from './objects/ProbabilityCloud';
import { createMonolithWall, animateMonolithWall } from './objects/MonolithWall';
import { createPlanet, animatePlanet } from './objects/Planet';
import { createDarkForest, animateDarkForest } from './objects/DarkForest';
import { createRadioDish, animateRadioDish } from './objects/RadioDish';
import { createTesseract, animateTesseract } from './objects/Tesseract';
import { createDysonSpheres, animateDysonSpheres } from './objects/DysonSpheres';
import { createMirror, animateMirror } from './objects/Mirror';
import { createTelescopeArray, animateTelescopeArray } from './objects/TelescopeArray';
import { createBeacon, animateBeacon } from './objects/Beacon';
import {
  createSpiralGalaxy, animateSpiralGalaxy,
  createBarredSpiralGalaxy, animateBarredSpiralGalaxy,
  createIrregularGalaxy, animateIrregularGalaxy,
  createRingedGalaxy, animateRingedGalaxy,
  createEllipticalGalaxy, animateEllipticalGalaxy,
  createLenticularGalaxy, animateLenticularGalaxy,
  createPeculiarGalaxy, animatePeculiarGalaxy,
  createDwarfGalaxy, animateDwarfGalaxy,
  createSpiralPairGalaxy, animateSpiralPairGalaxy,
  createAGNGalaxy, animateAGNGalaxy,
} from './objects/Galaxy';

type Creator = (color: string) => THREE.Group;
type Animator = (group: THREE.Group, time: number) => void;

const registry: Record<string, { create: Creator; animate: Animator }> = {
  RadioTower: { create: createRadioTower, animate: animateRadioTower },
  EquationSphere: { create: createEquationSphere, animate: animateEquationSphere },
  ProbabilityCloud: { create: createProbabilityCloud, animate: animateProbabilityCloud },
  MonolithWall: { create: createMonolithWall, animate: animateMonolithWall },
  Planet: { create: createPlanet, animate: animatePlanet },
  DarkForest: { create: createDarkForest, animate: animateDarkForest },
  RadioDish: { create: createRadioDish, animate: animateRadioDish },
  Tesseract: { create: createTesseract, animate: animateTesseract },
  DysonSpheres: { create: createDysonSpheres, animate: animateDysonSpheres },
  Mirror: { create: createMirror, animate: animateMirror },
  TelescopeArray: { create: createTelescopeArray, animate: animateTelescopeArray },
  Beacon: { create: createBeacon, animate: animateBeacon },
  // Galaxies — broader ET / alien-life theories beyond the Fermi paradox
  SpiralGalaxy: { create: createSpiralGalaxy, animate: animateSpiralGalaxy },
  BarredSpiralGalaxy: { create: createBarredSpiralGalaxy, animate: animateBarredSpiralGalaxy },
  IrregularGalaxy: { create: createIrregularGalaxy, animate: animateIrregularGalaxy },
  RingedGalaxy: { create: createRingedGalaxy, animate: animateRingedGalaxy },
  EllipticalGalaxy: { create: createEllipticalGalaxy, animate: animateEllipticalGalaxy },
  LenticularGalaxy: { create: createLenticularGalaxy, animate: animateLenticularGalaxy },
  PeculiarGalaxy: { create: createPeculiarGalaxy, animate: animatePeculiarGalaxy },
  DwarfGalaxy: { create: createDwarfGalaxy, animate: animateDwarfGalaxy },
  SpiralPairGalaxy: { create: createSpiralPairGalaxy, animate: animateSpiralPairGalaxy },
  AGNGalaxy: { create: createAGNGalaxy, animate: animateAGNGalaxy },
};

export function createStation(def: SectionDef): Station {
  const entry = registry[def.objectType];
  if (!entry) throw new Error(`Unknown station type: ${def.objectType}`);
  const objectGroup = entry.create(def.primaryColor);
  return new Station(def, objectGroup, entry.animate);
}
