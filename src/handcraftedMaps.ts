import {
  ensureViableStarts,
  isContestedMap,
  scaledCount,
  CIV_IDS,
  CIVS,
  MAP_H,
  MAP_W,
  TERRAINS,
  hexDist,
  idx,
  inBounds,
  neighbors,
  setMapWrapX,
  atlantisCluster,
  type CivId,
  type TerrainId,
  type Tile,
} from "./engine";

export interface EllipseSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  ang?: number;
}

export interface HandcraftedMapPreset {
  id: string;
  nameFr: string;
  nameEn: string;
  orientation: "west_east" | "north_south";
  continent1: EllipseSpec[];
  continent2: EllipseSpec[];
  bays?: EllipseSpec[];
  atlantisOrigin: [number, number]; // 2x2 cluster: (q,r),(q+1,r),(q,r+1),(q+1,r+1)
  straits: [[number, number], [number, number]][]; // pairs of points bridged by shallow 'coast'
  rivers: [number, number][][]; // polylines of fertile river_valley
  oases: [number, number][]; // fertile desert oases (river_valley)
  mountainChains: [number, number][][]; // polylines of mountains (with natural hills passes every 3rd step)
  forestZones: EllipseSpec[];
  desertZones: EllipseSpec[];
  hillsZones: EllipseSpec[];
  marshZones: EllipseSpec[];
  starts1: [[number, number], [number, number], [number, number]];
  starts2: [[number, number], [number, number], [number, number]];
}

export interface HandcraftedMapResult {
  presetId: string;
  nameFr: string;
  nameEn: string;
  tiles: Tile[];
  atlantisTiles: [number, number][];
  starts: Record<CivId, [number, number]>;
  seed: number;
}

export const HANDCRAFTED_MAPS: HandcraftedMapPreset[] = [
  // 1. Les Deux Empires — West temperate peninsula & alpine spine vs East river-desert empire
  {
    id: "twin_empires",
    nameFr: "Les Deux Empires",
    nameEn: "Twin Empires",
    orientation: "west_east",
    continent1: [
      { cx: 18, cy: 15, rx: 13, ry: 10, ang: 0.1 },
      { cx: 16, cy: 30, rx: 11, ry: 12, ang: -0.15 },
      { cx: 28, cy: 23, rx: 7, ry: 11, ang: 0.25 },
      { cx: 25, cy: 40, rx: 8, ry: 6, ang: -0.2 },
    ],
    continent2: [
      { cx: 61, cy: 16, rx: 13, ry: 10, ang: -0.1 },
      { cx: 63, cy: 32, rx: 12, ry: 12, ang: 0.12 },
      { cx: 51, cy: 25, rx: 7, ry: 10, ang: -0.2 },
      { cx: 53, cy: 41, rx: 9, ry: 6, ang: 0.15 },
    ],
    bays: [
      { cx: 22, cy: 27, rx: 3.5, ry: 4.5 },
      { cx: 57, cy: 18, rx: 4, ry: 3.5 },
    ],
    atlantisOrigin: [39, 4],
    straits: [[[33, 21], [46, 21]], [[32, 37], [46, 37]]],
    rivers: [
      [[14, 10], [18, 17], [21, 24], [19, 32]],
      [[26, 15], [29, 22], [28, 29]],
      [[64, 12], [61, 21], [62, 31], [60, 40]],
      [[52, 24], [55, 31], [53, 39]],
    ],
    oases: [[66, 36], [58, 39]],
    mountainChains: [
      [[11, 14], [16, 13], [22, 14], [26, 17]],
      [[11, 31], [15, 34], [21, 36]],
      [[58, 13], [64, 15], [69, 19]],
      [[56, 28], [62, 29], [68, 27]],
    ],
    forestZones: [
      { cx: 15, cy: 11, rx: 9, ry: 6 },
      { cx: 26, cy: 19, rx: 6, ry: 6 },
      { cx: 13, cy: 27, rx: 6, ry: 7 },
      { cx: 61, cy: 12, rx: 10, ry: 5.5 },
      { cx: 51, cy: 21, rx: 5, ry: 6 },
    ],
    desertZones: [
      { cx: 23, cy: 40, rx: 7, ry: 4.5 },
      { cx: 64, cy: 36, rx: 10, ry: 7 },
      { cx: 54, cy: 40, rx: 7, ry: 4.5 },
    ],
    hillsZones: [
      { cx: 19, cy: 16, rx: 7, ry: 5 },
      { cx: 18, cy: 34, rx: 7, ry: 5 },
      { cx: 65, cy: 19, rx: 8, ry: 6 },
      { cx: 58, cy: 28, rx: 7, ry: 5 },
    ],
    marshZones: [
      { cx: 20, cy: 23, rx: 4, ry: 3.5 },
      { cx: 14, cy: 39, rx: 4, ry: 3 },
      { cx: 59, cy: 41, rx: 4.5, ry: 3 },
      { cx: 51, cy: 32, rx: 3.5, ry: 3.5 },
    ],
    starts1: [[13, 12], [29, 22], [17, 37]],
    starts2: [[64, 13], [50, 26], [65, 39]],
  },

  // 2. La Mer Intérieure — Two sweeping crescents enclosing a central Mediterranean sea
  {
    id: "inner_sea",
    nameFr: "La Mer Intérieure",
    nameEn: "The Inner Sea",
    orientation: "west_east",
    continent1: [
      { cx: 24, cy: 11, rx: 14, ry: 7, ang: -0.15 },
      { cx: 16, cy: 26, rx: 8, ry: 15, ang: 0.05 },
      { cx: 25, cy: 41, rx: 14, ry: 7, ang: 0.15 },
    ],
    continent2: [
      { cx: 57, cy: 11, rx: 14, ry: 7, ang: 0.15 },
      { cx: 66, cy: 26, rx: 8, ry: 15, ang: -0.05 },
      { cx: 56, cy: 41, rx: 14, ry: 7, ang: -0.15 },
    ],
    bays: [
      { cx: 31, cy: 26, rx: 9, ry: 10 },
      { cx: 50, cy: 26, rx: 9, ry: 10 },
    ],
    atlantisOrigin: [3, 24],
    straits: [[[36, 11], [45, 11]], [[37, 41], [44, 41]]],
    rivers: [
      [[17, 10], [23, 12], [29, 13]],
      [[15, 22], [18, 28], [21, 36]],
      [[63, 10], [57, 13], [51, 12]],
      [[66, 22], [63, 30], [58, 39]],
    ],
    oases: [[28, 42], [55, 42]],
    mountainChains: [
      [[13, 14], [14, 21], [14, 29]],
      [[20, 8], [27, 8], [33, 9]],
      [[67, 14], [68, 22], [67, 30]],
      [[50, 9], [56, 8], [62, 10]],
    ],
    forestZones: [
      { cx: 22, cy: 11, rx: 9, ry: 5 },
      { cx: 16, cy: 24, rx: 5.5, ry: 8 },
      { cx: 58, cy: 11, rx: 9, ry: 5 },
      { cx: 66, cy: 21, rx: 5.5, ry: 7 },
    ],
    desertZones: [
      { cx: 27, cy: 42, rx: 9, ry: 4.5 },
      { cx: 56, cy: 42, rx: 10, ry: 4.5 },
      { cx: 66, cy: 36, rx: 5.5, ry: 5 },
    ],
    hillsZones: [
      { cx: 16, cy: 17, rx: 6, ry: 6 },
      { cx: 31, cy: 11, rx: 6, ry: 4.5 },
      { cx: 65, cy: 27, rx: 6, ry: 7 },
      { cx: 51, cy: 11, rx: 6, ry: 4.5 },
    ],
    marshZones: [
      { cx: 20, cy: 37, rx: 4.5, ry: 3.5 },
      { cx: 33, cy: 40, rx: 4, ry: 3 },
      { cx: 61, cy: 14, rx: 4, ry: 3 },
      { cx: 47, cy: 40, rx: 4, ry: 3 },
    ],
    starts1: [[30, 11], [15, 26], [30, 41]],
    starts2: [[51, 11], [66, 26], [51, 41]],
  },

  // 3. Le Détroit des Titans — North vs South massive continents with East/West straits & central ocean Atlantis
  {
    id: "strait_of_titans",
    nameFr: "Le Détroit des Titans",
    nameEn: "Strait of Titans",
    orientation: "north_south",
    continent1: [
      { cx: 17, cy: 12, rx: 13, ry: 9, ang: 0.1 },
      { cx: 40, cy: 10, rx: 16, ry: 8, ang: 0 },
      { cx: 63, cy: 12, rx: 13, ry: 9, ang: -0.1 },
      { cx: 24, cy: 18, rx: 7, ry: 5, ang: 0.2 },
      { cx: 57, cy: 18, rx: 7, ry: 5, ang: -0.2 },
    ],
    continent2: [
      { cx: 18, cy: 40, rx: 13, ry: 9, ang: -0.1 },
      { cx: 41, cy: 42, rx: 16, ry: 8, ang: 0 },
      { cx: 63, cy: 40, rx: 13, ry: 9, ang: 0.1 },
      { cx: 23, cy: 34, rx: 7, ry: 5, ang: -0.2 },
      { cx: 58, cy: 34, rx: 7, ry: 5, ang: 0.2 },
    ],
    bays: [
      { cx: 40, cy: 17, rx: 8, ry: 4 },
      { cx: 40, cy: 34, rx: 8, ry: 4 },
    ],
    atlantisOrigin: [39, 25],
    straits: [[[18, 20], [18, 31]], [[62, 20], [62, 31]]],
    rivers: [
      [[14, 7], [17, 13], [21, 18]],
      [[38, 6], [42, 11], [45, 15]],
      [[64, 7], [60, 14], [57, 19]],
      [[20, 45], [22, 39], [23, 33]],
      [[44, 46], [42, 41], [40, 36]],
      [[63, 45], [60, 39], [58, 33]],
    ],
    oases: [[34, 44], [51, 43]],
    mountainChains: [
      [[23, 8], [30, 7], [37, 8]],
      [[48, 8], [55, 9], [61, 8]],
      [[14, 41], [21, 42], [28, 43]],
      [[54, 41], [61, 40], [68, 42]],
    ],
    forestZones: [
      { cx: 15, cy: 11, rx: 9, ry: 6 },
      { cx: 40, cy: 9, rx: 11, ry: 5 },
      { cx: 64, cy: 11, rx: 9, ry: 6 },
      { cx: 16, cy: 38, rx: 7, ry: 5 },
    ],
    desertZones: [
      { cx: 41, cy: 43, rx: 14, ry: 5.5 },
      { cx: 61, cy: 42, rx: 9, ry: 5 },
    ],
    hillsZones: [
      { cx: 28, cy: 10, rx: 8, ry: 5 },
      { cx: 55, cy: 11, rx: 8, ry: 5 },
      { cx: 23, cy: 41, rx: 8, ry: 5 },
      { cx: 62, cy: 37, rx: 7, ry: 5 },
    ],
    marshZones: [
      { cx: 22, cy: 17, rx: 4.5, ry: 3 },
      { cx: 57, cy: 17, rx: 4.5, ry: 3 },
      { cx: 24, cy: 34, rx: 4.5, ry: 3 },
      { cx: 57, cy: 34, rx: 4.5, ry: 3 },
    ],
    starts1: [[13, 12], [40, 10], [66, 12]],
    starts2: [[14, 40], [41, 42], [66, 40]],
  },

  // 4. Terres du Levant et du Couchant — Western forested fjords vs Eastern deserts & plateaus
  {
    id: "east_west_realms",
    nameFr: "Terres du Levant et du Couchant",
    nameEn: "East & West Realms",
    orientation: "west_east",
    continent1: [
      { cx: 14, cy: 12, rx: 10, ry: 8, ang: 0.2 },
      { cx: 25, cy: 11, rx: 9, ry: 6, ang: -0.25 },
      { cx: 17, cy: 25, rx: 11, ry: 10, ang: 0.1 },
      { cx: 27, cy: 29, rx: 8, ry: 7, ang: 0.3 },
      { cx: 15, cy: 39, rx: 10, ry: 8, ang: -0.2 },
    ],
    continent2: [
      { cx: 61, cy: 13, rx: 14, ry: 9, ang: 0.05 },
      { cx: 56, cy: 27, rx: 12, ry: 10, ang: -0.1 },
      { cx: 66, cy: 31, rx: 9, ry: 12, ang: 0.1 },
      { cx: 58, cy: 39, rx: 11, ry: 6, ang: -0.1 },
    ],
    bays: [
      { cx: 26, cy: 19, rx: 4.5, ry: 3.5 },
      { cx: 24, cy: 38, rx: 4.5, ry: 4 },
      { cx: 49, cy: 16, rx: 4, ry: 4 },
    ],
    atlantisOrigin: [38, 46],
    straits: [[[31, 13], [48, 13]], [[33, 28], [45, 28]]],
    rivers: [
      [[12, 9], [16, 16], [19, 24], [16, 35]],
      [[24, 10], [28, 13]],
      [[63, 9], [60, 18], [57, 27], [55, 37]],
      [[69, 23], [66, 31], [64, 38]],
    ],
    oases: [[66, 26], [62, 36]],
    mountainChains: [
      [[11, 18], [15, 21], [19, 21]],
      [[10, 35], [15, 37], [19, 39]],
      [[54, 14], [61, 15], [68, 14]],
      [[63, 22], [65, 29], [68, 35]],
    ],
    forestZones: [
      { cx: 14, cy: 12, rx: 8, ry: 6 },
      { cx: 25, cy: 11, rx: 7, ry: 5 },
      { cx: 17, cy: 27, rx: 8, ry: 7 },
      { cx: 14, cy: 40, rx: 7, ry: 5 },
      { cx: 58, cy: 11, rx: 8, ry: 4.5 },
    ],
    desertZones: [
      { cx: 63, cy: 28, rx: 10, ry: 8 },
      { cx: 59, cy: 38, rx: 9, ry: 5 },
    ],
    hillsZones: [
      { cx: 26, cy: 28, rx: 6, ry: 6 },
      { cx: 14, cy: 21, rx: 6, ry: 5 },
      { cx: 61, cy: 16, rx: 9, ry: 5 },
      { cx: 53, cy: 25, rx: 6, ry: 6 },
    ],
    marshZones: [
      { cx: 18, cy: 33, rx: 4.5, ry: 4 },
      { cx: 22, cy: 16, rx: 4, ry: 3 },
      { cx: 54, cy: 37, rx: 4.5, ry: 3.5 },
    ],
    starts1: [[14, 11], [28, 28], [13, 40]],
    starts2: [[63, 12], [51, 26], [64, 38]],
  },

  // 5. Les Péninsules Jumelles — Sculpted Mediterranean-style peninsulas facing each other
  {
    id: "twin_peninsulas",
    nameFr: "Les Péninsules Jumelles",
    nameEn: "Twin Peninsulas",
    orientation: "west_east",
    continent1: [
      { cx: 13, cy: 26, rx: 9, ry: 18, ang: 0.05 },
      { cx: 26, cy: 14, rx: 10, ry: 5.5, ang: 0.35 },
      { cx: 27, cy: 27, rx: 9, ry: 5, ang: -0.15 },
      { cx: 26, cy: 40, rx: 10, ry: 5.5, ang: -0.3 },
    ],
    continent2: [
      { cx: 67, cy: 26, rx: 9, ry: 18, ang: -0.05 },
      { cx: 54, cy: 14, rx: 10, ry: 5.5, ang: -0.35 },
      { cx: 53, cy: 27, rx: 9, ry: 5, ang: 0.15 },
      { cx: 54, cy: 40, rx: 10, ry: 5.5, ang: 0.3 },
    ],
    bays: [
      { cx: 27, cy: 20, rx: 5, ry: 3 },
      { cx: 27, cy: 33, rx: 5, ry: 3 },
      { cx: 53, cy: 20, rx: 5, ry: 3 },
      { cx: 53, cy: 33, rx: 5, ry: 3 },
    ],
    atlantisOrigin: [39, 4],
    straits: [[[34, 17], [46, 17]], [[34, 27], [46, 27]], [[34, 38], [46, 38]]],
    rivers: [
      [[11, 13], [16, 16], [23, 15]],
      [[11, 27], [18, 27], [26, 27]],
      [[12, 39], [19, 40], [26, 39]],
      [[69, 13], [63, 16], [56, 15]],
      [[69, 27], [61, 27], [54, 27]],
      [[68, 39], [61, 40], [54, 39]],
    ],
    oases: [[23, 41], [57, 41]],
    mountainChains: [
      [[10, 17], [11, 24], [11, 31]],
      [[22, 13], [27, 15]],
      [[70, 17], [69, 24], [69, 31]],
      [[58, 13], [53, 15]],
    ],
    forestZones: [
      { cx: 14, cy: 14, rx: 7, ry: 6 },
      { cx: 26, cy: 14, rx: 7, ry: 4 },
      { cx: 66, cy: 14, rx: 7, ry: 6 },
      { cx: 54, cy: 14, rx: 7, ry: 4 },
    ],
    desertZones: [
      { cx: 24, cy: 40, rx: 8, ry: 4.5 },
      { cx: 56, cy: 40, rx: 8, ry: 4.5 },
      { cx: 66, cy: 38, rx: 6, ry: 5 },
    ],
    hillsZones: [
      { cx: 15, cy: 25, rx: 6, ry: 7 },
      { cx: 27, cy: 27, rx: 6, ry: 4 },
      { cx: 65, cy: 25, rx: 6, ry: 7 },
      { cx: 53, cy: 27, rx: 6, ry: 4 },
    ],
    marshZones: [
      { cx: 15, cy: 35, rx: 4, ry: 3.5 },
      { cx: 21, cy: 26, rx: 3.5, ry: 3 },
      { cx: 65, cy: 35, rx: 4, ry: 3.5 },
      { cx: 59, cy: 26, rx: 3.5, ry: 3 },
    ],
    starts1: [[25, 14], [13, 27], [25, 40]],
    starts2: [[55, 14], [67, 27], [55, 40]],
  },

  // 6. Le Bassin d'Émeraude — Lush river continents, fertile marsh deltas & southern coastal sands
  {
    id: "emerald_basin",
    nameFr: "Le Bassin d'Émeraude",
    nameEn: "Emerald Basin",
    orientation: "west_east",
    continent1: [
      { cx: 17, cy: 14, rx: 12, ry: 10, ang: 0 },
      { cx: 20, cy: 31, rx: 13, ry: 11, ang: 0.15 },
      { cx: 29, cy: 22, rx: 6, ry: 9, ang: -0.1 },
    ],
    continent2: [
      { cx: 55, cy: 15, rx: 11, ry: 10, ang: 0.1 },
      { cx: 56, cy: 33, rx: 12, ry: 11, ang: -0.1 },
      { cx: 47, cy: 24, rx: 6, ry: 9, ang: 0.15 },
    ],
    bays: [
      { cx: 10, cy: 24, rx: 4, ry: 4.5 },
      { cx: 64, cy: 24, rx: 4.5, ry: 5 },
    ],
    atlantisOrigin: [74, 24],
    straits: [[[34, 19], [42, 19]], [[32, 33], [44, 33]]],
    rivers: [
      [[13, 8], [17, 15], [22, 22], [20, 32], [18, 40]],
      [[25, 10], [28, 18], [30, 26]],
      [[54, 9], [52, 18], [50, 27], [52, 38]],
      [[60, 14], [58, 24], [60, 35]],
    ],
    oases: [[26, 39], [59, 41]],
    mountainChains: [
      [[11, 13], [15, 12], [20, 11]],
      [[13, 30], [18, 32], [24, 34]],
      [[52, 11], [57, 13], [61, 16]],
      [[50, 30], [55, 31], [60, 32]],
    ],
    forestZones: [
      { cx: 16, cy: 15, rx: 9, ry: 7 },
      { cx: 27, cy: 21, rx: 6, ry: 7 },
      { cx: 54, cy: 15, rx: 8, ry: 7 },
      { cx: 48, cy: 24, rx: 5.5, ry: 6 },
    ],
    desertZones: [
      { cx: 24, cy: 39, rx: 8, ry: 4.5 },
      { cx: 58, cy: 40, rx: 9, ry: 5 },
    ],
    hillsZones: [
      { cx: 17, cy: 24, rx: 7, ry: 5 },
      { cx: 24, cy: 12, rx: 6, ry: 5 },
      { cx: 58, cy: 22, rx: 7, ry: 6 },
      { cx: 51, cy: 34, rx: 6, ry: 5 },
    ],
    marshZones: [
      { cx: 19, cy: 38, rx: 5, ry: 3.5 },
      { cx: 29, cy: 28, rx: 4, ry: 3.5 },
      { cx: 50, cy: 38, rx: 5, ry: 3.5 },
      { cx: 47, cy: 17, rx: 4, ry: 3.5 },
    ],
    starts1: [[15, 11], [29, 23], [16, 37]],
    starts2: [[56, 11], [46, 25], [58, 39]],
  },

  // 7. Les Cimes et les Sables — Dramatic mountain ranges, strategic passes & golden deserts
  {
    id: "peaks_and_sands",
    nameFr: "Les Cimes et les Sables",
    nameEn: "Peaks & Sands",
    orientation: "west_east",
    continent1: [
      { cx: 18, cy: 14, rx: 13, ry: 9, ang: -0.1 },
      { cx: 21, cy: 29, rx: 14, ry: 11, ang: 0.1 },
      { cx: 16, cy: 40, rx: 10, ry: 6, ang: 0 },
    ],
    continent2: [
      { cx: 61, cy: 14, rx: 13, ry: 9, ang: 0.1 },
      { cx: 59, cy: 29, rx: 14, ry: 11, ang: -0.1 },
      { cx: 63, cy: 40, rx: 10, ry: 6, ang: 0 },
    ],
    bays: [
      { cx: 31, cy: 21, rx: 4, ry: 4 },
      { cx: 48, cy: 35, rx: 4.5, ry: 4 },
    ],
    atlantisOrigin: [38, 46],
    straits: [[[33, 15], [47, 15]], [[34, 29], [46, 29]]],
    rivers: [
      [[15, 10], [18, 17], [17, 26], [15, 35]],
      [[24, 13], [27, 23], [25, 34]],
      [[63, 10], [60, 18], [58, 28], [60, 38]],
      [[52, 16], [53, 25], [51, 32]],
    ],
    oases: [[24, 34], [65, 34], [55, 37]],
    mountainChains: [
      [[10, 15], [16, 15], [22, 15], [28, 14]],
      [[12, 26], [18, 27], [24, 28], [29, 29]],
      [[51, 15], [57, 15], [63, 16], [69, 15]],
      [[52, 27], [58, 27], [64, 28], [69, 29]],
    ],
    forestZones: [
      { cx: 16, cy: 10, rx: 9, ry: 5 },
      { cx: 14, cy: 21, rx: 7, ry: 5 },
      { cx: 62, cy: 10, rx: 9, ry: 5 },
      { cx: 55, cy: 21, rx: 7, ry: 5 },
    ],
    desertZones: [
      { cx: 22, cy: 36, rx: 10, ry: 6 },
      { cx: 62, cy: 36, rx: 11, ry: 6.5 },
    ],
    hillsZones: [
      { cx: 20, cy: 16, rx: 10, ry: 5 },
      { cx: 20, cy: 28, rx: 10, ry: 5 },
      { cx: 60, cy: 16, rx: 10, ry: 5 },
      { cx: 60, cy: 28, rx: 10, ry: 5 },
    ],
    marshZones: [
      { cx: 13, cy: 38, rx: 4.5, ry: 3 },
      { cx: 28, cy: 12, rx: 3.5, ry: 3 },
      { cx: 51, cy: 31, rx: 4, ry: 3.5 },
      { cx: 68, cy: 20, rx: 4, ry: 3 },
    ],
    starts1: [[14, 11], [31, 29], [14, 41]],
    starts2: [[65, 11], [49, 24], [65, 41]],
  },

  // 8. L'Archipel des Anciens — Deeply bayed continents, bold promontories & wide coastal straits
  {
    id: "ancient_straits",
    nameFr: "L'Archipel des Anciens",
    nameEn: "Ancient Straits",
    orientation: "west_east",
    continent1: [
      { cx: 21, cy: 15, rx: 11, ry: 9, ang: 0.2 },
      { cx: 15, cy: 31, rx: 11, ry: 11, ang: -0.15 },
      { cx: 29, cy: 32, rx: 8, ry: 8, ang: 0.25 },
      { cx: 28, cy: 18, rx: 6, ry: 6, ang: -0.2 },
    ],
    continent2: [
      { cx: 57, cy: 15, rx: 12, ry: 9, ang: -0.2 },
      { cx: 64, cy: 31, rx: 11, ry: 11, ang: 0.15 },
      { cx: 50, cy: 33, rx: 8, ry: 8, ang: -0.25 },
      { cx: 51, cy: 18, rx: 6, ry: 6, ang: 0.2 },
    ],
    bays: [
      { cx: 22, cy: 25, rx: 4.5, ry: 3.5 },
      { cx: 57, cy: 25, rx: 4.5, ry: 3.5 },
      { cx: 22, cy: 40, rx: 4, ry: 3.5 },
    ],
    atlantisOrigin: [3, 4],
    straits: [[[33, 18], [46, 18]], [[35, 32], [44, 32]]],
    rivers: [
      [[17, 11], [21, 16], [26, 19]],
      [[12, 26], [16, 32], [20, 36]],
      [[60, 11], [56, 16], [51, 19]],
      [[66, 26], [62, 33], [57, 39]],
    ],
    oases: [[14, 37], [65, 37]],
    mountainChains: [
      [[16, 14], [21, 13], [26, 14]],
      [[12, 30], [17, 31], [23, 33]],
      [[54, 14], [59, 13], [64, 15]],
      [[56, 33], [62, 31], [68, 30]],
    ],
    forestZones: [
      { cx: 20, cy: 13, rx: 8, ry: 5.5 },
      { cx: 28, cy: 31, rx: 6, ry: 5.5 },
      { cx: 58, cy: 13, rx: 8, ry: 5.5 },
      { cx: 51, cy: 31, rx: 6, ry: 5.5 },
    ],
    desertZones: [
      { cx: 14, cy: 37, rx: 7, ry: 5 },
      { cx: 65, cy: 37, rx: 8, ry: 5 },
    ],
    hillsZones: [
      { cx: 25, cy: 17, rx: 6, ry: 5 },
      { cx: 16, cy: 29, rx: 7, ry: 5 },
      { cx: 54, cy: 17, rx: 6, ry: 5 },
      { cx: 63, cy: 29, rx: 7, ry: 5 },
    ],
    marshZones: [
      { cx: 21, cy: 20, rx: 4, ry: 3 },
      { cx: 26, cy: 36, rx: 4, ry: 3 },
      { cx: 58, cy: 20, rx: 4, ry: 3 },
      { cx: 53, cy: 37, rx: 4, ry: 3 },
    ],
    starts1: [[18, 12], [30, 32], [11, 35]],
    starts2: [[61, 12], [49, 32], [68, 35]],
  },

  // 9. Les Couronnes du Nord et du Sud — North forested highlands vs South sunlit deserts & river valleys
  {
    id: "northern_southern_crowns",
    nameFr: "Les Couronnes du Nord et du Sud",
    nameEn: "Northern & Southern Crowns",
    orientation: "north_south",
    continent1: [
      { cx: 22, cy: 12, rx: 13, ry: 9, ang: -0.1 },
      { cx: 44, cy: 11, rx: 15, ry: 8, ang: 0.05 },
      { cx: 64, cy: 14, rx: 11, ry: 9, ang: 0.15 },
      { cx: 34, cy: 19, rx: 7, ry: 5, ang: -0.15 },
    ],
    continent2: [
      { cx: 23, cy: 40, rx: 13, ry: 9, ang: 0.1 },
      { cx: 45, cy: 41, rx: 15, ry: 8, ang: -0.05 },
      { cx: 65, cy: 38, rx: 11, ry: 9, ang: -0.15 },
      { cx: 53, cy: 33, rx: 7, ry: 5, ang: 0.15 },
    ],
    bays: [
      { cx: 52, cy: 18, rx: 6, ry: 3.5 },
      { cx: 33, cy: 34, rx: 6, ry: 3.5 },
    ],
    atlantisOrigin: [3, 25],
    straits: [[[34, 23], [34, 33]], [[63, 22], [63, 30]]],
    rivers: [
      [[18, 7], [21, 13], [24, 18]],
      [[42, 6], [39, 13], [35, 20]],
      [[64, 8], [62, 15], [61, 21]],
      [[21, 45], [23, 39], [25, 33]],
      [[46, 46], [48, 40], [51, 33]],
      [[66, 44], [64, 37], [63, 31]],
    ],
    oases: [[37, 43], [56, 41], [27, 42]],
    mountainChains: [
      [[17, 10], [24, 9], [31, 10]],
      [[46, 9], [53, 10], [60, 11]],
      [[19, 39], [26, 40], [33, 41]],
      [[54, 39], [61, 38], [67, 39]],
    ],
    forestZones: [
      { cx: 21, cy: 12, rx: 10, ry: 6 },
      { cx: 44, cy: 11, rx: 11, ry: 5.5 },
      { cx: 64, cy: 13, rx: 8, ry: 5.5 },
      { cx: 22, cy: 37, rx: 6, ry: 4.5 },
    ],
    desertZones: [
      { cx: 39, cy: 42, rx: 12, ry: 5.5 },
      { cx: 58, cy: 40, rx: 10, ry: 5.5 },
      { cx: 25, cy: 43, rx: 7, ry: 4 },
    ],
    hillsZones: [
      { cx: 32, cy: 12, rx: 7, ry: 5 },
      { cx: 56, cy: 13, rx: 7, ry: 5 },
      { cx: 27, cy: 39, rx: 7, ry: 4.5 },
      { cx: 63, cy: 36, rx: 7, ry: 5 },
    ],
    marshZones: [
      { cx: 34, cy: 19, rx: 4.5, ry: 3 },
      { cx: 61, cy: 19, rx: 4, ry: 3 },
      { cx: 25, cy: 34, rx: 4.5, ry: 3 },
      { cx: 52, cy: 33, rx: 4.5, ry: 3 },
    ],
    starts1: [[17, 13], [43, 11], [67, 14]],
    starts2: [[18, 40], [45, 41], [68, 37]],
  },

  // 10. Le Monde des Trois Mers — Two sinuous S-curved continents carving 3 maritime basins
  {
    id: "three_seas",
    nameFr: "Le Monde des Trois Mers",
    nameEn: "World of Three Seas",
    orientation: "west_east",
    continent1: [
      { cx: 21, cy: 12, rx: 13, ry: 8, ang: 0.2 },
      { cx: 14, cy: 26, rx: 9, ry: 11, ang: -0.1 },
      { cx: 24, cy: 40, rx: 13, ry: 8, ang: -0.15 },
      { cx: 30, cy: 18, rx: 6, ry: 6, ang: 0.3 },
    ],
    continent2: [
      { cx: 56, cy: 11, rx: 13, ry: 8, ang: -0.15 },
      { cx: 64, cy: 25, rx: 10, ry: 11, ang: 0.1 },
      { cx: 53, cy: 39, rx: 12, ry: 8, ang: 0.2 },
      { cx: 48, cy: 31, rx: 6, ry: 6, ang: -0.25 },
    ],
    bays: [
      { cx: 27, cy: 29, rx: 6, ry: 5 },
      { cx: 51, cy: 19, rx: 6, ry: 5 },
    ],
    atlantisOrigin: [74, 45],
    straits: [[[34, 15], [44, 15]], [[35, 39], [43, 39]]],
    rivers: [
      [[15, 9], [21, 13], [28, 17]],
      [[12, 22], [15, 29], [21, 38]],
      [[59, 8], [55, 13], [52, 16]],
      [[66, 22], [60, 29], [52, 36]],
    ],
    oases: [[26, 41], [55, 41]],
    mountainChains: [
      [[14, 13], [20, 12], [26, 13]],
      [[11, 26], [14, 31], [19, 36]],
      [[53, 10], [59, 11], [65, 13]],
      [[61, 24], [62, 30], [57, 35]],
    ],
    forestZones: [
      { cx: 20, cy: 11, rx: 9, ry: 5 },
      { cx: 14, cy: 23, rx: 6, ry: 6 },
      { cx: 57, cy: 10, rx: 9, ry: 5 },
      { cx: 65, cy: 22, rx: 6, ry: 6 },
    ],
    desertZones: [
      { cx: 25, cy: 41, rx: 9, ry: 4.5 },
      { cx: 54, cy: 40, rx: 9, ry: 4.5 },
      { cx: 64, cy: 33, rx: 5.5, ry: 5 },
    ],
    hillsZones: [
      { cx: 28, cy: 17, rx: 6, ry: 5 },
      { cx: 15, cy: 32, rx: 6, ry: 5 },
      { cx: 61, cy: 15, rx: 7, ry: 5 },
      { cx: 50, cy: 32, rx: 6, ry: 5 },
    ],
    marshZones: [
      { cx: 21, cy: 36, rx: 4.5, ry: 3.5 },
      { cx: 19, cy: 17, rx: 4, ry: 3 },
      { cx: 48, cy: 38, rx: 4.5, ry: 3 },
      { cx: 57, cy: 15, rx: 4, ry: 3 },
    ],
    starts1: [[16, 11], [13, 27], [28, 40]],
    starts2: [[60, 10], [66, 26], [49, 39]],
  },
];

export const HANDCRAFTED_MAP_BY_ID: Record<string, HandcraftedMapPreset> = Object.fromEntries(
  HANDCRAFTED_MAPS.map((m) => [m.id, m])
);

const LAST_PRESET_KEY = "imperium_last_map_preset";

export function pickRandomHandcraftedMapId(excludeId?: string): string {
  let avoid = excludeId;
  if (!avoid && typeof window !== "undefined") {
    try {
      avoid = window.localStorage.getItem(LAST_PRESET_KEY) ?? undefined;
    } catch {
      // ignore storage errors
    }
  }
  const pool = HANDCRAFTED_MAPS.filter((m) => m.id !== avoid);
  const chosen = (pool.length ? pool : HANDCRAFTED_MAPS)[Math.floor(Math.random() * (pool.length || HANDCRAFTED_MAPS.length))];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LAST_PRESET_KEY, chosen.id);
    } catch {
      // ignore storage errors
    }
  }
  return chosen.id;
}

function inEllipse(q: number, r: number, e: EllipseSpec): boolean {
  const dx = q - e.cx, dy = r - e.cy;
  const ang = e.ang ?? 0;
  const c = Math.cos(ang), s = Math.sin(ang);
  const x = dx * c + dy * s, y = -dx * s + dy * c;
  return (x * x) / (e.rx * e.rx) + (y * y) / (e.ry * e.ry) <= 1;
}

function tracePolyline(pts: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  const seen = new Set<number>();
  for (let k = 0; k < pts.length - 1; k++) {
    let [x, y] = pts[k];
    const [bx, by] = pts[k + 1];
    if (inBounds(x, y) && !seen.has(idx(x, y))) { seen.add(idx(x, y)); out.push([x, y]); }
    for (let guard = 0; (x !== bx || y !== by) && guard < 80; guard++) {
      const next = neighbors(x, y).sort(
        (a, b) => Math.hypot(a[0] - bx, a[1] - by) - Math.hypot(b[0] - bx, b[1] - by)
      )[0];
      if (!next) break;
      [x, y] = next;
      if (!seen.has(idx(x, y))) { seen.add(idx(x, y)); out.push([x, y]); }
    }
  }
  return out;
}

export function generateHandcraftedMap(presetId?: string, inputSeed?: number, activeCivs?: CivId[]): HandcraftedMapResult {
  setMapWrapX(true);
  const seed = ((inputSeed ?? Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 7532026;
  let rs = seed;
  const rng = (): number => {
    rs = (rs + 0x6D2B79F5) >>> 0;
    let t = Math.imul(rs ^ (rs >>> 15), 1 | rs);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  let preset = (presetId && HANDCRAFTED_MAP_BY_ID[presetId])
    ? HANDCRAFTED_MAP_BY_ID[presetId]
    : HANDCRAFTED_MAPS[seed % HANDCRAFTED_MAPS.length];

  const sx = (MAP_W - 1) / 79;
  const sy = (MAP_H - 1) / 51;
  const sp = (p: [number, number]): [number, number] => [Math.round(p[0] * sx), Math.round(p[1] * sy)];
  const se = (e: EllipseSpec): EllipseSpec => ({ ...e, cx: e.cx * sx, cy: e.cy * sy, rx: Math.max(1.2, e.rx * sx), ry: Math.max(1.2, e.ry * sy) });
  if (MAP_W !== 80 || MAP_H !== 52) {
    const atl = sp(preset.atlantisOrigin);
    const aq0 = Math.max(1, Math.min(MAP_W - 3, atl[0]));
    const ar0 = Math.max(1, Math.min(MAP_H - 3, atl[1]));
    preset = {
      ...preset,
      continent1: preset.continent1.map(se),
      continent2: preset.continent2.map(se),
      bays: preset.bays?.map(se),
      atlantisOrigin: [aq0, ar0],
      straits: preset.straits.map(([a, b]) => [sp(a), sp(b)]),
      rivers: preset.rivers.map((poly) => poly.map(sp)),
      oases: preset.oases.map(sp),
      mountainChains: preset.mountainChains.map((poly) => poly.map(sp)),
      forestZones: preset.forestZones.map(se),
      desertZones: preset.desertZones.map(se),
      hillsZones: preset.hillsZones.map(se),
      marshZones: preset.marshZones.map(se),
      starts1: preset.starts1.map(sp) as HandcraftedMapPreset["starts1"],
      starts2: preset.starts2.map(sp) as HandcraftedMapPreset["starts2"],
    };
  }

  const [aq, ar] = preset.atlantisOrigin;
  const atlantisTiles: [number, number][] = atlantisCluster(Math.min(aq, MAP_W - 4), ar);
  const isAtl = (q: number, r: number) => atlantisTiles.some(([a, b]) => a === q && b === r);
  const distToAtl = (q: number, r: number) => Math.min(...atlantisTiles.map(([a, b]) => hexDist(q, r, a, b)));

  // Build separate masks for Continent 1 & Continent 2 (preventing any accidental land bridge!)
  const mask1 = new Uint8Array(MAP_W * MAP_H);
  const mask2 = new Uint8Array(MAP_W * MAP_H);
  for (let r = 1; r < MAP_H - 1; r++) {
    for (let q = 1; q < MAP_W - 1; q++) {
      if (distToAtl(q, r) <= 4) continue; // Keep deep ocean halo around Atlantis
      if (preset.bays?.some((b) => inEllipse(q, r, b))) continue;
      const in1 = preset.continent1.some((e) => inEllipse(q, r, e));
      const in2 = preset.continent2.some((e) => inEllipse(q, r, e));
      if (in1 && !in2) mask1[idx(q, r)] = 1;
      else if (in2 && !in1) mask2[idx(q, r)] = 1;
    }
  }
  // Enforce >= 2 water tiles separation between mask1 and mask2
  for (let r = 1; r < MAP_H - 1; r++) {
    for (let q = 1; q < MAP_W - 1; q++) {
      const i = idx(q, r);
      if (!mask1[i]) continue;
      let touches2 = false;
      for (const [nq, nr] of neighbors(q, r)) {
        if (mask2[idx(nq, nr)]) { touches2 = true; break; }
        for (const [n2q, n2r] of neighbors(nq, nr)) {
          if (mask2[idx(n2q, n2r)]) { touches2 = true; break; }
        }
        if (touches2) break;
      }
      if (touches2) mask1[i] = 0;
    }
  }

  // Keep the largest connected component of mask1 and the largest of mask2 -> EXACTLY 2 continents!
  const keepLargest = (mask: Uint8Array): number[] => {
    const seen = new Uint8Array(MAP_W * MAP_H);
    let best: number[] = [];
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      if (!mask[i] || seen[i]) continue;
      const q = [i];
      seen[i] = 1;
      for (let k = 0; k < q.length; k++) {
        const cur = q[k];
        const cq = cur % MAP_W, cr = Math.floor(cur / MAP_W);
        for (const [nq, nr] of neighbors(cq, cr)) {
          const ni = idx(nq, nr);
          if (mask[ni] && !seen[ni]) { seen[ni] = 1; q.push(ni); }
        }
      }
      if (q.length > best.length) best = q;
    }
    mask.fill(0);
    for (const c of best) mask[c] = 1;
    return best;
  };
  const cells1 = keepLargest(mask1);
  const cells2 = keepLargest(mask2);
  const landMask = new Uint8Array(MAP_W * MAP_H);
  for (const c of cells1) landMask[c] = 1;
  for (const c of cells2) landMask[c] = 1;

  // Trace rivers & mountain chains
  const riverSet = new Set<number>();
  for (const poly of preset.rivers) {
    for (const [q, r] of tracePolyline(poly)) {
      if (landMask[idx(q, r)]) riverSet.add(idx(q, r));
    }
  }
  for (const [oq, or] of preset.oases) {
    if (inBounds(oq, or) && landMask[idx(oq, or)]) riverSet.add(idx(oq, or));
  }

  const mtnSet = new Set<number>();
  const foothillSet = new Set<number>();
  for (const poly of preset.mountainChains) {
    const pts = tracePolyline(poly);
    pts.forEach(([q, r], k) => {
      const i = idx(q, r);
      if (!landMask[i] || riverSet.has(i)) return;
      if (k % 3 === 2) foothillSet.add(i); // Natural mountain pass!
      else mtnSet.add(i);
      for (const [nq, nr] of neighbors(q, r)) {
        const ni = idx(nq, nr);
        if (landMask[ni] && !mtnSet.has(ni)) foothillSet.add(ni);
      }
    });
  }

  // Paint hand-designed regional biomes with natural organic texture (just like Historical Mediterranean!)
  const tiles: Tile[] = [];
  for (let r = 0; r < MAP_H; r++) {
    for (let q = 0; q < MAP_W; q++) {
      const i = idx(q, r);
      let terrain: TerrainId = "ocean";
      if (isAtl(q, r)) {
        const k = atlantisTiles.findIndex(([a, b]) => a === q && b === r);
        terrain = k === 1 ? "hills" : k === 2 ? "forest" : "plains";
      } else if (!landMask[i]) {
        const nearContinent = neighbors(q, r).some(([nq, nr]) => landMask[idx(nq, nr)] === 1);
        terrain = nearContinent && distToAtl(q, r) >= 3 ? "coast" : "ocean";
      } else {
        const n = rng();
        const inForest = preset.forestZones.some((z) => inEllipse(q, r, z));
        const inDesert = preset.desertZones.some((z) => inEllipse(q, r, z));
        const inHills = preset.hillsZones.some((z) => inEllipse(q, r, z));
        const inMarsh = preset.marshZones.some((z) => inEllipse(q, r, z));

        if (riverSet.has(i)) terrain = "river_valley";
        else if (mtnSet.has(i)) terrain = "mountains";
        else if (foothillSet.has(i) && n < 0.78) terrain = "hills";
        else if (inDesert) terrain = n < 0.74 ? "desert" : n < 0.90 ? "hills" : "plains";
        else if (inMarsh) terrain = n < 0.70 ? "marsh" : "plains";
        else if (inForest) terrain = n < 0.68 ? "forest" : n < 0.86 ? "plains" : "hills";
        else if (inHills) terrain = n < 0.66 ? "hills" : n < 0.86 ? "plains" : "forest";
        else if (n < 0.05) terrain = "marsh";
        else if (n < 0.21) terrain = "hills";
        else if (n < 0.36) terrain = "forest";
        else terrain = "plains";
      }
      tiles.push({ q, r, terrain, river: riverSet.has(i) && landMask[i] === 1 });
    }
  }

  // Paint shallow-sea ('coast') straits linking Continent 1 & Continent 2 (never touching Atlantis's deep ocean halo!)
  for (const [pA, pB] of preset.straits) {
    for (const [q, r] of tracePolyline([pA, pB])) {
      const ti = idx(q, r);
      if (tiles[ti].terrain === "ocean" && distToAtl(q, r) >= 3) tiles[ti].terrain = "coast";
      for (const [nq, nr] of neighbors(q, r)) {
        const ni = idx(nq, nr);
        if (tiles[ni].terrain === "ocean" && distToAtl(nq, nr) >= 3) {
          tiles[ni].terrain = "coast";
          break;
        }
      }
    }
  }

  // Snap each handcrafted start to nearest passable tile in its own continent
  const snapStart = (pt: [number, number], mask: Uint8Array): [number, number] => {
    const [sq, sr] = pt;
    if (inBounds(sq, sr) && mask[idx(sq, sr)] && !TERRAINS[tiles[idx(sq, sr)].terrain].impassable) return [sq, sr];
    let best: [number, number] = [sq, sr], bestD = 1e9;
    for (let r = 1; r < MAP_H - 1; r++) {
      for (let q = 1; q < MAP_W - 1; q++) {
        if (!mask[idx(q, r)] || TERRAINS[tiles[idx(q, r)].terrain].impassable) continue;
        const d = hexDist(sq, sr, q, r);
        if (d < bestD) { bestD = d; best = [q, r]; }
      }
    }
    return best;
  };
  const s1 = preset.starts1.map((p) => snapStart(p, mask1));
  const s2 = preset.starts2.map((p) => snapStart(p, mask2));
  const active: CivId[] = activeCivs && activeCivs.length >= 2 ? [...activeCivs] : CIV_IDS.slice(0, 6);
  // Build balanced start pool across both continents for 2..10 civs
  const interleaved: [number, number][] = [];
  for (let k = 0; k < Math.max(s1.length, s2.length); k++) {
    if (k < s1.length) interleaved.push(s1[k]);
    if (k < s2.length) interleaved.push(s2[k]);
  }
  const chosenPts: [number, number][] = interleaved.slice(0, Math.min(active.length, interleaved.length));
  while (chosenPts.length < active.length) {
    const useMask = chosenPts.length % 2 === 0 ? mask1 : mask2;
    let bestPt: [number, number] | null = null;
    let bestMinD = -1;
    for (let r = 2; r < MAP_H - 2; r++) {
      for (let q = 0; q < MAP_W; q++) {
        const ti = idx(q, r);
        if (!useMask[ti] || isAtl(q, r) || TERRAINS[tiles[ti].terrain].water || TERRAINS[tiles[ti].terrain].impassable) continue;
        const md = Math.min(...chosenPts.map(([cq, cr]) => hexDist(cq, cr, q, r)));
        if (md > bestMinD) { bestMinD = md; bestPt = [q, r]; }
      }
    }
    if (!bestPt) break;
    chosenPts.push(bestPt);
  }

  const shuffledCivs = [...active];
  for (let i = shuffledCivs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledCivs[i], shuffledCivs[j]] = [shuffledCivs[j], shuffledCivs[i]];
  }
  const starts = Object.fromEntries(CIV_IDS.map((c) => [c, CIVS[c].start])) as Record<CivId, [number, number]>;
  for (let i = 0; i < shuffledCivs.length; i++) if (chosenPts[i]) starts[shuffledCivs[i]] = chosenPts[i];
  starts.vandals = CIVS.vandals.start;
  const repaired = ensureViableStarts(tiles, starts, active, atlantisTiles);
  for (const cid of active) starts[cid] = repaired[cid];

  // Polish starting tiles & immediate neighbors
  for (const cid of active) {
    const [sq, sr] = starts[cid];
    tiles[idx(sq, sr)].terrain = cid === "egypt" || cid === "rome" || cid === "persia" || cid === "babylon" ? "river_valley" : "plains";
    for (const [nq, nr] of neighbors(sq, sr)) {
      const nt = tiles[idx(nq, nr)];
      if (TERRAINS[nt.terrain].impassable) nt.terrain = "hills";
    }
  }

  // Biome-coherent Special Resources
  for (const t of tiles) {
    const v = rng();
    if (t.terrain === "coast" && v < 0.10) t.res = "fish";
    else if (t.terrain === "plains" || t.terrain === "river_valley") {
      if (v < 0.08) t.res = "wheat";
      else if (v < 0.125) t.res = "wine";
      else if (v < 0.16) t.res = "horses";
    } else if (t.terrain === "hills") {
      if (v < 0.115) t.res = "iron";
      else if (v < 0.175) t.res = "marble";
      else if (v < 0.22) t.res = "gold_ore";
    } else if (t.terrain === "forest" && v < 0.105) {
      t.res = "timber";
    } else if (t.terrain === "desert") {
      if (v < 0.07) t.res = "gold_ore";
      else if (v < 0.105) t.res = "marble";
    } else if (t.terrain === "marsh" && v < 0.06) {
      t.res = "wheat";
    }
  }

  // Atlantis POIs: 3 ruins + 1 Atlantis Great Person tile
  atlantisTiles.forEach(([q, r], k) => { tiles[idx(q, r)].poi = k === atlantisTiles.length - 1 ? "atlantis" : k < 3 ? "ruin" : undefined; });

  const farFromSpawns = (q: number, r: number, minD = 4): boolean =>
    active.every((cid) => hexDist(q, r, starts[cid][0], starts[cid][1]) >= minD);
  const place = (cands: Tile[], count: number, kind: "ruin" | "wreck" | "barb_camp") => {
    for (let k = 0; k < count && cands.length > 0; k++) {
      const j = Math.floor(rng() * cands.length);
      const pick = cands[j];
      cands[j] = cands[cands.length - 1];
      cands.pop();
      if (!pick.poi) pick.poi = kind;
    }
  };
  place(
    tiles.filter((t) => TERRAINS[t.terrain].water && (t.terrain === "coast" || (t.q + t.r) % 3 === 0) && farFromSpawns(t.q, t.r, 4) && distToAtl(t.q, t.r) >= 3),
    scaledCount(22, 4),
    "wreck"
  );

  const land = (t: Tile): boolean => !isAtl(t.q, t.r) && !TERRAINS[t.terrain].water && !TERRAINS[t.terrain].impassable;
  const camps: Tile[] = [];
  const campFree = (t: Tile, spacing: number): boolean =>
    land(t) && !t.poi && farFromSpawns(t.q, t.r, 5) && camps.every((c) => hexDist(c.q, c.r, t.q, t.r) >= spacing);
  const addCamp = (t: Tile) => { t.poi = "barb_camp"; camps.push(t); };

  for (const cid of active) {
    const [sq, sr] = starts[cid];
    const seen = new Set<number>([idx(sq, sr)]);
    const queue: [number, number][] = [[sq, sr]];
    const reachable: Tile[] = [];
    for (let k = 0; k < queue.length; k++) {
      const [q, r] = queue[k];
      for (const [nq, nr] of neighbors(q, r)) {
        const i = idx(nq, nr), d = hexDist(sq, sr, nq, nr);
        if (seen.has(i) || d > 12 || !land(tiles[i])) continue;
        seen.add(i);
        queue.push([nq, nr]);
        if (d >= 6) reachable.push(tiles[i]);
      }
    }
    let nearby = camps.filter((c) => hexDist(c.q, c.r, sq, sr) >= 6 && hexDist(c.q, c.r, sq, sr) <= 12 && seen.has(idx(c.q, c.r))).length;
    for (const spacing of [3, 2, 1]) {
      while (nearby < 3) {
        const options = reachable.filter((t) => campFree(t, spacing));
        if (!options.length) break;
        addCamp(options[Math.floor(rng() * options.length)]);
        nearby++;
      }
    }
  }

  // 82 mainland ruins + 3 Atlantis ruins = 85 total
  const ruinCands = tiles.filter((t) => land(t) && !t.poi && farFromSpawns(t.q, t.r, 3));
  const ruinsWanted = Math.round(scaledCount(82, 12) / 2);
  const ruinsBefore = tiles.filter((t) => t.poi === "ruin").length;
  place(ruinCands, ruinsWanted, "ruin");
  if (isContestedMap(active.length, MAP_W <= 40 ? "tiny" : MAP_W < 80 ? "small" : "normal")) {
    const ruinsAdded = tiles.filter((t) => t.poi === "ruin").length - ruinsBefore;
    if (ruinsAdded < ruinsWanted) {
      const more = tiles.filter((t) => land(t) && !t.poi && farFromSpawns(t.q, t.r, 2));
      place(more, ruinsWanted - ruinsAdded, "ruin");
    }
    for (const d of [4, 3, 2]) {
      if (camps.length >= active.length) break;
      const more = tiles.filter((t) => land(t) && !t.poi && farFromSpawns(t.q, t.r, d) && camps.every((c) => hexDist(c.q, c.r, t.q, t.r) >= 2));
      while (camps.length < active.length && more.length) {
        const t = more.splice(Math.floor(rng() * more.length), 1)[0];
        if (camps.every((c) => hexDist(c.q, c.r, t.q, t.r) >= 2)) addCamp(t);
      }
    }
  }

  return { presetId: preset.id, nameFr: preset.nameFr, nameEn: preset.nameEn, tiles, atlantisTiles, starts, seed };
}
