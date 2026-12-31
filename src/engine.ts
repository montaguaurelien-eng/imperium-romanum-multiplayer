import { HANDCRAFTED_MAPS, HANDCRAFTED_MAP_BY_ID, pickRandomHandcraftedMapId, generateHandcraftedMap } from "./handcraftedMaps";
import { generateWorldMap, type WorldMapKind } from "./worldMaps";
import {
  ERA2_CHOICE_EVENTS,
  applyEventSpecialEffects,
  civBuffMultiplier,
  civHasResourceAccess,
  cloneDiplomacy,
  declareWarWithConsequences,
  hasTreaty,
  initialDiplomacy,
  migrateDiplomacy,
  signTreatyInPlace,
  executeTradeOfferInPlace,
  breakTreaty,
  runAIChoiceEvents,
  type TreatyKind,
  type TradeOffer,
  updateDiplomacy,
  type CivBuff,
  type DiplomacyState,
} from "./diplomacy";
export * from "./diplomacy";
import {
  cloneCongress,
  cloneEspionage,
  hasActiveResolution,
  initialCongress,
  initialEspionage,
  migrateV1216,
  updateCongress,
  updateCulturalInfluence,
  updateEspionage,
  type CongressState,
  type CulturalStats,
  type EspionageState,
} from "./espionageCongress";
export * from "./espionageCongress";
export { HANDCRAFTED_MAPS, HANDCRAFTED_MAP_BY_ID, pickRandomHandcraftedMapId, generateHandcraftedMap };
// ─── TYPES ──────────────────────────────────────────────────────────────────
import { COMMON_BUILDINGS_V1218, CIV_UNIQUE_BUILDINGS_V1218, UNITS_V1218, LEGACY_BLDG_MIGRATION, isUnitObsoleteForCiv, unitUpgradeInfo, upgradeUnit, migrateV1218 } from "./overhaul";
export { COMMON_BUILDINGS_V1218, CIV_UNIQUE_BUILDINGS_V1218, UNITS_V1218, LEGACY_BLDG_MIGRATION, isUnitObsoleteForCiv, unitUpgradeInfo, upgradeUnit, migrateV1218 };

export type CivId = "rome" | "carthage" | "gaul" | "greece" | "egypt" | "persia" | "macedon" | "babylon" | "iberia" | "scythia" | "vandals";
export type MapType = "continents" | "mediterranean" | "pangaea" | "earth" | "archipelago";
export const MAP_TYPES: MapType[] = ["continents", "mediterranean", "pangaea", "earth", "archipelago"];
export type SpecId = "agri" | "build" | "trade" | "learn" | "war" | "explore";
export type FactionId = CivId | "barbarian";
export type TerrainId = "ocean" | "coast" | "plains" | "river_valley" | "forest" | "hills" | "mountains" | "desert" | "marsh";
export type ResId = "wheat" | "iron" | "marble" | "wine" | "horses" | "gold_ore" | "fish" | "timber";
export type ImpId = "farm" | "mine" | "quarry" | "plantation" | "pasture" | "lumber" | "fishery" | "road";
export type FogState = 0 | 1 | 2; // 0 unexplored, 1 explored, 2 visible
export type Personality = "aggressive" | "expansionist" | "peaceful";
export type DiploStatus = "peace" | "tense" | "war";

export interface LeaderDef { id: string; name: string; title: string; bonus: string; }
export interface CivDef {
  id: CivId; name: string; color: string; accent: string; personality: Personality;
  uniqueUnit: string; uniqueBldg: string; start: [number, number];
  cities: string[]; leaders: [LeaderDef, LeaderDef];
}
export interface TerrainDef { id: TerrainId; name: string; color: string; food: number; prod: number; gold: number; def: number; move: number; water?: boolean; impassable?: boolean; }
export interface ResDef { id: ResId; name: string; icon: string; imp: ImpId; raw: [number, number, number, number]; full: [number, number, number, number]; stratAtk?: number; }
export interface ImpDef { id: ImpId; name: string; icon: string; tech?: string; terrains: TerrainId[]; yields: [number, number, number]; }
export interface UnitDef {
  id: string; name: string; icon: string; atk: number; def: number; hp: number; mov: number;
  range: number; cost: number; tech?: string; civ?: CivId; naval?: boolean; civil?: boolean; special?: string;
 era?: 1 | 2 | 3 | 4; line?: string; obsoleteBy?: string[]; upgradeTo?: string; replaces?: string; nameEn?: string; specialEn?: string; barbarianOnly?: boolean; }
export interface BldgDef {
  id: string; name: string; icon: string; cost: number; tech?: string; civ?: CivId;
  food?: number; prod?: number; gold?: number; sci?: number; def?: number; coastal?: boolean; desc: string;
  wonder?: "world" | "national" | "victory"; era?: 1 | 2 | 3 | 4; greatPersonId?: string; hygiene?: number; upkeep?: number;
  v11?: boolean; requiresBldg?: string; reqBuilding?: string; level?: 2 | 3; upgradeOf?: string; category?: string; common?: boolean; culture?: number; nameEn?: string; descEn?: string;
  geo?: "river" | "horses" | "wine" | "iron" | "marble";
  trade?: number; vision?: number; loyaltyLoss?: number; loyaltyGain?: number; bonusHp?: number;
}
export interface TechDef { id: string; name: string; era: 1 | 2 | 3 | 4; cost: number; req: string[]; requires?: string[]; desc: string; greatPersonId?: string; bonus?: [number, number, number, number]; }
export interface GreatPerson { id: string; name: string; food: number; prod: number; gold: number; sci: number; atk: number; def: number; trade: number; hygiene?: number; canMergeArmy?: boolean; army?: { atk: number; def: number; mov: number; hp: number }; }
export interface FusionRecord { id: string; owner: CivId; kind: "city" | "army"; targetId: string; targetName: string; bonus: string; turn: number; }

export interface Tile {
  q: number; r: number; terrain: TerrainId; river?: boolean;
  res?: ResId; atlantis?: boolean; imp?: ImpId; road?: boolean; poi?: "ruin" | "wreck" | "barb_camp" | "atlantis";
  owner?: CivId; cityId?: string; naturalWonder?: NaturalWonderId;
}
export interface Unit {
  id: string; type: string; owner: FactionId; q: number; r: number;
  hp: number; maxHp: number; moves: number; maxMoves: number;
  atkBonus: number; charges?: number; acted?: boolean;
  fortified?: boolean; skipped?: boolean;
  xp?: number; kills?: number; ruinsFound?: number; logistics?: boolean;
  plannedPath?: [number, number][]; pathKnownThreats?: string[]; pathTurn?: number; aiGarrisonTurn?: number;
  exploring?: boolean;
  naturalNavalBonus?: boolean;
  loyalty?: number; greatPersonId?: string; mergedGreatPeople?: string[]; defBonus?: number; armyMov?: number; rebelFrom?: CivId; rebelTurn?: number;
  /** Déplacement net est-ouest en colonnes pour le Premier tour du monde (v12.19). */
  circNavNet?: number;
  circumnavBonus?: boolean;
  aiNavDir?: 1 | -1;
  aiPrevTile?: number;
}
export interface City {
  id: string; name: string; owner: CivId; q: number; r: number; isCapital: boolean;
  pop: number; food: number; hp: number; maxHp: number;
  buildings: string[]; ownedTiles: number[]; workedTiles: number[]; greatPeople?: string[];
  prod: { kind: "unit" | "bldg" | "project"; id: string; progress: number; cost: number } | null;
  projectsDone?: Record<string, number>;
  catastrophe?: CatastropheDebuff;
  founderHygiene?: number; foundedBy?: CivId;
  loyalty?: number; loyaltyOwner?: CivId; eventHygiene?: number; naturalHygiene?: number; naturalLoyalty?: number; naturalWonderProd?: boolean;
  /** Maire : 1 ou 2 objectifs. Absent = contrôle manuel. */
  mayor?: { goals: MayorGoal[]; manageBuildings?: boolean } | null;
  /** Culture accumulée vers la prochaine case (v12.13). */
  culture?: number;
  /** Nombre de cases du territoire initial (anneau 1), sert au coût des cases suivantes. */
  cultureBase?: number;
  cultureFlipTurns?: number;
}
export interface DiploRel {
  met: boolean; status: DiploStatus; tension: number; grievances: string[]; warnedClose?: boolean; roadAccess?: boolean;
}
export interface CivState {
  /** Copie du rythme de la partie, pour les coûts de production. */
  pace?: number;
  id: CivId; leaderId: string; isPlayer: boolean; alive: boolean;
  gold: number; sci: number; techs: string[]; currentTech: string | null; techProgress: number;
  cityIdx: number; diplo: Record<CivId, DiploRel>;
  firstTechDiscounts: string[];
  naturalBonuses?: NaturalWonderId[];
  spec?: SpecId; greatPeople: string[]; raceMod: number; econTurn?: number; econCities?: number;
  founder?: FounderProfile;
  eventBuffs?: CivBuff[];
  tradeVictoryStreak?: number;
}
export interface WarAlert { civId: CivId; leaderName: string; reason: string; }
export interface AttackAlert {
  attackerCiv: FactionId; attackerName: string; targetName: string;
  targetKind: "unit" | "city"; dmg: number; destroyed: boolean; q: number; r: number;
}
export interface DarkAgeState {
  era: number;
  triggered: number[];
  nextTurn: number;
  remaining: number;
  activeEra: number;
  cooldownUntil: number;
  notice: { kind: "start" | "end"; era: number } | null;
}

export interface InvasionState {
  status: "waiting" | "active" | "ended";
  nextTurn: number | null;
  remaining: number;
  elapsed: number;
  dispersing: boolean;
  notice: { kind: "start" | "end"; count: number } | null;
}

export interface GameState {
  catastrophes?: CatastropheState;
  choiceEvents?: ChoiceEventState;
  cityRebellionAlerts?: string[];
  darkAge?: DarkAgeState;
  invasions?: InvasionState;
  turn: number; w: number; h: number; tiles: Tile[]; units: Unit[]; cities: City[];
  civs: Record<CivId, CivState>; playerCiv: CivId; fog: FogState[];
  firstDiscovererByTech: Record<string, CivId>;
  worldWondersBuilt: Record<string, CivId>;
  eraRace: Record<number, CivId[]>;
  claimedGreatPeople: string[];
  attackAlerts: AttackAlert[];
  fusions?: FusionRecord[]; loyaltyAlert?: string | null;
  log: string[]; discovery: { title: string; body: string; titleEn?: string; bodyEn?: string } | null;
  warAlert: WarAlert | null; victory: "win" | "loss" | null; victoryMsg?: string;
  victoryType?: VictoryId; atlantisDiscovered?: boolean;
  mapType?: MapType; mapSeed?: number; mapPresetId?: string; atlantisTiles?: [number, number][]; mapSize?: MapSize;
  humanCivs?: CivId[];
  naturalWonders?: NaturalWonderSite[];
  /** Rayon territorial appliqué. Absent = anciennes sauvegardes (rayon 2). */
  territoryVersion?: number;
  history?: GameHistory;
  /** Vitesse de partie. Absent = Normal (anciennes sauvegardes). */
  speed?: GameSpeed;
  barbariansDispersed?: boolean;
  /** Notification d'extension culturelle des frontières du joueur. */
  borderNotice?: string | null;
  borderNoticeEn?: string | null;
  diplomacy?: DiplomacyState;
  espionage?: EspionageState;
  congress?: CongressState;
  culturalStats?: CulturalStats;
  difficulty?: Difficulty;
  /** Carte ronde rebouclable est-ouest (cylindre, v12.19). Absent = false (anciennes sauvegardes). */
  wrapX?: boolean;
  /** Premier tour du monde 🌍 (v12.19). Uniquement sur les cartes rebouclables. */
  circumnavigation?: CircumnavigationRecord | null;
  /** Nombre de civilisations jouables choisies (2 à 10, défaut 6) (v12.20). */
  civCount?: number;
  /** Civilisations actives dans cette partie (hors Vandales) (v12.20). */
  activeCivs?: CivId[];
}
export interface CircumnavigationRecord {
  civ: CivId;
  turn: number;
  unitType?: string;
  era: number;
  goldBonus: number;
  sciBonus: number;
}

// ─── COMPACT DATA TABLES ────────────────────────────────────────────────────
export let MAP_W = 80;
export let MAP_H = 52;
export let MAP_WRAP_X = false;
export function setMapWrapX(wrap: boolean): void {
  MAP_WRAP_X = !!wrap;
}
export function isWrappingMapType(mapType?: MapType): boolean {
  return mapType === "continents" || mapType === "pangaea" || mapType === "earth" || mapType === "archipelago";
}
export function syncMapState(g?: { w?: number; h?: number; wrapX?: boolean } | null): void {
  if (!g) return;
  if (g.w && g.h && (g.w !== MAP_W || g.h !== MAP_H)) setMapDimensions(g.w, g.h);
  setMapWrapX(!!g.wrapX);
}
export type MapSize = "normal" | "small" | "tiny";
export const MAP_SIZE_DIMS: Record<MapSize, [number, number]> = {
  normal: [80, 52],
  small: [57, 37],
  tiny: [40, 26],
};
export function setMapDimensions(w: number, h: number): void {
  MAP_W = w;
  MAP_H = h;
}
export function applyMapSize(size: MapSize | undefined): MapSize {
  const s: MapSize = size === "small" || size === "tiny" ? size : "normal";
  const [w, h] = MAP_SIZE_DIMS[s];
  setMapDimensions(w, h);
  return s;
}
export function mapAreaScale(): number {
  return (MAP_W * MAP_H) / (80 * 52);
}
export function scaledCount(n: number, min = 1): number {
  return Math.max(min, Math.round(n * mapAreaScale()));
}
export const ATLANTIS: [number, number][] = [[2,31],[3,31],[4,31],[2,32],[3,32],[4,32]];
/** Île de l'Atlantide : 6 cases terrestres (3 × 2) à partir de son origine. */
export function atlantisCluster(q: number, r: number): [number, number][] {
  return [[q, r], [q + 1, r], [q + 2, r], [q, r + 1], [q + 1, r + 1], [q + 2, r + 1]];
}
export const ATLANTIS_RESOURCES: ResId[] = ["wheat", "gold_ore", "marble", "iron", "wine", "horses"];
export const ATLANTIS_BONUS: [number, number, number, number] = [2, 2, 2, 1];
/** Chaque case de l'Atlantide reçoit une ressource forte. Les ruines et le sanctuaire restent en place. */
export function enrichAtlantis(g: { tiles: Tile[]; w: number; atlantisTiles?: [number, number][] }): void {
  const tiles = getAtlantisTiles(g);
  tiles.forEach(([q, r], k) => {
    const t = g.tiles[r * g.w + q];
    if (!t) return;
    t.atlantis = true;
    if (TERRAINS[t.terrain].water || TERRAINS[t.terrain].impassable) t.terrain = k % 3 === 1 ? "hills" : k % 3 === 2 ? "forest" : "plains";
    t.res = ATLANTIS_RESOURCES[k % ATLANTIS_RESOURCES.length];
  });
}
export const getAtlantisTiles = (g?: { atlantisTiles?: [number, number][] } | null): [number, number][] => (g?.atlantisTiles && g.atlantisTiles.length > 0 ? g.atlantisTiles : ATLANTIS);
export const isAtlantis = (q: number, r: number, g?: { atlantisTiles?: [number, number][] } | null): boolean => getAtlantisTiles(g).some(([a, b]) => a === q && b === r);
export const HEX_R = 26;

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  ocean:        { id: "ocean",        name: "Haute mer",       color: "#1B4F72", food: 1, prod: 0, gold: 1, def: 0, move: 1, water: true },
  coast:        { id: "coast",        name: "Mer côtière",     color: "#2E86C1", food: 1, prod: 0, gold: 1, def: 0, move: 1, water: true },
  plains:       { id: "plains",       name: "Plaine",          color: "#9DC164", food: 2, prod: 1, gold: 0, def: 0, move: 1 },
  river_valley: { id: "river_valley", name: "Vallée fluviale", color: "#76B041", food: 3, prod: 1, gold: 1, def: 0, move: 1 },
  forest:       { id: "forest",       name: "Forêt",           color: "#4E8742", food: 1, prod: 2, gold: 0, def: 2, move: 2 },
  hills:        { id: "hills",        name: "Collines",        color: "#A69866", food: 1, prod: 2, gold: 0, def: 2, move: 2 },
  mountains:    { id: "mountains",    name: "Montagnes",       color: "#7F8C8D", food: 0, prod: 0, gold: 0, def: 4, move: 9, impassable: true },
  desert:       { id: "desert",       name: "Désert",          color: "#DFC487", food: 0, prod: 1, gold: 0, def: 0, move: 1 },
  marsh:        { id: "marsh",        name: "Marais",          color: "#6C8E75", food: 1, prod: 0, gold: 0, def: 1, move: 2 },
};

// raw & full = [food, prod, gold, sci]
export const RESOURCES: Record<ResId, ResDef> = {
  wheat:    { id: "wheat",    name: "Blé",      icon: "🌾", imp: "farm",       raw: [1,0,0,0], full: [4,0,0,0] },
  iron:     { id: "iron",     name: "Fer",      icon: "⛏",  imp: "mine",       raw: [0,1,0,0], full: [0,3,1,0], stratAtk: 1 },
  marble:   { id: "marble",   name: "Marbre",   icon: "🏛", imp: "quarry",     raw: [0,0,1,0], full: [0,2,2,1] },
  wine:     { id: "wine",     name: "Vignoble", icon: "🍇", imp: "plantation", raw: [0,0,1,0], full: [1,0,3,0] },
  horses:   { id: "horses",   name: "Chevaux",  icon: "🐎", imp: "pasture",    raw: [0,1,0,0], full: [1,2,1,0], stratAtk: 1 },
  gold_ore: { id: "gold_ore", name: "Or",       icon: "🪙", imp: "mine",       raw: [0,0,1,0], full: [0,1,4,0] },
  fish:     { id: "fish",     name: "Poissons", icon: "🐟", imp: "fishery",    raw: [1,0,0,0], full: [3,0,2,0] },
  timber:   { id: "timber",   name: "Cèdres",   icon: "🌲", imp: "lumber",     raw: [0,1,0,0], full: [0,3,1,0] },
};

export const IMPROVEMENTS: Record<ImpId, ImpDef> = {
  farm:       { id: "farm",       name: "Ferme",      icon: "🌾", tech: "agriculture", terrains: ["plains","river_valley","marsh"], yields: [2,0,0] },
  mine:       { id: "mine",       name: "Mine",       icon: "⛏",  tech: "mining",      terrains: ["hills","desert"],                yields: [0,2,0] },
  quarry:     { id: "quarry",     name: "Carrière",   icon: "🪨", tech: "mining",      terrains: ["hills","plains"],                yields: [0,2,1] },
  plantation: { id: "plantation", name: "Plantation", icon: "🍇", tech: "pottery",     terrains: ["plains","river_valley","forest"],yields: [1,0,2] },
  pasture:    { id: "pasture",    name: "Pâturage",   icon: "🐎", tech: "husbandry",   terrains: ["plains","hills"],                yields: [1,1,0] },
  lumber:     { id: "lumber",     name: "Scierie",    icon: "🪵", tech: "masonry",     terrains: ["forest"],                        yields: [0,2,0] },
  fishery:    { id: "fishery",    name: "Pêcherie",   icon: "⚓", tech: "sailing",     terrains: ["coast"],                         yields: [2,0,1] },
  road:       { id: "road",       name: "Route",      icon: "🛣", tech: "roads",       terrains: ["plains","river_valley","forest","hills","desert","marsh"], yields: [0,0,0] },
};

export const CIVS: Record<CivId, CivDef> = {
  rome: {
    id: "rome", name: "Rome", color: "#C0392B", accent: "#F5B7B1", personality: "expansionist",
    uniqueUnit: "legion", uniqueBldg: "aqueduct", start: [42, 20],
    cities: ["Rome","Ostie","Capoue","Milan","Tarente","Ravenne","Bologne","Vérone","Syracuse","Pompeii"],
    leaders: [
      { id: "caesar",   name: "Jules César", title: "Dictateur",   bonus: "+1 ATT unités terrestres, +25 Or par capture de ville" },
      { id: "augustus", name: "Auguste",     title: "Princeps",    bonus: "+20% Prod bâtiments, +2 Or par ville" },
    ],
  },
  carthage: {
    id: "carthage", name: "Carthage", color: "#8E44AD", accent: "#D7BDE2", personality: "expansionist",
    uniqueUnit: "elephant", uniqueBldg: "cothon", start: [35, 36],
    cities: ["Carthage","Utique","Hadrumète","Hippone","Leptis","Gadès","Palerme","Carthagène","Sabratha","Kerkouane"],
    leaders: [
      { id: "hannibal", name: "Hannibal", title: "Stratège",   bonus: "+1 MOUV terre, +1 ATT en collines" },
      { id: "dido",     name: "Didon",    title: "Fondatrice", bonus: "+3 Or/ville côtière, +2 Or sur marchés/ports" },
    ],
  },
  gaul: {
    id: "gaul", name: "Gaule", color: "#27AE60", accent: "#ABEBC6", personality: "aggressive",
    uniqueUnit: "gallic_warrior", uniqueBldg: "oppidum", start: [28, 10],
    cities: ["Bibracte","Alésia","Gergovie","Lutèce","Lugdunum","Narbonne","Burdigala","Avaricum","Cenabum","Massalia"],
    leaders: [
      { id: "vercingetorix", name: "Vercingétorix", title: "Chef des Arvernes", bonus: "+2 DÉF en forêt et sur son territoire" },
      { id: "brennus",       name: "Brennus",       title: "Chef de guerre",    bonus: "+1 ATT à l'attaque, -15% coût Prod unités" },
    ],
  },
  greece: {
    id: "greece", name: "Grèce", color: "#2980B9", accent: "#AED6F1", personality: "peaceful",
    uniqueUnit: "hoplite", uniqueBldg: "acropolis", start: [58, 27],
    cities: ["Athènes","Sparte","Corinthe","Thèbes","Argos","Delphes","Thessalonique","Rhodes","Cnossos","Milet"],
    leaders: [
      { id: "pericles",  name: "Périclès",  title: "Stratège d'Athènes", bonus: "+1 Or par ville, +1 Culture dans la capitale" },
      { id: "alexander", name: "Alexandre", title: "Conquérant",         bonus: "+1 ATT & +1 MOUV Hoplite et Cavalerie" },
    ],
  },
  egypt: {
    id: "egypt", name: "Égypte", color: "#D4AC0D", accent: "#F9E79F", personality: "peaceful",
    uniqueUnit: "chariot", uniqueBldg: "nilometer", start: [70, 44],
    cities: ["Thèbes","Memphis","Alexandrie","Héliopolis","Abydos","Louxor","Tanis","Saïs","Edfou","Assouan"],
    leaders: [
      { id: "cleopatra", name: "Cléopâtre", title: "Reine du Nil", bonus: "+3 Or/commerce, +2 Sci dans la capitale" },
      { id: "ramses",    name: "Ramsès II", title: "Bâtisseur",    bonus: "+25% Prod bâtiments, +1N vallée fluviale" },
    ],
  },
  persia: {
    id: "persia", name: "Perse", color: "#0f766e", accent: "#99f6e4", personality: "expansionist",
    uniqueUnit: "immortal", uniqueBldg: "royal_garden", start: [73, 21],
    cities: ["Persépolis", "Suze", "Babylone", "Pasargades", "Ecbatane", "Sardes", "Bactres", "Ctésiphon", "Arbèles", "Nisa"],
    leaders: [
      { id: "cyrus", name: "Cyrus le Grand", title: "Roi des Rois", bonus: "Route Royale (+2 Or/route comm.), +1 ATT Immortel & Cavalerie" },
      { id: "darius", name: "Darius Ier", title: "Grand Roi", bonus: "-20% coût bâtiments, +2 Or par ville, Route Royale" },
    ],
  },
  macedon: {
    id: "macedon", name: "Macédoine", color: "#B03A6E", accent: "#F5B7D2", personality: "aggressive",
    uniqueUnit: "pezhetairoi", uniqueBldg: "mac_e2_sarissa", start: [54, 15],
    cities: ["Pella","Aigai","Thessalonique","Amphipolis","Philippes","Dion","Olynthe","Béroia","Alexandrie d'Arie","Cassandréia"],
    leaders: [
      { id: "philip",       name: "Philippe II",        title: "Roi de Macédoine",    bonus: "+1 ATT infanterie, -10 % coût Prod unités" },
      { id: "alex_macedon", name: "Alexandre le Grand", title: "Basileus Conquérant", bonus: "+1 MOUV unités militaires, +20 Or par capture de ville" },
    ],
  },
  babylon: {
    id: "babylon", name: "Babylone", color: "#3949AB", accent: "#C5CAE9", personality: "peaceful",
    uniqueUnit: "babylon_bowman", uniqueBldg: "bab_e2_ziggurat", start: [75, 35],
    cities: ["Babylone","Ur","Uruk","Nippur","Sippar","Borsippa","Kish","Larsa","Eridu","Mari"],
    leaders: [
      { id: "hammurabi",      name: "Hammurabi",          title: "Roi législateur",  bonus: "+1 Culture & +1 Or dans la capitale, +1 Hygiène par ville" },
      { id: "nebuchadnezzar", name: "Nabuchodonosor II",  title: "Grand Bâtisseur",  bonus: "-15 % coût Prod bâtiments, +2 DÉF des villes" },
    ],
  },
  iberia: {
    id: "iberia", name: "Ibères", color: "#A04000", accent: "#EDBB99", personality: "peaceful",
    uniqueUnit: "caetrati", uniqueBldg: "ib_e2_silver", start: [16, 18],
    cities: ["Numance","Sagonte","Tartessos","Tolède","Tarraco","Corduba","Emporion","Asturica","Baelo","Segovia"],
    leaders: [
      { id: "viriathus", name: "Viriathe",  title: "Chef lusitanien",   bonus: "+2 DÉF en collines et forêts, +1 ATT en défense" },
      { id: "indibilis", name: "Indibilis", title: "Roi des Ilergètes", bonus: "+2 Or sur mines/carrières, +1 Prod par ville" },
    ],
  },
  scythia: {
    id: "scythia", name: "Scythes", color: "#6D4C41", accent: "#D7CCC8", personality: "aggressive",
    uniqueUnit: "saka_horse_archer", uniqueBldg: "sc_e2_kurgan", start: [67, 7],
    cities: ["Néapolis","Gélonos","Panticapée","Olbia","Tanaïs","Kamianka","Solokha","Chertomlyk","Koul-Oba","Saka"],
    leaders: [
      { id: "tomyris", name: "Tomyris", title: "Reine des Massagètes", bonus: "+1 MOUV & +1 ATT cavalerie et archers montés" },
      { id: "ateas",   name: "Atéas",   title: "Roi des steppes",      bonus: "+1 Nourr & +1 Or sur pâturages, +15 Or par unité ennemie vaincue" },
    ],
  },
  vandals: {
    id: "vandals", name: "Royaume Vandale", color: "#E67E22", accent: "#FAD7A0", personality: "aggressive",
    uniqueUnit: "vandal_raider", uniqueBldg: "oppidum", start: [-20, -20],
    cities: ["Hippone vandale","Tingis","Caesarea","Sabratha","Volubilis"],
    leaders: [
      { id: "genseric", name: "Genséric", title: "Roi des Vandales", bonus: "+1 ATT unités terrestres" },
      { id: "hilderic", name: "Hildéric", title: "Roi des Vandales", bonus: "+1 ATT unités terrestres" },
    ],
  },
};

export const UNITS: Record<string, UnitDef> = UNITS_V1218 as unknown as Record<string, UnitDef>;

export const BUILDINGS: Record<string, BldgDef> = {
  ...(COMMON_BUILDINGS_V1218 as unknown as Record<string, BldgDef>),
  ...(CIV_UNIQUE_BUILDINGS_V1218 as unknown as Record<string, BldgDef>),
  w_pyramids: { id: "w_pyramids", name: "Pyramides de Gizeh", icon: "🏛", cost: 55, tech: "agriculture", wonder: "world", era: 1, food: 3, prod: 4, gold: 0, sci: 0, def: 0, desc: "Merveille mondiale : +3 Nourr, +4 Prod, Ouvriers +1 charge" },
  w_stonehenge: { id: "w_stonehenge", name: "Stonehenge", icon: "🏛", cost: 55, tech: "pottery", wonder: "world", era: 1, food: 0, prod: 2, gold: 0, sci: 4, def: 0, desc: "Merveille mondiale : +2 Prod, +4 Sci" },
  w_babylon: { id: "w_babylon", name: "Jardins suspendus de Babylone", icon: "🏛", cost: 55, tech: "husbandry", wonder: "world", era: 1, food: 6, prod: 0, gold: 2, sci: 0, def: 0, desc: "Merveille mondiale : +6 Nourr, +2 Or" },
  w_ur: { id: "w_ur", name: "Ziggourat d'Ur", icon: "🏛", cost: 55, tech: "roads", wonder: "world", era: 1, food: 0, prod: 0, gold: 5, sci: 2, def: 0, desc: "Merveille mondiale : +5 Or, +2 Sci" },
  w_knossos: { id: "w_knossos", name: "Palais de Cnossos", icon: "🏛", cost: 55, tech: "mining", wonder: "world", era: 1, food: 2, prod: 3, gold: 2, sci: 0, def: 0, desc: "Merveille mondiale : +2 Nourr, +3 Prod, +2 Or" },
  w_artemis: { id: "w_artemis", name: "Temple d'Artémis", icon: "🏛", cost: 55, tech: "archery", wonder: "world", era: 1, food: 2, prod: 0, gold: 0, sci: 2, def: 3, desc: "Merveille mondiale : +2 Nourr, +2 Sci, +3 DÉF" },
  w_lighthouse: { id: "w_lighthouse", name: "Grand Phare", icon: "🏛", cost: 70, tech: "sailing", wonder: "world", era: 2, food: 0, prod: 0, gold: 5, sci: 2, def: 0, coastal: true, desc: "Merveille mondiale : +5 Or, +2 Sci, +1 MOUV naval" },
  w_alexandria: { id: "w_alexandria", name: "Bibliothèque d'Alexandrie", icon: "🏛", cost: 70, tech: "writing", wonder: "world", era: 2, food: 0, prod: 0, gold: 0, sci: 6, def: 0, desc: "Merveille mondiale : +6 Sci & +1 tech gratuite" },
  w_zeus: { id: "w_zeus", name: "Statue de Zeus", icon: "🏛", cost: 70, tech: "bronze", wonder: "world", era: 2, food: 0, prod: 3, gold: 4, sci: 0, def: 2, desc: "Merveille mondiale : +3 Prod, +4 Or, +2 DÉF" },
  w_mausoleum: { id: "w_mausoleum", name: "Mausolée d'Halicarnasse", icon: "🏛", cost: 70, tech: "masonry", wonder: "world", era: 2, food: 3, prod: 0, gold: 3, sci: 3, def: 0, desc: "Merveille mondiale : +3 Nourr, +3 Or, +3 Sci" },
  w_ishtar: { id: "w_ishtar", name: "Porte d'Ishtar", icon: "🏛", cost: 70, tech: "trade", wonder: "world", era: 2, food: 0, prod: 0, gold: 6, sci: 0, def: 3, desc: "Merveille mondiale : +6 Or, +3 DÉF" },
  w_solomon: { id: "w_solomon", name: "Temple de Salomon", icon: "🏛", cost: 70, tech: "calendar", wonder: "world", era: 2, food: 3, prod: 0, gold: 3, sci: 3, def: 0, desc: "Merveille mondiale : +3 Nourr, +3 Or, +3 Sci" },
  w_colosseum: { id: "w_colosseum", name: "Colisée", icon: "🏛", cost: 90, tech: "engineering", wonder: "world", era: 3, food: 4, prod: 0, gold: 5, sci: 0, def: 2, desc: "Merveille mondiale : +4 Nourr, +5 Or, +2 DÉF" },
  w_pantheon: { id: "w_pantheon", name: "Panthéon", icon: "🏛", cost: 90, tech: "philosophy", wonder: "world", era: 3, food: 0, prod: 3, gold: 4, sci: 4, def: 0, desc: "Merveille mondiale : +3 Prod, +4 Or, +4 Sci" },
  w_pergamon: { id: "w_pergamon", name: "Bibliothèque de Pergame", icon: "🏛", cost: 90, tech: "mathematics", wonder: "world", era: 3, food: 0, prod: 0, gold: 0, sci: 8, def: 0, desc: "Merveille mondiale : +8 Sci" },
  w_epidaurus: { id: "w_epidaurus", name: "Théâtre d'Épidaure", icon: "🏛", cost: 90, tech: "medicine", wonder: "world", era: 3, food: 5, prod: 0, gold: 3, sci: 3, def: 0, desc: "Merveille mondiale : +5 Nourr, +3 Or, +3 Sci" },
  w_gard: { id: "w_gard", name: "Pont du Gard", icon: "🏛", cost: 90, tech: "hydraulics", wonder: "world", era: 3, food: 6, prod: 5, gold: 0, sci: 0, def: 0, desc: "Merveille mondiale : +6 Nourr, +5 Prod" },
  w_syracuse: { id: "w_syracuse", name: "Arsenal de Syracuse", icon: "🏛", cost: 90, tech: "iron", wonder: "world", era: 3, food: 0, prod: 6, gold: 0, sci: 2, def: 4, desc: "Merveille mondiale : +6 Prod, +2 Sci, +4 DÉF" },
  w_colossus: { id: "w_colossus", name: "Colosse de Rhodes", icon: "🏛", cost: 110, tech: "currency", wonder: "world", era: 4, food: 0, prod: 3, gold: 10, sci: 0, def: 0, coastal: true, desc: "Merveille mondiale : +3 Prod, +10 Or" },
  w_trajan: { id: "w_trajan", name: "Forum de Trajan", icon: "🏛", cost: 110, tech: "administration", wonder: "world", era: 4, food: 0, prod: 4, gold: 8, sci: 4, def: 0, desc: "Merveille mondiale : +4 Prod, +8 Or, +4 Sci" },
  w_circus: { id: "w_circus", name: "Circus Maximus", icon: "🏛", cost: 110, tech: "tactics", wonder: "world", era: 4, food: 6, prod: 3, gold: 6, sci: 0, def: 0, desc: "Merveille mondiale : +6 Nourr, +3 Prod, +6 Or" },
  w_hadrian: { id: "w_hadrian", name: "Mur d'Hadrien", icon: "🏛", cost: 110, tech: "fortification", wonder: "world", era: 4, food: 0, prod: 4, gold: 0, sci: 3, def: 8, desc: "Merveille mondiale : +4 Prod, +3 Sci, +8 DÉF" },
  w_caesarea: { id: "w_caesarea", name: "Port de Césarée", icon: "🏛", cost: 110, tech: "navigation", wonder: "world", era: 4, food: 4, prod: 0, gold: 9, sci: 3, def: 0, coastal: true, desc: "Merveille mondiale : +4 Nourr, +9 Or, +3 Sci" },
  w_peace: { id: "w_peace", name: "Temple de la Paix", icon: "🏛", cost: 110, tech: "imperialism", wonder: "world", era: 4, food: 4, prod: 0, gold: 5, sci: 7, def: 0, desc: "Merveille mondiale : +4 Nourr, +5 Or, +7 Sci" },
  // Merveilles nationales (1 par civ et par ère — expirent au changement d'ère)
  nat_rome_1:     { id: "nat_rome_1",     name: "Cloaca Maxima",         icon: "👑", cost: 34, civ: "rome",     wonder: "national", era: 1, food: 4, prod: 2, desc: "Merveille nat. Rome (Ère 1) : +4 Nourr, +2 Prod" },
  nat_rome_2:     { id: "nat_rome_2",     name: "Via Appia",             icon: "👑", cost: 48, civ: "rome",     wonder: "national", era: 2, gold: 5, prod: 2, desc: "Merveille nat. Rome (Ère 2) : +5 Or, +2 Prod" },
  nat_rome_3:     { id: "nat_rome_3",     name: "Sénat de Rome",         icon: "👑", cost: 64, civ: "rome",     wonder: "national", era: 3, sci: 5, gold: 4, desc: "Merveille nat. Rome (Ère 3) : +5 Sci, +4 Or" },
  nat_rome_4:     { id: "nat_rome_4",     name: "Arc impérial",          icon: "👑", cost: 80, civ: "rome",     wonder: "national", era: 4, prod: 5, def: 4, gold: 4, desc: "Merveille nat. Rome (Ère 4) : +5 Prod, +4 DÉF, +4 Or" },
  nat_carthage_1: { id: "nat_carthage_1", name: "Port de Byrsa",         icon: "👑", cost: 34, civ: "carthage", wonder: "national", era: 1, gold: 5, food: 1, desc: "Merveille nat. Carthage (Ère 1) : +5 Or, +1 Nourr" },
  nat_carthage_2: { id: "nat_carthage_2", name: "Flotte de Hannon",      icon: "👑", cost: 48, civ: "carthage", wonder: "national", era: 2, gold: 4, sci: 3, desc: "Merveille nat. Carthage (Ère 2) : +4 Or, +3 Sci" },
  nat_carthage_3: { id: "nat_carthage_3", name: "Comptoirs d'Ibérie",    icon: "👑", cost: 64, civ: "carthage", wonder: "national", era: 3, gold: 7, prod: 2, desc: "Merveille nat. Carthage (Ère 3) : +7 Or, +2 Prod" },
  nat_carthage_4: { id: "nat_carthage_4", name: "Citadelle de Carthage", icon: "👑", cost: 80, civ: "carthage", wonder: "national", era: 4, def: 6, prod: 4, gold: 4, desc: "Merveille nat. Carthage (Ère 4) : +6 DÉF, +4 Prod, +4 Or" },
  nat_gaul_1:     { id: "nat_gaul_1",     name: "Sanctuaire des Druides",icon: "👑", cost: 34, civ: "gaul",     wonder: "national", era: 1, sci: 3, food: 3, desc: "Merveille nat. Gaule (Ère 1) : +3 Sci, +3 Nourr" },
  nat_gaul_2:     { id: "nat_gaul_2",     name: "Forge d'Alésia",        icon: "👑", cost: 48, civ: "gaul",     wonder: "national", era: 2, prod: 5, def: 2, desc: "Merveille nat. Gaule (Ère 2) : +5 Prod, +2 DÉF" },
  nat_gaul_3:     { id: "nat_gaul_3",     name: "Conseil des Tribus",    icon: "👑", cost: 64, civ: "gaul",     wonder: "national", era: 3, prod: 4, gold: 4, sci: 3, desc: "Merveille nat. Gaule (Ère 3) : +4 Prod, +4 Or, +3 Sci" },
  nat_gaul_4:     { id: "nat_gaul_4",     name: "Rempart de Bibracte",   icon: "👑", cost: 80, civ: "gaul",     wonder: "national", era: 4, def: 7, prod: 5, desc: "Merveille nat. Gaule (Ère 4) : +7 DÉF, +5 Prod" },
  nat_greece_1:   { id: "nat_greece_1",   name: "Oracle de Delphes",     icon: "👑", cost: 34, civ: "greece",   wonder: "national", era: 1, sci: 2, gold: 3, desc: "Merveille nat. Grèce (Ère 1) : +2 Sci, +3 Or" },
  nat_greece_2:   { id: "nat_greece_2",   name: "Lycée d'Athènes",       icon: "👑", cost: 48, civ: "greece",   wonder: "national", era: 2, sci: 2, gold: 2, prod: 1, desc: "Merveille nat. Grèce (Ère 2) : +2 Sci, +2 Or, +1 Prod" },
  nat_greece_3:   { id: "nat_greece_3",   name: "Ligue de Délos",        icon: "👑", cost: 64, civ: "greece",   wonder: "national", era: 3, gold: 7, prod: 1, desc: "Merveille nat. Grèce (Ère 3) : +7 Or, +1 Prod" },
  nat_greece_4:   { id: "nat_greece_4",   name: "Parthénon",             icon: "👑", cost: 80, civ: "greece",   wonder: "national", era: 4, sci: 3, gold: 6, prod: 1, desc: "Merveille nat. Grèce (Ère 4) : +3 Sci, +6 Or, +1 Prod" },
  nat_egypt_1:    { id: "nat_egypt_1",    name: "Greniers du Nil",       icon: "👑", cost: 34, civ: "egypt",    wonder: "national", era: 1, food: 5, gold: 2, desc: "Merveille nat. Égypte (Ère 1) : +5 Nourr, +2 Or" },
  nat_egypt_2:    { id: "nat_egypt_2",    name: "Temple de Karnak",      icon: "👑", cost: 48, civ: "egypt",    wonder: "national", era: 2, sci: 4, gold: 4, desc: "Merveille nat. Égypte (Ère 2) : +4 Sci, +4 Or" },
  nat_egypt_3:    { id: "nat_egypt_3",    name: "Canal des Pharaons",    icon: "👑", cost: 64, civ: "egypt",    wonder: "national", era: 3, food: 5, gold: 6, desc: "Merveille nat. Égypte (Ère 3) : +5 Nourr, +6 Or" },
  nat_egypt_4:    { id: "nat_egypt_4",    name: "Abou Simbel",           icon: "👑", cost: 80, civ: "egypt",    wonder: "national", era: 4, prod: 6, sci: 5, gold: 4, desc: "Merveille nat. Égypte (Ère 4) : +6 Prod, +5 Sci, +4 Or" },
  nat_rome_1_ill: { id: "nat_rome_1_ill", name: "Lupercal", icon: "⭐", cost: 32, civ: "rome", wonder: "national", era: 1, food: 1, prod: 2, gold: 0, sci: 1, greatPersonId: "gp_rome_1", desc: "Merveille Illustre Rome (Ère 1) : +1 Nourr, +2 Prod, +1 Sci + invoque Numa Pompilius" },
  nat_rome_2_ill: { id: "nat_rome_2_ill", name: "Maison des Vestales", icon: "⭐", cost: 44, civ: "rome", wonder: "national", era: 2, food: 1, prod: 3, gold: 0, sci: 1, greatPersonId: "gp_rome_2", desc: "Merveille Illustre Rome (Ère 2) : +1 Nourr, +3 Prod, +1 Sci + invoque Cincinnatus" },
  nat_rome_3_ill: { id: "nat_rome_3_ill", name: "Basilique Porcia", icon: "⭐", cost: 58, civ: "rome", wonder: "national", era: 3, food: 1, prod: 3, gold: 0, sci: 1, greatPersonId: "gp_rome_3", desc: "Merveille Illustre Rome (Ère 3) : +1 Nourr, +3 Prod, +1 Sci + invoque Scipion l'Africain" },
  nat_rome_4_ill: { id: "nat_rome_4_ill", name: "Palais du Palatin", icon: "⭐", cost: 72, civ: "rome", wonder: "national", era: 4, food: 1, prod: 4, gold: 0, sci: 1, greatPersonId: "gp_rome_4", desc: "Merveille Illustre Rome (Ère 4) : +1 Nourr, +4 Prod, +1 Sci + invoque Virgile" },
  nat_carthage_1_ill: { id: "nat_carthage_1_ill", name: "Temple de Tanit", icon: "⭐", cost: 32, civ: "carthage", wonder: "national", era: 1, food: 1, prod: 1, gold: 2, sci: 1, greatPersonId: "gp_carthage_1", desc: "Merveille Illustre Carthage (Ère 1) : +1 Nourr, +1 Prod, +2 Or, +1 Sci + invoque Magon le Navigateur" },
  nat_carthage_2_ill: { id: "nat_carthage_2_ill", name: "Nécropole de Salammbô", icon: "⭐", cost: 44, civ: "carthage", wonder: "national", era: 2, food: 1, prod: 1, gold: 3, sci: 1, greatPersonId: "gp_carthage_2", desc: "Merveille Illustre Carthage (Ère 2) : +1 Nourr, +1 Prod, +3 Or, +1 Sci + invoque Magon l'Agronome" },
  nat_carthage_3_ill: { id: "nat_carthage_3_ill", name: "Temple d'Eshmoun", icon: "⭐", cost: 58, civ: "carthage", wonder: "national", era: 3, food: 1, prod: 1, gold: 3, sci: 1, greatPersonId: "gp_carthage_3", desc: "Merveille Illustre Carthage (Ère 3) : +1 Nourr, +1 Prod, +3 Or, +1 Sci + invoque Hamilcar Barca" },
  nat_carthage_4_ill: { id: "nat_carthage_4_ill", name: "Arsenal de Malqa", icon: "⭐", cost: 72, civ: "carthage", wonder: "national", era: 4, food: 1, prod: 1, gold: 4, sci: 1, greatPersonId: "gp_carthage_4", desc: "Merveille Illustre Carthage (Ère 4) : +1 Nourr, +1 Prod, +4 Or, +1 Sci + invoque Hasdrubal" },
  nat_gaul_1_ill: { id: "nat_gaul_1_ill", name: "Cairn de Carnac", icon: "⭐", cost: 32, civ: "gaul", wonder: "national", era: 1, food: 1, prod: 2, gold: 0, sci: 1, greatPersonId: "gp_gaul_1", desc: "Merveille Illustre Gaule (Ère 1) : +1 Nourr, +2 Prod, +1 Sci + invoque Diviciacos" },
  nat_gaul_2_ill: { id: "nat_gaul_2_ill", name: "Néméton de Lutèce", icon: "⭐", cost: 44, civ: "gaul", wonder: "national", era: 2, food: 1, prod: 3, gold: 0, sci: 1, greatPersonId: "gp_gaul_2", desc: "Merveille Illustre Gaule (Ère 2) : +1 Nourr, +3 Prod, +1 Sci + invoque Ambiorix" },
  nat_gaul_3_ill: { id: "nat_gaul_3_ill", name: "Atelier de Gergovie", icon: "⭐", cost: 58, civ: "gaul", wonder: "national", era: 3, food: 1, prod: 3, gold: 0, sci: 1, greatPersonId: "gp_gaul_3", desc: "Merveille Illustre Gaule (Ère 3) : +1 Nourr, +3 Prod, +1 Sci + invoque Dumnorix" },
  nat_gaul_4_ill: { id: "nat_gaul_4_ill", name: "Salle des Bardes", icon: "⭐", cost: 72, civ: "gaul", wonder: "national", era: 4, food: 1, prod: 4, gold: 0, sci: 1, greatPersonId: "gp_gaul_4", desc: "Merveille Illustre Gaule (Ère 4) : +1 Nourr, +4 Prod, +1 Sci + invoque Lucterius" },
  nat_greece_1_ill: { id: "nat_greece_1_ill", name: "Temple d'Héra", icon: "⭐", cost: 32, civ: "greece", wonder: "national", era: 1, food: 1, prod: 1, gold: 0, sci: 1, greatPersonId: "gp_greece_1", desc: "Merveille Illustre Grèce (Ère 1) : +1 Nourr, +1 Prod, +1 Sci + invoque Hésiode" },
  nat_greece_2_ill: { id: "nat_greece_2_ill", name: "Agora d'Athènes", icon: "⭐", cost: 44, civ: "greece", wonder: "national", era: 2, food: 1, prod: 1, gold: 1, sci: 1, greatPersonId: "gp_greece_2", desc: "Merveille Illustre Grèce (Ère 2) : +1 Nourr, +1 Prod, +1 Or, +1 Sci + invoque Sappho" },
  nat_greece_3_ill: { id: "nat_greece_3_ill", name: "Stade d'Olympie", icon: "⭐", cost: 58, civ: "greece", wonder: "national", era: 3, food: 1, prod: 1, gold: 0, sci: 1, culture: 2, greatPersonId: "gp_greece_3", desc: "Merveille Illustre Grèce (Ère 3) : +1 Nourr, +1 Prod, +1 Sci, +2 Culture + invoque Socrate" },
  nat_greece_4_ill: { id: "nat_greece_4_ill", name: "Stoa Poikilè", icon: "⭐", cost: 72, civ: "greece", wonder: "national", era: 4, food: 1, prod: 2, gold: 0, sci: 2, greatPersonId: "gp_greece_4", desc: "Merveille Illustre Grèce (Ère 4) : +1 Nourr, +2 Prod, +2 Sci + invoque Platon" },
  nat_egypt_1_ill: { id: "nat_egypt_1_ill", name: "Temple d'Héliopolis", icon: "⭐", cost: 32, civ: "egypt", wonder: "national", era: 1, food: 2, prod: 1, gold: 0, sci: 1, greatPersonId: "gp_egypt_1", desc: "Merveille Illustre Égypte (Ère 1) : +2 Nourr, +1 Prod, +1 Sci + invoque Imhotep" },
  nat_egypt_2_ill: { id: "nat_egypt_2_ill", name: "Salle des Scribes", icon: "⭐", cost: 44, civ: "egypt", wonder: "national", era: 2, food: 3, prod: 1, gold: 0, sci: 1, greatPersonId: "gp_egypt_2", desc: "Merveille Illustre Égypte (Ère 2) : +3 Nourr, +1 Prod, +1 Sci + invoque Néfertiti" },
  nat_egypt_3_ill: { id: "nat_egypt_3_ill", name: "Observatoire de Thèbes", icon: "⭐", cost: 58, civ: "egypt", wonder: "national", era: 3, food: 3, prod: 1, gold: 0, sci: 1, greatPersonId: "gp_egypt_3", desc: "Merveille Illustre Égypte (Ère 3) : +3 Nourr, +1 Prod, +1 Sci + invoque Manéthon" },
  w_victory_science: { id: "w_victory_science", name: "Grand Observatoire Universel", icon: "🔬", cost: 120, wonder: "victory", food: 0, prod: 0, gold: 0, sci: 0, def: 0, desc: "Merveille Scientifique : débloquée après les 48 technologies. Offre la victoire scientifique." },
  w_victory_trade: { id: "w_victory_trade", name: "Grand Emporium du Monde", icon: "🪙", cost: 360, wonder: "victory", era: 4, food: 0, prod: 0, gold: 0, sci: 0, def: 0, desc: "Merveille du Commerce (Ère 4) : débloquée en Ère 4 avec ≥ 45 Or/t de routes commerciales et ≥ 60 % du commerce mondial pendant 20 tours (10 en Rapide), avec des routes vers ≥ 3 civilisations." },
  nat_egypt_4_ill: { id: "nat_egypt_4_ill", name: "Sérapéum", icon: "⭐", cost: 72, civ: "egypt", wonder: "national", era: 4, food: 4, prod: 1, gold: 0, sci: 1, greatPersonId: "gp_egypt_4", desc: "Merveille Illustre Égypte (Ère 4) : +4 Nourr, +1 Prod, +1 Sci + invoque Hypatie" },
  nat_persia_1:     { id: "nat_persia_1",     name: "Route Royale",              icon: "👑", cost: 34, civ: "persia", wonder: "national", era: 1, prod: 2, gold: 5, desc: "Merveille nat. Perse (Ère 1) : +2 Prod, +5 Or" },
  nat_persia_2:     { id: "nat_persia_2",     name: "Porte de toutes les Nations", icon: "👑", cost: 48, civ: "persia", wonder: "national", era: 2, sci: 4, gold: 4, desc: "Merveille nat. Perse (Ère 2) : +4 Sci, +4 Or" },
  nat_persia_3:     { id: "nat_persia_3",     name: "Apadana de Persépolis",     icon: "👑", cost: 64, civ: "persia", wonder: "national", era: 3, prod: 5, gold: 6, desc: "Merveille nat. Perse (Ère 3) : +5 Prod, +6 Or" },
  nat_persia_4:     { id: "nat_persia_4",     name: "Palais de Ctésiphon",       icon: "👑", cost: 80, civ: "persia", wonder: "national", era: 4, prod: 6, sci: 5, gold: 4, desc: "Merveille nat. Perse (Ère 4) : +6 Prod, +5 Sci, +4 Or" },
  nat_persia_1_ill: { id: "nat_persia_1_ill", name: "Tombeau de Pasargades",     icon: "⭐", cost: 32, civ: "persia", wonder: "national", era: 1, food: 1, prod: 2, gold: 2, sci: 0, greatPersonId: "gp_persia_1", desc: "Merveille Illustre Perse (Ère 1) : +1 Nourr, +2 Prod, +2 Or + invoque Cyrus le Grand" },
  nat_persia_2_ill: { id: "nat_persia_2_ill", name: "Inscription de Béhistoun",  icon: "⭐", cost: 44, civ: "persia", wonder: "national", era: 2, food: 1, prod: 2, gold: 3, sci: 1, greatPersonId: "gp_persia_2", desc: "Merveille Illustre Perse (Ère 2) : +1 Nourr, +2 Prod, +3 Or, +1 Sci + invoque Darius Ier" },
  nat_persia_3_ill: { id: "nat_persia_3_ill", name: "Temple du Feu d'Atar",      icon: "⭐", cost: 58, civ: "persia", wonder: "national", era: 3, food: 2, prod: 1, gold: 2, sci: 2, greatPersonId: "gp_persia_3", desc: "Merveille Illustre Perse (Ère 3) : +2 Nourr, +1 Prod, +2 Or, +2 Sci + invoque Zarathoustra" },
  nat_persia_4_ill: { id: "nat_persia_4_ill", name: "Amirauté d'Halicarnasse",   icon: "⭐", cost: 72, civ: "persia", wonder: "national", era: 4, food: 1, prod: 2, gold: 3, sci: 2, greatPersonId: "gp_persia_4", desc: "Merveille Illustre Perse (Ère 4) : +1 Nourr, +2 Prod, +3 Or, +2 Sci + invoque Artémise" },
  // Macédoine
  nat_macedon_1:     { id: "nat_macedon_1",     name: "Tombeaux royaux de Vergina", icon: "👑", cost: 34, civ: "macedon", wonder: "national", era: 1, prod: 3, gold: 2, desc: "Merveille nat. Macédoine (Ère 1) : +3 Prod, +2 Or" },
  nat_macedon_2:     { id: "nat_macedon_2",     name: "Sanctuaire de Dion",         icon: "👑", cost: 48, civ: "macedon", wonder: "national", era: 2, prod: 3, gold: 3, def: 2, desc: "Merveille nat. Macédoine (Ère 2) : +3 Prod, +3 Or, +2 DÉF" },
  nat_macedon_3:     { id: "nat_macedon_3",     name: "Palais d'Aigai",             icon: "👑", cost: 64, civ: "macedon", wonder: "national", era: 3, prod: 5, gold: 5, desc: "Merveille nat. Macédoine (Ère 3) : +5 Prod, +5 Or" },
  nat_macedon_4:     { id: "nat_macedon_4",     name: "Grand Palais de Pella",      icon: "👑", cost: 80, civ: "macedon", wonder: "national", era: 4, prod: 6, gold: 6, sci: 2, desc: "Merveille nat. Macédoine (Ère 4) : +6 Prod, +6 Or, +2 Sci" },
  nat_macedon_1_ill: { id: "nat_macedon_1_ill", name: "Camp de Philippe",           icon: "⭐", cost: 32, civ: "macedon", wonder: "national", era: 1, prod: 2, gold: 2, greatPersonId: "gp_macedon_1", desc: "Merveille Illustre Macédoine (Ère 1) : +2 Prod, +2 Or + invoque Antipater" },
  nat_macedon_2_ill: { id: "nat_macedon_2_ill", name: "Trophée de Chéronée",        icon: "⭐", cost: 44, civ: "macedon", wonder: "national", era: 2, prod: 3, gold: 2, greatPersonId: "gp_macedon_2", desc: "Merveille Illustre Macédoine (Ère 2) : +3 Prod, +2 Or + invoque Parménion" },
  nat_macedon_3_ill: { id: "nat_macedon_3_ill", name: "Temple de Samothrace",       icon: "⭐", cost: 58, civ: "macedon", wonder: "national", era: 3, food: 2, prod: 2, gold: 3, greatPersonId: "gp_macedon_3", desc: "Merveille Illustre Macédoine (Ère 3) : +2 Nourr, +2 Prod, +3 Or + invoque Olympias" },
  nat_macedon_4_ill: { id: "nat_macedon_4_ill", name: "Trésor de Suse",             icon: "⭐", cost: 72, civ: "macedon", wonder: "national", era: 4, prod: 3, gold: 5, sci: 1, greatPersonId: "gp_macedon_4", desc: "Merveille Illustre Macédoine (Ère 4) : +3 Prod, +5 Or, +1 Sci + invoque Lysimaque" },
  // Babylone
  nat_babylon_1:     { id: "nat_babylon_1",     name: "Canaux d'Ur",                icon: "👑", cost: 34, civ: "babylon", wonder: "national", era: 1, food: 3, prod: 2, desc: "Merveille nat. Babylone (Ère 1) : +3 Nourr, +2 Prod" },
  nat_babylon_2:     { id: "nat_babylon_2",     name: "Code gravé sur diorite",     icon: "👑", cost: 48, civ: "babylon", wonder: "national", era: 2, gold: 3, sci: 2, hygiene: 2, desc: "Merveille nat. Babylone (Ère 2) : +3 Or, +2 Sci, +2 Hygiène" },
  nat_babylon_3:     { id: "nat_babylon_3",     name: "Etemenanki",                 icon: "👑", cost: 64, civ: "babylon", wonder: "national", era: 3, gold: 4, sci: 3, prod: 3, desc: "Merveille nat. Babylone (Ère 3) : +4 Or, +3 Sci, +3 Prod" },
  nat_babylon_4:     { id: "nat_babylon_4",     name: "Grandes Terrasses de l'Euphrate", icon: "👑", cost: 80, civ: "babylon", wonder: "national", era: 4, food: 6, gold: 5, sci: 3, hygiene: 4, desc: "Merveille nat. Babylone (Ère 4) : +6 Nourr, +5 Or, +3 Sci, +4 Hygiène" },
  nat_babylon_1_ill: { id: "nat_babylon_1_ill", name: "Archives de Nippur",         icon: "⭐", cost: 32, civ: "babylon", wonder: "national", era: 1, food: 2, gold: 2, sci: 1, greatPersonId: "gp_babylon_1", desc: "Merveille Illustre Babylone (Ère 1) : +2 Nourr, +2 Or, +1 Sci + invoque Nabopolassar" },
  nat_babylon_2_ill: { id: "nat_babylon_2_ill", name: "Tablettes célestes",         icon: "⭐", cost: 44, civ: "babylon", wonder: "national", era: 2, gold: 3, sci: 2, greatPersonId: "gp_babylon_2", desc: "Merveille Illustre Babylone (Ère 2) : +3 Or, +2 Sci + invoque Kidinnu" },
  nat_babylon_3_ill: { id: "nat_babylon_3_ill", name: "Bibliothèque de Borsippa",   icon: "⭐", cost: 58, civ: "babylon", wonder: "national", era: 3, food: 2, gold: 3, sci: 2, greatPersonId: "gp_babylon_3", desc: "Merveille Illustre Babylone (Ère 3) : +2 Nourr, +3 Or, +2 Sci + invoque Bérose" },
  nat_babylon_4_ill: { id: "nat_babylon_4_ill", name: "Voie processionnelle",       icon: "⭐", cost: 72, civ: "babylon", wonder: "national", era: 4, food: 3, prod: 3, gold: 4, greatPersonId: "gp_babylon_4", desc: "Merveille Illustre Babylone (Ère 4) : +3 Nourr, +3 Prod, +4 Or + invoque Sémiramis" },
  // Ibères
  nat_iberia_1:      { id: "nat_iberia_1",      name: "Dolmens d'Antequera",        icon: "👑", cost: 34, civ: "iberia", wonder: "national", era: 1, prod: 2, gold: 3, desc: "Merveille nat. Ibères (Ère 1) : +2 Prod, +3 Or" },
  nat_iberia_2:      { id: "nat_iberia_2",      name: "Trésor d'El Carambolo",      icon: "👑", cost: 48, civ: "iberia", wonder: "national", era: 2, gold: 5, prod: 2, desc: "Merveille nat. Ibères (Ère 2) : +5 Or, +2 Prod" },
  nat_iberia_3:      { id: "nat_iberia_3",      name: "Citadelle de Sagonte",       icon: "👑", cost: 64, civ: "iberia", wonder: "national", era: 3, def: 6, prod: 4, gold: 4, desc: "Merveille nat. Ibères (Ère 3) : +6 DÉF, +4 Prod, +4 Or" },
  nat_iberia_4:      { id: "nat_iberia_4",      name: "Grandes Mines d'Hispanie",   icon: "👑", cost: 80, civ: "iberia", wonder: "national", era: 4, gold: 8, prod: 6, desc: "Merveille nat. Ibères (Ère 4) : +8 Or, +6 Prod" },
  nat_iberia_1_ill:  { id: "nat_iberia_1_ill",  name: "Port de Tartessos",          icon: "⭐", cost: 32, civ: "iberia", wonder: "national", era: 1, gold: 3, prod: 2, greatPersonId: "gp_iberia_1", desc: "Merveille Illustre Ibères (Ère 1) : +3 Or, +2 Prod + invoque Argantonios" },
  nat_iberia_2_ill:  { id: "nat_iberia_2_ill",  name: "Bastion des Ilergètes",      icon: "⭐", cost: 44, civ: "iberia", wonder: "national", era: 2, def: 3, prod: 3, greatPersonId: "gp_iberia_2", desc: "Merveille Illustre Ibères (Ère 2) : +3 DÉF, +3 Prod + invoque Mandonius" },
  nat_iberia_3_ill:  { id: "nat_iberia_3_ill",  name: "Refuge des Sierras",         icon: "⭐", cost: 58, civ: "iberia", wonder: "national", era: 3, def: 4, gold: 3, prod: 2, greatPersonId: "gp_iberia_3", desc: "Merveille Illustre Ibères (Ère 3) : +4 DÉF, +3 Or, +2 Prod + invoque Corocotta" },
  nat_iberia_4_ill:  { id: "nat_iberia_4_ill",  name: "Sanctuaire d'Illici",        icon: "⭐", cost: 72, civ: "iberia", wonder: "national", era: 4, gold: 5, sci: 2, hygiene: 3, greatPersonId: "gp_iberia_4", desc: "Merveille Illustre Ibères (Ère 4) : +5 Or, +2 Sci, +3 Hygiène + invoque la Dame d'Elche" },
  // Scythes
  nat_scythia_1:     { id: "nat_scythia_1",     name: "Kourgane de Solokha",        icon: "👑", cost: 34, civ: "scythia", wonder: "national", era: 1, food: 3, gold: 2, desc: "Merveille nat. Scythes (Ère 1) : +3 Nourr, +2 Or" },
  nat_scythia_2:     { id: "nat_scythia_2",     name: "Grand Haras du Borysthène",  icon: "👑", cost: 48, civ: "scythia", wonder: "national", era: 2, food: 3, prod: 4, desc: "Merveille nat. Scythes (Ère 2) : +3 Nourr, +4 Prod" },
  nat_scythia_3:     { id: "nat_scythia_3",     name: "Trésor de Koul-Oba",         icon: "👑", cost: 64, civ: "scythia", wonder: "national", era: 3, gold: 7, prod: 3, desc: "Merveille nat. Scythes (Ère 3) : +7 Or, +3 Prod" },
  nat_scythia_4:     { id: "nat_scythia_4",     name: "Forteresse de Gélonos",      icon: "👑", cost: 80, civ: "scythia", wonder: "national", era: 4, prod: 6, gold: 6, def: 4, desc: "Merveille nat. Scythes (Ère 4) : +6 Prod, +6 Or, +4 DÉF" },
  nat_scythia_1_ill: { id: "nat_scythia_1_ill", name: "Cercle des Anciens",         icon: "⭐", cost: 32, civ: "scythia", wonder: "national", era: 1, food: 2, gold: 2, sci: 1, greatPersonId: "gp_scythia_1", desc: "Merveille Illustre Scythes (Ère 1) : +2 Nourr, +2 Or, +1 Sci + invoque Anacharsis" },
  nat_scythia_2_ill: { id: "nat_scythia_2_ill", name: "Camp d'Idanthyrse",          icon: "⭐", cost: 44, civ: "scythia", wonder: "national", era: 2, prod: 3, gold: 2, greatPersonId: "gp_scythia_2", desc: "Merveille Illustre Scythes (Ère 2) : +3 Prod, +2 Or + invoque Idanthyrse" },
  nat_scythia_3_ill: { id: "nat_scythia_3_ill", name: "Comptoir d'Olbia",           icon: "⭐", cost: 58, civ: "scythia", wonder: "national", era: 3, gold: 5, sci: 1, food: 2, greatPersonId: "gp_scythia_3", desc: "Merveille Illustre Scythes (Ère 3) : +5 Or, +1 Sci, +2 Nourr + invoque Scylès" },
  nat_scythia_4_ill: { id: "nat_scythia_4_ill", name: "Foyer sacré de Tabiti",      icon: "⭐", cost: 72, civ: "scythia", wonder: "national", era: 4, food: 4, gold: 4, hygiene: 3, greatPersonId: "gp_scythia_4", desc: "Merveille Illustre Scythes (Ère 4) : +4 Nourr, +4 Or, +3 Hygiène + invoque Tabiti" },
};

export const TECHS: TechDef[] = [
  { id: "agriculture", name: "Agriculture", era: 1, cost: 30, req: [], desc: "Débloque Ferme, Grenier & Pyramides" },
  { id: "roads", name: "Routes", era: 1, cost: 34, req: ["agriculture"], desc: "Débloque la Route (déplacement ×2, sans Or seul)" },
  { id: "mining", name: "Mines & Carrières", era: 1, cost: 38, req: [], desc: "Débloque Mine, Carrière & Atelier (+3P)" },
  { id: "pottery", name: "Poterie", era: 1, cost: 42, req: [], desc: "Débloque Plantation & Sanctuaire (+2Or +1N). Débloque Citerne (+2 Hygiène)", greatPersonId: "gp_thales" },
  { id: "husbandry", name: "Élevage", era: 1, cost: 46, req: ["agriculture"], desc: "Débloque Pâturage & Cavalerie" },
  { id: "sailing", name: "Navigation côtière", era: 1, cost: 50, req: [], desc: "Galère, Port, Pêcherie ; embarquement en mer côtière" },
  { id: "archery", name: "Tir à l'arc", era: 1, cost: 54, req: ["mining"], desc: "Débloque Archer (portée 2)", greatPersonId: "gp_sunzi" },
  { id: "oral", name: "Tradition orale", era: 1, cost: 58, req: ["pottery"], desc: "+1 Sci dans chaque ville", greatPersonId: "gp_homer", bonus: [0,0,0,1] },
  { id: "fishing", name: "Pêche", era: 1, cost: 62, req: ["sailing"], desc: "+1 Nourr dans chaque ville", bonus: [1,0,0,0] },
  { id: "weaving", name: "Tissage", era: 1, cost: 66, req: ["husbandry"], desc: "+1 Or dans chaque ville", bonus: [0,0,1,0] },
  { id: "woodwork", name: "Travail du bois", era: 1, cost: 70, req: ["mining"], desc: "+1 Prod dans chaque ville", bonus: [0,1,0,0] },
  { id: "rituals", name: "Rituels funéraires", era: 1, cost: 74, req: ["pottery"], desc: "+1 Nourr dans chaque ville", bonus: [1,0,0,0] },
  { id: "trade_routes", name: "Routes commerciales", era: 2, cost: 78, req: ["roads"], desc: "Revenus d'Or sur les routes reliant 2 villes" },
  { id: "bronze", name: "Travail du bronze", era: 2, cost: 82, req: ["mining"], desc: "Débloque Caserne, Lancier, Hoplite ★" },
  { id: "masonry", name: "Maçonnerie", era: 2, cost: 86, req: ["mining"], desc: "Débloque Remparts (+4 DÉF) & Scierie", greatPersonId: "gp_euclid" },
  { id: "writing", name: "Écriture", era: 2, cost: 90, req: ["pottery"], desc: "Débloque Bibliothèque (+3 Sci) & Bibl. d'Alexandrie", greatPersonId: "gp_herodotus" },
  { id: "wheel", name: "La Roue", era: 2, cost: 94, req: ["husbandry"], desc: "Débloque Char de guerre ★ & routes rapides" },
  { id: "trade", name: "Commerce", era: 2, cost: 98, req: ["sailing"], desc: "Débloque Marché (+4 Or) & Cothon ★" },
  { id: "calendar", name: "Calendrier", era: 2, cost: 102, req: ["pottery"], desc: "Débloque Temple & Nilomètre ★", greatPersonId: "gp_hippocrates" },
  { id: "shipbuilding", name: "Construction navale", era: 2, cost: 106, req: ["sailing"], desc: "Embarquement et Galères en haute mer" },
  { id: "irrigation", name: "Irrigation", era: 2, cost: 110, req: ["agriculture"], desc: "+1 Nourr dans chaque ville. Débloque Latrines publiques (+2 Hygiène)", bonus: [1,0,0,0] },
  { id: "law", name: "Droit coutumier", era: 2, cost: 114, req: ["writing"], desc: "+1 Or dans chaque ville", bonus: [0,0,1,0] },
  { id: "astronomy", name: "Astronomie", era: 2, cost: 118, req: ["calendar"], desc: "+1 Sci dans chaque ville", bonus: [0,0,0,1] },
  { id: "drill", name: "Entraînement militaire", era: 2, cost: 122, req: ["bronze"], desc: "+1 ATT des unités militaires" },
  { id: "iron", name: "Travail du fer", era: 3, cost: 126, req: ["bronze"], desc: "Débloque Forge, Légionnaire/Éléphant/Gaul. ★" },
  { id: "engineering", name: "Ingénierie", era: 3, cost: 130, req: ["masonry","wheel"], desc: "Débloque Amphithéâtre, Aqueduc ★ & Catapulte", greatPersonId: "gp_archimedes" },
  { id: "philosophy", name: "Philosophie", era: 3, cost: 134, req: ["writing"], desc: "Débloque Académie (+5 Sci), Acropole ★ & +2 Sci/ville", greatPersonId: "gp_eratosthenes" },
  { id: "currency", name: "Monnaie", era: 3, cost: 138, req: ["trade"], desc: "Débloque Forum (+4Or +3Sci) & +2 Or/ville", greatPersonId: "gp_ptolemy" },
  { id: "horseback", name: "Équitation", era: 3, cost: 142, req: ["husbandry","wheel"], desc: "+1 ATT Cavalerie, Éléphant & Char" },
  { id: "mathematics", name: "Mathématiques", era: 3, cost: 146, req: ["astronomy"], desc: "+2 Sci dans chaque ville", bonus: [0,0,0,2] },
  { id: "medicine", name: "Médecine", era: 3, cost: 150, req: ["calendar"], desc: "+2 Nourr dans chaque ville", bonus: [2,0,0,0] },
  { id: "hydraulics", name: "Hydraulique", era: 3, cost: 154, req: ["irrigation"], desc: "+1 Nourr, +1 Prod dans chaque ville", bonus: [1,1,0,0] },
  { id: "banking", name: "Banque", era: 3, cost: 158, req: ["currency"], desc: "+2 Or dans chaque ville", bonus: [0,0,2,0] },
  { id: "citizenship", name: "Citoyenneté", era: 3, cost: 162, req: ["law"], desc: "+1 Sci, +1 Or dans chaque ville. Débloque Service de voirie (+2 Hygiène)", bonus: [0,0,1,1] },
  { id: "siege", name: "Poliorcétique", era: 3, cost: 166, req: ["iron"], desc: "+1 ATT des unités militaires" },
  { id: "agriculture2", name: "Rotation des cultures", era: 3, cost: 170, req: ["irrigation"], desc: "+1 Nourr dans chaque ville", bonus: [1,0,0,0] },
  { id: "tactics", name: "Tactique militaire", era: 4, cost: 174, req: ["iron"], desc: "+1 ATT toutes unités militaires", greatPersonId: "gp_apollodorus" },
  { id: "fortification", name: "Fortifications", era: 4, cost: 178, req: ["engineering"], desc: "Débloque Oppidum ★ & +3 DÉF villes", greatPersonId: "gp_vitruvius" },
  { id: "navigation", name: "Haute mer", era: 4, cost: 182, req: ["trade"], desc: "Galères en haute mer & +1 MOUV naval" },
  { id: "administration", name: "Administration", era: 4, cost: 186, req: ["currency","philosophy"], desc: "+20% Or & Production dans l'empire", greatPersonId: "gp_galen" },
  { id: "imperialism", name: "Impérialisme", era: 4, cost: 190, req: ["tactics","administration"], desc: "+2 ATT global & +20% Science" },
  { id: "concrete", name: "Béton", era: 4, cost: 194, req: ["engineering"], desc: "+2 Prod dans chaque ville. Débloque Château d'eau (+2 Hygiène)", bonus: [0,2,0,0] },
  { id: "census", name: "Recensement", era: 4, cost: 198, req: ["citizenship"], desc: "+2 Or dans chaque ville", bonus: [0,0,2,0] },
  { id: "medicine2", name: "Santé publique", era: 4, cost: 202, req: ["medicine"], desc: "+2 Nourr dans chaque ville. Débloque Dispensaire impérial (+2 Hygiène)", bonus: [2,0,0,0] },
  { id: "geography", name: "Géographie", era: 4, cost: 206, req: ["navigation"], desc: "+2 Sci dans chaque ville", bonus: [0,0,0,2] },
  { id: "logistics", name: "Logistique militaire", era: 4, cost: 210, req: ["tactics"], desc: "+1 ATT des unités militaires" },
  { id: "jurisprudence", name: "Jurisprudence", era: 4, cost: 214, req: ["citizenship"], desc: "+1 Sci, +1 Or dans chaque ville", bonus: [0,0,1,1] },
  { id: "metallurgy", name: "Métallurgie avancée", era: 4, cost: 218, req: ["iron"], desc: "+2 Prod dans chaque ville", bonus: [0,2,0,0] },
];

for (const tech of TECHS) tech.requires = tech.req;

export const GREAT_PEOPLE: Record<string, GreatPerson> = {
  gp_homer: { id: "gp_homer", name: "Homère", food: 1, prod: 0, gold: 0, sci: 3, atk: 0, def: 0, trade: 0 },
  gp_thales: { id: "gp_thales", name: "Thalès", food: 0, prod: 1, gold: 0, sci: 3, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_sunzi: { id: "gp_sunzi", name: "Sun Tzu", food: 0, prod: 0, gold: 0, sci: 1, atk: 2, def: 1, trade: 0, canMergeArmy: true, army: { atk: 3, def: 2, mov: 1, hp: 0 } },
  gp_hippocrates: { id: "gp_hippocrates", name: "Hippocrate", food: 4, prod: 0, gold: 0, sci: 2, atk: 0, def: 0, trade: 0, hygiene: 5 },
  gp_herodotus: { id: "gp_herodotus", name: "Hérodote", food: 0, prod: 0, gold: 2, sci: 3, atk: 0, def: 0, trade: 1, canMergeArmy: true, army: { atk: 2, def: 1, mov: 1, hp: 0 } },
  gp_euclid: { id: "gp_euclid", name: "Euclide", food: 0, prod: 3, gold: 0, sci: 3, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_archimedes: { id: "gp_archimedes", name: "Archimède", food: 0, prod: 5, gold: 0, sci: 2, atk: 0, def: 2, trade: 0, hygiene: 4, canMergeArmy: true, army: { atk: 4, def: 1, mov: 0, hp: 10 } },
  gp_eratosthenes: { id: "gp_eratosthenes", name: "Ératosthène", food: 0, prod: 0, gold: 2, sci: 4, atk: 0, def: 0, trade: 2, hygiene: 3 },
  gp_ptolemy: { id: "gp_ptolemy", name: "Ptolémée", food: 0, prod: 0, gold: 3, sci: 5, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_galen: { id: "gp_galen", name: "Galien", food: 6, prod: 0, gold: 0, sci: 3, atk: 0, def: 0, trade: 0, hygiene: 5 },
  gp_vitruvius: { id: "gp_vitruvius", name: "Vitruve", food: 0, prod: 6, gold: 0, sci: 0, atk: 0, def: 3, trade: 0, hygiene: 5 },
  gp_apollodorus: { id: "gp_apollodorus", name: "Apollodore", food: 0, prod: 4, gold: 2, sci: 0, atk: 2, def: 2, trade: 0, hygiene: 4, canMergeArmy: true, army: { atk: 2, def: 3, mov: 0, hp: 15 } },
  gp_atlas: { id: "gp_atlas", name: "Atlas d'Atlantide", food: 0, prod: 4, gold: 4, sci: 4, atk: 0, def: 0, trade: 0, hygiene: 4, canMergeArmy: true, army: { atk: 4, def: 2, mov: 0, hp: 20 } },
  gp_era2: { id: "gp_era2", name: "Dédale, pionnier de l'ère", food: 0, prod: 3, gold: 1, sci: 2, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_era3: { id: "gp_era3", name: "Pythagore, pionnier de l'ère", food: 0, prod: 2, gold: 1, sci: 4, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_era4: { id: "gp_era4", name: "Strabon, pionnier de l'ère", food: 0, prod: 2, gold: 3, sci: 4, atk: 0, def: 0, trade: 2 },
  gp_rome_1: { id: "gp_rome_1", name: "Numa Pompilius", food: 0, prod: 3, gold: 0, sci: 0, atk: 1, def: 0, trade: 0, canMergeArmy: true, army: { atk: 2, def: 3, mov: 0, hp: 10 } },
  gp_rome_2: { id: "gp_rome_2", name: "Cincinnatus", food: 0, prod: 4, gold: 0, sci: 0, atk: 1, def: 0, trade: 0, canMergeArmy: true, army: { atk: 3, def: 2, mov: 1, hp: 0 } },
  gp_rome_3: { id: "gp_rome_3", name: "Scipion l'Africain", food: 0, prod: 5, gold: 0, sci: 0, atk: 2, def: 0, trade: 0, canMergeArmy: true, army: { atk: 4, def: 2, mov: 1, hp: 10 } },
  gp_rome_4: { id: "gp_rome_4", name: "Virgile", food: 0, prod: 6, gold: 0, sci: 0, atk: 2, def: 0, trade: 0 },
  gp_carthage_1: { id: "gp_carthage_1", name: "Magon le Navigateur", food: 0, prod: 0, gold: 3, sci: 0, atk: 0, def: 0, trade: 1, canMergeArmy: true, army: { atk: 2, def: 1, mov: 2, hp: 0 } },
  gp_carthage_2: { id: "gp_carthage_2", name: "Magon l'Agronome", food: 0, prod: 0, gold: 4, sci: 0, atk: 0, def: 0, trade: 2, hygiene: 3 },
  gp_carthage_3: { id: "gp_carthage_3", name: "Hamilcar Barca", food: 0, prod: 0, gold: 5, sci: 0, atk: 0, def: 0, trade: 2, canMergeArmy: true, army: { atk: 4, def: 1, mov: 1, hp: 10 } },
  gp_carthage_4: { id: "gp_carthage_4", name: "Hasdrubal", food: 0, prod: 0, gold: 6, sci: 0, atk: 0, def: 0, trade: 3, canMergeArmy: true, army: { atk: 3, def: 2, mov: 1, hp: 0 } },
  gp_gaul_1: { id: "gp_gaul_1", name: "Diviciacos", food: 2, prod: 0, gold: 0, sci: 0, atk: 1, def: 2, trade: 0, canMergeArmy: true, army: { atk: 2, def: 2, mov: 1, hp: 5 } },
  gp_gaul_2: { id: "gp_gaul_2", name: "Ambiorix", food: 3, prod: 0, gold: 0, sci: 0, atk: 1, def: 3, trade: 0, canMergeArmy: true, army: { atk: 3, def: 2, mov: 1, hp: 0 } },
  gp_gaul_3: { id: "gp_gaul_3", name: "Dumnorix", food: 4, prod: 0, gold: 0, sci: 0, atk: 1, def: 4, trade: 0, canMergeArmy: true, army: { atk: 3, def: 1, mov: 1, hp: 5 } },
  gp_gaul_4: { id: "gp_gaul_4", name: "Lucterius", food: 5, prod: 0, gold: 0, sci: 0, atk: 1, def: 5, trade: 0, canMergeArmy: true, army: { atk: 4, def: 0, mov: 0, hp: 20 } },
  gp_greece_1: { id: "gp_greece_1", name: "Hésiode", food: 1, prod: 0, gold: 1, sci: 1, atk: 0, def: 0, trade: 0 },
  gp_greece_2: { id: "gp_greece_2", name: "Sappho", food: 0, prod: 1, gold: 2, sci: 1, atk: 0, def: 0, trade: 0 },
  gp_greece_3: { id: "gp_greece_3", name: "Socrate", food: 0, prod: 1, gold: 2, sci: 2, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_greece_4: { id: "gp_greece_4", name: "Platon", food: 0, prod: 2, gold: 2, sci: 2, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_egypt_1: { id: "gp_egypt_1", name: "Imhotep", food: 3, prod: 0, gold: 1, sci: 0, atk: 0, def: 0, trade: 0, hygiene: 5 },
  gp_egypt_2: { id: "gp_egypt_2", name: "Néfertiti", food: 4, prod: 0, gold: 2, sci: 0, atk: 0, def: 0, trade: 0, canMergeArmy: true, army: { atk: 2, def: 2, mov: 0, hp: 10 } },
  gp_egypt_3: { id: "gp_egypt_3", name: "Manéthon", food: 5, prod: 0, gold: 2, sci: 0, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_egypt_4: { id: "gp_egypt_4", name: "Hypatie", food: 6, prod: 0, gold: 3, sci: 0, atk: 0, def: 0, trade: 0, hygiene: 4 },
  gp_persia_1: { id: "gp_persia_1", name: "Cyrus le Grand", food: 0, prod: 2, gold: 3, sci: 0, atk: 2, def: 1, trade: 2, hygiene: 0, canMergeArmy: true },
  gp_persia_2: { id: "gp_persia_2", name: "Darius Ier", food: 0, prod: 3, gold: 5, sci: 1, atk: 0, def: 0, trade: 3, hygiene: 1 },
  gp_persia_3: { id: "gp_persia_3", name: "Zarathoustra", food: 2, prod: 0, gold: 2, sci: 5, atk: 0, def: 0, trade: 0, hygiene: 3 },
  gp_persia_4: { id: "gp_persia_4", name: "Artémise", food: 0, prod: 2, gold: 3, sci: 2, atk: 2, def: 2, trade: 2, hygiene: 0, canMergeArmy: true },
  gp_macedon_1: { id: "gp_macedon_1", name: "Antipater", food: 0, prod: 3, gold: 2, sci: 0, atk: 1, def: 2, trade: 0, hygiene: 1, canMergeArmy: true },
  gp_macedon_2: { id: "gp_macedon_2", name: "Parménion", food: 0, prod: 2, gold: 2, sci: 0, atk: 3, def: 2, trade: 0, hygiene: 0, canMergeArmy: true },
  gp_macedon_3: { id: "gp_macedon_3", name: "Olympias", food: 2, prod: 1, gold: 4, sci: 1, atk: 0, def: 0, trade: 2, hygiene: 2 },
  gp_macedon_4: { id: "gp_macedon_4", name: "Lysimaque", food: 0, prod: 4, gold: 4, sci: 0, atk: 3, def: 2, trade: 1, hygiene: 0, canMergeArmy: true },
  gp_babylon_1: { id: "gp_babylon_1", name: "Nabopolassar", food: 2, prod: 3, gold: 2, sci: 0, atk: 1, def: 1, trade: 0, hygiene: 1, canMergeArmy: true },
  gp_babylon_2: { id: "gp_babylon_2", name: "Kidinnu", food: 1, prod: 0, gold: 2, sci: 2, atk: 0, def: 0, trade: 1, hygiene: 2 },
  gp_babylon_3: { id: "gp_babylon_3", name: "Bérose", food: 2, prod: 1, gold: 3, sci: 2, atk: 0, def: 0, trade: 1, hygiene: 2 },
  gp_babylon_4: { id: "gp_babylon_4", name: "Sémiramis", food: 4, prod: 3, gold: 4, sci: 1, atk: 0, def: 0, trade: 2, hygiene: 3 },
  gp_iberia_1: { id: "gp_iberia_1", name: "Argantonios", food: 1, prod: 2, gold: 5, sci: 0, atk: 0, def: 0, trade: 3, hygiene: 0 },
  gp_iberia_2: { id: "gp_iberia_2", name: "Mandonius", food: 0, prod: 2, gold: 2, sci: 0, atk: 2, def: 3, trade: 0, hygiene: 0, canMergeArmy: true },
  gp_iberia_3: { id: "gp_iberia_3", name: "Corocotta", food: 0, prod: 3, gold: 3, sci: 0, atk: 3, def: 2, trade: 0, hygiene: 0, canMergeArmy: true },
  gp_iberia_4: { id: "gp_iberia_4", name: "Dame d'Elche", food: 2, prod: 2, gold: 4, sci: 2, atk: 0, def: 0, trade: 2, hygiene: 3 },
  gp_scythia_1: { id: "gp_scythia_1", name: "Anacharsis", food: 1, prod: 1, gold: 2, sci: 2, atk: 0, def: 0, trade: 2, hygiene: 1 },
  gp_scythia_2: { id: "gp_scythia_2", name: "Idanthyrse", food: 1, prod: 2, gold: 2, sci: 0, atk: 3, def: 1, trade: 0, hygiene: 0, canMergeArmy: true },
  gp_scythia_3: { id: "gp_scythia_3", name: "Scylès", food: 2, prod: 1, gold: 5, sci: 1, atk: 0, def: 0, trade: 3, hygiene: 0 },
  gp_scythia_4: { id: "gp_scythia_4", name: "Tabiti", food: 4, prod: 2, gold: 4, sci: 0, atk: 0, def: 0, trade: 1, hygiene: 3 },
};

export const SPECS: Record<SpecId, { name: string; desc: string }> = {
  agri: { name: "Essor agricole", desc: "+15 % Nourriture dans toutes les villes" },
  build: { name: "Grands bâtisseurs", desc: "+15 % Production dans toutes les villes" },
  trade: { name: "Réseaux marchands", desc: "+20 % Or total" },
  learn: { name: "Académies savantes", desc: "+15 % Science totale" },
  war: { name: "Doctrine martiale", desc: "+1 ATT à toutes les unités militaires" },
  explore: { name: "Exploration & Logistique", desc: "+1 MOUV aux unités civiles et +1 vision aux unités" },
};

export const TECH_MAP: Record<string, TechDef> = Object.fromEntries(TECHS.map((t) => [t.id, t]));
export const CIV_IDS: CivId[] = ["rome", "carthage", "gaul", "greece", "egypt", "persia", "macedon", "babylon", "iberia", "scythia"];
export const MIN_CIV_COUNT = 2;
export const MAX_CIV_COUNT = CIV_IDS.length;
export const MAX_CIVS_BY_SIZE: Record<MapSize, number> = { tiny: 10, small: 10, normal: 10 };
// Indicatif seulement : 2 à 10 civilisations sont possibles sur toutes les tailles.
export const CONTESTED_CIVS_BY_SIZE: Record<MapSize, number> = { tiny: 6, small: 8, normal: 10 };
export function isContestedMap(count: number | undefined, mapSize: MapSize | undefined = "normal"): boolean {
  return (count ?? 6) > (CONTESTED_CIVS_BY_SIZE[mapSize ?? "normal"] ?? 10);
}
/** Réduction légère des barbares sur les cartes disputées. */
export function crowdedBarbFactor(count: number | undefined, mapSize: MapSize | undefined): number {
  const n = count ?? 6;
  if (!isContestedMap(n, mapSize)) return 1;
  return mapSize === "tiny" && n >= 9 ? 0.8 : 0.9;
}
function gameBarbCap(g: GameState, base: number, min: number): number {
  const cap = scaledCount(base, min);
  if (worldEra(g) >= 2 || isInvasion(g)) return cap;
  const f = crowdedBarbFactor(g.activeCivs?.length ?? g.civCount, g.mapSize);
  return f === 1 ? cap : Math.max(2, Math.round(cap * f));
}
export function clampCivCount(count: number | undefined, mapSize: MapSize = "normal", minRequired = MIN_CIV_COUNT): number {
  const maxForSize = Math.max(minRequired, MAX_CIVS_BY_SIZE[mapSize] ?? MAX_CIV_COUNT);
  const raw = Number.isFinite(count) ? Math.round(count as number) : 6;
  return Math.max(Math.max(MIN_CIV_COUNT, minRequired), Math.min(Math.min(MAX_CIV_COUNT, maxForSize), raw));
}
export function pickActiveCivs(required: CivId[], count: number, rng: () => number): CivId[] {
  const chosen: CivId[] = [];
  for (const c of required) if (CIV_IDS.includes(c) && !chosen.includes(c)) chosen.push(c);
  const pool = CIV_IDS.filter((c) => !chosen.includes(c));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  while (chosen.length < count && pool.length > 0) chosen.push(pool.shift()!);
  return chosen;
}
export const ALL_CIVS: CivId[] = [...CIV_IDS, "vandals"];
export const ERA_NAMES: Record<number, string> = { 1: "Ère I — Archaïque", 2: "Ère II — Classique", 3: "Ère III — République", 4: "Ère IV — Empire" };

// ─── HEX GEOMETRY (odd-r offset, pointy-top) ────────────────────────────────
export const idx = (q: number, r: number): number => r * MAP_W + q;
export const inBounds = (q: number, r: number): boolean => q >= 0 && q < MAP_W && r >= 0 && r < MAP_H;
export const wrapQ = (q: number, w = MAP_W): number => ((q % w) + w) % w;
export const wrappedDeltaQ = (q1: number, q2: number, wrap = MAP_WRAP_X, w = MAP_W): number => {
  let dq = q2 - q1;
  if (!wrap) return dq;
  if (dq > w / 2) dq -= w;
  else if (dq < -w / 2) dq += w;
  return dq;
};
export const worldWidthPx = (w = MAP_W): number => w * HEX_R * Math.sqrt(3);
export const hexToPixel = (q: number, r: number): [number, number] => {
  const x = HEX_R * Math.sqrt(3) * (q + 0.5 * (r & 1));
  const y = HEX_R * 1.5 * r;
  return [x, y];
};
const hexDistFlat = (q1: number, r1: number, q2: number, r2: number): number => {
  const x1 = q1 - ((r1 - (r1 & 1)) >> 1), z1 = r1, y1 = -x1 - z1;
  const x2 = q2 - ((r2 - (r2 & 1)) >> 1), z2 = r2, y2 = -x2 - z2;
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2));
};
export const hexDist = (q1: number, r1: number, q2: number, r2: number, wrap = MAP_WRAP_X, w = MAP_W): number => {
  const d0 = hexDistFlat(q1, r1, q2, r2);
  if (!wrap) return d0;
  const d1 = hexDistFlat(q1, r1, q2 + w, r2);
  const d2 = hexDistFlat(q1, r1, q2 - w, r2);
  return d0 <= d1 ? (d0 <= d2 ? d0 : d2) : (d1 <= d2 ? d1 : d2);
};
export const neighbors = (q: number, r: number, wrap = MAP_WRAP_X): [number, number][] => {
  const odd = r & 1;
  const d: [number, number][] = odd
    ? [[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]]
    : [[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]];
  const out: [number, number][] = [];
  for (const [dq, dr] of d) {
    const nr = r + dr;
    if (nr < 0 || nr >= MAP_H) continue;
    const nq = wrap ? wrapQ(q + dq) : q + dq;
    if (nq >= 0 && nq < MAP_W) out.push([nq, nr]);
  }
  return out;
};
export function forEachHexInRadius(
  cq: number,
  cr: number,
  radius: number,
  fn: (q: number, r: number, dist: number) => boolean | void,
  w = MAP_W,
  h = MAP_H,
  wrap = MAP_WRAP_X,
): void {
  const rMin = Math.max(0, cr - radius);
  const rMax = Math.min(h - 1, cr + radius);
  for (let r = rMin; r <= rMax; r++) {
    if (wrap) {
      if (radius * 2 + 1 <= w) {
        for (let dq = -radius; dq <= radius; dq++) {
          const q = wrapQ(cq + dq, w);
          const d = hexDist(cq, cr, q, r, true, w);
          if (d <= radius && fn(q, r, d) === false) return;
        }
      } else {
        for (let q = 0; q < w; q++) {
          const d = hexDist(cq, cr, q, r, true, w);
          if (d <= radius && fn(q, r, d) === false) return;
        }
      }
    } else {
      const qMin = Math.max(0, cq - radius);
      const qMax = Math.min(w - 1, cq + radius);
      for (let q = qMin; q <= qMax; q++) {
        const d = hexDist(cq, cr, q, r, false, w);
        if (d <= radius && fn(q, r, d) === false) return;
      }
    }
  }
}

// ─── MEDITERRANEAN MAP GENERATOR (56×36) ────────────────────────────────────
export function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function generateMap(seed = 753): Tile[] {
  const rng = seededRand(seed);
  const nx = (q: number) => q * 79 / Math.max(1, MAP_W - 1);
  const ny = (r: number) => r * 51 / Math.max(1, MAP_H - 1);
  const sx = (MAP_W - 1) / 79;
  const sy = (MAP_H - 1) / 51;
  const atl: [number, number][] = (() => {
    const q = Math.max(1, Math.min(MAP_W - 3, Math.round(2 * sx)));
    const r = Math.max(1, Math.min(MAP_H - 3, Math.round(31 * sy)));
    return [[q, r], [q + 1, r], [q, r + 1], [q + 1, r + 1]];
  })();
  const atlHere = (q: number, r: number) => atl.some(([a, b]) => a === q && b === r);
  const medStart = (cid: CivId): [number, number] => {
    const [q, r] = CIVS[cid].start;
    if (cid === "vandals") return [q, r];
    return [Math.max(1, Math.min(MAP_W - 2, Math.round(q * sx))), Math.max(1, Math.min(MAP_H - 2, Math.round(r * sy)))];
  };
  const inEllipse = (q: number, r: number, cx: number, cy: number, rx: number, ry: number, ang = 0): boolean => {
    const dx = q - cx, dy = r - cy, c = Math.cos(ang), s = Math.sin(ang);
    const x = dx * c + dy * s, y = -dx * s + dy * c;
    return (x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1;
  };
  const europe = (q: number, r: number): boolean => {
    if (q < 9) return false;
    if (r <= 2 && q >= 14) return true;
    return inEllipse(q,r,17,18,8,9,0.1) || inEllipse(q,r,28,9,12,9,-0.1) || inEllipse(q,r,41,7,11,6.5)
      || inEllipse(q,r,42,19,4.8,10,-0.42) || inEllipse(q,r,47,26,3,3,0.3) || inEllipse(q,r,42,31,3,1.8)
      || inEllipse(q,r,34,23,1.8,3.2) || inEllipse(q,r,34,17,1.3,2) || inEllipse(q,r,55,12,9,8,0.1)
      || inEllipse(q,r,58,25,5.2,6.5,-0.2) || inEllipse(q,r,62,34,3.5,1.2) || inEllipse(q,r,71,19,10,8)
      || inEllipse(q,r,64,13,4,2) || inEllipse(q,r,68,7,9,5,0.05) || (q >= 73 && r >= 19 && r <= 43);
  };
  const africa = (q: number, r: number): boolean => q >= 8 && ((r >= 38 && q <= 39) || inEllipse(q,r,35,36,5.5,4) || r >= 42 || inEllipse(q,r,70,43,7,5));
  const africaMask = Array.from({ length: MAP_W * MAP_H }, (_: unknown, i: number) => africa(nx(i % MAP_W), ny(Math.floor(i / MAP_W))));
  const landMask = Array.from({ length: MAP_W * MAP_H }, (_: unknown, i: number) => {
    const q = i % MAP_W, r = Math.floor(i / MAP_W);
    if (atlHere(q, r) || africaMask[i]) return true;
    if (!europe(nx(q), ny(r))) return false;
    if (q >= 73) return true; // seul passage terrestre : Anatolie, Levant, Sinaï
    for (let dr = -2; dr <= 2; dr++) for (let dq = -2; dq <= 2; dq++) {
      if (inBounds(q + dq, r + dr) && hexDist(q, r, q + dq, r + dr) <= 2 && africaMask[idx(q + dq, r + dr)]) return false;
    }
    return true;
  });
  const tiles: Tile[] = [];
  const riverSet = new Set<number>();
  const toX = (x: number): number => Math.round(9 + x * 70 / 55);
  const toY = (y: number): number => Math.round(y * 51 / 35);
  const addRiver = (pts: [number, number][]) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, ay] = [Math.round(toX(pts[k][0]) * sx), Math.round(toY(pts[k][1]) * sy)], [bx, by] = [Math.round(toX(pts[k + 1][0]) * sx), Math.round(toY(pts[k + 1][1]) * sy)];
      let x = ax, y = ay;
      riverSet.add(idx(x, y));
      for (let guard = 0; (x !== bx || y !== by) && guard < 100; guard++) {
        const next = neighbors(x, y).sort((a: [number, number], b: [number, number]) => Math.hypot(a[0] - bx, a[1] - by) - Math.hypot(b[0] - bx, b[1] - by))[0];
        if (!next) break;
        [x, y] = next;
        riverSet.add(idx(x, y));
      }
    }
  };
  // Pô, Tibre, Rhône, Nil
  addRiver([[22,8],[27,8]]);
  addRiver([[25,11],[26,13],[26,14],[25,15]]);
  addRiver([[16,3],[16,9]]);
  addRiver([[48,29],[48,35]]);

  for (let R = 0; R < MAP_H; R++) {
    for (let Q = 0; Q < MAP_W; Q++) {
      const i = idx(Q, R);
      const q = (nx(Q) - 9) * 55 / 70, r = ny(R) * 35 / 51;
      let terrain: TerrainId = "ocean";
      if (!landMask[i]) {
        const adjLand = neighbors(Q, R).some(([nq, nr]) => landMask[idx(nq, nr)]);
        terrain = adjLand ? "coast" : "ocean";
      } else if (atlHere(Q, R)) {
        terrain = "plains";
      } else {
        const n = rng();
        const isAlps = (r >= 5 && r <= 7 && q >= 19 && q <= 29) || (r >= 10 && r <= 12 && q >= 4 && q <= 12);
        const isApennines = q >= 25 && q <= 28 && r >= 11 && r <= 16 && n < 0.25;
        if (riverSet.has(i)) terrain = "river_valley";
        else if (isAlps && n < 0.65) terrain = "mountains";
        else if (isApennines) terrain = "hills";
        else if (africaMask[i] && r >= 29 && q >= 25 && q <= 45) terrain = n < 0.7 ? "desert" : "hills";
        else if (africaMask[i] && r >= 28 && q >= 46) terrain = Math.abs(q - 48) <= 1 ? "river_valley" : "desert";
        else if (r <= 11 && q <= 22) terrain = n < 0.45 ? "forest" : n < 0.7 ? "plains" : "hills";
        else if (q >= 35 && q <= 43 && r >= 14 && r <= 22) terrain = n < 0.45 ? "hills" : n < 0.75 ? "plains" : "forest";
        else if (n < 0.08) terrain = "marsh";
        else if (n < 0.26) terrain = "hills";
        else if (n < 0.46) terrain = "forest";
        else terrain = "plains";
      }
      tiles.push({ q: Q, r: R, terrain, river: riverSet.has(i) && landMask[i] });
    }
  }

  for (const cid of CIV_IDS) {
    const [sq, sr] = medStart(cid);
    tiles[idx(sq, sr)].terrain = cid === "egypt" || cid === "rome" ? "river_valley" : "plains";
    const nb = neighbors(sq, sr)[0];
    if (nb) {
      const t = tiles[idx(nb[0], nb[1])];
      if (TERRAINS[t.terrain].impassable) t.terrain = "plains";
    }
  }

  for (const t of tiles) {
    const v = rng();
    if (t.terrain === "coast" && v < 0.09) t.res = "fish";
    else if (t.terrain === "plains" || t.terrain === "river_valley") {
      if (v < 0.07) t.res = "wheat";
      else if (v < 0.11) t.res = "wine";
      else if (v < 0.14) t.res = "horses";
    } else if (t.terrain === "hills") {
      if (v < 0.11) t.res = "iron";
      else if (v < 0.17) t.res = "marble";
      else if (v < 0.21) t.res = "gold_ore";
    } else if (t.terrain === "forest" && v < 0.09) t.res = "timber";
  }

  atl.forEach(([q, r]: [number, number], k: number) => { tiles[idx(q, r)].poi = k === atl.length - 1 ? "atlantis" : k < 3 ? "ruin" : undefined; });
  const farFromSpawns = (q: number, r: number, minD = 4): boolean =>
    CIV_IDS.every((cid) => { const s = medStart(cid); return hexDist(q, r, s[0], s[1]) >= minD; });
  const place = (cands: Tile[], count: number, kind: "ruin" | "wreck" | "barb_camp") => {
    for (let k = 0; k < count && cands.length > 0; k++) {
      const j = Math.floor(rng() * cands.length);
      const pick = cands[j];
      cands[j] = cands[cands.length - 1];
      cands.pop();
      if (!pick.poi) pick.poi = kind;
    }
  };
  place(tiles.filter((t) => TERRAINS[t.terrain].water && (t.terrain === "coast" || (t.q + t.r) % 3 === 0) && farFromSpawns(t.q, t.r, 4)), scaledCount(22, 4), "wreck");

  const land = (t: Tile): boolean => !isAtlantis(t.q, t.r) && !TERRAINS[t.terrain].water && !TERRAINS[t.terrain].impassable;
  const camps: Tile[] = [];
  const campFree = (t: Tile, spacing: number): boolean =>
    land(t) && !t.poi && farFromSpawns(t.q, t.r, 5) && camps.every((c) => hexDist(c.q, c.r, t.q, t.r) >= spacing);
  const addCamp = (t: Tile) => { t.poi = "barb_camp"; camps.push(t); };

  // Trois campements accessibles par voie terrestre autour de chaque civilisation.
  for (const cid of CIV_IDS) {
    const [sq, sr] = medStart(cid);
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

  const spread = (count: number, kind: "ruin" | "barb_camp", allowed: (t: Tile) => boolean) => {
    const regions: Tile[][] = Array.from({ length: 40 }, () => []);
    for (const t of tiles) {
      if (!allowed(t)) continue;
      const cx = Math.min(7, Math.floor(t.q / 10)), cy = Math.min(4, Math.floor(t.r / 10.4));
      regions[cy * 8 + cx].push(t);
    }
    for (const region of regions) {
      for (let i = region.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [region[i], region[j]] = [region[j], region[i]];
      }
    }
    let placed = 0;
    while (placed < count) {
      const order = regions.map((_: Tile[], i: number) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      let any = false;
      for (const i of order) {
        if (placed >= count) break;
        const region = regions[i];
        while (region.length) {
          const t = region.pop()!;
          if (!allowed(t)) continue;
          if (kind === "barb_camp") addCamp(t); else t.poi = kind;
          placed++; any = true;
          break;
        }
      }
      if (!any) break;
    }
  };
  spread(scaledCount(39, 6) - camps.length, "barb_camp", (t) => campFree(t, 3));
  if (camps.length < scaledCount(39, 6)) spread(scaledCount(39, 6) - camps.length, "barb_camp", (t) => campFree(t, 1));
  // 82 ruines + les 3 ruines d'Atlantide = 85 (divisé par 2 en v12.1).
  spread(Math.round(scaledCount(82, 12) / 2), "ruin", (t) => land(t) && !t.poi && farFromSpawns(t.q, t.r, 3));
  return tiles;
}

// ─── GAME HELPERS ───────────────────────────────────────────────────────────
let uidCounter = 1;
const SESSION_UID_TAG = (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
  ? crypto.randomUUID().slice(0, 6)
  : Math.random().toString(36).slice(2, 8));
export const nextId = (p: string): string => `${p}_${SESSION_UID_TAG}_${uidCounter++}`;

export const factionColor = (id: FactionId): string => (id === "barbarian" ? "#7B241C" : CIVS[id].color);
export const factionName = (id: FactionId): string => (id === "barbarian" ? "Barbares" : CIVS[id].name);

export function eraTechCount(civ: CivState, era: number): number {
  return TECHS.filter((t) => t.era === era && civ.techs.includes(t.id)).length;
}
export function getCivEra(civ: CivState): 1 | 2 | 3 | 4 {
  let era: 1 | 2 | 3 | 4 = 1;
  while (era < 4 && eraTechCount(civ, era) >= 12) era = (era + 1) as 1 | 2 | 3 | 4;
  return era;
}
export function canResearch(civ: CivState, t: TechDef): boolean {
  return !civ.techs.includes(t.id) && t.era <= getCivEra(civ) && (t.requires ?? t.req).every((r) => civ.techs.includes(r));
}
export function nextResearch(civ: CivState): TechDef | undefined {
  return TECHS.find((t) => canResearch(civ, t));
}
export function greatPersonText(id: string): string {
  const p = GREAT_PEOPLE[id];
  if (!p) return "";
  return [p.food ? `+${p.food} Nourr` : "", p.prod ? `+${p.prod} Prod` : "", p.gold ? `+${p.gold} Or` : "", p.sci ? `+${p.sci} Sci` : "",
    p.atk ? `+${p.atk} ATT recrues` : "", p.def ? `+${p.def} DÉF ville` : "", p.trade ? `+${p.trade} richesse commerciale` : "", p.hygiene ? `+${p.hygiene} Hygiène` : ""].filter(Boolean).join(", ");
}
export function grantGreatPerson(g: GameState, cid: CivId, id: string, origin?: { q: number; r: number }): void {
  if (!GREAT_PEOPLE[id] || g.claimedGreatPeople.includes(id)) return;
  const civ = g.civs[cid];
  const anchor = origin ?? g.cities.find((c) => c.owner === cid && c.isCapital) ?? g.cities.find((c) => c.owner === cid) ?? g.units.find((u) => u.owner === cid);
  if (!anchor) return;
  let spot: [number, number] | null = null;
  for (let radius = 0; radius <= 4 && !spot; radius++) {
    forEachHexInRadius(anchor.q, anchor.r, radius, (q, r, d) => {
      if (d !== radius) return;
      const t = g.tiles[idx(q, r)];
      if (TERRAINS[t.terrain].water || TERRAINS[t.terrain].impassable) return;
      if (g.units.some((u) => u.q === q && u.r === r)) return;
      if (g.cities.some((c) => c.q === q && c.r === r && c.owner !== cid)) return;
      spot = [q, r];
      return false;
    }, g.w, g.h, !!g.wrapX);
  }
  if (!spot) spot = [anchor.q, anchor.r];
  const unit = createUnit("great_person", cid, spot[0], spot[1], civ);
  unit.greatPersonId = id;
  g.units.push(unit);
  civ.greatPeople = [...civ.greatPeople, id];
  g.claimedGreatPeople = [...g.claimedGreatPeople, id];
  if (cid === g.playerCiv) g.log.unshift(`⭐ Personnage illustre apparu sur la carte : ${GREAT_PEOPLE[id].name} (${greatPersonText(id)}).`);
}
export function syncEraRace(g: GameState): void {
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (!civ.alive) { civ.raceMod = 0; continue; }
    const era = getCivEra(civ);
    let mod = 0;
    for (const e of [2, 3, 4]) {
      const list = g.eraRace[e] ?? [];
      if (list.length >= 2 && era < e) mod = -0.1;
    }
    if (mod === 0 && era >= 2) {
      const list = g.eraRace[era] ?? [];
      if (list.length === 1 && list[0] === cid) mod = 0.1;
    }
    civ.raceMod = mod;
  }
}
export function syncEras(g: GameState): void {
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (!civ.alive) continue;
    const era = getCivEra(civ);
    for (let e = 2; e <= era; e++) {
      const list = g.eraRace[e] ?? [];
      if (list.includes(cid)) continue;
      g.eraRace = { ...g.eraRace, [e]: [...list, cid] };
      const rank = list.length + 1;
      if (rank === 1) grantGreatPerson(g, cid, `gp_era${e}`);
      for (const c of g.cities) {
        if (c.owner !== cid || c.prod?.kind !== "bldg") continue;
        const b = BUILDINGS[c.prod.id];
        if (b?.wonder === "national" && b.era && b.era < era) {
          const refund = Math.round(c.prod.progress * 1.5);
          civ.gold += refund;
          c.prod = null;
          if (cid === g.playerCiv) g.log.unshift(`⏳ ${b.name} a expiré au passage à l'Ère ${era} (+${refund} Or remboursés).`);
        }
      }
      if (cid !== g.playerCiv) civ.spec = civ.id === "vandals" || civ.id === "gaul" ? "war" : (["agri","build","trade","learn"] as SpecId[])[(e + cid.length) % 4];
      else civ.spec = undefined;
      if (civ.currentTech && !canResearch(civ, TECH_MAP[civ.currentTech])) civ.currentTech = nextResearch(civ)?.id ?? null;
      const msg = rank === 1
        ? `${CIVS[cid].name} atteint en premier l'Ère ${e} : Personnage illustre offert et +10 % Production jusqu'à l'arrivée d'une 2e civilisation.`
        : rank === 2
          ? `${CIVS[cid].name} atteint l'Ère ${e} en deuxième position. Le bonus +10 % s'annule ; les civilisations en retard subissent -10 % Production.`
          : `${CIVS[cid].name} atteint l'Ère ${e}.`;
      g.log.unshift(`⏳ ${msg}`);
      if (cid === g.playerCiv || rank <= 2) g.discovery = { title: `⏳ Changement d'ère — ${ERA_NAMES[e]}`, body: msg };
    }
  }
  syncEraRace(g);
}
export function recordFreeTech(g: GameState, cid: CivId, t: TechDef): void {
  if (!g.firstDiscovererByTech[t.id]) {
    g.firstDiscovererByTech[t.id] = cid;
    if (t.greatPersonId) grantGreatPerson(g, cid, t.greatPersonId);
  }
  syncEras(g);
}

export function raceLabel(civ: CivState): string {
  return civ.raceMod > 0 ? "👑 1er de l'ère : +10 % Prod" : civ.raceMod < 0 ? "⚠ Retard d'ère : -10 % Prod" : "";
}

export function canEnterTile(u: Unit, t: Tile, g: GameState): boolean {
  const ud = UNITS[u.type];
  const td = TERRAINS[t.terrain];
  if (td.impassable) return false;
  const civ = u.owner === "barbarian" ? null : g.civs[u.owner];
  const deep = !!civ && (civ.techs.includes("shipbuilding") || civ.techs.includes("navigation"));
  if (ud.naval) return t.terrain === "coast" || (t.terrain === "ocean" && deep);
  if (!td.water) return true;
  if (!civ) return false;
  return t.terrain === "coast" ? civ.techs.includes("sailing") || deep : deep;
}
export const XP_THRESHOLDS = [10, 30, 100] as const;

export function xpAttackBonus(xp: number): number {
  if (xp >= 100) return 3;
  if (xp >= 30) return 2;
  if (xp >= 10) return 1;
  return 0;
}

export function nextXpThreshold(xp: number): number | null {
  if (xp < 10) return 10;
  if (xp < 30) return 30;
  if (xp < 100) return 100;
  return null;
}

export function getUnitXp(u: Unit): number {
  if (typeof u.xp === "number" && Number.isFinite(u.xp)) return Math.max(0, u.xp);
  return Math.max(0, (u.kills ?? 0) * 5);
}

export function unitXpBonus(u: Unit): { title: string; stars: number; atk: number; def: number; hp: number; xp: number; nextXp: number | null } {
  const xp = getUnitXp(u);
  const atk = xpAttackBonus(xp);
  const nextXp = nextXpThreshold(xp);
  if (atk >= 3) return { title: "Héros", stars: 3, atk: 3, def: 3, hp: 8, xp, nextXp };
  if (atk >= 2) return { title: "Vétéran d'élite", stars: 2, atk: 2, def: 2, hp: 5, xp, nextXp };
  if (atk >= 1) return { title: "Élite", stars: 1, atk: 1, def: 1, hp: 3, xp, nextXp };
  return { title: "", stars: 0, atk: 0, def: 0, hp: 0, xp, nextXp };
}

export const isDiscoverer = (u: Unit): boolean => (u.ruinsFound ?? 0) >= 3;

export function awardUnitXp(u: Unit, amount: number, g?: GameState): { prevBonus: number; nextBonus: number; xp: number; promoted: boolean } {
  if (u.owner === "barbarian" && u.type === "barb_warrior") return { prevBonus: 0, nextBonus: 0, xp: 0, promoted: false };
  const prevXp = unitXpBonus(u);
  u.xp = getUnitXp(u) + Math.max(0, amount);
  const nextXp = unitXpBonus(u);
  const promoted = nextXp.atk > prevXp.atk;
  if (promoted) {
    const hpGain = nextXp.hp - prevXp.hp;
    u.maxHp += hpGain;
    u.hp = Math.min(u.maxHp, u.hp + hpGain + 2);
    if (g && u.owner === g.playerCiv) {
      g.log.unshift(`⭐ Promotion (${nextXp.xp} XP) : ${UNITS[u.type].name} devient ${nextXp.title} (+${nextXp.atk} ATT, +${nextXp.def} DÉF, +${nextXp.hp} PV max) !`);
    }
  }
  return { prevBonus: prevXp.atk, nextBonus: nextXp.atk, xp: nextXp.xp, promoted };
}

export function awardKillXp(u: Unit, g: GameState): void {
  u.kills = (u.kills ?? 0) + 1;
  awardUnitXp(u, 5, g);
}

export function getUpgradeTarget(u: Unit, civ: CivState): string | null {
  if (u.owner === "barbarian") return null;
  const cid = u.owner;
  let cur = UNITS[u.type];
  if (!cur || cur.barbarianOnly) return null;
  let best: string | null = null;
  const seen = new Set<string>([u.type]);
  while (cur?.upgradeTo && !seen.has(cur.upgradeTo)) {
    seen.add(cur.upgradeTo);
    let nextId = cur.upgradeTo;
    // If this civ has a unique unit replacing nextId and its tech is unlocked, upgrade into the unique unit
    const uniq = Object.values(UNITS).find((x) => x.civ === cid && x.replaces === nextId && canCivBuildUnit(civ, x.id, undefined, true));
    if (uniq) nextId = uniq.id;
    const nextDef = UNITS[nextId];
    if (!nextDef || nextDef.barbarianOnly) break;
    if (canCivBuildUnit(civ, nextId, undefined, true)) {
      best = nextId;
      cur = nextDef;
    } else {
      break;
    }
  }
  return best;
}

export function cityWealth(city: City, tiles: Tile[]): number {
  let w = 1 + Math.floor(city.pop / 2);
  for (const id of city.greatPeople ?? []) w += GREAT_PEOPLE[id]?.trade ?? 0;
  for (const id of city.buildings) w += BUILDINGS[id]?.trade ?? 0;
  for (const ti of city.ownedTiles) {
    const t = tiles[ti];
    if (!t?.res) continue;
    w += t.imp === RESOURCES[t.res].imp ? 3 : 1;
  }
  return w;
}

export interface TradeRouteInfo { a: City; b: City; international: boolean; wealthA: number; wealthB: number; gold: number; }

export function computeTradeRoutes(g: GameState, civId: CivId): { routes: TradeRouteInfo[]; totalGold: number } {
  const civ = g.civs[civId];
  if (!civ.techs.includes("trade_routes")) return { routes: [], totalGold: 0 };
  const myCities = g.cities.filter((c) => c.owner === civId);
  const cityByIdx = new Map<number, City>();
  for (const c of g.cities) cityByIdx.set(idx(c.q, c.r), c);
  const seenPairs = new Set<string>();
  const routes: TradeRouteInfo[] = [];

  for (const startCity of myCities) {
    const startIdx = idx(startCity.q, startCity.r);
    const visited = new Set<number>([startIdx]);
    const queue: number[] = [startIdx];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const cq = cur % MAP_W, cr = Math.floor(cur / MAP_W);
      for (const [nq, nr] of neighbors(cq, cr)) {
        const ni = idx(nq, nr);
        if (visited.has(ni)) continue;
        const nt = g.tiles[ni];
        if (!nt.road && !nt.cityId) continue;
        if (nt.owner && nt.owner !== civId && civ.diplo[nt.owner].status === "war") continue;
        visited.add(ni);
        queue.push(ni);
        const dest = cityByIdx.get(ni);
        if (dest && dest.id !== startCity.id) {
          const allowed = dest.owner === civId || (civ.diplo[dest.owner].status !== "war" && !!civ.diplo[dest.owner].roadAccess);
          if (!allowed) continue;
          const key = startCity.id < dest.id ? `${startCity.id}|${dest.id}` : `${dest.id}|${startCity.id}`;
          if (seenPairs.has(key)) continue;
          seenPairs.add(key);
          const wealthA = cityWealth(startCity, g.tiles);
          const wealthB = cityWealth(dest, g.tiles);
          const international = dest.owner !== civId;
          const openBonus = international && hasTreaty(g, civId, dest.owner, "open_borders") ? 1.15 : 1;
          const embargoMult = international && (hasActiveResolution(g, "embargo", civId) || hasActiveResolution(g, "embargo", dest.owner)) ? 0.5 : 1;
          const congressTradeMult = (hasActiveResolution(g, "trade_tax") ? 1.25 : 1) * (international && hasActiveResolution(g, "open_seas") ? 1.15 : 1) * embargoMult;
          const baseGold = (civId === "persia" ? 2 : 0) + Math.round((2 + wealthA + wealthB) * (international ? 1.5 : 1) * openBonus * congressTradeMult * (civ.spec === "trade" ? 1.2 : 1));
            const gold = fb(civ, "trade") ? baseGold + Math.max(1, Math.round(baseGold * fb(civ, "trade") / 100)) : baseGold;
          routes.push({ a: startCity, b: dest, international, wealthA, wealthB, gold });
        }
      }
    }
  }
  return { routes, totalGold: routes.reduce((s, r) => s + r.gold, 0) };
}

export function cityScienceBreakdown(city: City, tiles: Tile[], civ: CivState): { base: number; tiles: number; buildings: number; specialists: number; bonuses: number; total: number } {
  const base = 2;
  let tileSci = tileYields(tiles[idx(city.q, city.r)], civ)[3];
  if (city.ownedTiles.some((ti) => tiles[ti]?.naturalWonder === "plitvice")) tileSci += 1;
  const worked = effectiveWorkedTiles(city, tiles);
  for (const ti of worked) tileSci += tileYields(tiles[ti], civ)[3];
  const specialists = Math.max(0, city.pop - worked.length);
  let bldgSci = 0;
  for (const bid of city.buildings) bldgSci += BUILDINGS[bid]?.sci ?? 0;
  let bonuses = 0;
  if (civ.techs.includes("philosophy")) bonuses += 2;
  if (civ.leaderId === "cleopatra" && city.isCapital) bonuses += 2;
  for (const id of city.greatPeople ?? []) bonuses += GREAT_PEOPLE[id]?.sci ?? 0;
  for (const id of civ.techs) bonuses += TECH_MAP[id]?.bonus?.[3] ?? 0;
  const rawTotal = base + tileSci + specialists + bldgSci + bonuses;
  const total = cityYields(city, tiles, civ).sci;
  return { base, tiles: tileSci, buildings: bldgSci, specialists, bonuses: bonuses + (total - rawTotal), total };
}

export function formatYear(turn: number): string {
  const y = -753 + (turn - 1); // 1 an par tour, environ 120 tours par ère
  return y < 0 ? `${-y} av. J.-C.` : `${y + 1} ap. J.-C.`;
}

export const NATURAL_WONDER_MAX_CITIZENS = 2;

export function tileCitizenCapacity(tile: Tile | undefined): number {
  return tile?.naturalWonder && NATURAL_WONDERS[tile.naturalWonder] ? NATURAL_WONDER_MAX_CITIZENS : 1;
}

export function citizensOnTile(city: Pick<City, "workedTiles">, ti: number): number {
  let n = 0;
  for (const x of city.workedTiles) if (x === ti) n++;
  return n;
}

/** 36 cases, plus un citoyen supplémentaire pour chaque merveille naturelle possédée. */
export function cityWorkLimit(city: Pick<City, "pop" | "ownedTiles">, tiles: Tile[]): number {
  if (city.pop <= CITY_TILE_LIMIT) return Math.min(CITY_TILE_LIMIT, city.pop);
  let extra = 0;
  for (const ti of city.ownedTiles) if (tileCitizenCapacity(tiles[ti]) === 2) extra++;
  return Math.min(CITY_TILE_LIMIT + extra, city.pop);
}

export function cityCanWorkNaturalWonder(city: Pick<City, "ownedTiles" | "owner">, tiles: Tile[], ti: number): boolean {
  const t = tiles[ti];
  return !!t && city.ownedTiles.includes(ti) && (!t.owner || t.owner === city.owner);
}

export function effectiveWorkedTiles(city: City, tiles: Tile[]): number[] {
  const limit = cityWorkLimit(city, tiles);
  if (!city.workedTiles.some((ti) => !!tiles[ti]?.naturalWonder)) return city.workedTiles.slice(0, limit);
  const out: number[] = [];
  const counts = new Map<number, number>();
  for (const ti of city.workedTiles) {
    if (out.length >= limit) break;
    if (tiles[ti]?.naturalWonder) {
      if (!cityCanWorkNaturalWonder(city, tiles, ti)) continue;
      const n = counts.get(ti) ?? 0;
      if (n >= tileCitizenCapacity(tiles[ti])) continue;
      counts.set(ti, n + 1);
    }
    out.push(ti);
  }
  return out;
}

/** Conserve les affectations existantes des anciennes sauvegardes et retire seulement les affectations invalides. */
export function normalizeNaturalWonderCitizens(g: GameState): void {
  const claims = new Map<number, City>();
  for (const c of g.cities) for (const ti of c.ownedTiles) {
    if (!g.tiles[ti]?.naturalWonder) continue;
    const prev = claims.get(ti);
    if (!prev || (prev.owner !== g.tiles[ti].owner && c.owner === g.tiles[ti].owner)) claims.set(ti, c);
  }
  for (const c of g.cities) {
    const counts = new Map<number, number>();
    const next: number[] = [];
    for (const ti of c.workedTiles) {
      const t = g.tiles[ti];
      const n = counts.get(ti) ?? 0;
      if (t?.naturalWonder) {
        if (n >= NATURAL_WONDER_MAX_CITIZENS || !cityCanWorkNaturalWonder(c, g.tiles, ti) || claims.get(ti)?.id !== c.id) continue;
      } else if (n >= 1) continue;
      counts.set(ti, n + 1);
      next.push(ti);
    }
    const limited = c.workedTiles.some((ti) => !!g.tiles[ti]?.naturalWonder) ? next.slice(0, Math.max(0, cityWorkLimit(c, g.tiles))) : next;
    if (limited.length !== c.workedTiles.length) c.workedTiles = limited;
  }
}

export function toggleCityCitizen(g: Pick<GameState, "cities" | "tiles">, c: City, ti: number): City {
  const t = g.tiles[ti];
  const limit = cityWorkLimit(c, g.tiles);
  const count = citizensOnTile(c, ti);
  if (tileCitizenCapacity(t) === 2) {
    if (!c.ownedTiles.includes(ti) || (t.owner && t.owner !== c.owner)) return c;
    if (g.cities.some((o) => o.id !== c.id && (o.ownedTiles.includes(ti) || o.workedTiles.includes(ti)))) return c;
    if (count >= NATURAL_WONDER_MAX_CITIZENS) return { ...c, workedTiles: c.workedTiles.filter((x) => x !== ti) };
    if (c.workedTiles.length < limit) return { ...c, workedTiles: [...c.workedTiles, ti] };
    if (limit <= 0) return c;
    let k = c.workedTiles.findIndex((x) => x !== ti && !g.tiles[x]?.naturalWonder);
    if (k < 0) k = c.workedTiles.findIndex((x) => x !== ti);
    if (k < 0) return c;
    const next = [...c.workedTiles];
    next.splice(k, 1);
    next.push(ti);
    return { ...c, workedTiles: next };
  }
  const next = count > 0 ? c.workedTiles.filter((x) => x !== ti)
    : c.workedTiles.length < limit ? [...c.workedTiles, ti]
    : limit > 0 ? [...c.workedTiles.slice(1), ti] : c.workedTiles;
  return { ...c, workedTiles: next };
}

export function tileYields(tile: Tile, civState?: CivState): [number, number, number, number] {
  // Rendement brut fixe de la merveille : le terrain, les aménagements et les ressources ne s'y ajoutent pas.
  if (tile.naturalWonder && NATURAL_WONDERS[tile.naturalWonder]) return [...NATURAL_WONDERS[tile.naturalWonder].yields];
  const td = TERRAINS[tile.terrain];
  let f = td.food, p = td.prod, g = td.gold, s = 0;
  if (civState?.leaderId === "ramses" && tile.terrain === "river_valley") f += 1;
  if (tile.imp) {
    const imp = IMPROVEMENTS[tile.imp];
    f += imp.yields[0]; p += imp.yields[1]; g += imp.yields[2];
  }
  if (tile.naturalWonder && NATURAL_WONDERS[tile.naturalWonder]) {
    const nw = NATURAL_WONDERS[tile.naturalWonder].yields;
    f += nw[0]; p += nw[1]; g += nw[2]; s += nw[3];
  }
  if (tile.res) {
    const r = RESOURCES[tile.res];
    const bonus = tile.imp === r.imp ? r.full : r.raw;
    f += bonus[0]; p += bonus[1]; g += bonus[2]; s += bonus[3];
  }
  if (tile.atlantis) { f += ATLANTIS_BONUS[0]; p += ATLANTIS_BONUS[1]; g += ATLANTIS_BONUS[2]; s += ATLANTIS_BONUS[3]; }
  return [f, p, g, s];
}

export function isCityCoastal(city: City, tiles: Tile[]): boolean {
  return neighbors(city.q, city.r).some(([nq, nr]) => TERRAINS[tiles[idx(nq, nr)].terrain].water);
}

export function cityYields(city: City, tiles: Tile[], civ: CivState, g?: GameState): { food: number; prod: number; gold: number; sci: number; def: number; specialists: number } {
  let food = 2, prod = 2, gold = 2, sci = 2, def = 4 + Math.floor(city.pop / 2);
  // Center tile always worked
  const cY = tileYields(tiles[idx(city.q, city.r)], civ);
  food += cY[0]; prod += cY[1]; gold += cY[2]; sci += cY[3];
  // Worked tiles (max 12)
  const worked = effectiveWorkedTiles(city, tiles);
  for (const ti of worked) {
    const y = tileYields(tiles[ti], civ);
    food += y[0]; prod += y[1]; gold += y[2]; sci += y[3];
  }
  // Specialists for pop > worked.length (including pop > 36)
  const specialists = Math.max(0, city.pop - worked.length);
  gold += specialists; sci += specialists;

  // Palais de la capitale
  if (city.isCapital) gold += PALACE_GOLD;

  // Buildings
  for (const bid of city.buildings) {
    const b = BUILDINGS[bid];
    if (!b) continue;
    food += b.food ?? 0; prod += b.prod ?? 0; gold += b.gold ?? 0; sci += b.sci ?? 0; def += b.def ?? 0;
  }
  for (const id of city.greatPeople ?? []) {
    const p = GREAT_PEOPLE[id];
    if (p) { food += p.food; prod += p.prod; gold += p.gold; sci += p.sci; def += p.def; }
  }
  for (const id of civ.techs) {
    const b = TECH_MAP[id]?.bonus;
    if (b) { food += b[0]; prod += b[1]; gold += b[2]; sci += b[3]; }
  }
  // Tech bonuses
  if (civ.techs.includes("pottery") && city.isCapital) food += 1;
  if (civ.techs.includes("philosophy")) sci += 2;
  if (civ.techs.includes("currency")) gold += 2;
  if (civ.techs.includes("fortification")) def += 3;
  // Leader bonuses
  if (civ.leaderId === "augustus" || civ.leaderId === "darius") gold += 2;
  if (civ.leaderId === "dido") {
    if (isCityCoastal(city, tiles)) gold += 3;
    if (city.buildings.includes("market") || city.buildings.includes("cothon") || city.buildings.includes("harbor")) gold += 2;
  }
  if (civ.leaderId === "pericles") { gold += 1; }
  if (civ.leaderId === "hammurabi" && city.isCapital) { gold += 1; }
  if (civ.leaderId === "nebuchadnezzar") { def += 2; }
  if (civ.leaderId === "indibilis") {
    prod += 1;
    for (const ti of city.workedTiles) {
      const imp = tiles[ti]?.imp;
      if (imp === "mine" || imp === "quarry") gold += 2;
    }
  }
  if (civ.leaderId === "ateas") {
    for (const ti of city.workedTiles) {
      if (tiles[ti]?.imp === "pasture") { food += 1; gold += 1; }
    }
  }
  if (civ.leaderId === "cleopatra") {
    if (city.isCapital) sci += 2;
    if (city.buildings.includes("market") || city.buildings.includes("forum")) gold += 3;
  }
  if (civ.techs.includes("administration")) { gold = Math.round(gold * 1.2); prod = Math.round(prod * 1.2); }
  if (civ.techs.includes("imperialism")) sci = Math.round(sci * 1.2);
  if (civ.spec === "agri") food = Math.round(food * 1.15);
  if (civ.spec === "trade") gold = Math.round(gold * 1.2);
  if (civ.spec === "learn") sci = Math.round(sci * 1.15);
  {
    const mood = cityMood(city, tiles, g);
    if (mood.yieldMult !== 1) {
      prod = Math.max(1, Math.round(prod * mood.yieldMult));
      sci = Math.max(0, Math.round(sci * mood.yieldMult));
    }
  }
  if (civ.eventBuffs?.length) {
    food = Math.max(0, Math.round(food * civBuffMultiplier(civ, "food")));
    prod = Math.max(1, Math.round(prod * civBuffMultiplier(civ, "prod")));
    gold = Math.max(0, Math.round(gold * civBuffMultiplier(civ, "gold")));
    sci = Math.max(0, Math.round(sci * civBuffMultiplier(civ, "sci")));
  }
  if (g) {
    if (!isHumanCiv(g, city.owner) && city.owner !== "vandals") {
      const db = aiDifficultyBonus(g);
      prod = Math.max(1, Math.round(prod * db.prod));
      sci = Math.max(1, Math.round(sci * db.sci));
      gold = Math.max(0, Math.round(gold * db.gold));
    }
    if (hasActiveResolution(g, "sci_festival")) sci = Math.round(sci * 1.2);
    if (hasActiveResolution(g, "wonder_protection") && city.prod?.kind === "bldg" && BUILDINGS[city.prod.id]?.wonder) prod = Math.round(prod * 1.25);
    if (hasActiveResolution(g, "peace_dividend") && !CIV_IDS.some((o) => o !== city.owner && civ.diplo[o]?.status === "war")) {
      food = Math.round(food * 1.15);
      gold = Math.round(gold * 1.1);
    }
    if (hasActiveResolution(g, "sanction_traitor", city.owner)) gold = Math.round(gold * 0.75);
    if (hasActiveResolution(g, "open_seas") && neighbors(city.q, city.r).some(([nq, nr]) => TERRAINS[tiles[idx(nq, nr)]?.terrain]?.water)) gold += 1;
  }
  const prodMod = (civ.spec === "build" ? 1.15 : 1) * (1 + (civ.raceMod ?? 0));
  if (prodMod !== 1) prod = Math.max(1, Math.round(prod * prodMod));
  if (civ.founder) {
    const apply = (v: number, flat: FounderEffect, pct: FounderEffect): number => {
      const base = v + fb(civ, flat);
      const p = fb(civ, pct);
      return p ? base + Math.sign(base) * Math.max(base !== 0 ? 1 : 0, Math.round(Math.abs(base) * p / 100)) : base;
    };
    food = apply(food, "food", "foodPct");
    prod = apply(prod, "prod", "prodPct");
    gold = apply(gold, "gold", "goldPct");
    sci = apply(sci, "sci", "sciPct");
    def += fb(civ, "cityDef");
  }
  const activeLocal = (id: NaturalWonderId): boolean => city.ownedTiles.some((ti) => tiles[ti]?.naturalWonder === id);
  if (civ.naturalBonuses?.length) {
    if (civHasNaturalWonder(civ, "olympus")) sci += Math.max(1, Math.round(sci * 0.10));
    if (civHasNaturalWonder(civ, "nile")) food += Math.max(1, Math.round(food * 0.10));
    if (civHasNaturalWonder(civ, "blue_grotto")) gold += Math.max(1, Math.round(gold * 0.10));
    if (civHasNaturalWonder(civ, "atlas")) prod += Math.max(1, Math.round(prod * 0.10));
    if (civHasNaturalWonder(civ, "meteora")) def += 4;
  }
  if (city.ownedTiles.length && activeLocal("plitvice")) { gold += 2; sci += 1; }
  if (city.catastrophe) {
    food = Math.max(0, food - city.catastrophe.food);
    prod = Math.max(1, prod - city.catastrophe.prod);
    gold = Math.max(0, gold - city.catastrophe.gold);
  }
  return { food, prod, gold, sci, def, specialists };
}

// V9 : bâtiments +50 %, merveilles +60 % par rapport à la v8.
for (const b of Object.values(BUILDINGS)) {
  b.cost = Math.round(b.cost * (b.wonder ? 1.6 : 1.5));
  // V11 : coût de toutes les Merveilles doublé.
  if (b.wonder) b.cost *= 2;
}


// ─── V11 : NOUVEAUX BÂTIMENTS ──────────────────────────────────────────────
export const V11_BUILDINGS: BldgDef[] = [
  {"id":"school","name":"École","icon":"📖","era":1,"tech":"oral","cost":30,"sci":2,"desc":"+2 Science/tour","v11":true,"upkeep":1},
  {"id":"trading_post","name":"Comptoir","icon":"🪙","era":1,"tech":"roads","cost":30,"gold":3,"trade":1,"desc":"+3 Or/tour, +1 richesse commerciale","v11":true,"upkeep":1},
  {"id":"tribunal","name":"Tribunal","icon":"⚖","era":1,"tech":"rituals","cost":30,"def":1,"loyaltyLoss":2,"desc":"+1 DÉF ville, perte de loyauté réduite de 2 % par tour","v11":true,"upkeep":1},
  {"id":"weaving_house","name":"Atelier de tissage","icon":"🧵","era":1,"tech":"weaving","cost":30,"prod":2,"gold":2,"desc":"+2 Prod, +2 Or/tour","v11":true,"upkeep":1},
  {"id":"lighthouse","name":"Phare","icon":"🗼","era":1,"tech":"sailing","cost":30,"gold":3,"trade":2,"coastal":true,"vision":2,"desc":"+3 Or/tour, +2 richesse commerciale, vision de la ville +2 cases","v11":true,"upkeep":1},
  {"id":"water_mill","name":"Moulin à eau","icon":"🌊","era":1,"tech":"agriculture","cost":30,"food":2,"prod":2,"geo":"river","desc":"+2 Nourriture, +2 Prod/tour","v11":true,"upkeep":1},
  {"id":"royal_stables","name":"Écuries royales","icon":"🐎","era":1,"tech":"husbandry","cost":30,"prod":2,"geo":"horses","desc":"+2 Prod ; Cavalerie et Chars recrutés ici : +1 ATT, +1 MOUV et +1 victoire d'XP","v11":true,"upkeep":1},
  {"id":"marble_workshop","name":"Atelier de marbre","icon":"🗿","era":1,"tech":"mining","cost":30,"prod":1,"geo":"marble","desc":"+1 Prod, +25 % de Production sur les bâtiments et Merveilles de cette ville","v11":true,"upkeep":1},
  {"id":"windmill","name":"Moulin à vent","icon":"🌬","era":2,"tech":"wheel","cost":38,"food":3,"requiresBldg":"granary","desc":"+3 Nourriture/tour","v11":true,"upkeep":1},
  {"id":"scriptorium","name":"Scriptorium","icon":"📜","era":2,"tech":"writing","cost":38,"sci":3,"requiresBldg":"library","desc":"+3 Science/tour","v11":true,"upkeep":1},
  {"id":"watchtowers","name":"Tours de guet","icon":"🏹","era":2,"tech":"masonry","cost":38,"def":3,"requiresBldg":"walls","vision":1,"desc":"+3 DÉF ville, vision de la ville +1 case","v11":true,"upkeep":1},
  {"id":"praetorium","name":"Prétoire","icon":"🛡","era":2,"tech":"law","cost":38,"def":2,"loyaltyLoss":2,"requiresBldg":"tribunal","desc":"+2 DÉF ville, perte de loyauté réduite de 2 % par tour","v11":true,"upkeep":1},
  {"id":"shipyard","name":"Chantier naval","icon":"⚓","era":2,"tech":"shipbuilding","cost":38,"prod":3,"coastal":true,"desc":"+3 Prod ; navires recrutés ici : +3 victoires d'XP","v11":true,"upkeep":1},
  {"id":"wine_press","name":"Pressoir impérial","icon":"🍇","era":2,"tech":"irrigation","cost":38,"gold":4,"geo":"wine","loyaltyLoss":2,"loyaltyGain":5,"desc":"+4 Or/tour, perte de loyauté -2 %/tour, récupération de loyauté +5 %/tour","v11":true,"upkeep":1},
  {"id":"granary_2","name":"Grenier II","icon":"🌾","era":2,"tech":"irrigation","cost":38,"food":2,"requiresBldg":"granary","level":2,"upgradeOf":"granary","upkeep":2,"desc":"+2 Nourriture/tour supplémentaires","v11":true},
  {"id":"barracks_2","name":"Caserne II","icon":"⚔","era":2,"tech":"drill","cost":38,"prod":1,"def":2,"requiresBldg":"barracks","level":2,"upgradeOf":"barracks","upkeep":2,"desc":"+1 Prod, +2 DÉF ; recrues +1 ATT et +2 PV ; entretien militaire -5 % supplémentaires","v11":true},
  {"id":"imperial_warehouses","name":"Entrepôts impériaux","icon":"🏚","era":3,"tech":"agriculture2","cost":46,"food":4,"requiresBldg":"windmill","desc":"+4 Nourriture/tour","v11":true,"upkeep":2},
  {"id":"foundry","name":"Fonderie","icon":"🔥","era":3,"tech":"engineering","cost":46,"prod":4,"requiresBldg":"forge","desc":"+4 Prod/tour","v11":true,"upkeep":2},
  {"id":"observatory","name":"Observatoire","icon":"🔭","era":3,"tech":"mathematics","cost":46,"sci":4,"requiresBldg":"scriptorium","vision":1,"desc":"+4 Science/tour, vision de la ville +1 case","v11":true,"upkeep":2},
  {"id":"citadel","name":"Citadelle","icon":"🏰","era":3,"tech":"siege","cost":46,"def":5,"requiresBldg":"watchtowers","bonusHp":8,"desc":"+5 DÉF ville, +8 PV max à la ville","v11":true,"upkeep":2},
  {"id":"exchange","name":"Bourse / Banque antique","icon":"🏦","era":3,"tech":"banking","cost":46,"gold":6,"trade":2,"requiresBldg":"trading_post","desc":"+6 Or/tour, +2 richesse commerciale","v11":true,"upkeep":2},
  {"id":"iron_foundry","name":"Fonderie de fer","icon":"⚒","era":3,"tech":"iron","cost":46,"prod":3,"geo":"iron","desc":"+3 Prod ; unités de mêlée recrutées ici : +2 ATT","v11":true,"upkeep":2},
  {"id":"market_2","name":"Marché II","icon":"⚖","era":3,"tech":"currency","cost":46,"gold":4,"requiresBldg":"market","level":2,"upgradeOf":"market","upkeep":2,"desc":"+4 Or/tour supplémentaires","v11":true},
  {"id":"library_2","name":"Bibliothèque II","icon":"📚","era":3,"tech":"philosophy","cost":46,"sci":3,"requiresBldg":"library","level":2,"upgradeOf":"library","upkeep":2,"desc":"+3 Science/tour supplémentaires","v11":true},
  {"id":"annona","name":"Réserves annonaires","icon":"🌾","era":4,"tech":"census","cost":54,"food":5,"hygiene":1,"requiresBldg":"imperial_warehouses","desc":"+5 Nourriture/tour, +1 Hygiène","v11":true,"upkeep":3},
  {"id":"imperial_arsenal","name":"Arsenal impérial","icon":"🗡","era":4,"tech":"metallurgy","cost":54,"prod":5,"requiresBldg":"foundry","desc":"+5 Prod ; unités militaires recrutées ici : +1 ATT et +2 PV max","v11":true,"upkeep":3},
  {"id":"ancient_university","name":"Université antique","icon":"🎓","era":4,"tech":"administration","cost":54,"sci":6,"requiresBldg":"observatory","desc":"+6 Science/tour","v11":true,"upkeep":3},
  {"id":"governor_palace","name":"Palais du gouverneur","icon":"🏛","era":4,"tech":"jurisprudence","cost":54,"def":3,"gold":4,"loyaltyLoss":2,"requiresBldg":"praetorium","desc":"+3 DÉF, +4 Or/tour, perte de loyauté réduite de 2 % par tour","v11":true,"upkeep":3},
  {"id":"chamber_commerce","name":"Chambre de commerce","icon":"💰","era":4,"tech":"geography","cost":54,"gold":8,"trade":3,"requiresBldg":"exchange","desc":"+8 Or/tour, +3 richesse commerciale","v11":true,"upkeep":3},
  {"id":"granary_3","name":"Grenier III","icon":"🌾","era":4,"tech":"concrete","cost":54,"food":3,"requiresBldg":"granary_2","level":3,"upgradeOf":"granary","upkeep":3,"desc":"+3 Nourriture/tour supplémentaires","v11":true},
  {"id":"barracks_3","name":"Caserne III","icon":"⚔","era":4,"tech":"tactics","cost":54,"prod":2,"def":2,"requiresBldg":"barracks_2","level":3,"upgradeOf":"barracks","upkeep":3,"desc":"+2 Prod, +2 DÉF ; recrues +1 ATT et +2 PV ; entretien militaire -5 % supplémentaires","v11":true},
  {"id":"market_3","name":"Marché III","icon":"⚖","era":4,"tech":"navigation","cost":54,"gold":6,"requiresBldg":"market_2","level":3,"upgradeOf":"market","upkeep":3,"desc":"+6 Or/tour supplémentaires","v11":true},
  {"id":"library_3","name":"Bibliothèque III","icon":"📚","era":4,"tech":"jurisprudence","cost":54,"sci":4,"requiresBldg":"library_2","level":3,"upgradeOf":"library","upkeep":3,"desc":"+4 Science/tour supplémentaires","v11":true},
];
// v12.18: V11_BUILDINGS superseded by COMMON_BUILDINGS_V1218 (28) & CIV_UNIQUE_BUILDINGS_V1218 (112); legacy saves migrated via migrateV1218.
BUILDINGS.forge.requiresBldg = "workshop";
BUILDINGS.monument.gold = 2;
BUILDINGS.monument.desc = BUILDINGS.monument.desc.replace("+1 Or/tour", "+2 Or/tour");

export function buildingPaceScale(civ: CivState, city?: City): number {
  const era = getCivEra(civ);
  if (era <= 1) return 1;
  const built = city ? city.buildings.length : Math.max(0, (civ.econCities ?? 1) * 8);
  const eraBoost = era === 2 ? 1.15 : era === 3 ? 1.28 : 1.35;
  return eraBoost * (1 + 0.02 * Math.max(0, built - 6));
}

export function effectiveProdCost(kind: "unit" | "bldg" | "project", id: string, civ: CivState, city?: City): number {
  if (kind === "project") return projectCost(id, civ);
  const doubledWonder = kind === "bldg" && !!BUILDINGS[id].wonder;
  let cost = kind === "unit" ? UNITS[id].cost : Math.round((doubledWonder ? BUILDINGS[id].cost / 2 : BUILDINGS[id].cost) * buildingCostFactor(civ));
  if (kind === "bldg") cost = Math.round(cost * buildingPaceScale(civ, city) * (BUILDINGS[id].wonder ? 1.3 : 1));
  if (kind === "bldg" && (civ.leaderId === "augustus" || civ.leaderId === "darius")) cost = Math.max(8, Math.round(cost * 0.8));
  if (kind === "bldg" && civ.leaderId === "nebuchadnezzar") cost = Math.max(8, Math.round(cost * 0.85));
  if (kind === "bldg" && civ.leaderId === "ramses") cost = Math.max(8, Math.round(cost * 0.75));
  if (kind === "unit" && civ.leaderId === "brennus") cost = Math.max(8, Math.round(cost * 0.85));
  if (kind === "unit" && civ.leaderId === "philip") cost = Math.max(8, Math.round(cost * 0.9));
  if (kind === "bldg" && civ.firstTechDiscounts.includes(id)) cost = Math.max(4, Math.round(cost * 0.5));
  if (civ.founder) {
    const cut = kind === "unit" ? fb(civ, "unitCost") : BUILDINGS[id].wonder ? fb(civ, "wonderCost") : fb(civ, "buildingCost");
    if (cut) cost = Math.max(4, Math.round(cost * (1 - cut / 100)));
  }
  const paced = doubledWonder ? cost * 2 : cost;
  return Math.max(1, Math.round(paced * (civ.pace ?? NORMAL_PACE)));
}

export function unitAtk(u: Unit, g: GameState): number {
  return unitStats(u, g).atk;
}

export function unitStats(u: Unit, g: GameState): { atk: number; def: number } {
  const def = UNITS[u.type];
  const xp = unitXpBonus(u);
  const tile = g.tiles[idx(u.q, u.r)];
  let a = def.atk + u.atkBonus + xp.atk;
  let d = def.def + TERRAINS[tile.terrain].def + (u.fortified ? 2 : 0) + xp.def;
  d += u.defBonus ?? 0;
  if (u.owner === "barbarian") {
    // Les Guerriers barbares ordinaires ne reçoivent aucun bonus caché (XP, difficulté, Âge sombre).
    if (u.type === "barb_warrior") return { atk: def.atk, def: def.def + TERRAINS[tile.terrain].def + (u.fortified ? 2 : 0) };
    return { atk: a, def: d };
  }
  if (g.civs[u.owner]?.eventBuffs?.length) a = Math.max(1, Math.round(a * civBuffMultiplier(g.civs[u.owner], "atk", g.turn)));
  if (isMilitary(u) && (civHasResourceAccess(g, u.owner, "iron") || civHasResourceAccess(g, u.owner, "horses")) && !g.cities.some((c) => c.owner === u.owner && c.ownedTiles.some((ti) => g.tiles[ti]?.res === "iron" || g.tiles[ti]?.res === "horses"))) a += 1;
  const civ = g.civs[u.owner];
  if (!def.civil) {
    if (civ.spec === "war") a += 1;
    if (civ.leaderId === "genseric" || civ.leaderId === "hilderic") a += 1;
    for (const tid of ["drill", "siege", "logistics"]) if (civ.techs.includes(tid)) a += 1;
    if (civ.techs.includes("tactics")) a += 1;
    if (civ.techs.includes("imperialism")) a += 2;
    if (civ.techs.includes("horseback") && (u.type === "cavalry" || u.type === "elephant" || u.type === "chariot")) a += 1;
    // Strategic resources improved in empire
    const hasIron = g.tiles.some((t) => t.owner === u.owner && t.res === "iron" && t.imp === "mine");
    const hasHorses = g.tiles.some((t) => t.owner === u.owner && t.res === "horses" && t.imp === "pasture");
    if (hasIron && !def.naval) a += 1;
    if (hasHorses && (u.type === "cavalry" || u.type === "chariot")) a += 1;
    // Leader & unique bonuses
    if (civ.leaderId === "caesar" && !def.naval) a += 1;
    if (civ.leaderId === "hannibal" && tile.terrain === "hills") a += 1;
    if (civ.leaderId === "alexander" && (u.type === "hoplite" || u.type === "cavalry")) a += 1;
  if (civ.leaderId === "cyrus" && (u.type === "immortal" || u.type === "cavalry")) a += 1;
    if (civ.leaderId === "vercingetorix" && (tile.terrain === "forest" || tile.owner === u.owner)) d += 2;
  if (civ.leaderId === "philip" && !def.naval && !def.civil && def.range === 1 && def.mov <= 2) a += 1;
  if (civ.leaderId === "viriathus" && (tile.terrain === "hills" || tile.terrain === "forest")) d += 2;
  if (civ.leaderId === "tomyris" && (def.mov >= 3 || u.type === "saka_horse_archer") && !def.naval && !def.civil) a += 1;
    if (u.type === "gallic_warrior" && tile.terrain === "forest") a += 1;
    a += fb(civ, "atk") + (def.naval ? fb(civ, "navalAtk") : 0);
    d += fb(civ, "def");
  }
  return { atk: a, def: d };
}

// v12.18.1 — règle centrale de recrutement pour toutes les civilisations.
export function isBarbarianOnlyUnit(id: string): boolean {
  return !!UNITS[id]?.barbarianOnly;
}

export function canCivBuildUnit(civ: CivState, id: string, g?: GameState, allowObsolete = false): boolean {
  const u = Object.prototype.hasOwnProperty.call(UNITS, id) ? UNITS[id] : undefined;
  if (!u || !civ || u.barbarianOnly || id === "great_person" || !u.era) return false;
  if (u.civ && u.civ !== civ.id) return false;
  const era = getCivEra(civ);
  if (u.era > era) return false;
  if (g && civ.id === "vandals" && u.era > Math.max(1, worldEra(g))) return false;
  if (u.tech) {
    const tech = TECH_MAP[u.tech];
    if (!tech || !civ.techs.includes(u.tech) || tech.era > era) return false;
  } else if (u.era > 1) return false;
  if (!allowObsolete && isUnitObsoleteForCiv(id, civ.techs)) return false;
  return true;
}

export function bestCivMilitaryUnit(cid: CivId, civ: CivState, g?: GameState): string {
  const cands = Object.values(UNITS).filter((u) => u.atk > 0 && !u.civil && !u.naval && (!u.civ || u.civ === cid) && canCivBuildUnit(civ, u.id, g));
  cands.sort((a, b) => (b.atk * 2 + b.def + (b.civ === cid ? 3 : 0)) - (a.atk * 2 + a.def + (a.civ === cid ? 3 : 0)));
  return cands[0]?.id ?? "warrior";
}

export function vandalUnitForEra(g: GameState): string {
  const ladder = ["vandal_skirmisher", "vandal_skirmisher", "vandal_lancer", "vandal_raider", "vandal_warlord"];
  return ladder[Math.max(1, Math.min(4, worldEra(g)))];
}

export function safeGiftUnit(civ: CivState, id: string, g?: GameState): string {
  if (canCivBuildUnit(civ, id, g, true)) return id;
  return bestCivMilitaryUnit(civ.id, civ, g);
}

function convertUnitPreservingHealth(u: Unit, type: string): void {
  const d = UNITS[type];
  const ratio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
  u.type = type;
  u.maxHp = d.hp;
  u.hp = Math.max(1, Math.round(d.hp * ratio));
  u.maxMoves = type === "barb_warrior" ? 1 : d.mov;
  u.moves = Math.min(u.moves, u.maxMoves);
  if (type === "barb_warrior") {
    u.atkBonus = 0;
    delete u.defBonus;
    u.xp = 0;
    delete u.mergedGreatPeople;
    delete u.armyMov;
  }
}

/** Corrige les unités et chantiers issus des anciennes sauvegardes ou d'un état multijoueur. */
export function greekFounderEffects(answers: number[]): Partial<Record<FounderEffect, number>> | null {
  if (!Array.isArray(answers) || answers.length !== 3) return null;
  const effects: Partial<Record<FounderEffect, number>> = {};
  for (let i = 0; i < 3; i++) {
    const a = FOUNDING.greece.q[i]?.a[answers[i]];
    if (!a) return null;
    for (const k of Object.keys(a.effects) as FounderEffect[]) effects[k] = (effects[k] ?? 0) + (a.effects[k] ?? 0);
  }
  return effects;
}

function normalizeGreekFounder(civ: CivState): void {
  if (civ?.id !== "greece" || !civ.founder) return;
  const effects = greekFounderEffects(civ.founder.answers);
  if (effects && JSON.stringify(effects) !== JSON.stringify(civ.founder.effects)) {
    civ.founder = { ...civ.founder, effects };
  }
}

export const CIRCUMNAV_SCORE_BONUS = 40;
export function circumnavigationBonuses(era: number): { gold: number; sci: number } {
  const e = Math.max(1, Math.min(4, Math.round(era || 1)));
  return { gold: 80 + e * 40, sci: 40 + e * 25 };
}
export function applyCircumnavNavalBonus(g: GameState, cid: CivId): void {
  for (const u of g.units) {
    if (u.owner === cid && UNITS[u.type]?.naval && !u.circumnavBonus) {
      u.maxMoves += 1;
      u.moves += 1;
      u.circumnavBonus = true;
    }
  }
}
export function awardCircumnavigation(g: GameState, u: Unit): boolean {
  if (!g.wrapX || g.circumnavigation || u.owner === "barbarian") return false;
  const cid = u.owner as CivId;
  const civ = g.civs[cid];
  if (!civ || !civ.alive) return false;
  const era = getCivEra(civ);
  const { gold: goldBonus, sci: sciBonus } = circumnavigationBonuses(era);
  civ.gold += goldBonus;
  civ.techProgress += sciBonus;
  applyCircumnavNavalBonus(g, cid);
  g.circumnavigation = { civ: cid, turn: g.turn, unitType: u.type, era, goldBonus, sciBonus };
  const civNameFr = CIVS[cid].name;
  const title = "🌍 Premier tour du monde !";
  const titleEn = "🌍 First Circumnavigation!";
  const body = `${civNameFr} est la première civilisation à faire le tour du monde ! Bonus : +1 MOUV permanent à tous ses navires, +${goldBonus} Or, +${sciBonus} Science et +${CIRCUMNAV_SCORE_BONUS} points de score.`;
  const bodyEn = `${civNameFr} is the first civilization to circumnavigate the globe! Bonus: +1 permanent MOV for all ships, +${goldBonus} Gold, +${sciBonus} Science, and +${CIRCUMNAV_SCORE_BONUS} score.`;
  g.discovery = { title, body, titleEn, bodyEn };
  g.log.unshift(`🌍 ${civNameFr} réussit le Premier tour du monde (+1 MOUV naval, +${goldBonus} Or, +${sciBonus} Sci, +${CIRCUMNAV_SCORE_BONUS} score) !`);
  pushMoment(g, "circumnavigation", `🌍 ${civNameFr} réussit le Premier tour du monde !`, `🌍 ${civNameFr} completes the First Circumnavigation!`, { civ: cid });
  return true;
}
export function recordUnitMove(g: GameState, u: Unit, fromQ: number, toQ: number): void {
  if (!g.wrapX || g.circumnavigation || u.owner === "barbarian") return;
  const dq = wrappedDeltaQ(fromQ, toQ, true, g.w);
  if (dq === 0) return;
  u.circNavNet = (u.circNavNet ?? 0) + dq;
  if (Math.abs(u.circNavNet) >= g.w) awardCircumnavigation(g, u);
}
export function migrateV1220(g: GameState): void {
  for (const cid of ALL_CIVS) {
    if (!g.civs[cid]) {
      const diplo = {} as Record<CivId, DiploRel>;
      for (const o of ALL_CIVS) diplo[o] = { met: false, status: "peace", tension: 0, grievances: [] };
      g.civs[cid] = {
        id: cid, leaderId: CIVS[cid].leaders[0].id, isPlayer: false, alive: false,
        gold: 0, sci: 0, techs: [], currentTech: null, techProgress: 0, cityIdx: 0, diplo,
        firstTechDiscounts: [], greatPeople: [], raceMod: 0,
      };
    }
  }
  for (const cid of ALL_CIVS) {
    const d = g.civs[cid].diplo;
    for (const o of ALL_CIVS) {
      if (!d[o]) d[o] = { met: false, status: "peace", tension: 0, grievances: [] };
    }
  }
  if (!g.activeCivs) {
    g.activeCivs = CIV_IDS.filter((c) => g.civs[c]?.alive || g.cities.some((ct) => ct.owner === c) || g.units.some((u) => u.owner === c));
    if (g.activeCivs.length === 0) g.activeCivs = [g.playerCiv];
  }
  if (!g.civCount) g.civCount = g.activeCivs.length;
}
export function migrateV1219(g: GameState): void {
  if (g.wrapX === undefined) g.wrapX = false;
  syncMapState(g);
  if (g.circumnavigation?.civ) applyCircumnavNavalBonus(g, g.circumnavigation.civ);
  migrateV1220(g);
}
export function migrateV12181(g: GameState): void {
  if (!g || !Array.isArray(g.units) || !g.civs) return;
  normalizeGreekFounder(g.civs.greece);
  const era = worldEra(g);
  for (const u of g.units) {
    const d = UNITS[u.type];
    if (!d) continue;
    if (u.owner === "barbarian") {
      // En Ère 1, tout Barbare est un Guerrier barbare. Les unités rebelles ultérieures restent limitées à l'ère mondiale.
      const valid = era === 1
        ? u.type === "barb_warrior"
        : (d.era ?? 1) <= era && (!!d.barbarianOnly || !!u.rebelFrom);
      if (!valid) convertUnitPreservingHealth(u, "barb_warrior");
      else if (u.type === "barb_warrior") {
        u.atkBonus = 0;
        delete u.defBonus;
        u.xp = 0;
        if (u.maxHp > d.hp || u.hp > d.hp) convertUnitPreservingHealth(u, "barb_warrior");
      }
      continue;
    }
    const civ = g.civs[u.owner];
    if (!civ) continue;
    if (u.owner === "vandals") {
      if (d.barbarianOnly) {
        if (!(u.type !== "barb_warrior" && d.era && d.era <= era)) convertUnitPreservingHealth(u, vandalUnitForEra(g));
      } else if (!d.civil && (d.era ?? 1) > era) {
        convertUnitPreservingHealth(u, vandalUnitForEra(g));
      }
    } else if (d.barbarianOnly) {
      convertUnitPreservingHealth(u, bestCivMilitaryUnit(u.owner, civ, g));
    }
  }
  for (const c of g.cities ?? []) {
    if (c.prod?.kind !== "unit") continue;
    const civ = g.civs[c.owner];
    if (civ && !canCivBuildUnit(civ, c.prod.id, g, true)) {
      const id = bestCivMilitaryUnit(c.owner, civ, g);
      const cost = effectiveProdCost("unit", id, civ, c);
      c.prod = { kind: "unit", id, progress: Math.min(c.prod.progress, Math.max(0, cost - 1)), cost };
    }
  }
}

export function createUnit(type: string, owner: CivId, q: number, r: number, civ: CivState, city?: City, g?: GameState): Unit {
  // Aucune civilisation ne reçoit d'unité réservée aux Barbares (événements, ruines, achats, etc.).
  if ((owner as string) !== "barbarian" && UNITS[type]?.barbarianOnly) type = bestCivMilitaryUnit(owner, civ, g);
  if (owner === "vandals" && g && UNITS[type] && !UNITS[type].civil && (UNITS[type].era ?? 1) > worldEra(g)) type = vandalUnitForEra(g);
  const ud = UNITS[type];
  let mov = ud.mov;
  let maxHp = ud.hp;
  let atkBonus = 0;
  if (!ud.naval && !ud.civil && (civ.leaderId === "hannibal" || civ.leaderId === "alex_macedon")) mov += 1;
  if (!ud.naval && !ud.civil && civ.leaderId === "tomyris" && (ud.mov >= 3 || type === "saka_horse_archer")) mov += 1;
  if (civ.leaderId === "alexander" && (type === "hoplite" || type === "cavalry")) mov += 1;
  if (ud.naval && civ.techs.includes("navigation")) mov += 1;
  if (ud.naval && g?.worldWondersBuilt["w_lighthouse"] === owner) mov += 1;
  const hasCircumnav = !!ud.naval && g?.circumnavigation?.civ === owner;
  if (hasCircumnav) mov += 1;
  if (ud.naval && city?.buildings.includes("cothon")) maxHp += 2;
  if (!ud.civil && city?.buildings.includes("barracks")) { atkBonus += 1; maxHp += 2; }
  if (!ud.civil && city?.buildings.includes("forge")) atkBonus += 1;
  if (!ud.civil && city?.buildings.includes("oppidum")) atkBonus += 2;
  if (!ud.civil && city) for (const id of city.greatPeople ?? []) atkBonus += GREAT_PEOPLE[id]?.atk ?? 0;
  if (!ud.civil && city) {
    for (const id of ["barracks_2", "barracks_3"]) if (city.buildings.includes(id)) { atkBonus += 1; maxHp += 2; }
    if (city.buildings.includes("imperial_arsenal")) { atkBonus += 1; maxHp += 2; }
    if (city.buildings.includes("royal_stables") && (type === "cavalry" || type === "chariot")) { atkBonus += 1; mov += 1; }
    if (city.buildings.includes("iron_foundry") && !ud.naval && ud.range === 1) atkBonus += 2;
  }
  mov += founderMoveBonus(type, civ);
  if (!ud.civil) maxHp += fb(civ, "hp");
  const workerCharges = type === "worker" ? (3 + (g?.worldWondersBuilt["w_pyramids"] === owner ? 1 : 0) + fb(civ, "workerCharges")) : undefined;
  let startingKills = 0;
  if (city && !ud.civil) {
    if (ud.naval && city.buildings.includes("shipyard")) startingKills = 3;
    else if ((type === "cavalry" || type === "chariot") && city.buildings.includes("royal_stables")) startingKills = 1;
  }
  if (startingKills >= 3) maxHp += 2;
  return {
    id: nextId("u"), type, owner, q, r, hp: maxHp, maxHp,
    moves: mov + (ud.civil && civ.spec === "explore" ? 1 : 0), maxMoves: mov + (ud.civil && civ.spec === "explore" ? 1 : 0),
    logistics: !!ud.civil && civ.spec === "explore",
    atkBonus, charges: workerCharges, xp: startingKills * 5, kills: startingKills, ruinsFound: 0, loyalty: 100,
    ...(hasCircumnav ? { circumnavBonus: true } : {}),
  };
}


// ─── V7 : RECHERCHE, HYGIÈNE, ENTRETIEN, ILLUSTRES ─────────────────────────
// V9.1 : Science attendue d'un joueur standard pour chacune des 48 technologies.
export const RESEARCH_PACE = "Une technologie demande environ 10 tours à un joueur standard, soit environ 120 tours par ère. Comptez 7 à 8 tours (85 à 95 tours par ère) en privilégiant la Science, et 11 à 12 tours (135 à 145 tours par ère) si vous vous y consacrez moins. Les coûts augmentent progressivement et modérément.";
export const TECH_EXPECTED_SCI: number[] = [2, 2.04, 2.52, 3.67, 4, 4, 4, 4.36, 5.64, 6, 6, 6.6, 8.62, 9.19, 9.33, 10.61, 15.47, 18.37, 21.05, 24.25, 26.5, 27.64, 29.04, 32.65, 36.79, 39.31, 47.63, 67.5, 83.7, 97.5, 109.35, 118.25, 125.35, 134, 143.57, 153.75, 163.98, 170.65, 174.35, 177.93, 189.8, 210.8, 224.72, 231.05, 240.6, 253.43, 266.05, 276];
export function researchRate(sci: number, t: TechDef | null | undefined): number {
  if (!t) return Math.max(0, sci);
  const n = Math.max(0, TECHS.findIndex((x) => x.id === t.id));
  const ref = t.cost / 10;
  const expected = TECH_EXPECTED_SCI[n];
  if (sci <= 0) return ref * 0.82;
  const ratio = sci / expected;
  // Environ 10 tours par technologie pour un joueur standard, 7–8 en privilégiant la Science.
  const sensitivity = 0.24 + 2.16 * Math.min(1, n / 12);
  const speed = ratio >= 1
    ? 1 + 0.43 * (1 - Math.exp(-sensitivity * (ratio - 1) / 0.43))
    : 1 - 0.18 * (1 - Math.pow(ratio, 1.5));
  return ref * speed;
}
export function syncFounderHygiene(g: GameState): void {
  for (const c of g.cities) {
    const h = fb(g.civs[c.owner], "hygiene");
    if (h || c.founderHygiene) c.founderHygiene = h;
  }
}
export function syncEconomy(g: GameState): void {
  syncFounderHygiene(g);
  syncNaturalWonders(g);
  for (const cid of ALL_CIVS) {
    g.civs[cid].econTurn = g.turn;
    g.civs[cid].econCities = g.cities.filter((c) => c.owner === cid).length;
  }
}
export function buildingCostFactor(civ: CivState): number {
  const era = getCivEra(civ);
  const eraFactor = [0, 1.2, 1.6, 2.2, 3.0][era];
  const cityInflation = 0.03 * Math.max(0, (civ.econCities ?? 1) - 1);
  const timeInflation = 0.01 * Math.floor(Math.max(0, (civ.econTurn ?? 1) - 1) / 40);
  return eraFactor * (1 + cityInflation + timeInflation);
}
export function cityHygiene(city: City, g?: GameState): number {
  let h = 5 + (city.founderHygiene ?? 0) + (city.eventHygiene ?? 0) + (city.naturalHygiene ?? 0) + (g && g.civs[city.owner]?.leaderId === "hammurabi" ? 1 : 0) + (g && hasActiveResolution(g, "hygiene_accord") ? 2 : 0);
  for (const id of city.buildings) h += BUILDINGS[id]?.hygiene ?? 0;
  for (const id of city.greatPeople ?? []) h += GREAT_PEOPLE[id]?.hygiene ?? 0;
  return h;
}
export function hygienePenalty(city: City): number {
  const excess = Math.max(0, city.pop - cityHygiene(city));
  return Math.min(1, excess * 0.25);
}
export function hygieneLabel(city: City): string {
  const penalty = hygienePenalty(city);
  if (penalty >= 1) return "Croissance bloquée (-100 %)";
  if (penalty > 0) return "Croissance freinée (-" + Math.round(penalty * 100) + " %)";
  return "Croissance normale (0 %)";
}
export function cityGrowth(city: City, food: number, civ?: CivState): number {
  return food > 0 ? Math.round(food * (1 - hygienePenalty(city)) * (1 + fb(civ, "growth") / 100) * 100) / 100 : food;
}
export const CITY_RADIUS = 3;
/** Rayon 3 : 6 + 12 + 18 = 36 cases autour du centre. */
export const CITY_TILE_LIMIT = 36;
/** Distance minimale conservée à 3 cases pour préserver l'implantation sur les petites cartes. */
export const MIN_CITY_DISTANCE = 3;

function territoryClaims(g: GameState): Map<number, City> {
  const claims = new Map<number, City>();
  for (const c of g.cities) {
    for (const ti of c.ownedTiles) if (!claims.has(ti)) claims.set(ti, c);
  }
  for (const c of g.cities) claims.set(c.r * g.w + c.q, c);
  return claims;
}

function nearbyCityTiles(g: GameState, q: number, r: number): number[] {
  const out: number[] = [];
  for (let radius = 1; radius <= CITY_RADIUS; radius++) {
    forEachHexInRadius(q, r, radius, (tq, tr, d) => {
      if (d === radius) out.push(tr * g.w + tq);
    }, g.w, g.h, !!g.wrapX);
  }
  return out;
}

function collectCityTiles(g: GameState, q: number, r: number, limit: number): number[] {
  const claims = territoryClaims(g);
  const out: number[] = [];
  for (const ti of nearbyCityTiles(g, q, r)) {
    if (out.length >= limit) break;
    const t = g.tiles[ti];
    if (t && !t.owner && !t.cityId && !claims.has(ti) && !TERRAINS[t.terrain].impassable) out.push(ti);
  }
  return out;
}


// ─── v12.13 : CULTURE ET ACHAT DE CASES ─────────────────────────────────────
/** Culture par tour apportée par les bâtiments religieux, culturels ou de loisirs. */
export const CULTURE_BUILDINGS: Record<string, number> = {
  monument: 3, shrine: 1, temple: 3, library: 1, amphitheater: 4, forum: 2, academy: 2, baths: 1,
  royal_garden: 3, acropolis: 3, scriptorium: 1, library_2: 2, library_3: 2, observatory: 2, ancient_university: 2,
};
export const WORLD_WONDER_CULTURE = 4;
export const NATIONAL_WONDER_CULTURE = 2;

export function cityCultureBreakdown(city: City, tiles: Tile[]): { base: number; capital: number; buildings: number; wonders: number; natural: number; total: number } {
  const base = 1;
  const capital = city.isCapital ? 1 : 0;
  let buildings = 0, wonders = 0;
  for (const id of city.buildings) {
    const b = BUILDINGS[id];
    if (!b) continue;
    if (b.wonder === "world") wonders += WORLD_WONDER_CULTURE;
    else if (b.wonder === "national") wonders += NATIONAL_WONDER_CULTURE;
    buildings += b.culture ?? CULTURE_BUILDINGS[id] ?? 0;
  }
  const workedNatural = new Set(city.workedTiles.filter((ti) => !!tiles[ti]?.naturalWonder && city.ownedTiles.includes(ti)));
  const natural = workedNatural.size;
  return { base, capital, buildings, wonders, natural, total: base + capital + buildings + wonders + natural };
}

export function cityCulturePerTurn(city: City, tiles: Tile[], g?: GameState): number {
  let total = cityCultureBreakdown(city, tiles).total;
  if (g) {
    if (city.isCapital && (g.civs[city.owner]?.leaderId === "pericles" || g.civs[city.owner]?.leaderId === "hammurabi")) total += 1;
    if (hasActiveResolution(g, "wonder_protection")) {
      total += city.buildings.filter((b) => BUILDINGS[b]?.wonder).length * 2;
    }
    if (hasActiveResolution(g, "culture_festival")) {
      total = Math.round(total * 1.4);
    }
  }
  return total;
}

export interface CityMoodInfo {
  need: number;
  culture: number;
  ratio: number;
  pct: number;
  kind: "happy" | "neutral" | "unhappy";
  icon: "😊" | "😐" | "😠";
  labelFr: string;
  labelEn: string;
  yieldMult: number;
  loyaltyDelta: number;
}

/** Besoin culturel par tour : ceil(pop / 3), minimum 1. */
export function cityCultureNeed(city: City): number {
  return Math.max(1, Math.ceil(city.pop / 3));
}

/** Humeur de la ville selon la satisfaction culturelle (culture/tour ÷ besoin). */
export function cityMood(city: City, tiles: Tile[], g?: GameState): CityMoodInfo {
  const need = cityCultureNeed(city);
  const culture = cityCulturePerTurn(city, tiles, g);
  const ratio = culture / need;
  const pct = Math.round(ratio * 100);
  if (ratio >= 1.5) {
    return { need, culture, ratio, pct, kind: "happy", icon: "😊", labelFr: "Heureuse", labelEn: "Happy", yieldMult: 1.10, loyaltyDelta: 1 };
  }
  if (ratio >= 1.0) {
    return { need, culture, ratio, pct, kind: "neutral", icon: "😐", labelFr: "Neutre", labelEn: "Neutral", yieldMult: 1.00, loyaltyDelta: 0 };
  }
  const shortfall = Math.max(0, 1 - ratio);
  const yieldMult = Math.round((1 - 0.30 * shortfall) * 1000) / 1000;
  const loyaltyDelta = ratio < 0.5 ? -2 : -1;
  return { need, culture, ratio, pct, kind: "unhappy", icon: "😠", labelFr: "Mécontente", labelEn: "Unhappy", yieldMult, loyaltyDelta };
}

function cultureSpeedScale(g: GameState | null | undefined): number {
  return paceFactor(g) / NORMAL_PACE;
}

/** Nombre de cases acquises depuis la fondation (culture ou achat). */
export function cityAcquiredTiles(city: City): number {
  const base = city.cultureBase ?? Math.min(city.ownedTiles.length, 6);
  return Math.max(0, city.ownedTiles.length - base);
}

/** Culture nécessaire pour la prochaine case : (8 + 3 × n^1.15), divisé par 2 en Rapide. */
export function cultureTileCost(g: GameState | null | undefined, city: City): number {
  const n = cityAcquiredTiles(city);
  return Math.max(1, Math.round((8 + 3 * Math.pow(n, 1.15)) * cultureSpeedScale(g)));
}

/** Prix d'achat d'une case (v12.17) : (55 + 22×n + 4×n² + 35×(anneau − 1)), divisé par 2 en Rapide. */
export function tilePurchaseCost(g: GameState | null | undefined, city: City, ti: number): number {
  const t = g?.tiles[ti] ?? null;
  const ring = t ? hexDist(city.q, city.r, t.q, t.r) : 2;
  const n = cityAcquiredTiles(city);
  return Math.max(1, Math.round((55 + 22 * n + 4 * n * n + 35 * (ring - 1)) * cultureSpeedScale(g)));
}

function tileAdjacentToCity(g: GameState, city: City, ti: number): boolean {
  const t = g.tiles[ti];
  if (!t) return false;
  if (hexDist(city.q, city.r, t.q, t.r) === 1) return true;
  const owned = new Set(city.ownedTiles);
  return neighbors(t.q, t.r).some(([nq, nr]) => nq >= 0 && nr >= 0 && nq < g.w && nr < g.h && owned.has(nr * g.w + nq));
}

/** Cases libres, dans le rayon 3, adjacentes au territoire, qu'une ville peut acquérir. */
export function cityClaimableTiles(g: GameState, city: City): number[] {
  const claims = territoryClaims(g);
  const centers = new Set(g.cities.map((c) => c.r * g.w + c.q));
  const out: number[] = [];
  if (city.ownedTiles.length >= CITY_TILE_LIMIT) return out;
  for (const ti of nearbyCityTiles(g, city.q, city.r)) {
    const t = g.tiles[ti];
    if (!t || t.owner || t.cityId || claims.has(ti) || centers.has(ti) || TERRAINS[t.terrain].impassable) continue;
    if (city.ownedTiles.includes(ti)) continue;
    if (!tileAdjacentToCity(g, city, ti)) continue;
    out.push(ti);
  }
  return out;
}

export function cityTileClaimScore(g: GameState, city: City, ti: number): number {
  const t = g.tiles[ti];
  const ring = hexDist(city.q, city.r, t.q, t.r);
  const [f, p, gold, sci] = tileYields(t, g.civs[city.owner]);
  // L'anneau 2 passe toujours avant l'anneau 3.
  return -ring * 1000 + (t.naturalWonder ? 60 : 0) + (t.res ? 12 : 0) + f * 2 + p + gold + sci;
}

function bestClaimableTile(g: GameState, city: City): number | undefined {
  const list = cityClaimableTiles(g, city);
  list.sort((a, b) => cityTileClaimScore(g, city, b) - cityTileClaimScore(g, city, a) || a - b);
  return list[0];
}

function claimTileForCity(g: GameState, city: City, ti: number): void {
  city.ownedTiles = [...city.ownedTiles, ti];
  g.tiles[ti].owner = city.owner;
  // Un citoyen sans case (spécialiste) peut travailler la nouvelle case.
  if (city.workedTiles.length < cityWorkLimit(city, g.tiles) && !city.workedTiles.includes(ti)) {
    const t = g.tiles[ti];
    const blocked = !!t.naturalWonder && g.cities.some((o) => o.id !== city.id && (o.ownedTiles.includes(ti) || o.workedTiles.includes(ti)));
    if (!blocked) city.workedTiles = [...city.workedTiles, ti];
  }
  if (city.mayor?.goals?.length && isHumanCiv(g, city.owner)) assignMayorCitizens(g, city);
}

function borderMessage(g: GameState, city: City, ti: number, bought: boolean): void {
  if (city.owner !== g.playerCiv) return;
  const t = g.tiles[ti];
  const what = t.naturalWonder ? " (" + NATURAL_WONDERS[t.naturalWonder].nameFr + ")" : "";
  const whatEn = t.naturalWonder ? " (" + NATURAL_WONDERS[t.naturalWonder].nameEn + ")" : "";
  const fr = bought ? "🪙 " + city.name + " achète une case" + what + "." : "🎭 " + city.name + " étend ses frontières" + what + ".";
  const en = bought ? "🪙 " + city.name + " buys a tile" + whatEn + "." : "🎭 " + city.name + " expands its borders" + whatEn + ".";
  g.borderNotice = fr;
  g.borderNoticeEn = en;
  g.log.unshift(fr);
}

/** Accumulation de culture et extension automatique. */
export function growCityBorders(g: GameState, city: City): void {
  if (city.cultureBase === undefined) city.cultureBase = Math.min(city.ownedTiles.length, 6);
  city.culture = (city.culture ?? 0) + cityCulturePerTurn(city, g.tiles, g);
  let guard = 0;
  while (guard++ < 5) {
    const cost = cultureTileCost(g, city);
    if (city.culture < cost) break;
    const ti = bestClaimableTile(g, city);
    if (ti === undefined) { city.culture = Math.min(city.culture, cost); break; }
    city.culture -= cost;
    claimTileForCity(g, city, ti);
    borderMessage(g, city, ti, false);
  }
}

export function canBuyCityTile(g: GameState, city: City, ti: number): boolean {
  return cityClaimableTiles(g, city).includes(ti);
}

/** Achat d'une case par le joueur (solo, hotseat ou multijoueur : l'état est fusionné par l'hôte). */
export function buyCityTile(prev: GameState, cityId: string, ti: number): GameState {
  const city = prev.cities.find((c) => c.id === cityId);
  if (!city || (!isHumanCiv(prev, city.owner) && city.owner !== prev.playerCiv)) return prev;
  if (!canBuyCityTile(prev, city, ti)) return prev;
  const cost = tilePurchaseCost(prev, city, ti);
  if (prev.civs[city.owner].gold + 0.000001 < cost) return prev;
  const g: GameState = {
    ...prev,
    tiles: prev.tiles.map((t) => ({ ...t })),
    cities: prev.cities.map((c) => ({ ...c, ownedTiles: [...c.ownedTiles], workedTiles: [...c.workedTiles] })),
    civs: { ...prev.civs, [city.owner]: { ...prev.civs[city.owner] } },
    log: [...prev.log],
  };
  const c = g.cities.find((x) => x.id === cityId)!;
  if (c.cultureBase === undefined) c.cultureBase = Math.min(c.ownedTiles.length, 6);
  g.civs[c.owner].gold = roundGold(g.civs[c.owner].gold - cost);
  claimTileForCity(g, c, ti);
  borderMessage(g, c, ti, true);
  return g;
}

/** IA et maires : achètent une case intéressante sans vider le trésor. */
export function autoBuyTiles(g: GameState, cid: CivId): void {
  const civ = g.civs[cid];
  if (!civ?.alive) return;
  const human = isHumanCiv(g, cid);
  for (const city of g.cities) {
    if (city.owner !== cid) continue;
    if (human && !city.mayor?.goals?.length) continue;
    const options = cityClaimableTiles(g, city);
    if (!options.length) continue;
    options.sort((a, b) => cityTileClaimScore(g, city, b) - cityTileClaimScore(g, city, a) || a - b);
    const ti = options[0];
    const t = g.tiles[ti];
    const goals = city.mayor?.goals ?? [];
    const valuable = !!t.naturalWonder || !!t.res;
    const wantsGrowth = goals.includes("growth") && tileYields(t, civ)[0] >= 3;
    if (!valuable) continue;
    const cost = tilePurchaseCost(g, city, ti);
    const reserve = t.naturalWonder ? 80 : 140;
    if (civ.gold < cost + reserve) continue;
    if (city.cultureBase === undefined) city.cultureBase = Math.min(city.ownedTiles.length, 6);
    civ.gold = roundGold(civ.gold - cost);
    claimTileForCity(g, city, ti);
    if (human) borderMessage(g, city, ti, true);
  }
}

/** Anciennes sauvegardes : territoires conservés, champs de culture ajoutés. */
export function migrateCulture(g: GameState): void {
  for (const c of g.cities) {
    if (c.cultureBase === undefined || !Number.isFinite(c.cultureBase)) c.cultureBase = Math.min(c.ownedTiles.length, 6);
    if (c.culture === undefined || !Number.isFinite(c.culture)) c.culture = 0;
  }
}

export function expandCityTerritory(g: GameState, city: City, limit = CITY_TILE_LIMIT): void {
  const remaining = limit - city.ownedTiles.length;
  if (remaining <= 0) return;
  if (!nearbyCityTiles(g, city.q, city.r).some((ti) => {
    const t = g.tiles[ti];
    return t && !t.owner && !t.cityId && !TERRAINS[t.terrain].impassable;
  })) return;
  for (const ti of collectCityTiles(g, city.q, city.r, remaining)) {
    g.tiles[ti].owner = city.owner;
    city.ownedTiles.push(ti);
  }
}

/** Migration v12.10 : conserve les territoires existants et répartit les cases libres vers la ville la plus proche. */
export function migrateCityTerritories(g: GameState): void {
  if (g.territoryVersion === 3) return;
  const claims = territoryClaims(g);
  const previous = new Map(g.cities.map((c) => [c, c.ownedTiles.length]));
  const candidates = new Set<number>();
  for (const c of g.cities) for (const ti of nearbyCityTiles(g, c.q, c.r)) candidates.add(ti);

  for (const ti of [...candidates].sort((a, b) => a - b)) {
    const t = g.tiles[ti];
    if (!t || t.owner || t.cityId || claims.has(ti) || TERRAINS[t.terrain].impassable) continue;
    let best: City | undefined;
    let bestD = Infinity;
    for (const c of g.cities) {
      if (c.ownedTiles.length >= CITY_TILE_LIMIT) continue;
      const d = hexDist(c.q, c.r, t.q, t.r);
      if (d < 1 || d > CITY_RADIUS) continue;
      if (!best || d < bestD || (d === bestD && c.ownedTiles.length < best.ownedTiles.length)) {
        best = c;
        bestD = d;
      }
    }
    if (best) {
      best.ownedTiles = [...best.ownedTiles, ti];
      t.owner = best.owner;
      claims.set(ti, best);
    }
  }

  for (const c of g.cities) {
    if (c.ownedTiles.length === previous.get(c)) continue;
    if (c.mayor?.goals?.length) {
      assignMayorCitizens(g, c);
      continue;
    }
    // Seuls les spécialistes forcés par l'ancienne limite de territoire reçoivent une nouvelle case.
    const before = previous.get(c) ?? 0;
    const forced = Math.max(0, cityWorkLimit(c, g.tiles) - Math.max(before, c.workedTiles.length));
    if (forced <= 0) continue;
    const civ = g.civs[c.owner];
    const free = c.ownedTiles.filter((ti) => !c.workedTiles.includes(ti) && ti !== c.r * g.w + c.q);
    for (const ti of c.ownedTiles) {
      if (ti !== c.r * g.w + c.q && tileCitizenCapacity(g.tiles[ti]) === 2 && citizensOnTile(c, ti) < 2) free.push(ti);
    }
    const score = (ti: number) => {
      const [f, p, gold, sci] = tileYields(g.tiles[ti], civ);
      return f * 2 + p + gold + sci;
    };
    free.sort((a, b) => score(b) - score(a) || a - b);
    c.workedTiles = [...c.workedTiles, ...free.slice(0, forced)];
  }
  g.territoryVersion = 3;
}

function migrateV1210(g: GameState): void {
  migrateCityTerritories(g);
  migrateNaturalWonders(g);
  syncNaturalWonders(g);
}

function migratedTerritoryCopy(g: GameState): GameState {
  if (g.territoryVersion === 3 && g.naturalWonders) return g;
  const copy: GameState = {
    ...g,
    tiles: g.tiles.map((t) => ({ ...t })),
    cities: g.cities.map((c) => ({ ...c, ownedTiles: [...c.ownedTiles], workedTiles: [...c.workedTiles] })),
    units: g.units.map((u) => ({ ...u })),
    civs: Object.fromEntries(ALL_CIVS.map((cid) => [cid, { ...g.civs[cid] }])) as Record<CivId, CivState>,
  };
  migrateV1210(copy);
  return copy;
}

/** Le maître conserve les territoires déjà attribués ; seules les cases libres peuvent être ajoutées. */
function reconcileMergedTerritories(g: GameState, master: GameState): void {
  const centers = new Map<number, City>();
  for (const c of g.cities) centers.set(c.r * g.w + c.q, c);
  const cities = new Map(g.cities.map((c) => [c.id, c]));
  const masterCities = new Map(master.cities.map((c) => [c.id, c]));
  const assigned = new Map<number, string>();
  const result = new Map<string, number[]>(g.cities.map((c) => [c.id, []]));

  const assign = (c: City, ti: number, existing: boolean): void => {
    const t = g.tiles[ti];
    if (!t || assigned.has(ti)) return;
    const center = centers.get(ti);
    if (center && !(center.id === c.id && existing)) return;
    const list = result.get(c.id)!;
    if (!existing) {
      if (list.length >= CITY_TILE_LIMIT || TERRAINS[t.terrain].impassable) return;
      const d = hexDist(c.q, c.r, t.q, t.r);
      if (d < 1 || d > CITY_RADIUS) return;
      const original = master.tiles[ti];
      if (original?.owner && !masterClaims.has(ti)) return;
    }
    assigned.set(ti, c.id);
    list.push(ti);
  };
  const masterClaims = territoryClaims(master);

  for (const mc of master.cities) {
    const c = cities.get(mc.id);
    if (!c) continue;
    for (const ti of mc.ownedTiles) assign(c, ti, true);
  }
  for (const c of g.cities) {
    for (const ti of c.ownedTiles) {
      if (masterClaims.has(ti)) continue;
      const center = centers.get(ti);
      if (center?.id === c.id && !masterCities.has(c.id)) continue;
      assign(c, ti, false);
    }
  }

  for (const c of g.cities) {
    const next = result.get(c.id)!;
    const allowed = new Set(next);
    const removed = new Set(c.ownedTiles.filter((ti) => !allowed.has(ti)));
    c.ownedTiles = next;
    if (removed.size) {
      const beforeCount = c.workedTiles.length;
      c.workedTiles = c.workedTiles.filter((ti) => !removed.has(ti));
      const lostCitizens = beforeCount - c.workedTiles.length;
      const civ = g.civs[c.owner];
      const free = next.flatMap((ti) => {
        const open = Math.max(0, tileCitizenCapacity(g.tiles[ti]) - citizensOnTile(c, ti));
        return Array.from({ length: open }, () => ti);
      });
      free.sort((a, b) => {
        const ya = tileYields(g.tiles[a], civ), yb = tileYields(g.tiles[b], civ);
        return (yb[0] * 2 + yb[1] + yb[2] + (g.tiles[b].naturalWonder ? 20 + yb[3] : 0))
      - (ya[0] * 2 + ya[1] + ya[2] + (g.tiles[a].naturalWonder ? 20 + ya[3] : 0));
      });
      const missing = Math.max(0, Math.min(lostCitizens, cityWorkLimit(c, g.tiles) - c.workedTiles.length));
      c.workedTiles = [...c.workedTiles, ...free.slice(0, missing)];
    }
    for (const ti of next) g.tiles[ti].owner = c.owner;
  }
  for (const [ti, c] of centers) if (g.tiles[ti]) g.tiles[ti].owner = c.owner;
  normalizeNaturalWonderCitizens(g);
  g.territoryVersion = 3;
}

export const isMilitary = (u: Unit): boolean => !UNITS[u.type].civil;
export const roundGold = (n: number): number => Math.round(n * 100) / 100;
export const fmtGold = (n: number): string => String(Math.round(n * 10) / 10);

export function militaryUpkeep(g: GameState, cid: CivId): { count: number; cap: number; barracks: number; reduction: number; total: number; multiplier: number; units: { unit: Unit; cost: number }[]; civilians: { unit: Unit; cost: number }[] } {
  const cities = g.cities.filter((c) => c.owner === cid);
  const cap = Math.floor(cities.reduce((a, c) => a + c.pop, 0) / 2);
  const barracks = cities.reduce((a, c) => a + c.buildings.filter((b) => b === "barracks").length, 0);
  const upgradedBarracks = cities.reduce((a, c) => a + c.buildings.filter((b) => b === "barracks_2" || b === "barracks_3").length, 0);
  const reduction = Math.min(0.8, barracks * 0.1 + upgradedBarracks * 0.05);
  const army = g.units.filter((u) => u.owner === cid && isMilitary(u));
  const multiplier = army.length > cap * 1.5 ? 5 : army.length > cap ? 2 : 1;
  const beforeFirstCity = cities.length === 0 && (g.civs[cid].cityIdx ?? 0) === 0;
  const units = army.map((unit, i) => {
    const surplus = i >= cap;
    const base = beforeFirstCity ? 0 : 1;
    return { unit, cost: roundGold(base * (surplus ? multiplier : 1) * (1 - reduction) * (1 - fb(g.civs[cid], "upkeep") / 100)) };
  });
  const civilians = g.units.filter((u) => u.owner === cid && !isMilitary(u)).map((unit) => ({ unit, cost: beforeFirstCity ? 0 : 1 }));
  return { count: army.length, cap, barracks, reduction, total: roundGold(units.reduce((a, x) => a + x.cost, 0) + civilians.reduce((a, x) => a + x.cost, 0)), multiplier, units, civilians };
}

export function rebelAttack(g: GameState, rebel: Unit, former: CivId): void {
  const range = Math.max(1, UNITS[rebel.type].range);
  let targetUnit: Unit | undefined = g.units.filter((t) => t.owner === former && hexDist(rebel.q, rebel.r, t.q, t.r) <= range)
    .sort((a, b) => hexDist(rebel.q, rebel.r, a.q, a.r) - hexDist(rebel.q, rebel.r, b.q, b.r))[0];
  let targetCity: City | undefined = g.cities.filter((c) => c.owner === former && hexDist(rebel.q, rebel.r, c.q, c.r) <= range)
    .sort((a, b) => hexDist(rebel.q, rebel.r, a.q, a.r) - hexDist(rebel.q, rebel.r, b.q, b.r))[0];

  // Le rebelle marche vers la cible la plus proche s'il n'est pas encore à portée.
  if (!targetUnit && !targetCity) {
    const targets: { q: number; r: number }[] = [
      ...g.units.filter((t) => t.owner === former),
      ...g.cities.filter((c) => c.owner === former),
    ].sort((a, b) => hexDist(rebel.q, rebel.r, a.q, a.r) - hexDist(rebel.q, rebel.r, b.q, b.r));
    const target = targets[0];
    if (target) {
      for (let step = 0; step < Math.max(1, rebel.maxMoves); step++) {
        const d = hexDist(rebel.q, rebel.r, target.q, target.r);
        if (d <= range) break;
        const options = neighbors(rebel.q, rebel.r).filter(([q, r]) => {
          const t = g.tiles[idx(q, r)];
          const td = TERRAINS[t.terrain];
          if (td.impassable) return false;
          if (UNITS[rebel.type].naval ? !td.water : (td.water && !TERRAINS[g.tiles[idx(rebel.q, rebel.r)].terrain].water)) return false;
          return !g.units.some((o) => o.q === q && o.r === r) && !g.cities.some((c) => c.q === q && c.r === r);
        }).sort((a, b) => hexDist(a[0], a[1], target.q, target.r) - hexDist(b[0], b[1], target.q, target.r));
        if (!options.length || hexDist(options[0][0], options[0][1], target.q, target.r) >= d) break;
        [rebel.q, rebel.r] = options[0];
      }
    }
    targetUnit = g.units.find((t) => t.owner === former && hexDist(rebel.q, rebel.r, t.q, t.r) <= range);
    targetCity = g.cities.find((c) => c.owner === former && hexDist(rebel.q, rebel.r, c.q, c.r) <= range);
  }

  const name = "Rebelle (" + UNITS[rebel.type].name + ")";
  if (targetUnit) {
    const dmg = Math.max(2, Math.round(unitStats(rebel, g).atk * 1.6 - unitStats(targetUnit, g).def * 0.55));
    targetUnit.hp -= dmg;
    if (targetUnit.plannedPath?.length) cancelPlannedPath(g, targetUnit, "unité attaquée");
    const destroyed = targetUnit.hp <= 0;
    if (former === g.playerCiv) g.attackAlerts.push({ attackerCiv: rebel.owner, attackerName: name, targetName: UNITS[targetUnit.type].name, targetKind: "unit", dmg, destroyed, q: targetUnit.q, r: targetUnit.r });
    if (destroyed) {
      const dead = targetUnit;
      g.units = g.units.filter((x) => x.id !== dead.id);
    }
    g.log.unshift("🔥 " + name + " attaque " + UNITS[targetUnit.type].name + " (-" + dmg + " PV).");
  } else if (targetCity) {
    const dmg = Math.max(2, Math.round(unitStats(rebel, g).atk * 1.6 - cityYields(targetCity, g.tiles, g.civs[former]).def * 0.45));
    targetCity.hp -= dmg;
    const destroyed = targetCity.hp <= 0;
    if (former === g.playerCiv) g.attackAlerts.push({ attackerCiv: rebel.owner, attackerName: name, targetName: targetCity.name, targetKind: "city", dmg, destroyed, q: targetCity.q, r: targetCity.r });
    if (destroyed) {
      if (rebel.owner !== "barbarian") transferCity(g, targetCity, rebel.owner);
      else targetCity.hp = 1;
    }
    g.log.unshift("🔥 " + name + " attaque " + targetCity.name + " (-" + dmg + " PV).");
  }
}

export function payMilitaryUpkeep(g: GameState, cid: CivId): void {
  const civ = g.civs[cid];
  const up = militaryUpkeep(g, cid);
  let unpaid = 0;
  let unpaidCivilians = 0;
  const rebels: Unit[] = [];
  for (const { unit, cost } of up.units) {
    const loyalty = unit.loyalty ?? 100;
    if (cost <= 0 || civ.gold + 0.000001 >= cost) {
      civ.gold = roundGold(civ.gold - cost);
      unit.loyalty = Math.min(100, loyalty + 25);
    } else {
      unpaid++;
      unit.loyalty = Math.max(0, loyalty - 25);
      if (unit.loyalty <= 0) rebels.push(unit);
    }
  }
  for (const { cost } of up.civilians) {
    if (cost <= 0) continue;
    if (civ.gold + 0.000001 >= cost) civ.gold = roundGold(civ.gold - cost);
    else unpaidCivilians++;
  }
  if (unpaidCivilians > 0 && unpaid === 0) {
    civ.gold = 0;
    if (cid === g.playerCiv) {
      g.loyaltyAlert = "⚠ Trésor vide : " + unpaidCivilians + " unité(s) civile(s) non entretenue(s).";
      g.log.unshift(g.loyaltyAlert);
    }
  }
  if (unpaid > 0) {
    // Le reste du trésor ne suffit à entretenir aucune autre unité.
    civ.gold = 0;
    if (cid === g.playerCiv) {
      g.loyaltyAlert = "⚠ Trésor vide : " + unpaid + " unité(s) militaire(s) non entretenue(s) perdent 25 % de loyauté.";
      g.log.unshift(g.loyaltyAlert);
    }
  }
  for (const rebel of rebels) {
    rebel.rebelFrom = cid;
    rebel.rebelTurn = g.turn;
    rebel.owner = "barbarian";
    rebel.fortified = false;
    rebel.skipped = false;
    rebel.loyalty = 100;
    rebel.moves = 0;
    const msg = UNITS[rebel.type].name + " de " + CIVS[cid].name + " se rebelle faute d'entretien et rejoint les Barbares !";
    g.log.unshift("🔥 " + msg);
    if (cid === g.playerCiv) {
      g.loyaltyAlert = "🔥 Rébellion ! " + msg;
      g.discovery = { title: "🔥 Rébellion militaire !", body: msg + " L'unité attaque immédiatement ses anciens alliés." };
    }
    const rebelEra = worldEra(g);
    if (rebelEra === 1 || (UNITS[rebel.type].era ?? 1) > rebelEra) convertUnitPreservingHealth(rebel, "barb_warrior");
    rebelAttack(g, rebel, cid);
  }
}

export function armyBonusText(id: string): string {
  const p = GREAT_PEOPLE[id];
  if (!p?.canMergeArmy || !p.army) return "";
  const a = p.army;
  return [a.atk ? "+" + a.atk + " ATT" : "", a.def ? "+" + a.def + " DÉF" : "", a.mov ? "+" + a.mov + " Mvt" : "", a.hp ? "+" + a.hp + " PV max" : ""].filter(Boolean).join(", ");
}
export function buildingEffects(b: BldgDef): string {
  const effects = [
    b.food ? "+" + b.food + " Nourr" : "", b.prod ? "+" + b.prod + " Prod" : "", b.gold ? "+" + b.gold + " Or" : "",
    b.sci ? "+" + b.sci + " Sci" : "", b.def ? "+" + b.def + " DÉF" : "", b.hygiene ? "+" + b.hygiene + " Hygiène" : "",
  ].filter(Boolean).join(", ");
  return effects || b.desc;
}
export function cloneForFusion(prev: GameState): GameState {
  return {
    ...prev,
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((c) => ({ ...c, greatPeople: [...(c.greatPeople ?? [])] })),
    civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv], greatPeople: [...prev.civs[prev.playerCiv].greatPeople] } },
    fusions: [...(prev.fusions ?? [])],
    log: [...prev.log],
  };
}
export function fuseGreatPerson(g: GameState, unitId: string, kind: "city" | "army", targetId: string): boolean {
  const u = g.units.find((x) => x.id === unitId && x.type === "great_person");
  if (!u || !u.greatPersonId || u.owner === "barbarian") return false;
  const owner = u.owner;
  const id = u.greatPersonId;
  const p = GREAT_PEOPLE[id];
  if (!p) return false;
  let targetName = "";
  let bonus = "";
  if (kind === "city") {
    const c = g.cities.find((x) => x.id === targetId && x.owner === owner);
    if (!c || hexDist(u.q, u.r, c.q, c.r) > 1) return false;
    c.greatPeople = [...(c.greatPeople ?? []), id];
    targetName = c.name;
    bonus = greatPersonText(id);
  } else {
    const a = g.units.find((x) => x.id === targetId && x.owner === owner && isMilitary(x));
    if (!a || !p.canMergeArmy || !p.army || hexDist(u.q, u.r, a.q, a.r) > 1) return false;
    a.atkBonus += p.army.atk;
    a.defBonus = (a.defBonus ?? 0) + p.army.def;
    a.maxMoves += p.army.mov;
    if (!a.fortified && a.moves > 0) a.moves += p.army.mov;
    a.armyMov = (a.armyMov ?? 0) + p.army.mov;
    a.maxHp += p.army.hp;
    a.hp += p.army.hp;
    a.mergedGreatPeople = [...(a.mergedGreatPeople ?? []), id];
    targetName = UNITS[a.type].name;
    bonus = armyBonusText(id);
  }
  g.units = g.units.filter((x) => x.id !== u.id);
  g.civs[owner].greatPeople = g.civs[owner].greatPeople.filter((x) => x !== id);
  g.fusions = [...(g.fusions ?? []), { id, owner, kind, targetId, targetName, bonus, turn: g.turn }];
  if (owner === g.playerCiv) g.log.unshift("✨ " + p.name + " fusionne avec " + targetName + " : " + bonus + ".");
  return true;
}
export function syncGreatPeople(g: GameState): void {
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    civ.greatPeople = g.units.filter((u) => u.owner === cid && u.type === "great_person" && !!u.greatPersonId).map((u) => u.greatPersonId!);
  }
}

export function applyLogistics(g: GameState, u: Unit): void {
  const want = u.owner !== "barbarian" && !!UNITS[u.type].civil && g.civs[u.owner].spec === "explore";
  if (want && !u.logistics) { u.maxMoves += 1; if (!u.fortified) u.moves += 1; u.logistics = true; }
  else if (!want && u.logistics) { u.maxMoves = Math.max(1, u.maxMoves - 1); u.moves = Math.min(u.moves, u.maxMoves); u.logistics = false; }
}

export function recomputeFog(g: GameState): FogState[] {
  syncMapState(g);
  const fog: FogState[] = g.fog.map((f) => (f === 2 ? 1 : f));
  const reveal = (cq: number, cr: number, rad: number) => {
    forEachHexInRadius(cq, cr, rad, (q, r) => { fog[idx(q, r)] = 2; }, g.w, g.h, !!g.wrapX);
  };
  for (const u of g.units) if (u.owner === g.playerCiv) reveal(u.q, u.r, (UNITS[u.type].naval ? 3 : 2) + (isDiscoverer(u) ? 1 : 0) + (g.civs[g.playerCiv].spec === "explore" ? 1 : 0));
  for (const c of g.cities) if (c.owner === g.playerCiv) reveal(c.q, c.r, 3 + c.buildings.reduce((a, id) => a + (BUILDINGS[id]?.vision ?? 0), 0));
  return fog;
}

export function checkMeetings(g: GameState): void {
  const p = g.civs[g.playerCiv];
  for (const cid of ALL_CIVS) {
    if (cid === g.playerCiv || !g.civs[cid].alive || p.diplo[cid].met) continue;
    const seen =
      g.units.some((u) => u.owner === cid && g.fog[idx(u.q, u.r)] === 2) ||
      g.cities.some((c) => c.owner === cid && g.fog[idx(c.q, c.r)] === 2);
    if (seen) {
      p.diplo[cid].met = true;
      g.civs[cid].diplo[g.playerCiv].met = true;
      g.log.unshift(`🤝 Vous rencontrez ${CIVS[cid].name} (${CIVS[cid].leaders.find((l) => l.id === g.civs[cid].leaderId)?.name}).`);
    }
  }
}

export function foundCity(g: GameState, owner: CivId, q: number, r: number, settlerId?: string): City {
  const civ = g.civs[owner];
  const def = CIVS[owner];
  const name = def.cities[civ.cityIdx] ?? `Colonie ${civ.cityIdx + 1}`;
  civ.cityIdx += 1;
  const isCapital = !g.cities.some((c) => c.owner === owner);
  const cIdx = idx(q, r);
  // v12.13 : une nouvelle ville ne contrôle que son centre et l'anneau 1. Les autres cases s'acquièrent par la culture ou l'achat.
  const owned: number[] = collectCityTiles(g, q, r, CITY_TILE_LIMIT).filter((ti) => hexDist(q, r, g.tiles[ti].q, g.tiles[ti].r) === 1);
  // Le centre d'une nouvelle ville appartient uniquement à cette ville.
  g.cities = g.cities.some((c) => c.ownedTiles.includes(cIdx))
    ? g.cities.map((c) => c.ownedTiles.includes(cIdx)
      ? { ...c, ownedTiles: c.ownedTiles.filter((ti) => ti !== cIdx), workedTiles: c.workedTiles.filter((ti) => ti !== cIdx) }
      : c)
    : g.cities;
  g.tiles[cIdx].owner = owner;
  for (const ti of owned) g.tiles[ti].owner = owner;
  // Auto-pick best worked tile for pop 1
  const bestTile = [...owned].sort((a, b) => {
    const ya = tileYields(g.tiles[a], civ), yb = tileYields(g.tiles[b], civ);
    return (yb[0] * 2 + yb[1] + yb[2]) - (ya[0] * 2 + ya[1] + ya[2]);
  })[0];
  const city: City = {
    id: nextId("c"), name, owner, q, r, isCapital, loyalty: 100, loyaltyOwner: owner, foundedBy: owner, founderHygiene: fb(civ, "hygiene"), pop: 1, food: 0, hp: 20, maxHp: 20,
    buildings: [], ownedTiles: owned, workedTiles: bestTile !== undefined ? [bestTile] : [], prod: null,
    culture: 0, cultureBase: owned.length,
  };
  g.tiles[cIdx].cityId = city.id;
  g.cities.push(city);
  if (isAtlantis(q, r, g) && owner === g.playerCiv) g.atlantisDiscovered = true;
  syncEconomy(g);
  if (settlerId) g.units = g.units.filter((u) => u.id !== settlerId);

  // Diplomatic grievance if player founds too close (<= 6 hexes) to a met rival
  if (owner === g.playerCiv) {
    for (const cid of ALL_CIVS) {
      if (cid === owner || !g.civs[cid].alive) continue;
      const near = g.cities.some((c) => c.owner === cid && hexDist(c.q, c.r, q, r) <= 6);
      if (near) {
        const rel = g.civs[owner].diplo[cid];
        rel.met = true; g.civs[cid].diplo[owner].met = true;
        rel.tension = Math.min(100, rel.tension + 40);
        if (!rel.grievances.includes("Ville fondée trop près de leurs frontières")) {
          rel.grievances.push("Ville fondée trop près de leurs frontières");
        }
        g.log.unshift(`⚠ ${CIVS[cid].name} s'indigne de la fondation de ${name} près de ses frontières !`);
      }
    }
  }
  return city;
}


export interface GeneratedMapResult {
  tiles: Tile[];
  atlantisTiles: [number, number][];
  starts: Record<CivId, [number, number]>;
  seed: number;
  presetId: string;
  nameFr: string;
  nameEn: string;
}

export function generateRandomContinentsMap(inputSeed?: number, presetId?: string, activeCivs?: CivId[]): GeneratedMapResult {
  const chosenPreset = presetId ?? (inputSeed !== undefined ? HANDCRAFTED_MAPS[Math.abs(inputSeed) % HANDCRAFTED_MAPS.length].id : pickRandomHandcraftedMapId());
  return generateHandcraftedMap(chosenPreset, inputSeed, activeCivs);
}
// ─── V12.10 : MERVEILLES NATURELLES ─────────────────────────────────────────
export type NaturalWonderId = "etna" | "vesuvius" | "olympus" | "nile" | "gibraltar" | "blue_grotto" | "sinai" | "meteora" | "cedars" | "pamukkale" | "atlas" | "plitvice";
export const MAX_NATURAL_WONDERS = 10;
export interface NaturalWonderDef {
  id: NaturalWonderId; nameFr: string; nameEn: string; icon: string;
  yields: [number, number, number, number];
  bonusFr: string; bonusEn: string;
  reward: "gold" | "science";
  med: [number, number]; south?: boolean;
}
export interface NaturalWonderSite { id: NaturalWonderId; q: number; r: number; discoveredBy?: CivId; }

export const NATURAL_WONDERS: Record<NaturalWonderId, NaturalWonderDef> = {
  etna:        { id: "etna", nameFr: "L'Etna", nameEn: "Mount Etna", icon: "🌋", yields: [1, 5, 2, 1], bonusFr: "+15 % de production pour les Merveilles", bonusEn: "+15% production towards Wonders", reward: "gold", med: [48, 28] },
  vesuvius:    { id: "vesuvius", nameFr: "Le Vésuve", nameEn: "Mount Vesuvius", icon: "🌺", yields: [4, 2, 3, 1], bonusFr: "+2 Hygiène dans la ville qui exploite cette case", bonusEn: "+2 Hygiene in the city controlling this tile", reward: "science", med: [43, 25] },
  olympus:     { id: "olympus", nameFr: "Le Mont Olympe", nameEn: "Mount Olympus", icon: "⚡", yields: [1, 2, 2, 5], bonusFr: "+10 % de Science dans toutes vos villes", bonusEn: "+10% Science in all your cities", reward: "science", med: [57, 21] },
  nile:        { id: "nile", nameFr: "Les Cataractes du Nil", nameEn: "Cataracts of the Nile", icon: "💦", yields: [5, 1, 2, 1], bonusFr: "+10 % de Nourriture dans toutes vos villes", bonusEn: "+10% Food in all your cities", reward: "gold", med: [70, 49], south: true },
  gibraltar:   { id: "gibraltar", nameFr: "Le Rocher de Gibraltar", nameEn: "Rock of Gibraltar", icon: "🪨", yields: [1, 3, 5, 1], bonusFr: "+1 mouvement à tous vos navires", bonusEn: "+1 movement for all your ships", reward: "gold", med: [16, 27] },
  blue_grotto: { id: "blue_grotto", nameFr: "La Grotte bleue", nameEn: "Blue Grotto", icon: "💎", yields: [2, 1, 5, 2], bonusFr: "+10 % d'Or dans toutes vos villes", bonusEn: "+10% Gold in all your cities", reward: "gold", med: [38, 24] },
  sinai:       { id: "sinai", nameFr: "Le Mont Sinaï", nameEn: "Mount Sinai", icon: "☀️", yields: [2, 1, 2, 4], bonusFr: "−2 perte de loyauté par tour dans toutes vos villes", bonusEn: "−2 loyalty loss per turn in all your cities", reward: "science", med: [76, 43], south: true },
  meteora:     { id: "meteora", nameFr: "Les Météores", nameEn: "Meteora", icon: "⛰️", yields: [1, 3, 2, 4], bonusFr: "+4 Défense dans toutes vos villes", bonusEn: "+4 Defense in all your cities", reward: "science", med: [52, 21] },
  cedars:      { id: "cedars", nameFr: "Les Cèdres du Liban", nameEn: "Cedars of Lebanon", icon: "🌲", yields: [2, 4, 2, 2], bonusFr: "+1 PV par tour à vos unités à 2 cases ou moins de cette merveille", bonusEn: "+1 HP per turn to your units within 2 tiles of this wonder", reward: "gold", med: [76, 29] },
  pamukkale:   { id: "pamukkale", nameFr: "Les Terrasses de Pamukkale", nameEn: "Pamukkale Terraces", icon: "💧", yields: [3, 1, 4, 2], bonusFr: "+1 Hygiène dans toutes vos villes", bonusEn: "+1 Hygiene in all your cities", reward: "science", med: [66, 22] },
  atlas:       { id: "atlas", nameFr: "Les Monts Atlas", nameEn: "Atlas Mountains", icon: "🦁", yields: [4, 4, 3, 0], bonusFr: "+10 % de Production dans toutes vos villes", bonusEn: "+10% Production in all your cities", reward: "gold", med: [18, 42], south: true },
  plitvice:    { id: "plitvice", nameFr: "Les Lacs de Plitvice", nameEn: "Plitvice Lakes", icon: "🏞️", yields: [3, 1, 3, 3], bonusFr: "+2 Or et +1 Science par tour dans la ville qui exploite cette case", bonusEn: "+2 Gold and +1 Science per turn in the city controlling this tile", reward: "science", med: [46, 12] },
};

export function isMediterraneanAfrica(g: Pick<GameState, "w" | "h">, col: number, row: number): boolean {
  const q = col * 79 / Math.max(1, g.w - 1), r = row * 51 / Math.max(1, g.h - 1);
  const ell = (cx: number, cy: number, rx: number, ry: number) => ((q - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1;
  return q >= 8 && ((r >= 38 && q <= 39) || ell(35, 36, 5.5, 4) || r >= 42 || ell(70, 43, 7, 5));
}

export function naturalWonderCount(g: Pick<GameState, "w" | "mapSeed">): number {
  const n = g.w <= 40 ? 4 : g.w < 80 ? 6 : 8 + (Math.abs(g.mapSeed ?? 753) % 3);
  return Math.min(MAX_NATURAL_WONDERS, n);
}

export function placeNaturalWonders(g: GameState): void {
  if (g.naturalWonders) return;
  const w = g.w, h = g.h;
  const at = (q: number, r: number) => r * w + q;
  const atl = new Set(getAtlantisTiles(g).map(([q, r]) => at(q, r)));
  const claims = territoryClaims(g);
  const occupied = new Set(g.units.map((u) => at(u.q, u.r)));
  const starts: [number, number][] = [
    ...g.cities.map((c): [number, number] => [c.q, c.r]),
    ...g.units.filter((u) => u.owner !== "barbarian").map((u): [number, number] => [u.q, u.r]),
  ];
  if (g.cities.length === 0) {
    // Au départ, seules les unités civiles et leur escorte définissent les départs.
  } else {
    // Les capitales et villes existantes sont déjà incluses.
  }
  const origins: [number, number][] = g.turn <= 1 && g.cities.length === 0
    ? starts
    : [...g.cities.map((c): [number, number] => [c.q, c.r]), ...g.units.filter((u) => u.type === "settler" && u.owner !== "barbarian").map((u): [number, number] => [u.q, u.r])];

  const atlantisNear = g.tiles.map((t) => getAtlantisTiles(g).some(([q, r]) => hexDist(q, r, t.q, t.r) <= 2));
  const rng = seededRand(((g.mapSeed ?? 753) ^ 0x5eed1210) >>> 0);
  const count = naturalWonderCount(g);
  const target = Math.min(count, MAX_NATURAL_WONDERS);

  const nb = (q: number, r: number): [number, number][] => {
    const d: [number, number][] = (r & 1)
      ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
      : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    return d.map(([a, b]): [number, number] => [q + a, r + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h);
  };
  const seen = new Uint8Array(g.tiles.length);
  const components: number[][] = [];
  for (let i = 0; i < g.tiles.length; i++) {
    const t = g.tiles[i];
    if (seen[i] || TERRAINS[t.terrain].water || atl.has(i)) continue;
    const comp = [i];
    seen[i] = 1;
    for (let k = 0; k < comp.length; k++) {
      const c = g.tiles[comp[k]];
      for (const [x, y] of nb(c.q, c.r)) {
        const j = at(x, y);
        if (!seen[j] && !TERRAINS[g.tiles[j].terrain].water && !atl.has(j)) { seen[j] = 1; comp.push(j); }
      }
    }
    components.push(comp);
  }
  components.sort((a, b) => b.length - a.length);
  const mediterranean = (g.mapType ?? "mediterranean") === "mediterranean";
  const sx = (w - 1) / 79, sy = (h - 1) / 51;
  let groups: number[][];
  if (mediterranean) {
    const land = components.flat();
    groups = [land.filter((i) => !isMediterraneanAfrica(g, g.tiles[i].q, g.tiles[i].r)), land.filter((i) => isMediterraneanAfrica(g, g.tiles[i].q, g.tiles[i].r))];
  } else if (g.mapType === "pangaea") {
    const land = components[0] ?? [];
    groups = [land.filter((i) => (i % w) < w / 2), land.filter((i) => (i % w) >= w / 2)];
  } else if (g.mapType === "archipelago") {
    groups = [
      components.filter((_, i) => i % 2 === 0).flat(),
      components.filter((_, i) => i % 2 === 1).flat(),
    ];
  } else {
    groups = [components[0] ?? [], components[1] ?? []];
  }
  const groupSets = groups.map((a) => new Set(a));

  const ids = Object.keys(NATURAL_WONDERS) as NaturalWonderId[];
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (mediterranean && (w < 80 || target <= 10)) {
    // Réserver plusieurs sites africains pour répartir les deux rives.
    const southFirst: NaturalWonderId[] = rng() < 0.5 ? ["nile", "atlas"] : ["atlas", "nile"];
    for (const id of [...southFirst].reverse()) {
      ids.splice(ids.indexOf(id), 1);
      ids.unshift(id);
    }
  }

  const minStart = w <= 40 ? 4 : w < 80 ? 5 : 6;
  const placed: NaturalWonderSite[] = [];
  const used = new Set<NaturalWonderId>(g.tiles.filter((t) => t.naturalWonder).map((t) => t.naturalWonder!));

  const valid = (i: number, startDist: number): boolean => {
    const t = g.tiles[i];
    if (!t || TERRAINS[t.terrain].water || TERRAINS[t.terrain].impassable) return false;
    if (t.owner || t.cityId || t.poi || t.imp || t.road || t.res || t.naturalWonder || claims.has(i) || occupied.has(i) || atl.has(i)) return false;
    if (atlantisNear[i]) return false;
    return origins.every(([q, r]) => hexDist(q, r, t.q, t.r) >= startDist);
  };

  // Quotas : plusieurs merveilles sur chaque continent.
  const quotas = mediterranean
    ? [target - Math.floor(target / 3), Math.floor(target / 3)]
    : [Math.ceil(target / 2), Math.floor(target / 2)];

  for (let n = 0; n < target; n++) {
    const gi = placed.filter((p) => groupSets[0].has(at(p.q, p.r))).length < quotas[0] && (n % 2 === 0 || placed.filter((p) => groupSets[1].has(at(p.q, p.r))).length >= quotas[1])
      ? 0
      : placed.filter((p) => groupSets[1].has(at(p.q, p.r))).length < quotas[1] ? 1 : 0;
    let chosenId: NaturalWonderId | undefined;
    let chosenTile: number | undefined;

    const idOptions = ids.filter((id) => !used.has(id));
    if (mediterranean) {
      const preferred = idOptions.filter((id) => !!NATURAL_WONDERS[id].south === (gi === 1));
      // En Méditerranée historique, chaque site reste sur sa rive d'origine.
      idOptions.splice(0, idOptions.length, ...preferred);
    }

    for (const id of idOptions) {
      const def = NATURAL_WONDERS[id];
      for (const spacing of (w <= 40 ? [5, 3, 2] : w < 80 ? [7, 4, 2] : [10, 6, 3, 2])) {
        for (const startDist of [minStart, 4]) {
          let candidates = groups[gi].filter((i) => valid(i, startDist) && placed.every((p) => hexDist(p.q, p.r, g.tiles[i].q, g.tiles[i].r) >= spacing));
          if (!candidates.length) continue;
          if (mediterranean) {
            const mx = Math.round(def.med[0] * sx), my = Math.round(def.med[1] * sy);
            if (id === "gibraltar" || id === "blue_grotto") {
              const coastal = candidates.filter((i) => nb(g.tiles[i].q, g.tiles[i].r).some(([q, r]) => TERRAINS[g.tiles[at(q, r)].terrain].water));
              if (coastal.length) candidates = coastal;
            }
            candidates.sort((a, b) => hexDist(mx, my, g.tiles[a].q, g.tiles[a].r) - hexDist(mx, my, g.tiles[b].q, g.tiles[b].r) || a - b);
            chosenTile = candidates[0];
          } else {
            chosenTile = candidates[Math.floor(rng() * candidates.length)];
          }
          chosenId = id;
          break;
        }
        if (chosenTile !== undefined) break;
      }
      if (chosenTile !== undefined) break;
    }
    if (chosenId === undefined || chosenTile === undefined) {
      const allLand = components.flat();
      const idOptions2 = ids.filter((id) => !used.has(id));
      for (const id of idOptions2) {
        const candidates = allLand.filter((i) => valid(i, 4) && placed.every((p) => hexDist(p.q, p.r, g.tiles[i].q, g.tiles[i].r) >= 2));
        if (!candidates.length) continue;
        chosenTile = candidates[Math.floor(rng() * candidates.length)];
        chosenId = id;
        break;
      }
    }
    if ((chosenId === undefined || chosenTile === undefined) && g.turn <= 1 && g.cities.length === 0 && isContestedMap(g.activeCivs?.length, g.mapSize)) {
      // Carte disputée : réduire le rayon d'exclusion des merveilles naturelles, sans jamais toucher au départ.
      const allLand = components.flat();
      const id = mediterranean ? ids.find((x) => !used.has(x) && !!NATURAL_WONDERS[x].south === (gi === 1)) : ids.find((x) => !used.has(x));
      for (const d of [3, 2]) {
        const candidates = allLand.filter((i) => valid(i, d) && placed.every((p) => hexDist(p.q, p.r, g.tiles[i].q, g.tiles[i].r) >= 2));
        if (id && candidates.length) {
          chosenId = id;
          chosenTile = candidates[Math.floor(rng() * candidates.length)];
          break;
        }
      }
    }
    if (chosenId === undefined || chosenTile === undefined) continue;
    const t = g.tiles[chosenTile];
    t.naturalWonder = chosenId;
    used.add(chosenId);
    placed.push({ id: chosenId, q: t.q, r: t.r });
  }
  g.naturalWonders = placed;
}

export function civHasNaturalWonder(civ: CivState | undefined, id: NaturalWonderId): boolean {
  return !!civ?.naturalBonuses?.includes(id);
}

/** Une merveille n'apporte son bonus que tant qu'une ville de la civilisation possède sa case. */
export function activeNaturalWonders(g: GameState, cid: CivId): NaturalWonderSite[] {
  if (!g.naturalWonders?.length) return [];
  return g.naturalWonders.filter((nw) => {
    const ti = nw.r * g.w + nw.q;
    return g.tiles[ti]?.naturalWonder === nw.id && g.cities.some((c) => c.owner === cid && c.ownedTiles.includes(ti));
  });
}

export function naturalBonusSnapshot(g: GameState): Map<CivId, NaturalWonderId[]> {
  return new Map(ALL_CIVS.map((cid) => [cid, activeNaturalWonders(g, cid).map((n) => n.id)]));
}

export function syncNaturalWonders(g: GameState): void {
  if (!g.naturalWonders) return;
  const snap = naturalBonusSnapshot(g);
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (!civ) continue;
    const next = snap.get(cid) ?? [];
    if ((civ.naturalBonuses ?? []).join(",") !== next.join(",")) {
      if (next.length) civ.naturalBonuses = next;
      else delete civ.naturalBonuses;
    }
  }
  for (const c of g.cities) {
    const bonuses = snap.get(c.owner) ?? [];
    let h = bonuses.includes("pamukkale") ? 1 : 0;
    if (c.ownedTiles.some((ti) => g.tiles[ti]?.naturalWonder === "vesuvius")) h += 2;
    const loyalty = bonuses.includes("sinai") ? 2 : 0;
    const wonderProd = bonuses.includes("etna");
    if (h !== (c.naturalHygiene ?? 0)) { if (h) c.naturalHygiene = h; else delete c.naturalHygiene; }
    if (loyalty !== (c.naturalLoyalty ?? 0)) { if (loyalty) c.naturalLoyalty = loyalty; else delete c.naturalLoyalty; }
    if (wonderProd !== !!c.naturalWonderProd) { if (wonderProd) c.naturalWonderProd = true; else delete c.naturalWonderProd; }
  }
  for (const u of g.units) {
    const want = u.owner !== "barbarian" && !!UNITS[u.type]?.naval && !!snap.get(u.owner)?.includes("gibraltar");
    if (want !== !!u.naturalNavalBonus) {
      const delta = want ? 1 : -1;
      u.maxMoves = Math.max(1, u.maxMoves + delta);
      if (!u.fortified) u.moves = Math.max(0, u.moves + delta);
      if (want) u.naturalNavalBonus = true;
      else delete u.naturalNavalBonus;
    }
  }
}

export function discoverNaturalWonders(g: GameState): void {
  if (!g.naturalWonders?.some((n) => !n.discoveredBy)) return;
  const order: CivId[] = [g.playerCiv, ...ALL_CIVS.filter((c) => c !== g.playerCiv)];
  for (let k = 0; k < g.naturalWonders.length; k++) {
    const nw = g.naturalWonders[k];
    if (nw.discoveredBy) continue;
    const ti = nw.r * g.w + nw.q;
    const finder = order.find((cid) => {
      const civ = g.civs[cid];
      if (!civ?.alive) return false;
      if (cid === g.playerCiv && g.fog[ti] > 0) return true;
      if (g.cities.some((c) => c.owner === cid && hexDist(c.q, c.r, nw.q, nw.r) <= 3 + c.buildings.reduce((a, id) => a + (BUILDINGS[id]?.vision ?? 0), 0))) return true;
      return g.units.some((u) => u.owner === cid && hexDist(u.q, u.r, nw.q, nw.r) <= (UNITS[u.type].naval ? 3 : 2) + (isDiscoverer(u) ? 1 : 0) + (civ.spec === "explore" ? 1 : 0));
    });
    if (!finder) continue;
    awardNaturalDiscovery(g, k, finder);
  }
}

function awardNaturalDiscovery(g: GameState, k: number, finder: CivId): void {
  const nw = g.naturalWonders![k];
  const def = NATURAL_WONDERS[nw.id];
  g.naturalWonders = g.naturalWonders!.map((n, i) => i === k ? { ...n, discoveredBy: finder } : n);
  const civ = { ...g.civs[finder] };
  if (def.reward === "gold") civ.gold += 25;
  else civ.techProgress = Math.round((civ.techProgress + 25) * 100) / 100;
  g.civs = { ...g.civs, [finder]: civ };
  const rewardFr = def.reward === "gold" ? "+25 Or" : "+25 Science";
  const message = def.icon + " " + CIVS[finder].name + " découvre la merveille naturelle " + def.nameFr + " (" + rewardFr + ").";
  g.log = [message, ...g.log];
  if (finder === g.playerCiv && !g.discovery) {
    g.discovery = {
      title: def.icon + " Merveille naturelle : " + def.nameFr,
      body: "Premier découvreur : " + rewardFr + ". " + def.bonusFr + ", tant qu'une de vos villes possède cette case.",
      titleEn: def.icon + " Natural wonder: " + def.nameEn,
      bodyEn: "First discoverer: " + (def.reward === "gold" ? "+25 Gold" : "+25 Science") + ". " + def.bonusEn + ", while one of your cities controls this tile.",
    };
  }
}

function discoverMultiplayerNaturalWonders(g: GameState): void {
  if (!g.naturalWonders?.some((n) => !n.discoveredBy)) return;
  const fog = g.fog;
  g.fog = new Array<FogState>(fog.length).fill(0);
  try { discoverNaturalWonders(g); } finally { g.fog = fog; }
}

/** L'IA affecte en priorité ses citoyens aux merveilles naturelles de son territoire. */
export function assignAINaturalWonders(g: GameState, c: City): void {
  const center = c.r * g.w + c.q;
  const available = c.ownedTiles.filter((ti) => ti !== center && !!g.tiles[ti]?.naturalWonder && cityCanWorkNaturalWonder(c, g.tiles, ti)
    && !g.cities.some((o) => o.id !== c.id && (o.ownedTiles.includes(ti) || o.workedTiles.includes(ti))));
  const wonders: number[] = [];
  // Un premier citoyen sur chaque merveille, puis le second.
  for (let slot = 1; slot <= NATURAL_WONDER_MAX_CITIZENS; slot++) {
    for (const ti of available) if (citizensOnTile(c, ti) < slot) wonders.push(ti);
  }
  if (!wonders.length) return;
  const civ = g.civs[c.owner];
  const score = (ti: number): number => {
    const [f, p, gold, sci] = tileYields(g.tiles[ti], civ);
    return f * 2 + p + gold + sci;
  };
  for (const ti of wonders) {
    if (citizensOnTile(c, ti) >= tileCitizenCapacity(g.tiles[ti])) continue;
    if (c.workedTiles.length < cityWorkLimit(c, g.tiles)) {
      c.workedTiles = [...c.workedTiles, ti];
    } else {
      let worst = -1;
      for (let k = 0; k < c.workedTiles.length; k++) {
        const current = c.workedTiles[k];
        if (g.tiles[current]?.naturalWonder) continue;
        if (worst < 0 || score(current) < score(c.workedTiles[worst])) worst = k;
      }
      if (worst >= 0) {
        c.workedTiles = [...c.workedTiles];
        c.workedTiles[worst] = ti;
      }
    }
  }
}

/** Bonus de destination pour les colons de l'IA : se rapprocher des merveilles naturelles libres. */
function aiNaturalSettlerScore(g: GameState, cid: CivId, q: number, r: number): number {
  if (!g.naturalWonders?.length) return 0;
  let score = 0;
  for (const nw of g.naturalWonders) {
    const t = g.tiles[nw.r * g.w + nw.q];
    if (!t || (t.owner && t.owner !== cid) || t.owner === cid) continue;
    const d = hexDist(q, r, nw.q, nw.r);
    // L'IA exploite les merveilles à proximité, sans coloniser la merveille elle-même.
    const visible = g.units.some((u) => u.owner === cid && hexDist(u.q, u.r, nw.q, nw.r) <= 4)
      || g.cities.some((c) => c.owner === cid && hexDist(c.q, c.r, nw.q, nw.r) <= 5);
    if (!visible || d > 7) continue;
    score = Math.max(score, d >= 1 && d <= CITY_RADIUS ? 2.5 : (8 - d) * 0.25);
  }
  return score;
}

export function naturalWonderYieldText(id: NaturalWonderId, en = false): string {
  const labels = en ? ["Food", "Production", "Gold", "Science"] : ["Nourriture", "Production", "Or", "Science"];
  return NATURAL_WONDERS[id].yields.map((v, i) => v ? v + " " + labels[i] : "").filter(Boolean).join(", ");
}

export function naturalWonderRules(en = false): string[] {
  const intro = en
    ? "Natural wonders: each map contains at most 10 (8–10 on Normal, 6 on Small, 4 on Tiny), spread across both continents, far from starting positions. They provide fixed, very high base yields. Maximum 2 citizens: up to two citizens of the controlling city can work the same natural wonder, and each receives the full tile yield. Only the city that owns the tile can work it. These tile yields are not increased by terrain, resources or improvements. The unique bonus is extra and applies once while a city controls the tile. The first civilization to see one receives 25 Gold or 25 Science. Workers cannot build on natural wonders, and no city can be founded on them."
    : "Merveilles naturelles : chaque carte en contient au maximum 10 (8 à 10 en Normale, 6 en Petite, 4 en Très petite), réparties sur les deux continents et loin des départs. Elles offrent des rendements de base fixes et très élevés. 2 citoyens max : jusqu'à deux citoyens de la ville propriétaire peuvent exploiter la même merveille naturelle, et chacun reçoit la totalité du rendement de la case. Seule la ville qui possède la case peut l'exploiter. Ces rendements ne sont pas augmentés par le terrain, les ressources ou les aménagements. Le bonus unique s'ajoute une seule fois tant qu'une ville possède la case. La première civilisation qui découvre une merveille reçoit 25 Or ou 25 Science. Les Ouvriers ne peuvent rien y construire et aucune ville ne peut y être fondée.";
  return [intro, ...Object.values(NATURAL_WONDERS).map((n) =>
    n.icon + " " + (en ? n.nameEn : n.nameFr) + " — " + naturalWonderYieldText(n.id, en) + (en ? " (max 2 citizens). " : " (2 citoyens max). ") + (en ? n.bonusEn : n.bonusFr) + ".")];
}

export function migrateNaturalWonders(g: GameState): void {
  if (g.naturalWonders) return;
  placeNaturalWonders(g);
  // Les sites déjà explorés dans une ancienne partie ne déclenchent pas de récompense immédiate.
  g.naturalWonders = (g.naturalWonders ?? []).map((nw) => g.fog[nw.r * g.w + nw.q] > 0 ? { ...nw, discoveredBy: g.playerCiv } : nw);
}

export function refreshNaturalWonderState(prev: GameState): GameState {
  if (!prev.naturalWonders) return prev;
  const undiscoveredVisible = prev.naturalWonders.some((nw) => !nw.discoveredBy && prev.fog[nw.r * prev.w + nw.q] > 0);
  const snap = naturalBonusSnapshot(prev);
  const changed = ALL_CIVS.some((cid) => (prev.civs[cid]?.naturalBonuses ?? []).join(",") !== (snap.get(cid) ?? []).join(","));
  const cityChanged = prev.cities.some((c) => {
    let h = snap.get(c.owner)?.includes("pamukkale") ? 1 : 0;
    const ves = prev.naturalWonders!.find((n) => n.id === "vesuvius");
    if (ves && c.ownedTiles.includes(ves.r * prev.w + ves.q)) h += 2;
    const bonuses = snap.get(c.owner) ?? [];
    return (c.naturalHygiene ?? 0) !== h || (c.naturalLoyalty ?? 0) !== (bonuses.includes("sinai") ? 2 : 0) || !!c.naturalWonderProd !== bonuses.includes("etna");
  });
  const unitChanged = prev.units.some((u) => {
    const want = u.owner !== "barbarian" && !!UNITS[u.type]?.naval && !!snap.get(u.owner)?.includes("gibraltar");
    return want !== !!u.naturalNavalBonus;
  });
  if (!undiscoveredVisible && !changed && !cityChanged && !unitChanged) return prev;
  const g: GameState = {
    ...prev,
    cities: prev.cities.map((c) => ({ ...c })),
    units: prev.units.map((u) => ({ ...u })),
    civs: Object.fromEntries(ALL_CIVS.map((cid) => [cid, { ...prev.civs[cid] }])) as Record<CivId, CivState>,
  };
  if (undiscoveredVisible) {
    for (let k = 0; k < g.naturalWonders!.length; k++) {
      const nw = g.naturalWonders![k];
      if (!nw.discoveredBy && g.fog[nw.r * g.w + nw.q] > 0) awardNaturalDiscovery(g, k, g.playerCiv);
    }
  }
  syncNaturalWonders(g);
  return g;
}

export function ensureViableStarts(tiles: Tile[], starts: Record<CivId, [number, number]>, active: CivId[], atlantisTiles: [number, number][]): Record<CivId, [number, number]> {
  const atl = new Set(atlantisTiles.map(([q, r]) => r * MAP_W + q));
  const passable = (q: number, r: number): boolean => {
    if (!inBounds(q, r)) return false;
    const t = tiles[idx(q, r)];
    return !!t && !atl.has(idx(q, r)) && !t.atlantis && !t.naturalWonder && t.poi !== "atlantis" && !TERRAINS[t.terrain].water && !TERRAINS[t.terrain].impassable;
  };
  const viable = (p: [number, number] | undefined): p is [number, number] =>
    !!p && passable(p[0], p[1]) && neighbors(p[0], p[1]).some(([q, r]) => passable(q, r));
  const out = { ...starts };
  const fixed: [number, number][] = [];
  const separated = (p: [number, number], d: number) => fixed.every((o) => hexDist(o[0], o[1], p[0], p[1]) >= d);
  const pending: CivId[] = [];
  // Conserver tous les départs déjà valides : la concurrence rapprochée entre civilisations est voulue.
  for (const cid of active) {
    const p = starts[cid];
    if (viable(p) && separated(p, MIN_CITY_DISTANCE)) fixed.push([p[0], p[1]]);
    else pending.push(cid);
  }
  for (const cid of pending) {
    const origin: [number, number] = starts[cid] && inBounds(starts[cid][0], starts[cid][1]) ? starts[cid] : [Math.floor(MAP_W / 2), Math.floor(MAP_H / 2)];
    let best: Tile | null = null;
    for (const d of [MIN_CITY_DISTANCE, 2]) {
      let bestScore = Infinity;
      for (const t of tiles) {
        const p: [number, number] = [t.q, t.r];
        if (!viable(p) || !separated(p, d)) continue;
        const score = hexDist(origin[0], origin[1], t.q, t.r);
        if (score < bestScore) { bestScore = score; best = t; }
      }
      if (best) break;
    }
    if (!best) throw new Error("Aucun départ terrestre valide disponible sur cette carte.");
    delete best.poi;
    out[cid] = [best.q, best.r];
    fixed.push([best.q, best.r]);
  }
  return out;
}

export function initGame(playerCiv: CivId, playerLeader: string, founder?: FounderProfile, options?: { mapType?: MapType; mapSeed?: number; mapPresetId?: string; speed?: GameSpeed; mapSize?: MapSize; difficulty?: Difficulty; civCount?: number; requiredCivs?: CivId[] }): GameState {
  uidCounter = 1;
  const mapSize = applyMapSize(options?.mapSize);
  const mapType: MapType = options?.mapType ?? "continents";
  const wrapX = isWrappingMapType(mapType);
  setMapWrapX(wrapX);
  const difficulty: Difficulty = options?.difficulty === "easy" || options?.difficulty === "hard" || options?.difficulty === "emperor" ? options.difficulty : "normal";
  const requiredCivs: CivId[] = options?.requiredCivs && options.requiredCivs.length > 0
    ? (options.requiredCivs.includes(playerCiv) ? options.requiredCivs : [playerCiv, ...options.requiredCivs])
    : [playerCiv];
  const civCount = clampCivCount(options?.civCount, mapSize, requiredCivs.length);
  const civPickRng = seededRand(((options?.mapSeed ?? (1000 + Math.floor(Math.random() * 900000))) ^ 0x9e3779b9) >>> 0);
  const activeCivs = pickActiveCivs(requiredCivs, civCount, civPickRng);
  const activeSet = new Set<CivId>(activeCivs);
  let tiles: Tile[];
  let atlantisTiles: [number, number][] = ATLANTIS.map(([q, r]) => [q, r] as [number, number]);
  let starts: Record<CivId, [number, number]> = Object.fromEntries(ALL_CIVS.map((c) => [c, CIVS[c].start])) as Record<CivId, [number, number]>;
  let mapSeed = options?.mapSeed;
  let mapPresetId: string | undefined = options?.mapPresetId;
  let mapLabelFr = "Méditerranée historique";
  if (mapType === "pangaea" || mapType === "earth" || mapType === "archipelago") {
    const gen = generateWorldMap(mapType as WorldMapKind, options?.mapSeed, activeCivs);
    tiles = gen.tiles;
    atlantisTiles = gen.atlantisTiles;
    starts = gen.starts;
    mapSeed = gen.seed;
    mapLabelFr = gen.nameFr;
  } else if (mapType === "continents") {
    const gen = generateRandomContinentsMap(options?.mapSeed, options?.mapPresetId, activeCivs);
    tiles = gen.tiles;
    atlantisTiles = gen.atlantisTiles;
    starts = gen.starts;
    mapSeed = gen.seed;
    mapPresetId = gen.presetId;
    mapLabelFr = gen.nameFr;
  } else {
    tiles = generateMap(options?.mapSeed ?? (753 + Math.floor(Math.random() * 500)));
    {
      const sx = (MAP_W - 1) / 79, sy = (MAP_H - 1) / 51;
      const q = Math.max(1, Math.min(MAP_W - 3, Math.round(2 * sx)));
      const r = Math.max(1, Math.min(MAP_H - 3, Math.round(31 * sy)));
      atlantisTiles = atlantisCluster(Math.min(q, MAP_W - 4), r);
      for (const [aq, ar] of atlantisTiles) {
        const t = tiles[ar * MAP_W + aq];
        if (t) { t.terrain = "plains"; delete t.res; }
      }
      for (const t of tiles) {
        if (t.terrain === "coast" && atlantisTiles.some(([aq, ar]) => hexDist(aq, ar, t.q, t.r) <= 1)) t.terrain = "ocean";
      }
    }
    starts = Object.fromEntries(ALL_CIVS.map((c) => {
      if (c === "vandals") return [c, CIVS[c].start];
      const [q, r] = CIVS[c].start;
      const sx = (MAP_W - 1) / 79, sy = (MAP_H - 1) / 51;
      return [c, [Math.max(1, Math.min(MAP_W - 2, Math.round(q * sx))), Math.max(1, Math.min(MAP_H - 2, Math.round(r * sy)))]];
    })) as Record<CivId, [number, number]>;
  }
  const civs = {} as Record<CivId, CivState>;
  for (const cid of ALL_CIVS) {
    const diplo = {} as Record<CivId, DiploRel>;
    for (const o of ALL_CIVS) diplo[o] = { met: false, status: "peace", tension: CIVS[o].personality === "aggressive" ? 25 : 5, grievances: [] };
    const leaderId = cid === playerCiv ? playerLeader : CIVS[cid].leaders[0].id;
    civs[cid] = {
      id: cid, leaderId, isPlayer: cid === playerCiv, alive: cid !== "vandals" && activeSet.has(cid),
      gold: 40, sci: 0, techs: [], currentTech: "agriculture", techProgress: 0, cityIdx: 0, diplo,
      firstTechDiscounts: [], greatPeople: [], raceMod: 0,
      spec: cid === playerCiv ? undefined : "build",
      ...(cid === playerCiv && founder ? { founder } : {}),
    };
  }
  starts = ensureViableStarts(tiles, starts, activeCivs, atlantisTiles);
  {
    const crowded = isContestedMap(activeCivs.length, mapSize);
    const atlInit = new Set(atlantisTiles.map(([q, r]) => r * MAP_W + q));
    const minStartDist = (t: Tile) => Math.min(...activeCivs.map((c) => hexDist(t.q, t.r, starts[c][0], starts[c][1])));
    // Libérer seulement les départs occupés par un point d'intérêt et le premier anneau des campements.
    for (const t of tiles) {
      if (atlInit.has(idx(t.q, t.r)) || !t.poi || t.poi === "atlantis") continue;
      const d = minStartDist(t);
      if (d !== 0 && !(t.poi === "barb_camp" && d <= 1)) continue;
      const kind = t.poi;
      delete t.poi;
      const radii = crowded ? (kind === "barb_camp" ? [3, 2] : [2]) : (kind === "barb_camp" ? [5, 3, 2] : [3, 2]);
      for (const minD of radii) {
        const moved = tiles
          .filter((o) => !o.poi && !o.naturalWonder && !atlInit.has(idx(o.q, o.r)) && !TERRAINS[o.terrain].impassable
            && (kind === "wreck" ? TERRAINS[o.terrain].water : !TERRAINS[o.terrain].water) && minStartDist(o) >= minD)
          .sort((a, b) => hexDist(a.q, a.r, t.q, t.r) - hexDist(b.q, b.r, t.q, t.r))[0];
        if (moved) { moved.poi = kind; break; }
      }
    }
    const factor = crowdedBarbFactor(activeCivs.length, mapSize);
    if (factor < 1) {
      const camps = tiles.filter((t) => t.poi === "barb_camp" && !atlInit.has(idx(t.q, t.r)));
      const target = camps.length ? Math.max(1, Math.round(camps.length * factor)) : 0;
      const keep = new Set<Tile>();
      for (let k = 0; k < target; k++) keep.add(camps[Math.floor(k * camps.length / target)]);
      for (const c of camps) if (!keep.has(c)) delete c.poi;
    }
  }
  const units: Unit[] = [];
  for (const cid of activeCivs) {
    const [sq, sr] = starts[cid] ?? CIVS[cid].start;
    const walkable = ([nq, nr]: [number, number]) => !TERRAINS[tiles[idx(nq, nr)].terrain].water && !TERRAINS[tiles[idx(nq, nr)].terrain].impassable;
    const originalNb = neighbors(sq, sr).find(walkable) ?? [sq, sr];
    const nbConflict = units.some((u) => u.q === originalNb[0] && u.r === originalNb[1]) || activeCivs.some((c) => c !== cid && starts[c][0] === originalNb[0] && starts[c][1] === originalNb[1]);
    const nb = nbConflict
      ? (neighbors(sq, sr).find(([nq, nr]) => walkable([nq, nr]) && !atlantisTiles.some(([a, b]) => a === nq && b === nr) && tiles[idx(nq, nr)].poi !== "barb_camp" && !units.some((u) => u.q === nq && u.r === nr) && !activeCivs.some((c) => starts[c][0] === nq && starts[c][1] === nr)) ?? [sq, sr])
      : originalNb;
    units.push(createUnit("settler", cid, sq, sr, civs[cid]));
    units.push(createUnit("warrior", cid, nb[0], nb[1], civs[cid]));
  }
  for (const t of tiles) {
    if (t.poi === "barb_camp" && !units.some((u) => u.q === t.q && u.r === t.r)) {
      units.push({ id: nextId("b"), type: "barb_warrior", owner: "barbarian", q: t.q, r: t.r, hp: 10, maxHp: 10, moves: 1, maxMoves: 1, atkBonus: 0, kills: 0, ruinsFound: 0, loyalty: 100 });
    }
  }
  const g: GameState = {
    turn: 1, w: MAP_W, h: MAP_H, tiles, units, cities: [], civs, playerCiv,
    fog: new Array<FogState>(MAP_W * MAP_H).fill(0),
    firstDiscovererByTech: {},
    worldWondersBuilt: {},
    eraRace: {},
    claimedGreatPeople: [],
    attackAlerts: [],
    darkAge: initialDarkAge(),
    log: [`🏛 753 av. J.-C. — Vous guidez ${CIVS[playerCiv].name}. Fondez votre capitale avec votre Colon !`, "🗺 Explorez le brouillard : ruines antiques sur terre et épaves en mer."],
    discovery: null, warAlert: null, victory: null,
    mapType, mapSeed, mapPresetId, atlantisTiles, mapSize, wrapX, circumnavigation: null, civCount, activeCivs, territoryVersion: 3, diplomacy: initialDiplomacy(), espionage: initialEspionage(), congress: initialCongress(), culturalStats: { flips: 0, warnings: 0 }, difficulty,
  };
  g.log.unshift("🗺 Carte : " + mapLabelFr + ".");
  if (founder) normalizeGreekFounder(g.civs[playerCiv]);
  if (founder) g.log.unshift("👑 " + founder.name + ", " + founder.title + ", prend la tête de " + CIVS[playerCiv].name + ".");
  placeNaturalWonders(g);
  g.fog = recomputeFog(g);
  discoverNaturalWonders(g);
  applyGameSpeed(g, options?.speed === "fast" ? "fast" : "normal");
  enrichAtlantis(g);
  // Extra AI starting units based on difficulty (v12.17)
  const diffMod = DIFFICULTY_MODS[difficulty];
  if (diffMod.extraWarriors > 0 || diffMod.extraWorkers > 0 || diffMod.extraSettlers > 0) {
    for (const cid of activeCivs) {
      if (cid === playerCiv) continue;
      const anchor = g.units.find((u) => u.owner === cid && u.type === "settler") ?? g.units.find((u) => u.owner === cid);
      if (!anchor) continue;
      const spawnExtra = (type: string) => {
        const spot = neighbors(anchor.q, anchor.r).find(([nq, nr]) => {
          const t = g.tiles[idx(nq, nr)];
          return t && !t.naturalWonder && !TERRAINS[t.terrain].water && !TERRAINS[t.terrain].impassable && !g.units.some((u) => u.q === nq && u.r === nr) && !(g.naturalWonders ?? []).some((nw) => hexDist(nw.q, nw.r, nq, nr) <= 3);
        });
        if (spot) g.units.push(createUnit(type, cid, spot[0], spot[1], g.civs[cid], undefined, g));
      };
      for (let k = 0; k < diffMod.extraWarriors; k++) spawnExtra("warrior");
      for (let k = 0; k < diffMod.extraWorkers; k++) spawnExtra("worker");
      for (let k = 0; k < diffMod.extraSettlers; k++) spawnExtra("settler");
    }
  }
  return g;
}

export function healNaturalWonderUnits(g: GameState): void {
  const nw = g.naturalWonders?.find((n) => n.id === "cedars");
  if (!nw) return;
  const ti = nw.r * g.w + nw.q;
  const owner = g.cities.find((c) => c.ownedTiles.includes(ti))?.owner;
  if (!owner) return;
  for (const u of g.units) {
    if (u.owner === owner && u.hp > 0 && u.hp < u.maxHp && hexDist(u.q, u.r, nw.q, nw.r) <= 2) u.hp = Math.min(u.maxHp, u.hp + 1);
  }
}

export function healAmount(u: Unit, g: GameState): number {
  const city = g.cities.find((c) => c.owner === u.owner && c.q === u.q && c.r === u.r);
  const base = !city ? 2 : city.buildings.includes("aqueduct") ? 8 : 4;
  return gameSpeed(g) === "fast" ? base * 2 : base;
}

export type RuinRewardKind = "map" | "gold" | "science" | "xp";

export function rollRuinReward(rng: () => number = Math.random): RuinRewardKind {
  const r = rng();
  if (r < 0.30) return "map";
  const rest = (r - 0.30) / 0.70;
  if (rest < 1 / 3) return "gold";
  if (rest < 2 / 3) return "science";
  return "xp";
}

export function triggerPoi(g: GameState, u: Unit, tile: Tile): void {
  const kind = tile.poi;
  if (!kind || u.owner === "barbarian") return;
  tile.poi = undefined;
  const civ = g.civs[u.owner];
  if (kind === "atlantis") {
    grantGreatPerson(g, u.owner, "gp_atlas", u);
    const body = `${CIVS[u.owner].name} découvre le Sanctuaire de l'Atlantide et recrute Atlas d'Atlantide (+4 Science, +4 Prod, +4 Or une fois fusionné dans une ville).`;
    g.discovery = { title: "✨ Sanctuaire de l'Atlantide", body };
    g.log.unshift(`✨ ${body}`);
    return;
  }
  if (kind === "barb_camp") {
    civ.gold += 35;
    awardKillXp(u, g);
    if (u.owner === g.playerCiv) {
      g.discovery = { title: "🔥 Campement barbare détruit !", body: "+35 Or pillés et +1 victoire d'XP pour votre unité !" };
      g.log.unshift(`🔥 ${UNITS[u.type].name} détruit un campement barbare (+35 Or, +1 victoire) !`);
    }
    return;
  }
  const wasDisc = isDiscoverer(u);
  u.ruinsFound = (u.ruinsFound ?? 0) + 1;
  if (!wasDisc && isDiscoverer(u)) {
    u.maxMoves += 1; u.moves += 1;
    if (u.owner === g.playerCiv) g.log.unshift(`🧭 ${UNITS[u.type].name} devient Découvreur (+1 MOUV, +1 vision) !`);
  }
  const reward = rollRuinReward();
  const era = getCivEra(civ);
  const title = kind === "ruin" ? "🏛 Ruines antiques explorées !" : "⚓ Épave antique fouillée !";
  const titleEn = kind === "ruin" ? "🏛 Ancient Ruins Explored!" : "⚓ Ancient Shipwreck Searched!";
  let body = "";
  let bodyEn = "";
  if (reward === "map") {
    const radius = 6;
    if (u.owner === g.playerCiv) {
      forEachHexInRadius(u.q, u.r, radius, (q, r) => {
        if (g.fog[idx(q, r)] === 0) g.fog[idx(q, r)] = 1;
      }, g.w, g.h, !!g.wrapX);
    }
    body = `Carte de la région découverte ! Le brouillard se dissipe sur ${radius} cases autour de la ruine.`;
    bodyEn = `Regional map discovered! Fog of war is cleared across ${radius} tiles around the ruin.`;
  } else if (reward === "gold") {
    const amt = 18 + era * 3;
    civ.gold += amt;
    body = `Petite bourse antique découverte : +${amt} Or !`;
    bodyEn = `Small ancient purse found: +${amt} Gold!`;
  } else if (reward === "science") {
    const amt = 10 + era * 2;
    civ.techProgress += amt;
    body = `Tablettes savantes déchiffrées : +${amt} Science !`;
    bodyEn = `Ancient scholarly tablets deciphered: +${amt} Science!`;
  } else {
    const res = awardUnitXp(u, 5, g);
    const nextT = nextXpThreshold(res.xp);
    if (res.promoted) {
      body = `Reliques d'entraînement : ${UNITS[u.type].name} gagne +5 XP (${res.xp} XP) et atteint le palier +${res.nextBonus} ATT !`;
      bodyEn = `Training relics: ${UNITS[u.type].name} gains +5 XP (${res.xp} XP) and reaches the +${res.nextBonus} ATK tier!`;
    } else if (nextT !== null) {
      body = `Reliques d'entraînement : ${UNITS[u.type].name} gagne +5 XP (${res.xp}/${nextT} XP, bonus actuel +${res.nextBonus} ATT).`;
      bodyEn = `Training relics: ${UNITS[u.type].name} gains +5 XP (${res.xp}/${nextT} XP, current bonus +${res.nextBonus} ATK).`;
    } else {
      body = `Reliques d'entraînement : ${UNITS[u.type].name} gagne +5 XP (${res.xp} XP, palier max +3 ATT atteint).`;
      bodyEn = `Training relics: ${UNITS[u.type].name} gains +5 XP (${res.xp} XP, max +3 ATK tier reached).`;
    }
  }
  if (u.owner === g.playerCiv) {
    g.discovery = { title, body, titleEn, bodyEn };
    g.log.unshift(`${title} ${body}`);
  }
}


// ─── V8 : CRÉATION DU DIRIGEANT ET VICTOIRES ────────────────────────────────
export type FounderEffect = "atk" | "def" | "hp" | "food" | "prod" | "gold" | "sci" | "foodPct" | "prodPct" | "goldPct" | "sciPct" | "trade" | "hygiene" | "growth" | "cityDef" | "upkeep" | "wonderCost" | "buildingCost" | "unitCost" | "workerMov" | "workerCharges" | "navalMov" | "navalAtk" | "range" | "captureGold" | "militaryMov";
export interface FounderAnswer { text: string; trait: string; effects: Partial<Record<FounderEffect, number>>; }
export interface FoundingDef {
  identity: string; story: string; sage: string; defaultName: string; titles: string[];
  q: { q: string; a: FounderAnswer[] }[];
}
export interface FounderProfile { name: string; title: string; answers: number[]; effects: Partial<Record<FounderEffect, number>>; }
export type VictoryId = "wonders" | "military" | "atlantis" | "science" | "trade";
export interface SetupFlow { step: 1 | 2 | 3 | 4; civ: CivId; answers: number[]; name: string; }

export const FOUNDING: Record<string, FoundingDef> = {
 "macedon": {
  "identity": "Un royaume de phalanges disciplinées et de cavaliers royaux, forgé pour unir et conquérir.",
  "story": "Dans les plaines de Pella, les compagnons et les fantassins se rassemblent autour de la bannière du soleil d'or. Quel destin choisirez-vous pour la Macédoine ?",
  "sage": "Le précepteur de Miéza",
  "defaultName": "Alexandre",
  "titles": ["Basileus", "Maître de la Phalange", "Conquérant de l'Orient"],
  "q": [
   {
    "q": "Sur quel pilier reposera la puissance de Pella ?",
    "a": [
     { "text": "Sur la sarisse et la discipline de fer de la phalange.", "trait": "Stratège de la phalange", "effects": { "atk": 1, "def": 1 } },
     { "text": "Sur les charges fulgurantes des cavaliers Hétairoi.", "trait": "Chef des Compagnons", "effects": { "militaryMov": 1, "captureGold": 20 } },
     { "text": "Sur les mines d'or du Pangée et des cités prospères.", "trait": "Trésorier royal", "effects": { "gold": 2, "prod": 1 } }
    ]
   },
   {
    "q": "Comment unirez-vous les peuples sous votre couronne ?",
    "a": [
     { "text": "En fondant des cités nouvelles qui rayonnent de culture.", "trait": "Fondateur d'Alexandries", "effects": { "buildingCost": 15, "growth": 10 } },
     { "text": "En ouvrant des écoles royales et des échanges savants.", "trait": "Élève d'Aristote", "effects": { "sci": 1, "gold": 1 } },
     { "text": "En forgeant des armes et des arsenaux sans relâche.", "trait": "Maître des arsenaux", "effects": { "unitCost": 12, "prodPct": 10 } }
    ]
   },
   {
    "q": "Quand la campagne s'étire loin des frontières, qu'exigez-vous ?",
    "a": [
     { "text": "Des soldats endurcis capables de tenir chaque siège.", "trait": "Vétéran d'Aigai", "effects": { "hp": 3, "upkeep": 10 } },
     { "text": "Des routes commerciales sûres pour nourrir l'empire.", "trait": "Intendant royal", "effects": { "trade": 15, "food": 1 } },
     { "text": "Des forteresses solides pour garder nos provinces.", "trait": "Gardien des Balkans", "effects": { "cityDef": 2, "hygiene": 1 } }
    ]
   }
  ]
 },
 "babylon": {
  "identity": "Un empire de lois gravées, de canaux fertiles et d'observatoires tournés vers les étoiles.",
  "story": "Entre le Tigre et l'Euphrate, les briques d'argile sèchent au soleil tandis que les scribes préparent les premières tablettes. Quelle Babylone bâtirez-vous ?",
  "sage": "Le grand prêtre d'Esagila",
  "defaultName": "Hammurabi",
  "titles": ["Roi législateur", "Gardien de l'Euphrate", "Bâtisseur de Babylone"],
  "q": [
   {
    "q": "Quelle fondation rendra Babylone éternelle ?",
    "a": [
     { "text": "Des lois justes et une administration ordonnée.", "trait": "Législateur", "effects": { "gold": 2, "hygiene": 1 } },
     { "text": "Des canaux d'irrigation et des jardins luxuriants.", "trait": "Maître des eaux", "effects": { "food": 2, "growth": 10 } },
     { "text": "Des remparts émaillés et des portes imprenables.", "trait": "Protecteur d'Ishtar", "effects": { "cityDef": 3, "def": 1 } }
    ]
   },
   {
    "q": "Que doivent préserver vos scribes sur leurs tablettes ?",
    "a": [
     { "text": "Le mouvement des astres et les secrets des nombres.", "trait": "Astronome chaldéen", "effects": { "sci": 1, "gold": 1 } },
     { "text": "Les plans de merveilles et de ziggourats monumentales.", "trait": "Architecte royal", "effects": { "wonderCost": 15, "prod": 1 } },
     { "text": "Les contrats des marchands et les routes caravanières.", "trait": "Banquier de l'Euphrate", "effects": { "trade": 18, "goldPct": 10 } }
    ]
   },
   {
    "q": "Comment vos cités résisteront-elles aux crises ?",
    "a": [
     { "text": "Par des greniers pleins et une hygiène irréprochable.", "trait": "Bienfaiteur", "effects": { "hygiene": 2, "foodPct": 10 } },
     { "text": "Par des ouvriers rapides qui relèvent tout en un saison.", "trait": "Maître d'œuvre", "effects": { "workerMov": 1, "workerCharges": 1 } },
     { "text": "Par une garde royale disciplinée sur chaque rempart.", "trait": "Gardien de Marduk", "effects": { "def": 1, "hp": 2 } }
    ]
   }
  ]
 },
 "iberia": {
  "identity": "Des peuples fiers des sierras, maîtres de la guérilla, des forteresses et des mines d'argent.",
  "story": "Sur les hauteurs d'un castro dominant la vallée, les chefs ibères et lusitaniens scellent leur alliance. Quelle voie suivra votre peuple ?",
  "sage": "L'ancien de Tartessos",
  "defaultName": "Viriathe",
  "titles": ["Chef des Sierras", "Seigneur d'Argent", "Défenseur indomptable"],
  "q": [
   {
    "q": "Quelle est la plus grande force des peuples d'Ibérie ?",
    "a": [
     { "text": "La guérilla dans les collines et les forêts profondes.", "trait": "Maître des embuscades", "effects": { "def": 2, "militaryMov": 1 } },
     { "text": "L'argent et le fer tirés de nos montagnes.", "trait": "Seigneur des mines", "effects": { "gold": 2, "prod": 1 } },
     { "text": "La lame falcata et la bravoure de nos guerriers.", "trait": "Forgeron de falcata", "effects": { "atk": 1, "unitCost": 10 } }
    ]
   },
   {
    "q": "Comment ferez-vous prospérer vos cités fortifiées ?",
    "a": [
     { "text": "En commerçant par mer et par terre depuis nos comptoirs.", "trait": "Marchand de Tartessos", "effects": { "trade": 20, "goldPct": 10 } },
     { "text": "En érigeant des remparts que nul siège ne fera céder.", "trait": "Héros de Numance", "effects": { "cityDef": 3, "buildingCost": 10 } },
     { "text": "En cultivant nos vallées d'oliviers et de vignobles.", "trait": "Seigneur de Bétique", "effects": { "food": 2, "hygiene": 1 } }
    ]
   },
   {
    "q": "Face aux grands empires qui convoitent vos terres, que choisissez-vous ?",
    "a": [
     { "text": "Des éclaireurs et des frondeurs à longue portée.", "trait": "Œil des Baléares", "effects": { "range": 1, "atk": 1 } },
     { "text": "Des ouvriers aguerris pour bâtir routes et mines.", "trait": "Bâtisseur des sierras", "effects": { "workerMov": 1, "prodPct": 10 } },
     { "text": "L'étude des écritures et des savoirs de la Méditerranée.", "trait": "Scribe d'Emporion", "effects": { "sci": 1, "gold": 1 } }
    ]
   }
  ]
 },
 "scythia": {
  "identity": "Des cavaliers indomptables des steppes, rapides comme le vent et maîtres de l'arc composite.",
  "story": "Dans les vastes herbes au nord de la mer Noire, les clans scythes rassemblent leurs troupeaux et leurs chevaux. Quelle légende écrirez-vous ?",
  "sage": "La chamane de Tabiti",
  "defaultName": "Tomyris",
  "titles": ["Reine des Steppes", "Flèche du Vent", "Seigneur des Kourganes"],
  "q": [
   {
    "q": "Comment vos guerriers domineront-ils la steppe ?",
    "a": [
     { "text": "Par la vitesse de nos chevaux et la pluie de nos flèches.", "trait": "Cavalier du vent", "effects": { "militaryMov": 1, "atk": 1 } },
     { "text": "Par des raids audacieux qui emplissent nos chariots d'or.", "trait": "Pillard des steppes", "effects": { "captureGold": 25, "upkeep": 15 } },
     { "text": "Par l'endurance et la solidarité de nos clans.", "trait": "Chef de horde", "effects": { "hp": 3, "food": 1 } }
    ]
   },
   {
    "q": "Où puisez-vous la richesse de votre peuple ?",
    "a": [
     { "text": "Dans les pâturages infinis et les haras royaux.", "trait": "Maître des troupeaux", "effects": { "food": 2, "prod": 1 } },
     { "text": "Dans l'orfèvrerie d'or et le commerce de la mer Noire.", "trait": "Orfèvre de Koul-Oba", "effects": { "gold": 2, "trade": 15 } },
     { "text": "Dans la sagesse de nos voyageurs et éclaireurs.", "trait": "Disciple d'Anacharsis", "effects": { "sci": 1, "gold": 1 } }
    ]
   },
   {
    "q": "Comment protégerez-vous vos kourganes et vos cités ?",
    "a": [
     { "text": "En levant vite de nouveaux cavaliers prêts au combat.", "trait": "Appel des clans", "effects": { "unitCost": 15, "prod": 1 } },
     { "text": "En bâtissant des refuges solides et salubres.", "trait": "Gardien de Néapolis", "effects": { "cityDef": 2, "hygiene": 2 } },
     { "text": "En aménageant rapidement chaque plaine conquise.", "trait": "Guide nomade", "effects": { "workerMov": 1, "workerCharges": 1 } }
    ]
   }
  ]
 },
 "persia": {
  "identity": "Un empire de routes royales, de tolérance éclairée et de jardins somptueux reliant les peuples de l'Orient au monde entier.",
  "story": "Sur le haut plateau de Persépolis, les tribus iraniennes se rassemblent au lever du soleil pour bâtir un royaume universel. Quel genre d'empire serons-nous ?",
  "sage": "Le mage d'Ecbatane",
  "defaultName": "Cyrus",
  "titles": ["Roi des Rois", "Maître des Quatre Coins", "Seigneur de la Route Royale"],
  "q": [
   {
    "q": "Comment gouverner des peuples si nombreux et si différents ?",
    "a": [
     { "text": "Par des satrapies riches reliées par des routes royales rapides.", "trait": "Bâtisseur de routes", "effects": { "trade": 20, "gold": 1 } },
     { "text": "Par une garde d'Immortels invincible et disciplinée.", "trait": "Roi conquérant", "effects": { "atk": 1, "hp": 2 } },
     { "text": "Par des jardins d'abondance et des canaux fertiles.", "trait": "Seigneur des Paradis", "effects": { "food": 2, "hygiene": 2 } }
    ]
   },
   {
    "q": "Quelle richesse fera rayonner Persépolis pour les siècles à venir ?",
    "a": [
     { "text": "L'or des caravanes et des trésors impériaux.", "trait": "Trésorier impérial", "effects": { "goldPct": 15, "buildingCost": 10 } },
     { "text": "Des palais et merveilles grandioses gravés dans la pierre.", "trait": "Architecte royal", "effects": { "prodPct": 12, "wonderCost": 15 } },
     { "text": "La sagesse des mages, des astronomes et des médecins.", "trait": "Roi éclairé", "effects": { "sciPct": 15, "sci": 1 } }
    ]
   },
   {
    "q": "Quand les frontières s'étendent vers l'horizon, quelle est votre priorité ?",
    "a": [
     { "text": "Des armées mobiles capables de frapper vite sur chaque front.", "trait": "Stratège achéménide", "effects": { "militaryMov": 1, "upkeep": 10 } },
     { "text": "Des cités fortifiées et des frontières inviolables.", "trait": "Gardien des portes", "effects": { "cityDef": 2, "def": 1 } },
     { "text": "Des ouvriers infatigables pour aménager chaque province.", "trait": "Intendant des provinces", "effects": { "workerMov": 1, "workerCharges": 1 } }
    ]
   }
  ]
 },
 "rome": {
  "identity": "Une civilisation de lois, de discipline et de grands ouvrages, appelée à unir les peuples sous un même ordre.",
  "story": "Sur les collines du Palatin, un groupe s'était réuni pour enfin sortir de l'âge sombre et fonder une civilisation. Quel genre de civilisation serons-nous ?",
  "sage": "Le vieux sage du Palatin",
  "defaultName": "Romulus",
  "titles": [
   "Consul",
   "Gardien de la Loi",
   "Bâtisseur éternel"
  ],
  "q": [
   {
    "q": "Quand la peur divise le peuple, sur quoi doit reposer l'autorité ?",
    "a": [
     {
      "text": "Sur la force de ceux qui marchent en première ligne.",
      "trait": "Conquérant",
      "effects": {
       "atk": 1,
       "unitCost": 10
      }
     },
     {
      "text": "Sur la loi, qui protège chacun derrière les mêmes remparts.",
      "trait": "Législateur",
      "effects": {
       "cityDef": 2,
       "upkeep": 15
      }
     },
     {
      "text": "Sur le travail commun, qui transforme une colline en cité.",
      "trait": "Bâtisseur",
      "effects": {
       "prod": 1,
       "buildingCost": 10
      }
     }
    ]
   },
   {
    "q": "Que devons-nous faire des terres et des peuples que nous rencontrerons ?",
    "a": [
     {
      "text": "Les conquérir et rapporter leurs richesses à Rome.",
      "trait": "Triomphateur",
      "effects": {
       "captureGold": 40,
       "atk": 1
      }
     },
     {
      "text": "Les relier à nous par des routes et des échanges.",
      "trait": "Unificateur",
      "effects": {
       "trade": 20,
       "workerMov": 1
      }
     },
     {
      "text": "Leur offrir l'eau, la santé et une vie meilleure.",
      "trait": "Bienfaiteur",
      "effects": {
       "hygiene": 1,
       "food": 1
      }
     }
    ]
   },
   {
    "q": "Quelle trace Rome doit-elle laisser dans mille ans ?",
    "a": [
     {
      "text": "Des monuments qui défieront le temps.",
      "trait": "Monumental",
      "effects": {
       "wonderCost": 20,
       "prod": 1
      }
     },
     {
      "text": "Une armée dont la discipline ne faiblira jamais.",
      "trait": "Invincible",
      "effects": {
       "def": 1,
       "hp": 2
      }
     },
     {
      "text": "Un savoir transmis de génération en génération.",
      "trait": "Érudit",
      "effects": {
       "sci": 1,
       "sciPct": 10
      }
     }
    ]
   }
  ]
 },
 "carthage": {
  "identity": "Une puissance maritime et marchande, maîtresse des ports, des caravanes et des routes de la Méditerranée.",
  "story": "Sur les rivages puniques, les navigateurs phéniciens conduits par Didon ont tiré leurs navires sur le sable. Face à la mer immense, ils se demandent quelle cité nouvelle ils vont bâtir.",
  "sage": "La sage gardienne du port",
  "defaultName": "Didon",
  "titles": [
   "Suffète",
   "Maître des mers",
   "Prince des marchands"
  ],
  "q": [
   {
    "q": "La mer peut enrichir comme elle peut engloutir. Pourquoi lui faire confiance ?",
    "a": [
     {
      "text": "Parce que le commerce rapproche ceux que la distance sépare.",
      "trait": "Marchand",
      "effects": {
       "trade": 30,
       "gold": 1
      }
     },
     {
      "text": "Parce qu'elle appartient à ceux qui osent la dominer.",
      "trait": "Amiral",
      "effects": {
       "navalAtk": 2,
       "navalMov": 1
      }
     },
     {
      "text": "Parce qu'au-delà de l'horizon se trouvent des connaissances nouvelles.",
      "trait": "Explorateur",
      "effects": {
       "sci": 2
      }
     }
    ]
   },
   {
    "q": "Didon a acheté cette terre avec ruse. La richesse est-elle une vertu ?",
    "a": [
     {
      "text": "Oui, si elle rend chaque port plus prospère.",
      "trait": "Prospère",
      "effects": {
       "goldPct": 20
      }
     },
     {
      "text": "Oui, si elle permet d'entretenir une armée fidèle.",
      "trait": "Stratège",
      "effects": {
       "upkeep": 20,
       "def": 1
      }
     },
     {
      "text": "Seulement si elle est partagée avec les plus humbles.",
      "trait": "Généreux",
      "effects": {
       "food": 2,
       "hygiene": 1
      }
     }
    ]
   },
   {
    "q": "Que faut-il préférer : la sécurité du port ou l'appel du large ?",
    "a": [
     {
      "text": "Le large : nos éléphants et nos navires porteront notre nom au loin.",
      "trait": "Audacieux",
      "effects": {
       "atk": 1,
       "navalAtk": 1
      }
     },
     {
      "text": "Le port : bâtissons des quais et des merveilles que le monde viendra admirer.",
      "trait": "Fondateur",
      "effects": {
       "wonderCost": 15,
       "prodPct": 10
      }
     },
     {
      "text": "L'équilibre : que chaque cité produise et échange selon ses talents.",
      "trait": "Harmonieux",
      "effects": {
       "prod": 1,
       "trade": 15
      }
     }
    ]
   }
  ]
 },
 "gaul": {
  "identity": "Une union de clans guerriers, attachée aux forêts sacrées, à la liberté et au savoir des druides.",
  "story": "Dans les clairières sacrées des druides, les clans celtes se sont rassemblés autour d'un grand chêne. Sous les branches, ils doivent décider comment vivre ensemble sans renoncer à leur liberté.",
  "sage": "Le druide de la clairière",
  "defaultName": "Vercingétorix",
  "titles": [
   "Vergobret",
   "Protecteur des clans",
   "Voix des forêts"
  ],
  "q": [
   {
    "q": "Qu'est-ce que la liberté pour un peuple ?",
    "a": [
     {
      "text": "Le courage de frapper avant d'être soumis.",
      "trait": "Fougueux",
      "effects": {
       "atk": 2
      }
     },
     {
      "text": "La certitude de pouvoir défendre sa terre.",
      "trait": "Protecteur",
      "effects": {
       "def": 2
      }
     },
     {
      "text": "Le droit de vivre en harmonie avec la nature.",
      "trait": "Sage",
      "effects": {
       "food": 1,
       "growth": 15
      }
     }
    ]
   },
   {
    "q": "Le chêne tombe, mais la forêt demeure. Que vaut un individu face à la communauté ?",
    "a": [
     {
      "text": "Chaque guerrier doit pouvoir compter sur les autres.",
      "trait": "Fédérateur",
      "effects": {
       "unitCost": 15,
       "hp": 2
      }
     },
     {
      "text": "La communauté doit prendre soin de tous ses membres.",
      "trait": "Bienveillant",
      "effects": {
       "hygiene": 2
      }
     },
     {
      "text": "Chacun doit cultiver la terre et la transmettre.",
      "trait": "Cultivateur",
      "effects": {
       "foodPct": 15,
       "workerCharges": 1
      }
     }
    ]
   },
   {
    "q": "Les druides gardent la mémoire sans l'écrire. Quel héritage préserverons-nous ?",
    "a": [
     {
      "text": "La mémoire des anciens et leurs secrets.",
      "trait": "Initié",
      "effects": {
       "sci": 1,
       "sciPct": 15
      }
     },
     {
      "text": "Des sanctuaires et des oppida inoubliables.",
      "trait": "Gardien des sanctuaires",
      "effects": {
       "wonderCost": 15,
       "cityDef": 2
      }
     },
     {
      "text": "Des chemins ouverts entre les clans.",
      "trait": "Voyageur",
      "effects": {
       "workerMov": 1,
       "trade": 20
      }
     }
    ]
   }
  ]
 },
 "greece": {
  "identity": "Un ensemble de cités où rivalisent philosophie, art, commerce et courage militaire.",
  "story": "Sur l'acropole, au-dessus de l'agora des cités-États helléniques, les citoyens se réunissent au lever du jour. Ils cherchent à définir ce qui fera d'eux une cité juste et admirable.",
  "sage": "Le philosophe de l'agora",
  "defaultName": "Périclès",
  "titles": [
   "Archonte",
   "Stratège",
   "Philosophe"
  ],
  "q": [
   {
    "q": "L'homme naît-il pour obéir ou pour questionner ?",
    "a": [
     {
      "text": "Pour questionner : toute cité progresse par le savoir.",
      "trait": "Philosophe",
      "effects": {
        "sci": 1,
        "gold": 1
       }
     },
     {
      "text": "Pour servir sa cité lorsque le danger approche.",
      "trait": "Hoplite",
      "effects": {
       "def": 1,
       "cityDef": 3
      }
     },
     {
      "text": "Pour débattre et échanger librement sur l'agora.",
      "trait": "Démocrate",
      "effects": {
       "gold": 1,
       "trade": 25
      }
     }
    ]
   },
   {
    "q": "Qu'est-ce que la beauté ?",
    "a": [
     {
      "text": "L'harmonie d'un temple parfait.",
      "trait": "Artiste",
      "effects": {
       "wonderCost": 25
      }
     },
     {
      "text": "La précision du geste d'un archer ou d'un athlète.",
      "trait": "Olympien",
      "effects": {
       "range": 1,
       "atk": 1
      }
     },
     {
      "text": "L'équilibre d'une vie saine et heureuse.",
      "trait": "Équilibré",
      "effects": {
       "hygiene": 1,
       "growth": 20
      }
     }
    ]
   },
   {
    "q": "Faut-il rechercher la gloire ou la sagesse ?",
    "a": [
     {
      "text": "La gloire, en menant nos armées vers la victoire.",
      "trait": "Héroïque",
      "effects": {
       "atk": 1,
       "militaryMov": 1
      }
     },
     {
      "text": "La sagesse, en apprenant de toutes les cités.",
      "trait": "Savant",
      "effects": {
        "prod": 1,
        "trade": 15
       }
     },
     {
      "text": "Les deux, en faisant prospérer nos ateliers.",
      "trait": "Ingénieux",
      "effects": {
       "prod": 2
      }
     }
    ]
   }
  ]
 },
 "egypt": {
  "identity": "Un royaume éternel nourri par le Nil, guidé par ses prêtres, ses scribes et ses bâtisseurs de monuments.",
  "story": "Sur les rives fertiles du Nil, la crue vient de se retirer et laisse derrière elle une terre noire et généreuse. Sous l'œil des scribes et des prêtres, le peuple s'assemble pour fonder un royaume qui durera autant que le fleuve.",
  "sage": "Le grand prêtre de Thot",
  "defaultName": "Ramsès",
  "titles": [
   "Pharaon",
   "Serviteur de Maât",
   "Gardien du Nil"
  ],
  "q": [
   {
    "q": "Chaque année, le Nil donne puis reprend. Comment accueillir ce cycle ?",
    "a": [
     {
      "text": "En cultivant chaque parcelle qu'il nous offre.",
      "trait": "Nourricier",
      "effects": {
       "food": 2,
       "growth": 10
      }
     },
     {
      "text": "En préservant la pureté de l'eau et la santé du peuple.",
      "trait": "Purificateur",
      "effects": {
       "hygiene": 2,
       "food": 1
      }
     },
     {
      "text": "En observant les étoiles pour comprendre l'ordre du monde.",
      "trait": "Astronome",
      "effects": {
       "sci": 1,
       "sciPct": 10,
       "trade": 10
      }
     }
    ]
   },
   {
    "q": "Qu'est-ce que la justice, selon Maât ?",
    "a": [
     {
      "text": "Maintenir l'ordre et protéger les frontières.",
      "trait": "Protecteur",
      "effects": {
       "cityDef": 2,
       "def": 1,
       "upkeep": 10
      }
     },
     {
      "text": "Répartir justement les richesses du royaume.",
      "trait": "Juste",
      "effects": {
       "gold": 2,
       "trade": 10
      }
     },
     {
      "text": "Unir le peuple dans de grandes œuvres.",
      "trait": "Bâtisseur",
      "effects": {
       "buildingCost": 15,
       "prod": 1
      }
     }
    ]
   },
   {
    "q": "Pourquoi les hommes cherchent-ils l'éternité ?",
    "a": [
     {
      "text": "Pour laisser des monuments visibles jusqu'à la fin des temps.",
      "trait": "Éternel",
      "effects": {
       "wonderCost": 20,
       "prodPct": 10
      }
     },
     {
      "text": "Pour que leur nom vive dans les écrits des scribes.",
      "trait": "Scribe",
      "effects": {
       "sci": 2,
       "buildingCost": 5
      }
     },
     {
      "text": "Pour défendre ceux qui viendront après eux.",
      "trait": "Guerrier sacré",
      "effects": {
       "atk": 1,
       "range": 1
      }
     }
    ]
   }
  ]
 }
};
export const FOUNDER_LABELS: Record<FounderEffect, [string, string]> = {"atk":["+"," ATT pour les unités militaires"],"def":["+"," DÉF pour les unités militaires"],"hp":["+"," PV max pour les nouvelles unités militaires"],"food":["+"," Nourriture par ville"],"prod":["+"," Production par ville"],"gold":["+"," Or par ville"],"sci":["+"," Science par ville"],"foodPct":["+"," % Nourriture"],"prodPct":["+"," % Production"],"goldPct":["+"," % Or des villes"],"sciPct":["+"," % Science"],"trade":["+"," % revenus des routes commerciales"],"hygiene":["+"," Hygiène par ville"],"growth":["+"," % croissance des villes"],"cityDef":["+"," DÉF des villes"],"upkeep":["-"," % entretien militaire"],"wonderCost":["-"," % coût des merveilles"],"buildingCost":["-"," % coût des bâtiments ordinaires"],"unitCost":["-"," % coût des unités"],"workerMov":["+"," MOUV des Ouvriers"],"workerCharges":["+"," charge(s) des Ouvriers"],"navalMov":["+"," MOUV des navires"],"navalAtk":["+"," ATT des navires"],"range":["+"," portée des unités à distance"],"captureGold":["+"," Or par ville capturée"],"militaryMov":["+"," MOUV des unités militaires terrestres"]};

export function fb(civ: CivState | undefined, key: FounderEffect): number {
  return civ?.founder?.effects[key] ?? 0;
}
export function founderBonusText(a: FounderAnswer): string {
  return (Object.keys(a.effects) as FounderEffect[]).map((k) => FOUNDER_LABELS[k][0] + a.effects[k] + FOUNDER_LABELS[k][1]).join(" · ");
}
export function initialSetup(): SetupFlow {
  return { step: 1, civ: "rome", answers: [], name: FOUNDING.rome.defaultName };
}
export function setupSelectCiv(s: SetupFlow, civ: CivId): SetupFlow {
  if (!FOUNDING[civ]) return s;
  return { step: 1, civ, answers: [], name: FOUNDING[civ].defaultName };
}
export function setupBegin(s: SetupFlow): SetupFlow {
  return s.step === 1 ? { ...s, step: 2, answers: [] } : s;
}
export function setupAnswer(s: SetupFlow, answer: number): SetupFlow {
  if (s.step !== 2 || s.answers.length >= 3 || !FOUNDING[s.civ].q[s.answers.length]?.a[answer]) return s;
  const answers = [...s.answers, answer];
  return { ...s, answers, step: answers.length === 3 ? 3 : 2 };
}
export function setupConfirmName(s: SetupFlow): SetupFlow {
  if (s.step !== 3 || s.answers.length !== 3 || !s.name.trim()) return s;
  return { ...s, name: s.name.trim().slice(0, 32), step: 4 };
}
export function setupBack(s: SetupFlow): SetupFlow {
  if (s.step === 4) return { ...s, step: 3 };
  if (s.step === 3 || (s.step === 2 && s.answers.length > 0)) return { ...s, step: 2, answers: s.answers.slice(0, -1) };
  if (s.step === 2) return { ...s, step: 1, answers: [] };
  return s;
}
export function makeFounder(s: SetupFlow): FounderProfile | null {
  if (s.step !== 4 || s.answers.length !== 3 || !s.name.trim()) return null;
  const f = FOUNDING[s.civ];
  const chosen = s.answers.map((a, i) => f.q[i].a[a]);
  const effects: Partial<Record<FounderEffect, number>> = {};
  for (const a of chosen) for (const k of Object.keys(a.effects) as FounderEffect[]) effects[k] = (effects[k] ?? 0) + (a.effects[k] ?? 0);
  const title = f.titles[s.answers[0]] + " — " + chosen[0].trait + ", " + chosen[1].trait + " et " + chosen[2].trait;
  return { name: s.name.trim().slice(0, 32), title, answers: [...s.answers], effects };
}
export function startFounderGame(s: SetupFlow, options?: { mapType?: MapType; mapSeed?: number; mapPresetId?: string; speed?: GameSpeed; mapSize?: MapSize; difficulty?: Difficulty; civCount?: number }): GameState | null {
  const founder = makeFounder(s);
  return founder ? initGame(s.civ, "founder", founder, options) : null;
}
export function unitRange(u: Unit, g: GameState): number {
  const base = UNITS[u.type].range;
  if (u.owner === "barbarian" || base <= 1) return base;
  return base + fb(g.civs[u.owner], "range");
}
export function founderMoveBonus(type: string, civ: CivState): number {
  const ud = UNITS[type];
  return (type === "worker" ? fb(civ, "workerMov") : 0)
    + (ud.naval ? fb(civ, "navalMov") : 0)
    + (!ud.naval && !ud.civil ? fb(civ, "militaryMov") : 0);
}
export function canFoundAt(g: GameState, q: number, r: number): boolean {
  const t = g.tiles[idx(q, r)];
  if (!t || t.naturalWonder || TERRAINS[t.terrain].water || TERRAINS[t.terrain].impassable) return false;
  if (t.owner && t.owner !== g.playerCiv) return false;
  return !g.cities.some((c) => hexDist(c.q, c.r, q, r) < MIN_CITY_DISTANCE);
}

export const CLASSIC_WORLD_WONDERS = (): BldgDef[] => Object.values(BUILDINGS).filter((b) => b.wonder === "world");
export function ownedWorldWonders(g: GameState, cid: CivId): number {
  const owned = new Set<string>();
  for (const c of g.cities) if (c.owner === cid) for (const b of c.buildings) if (BUILDINGS[b]?.wonder === "world") owned.add(b);
  return owned.size;
}
export function worldTradeShare(g: GameState, cid: CivId): { mine: number; total: number; share: number } {
  let mine = 0, total = 0;
  for (const id of ALL_CIVS) {
    const gold = computeTradeRoutes(g, id).totalGold;
    total += gold;
    if (id === cid) mine = gold;
  }
  return { mine, total, share: total > 0 ? mine / total : 0 };
}
export function knownTechCount(civ: CivState): number {
  return TECHS.filter((t) => civ.techs.includes(t.id)).length;
}
export function ownsBuilding(g: GameState, cid: CivId, id: string): boolean {
  return g.cities.some((c) => c.owner === cid && c.buildings.includes(id));
}
export const TRADE_VICTORY_MIN_INCOME = 45;
export const TRADE_VICTORY_MIN_SHARE = 0.60;
export const TRADE_VICTORY_STREAK_NORMAL = 20;

export function tradeVictoryStatus(g: GameState, cid: CivId): {
  eraOk: boolean;
  income: number;
  incomeNeeded: number;
  share: number;
  shareNeeded: number;
  partners: number;
  partnersNeeded: number;
  streak: number;
  streakNeeded: number;
  instantOk: boolean;
  unlocked: boolean;
} {
  const civ = g.civs[cid];
  const eraOk = getCivEra(civ) >= 4;
  const routes = computeTradeRoutes(g, cid);
  const t = worldTradeShare(g, cid);
  const partnerSet = new Set<CivId>();
  for (const r of routes.routes) {
    if (r.international) {
      if (r.a.owner !== cid) partnerSet.add(r.a.owner);
      if (r.b.owner !== cid) partnerSet.add(r.b.owner);
    }
  }
  const aliveOthers = CIV_IDS.filter((o) => o !== cid && g.civs[o].alive).length;
  const partnersNeeded = Math.min(3, Math.max(1, aliveOthers));
  const incomeNeeded = TRADE_VICTORY_MIN_INCOME;
  const shareNeeded = TRADE_VICTORY_MIN_SHARE;
  const streakNeeded = turnSpan(g, TRADE_VICTORY_STREAK_NORMAL);
  const partners = partnerSet.size;
  const instantOk = eraOk && routes.totalGold >= incomeNeeded && t.total > 0 && t.share >= shareNeeded && partners >= partnersNeeded;
  const streak = civ.tradeVictoryStreak ?? 0;
  return {
    eraOk,
    income: routes.totalGold,
    incomeNeeded,
    share: t.share,
    shareNeeded,
    partners,
    partnersNeeded,
    streak,
    streakNeeded,
    instantOk,
    unlocked: instantOk && streak >= streakNeeded,
  };
}

export function victoryWonderUnlocked(g: GameState, cid: CivId, id: string): boolean {
  if (id === "w_victory_science") return knownTechCount(g.civs[cid]) === TECHS.length && TECHS.length === 48;
  if (id === "w_victory_trade") return tradeVictoryStatus(g, cid).unlocked;
  return false;
}
export function canBuildVictoryWonder(g: GameState, cid: CivId, id: string, cityId?: string): boolean {
  if (!victoryWonderUnlocked(g, cid, id) || ownsBuilding(g, cid, id)) return false;
  return !g.cities.some((c) => c.owner === cid && c.id !== cityId && c.prod?.kind === "bldg" && c.prod.id === id);
}
export function hasDiscoveredAtlantis(g: GameState): boolean {
  return !!g.atlantisDiscovered || getAtlantisTiles(g).some(([q, r]) => g.fog[idx(q, r)] > 0)
    || g.cities.some((c) => c.owner === g.playerCiv && isAtlantis(c.q, c.r, g))
    || g.units.some((u) => u.owner === g.playerCiv && isAtlantis(u.q, u.r, g));
}
export interface VictoryProgress { id: VictoryId; name: string; short: string; desc: string; detail: string; pct: number; won: boolean; }
export const pctText = (share: number): string => String(Math.floor(share * 1000) / 10).replace(".", ",") + " %";

export function victoryProgress(g: GameState): VictoryProgress[] {
  const cid = g.playerCiv;
  const civ = g.civs[cid];
  const mine = g.cities.filter((c) => c.owner === cid);
  const wonders = ownedWorldWonders(g, cid);
  const enemyCities = g.cities.filter((c) => c.owner !== cid).length;
  const enemySettlers = g.units.filter((u) => u.owner !== cid && u.owner !== "barbarian" && u.type === "settler").length;
  const military = mine.length >= 1 && enemyCities === 0 && enemySettlers === 0;
  const discovered = hasDiscoveredAtlantis(g);
  const atl = mine.filter((c) => isAtlantis(c.q, c.r, g) && (c.foundedBy === undefined || c.foundedBy === cid));
  const atlPop = atl.reduce((m, c) => Math.max(m, c.pop), 0);
  const techs = knownTechCount(civ);
  const sciWonder = ownsBuilding(g, cid, "w_victory_science");
  const tradeSt = tradeVictoryStatus(g, cid);
  const tradeOk = tradeSt.unlocked;
  const tradeWonder = ownsBuilding(g, cid, "w_victory_trade");
  const wonderStatus = (id: string, unlocked: boolean): string => {
    if (ownsBuilding(g, cid, id)) return "achevée";
    const site = mine.find((c) => c.prod?.kind === "bldg" && c.prod.id === id);
    if (site?.prod) return (unlocked ? "en construction" : "en pause") + " (" + Math.floor(site.prod.progress) + "/" + site.prod.cost + ")";
    return unlocked ? "débloquée" : "verrouillée";
  };
  return [
    { id: "wonders", name: "🏺 Victoire des Merveilles", short: "Construire ou posséder les 24 Merveilles mondiales.", desc: "Construisez ou possédez, grâce à vos villes, les 24 Merveilles mondiales classiques. Une Merveille prise avec une ville conquise compte aussi.", detail: wonders + " / 24 Merveilles mondiales", pct: wonders / 24, won: wonders === 24 },
    { id: "military", name: "⚔ Victoire Militaire", short: "Conquérir toutes les villes du monde.", desc: "Possédez au moins une ville et prenez toutes les villes des autres civilisations, y compris celles du Royaume Vandale. Aucun Colon adverse ne doit survivre pour fonder une nouvelle ville.", detail: mine.length + " ville(s) à vous · " + enemyCities + " ville(s) adverse(s) · " + enemySettlers + " Colon(s) adverse(s)", pct: military ? 1 : mine.length / Math.max(1, g.cities.length + enemySettlers), won: military },
    { id: "atlantis", name: "🏝 Victoire de l'Atlantide", short: "Découvrir l'Atlantide et y fonder une ville de 30 habitants.", desc: "Découvrez l'Atlantide, fondez-y une ville avec un Colon et faites-la grandir jusqu'à 30 de population.", detail: (discovered ? "Atlantide découverte" : "Atlantide non découverte") + " · " + (atl.length ? atl[0].name + " : " + atlPop + " / 30 habitants" : "aucune ville fondée en Atlantide"), pct: (discovered ? 0.1 : 0) + (atl.length ? 0.1 : 0) + 0.8 * Math.min(1, atlPop / 30), won: discovered && atlPop >= 30 },
    { id: "science", name: "🔬 Victoire Scientifique", short: "Découvrir les 48 technologies et construire la Merveille Scientifique.", desc: "Découvrez les 48 technologies, puis construisez le Grand Observatoire Universel (Merveille Scientifique). Cette merveille spéciale ne compte pas parmi les 24 Merveilles mondiales.", detail: techs + " / 48 technologies · Merveille Scientifique " + wonderStatus("w_victory_science", techs === 48), pct: 0.85 * techs / 48 + (sciWonder ? 0.15 : 0), won: techs === 48 && sciWonder },
    { id: "trade", name: "🪙 Victoire Commerciale", short: "Atteindre l'Ère 4, dominer le commerce mondial durablement et bâtir le Grand Emporium.", desc: "Atteignez l'Ère 4, maintenez au moins 45 Or/tour de routes commerciales, 60 % du commerce mondial et des routes internationales avec 3 civilisations pendant 20 tours (10 en Rapide), puis construisez le Grand Emporium du Monde.", detail: "Ère " + getCivEra(civ) + "/4 · " + tradeSt.income + "/" + tradeSt.incomeNeeded + " Or/t · " + pctText(tradeSt.share) + " (seuil 60 %) · " + tradeSt.partners + "/" + tradeSt.partnersNeeded + " partenaires · série " + tradeSt.streak + "/" + tradeSt.streakNeeded + " t. · Emporium " + wonderStatus("w_victory_trade", tradeOk), pct: 0.2 * Math.min(1, (getCivEra(civ) - 1) / 3) + 0.2 * Math.min(1, tradeSt.income / tradeSt.incomeNeeded) + 0.2 * Math.min(1, tradeSt.share / tradeSt.shareNeeded) + 0.15 * Math.min(1, tradeSt.partners / tradeSt.partnersNeeded) + 0.1 * Math.min(1, tradeSt.streak / tradeSt.streakNeeded) + (tradeWonder ? 0.15 : 0), won: tradeOk && tradeWonder },
  ];
}
export function checkVictory(g: GameState): void {
  if (hasDiscoveredAtlantis(g)) g.atlantisDiscovered = true;
  const won = victoryProgress(g).find((v) => v.won);
  if (!won) return;
  const civ = g.civs[g.playerCiv];
  const leader = civ.founder ? " sous la conduite de " + civ.founder.name : "";
  g.victory = "win";
  g.victoryType = won.id;
  g.victoryMsg = won.name + " ! " + CIVS[g.playerCiv].name + leader + " entre dans la légende en " + formatYear(g.turn) + (formatYear(g.turn).endsWith(".") ? "" : ".");
}


export const DARK_AGE_RULE = "🌑 Âge sombre : une fois par ère (4 ères). En Ère 1, il commence lorsque la civilisation la plus avancée possède 8 des 12 technologies de l’ère et dure jusqu’à l’Ère 2 : de nombreuses hordes barbares apparaissent. À partir de l’Ère 2, il commence à un moment aléatoire, dure 10 tours (5 en Rapide) et ne fait plus revenir les Barbares. Pendant cette période, la croissance de toutes les villes est divisée par 2."

export type RuleTab = "victory" | "cities" | "army" | "tech" | "trade" | "wonders" | "barbarians" | "atlantis" | "scores" | "codex";
export const RULE_TABS: [RuleTab, string][] = [
  ["victory", "🏆 Conditions de victoire"],
  ["cities", "🏛 Villes, Citoyens & Hygiène"],
  ["army", "⚔ Armée, Entretien & Rébellion"],
  ["tech", "🔬 Technologies, Ères & Spécialisations"],
  ["trade", "🪙 Routes & Commerce"],
  ["wonders", "🏺 Merveilles & Personnages illustres"],
  ["barbarians", "🏴 Barbares & Royaume Vandale"],
  ["atlantis", "🏝 L'Atlantide"],
  ["scores", "🏆 Scores"],
  ["codex", "📚 Codex"],
];
export function ruleParagraphs(tab: RuleTab): string[] {
  switch (tab) {
    case "codex":
      return [];
    case "victory":
      return ["Les cinq conditions sont vérifiées à la fin de chaque tour. La première que vous remplissez vous donne la victoire. Vous perdez si vous n'avez plus aucune ville ni aucun Colon.", DARK_AGE_RULE, INVASION_RULE];
    case "cities":
      return [
        "😊 Humeur culturelle : chaque ville a un besoin culturel de ceil(Population / 3) par tour. Satisfaction = Culture/tour ÷ Besoin. À ≥ 150 % (😊 Heureuse) : +10 % Production & Science et +1 Loyauté/tour. Entre 100 % et 149 % (😐 Neutre). En dessous de 100 % (😠 Mécontente) : malus proportionnel jusqu'à -30 % en Production & Science et perte de Loyauté. Construisez Monument (+3), Temple (+3), Amphithéâtre (+4) et Merveilles !",
        "⚔ Difficulté de l'IA : choisissez Facile (sans bonus), Normal (+20 % Prod, +15 % Sci/Or, +1 Guerrier), Difficile (+35 % Prod, +30 % Sci/Or) ou Empereur (+50 % Prod, +45 % Sci/Or, +1 Colon gratuit).",
        "Sélectionnez un Colon et fondez une ville sur une terre libre. Une nouvelle ville doit être à au moins 3 cases de toute autre ville et ne peut pas être fondée sur le territoire d'une autre civilisation. Recruter un Colon coûte 1 point de population ; la ville doit avoir au moins 2 habitants.",
        "Une ville nouvellement fondée ne contrôle que son centre et le premier anneau (7 cases). La culture étend ensuite les frontières : 1 Culture/tour, +1 pour la capitale, plus les bâtiments culturels (Monument +2, Temple +2, Amphithéâtre +3, Bibliothèque +1…), +3 par merveille mondiale, +1 par merveille nationale et +1 par merveille naturelle exploitée. La case suivante coûte 8 + 3 × n^1,15 Culture (n = cases déjà acquises), moitié moins en vitesse Rapide. Vous pouvez aussi acheter une case libre adjacente avec de l'Or dans l'onglet Citoyens ou sur la carte : 55 + 22 × n + 4 × n² + 35 × (anneau − 1) Or, moitié moins en Rapide. Les cases d'une autre ville ne sont jamais prises. Chaque ville peut exploiter jusqu'à 36 cases, dans un rayon de 3 cases autour de son centre. Chaque citoyen travaille une case ; les citoyens sans case deviennent des spécialistes et apportent chacun +1 Or et +1 Science. Si les zones de plusieurs villes se chevauchent, chaque case appartient à une seule ville : la première qui l'a acquise la conserve, sauf conquête de cette ville.",
        "La nourriture excédentaire fait grandir la ville. Il faut 12 + 7 × population points de nourriture pour gagner un habitant. Les Ouvriers construisent fermes, mines, routes et autres aménagements.",
        "Ère 1 : les Barbares harcèlent les civilisations en nombre modéré après un court répit au début. Leurs guerriers sont légèrement plus faibles que les Guerriers des civilisations. À la fin de l'Ère 1, l'Âge sombre déclenche une vague de hordes barbares. Ils capturent les Colons et les Ouvriers non escortés (aucun soldat sur leur case ni à côté). Dès que la première civilisation entre dans l'Ère 2, les tribus barbares se dispersent : unités et campements disparaissent. Ils ne reviennent que lors des Invasions Barbares de l'Ère 4.",
        DARK_AGE_RULE,
        "L'Hygiène de base est de 5. Sans bâtiment d'Hygiène, une ville de 5 habitants ou moins grandit normalement. Avec 6 habitants, la croissance est réduite de 25 % ; avec 7, de 50 % ; avec 8, de 75 %. À partir de 9 habitants, la croissance est totalement bloquée (-100 %) jusqu'à ce que l'Hygiène augmente. Chaque point d'Hygiène supplémentaire décale ces seuils d'un habitant.",
        "Bâtiments d'Hygiène communs à toutes les civilisations : au moins +4 d'Hygiène par ère, hors Merveilles et Personnages illustres.",
        ...([1, 2, 3, 4] as const).map((era) => {
          const list = Object.values(BUILDINGS).filter((b) => (b.hygiene ?? 0) > 0 && !b.wonder && !b.civ && (b.era ?? (b.tech ? TECH_MAP[b.tech].era : 1)) === era);
          const total = list.reduce((sum, b) => sum + (b.hygiene ?? 0), 0);
          return "Ère " + era + " (+" + total + " Hygiène) : " + list.map((b) => b.name + " (+" + b.hygiene + ", " + (b.tech ? TECH_MAP[b.tech].name : "dès le départ") + ")").join(", ") + ".";
        }),
        "Bâtiments uniques d'Hygiène, en supplément : " + Object.values(BUILDINGS).filter((b) => (b.hygiene ?? 0) > 0 && b.civ).map((b) => b.name + " (+" + b.hygiene + ", " + CIVS[b.civ as CivId].name + ")").join(", ") + ".",
        "Personnages illustres d'Hygiène, à fusionner avec une ville : " + Object.values(GREAT_PEOPLE).filter((p) => (p.hygiene ?? 0) > 0).map((p) => p.name + " (+" + p.hygiene + ")").join(", ") + ".",
        "Entretien des bâtiments : tous les bâtiments, y compris le Marché, le Port et le Monument, coûtent au moins 1 Or par tour : généralement 1 Or aux Ères 1 et 2, 2 Or à l'Ère 3 et 2 à 3 Or à l'Ère 4. Les Merveilles ne coûtent aucun entretien. Les bâtiments qui produisent de l'Or rapportent plus que leur entretien. Le Palais de la capitale apporte +" + PALACE_GOLD + " Or par tour. Le revenu net est égal aux revenus moins l'entretien des bâtiments et celui des unités. L'entretien des bâtiments augmente ensuite avec l'ère et avec le nombre de bâtiments de la civilisation, afin que l'or ne s'accumule pas sans limite en milieu et fin de partie. Les coûts de production des bâtiments augmentent aussi à partir de l'Ère 2, selon l'ère et le nombre de bâtiments déjà présents dans la ville. Les merveilles mondiales et nationales ne peuvent pas être achetées avec de l'or et coûtent environ 30 % de production en plus.",
        "Chaînes de bâtiments : certains bâtiments exigent le précédent dans la même ville. Nourriture : Grenier → Moulin à vent → Entrepôts impériaux → Réserves annonaires. Production : Atelier → Forge → Fonderie → Arsenal impérial. Science : École ou Bibliothèque → Scriptorium → Observatoire → Université antique. Défense : Remparts → Tours de guet → Citadelle. Loyauté : Tribunal → Prétoire → Palais du gouverneur. Commerce : Comptoir → Bourse / Banque antique → Chambre de commerce.",
        "Bâtiments géographiques : le Phare et le Chantier naval exigent une ville côtière ; le Moulin à eau, une rivière sur la ville ou dans son territoire. Les Écuries royales, le Pressoir impérial, la Fonderie de fer et l'Atelier de marbre exigent respectivement des Chevaux, du Vin, du Fer et du Marbre dans le territoire de la ville.",
        "Niveaux : Grenier, Caserne, Marché et Bibliothèque s'améliorent du niveau I au niveau II, puis au niveau III. Chaque amélioration ajoute ses bonus aux précédents et augmente l'entretien.",
        "Projets de ville : dans l'onglet Production, quatre projets sont toujours disponibles et se répètent automatiquement jusqu'à ce que vous choisissiez une autre production. Foires commerciales : Or selon l'ère et la population. Mécénat savant : Science pour la technologie en cours. Jeux du cirque : +25 % de loyauté et Nourriture. Grandes manœuvres : +1 victoire d'XP et +2 PV aux unités militaires alliées à 2 cases ou moins.",
        "Loyauté des villes : votre première ville est la capitale et reste toujours à 100 %. Si vous la perdez, votre ville la plus peuplée devient la nouvelle capitale. Toute autre ville sans unité militaire alliée fortifiée perd 10 % de loyauté par tour. Une unité militaire alliée fortifiée lui rend 10 % par tour, jusqu'à 100 %. Le Tribunal, le Prétoire, le Palais du gouverneur et le Pressoir impérial réduisent cette perte (minimum 2 % par tour). À 0 %, la ville se rebelle et rejoint le Royaume Vandale avec une garnison rebelle.",
"Catastrophes : chaque civilisation, joueur comme IA, subit une catastrophe propre à chacune des 4 ères. Elle survient à un moment aléatoire, jamais pendant les 7 premiers tours, et au plus tard lorsque la civilisation approche de la fin de l'ère ou en change. Le Royaume Vandale possède ses propres catastrophes s'il possède des villes. Vous choisissez entre payer de l'Or pour protéger la ville, subir de lourdes pertes, ou mobiliser votre armée. Les malus temporaires durent plusieurs tours et sont sauvegardés. Les catastrophes des autres civilisations sont annoncées dans le journal.",
        ...ALL_CIVS.map((cid) => "Catastrophes — " + CIVS[cid].name + " : " + CATASTROPHES.filter((c) => c.civ === cid).map((c) => "Ère " + c.era + " " + c.title).join(" ; ") + "."),
        "Événements à choix : environ 7 à 8 événements par ère, généralement tous les 14 à 17 tours. Ils concernent les crises sanitaires et climatiques, la politique et l'armée, l'économie, la culture ou votre propre civilisation. Certains choix entraînent une suite 8 à 12 tours plus tard. Un choix trop coûteux ne peut pas être sélectionné.",
        "Touchez une case explorée pour afficher son terrain, sa ressource, son aménagement, ses rendements et son propriétaire. Les aménagements des Ouvriers sont dessinés sur la carte. Si une unité est sélectionnée, toucher une destination la déplace en priorité.",
        "Le menu ☰ → Villes donne une vue de toutes vos villes. L'onglet Construits d'une ville liste ses bâtiments. Le coût des bâtiments augmente avec l'ère, le temps et le nombre de villes. Un achat immédiat coûte 3 Or par point de Production."
      ];
    case "army":
      return [
        "Cap militaire : 1 unité pour 2 habitants, en additionnant la population de toutes vos villes et en arrondissant à l'entier inférieur. Les unités civiles (Colons, Ouvriers, Illustres) ne comptent pas.",
        "Chaque unité coûte 1 Or par tour de base, y compris les Guerriers dans la limite du cap. Les unités civiles (Colons, Ouvriers, Illustres) coûtent également 1 Or par tour, sans compter dans le cap militaire. Aucun entretien n'est facturé tant que la civilisation n'a pas fondé sa première ville.",
        "Au-delà du cap, chaque unité militaire excédentaire coûte ×2, soit 2 Or. Si votre armée dépasse le cap de plus de 50 %, les unités excédentaires coûtent ×5, soit 5 Or, avant réductions.",
        "Chaque Caserne réduit l'entretien militaire de 10 %, jusqu'à −80 %. Les Casernes II et III ajoutent chacune 5 % de réduction. Certains dirigeants réduisent encore cet entretien.",
        "Une unité qui ne reçoit pas sa solde perd 25 % de loyauté par tour. Au 4e tour sans solde, elle se rebelle : elle devient barbare et attaque immédiatement. Une unité payée récupère 25 % de loyauté par tour.",
        "Les unités alliées peuvent traverser les cases de vos unités militaires fortifiées. Fortifiez un soldat dans chaque ville hors capitale pour préserver sa loyauté. Touchez une case connue éloignée pour programmer un déplacement sur plusieurs tours.",
        "Les combats (+5 XP par victoire) et les ruines antiques (+5 XP) font gagner de l'expérience aux unités. Paliers d'attaque par XP : +1 ATT à 10 XP (Élite), +2 ATT à 30 XP (Vétéran d'élite) et +3 ATT maximum à 100 XP (Héros). L'XP est conservée lors des améliorations d'unités. Forêts, collines et fortifications améliorent la défense. Suivez votre armée dans ☰ → Armée et entretien."
      ];
    case "tech":
      return [
        "L'arbre compte 48 technologies, réparties en 4 ères de 12 : Archaïque, Classique, République et Empire. Il faut découvrir les 12 technologies d'une ère pour passer à la suivante.",
        RESEARCH_PACE + " La Science de vos villes est convertie en points de recherche selon l'avancement de la technologie, avec des rendements décroissants. Un tour correspond à un an.",
        "Au début de chaque ère, choisissez une spécialisation active jusqu'à la fin de cette ère : " + Object.values(SPECS).map((s) => s.name + " (" + s.desc + ")").join(" ; ") + ".",
        "Le premier découvreur d'une technologie obtient −50 % de Production sur un premier bâtiment débloqué par celle-ci, ou +40 Or si elle n'en débloque aucun. Certaines technologies offrent aussi un Personnage illustre.",
        "Course aux ères : le premier à atteindre une nouvelle ère reçoit un Personnage illustre et +10 % de Production, jusqu'à ce qu'une deuxième civilisation l'atteigne. Dès que deux civilisations sont dans une ère supérieure, les civilisations en retard subissent −10 % de Production."
      ];
    case "trade":
      return [
        "🤝 Diplomatie & Traités : signez des Alliances défensives (les alliés déclarent automatiquement la guerre à un agresseur), des Ouvertures des frontières (passage pacifique et +15 % de revenus commerciaux) ou des Pactes de non-agression (30 tours en Normal, renouvelables). Rompre un traité avant terme donne la réputation de Traître, de lourds griefs et une perte de loyauté.",
        "⚖ Échanges & Exigences : négociez Or, Or/tour, ressources stratégiques ou de luxe (bonus temporaire), technologies et cases frontalières. Les civilisations IA évaluent vos offres (acceptation, refus ou contre-offre) et peuvent vous soumettre des exigences diplomatiques (tribut, aide militaire, case ou technologie) dont le refus crée un grief qui s'estompe lentement.",
        "📜 Événements dès l'Ère 2 : à partir de l'Ère 2, les événements à choix multiples doublent de fréquence (~tous les 7 à 9 tours en Normal) avec des conséquences majeures, des suites différées et des crises impliquant vos voisins.",
        "🕵 Espionnage : débloqué par la technologie Écriture (Ère 2 : 1 espion, Ère 3 : 2, Ère 4 : 3). Assignez vos agents dans une ville étrangère (voler une technologie, saboter la production, fomenter une révolte) ou dans vos villes (contre-espionnage). Un échec risque la capture et un incident diplomatique.",
        "🏛 Sénat des nations : fondé dès que 3 civilisations se connaissent à l'Ère 2+. Se réunit tous les ~28 tours (Normal) pour voter 2 résolutions mondiales parmi 12 (embargo, limitation des armements, festival des sciences/culture, interdiction de l'espionnage, coalition, hygiène…). Les voix sont pondérées (villes, population, merveilles) et vous pouvez acheter des faveurs avec de l'Or.",
        "🎭 Influence culturelle : les villes étrangères proches exercent une pression culturelle selon leur Culture, distance et Merveilles. Une ville secondaire à faible loyauté sous forte pression peut basculer pacifiquement après plusieurs tours d'avertissement. Contrez-la avec une garnison fortifiée, un maire et des bâtiments de culture/loyauté.",
        "La technologie Routes permet aux Ouvriers de construire des routes. Entrer sur une case avec une route divise par 2 le coût de déplacement du terrain : 0,5 point en plaine, 1 point en forêt, colline ou marais. Un Guerrier (2 Mvt) parcourt ainsi 4 cases de plaine avec route, et une Cavalerie (3 Mvt) en parcourt 6. Une route ne rapporte pas d'Or à elle seule.",
        "Trajets programmés : sélectionnez une unité puis touchez une case connue lointaine. L'unité suit le chemin le moins coûteux et continue automatiquement aux tours suivants. Le trajet s'annule avec ✖ Annuler trajet, si un ennemi apparaît à 2 cases ou moins, si l'unité est attaquée, si le chemin est bloqué ou si vous choisissez une nouvelle destination.",
        "Une unité alliée peut traverser une case occupée par une unité militaire alliée fortifiée, en ville comme en rase campagne, et peut s'y arrêter. Pour entrer dans une ville où se trouve déjà une unité alliée, touchez ➜ Déplacer puis la ville. Touchez plusieurs fois une case contenant plusieurs unités alliées pour passer de l'une à l'autre ; la première sélection privilégie une unité non fortifiée.",
        "Avec Routes commerciales, deux villes reliées par un chemin continu de routes créent une route commerciale automatique.",
        "Le revenu dépend de la richesse des deux villes : population, ressources, aménagements et certains Illustres. Une route internationale rapporte ×1,5.",
        "Pour commercer avec une autre civilisation, concluez un accord d'accès routier dans Diplomatie. La guerre interrompt ces échanges.",
        "La spécialisation Réseaux marchands et certains dirigeants augmentent les revenus commerciaux. Votre part du commerce mondial est le total de vos revenus de routes commerciales divisé par celui de toutes les civilisations."
      ];
    case "wonders":
      return [
        ...naturalWonderRules(false),
        "Il existe 24 Merveilles mondiales, uniques dans le monde. Si une autre ville achève la même avant vous, votre chantier est annulé et partiellement remboursé. Conquérir une ville vous donne ses Merveilles.",
        "Chaque civilisation jouable dispose de Merveilles nationales, constructibles uniquement pendant leur ère. Certaines invoquent un Personnage illustre.",
        "Les Merveilles (mondiales, nationales et de victoire) coûtent deux fois plus de Production qu'auparavant. Leur achat en Or reste égal à 3 fois leur coût en Production, et elles ne coûtent aucun entretien.",
        "Deux Merveilles de victoire spéciales existent en plus : le Grand Observatoire Universel (48 technologies requises) et le Grand Emporium du Monde (au moins 80 % du commerce mondial). Elles ne comptent pas parmi les 24.",
        "Les Personnages illustres sont des unités mobiles. Placez-en un sur une ville ou une unité militaire, ou juste à côté, pour le fusionner. La fusion est définitive.",
        "Tous les Illustres peuvent fusionner avec une ville et lui apporter leurs bonus. Seuls certains, comme les chefs militaires, peuvent fusionner avec une armée pour renforcer cette unité."
      ];
    case "barbarians":
      return [
        "Sur une carte Normale, il y a au départ jusqu'à 39 campements barbares, avec un guerrier dans chaque campement libre, et 44 ruines antiques dont les 3 de l'Atlantide. Explorer une ruine offre au hasard : une Carte de la région (30 %, révèle 6 cases), une petite somme d'Or (23,3 %), des points de Science (23,3 %) ou +5 XP pour l'unité (23,3 %, paliers +1/+2/+3 ATT à 10/30/100 XP). Détruire un campement rapporte 35 Or et +5 XP.",
        DARK_AGE_RULE,
        INVASION_RULE,
        "Les Barbares attaquent les unités proches et, à partir du tour 8, les villes voisines. Les soldats rebelles non payés rejoignent les Barbares.",
        "Si des Barbares prennent une ville, ils fondent le Royaume Vandale, dirigé par Genséric. Cette nouvelle civilisation agressive hérite des technologies de sa victime et peut conquérir d'autres villes.",
        "Vous pouvez négocier avec le Royaume Vandale dans Diplomatie. Pour la victoire militaire, vous devez aussi prendre toutes ses villes."
      ];
    case "atlantis":
      return [
        "L'Atlantide est une île de 6 cases terrestres en océan profond. Chaque case porte une ressource forte (Blé, Or, Marbre, Fer, Vignoble, Chevaux) et +2 Nourriture, +2 Production, +2 Or et +1 Science. L'île conserve 3 ruines et 1 sanctuaire.",
        "La Navigation côtière permet aux unités terrestres de s'embarquer en mer côtière. La Construction navale ou la Haute mer permet de traverser la haute mer.",
        "Cartes rondes : toutes les cartes mondiales (Continents, Pangée, Terre, Archipel) rebouclent d'est en ouest. Seule la Méditerranée historique reste bornée. La première civilisation dont une unité fait le tour complet du monde reçoit +1 MOUV permanent pour tous ses navires, un gros bonus d'Or et de Science selon son ère, et +40 points de score !",
        "Les ruines donnent des récompenses. Le sanctuaire recrute Atlas d'Atlantide, un Personnage illustre qui apporte +4 Production, +4 Or, +4 Science et +4 Hygiène à une ville, ou peut rejoindre une armée. Une Galère adjacente peut explorer ces lieux depuis la mer.",
        "Un Colon embarqué peut débarquer sur n'importe laquelle des 6 cases et y fonder une ville, même si la ruine ou le sanctuaire a déjà été ramassé. L'île est trop petite pour accueillir une deuxième ville.",
        "Faites atteindre 30 habitants à votre ville d'Atlantide pour remporter la victoire de l'Atlantide. Construisez suffisamment de bâtiments d'Hygiène pour soutenir sa croissance."
      ];
    case "scores":
      return [
        "Le score d'une civilisation = population × 2 + villes × 10 + technologies × 3 + unités militaires × 3 + Merveilles × 12 + Or ÷ 5 (arrondi) + revenu des routes commerciales × 2 (+40 points pour le Premier tour du monde 🌍).",
        "Le classement est recalculé à chaque tour et consultable dans ☰ → 🏆 Scores. Les civilisations que vous n'avez pas encore rencontrées apparaissent comme « Civilisation inconnue » : leur score reste visible, mais leur nom est masqué.",
        "L'historique (score, population, science, armée, villes) est enregistré à chaque fin de tour. Les graphiques et la chronologie des grands moments sont disponibles depuis l'onglet Scores et à la fin de la partie.",
      ];
  }
}

export function safeCamera(c: { x: number; y: number; zoom: number }, wrap = MAP_WRAP_X): { x: number; y: number; zoom: number } {
  const [maxX, maxY] = hexToPixel(MAP_W - 1, MAP_H - 1);
  const zoom = Number.isFinite(c.zoom) && c.zoom > 0 ? Math.max(0.45, Math.min(2, c.zoom)) : 1;
  const ww = worldWidthPx();
  const x = Number.isFinite(c.x)
    ? (wrap ? ((c.x % ww) + ww) % ww : Math.max(-100, Math.min(maxX + 100, c.x)))
    : maxX / 2;
  const y = Number.isFinite(c.y) ? Math.max(-100, Math.min(maxY + 100, c.y)) : maxY / 2;
  return { x, y, zoom };
}

// ─── V10 : ENTRETIEN, LOYAUTÉ, DÉPLACEMENTS ────────────────────────────────
export const fmtMove = (n: number): string => String(Math.round(n * 100) / 100).replace(".", ",");

export function buildingUpkeep(b: BldgDef | undefined): number {
  if (!b || b.wonder) return 0;
  if (b.upkeep === undefined) initBuildingUpkeep();
  return b.upkeep ?? 0;
}
export function initBuildingUpkeep(): void {
  for (const b of Object.values(BUILDINGS)) {
    const era = b.era ?? (b.tech ? TECH_MAP[b.tech]?.era ?? 1 : 1);
    b.upkeep = b.wonder ? 0 : b.upkeep ?? (era <= 2 ? 1 : era === 3 ? 2 : 3);
  }
}
initBuildingUpkeep();
for (const b of Object.values(BUILDINGS)) {
  if (!b.wonder && (b.gold ?? 0) > 0 && (b.gold ?? 0) <= (b.upkeep ?? 0)) {
    const oldGold = b.gold ?? 0;
    b.gold = (b.upkeep ?? 0) + 1;
    b.desc = b.desc.replace("+" + oldGold + " Or", "+" + b.gold + " Or");
  }
}
export function civUpkeepScale(g: GameState, cid: CivId): number {
  const civ = g.civs[cid];
  const era = civ ? getCivEra(civ) : 1;
  const count = g.cities.reduce((n, c) => n + (c.owner === cid ? c.buildings.filter((id) => !BUILDINGS[id]?.wonder).length : 0), 0);
  const byCount = 1 + 0.006 * Math.max(0, count - 18);
  const byEra = 1 + 0.04 * Math.max(0, era - 2);
  if (era < 3) return 1;
  return byCount * byEra;
}
export function cityBuildingUpkeep(c: City, g?: GameState): number {
  const base = c.buildings.reduce((sum, id) => sum + buildingUpkeep(BUILDINGS[id]), 0);
  if (!g) return base;
  return Math.round(base * civUpkeepScale(g, c.owner) * 10) / 10;
}
export function civBuildingUpkeep(g: GameState, cid: CivId): number {
  const base = g.cities.reduce((sum, c) => sum + (c.owner === cid ? c.buildings.reduce((s, id) => s + buildingUpkeep(BUILDINGS[id]), 0) : 0), 0);
  return Math.round(base * civUpkeepScale(g, cid) * 10) / 10;
}
export function upkeepLabel(b: BldgDef): string {
  const up = buildingUpkeep(b);
  const base = up > 0 ? "Entretien : -" + up + " Or/t" : "Entretien : 0 Or/t";
  return (b.gold ?? 0) > 0 ? base + " · Bilan Or : " + ((b.gold ?? 0) - up >= 0 ? "+" : "") + fmtGold((b.gold ?? 0) - up) + " Or/t" : base;
}
export function goldBreakdown(g: GameState): { revenue: number; buildings: number; army: number; net: number } {
  const civ = g.civs[g.playerCiv];
  const revenue = roundGold(g.cities.filter((c) => c.owner === g.playerCiv).reduce((a, c) => a + cityYields(c, g.tiles, civ).gold, 0) + computeTradeRoutes(g, g.playerCiv).totalGold);
  const buildings = civBuildingUpkeep(g, g.playerCiv);
  const army = militaryUpkeep(g, g.playerCiv).total;
  return { revenue, buildings, army, net: roundGold(revenue - buildings - army) };
}
export function goldBreakdownText(g: GameState): string {
  const b = goldBreakdown(g);
  return "Revenus " + fmtGold(b.revenue) + " − Entretien bâtiments " + fmtGold(b.buildings) + " − Entretien unités " + fmtGold(b.army) + " = " + (b.net >= 0 ? "+" : "") + fmtGold(b.net) + " Or/tour";
}


// ─── V11 : CONDITIONS, NIVEAUX ET PROJETS ──────────────────────────────────
export const PALACE_GOLD = 4;

export function cityTerritoryTiles(city: City, tiles: Tile[]): Tile[] {
  const ids = new Set<number>([idx(city.q, city.r), ...city.ownedTiles]);
  const out: Tile[] = [];
  for (const i of ids) {
    const t = tiles[i];
    if (t && (i === idx(city.q, city.r) || !t.owner || t.owner === city.owner)) out.push(t);
  }
  return out;
}

export function buildingCondition(b: BldgDef): string {
  if (b.coastal) return "Ville côtière";
  if (b.geo === "river") return "Rivière sur la ville ou dans son territoire";
  if (b.geo) return RESOURCES[b.geo].icon + " " + RESOURCES[b.geo].name + " dans le territoire de la ville";
  return "";
}

export function cityMeetsBuildingCondition(city: City, b: BldgDef, tiles: Tile[]): boolean {
  if (b.coastal && !isCityCoastal(city, tiles)) return false;
  if (!b.geo) return true;
  const territory = cityTerritoryTiles(city, tiles);
  if (b.geo === "river") return territory.some((t) => !!t.river || t.terrain === "river_valley");
  return territory.some((t) => t.res === b.geo);
}

export function buildingRequirementIssue(city: City, b: BldgDef, tiles: Tile[], civ: CivState): string | null {
  if (!cityMeetsBuildingCondition(city, b, tiles)) return buildingCondition(b);
  const reqId = b.reqBuilding ?? b.requiresBldg;
  if (reqId && BUILDINGS[reqId] && !city.buildings.includes(reqId)) return "Prérequis : " + BUILDINGS[reqId].name;
  if (b.v11 && (b.era ?? 1) > getCivEra(civ)) return "Ère " + b.era + " requise";
  return null;
}

export function romanLevel(n: number): string {
  return n === 3 ? "III" : n === 2 ? "II" : "I";
}

export function buildingLevelInfo(city: City, b: BldgDef): string {
  const root = b.upgradeOf ?? b.id;
  const upgrades = Object.values(BUILDINGS).filter((x) => x.upgradeOf === root);
  if (upgrades.length === 0) return "";
  let level = city.buildings.includes(root) ? 1 : 0;
  const chain = [BUILDINGS[root], ...upgrades];
  for (const x of upgrades) if (city.buildings.includes(x.id)) level = Math.max(level, x.level ?? 1);
  const built = chain.filter((x) => city.buildings.includes(x.id));
  const totalUpkeep = built.reduce((a, x) => a + buildingUpkeep(x), 0);
  const sum = (key: "food" | "prod" | "gold" | "sci" | "def"): number => built.reduce((a, x) => a + (x[key] ?? 0), 0);
  const effects = [
    sum("food") ? "+" + sum("food") + " Nourr" : "",
    sum("prod") ? "+" + sum("prod") + " Prod" : "",
    sum("gold") ? "+" + sum("gold") + " Or" : "",
    sum("sci") ? "+" + sum("sci") + " Sci" : "",
    sum("def") ? "+" + sum("def") + " DÉF" : "",
  ].filter(Boolean).join(", ");
  return "Niveau " + (level ? romanLevel(level) : "—") + " / III" + (built.length ? " · Cumul : " + effects + " · Entretien cumulé -" + totalUpkeep + " Or/t" : "");
}

export function cityLoyaltyLoss(c: City): number {
  const reduction = c.buildings.reduce((a, id) => a + (BUILDINGS[id]?.loyaltyLoss ?? 0), 0) + (c.naturalLoyalty ?? 0);
  return Math.max(2, 10 - reduction);
}
export function cityLoyaltyGain(c: City): number {
  return 10 + c.buildings.reduce((a, id) => a + (BUILDINGS[id]?.loyaltyGain ?? 0), 0);
}

export function applyBuildingCompletion(city: City, b: BldgDef | undefined): void {
  if (b?.bonusHp) {
    city.maxHp += b.bonusHp;
    city.hp += b.bonusHp;
  }
}

export interface CityProject { id: string; name: string; icon: string; desc: string; }
export const CITY_PROJECTS: Record<string, CityProject> = {
  project_fair: { id: "project_fair", name: "Foires commerciales", icon: "🪙", desc: "Gros gain d'Or selon l'ère et la population" },
  project_science: { id: "project_science", name: "Mécénat savant", icon: "🔬", desc: "Gros gain de Science pour la technologie en cours" },
  project_games: { id: "project_games", name: "Jeux du cirque", icon: "🎭", desc: "+25 % de loyauté et réserve de Nourriture" },
  project_drills: { id: "project_drills", name: "Grandes manœuvres", icon: "⚔", desc: "+1 victoire d'XP et +2 PV aux unités militaires alliées à 2 cases ou moins" },
};

export function projectCost(id: string, civ: CivState): number {
  const era = getCivEra(civ);
  const base = id === "project_games" ? 30 : 36;
  return Math.max(1, Math.round(base * [1, 1, 1.5, 2, 2.5][era] * (civ.pace ?? NORMAL_PACE)));
}

export function projectReward(id: string, city: City, civ: CivState): { gold: number; sci: number; food: number; text: string } {
  const era = getCivEra(civ);
  let gold = 0, sci = 0, food = 0;
  if (id === "project_fair") {
    gold = 20 + 15 * era + 6 * city.pop;
    return { gold, sci, food, text: "+" + gold + " Or" };
  }
  if (id === "project_science") {
    const tech = civ.currentTech ? TECH_MAP[civ.currentTech] : undefined;
    if (tech) {
      sci = Math.max(1, Math.round(tech.cost * Math.min(0.4, 0.2 + city.pop * 0.01)));
      return { gold, sci, food, text: "+" + sci + " Science" };
    }
    gold = 20 + 15 * era + 6 * city.pop;
    return { gold, sci, food, text: "+" + gold + " Or (aucune recherche en cours)" };
  }
  if (id === "project_games") {
    food = 8 + 4 * era + 2 * city.pop;
    return { gold, sci, food, text: (city.isCapital ? "Capitale : loyauté 100 %" : "+25 % loyauté") + " · +" + food + " Nourriture" };
  }
  return { gold, sci, food, text: "+1 victoire d'XP et +2 PV aux unités militaires alliées à 2 cases ou moins" };
}

export function completeCityProject(g: GameState, city: City, id: string): void {
  const cid = city.owner;
  const civ = g.civs[cid];
  const p = CITY_PROJECTS[id];
  if (!p) return;
  const reward = projectReward(id, city, civ);
  if (reward.gold) civ.gold = roundGold(civ.gold + reward.gold);
  if (reward.sci) civ.techProgress = Math.round((civ.techProgress + reward.sci) * 100) / 100;
  if (id === "project_games") {
    city.loyalty = city.isCapital ? 100 : Math.min(100, cityLoyalty(city) + 25);
    city.food = roundGold(city.food + reward.food);
  }
  if (id === "project_drills") {
    for (const u of g.units) {
      if (u.owner === cid && isMilitary(u) && hexDist(u.q, u.r, city.q, city.r) <= 2) {
        awardKillXp(u, g);
        u.hp = Math.min(u.maxHp, u.hp + 2);
      }
    }
  }
  city.projectsDone = { ...(city.projectsDone ?? {}), [id]: (city.projectsDone?.[id] ?? 0) + 1 };
  if (cid === g.playerCiv) g.log.unshift(p.icon + " " + city.name + " termine " + p.name + " : " + reward.text + ".");
}

export function productionName(p: { kind: "unit" | "bldg" | "project"; id: string }): string {
  if (p.kind === "unit") return UNITS[p.id]?.name ?? p.id;
  if (p.kind === "project") return CITY_PROJECTS[p.id]?.name ?? p.id;
  return BUILDINGS[p.id]?.name ?? p.id;
}

export function cityProduction(city: City, prod: number): number {
  let out = prod;
  if (city.prod?.kind === "bldg" && city.buildings.includes("marble_workshop")) out = Math.round(out * 1.25 * 100) / 100;
  if (city.prod?.kind === "bldg" && BUILDINGS[city.prod.id]?.wonder && city.naturalWonderProd) out = Math.round(out * 1.15 * 100) / 100;
  return out;
}

export function hasFortifiedGarrison(g: GameState, c: City): boolean {
  return g.units.some((u) => u.owner === c.owner && u.q === c.q && u.r === c.r && u.fortified === true && !UNITS[u.type].civil);
}
export function cityLoyalty(c: City): number {
  return c.isCapital ? 100 : c.loyalty ?? 100;
}
export function cityLoyaltyText(g: GameState, c: City): string {
  if (c.isCapital) return "★ Capitale : loyauté 100 %";
  if (c.owner === "vandals" && !hasFortifiedGarrison(g, c)) return "🏳 Ville du Royaume Vandale · Loyauté " + cityLoyalty(c) + " %";
  if (hasFortifiedGarrison(g, c)) return "🛡 Garnison fortifiée OK · Loyauté " + cityLoyalty(c) + " %" + (cityLoyalty(c) < 100 ? " (+" + cityLoyaltyGain(c) + " %/tour)" : "");
  return "⚠ Sans garnison fortifiée : -" + cityLoyaltyLoss(c) + " % loyauté/tour · Loyauté " + cityLoyalty(c) + " %";
}

export function syncCapitals(g: GameState): void {
  for (const c of g.cities) {
    if (c.loyaltyOwner !== undefined && c.loyaltyOwner !== c.owner) {
      c.isCapital = false;
      c.loyalty = 100;
    }
    c.loyaltyOwner = c.owner;
    if (typeof c.loyalty !== "number" || !Number.isFinite(c.loyalty)) c.loyalty = 100;
  }
  for (const cid of ALL_CIVS) {
    const cities = g.cities.filter((c) => c.owner === cid);
    if (cities.length === 0) continue;
    let cap = cities.find((c) => c.isCapital);
    if (!cap) {
      cap = [...cities].sort((a, b) => b.pop - a.pop)[0];
      cap.isCapital = true;
      if (cid === g.playerCiv && g.turn > 1) g.log.unshift("★ " + cap.name + " devient votre nouvelle capitale.");
    }
    for (const c of cities) {
      if (c === cap) c.loyalty = 100;
      else c.isCapital = false;
    }
  }
}

export function findFreeSpot(g: GameState, anchor: { q: number; r: number }, maxRadius = 5): [number, number] | null {
  for (let radius = 1; radius <= maxRadius; radius++) {
    let found: [number, number] | null = null;
    forEachHexInRadius(anchor.q, anchor.r, radius, (q, r, d) => {
      if (d !== radius) return;
      const td = TERRAINS[g.tiles[idx(q, r)].terrain];
      if (td.water || td.impassable) return;
      if (g.units.some((u) => u.q === q && u.r === r)) return;
      if (g.cities.some((c) => c.q === q && c.r === r)) return;
      found = [q, r];
      return false;
    }, g.w, g.h, !!g.wrapX);
    if (found) return found;
  }
  return null;
}

export function manageAIGarrisons(g: GameState, cid: CivId): void {
  syncCapitals(g);
  const assigned = new Set<string>();
  const cities = g.cities.filter((c) => c.owner === cid && !c.isCapital).sort((a, b) => cityLoyalty(a) - cityLoyalty(b));
  for (const c of cities) {
    const here = g.units.find((u) => u.owner === cid && u.q === c.q && u.r === c.r && isMilitary(u) && !UNITS[u.type].naval);
    if (here) {
      here.fortified = true; here.moves = 0;
      assigned.add(here.id);
      continue;
    }
    const candidates = g.units.filter((u) => u.owner === cid && isMilitary(u) && !UNITS[u.type].naval && !u.fortified && !assigned.has(u.id) && hexDist(u.q, u.r, c.q, c.r) <= 6)
      .sort((a, b) => hexDist(a.q, a.r, c.q, c.r) - hexDist(b.q, b.r, c.q, c.r));
    const u = candidates[0];
    if (u) {
      assigned.add(u.id);
      // Recherche d'un chemin terrestre vers la ville.
      const start = idx(u.q, u.r), goal = idx(c.q, c.r);
      const prev = new Map<number, number>([[start, -1]]);
      const queue = [start];
      for (let k = 0; k < queue.length && !prev.has(goal); k++) {
        const cur = g.tiles[queue[k]];
        for (const [nq, nr] of neighbors(cur.q, cur.r)) {
          const ni = idx(nq, nr), t = g.tiles[ni], td = TERRAINS[t.terrain];
          if (prev.has(ni) || td.water || td.impassable || hexDist(nq, nr, c.q, c.r) > 8) continue;
          if (g.cities.some((o) => o.q === nq && o.r === nr && o.owner !== cid)) continue;
          if (g.units.some((o) => o.q === nq && o.r === nr)) continue;
          prev.set(ni, queue[k]); queue.push(ni);
        }
      }
      if (prev.has(goal)) {
        const path: number[] = [];
        for (let k = goal; k !== start; k = prev.get(k)!) path.unshift(k);
        let left = Math.max(1, u.maxMoves);
        for (const ni of path) {
          if (left <= 0) break;
          const t = g.tiles[ni];
          u.q = t.q; u.r = t.r;
          left -= Math.min(left, tileMoveCost(t));
        }
        if (u.q === c.q && u.r === c.r) u.fortified = true;
        u.moves = 0;
        u.aiGarrisonTurn = g.turn;
        continue;
      }
      assigned.delete(u.id);
    }
    // Si la ville risque de se révolter, l'IA lève une milice locale.
    if (cityLoyalty(c) <= 50) {
      const occupied = g.units.some((o) => o.q === c.q && o.r === c.r);
      if (!occupied) {
        const guard = createUnit("warrior", cid, c.q, c.r, g.civs[cid], c, g);
        guard.fortified = true; guard.moves = 0;
        g.units.push(guard);
        g.civs[cid].gold = Math.max(0, roundGold(g.civs[cid].gold - Math.min(20, Math.max(0, g.civs[cid].gold))));
      }
    }
  }
}

export function rebelCity(g: GameState, c: City): void {
  const former = c.owner;
  const v = g.civs.vandals;
  transferCity(g, c, "vandals");
  if (!v.alive || !g.cities.some((o) => o.owner === "vandals" && o.id !== c.id)) {
    if (!v.alive) {
      v.alive = true;
      v.techs = [...g.civs[former].techs];
      v.currentTech = nextResearch(v)?.id ?? null;
      v.spec = "war";
      for (let e = 2; e <= getCivEra(v); e++) if (!(g.eraRace[e] ?? []).includes("vandals")) g.eraRace = { ...g.eraRace, [e]: [...(g.eraRace[e] ?? []), "vandals"] };
      for (const cid of CIV_IDS) {
        v.diplo[cid] = { met: cid === former || cid === g.playerCiv, status: "peace", tension: 35, grievances: [] };
        g.civs[cid].diplo.vandals = { met: cid === former || cid === g.playerCiv, status: "peace", tension: 35, grievances: [] };
      }
    }
  }
  v.alive = true;
  v.diplo[former] = { ...v.diplo[former], met: true, status: "war", tension: 100, grievances: ["Révolte urbaine"] };
  g.civs[former].diplo.vandals = { ...g.civs[former].diplo.vandals, met: true, status: "war", tension: 100, grievances: ["Révolte urbaine"] };

  for (const u of g.units.filter((x) => x.q === c.q && x.r === c.r)) {
    const spot = findFreeSpot(g, c, 8);
    if (spot) { u.q = spot[0]; u.r = spot[1]; }
    else { const n = neighbors(c.q, c.r).find(([q, r]) => !TERRAINS[g.tiles[idx(q, r)].terrain].impassable); if (n) { u.q = n[0]; u.r = n[1]; } }
    u.fortified = false;
    delete u.plannedPath;
  }
  const guard = createUnit(vandalUnitForEra(g), "vandals", c.q, c.r, v, c, g);
  guard.fortified = true; guard.moves = 0;
  g.units.push(guard);
  const extra = findFreeSpot(g, c, 2);
  if (extra) g.units.push(createUnit("warrior", "vandals", extra[0], extra[1], v, c, g));
  c.loyaltyOwner = "vandals";
  c.isCapital = false;
  c.loyalty = 100;
  const msg = c.name + " (" + CIVS[former].name + ") s'est rebellée faute de garnison fortifiée et rejoint le Royaume Vandale. Une garnison rebelle défend désormais la ville.";
  g.log.unshift("🔥 Rébellion ! " + msg);
  if (former === g.playerCiv) {
    g.cityRebellionAlerts = [...(g.cityRebellionAlerts ?? []), msg];
    g.loyaltyAlert = "🔥 Rébellion ! " + msg;
  }
  syncCapitals(g);
}

export function updateCityLoyalty(g: GameState): void {
  syncCapitals(g);
  for (const c of [...g.cities]) {
    if (c.isCapital) { c.loyalty = 100; continue; }
    const moodDelta = cityMood(c, g.tiles, g).loyaltyDelta;
    if (hasFortifiedGarrison(g, c)) {
      c.loyalty = Math.max(0, Math.min(100, cityLoyalty(c) + cityLoyaltyGain(c) * (gameSpeed(g) === "fast" ? 2 : 1) + moodDelta));
    } else if (c.owner === "vandals") {
      // Le Royaume Vandale maintient ses propres villes rebelles.
      c.loyalty = cityLoyalty(c);
    } else {
      const beforeLoyalty = cityLoyalty(c);
      c.loyalty = Math.max(0, Math.min(100, beforeLoyalty - cityLoyaltyLoss(c) * (gameSpeed(g) === "fast" ? 2 : 1) + moodDelta));
      if (c.loyalty <= 0) rebelCity(g, c);
      else if (c.owner === g.playerCiv && ((beforeLoyalty > 50 && c.loyalty <= 50) || (beforeLoyalty > 20 && c.loyalty <= 20))) {
        g.log.unshift("⚠ " + c.name + " : loyauté " + c.loyalty + " %. Fortifiez une unité militaire dans cette ville pour éviter une rébellion.");
      }
    }
  }
  syncCapitals(g);
}

export function tileMoveCost(t: Tile): number {
  const base = TERRAINS[t.terrain].move;
  return t.road || t.imp === "road" ? base / 2 : base;
}
export function stepMoveCost(t: Tile, left: number): number {
  // Un dernier point de mouvement partiel permet encore d'entrer sur un terrain difficile.
  return Math.min(left, tileMoveCost(t));
}
export const fmtMovePair = (u: Unit): string => fmtMove(u.moves) + "/" + fmtMove(u.maxMoves);

export function stackAllows(u: Unit, occupants: Unit[] | undefined): boolean {
  if (!occupants || occupants.length === 0) return true;
  let any = false;
  let fortified = false;
  for (const o of occupants) {
    if (o.id === u.id) continue;
    any = true;
    if (o.owner !== u.owner) return false;
    if (o.fortified === true && !UNITS[o.type].civil) fortified = true;
  }
  return !any || fortified;
}
export function canPassUnits(g: GameState, u: Unit, q: number, r: number): boolean {
  return stackAllows(u, g.units.filter((o) => o.q === q && o.r === r));
}
export function canStopWithUnits(g: GameState, u: Unit, q: number, r: number): boolean {
  const others = g.units.filter((o) => o.id !== u.id && o.q === q && o.r === r);
  if (others.length === 0) return true;
  return stackAllows(u, others);
}

export function movementMap(g: GameState, u: Unit): { pass: (q: number, r: number) => boolean } {
  const occ = new Map<number, Unit[]>();
  for (const o of g.units) {
    const k = idx(o.q, o.r);
    const list = occ.get(k);
    if (list) list.push(o); else occ.set(k, [o]);
  }
  const foreign = new Set<number>();
  for (const c of g.cities) if (c.owner !== u.owner) foreign.add(idx(c.q, c.r));
  return {
    pass: (q: number, r: number): boolean => {
      if (!inBounds(q, r)) return false;
      const k = idx(q, r);
      return canEnterTile(u, g.tiles[k], g) && !foreign.has(k) && stackAllows(u, occ.get(k));
    },
  };
}

export function reachableThisTurn(g: GameState, u: Unit): Map<number, { left: number; path: [number, number][] }> {
  const result = new Map<number, { left: number; path: [number, number][] }>();
  if (!Number.isFinite(u.moves) || u.moves <= 0) return result;
  const map = movementMap(g, u);
  const start = idx(u.q, u.r);
  const best = new Map<number, number>([[start, u.moves]]);
  const queue: { q: number; r: number; left: number; path: [number, number][] }[] = [{ q: u.q, r: u.r, left: u.moves, path: [] }];
  while (queue.length > 0) {
    let bi = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].left > queue[bi].left) bi = i;
    const cur = queue.splice(bi, 1)[0];
    if (cur.left <= 0) continue;
    const ck = idx(cur.q, cur.r);
    if ((best.get(ck) ?? -1) > cur.left) continue;
    if (cur.path.length > 0 && g.tiles[ck].poi) continue;
    for (const [nq, nr] of neighbors(cur.q, cur.r)) {
      if (!map.pass(nq, nr)) continue;
      const k = idx(nq, nr);
      if (k === start) continue;
      const left = Math.max(0, Math.round((cur.left - stepMoveCost(g.tiles[k], cur.left)) * 100) / 100);
      if ((best.get(k) ?? -1) >= left) continue;
      best.set(k, left);
      const path: [number, number][] = [...cur.path, [nq, nr]];
      result.set(k, { left, path });
      if (left > 0) queue.push({ q: nq, r: nr, left, path });
    }
  }
  return result;
}

export function findUnitPath(g: GameState, u: Unit, q: number, r: number): [number, number][] | null {
  syncMapState(g);
  if (!inBounds(q, r) || !Number.isFinite(u.moves) || u.moves <= 0) return null;
  if (u.q === q && u.r === r) return null;
  return reachableThisTurn(g, u).get(idx(q, r))?.path ?? null;
}

export function findLongPath(g: GameState, u: Unit, q: number, r: number): [number, number][] | null {
  syncMapState(g);
  if (!inBounds(q, r) || (u.q === q && u.r === r)) return null;
  const map = movementMap(g, u);
  if (!map.pass(q, r) || g.fog[idx(q, r)] === 0) return null;
  const start = idx(u.q, u.r), goal = idx(q, r);
  const dist = new Float64Array(g.tiles.length).fill(Infinity);
  const prev = new Int32Array(g.tiles.length).fill(-1);
  const heap: { k: number; f: number }[] = [];
  const push = (k: number, f: number) => {
    heap.push({ k, f });
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= heap[i].f) break;
      [heap[p], heap[i]] = [heap[i], heap[p]]; i = p;
    }
  };
  const pop = (): { k: number; f: number } => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, rr = l + 1;
        let m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (rr < heap.length && heap[rr].f < heap[m].f) m = rr;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
      }
    }
    return top;
  };
  dist[start] = 0;
  push(start, 0);
  while (heap.length > 0) {
    const cur = pop();
    if (cur.k === goal) break;
    const t = g.tiles[cur.k];
    if (cur.f > dist[cur.k] + hexDist(t.q, t.r, q, r) * 0.5 + 1e-9) continue;
    if (cur.k !== start && t.poi) continue;
    for (const [nq, nr] of neighbors(t.q, t.r)) {
      const k = idx(nq, nr);
      if (g.fog[k] === 0 || !map.pass(nq, nr)) continue;
      const nd = dist[cur.k] + tileMoveCost(g.tiles[k]);
      if (nd < dist[k]) {
        dist[k] = nd; prev[k] = cur.k;
        push(k, nd + hexDist(nq, nr, q, r) * 0.5);
      }
    }
  }
  if (!Number.isFinite(dist[goal])) return null;
  const path: [number, number][] = [];
  for (let k = goal; k !== start; k = prev[k]) {
    if (k < 0) return null;
    path.push([g.tiles[k].q, g.tiles[k].r]);
  }
  return path.reverse();
}

export function isHostileTo(g: GameState, u: Unit, o: Unit): boolean {
  if (o.owner === u.owner) return false;
  if (o.owner === "barbarian" || u.owner === "barbarian") return true;
  return g.civs[u.owner].diplo[o.owner]?.status === "war" || g.civs[o.owner].diplo[u.owner]?.status === "war";
}
export function nearbyThreats(g: GameState, u: Unit): Unit[] {
  return g.units.filter((o) => hexDist(u.q, u.r, o.q, o.r) <= 2 && isHostileTo(g, u, o) && (u.owner !== g.playerCiv || g.fog[idx(o.q, o.r)] === 2));
}
export function clearPlannedPath(u: Unit): void {
  delete u.plannedPath;
  delete u.pathKnownThreats;
  delete u.pathTurn;
}
export function cancelPlannedPath(g: GameState, u: Unit, reason: string): void {
  if (!u.plannedPath?.length) return;
  clearPlannedPath(u);
  if (u.owner === g.playerCiv) g.log.unshift("✖ Trajet annulé (" + UNITS[u.type].name + ") : " + reason + ".");
}

export function stepUnit(g: GameState, u: Unit, q: number, r: number): boolean {
  syncMapState(g);
  const t = g.tiles[idx(q, r)];
  const cost = stepMoveCost(t, u.moves);
  const prevQ = u.q;
  u.q = q; u.r = r;
  recordUnitMove(g, u, prevQ, q);
  u.moves = Math.max(0, Math.round((u.moves - cost) * 100) / 100);
  u.acted = true; u.fortified = false; u.skipped = false;
  const naval = UNITS[u.type].naval;
  if (((t.poi === "ruin" || t.poi === "barb_camp" || t.poi === "atlantis") && !naval) || (t.poi === "wreck" && (naval || TERRAINS[t.terrain].water))) {
    triggerPoi(g, u, t);
    return true;
  }
  return false;
}

export function checkPathThreats(g: GameState, u: Unit): boolean {
  if (!u.plannedPath?.length) return false;
  const known = new Set(u.pathKnownThreats ?? []);
  const fresh = nearbyThreats(g, u).filter((o) => !known.has(o.id));
  if (fresh.length > 0) {
    cancelPlannedPath(g, u, "ennemi en vue à proximité");
    return true;
  }
  return false;
}

export function advancePlannedPath(g: GameState, u: Unit): void {
  if (!u.plannedPath?.length) return;
  if (u.owner !== g.playerCiv || u.fortified) { clearPlannedPath(u); return; }
  g.fog = recomputeFog(g);
  if (checkPathThreats(g, u)) return;
  const remaining = [...u.plannedPath];
  while (remaining.length > 0) {
    const [q, r] = remaining[0];
    if (!inBounds(q, r) || hexDist(u.q, u.r, q, r) !== 1) {
      cancelPlannedPath(g, u, "chemin interrompu"); return;
    }
    const t = g.tiles[idx(q, r)];
    if (!canEnterTile(u, t, g) || !canPassUnits(g, u, q, r) || g.cities.some((c) => c.q === q && c.r === r && c.owner !== u.owner)) {
      cancelPlannedPath(g, u, "la prochaine case est bloquée"); return;
    }
    if (u.moves <= 0) break;
    const discovered = stepUnit(g, u, q, r);
    remaining.shift();
    u.pathTurn = g.turn;
    u.plannedPath = [...remaining];
    g.fog = recomputeFog(g);
    if (remaining.length === 0) { clearPlannedPath(u); return; }
    if (discovered) { cancelPlannedPath(g, u, "découverte sur le chemin"); return; }
    if (checkPathThreats(g, u)) return;
  }
  u.plannedPath = remaining;
}

function exploreFog(g: GameState, u: Unit): number[] {
  return g.fog;
}

function hostileVisible(g: GameState, u: Unit, o: Unit): boolean {
  if (!isHostileTo(g, u, o)) return false;
  const fog = exploreFog(g, u);
  return fog[idx(o.q, o.r)] === 2;
}

export function exploreStopReason(g: GameState, u: Unit): string | null {
  for (const o of g.units) {
    if (o.id === u.id || !hostileVisible(g, u, o)) continue;
    if (hexDist(u.q, u.r, o.q, o.r) <= 1) return "ennemi à proximité";
  }
  for (const c of g.cities) {
    if (c.owner === u.owner) continue;
    const fog = exploreFog(g, u);
    if (fog[idx(c.q, c.r)] === 0) continue;
    const hostileCity = u.owner !== "barbarian" && (g.civs[u.owner]?.diplo[c.owner]?.status === "war" || g.civs[c.owner]?.diplo[u.owner]?.status === "war");
    if (hostileCity && hexDist(u.q, u.r, c.q, c.r) <= 1) return "cité ennemie à proximité";
  }
  for (const t of g.tiles) {
    if (t.poi !== "ruin" && t.poi !== "wreck") continue;
    const fog = exploreFog(g, u);
    if (fog[idx(t.q, t.r)] === 0) continue;
    if (hexDist(u.q, u.r, t.q, t.r) <= 1) return "relique à proximité";
  }
  return null;
}

function foreignPeaceTerritory(g: GameState, u: Unit, t: Tile): boolean {
  if (!t.owner || t.owner === u.owner || u.owner === "barbarian") return false;
  const rel = g.civs[u.owner]?.diplo[t.owner];
  if (rel?.status === "war") return false;
  if (hasTreaty(g, u.owner, t.owner, "open_borders")) return false;
  return true;
}

function exploreBlocked(g: GameState, u: Unit, q: number, r: number): boolean {
  const t = g.tiles[idx(q, r)];
  if (!canEnterTile(u, t, g)) return true;
  if (g.cities.some((c) => c.q === q && c.r === r && c.owner !== u.owner)) return true;
  if (foreignPeaceTerritory(g, u, t)) return true;
  if (t.poi === "barb_camp") return true;
  if (g.units.some((o) => o.q === q && o.r === r && o.id !== u.id && isHostileTo(g, u, o))) return true;
  for (const o of g.units) {
    if (o.id === u.id || !hostileVisible(g, u, o)) continue;
    if (hexDist(q, r, o.q, o.r) <= 1) return true;
  }
  return false;
}

function findExplorePath(g: GameState, u: Unit): [number, number][] | null {
  const fog = exploreFog(g, u);
  const start = idx(u.q, u.r);
  const prev = new Int32Array(g.tiles.length).fill(-1);
  const seen = new Uint8Array(g.tiles.length);
  const queue = [start];
  seen[start] = 1;
  let goal = -1;
  const unexploredNear = (q: number, r: number) => {
    if (fog[idx(q, r)] === 0) return true;
    return neighbors(q, r).some(([nq, nr]) => inBounds(nq, nr) && fog[idx(nq, nr)] === 0 && canEnterTile(u, g.tiles[idx(nq, nr)], g));
  };
  while (queue.length) {
    const k = queue.shift()!;
    const t = g.tiles[k];
    if (k !== start && unexploredNear(t.q, t.r) && fog[k] !== 0) { goal = k; break; }
    if (k !== start && fog[k] === 0) { goal = k; break; }
    for (const [nq, nr] of neighbors(t.q, t.r)) {
      if (!inBounds(nq, nr)) continue;
      const nk = idx(nq, nr);
      if (seen[nk] || exploreBlocked(g, u, nq, nr)) continue;
      seen[nk] = 1;
      prev[nk] = k;
      queue.push(nk);
    }
  }
  if (goal < 0) return null;
  const path: [number, number][] = [];
  for (let k = goal; k !== start; k = prev[k]) {
    if (k < 0) return null;
    path.push([g.tiles[k].q, g.tiles[k].r]);
  }
  return path.reverse();
}

export function stopExploration(g: GameState, u: Unit, reason: string): void {
  if (!u.exploring) return;
  u.exploring = false;
  if (u.owner === g.playerCiv) g.log.unshift("🧭 " + UNITS[u.type].name + " arrête l'exploration : " + reason + ".");
}

export function advanceExploration(g: GameState, u: Unit): void {
  if (!u.exploring) return;
  if (u.owner !== g.playerCiv) { u.exploring = false; return; }
  g.fog = recomputeFog(g);
  const stop = exploreStopReason(g, u);
  if (stop) { stopExploration(g, u, stop); return; }
  let guard = 0;
  while (u.exploring && u.moves > 0 && guard++ < 12) {
    const path = findExplorePath(g, u);
    if (!path || path.length === 0) { stopExploration(g, u, "plus rien à explorer"); return; }
    const [q, r] = path[0];
    if (hexDist(u.q, u.r, q, r) !== 1 || exploreBlocked(g, u, q, r)) { stopExploration(g, u, "chemin bloqué"); return; }
    const discovered = stepUnit(g, u, q, r);
    g.fog = recomputeFog(g);
    const why = exploreStopReason(g, u);
    if (why) { stopExploration(g, u, why); return; }
    if (discovered) { stopExploration(g, u, "découverte"); return; }
  }
}

export function startExploration(prev: GameState, unitId: string): GameState {
  const g: GameState = { ...prev, units: prev.units.map((u) => ({ ...u })), log: [...prev.log], fog: [...prev.fog] };
  const u = g.units.find((o) => o.id === unitId);
  if (!u || u.owner !== g.playerCiv) return prev;
  clearPlannedPath(u);
  u.fortified = false;
  u.skipped = false;
  u.exploring = true;
  g.log.unshift("🧭 " + UNITS[u.type].name + " part explorer.");
  advanceExploration(g, u);
  g.fog = recomputeFog(g);
  return g;
}

export function cancelExploration(prev: GameState, unitId: string): GameState {
  const g: GameState = { ...prev, units: prev.units.map((u) => ({ ...u })), log: [...prev.log] };
  const u = g.units.find((o) => o.id === unitId);
  if (!u?.exploring) return prev;
  stopExploration(g, u, "ordre annulé");
  return g;
}

export function plannedTurns(g: GameState, u: Unit): number {
  if (!u.plannedPath?.length) return 0;
  let turns = 0;
  let left = u.moves;
  if (left <= 0) { turns = 1; left = Math.max(1, u.maxMoves); }
  else turns = 1;
  for (const [q, r] of u.plannedPath) {
    if (left <= 0) { turns++; left = Math.max(1, u.maxMoves); }
    left = Math.max(0, Math.round((left - stepMoveCost(g.tiles[idx(q, r)], left)) * 100) / 100);
  }
  return turns;
}

// ─── V10 : ÉVÉNEMENTS À CHOIX ──────────────────────────────────────────────
export type EventFamily = "crisis" | "politics" | "economy" | "culture" | "civ";
export interface EventEffect {
  gold?: number; sci?: number; food?: number; pop?: number; hygiene?: number;
  prod?: number; loyalty?: number; allLoyalty?: number; army?: number;
  recruit?: number; great?: boolean; sea?: boolean; atlantis?: boolean;
  diplo?: number; damage?: number; fleet?: number;
  follow?: string; delay?: number;
  freeBldg?: boolean; wonderProd?: number; loseCity?: boolean; gainCity?: boolean;
  unitGift?: { type: string; count: number };
  declareWar?: boolean; otherDiplo?: number; grievance?: string;
  buff?: { kind: "prod" | "sci" | "gold" | "food" | "atk"; pct: number; turns: number; labelFr: string; labelEn: string };
}
export interface EventChoice { label: string; effect: EventEffect; }
export interface ChoiceEvent {
  id: string; family: EventFamily; icon: string; title: string; text: string;
  civ?: CivId; era?: number; minEra?: number; needsProd?: boolean; needsOtherCiv?: boolean; followOnly?: boolean;
  choices: EventChoice[];
}
export interface ChoiceEventState {
  era: number; eraStart: number; count: number; target: number;
  nextTurn: number; lastTurn: number; lastRandomTurn: number;
  seen: string[];
  pending: { id: string; cityId: string; era: number; turn: number; otherCiv?: CivId } | null;
  followups: { id: string; due: number; cityId: string; otherCiv?: CivId }[];
  history: { id: string; turn: number; era: number }[];
}

export const EVENT_FAMILIES: Record<EventFamily, string> = {
  crisis: "Crise sanitaire ou climatique",
  politics: "Dilemme politique et militaire",
  economy: "Économie et commerce",
  culture: "Rencontre culturelle ou mystique",
  civ: "Affaire de votre civilisation",
};

export const CHOICE_EVENTS: ChoiceEvent[] = [
  // Crises sanitaires et climatiques
  { id: "epidemic", family: "crisis", icon: "🤒", title: "Une épidémie se propage", text: "À {city}, les médecins ne suffisent plus. La fièvre passe de maison en maison et les habitants réclament des mesures urgentes.", choices: [
    { label: "Payer des médecins et des remèdes", effect: { gold: -40, hygiene: 1 } },
    { label: "Imposer une quarantaine", effect: { food: -12 } },
    { label: "Laisser les savants étudier le mal", effect: { pop: -1, sci: 20 } },
  ] },
  { id: "drought", family: "crisis", icon: "☀", title: "Sécheresse persistante", text: "Depuis des semaines, aucune pluie n'est tombée sur {city}. Les puits s'assèchent et les champs se craquellent.", choices: [
    { label: "Acheter de l'eau et creuser des citernes", effect: { gold: -35, hygiene: 2 } },
    { label: "Rationner les réserves", effect: { food: -10, loyalty: -10 } },
    { label: "Financer l'étude de l'irrigation", effect: { gold: -20, sci: 15 } },
  ] },
  { id: "harvest", family: "crisis", icon: "🌾", title: "Mauvaise récolte", text: "Les paysans de {city} rentrent des champs les mains presque vides. Les greniers ne suffiront pas à nourrir tout le monde.", choices: [
    { label: "Importer du grain", effect: { gold: -30, food: 8 } },
    { label: "Accepter la disette", effect: { pop: -1 } },
    { label: "Consulter les agronomes", effect: { food: -6, sci: 12 } },
  ] },
  { id: "water", family: "crisis", icon: "💧", title: "Eau contaminée", text: "L'eau des fontaines de {city} est trouble. Les anciens soupçonnent les déchets accumulés près de la source.", choices: [
    { label: "Nettoyer les canalisations", effect: { gold: -40, hygiene: 2 } },
    { label: "Ignorer les plaintes", effect: { pop: -1, loyalty: -10 } },
    { label: "Faire bouillir l'eau et observer", effect: { food: -8, sci: 10, hygiene: 1 } },
  ] },
  { id: "locusts", family: "crisis", icon: "🦗", title: "Nuée de sauterelles", text: "Un nuage de sauterelles obscurcit le ciel au-dessus de {city}. Les récoltes disparaissent sous les yeux des cultivateurs.", choices: [
    { label: "Organiser la lutte contre les insectes", effect: { gold: -25 } },
    { label: "Subir les pertes", effect: { food: -15 } },
    { label: "Distribuer les réserves aux plus pauvres", effect: { food: -8, loyalty: 10, allLoyalty: 10 } },
  ] },
  { id: "flood", family: "crisis", icon: "🌧", title: "Inondations", text: "Des pluies torrentielles ont envahi les quartiers bas de {city}. Les eaux stagnantes menacent la santé des habitants.", choices: [
    { label: "Reconstruire et assainir", effect: { gold: -45, hygiene: 2 } },
    { label: "Mobiliser les habitants", effect: { prod: -20, hygiene: 1 } },
    { label: "Attendre le retrait des eaux", effect: { food: -10, pop: -1 } },
  ] },

  // Politique et armée
  { id: "general", family: "politics", icon: "⚔", title: "Un général ambitieux", text: "Un général victorieux est acclamé à {city}. Sa popularité grandit, et certains murmures lui prêtent des ambitions politiques.", choices: [
    { label: "Lui offrir un triomphe", effect: { gold: -40, army: 25, follow: "general_return", delay: 10 } },
    { label: "Le nommer gouverneur", effect: { loyalty: 20, gold: -20 } },
    { label: "Le rappeler et réduire son commandement", effect: { army: -15, loyalty: 10 } },
  ] },
  { id: "mercenaries", family: "politics", icon: "🛡", title: "Mercenaires barbares", text: "Une troupe de guerriers venus d'au-delà des frontières campe près de {city}. Leur chef propose de vendre ses services.", choices: [
    { label: "Recruter les mercenaires", effect: { gold: -50, recruit: 1 } },
    { label: "Recruter deux compagnies", effect: { gold: -90, recruit: 2, follow: "mercenary_demand", delay: 9 } },
    { label: "Refuser leur offre", effect: {} },
  ] },
  { id: "bonus", family: "politics", icon: "🪙", title: "Les légions réclament une prime", text: "Les soldats de {city} se plaignent de la dureté des campagnes. Une prime exceptionnelle apaiserait les tensions dans toute l'armée.", choices: [
    { label: "Verser une prime généreuse", effect: { gold: -45, army: 25, allLoyalty: 10 } },
    { label: "Promettre des terres aux vétérans", effect: { food: -8, army: 15 } },
    { label: "Maintenir la solde actuelle", effect: { army: -20 } },
  ] },
  { id: "guard", family: "politics", icon: "🏛", title: "Réforme de la garde", text: "Les magistrats de {city} proposent de réorganiser la garde urbaine. Les anciennes milices sont divisées sur cette réforme.", choices: [
    { label: "Créer une garde professionnelle", effect: { gold: -40, recruit: 1, loyalty: 10 } },
    { label: "Confier la garde aux citoyens", effect: { loyalty: 20, prod: -15 } },
    { label: "Conserver l'organisation actuelle", effect: { gold: 15, loyalty: -10 } },
  ] },
  { id: "tax", family: "politics", icon: "📜", title: "Contestation des impôts", text: "Sur la place de {city}, des artisans protestent contre les taxes. Les collecteurs attendent vos instructions.", choices: [
    { label: "Réduire les impôts", effect: { gold: -30, allLoyalty: 20 } },
    { label: "Exiger le paiement intégral", effect: { gold: 45, allLoyalty: -10 } },
    { label: "Négocier avec les artisans", effect: { prod: -10, loyalty: 10 } },
  ] },
  { id: "deserters", family: "politics", icon: "🏕", title: "Déserteurs ennemis", text: "Des soldats ayant fui une armée étrangère demandent l'asile à {city}. Ils connaissent des secrets militaires.", choices: [
    { label: "Les accueillir dans notre armée", effect: { recruit: 1, diplo: 8 } },
    { label: "Les renvoyer contre une récompense", effect: { gold: 30, diplo: -8 } },
    { label: "Les interroger puis les libérer", effect: { sci: 12 } },
  ] },

  // Économie
  { id: "caravan", family: "economy", icon: "🐪", title: "Une caravane rare", text: "Une caravane chargée d'épices, de soie et de pierres précieuses arrive à {city}. Ses marchands cherchent un protecteur.", choices: [
    { label: "Acheter une partie des marchandises", effect: { gold: -35, food: 10, sci: 10 } },
    { label: "Investir dans son prochain voyage", effect: { gold: -30, follow: "caravan_return", delay: 10 } },
    { label: "Prélever un droit de passage", effect: { gold: 25, diplo: 5 } },
  ] },
  { id: "delay", family: "economy", icon: "⚒", title: "Retard sur un chantier", needsProd: true, text: "À {city}, la livraison des matériaux a pris du retard. Les ouvriers du chantier attendent, et le contremaître demande une décision.", choices: [
    { label: "Acheter des matériaux en urgence", effect: { gold: -35, prod: 15 } },
    { label: "Accepter le retard", effect: { prod: -25 } },
    { label: "Imposer des journées supplémentaires", effect: { loyalty: -10, prod: -5 } },
  ] },
  { id: "smugglers", family: "economy", icon: "🗝", title: "Contrebandiers", text: "Des contrebandiers proposent aux autorités de {city} une somme discrète en échange de leur silence. Une cité voisine se plaint déjà de leurs trafics.", choices: [
    { label: "Fermer les yeux", effect: { gold: 55, diplo: 15 } },
    { label: "Les arrêter et prévenir nos voisins", effect: { diplo: -12 } },
    { label: "Confisquer une partie du butin", effect: { gold: 25, diplo: 5 } },
  ] },
  { id: "fair", family: "economy", icon: "⚖", title: "Foire méditerranéenne", text: "Des marchands de toute la Méditerranée souhaitent organiser une grande foire à {city}. Ils demandent la protection de la cité.", choices: [
    { label: "Financer une grande foire", effect: { gold: -30, follow: "fair_return", delay: 8, diplo: -5 } },
    { label: "Louer les emplacements", effect: { gold: 35 } },
    { label: "Accueillir les savants voyageurs", effect: { gold: -15, sci: 15 } },
  ] },
  { id: "mine", family: "economy", icon: "⛏", title: "Nouveau filon", text: "Des prospecteurs ont découvert un filon métallique près de {city}. Plusieurs familles se disputent le droit de l'exploiter.", choices: [
    { label: "Vendre la concession", effect: { gold: 50 } },
    { label: "Exploiter le filon pour la cité", effect: { gold: -20, prod: 30 } },
    { label: "Partager les revenus avec les habitants", effect: { gold: 20, loyalty: 10 } },
  ] },
  { id: "artisans", family: "economy", icon: "🏺", title: "Guilde d'artisans", text: "Les artisans de {city} demandent un prêt pour agrandir leurs ateliers. Ils promettent de meilleures techniques et davantage de production.", choices: [
    { label: "Accorder le prêt", effect: { gold: -30, prod: 25 } },
    { label: "Envoyer des apprentis", effect: { food: -5, sci: 12 } },
    { label: "Refuser poliment", effect: { gold: 10 } },
  ] },

  // Culture
  { id: "philosopher", family: "culture", icon: "📜", title: "Un philosophe étranger", text: "Un philosophe venu de lointaines contrées enseigne sous les portiques de {city}. Une foule curieuse se rassemble autour de lui.", choices: [
    { label: "Lui offrir une école", effect: { gold: -60, great: true } },
    { label: "Financer quelques conférences", effect: { gold: -20, sci: 25 } },
    { label: "Taxer ses auditeurs", effect: { gold: 25 } },
  ] },
  { id: "oracle", family: "culture", icon: "🔮", title: "La prophétie de l'oracle", text: "Un oracle annonce que les dieux observent {city}. Les habitants veulent savoir comment vous interprétez ce présage.", choices: [
    { label: "Faire une offrande", effect: { gold: -25, allLoyalty: 10, follow: "oracle_return", delay: 12 } },
    { label: "Étudier les textes sacrés", effect: { sci: 12 } },
    { label: "Ignorer la prophétie", effect: { loyalty: -10, gold: 10 } },
  ] },
  { id: "navigators", family: "culture", icon: "🧭", title: "Navigateurs et carte marine", text: "Des navigateurs accostent près de {city}. Ils prétendent posséder une carte des mers et connaître la légende d'une île engloutie à l'ouest.", choices: [
    { label: "Acheter la carte des mers", effect: { gold: -25, sea: true } },
    { label: "Acheter le secret de l'Atlantide", effect: { gold: -45, atlantis: true } },
    { label: "Écouter seulement leurs récits", effect: { sci: 8 } },
  ] },
  { id: "festival", family: "culture", icon: "🎭", title: "Festival des arts", text: "Poètes, musiciens et acteurs affluent à {city} pour célébrer le retour des beaux jours.", choices: [
    { label: "Parrainer le festival", effect: { gold: -30, allLoyalty: 10, sci: 10 } },
    { label: "Organiser une fête modeste", effect: { food: -5, loyalty: 10 } },
    { label: "Annuler les festivités", effect: { gold: 15, loyalty: -10 } },
  ] },
  { id: "library_fire", family: "culture", icon: "🔥", title: "Incendie aux archives", text: "Un incendie s'est déclaré dans les archives de {city}. Des rouleaux précieux peuvent encore être sauvés.", choices: [
    { label: "Payer les sauveteurs", effect: { gold: -25, sci: 20 } },
    { label: "Mobiliser les citoyens", effect: { prod: -15, sci: 12 } },
    { label: "Protéger seulement les bâtiments", effect: { sci: -10 } },
  ] },
  { id: "pilgrims", family: "culture", icon: "🕯", title: "Pèlerins mystérieux", text: "Des pèlerins arrivent à {city} en portant une relique. Ils demandent un lieu où s'installer.", choices: [
    { label: "Les accueillir durablement", effect: { gold: -20, pop: 1 } },
    { label: "Écouter leurs connaissances", effect: { sci: 12, hygiene: 1 } },
    { label: "Leur demander de poursuivre leur route", effect: { gold: 10 } },
  ] },

  // Civilisations
  { id: "rome_senate", family: "civ", civ: "rome", icon: "🏛", title: "Débat au Sénat", text: "Les sénateurs s'opposent vivement au sujet des dépenses publiques. Deux factions attendent votre arbitrage à {city}.", choices: [
    { label: "Soutenir les projets du peuple", effect: { gold: -35, allLoyalty: 20 } },
    { label: "Soutenir les patriciens", effect: { gold: 45, loyalty: -10 } },
    { label: "Chercher un compromis", effect: { sci: 10, loyalty: 10 } },
  ] },
  { id: "rome_slaves", family: "civ", civ: "rome", icon: "⛓", title: "Révolte d'esclaves", text: "Des esclaves se sont soulevés dans les domaines autour de {city}. Ils réclament de meilleures conditions de vie.", choices: [
    { label: "Racheter leur liberté", effect: { gold: -40, pop: 1, loyalty: 10 } },
    { label: "Réprimer la révolte", effect: { pop: -1, army: 10 } },
    { label: "Améliorer leurs conditions", effect: { prod: -15, hygiene: 1 } },
  ] },
  { id: "carthage_storm", family: "civ", civ: "carthage", icon: "⛈", title: "Tempête sur la flotte punique", text: "Une violente tempête a surpris les navires carthaginois au large de {city}. Les équipages luttent pour sauver leurs cargaisons.", choices: [
    { label: "Financer les secours", effect: { gold: -40 } },
    { label: "Sacrifier les cargaisons", effect: { gold: 0, food: -12 } },
    { label: "Laisser les capitaines se débrouiller", effect: { fleet: 5, gold: -10 } },
  ] },
  { id: "carthage_suffetes", family: "civ", civ: "carthage", icon: "⚖", title: "Conseil des Suffètes", text: "Les Suffètes et les grandes familles marchandes de Carthage se réunissent à {city} pour décider de la politique commerciale.", choices: [
    { label: "Accorder des privilèges aux marchands", effect: { gold: 50, diplo: 5 } },
    { label: "Renforcer la défense des comptoirs", effect: { gold: -35, recruit: 1 } },
    { label: "Ouvrir le conseil à de nouvelles familles", effect: { allLoyalty: 10, sci: 8 } },
  ] },
  { id: "gaul_druids", family: "civ", civ: "gaul", icon: "🌿", title: "Grand rassemblement des druides", text: "Les druides de toutes les tribus se réunissent dans un bois sacré près de {city}. Ils souhaitent transmettre leur savoir et soigner les malades.", choices: [
    { label: "Offrir des présents aux druides", effect: { gold: -30, hygiene: 2, sci: 10 } },
    { label: "Envoyer des disciples", effect: { sci: 20 } },
    { label: "Organiser un banquet", effect: { food: -6, allLoyalty: 10 } },
  ] },
  { id: "gaul_clans", family: "civ", civ: "gaul", icon: "🪓", title: "Défi des chefs de clan", text: "Un chef de clan lance un défi à votre autorité devant les guerriers de {city}. Les autres chefs observent votre réaction.", choices: [
    { label: "Offrir un banquet de réconciliation", effect: { gold: -30, allLoyalty: 10, army: 15 } },
    { label: "Relever le défi par un tournoi", effect: { damage: 2, recruit: 1 } },
    { label: "Exiger sa soumission", effect: { gold: 25, loyalty: -10 } },
  ] },
  { id: "greece_games", family: "civ", civ: "greece", icon: "🏅", title: "Jeux panhelléniques", text: "Les cités grecques annoncent les Jeux panhelléniques. Les athlètes de {city} rêvent de remporter la couronne d'olivier.", choices: [
    { label: "Financer les athlètes", effect: { gold: -35, allLoyalty: 10, diplo: -10 } },
    { label: "Envoyer une délégation de savants", effect: { gold: -15, sci: 10 } },
    { label: "Ne pas participer", effect: { gold: 10 } },
  ] },
  { id: "greece_agora", family: "civ", civ: "greece", icon: "🗣", title: "Débat de l'Agora", text: "Sur l'Agora de {city}, les citoyens débattent de l'éducation et de la répartition des richesses.", choices: [
    { label: "Financer les écoles publiques", effect: { gold: -30, sci: 12 } },
    { label: "Distribuer des vivres", effect: { food: -8, loyalty: 20 } },
    { label: "Écouter sans intervenir", effect: { sci: 6 } },
  ] },
  { id: "egypt_nile", family: "civ", civ: "egypt", icon: "🌊", title: "Grande crue du Nil", text: "Le Nil monte plus haut que d'habitude. À {city}, les paysans espèrent un limon fertile mais craignent pour leurs maisons.", choices: [
    { label: "Renforcer les digues", effect: { gold: -30, food: 15, hygiene: 1 } },
    { label: "Profiter des terres fertilisées", effect: { food: 20 } },
    { label: "Stocker le surplus de grain", effect: { gold: 30, food: 5 } },
  ] },
  { id: "persia_royal_road", family: "civ", civ: "persia", icon: "🛣", title: "Relais de la Route Royale", text: "Des messagers proposent d'ouvrir un nouveau relais de poste royal près de {city} pour accélérer le commerce et les ordres impériaux.", choices: [
    { label: "Financer le relais royal", effect: { gold: -25, sci: 12, loyalty: 12 } },
    { label: "Taxer les caravanes de passage", effect: { gold: 35, loyalty: -8 } },
    { label: "Sécuriser les routes alentour", effect: { prod: 14, allLoyalty: 6 } },
  ] },
  { id: "persia_satraps", family: "civ", civ: "persia", icon: "🌴", title: "Jardins du Satrape", text: "Le gouverneur de {city} propose d'aménager un grand jardin irrigué pour apaiser la population et embellir la province.", choices: [
    { label: "Soutenir l'aménagement du jardin", effect: { gold: -20, food: 16, hygiene: 1, loyalty: 10 } },
    { label: "Réaffecter les fonds aux chantiers", effect: { prod: 18 } },
    { label: "Exiger un tribut supplémentaire", effect: { gold: 30, loyalty: -10 } },
  ] },
  { id: "egypt_priests", family: "civ", civ: "egypt", icon: "☥", title: "Offrande aux prêtres", text: "Les prêtres de {city} demandent des offrandes pour honorer les dieux et assurer la protection du royaume.", choices: [
    { label: "Offrir de l'or aux temples", effect: { gold: -35, allLoyalty: 10, hygiene: 1 } },
    { label: "Offrir une partie des récoltes", effect: { food: -10, sci: 12 } },
    { label: "Limiter les privilèges des temples", effect: { gold: 35, loyalty: -10 } },
  ] },

  { id: "macedon_phalanx_drill", family: "civ", civ: "macedon", icon: "☀", title: "Manœuvres de la phalange", text: "Les officiers de {city} proposent de grandes manœuvres à la sarisse pour aguerrir les recrues macédoniennes.", choices: [
    { label: "Financer les manœuvres royales", effect: { gold: -25, prod: 18, allLoyalty: 6 } },
    { label: "Rassembler les nobles Hétairoi", effect: { gold: 25, loyalty: 6 } },
    { label: "Maintenir la discipline sans frais", effect: { prod: 10 } },
  ] },
  { id: "macedon_mieza_scholars", family: "civ", civ: "macedon", icon: "📜", title: "Émissaires de Miéza", text: "Des précepteurs venus de Miéza proposent d'instruire les jeunes pages de {city}.", choices: [
    { label: "Ouvrir une école des pages", effect: { gold: -25, sci: 12, loyalty: 8 } },
    { label: "Les charger de la gestion du trésor", effect: { gold: 30 } },
    { label: "Les envoyer recenser les provinces", effect: { food: 14, prod: 8 } },
  ] },
  { id: "babylon_euphrates_canals", family: "civ", civ: "babylon", icon: "🌊", title: "Curage des canaux de l'Euphrate", text: "Les ingénieurs de {city} proposent de draguer les canaux d'irrigation avant la saison chaude.", choices: [
    { label: "Financer le grand curage", effect: { gold: -20, food: 22, hygiene: 1 } },
    { label: "Mobiliser les corvées municipales", effect: { food: 16, loyalty: -6 } },
    { label: "Percevoir une taxe d'irrigation", effect: { gold: 30, food: 6 } },
  ] },
  { id: "babylon_law_stele", family: "civ", civ: "babylon", icon: "⚖", title: "Stèle de justice royale", text: "Les juges de {city} souhaitent ériger une nouvelle stèle du Code sur la place centrale.", choices: [
    { label: "Graver la stèle en diorite", effect: { gold: -20, allLoyalty: 10, sci: 8 } },
    { label: "Simplifier les taxes marchandes", effect: { gold: 32, loyalty: 4 } },
    { label: "Renforcer les chantiers de la ville", effect: { prod: 18 } },
  ] },
  { id: "iberia_silver_vein", family: "civ", civ: "iberia", icon: "⛏", title: "Filon d'argent des sierras", text: "Les mineurs près de {city} ont découvert un riche filon d'argent dans les collines.", choices: [
    { label: "Exploiter le filon pour le trésor", effect: { gold: 40, prod: 8 } },
    { label: "Partager les gains avec les clans", effect: { gold: 20, allLoyalty: 10 } },
    { label: "Forger de nouvelles lames falcata", effect: { prod: 20, loyalty: 4 } },
  ] },
  { id: "iberia_mountain_council", family: "civ", civ: "iberia", icon: "🏰", title: "Conseil des castros", text: "Les chefs voisins viennent à {city} discuter de la défense commune des cols de montagne.", choices: [
    { label: "Sceller le pacte des sierras", effect: { gold: -20, allLoyalty: 10, prod: 12 } },
    { label: "Exiger un tribut d'argent", effect: { gold: 35, loyalty: -8 } },
    { label: "Échanger vivres et bétail", effect: { food: 18 } },
  ] },
  { id: "scythia_great_kurgan", family: "civ", civ: "scythia", icon: "🐎", title: "Grand rassemblement des clans", text: "Les cavaliers nomades convergent vers {city} pour les courses de chevaux et le conseil des anciens.", choices: [
    { label: "Organiser un festin royal", effect: { gold: -20, food: 18, allLoyalty: 10 } },
    { label: "Lever un tribut de chevaux", effect: { prod: 18, gold: 15 } },
    { label: "Commercer avec les marchands du Pont", effect: { gold: 35 } },
  ] },
  { id: "scythia_gold_caravan", family: "civ", civ: "scythia", icon: "🦌", title: "Caravane de la Route de l'Ambre", text: "Une riche caravane traverse la steppe près de {city} avec de l'ambre et de l'or travaillé.", choices: [
    { label: "Escorter et commercer librement", effect: { gold: 35, sci: 8 } },
    { label: "Imposer un péage de passage", effect: { gold: 45, loyalty: -6 } },
    { label: "Recruter ses artisans orfèvres", effect: { prod: 16, loyalty: 6 } },
  ] },

  // Événements propres à certaines ères
  { id: "era1_settlers", family: "economy", era: 1, icon: "🏕", title: "Familles nomades", text: "Des familles nomades demandent à s'établir près de {city}. Elles apportent du bétail et connaissent les terres environnantes.", choices: [
    { label: "Les installer", effect: { gold: -20, pop: 1 } },
    { label: "Échanger du bétail", effect: { food: 8 } },
    { label: "Refuser leur installation", effect: {} },
  ] },
  { id: "era2_envoys", family: "politics", era: 2, icon: "🤝", title: "Ambassade étrangère", text: "Des ambassadeurs arrivent à {city} avec des présents. Ils proposent de renforcer les liens entre nos peuples.", choices: [
    { label: "Organiser une réception", effect: { gold: -25, diplo: -15 } },
    { label: "Accepter leurs présents", effect: { gold: 30, diplo: -5 } },
    { label: "Échanger des manuscrits", effect: { sci: 18 } },
  ] },
  { id: "era3_veterans", family: "politics", era: 3, icon: "🦅", title: "Retour des vétérans", text: "Des vétérans reviennent à {city} après de longues années de service et demandent une récompense.", choices: [
    { label: "Leur verser une pension", effect: { gold: -40, army: 25, loyalty: 10 } },
    { label: "Leur confier l'entraînement des recrues", effect: { recruit: 1, gold: -20 } },
    { label: "Les remercier sans dépense", effect: { army: -10 } },
  ] },
  { id: "era4_frontier", family: "politics", era: 4, icon: "🏰", title: "Tensions aux frontières", text: "Des messagers annoncent des mouvements de peuples aux frontières. Les habitants de {city} s'inquiètent.", choices: [
    { label: "Renforcer les défenses", effect: { gold: -50, recruit: 2 } },
    { label: "Envoyer des présents diplomatiques", effect: { gold: -25, diplo: -15 } },
    { label: "Accueillir les réfugiés", effect: { pop: 1, food: -10 } },
  ] },

  // Suites
  { id: "general_return", family: "politics", followOnly: true, icon: "⚔", title: "Le retour du général", text: "Le général que vous avez honoré revient à {city} avec de nouveaux partisans. Il vous offre le butin de sa campagne et attend une marque de confiance.", choices: [
    { label: "Accepter son butin", effect: { gold: 60, army: 10 } },
    { label: "Lui confier de nouvelles troupes", effect: { gold: -20, recruit: 1, army: 15 } },
  ] },
  { id: "mercenary_demand", family: "politics", followOnly: true, icon: "🛡", title: "Les mercenaires renégocient", text: "Les mercenaires recrutés auparavant réclament un nouveau paiement. Ils menacent de quitter {city}.", choices: [
    { label: "Payer leur nouvelle solde", effect: { gold: -35, army: 15 } },
    { label: "Refuser et les laisser partir", effect: { army: -20, loyalty: -10 } },
  ] },
  { id: "caravan_return", family: "economy", followOnly: true, icon: "🐪", title: "Retour de la caravane", text: "La caravane dans laquelle vous avez investi revient à {city}. Le voyage a été profitable et les marchands vous apportent votre part.", choices: [
    { label: "Recevoir votre part en or", effect: { gold: 75 } },
    { label: "Prendre des marchandises et des livres", effect: { gold: 30, sci: 20 } },
  ] },
  { id: "fair_return", family: "economy", followOnly: true, icon: "⚖", title: "Les fruits de la foire", text: "La foire de {city} a attiré des partenaires durables. Les marchands reviennent avec des contrats et des nouvelles des autres cités.", choices: [
    { label: "Encaisser les taxes commerciales", effect: { gold: 65 } },
    { label: "Développer les échanges culturels", effect: { sci: 20, diplo: -10 } },
  ] },
  { id: "oracle_return", family: "culture", followOnly: true, icon: "🔮", title: "L'oracle s'accomplit", text: "Les habitants de {city} estiment que la prophétie s'est réalisée. Une source nouvelle a été découverte, et la population célèbre votre piété.", choices: [
    { label: "Aménager la source", effect: { hygiene: 2 } },
    { label: "Célébrer avec le peuple", effect: { food: 10, allLoyalty: 10 } },
  ] },
];

export const ALL_CHOICE_EVENTS: ChoiceEvent[] = [...CHOICE_EVENTS, ...ERA2_CHOICE_EVENTS];
export const CHOICE_EVENT_MAP: Record<string, ChoiceEvent> = Object.fromEntries(ALL_CHOICE_EVENTS.map((e) => [e.id, e]));
export const randInt = (min: number, max: number): number => min + Math.floor(Math.random() * (max - min + 1));

export function initialChoiceEvents(g: GameState): ChoiceEventState {
  return {
    era: getCivEra(g.civs[g.playerCiv]), eraStart: g.turn, count: 0, target: randInt(7, 8),
    nextTurn: Math.max(2, g.turn + turnSpan(g, randInt(9, 12))), lastTurn: 0, lastRandomTurn: 0,
    seen: [], pending: null, followups: [], history: [],
  };
}
export function cloneChoiceEvents(s: ChoiceEventState): ChoiceEventState {
  return { ...s, seen: [...s.seen], pending: s.pending ? { ...s.pending } : null, followups: s.followups.map((f) => ({ ...f })), history: s.history.map((h) => ({ ...h })) };
}

export function eventCity(g: GameState, cityId: string): City | undefined {
  return g.cities.find((c) => c.id === cityId && c.owner === g.playerCiv)
    ?? g.cities.find((c) => c.owner === g.playerCiv && c.isCapital)
    ?? g.cities.find((c) => c.owner === g.playerCiv);
}

export function availableEventGreatPerson(g: GameState): string | undefined {
  const preferred = ["gp_thales", "gp_homer", "gp_herodotus", "gp_hippocrates", "gp_euclid", "gp_archimedes", "gp_eratosthenes", "gp_ptolemy", "gp_galen"];
  return preferred.find((id) => !!GREAT_PEOPLE[id] && !g.claimedGreatPeople.includes(id));
}

export function resolvedEventEffect(g: GameState, e: EventEffect, city: City, era: number): EventEffect {
  const scale = [1, 1, 1.5, 2, 2.5][era] ?? 1;
  const out: EventEffect = { ...e };
  if (e.gold) out.gold = Math.sign(e.gold) * Math.round(Math.abs(e.gold) * scale / 5) * 5;
  if (e.food) out.food = Math.sign(e.food) * Math.round(Math.abs(e.food) * (1 + (era - 1) * 0.5));
  const civ = g.civs[g.playerCiv];
  if (e.sci) {
    const tech = civ.currentTech ? TECH_MAP[civ.currentTech] : undefined;
    if (tech) out.sci = Math.sign(e.sci) * Math.max(1, Math.round(tech.cost * Math.abs(e.sci) / 100));
    else {
      delete out.sci;
      if (e.sci > 0) out.gold = (out.gold ?? 0) + Math.round(e.sci * scale / 2);
    }
    if (out.sci && out.sci < 0) out.sci = -Math.min(civ.techProgress, -out.sci);
  }
  if (e.pop && e.pop < 0) out.pop = -Math.min(city.pop - 1, -e.pop);
  if (e.prod) {
    if (!city.prod) delete out.prod;
    else {
      const amount = Math.max(1, Math.round(city.prod.cost * Math.abs(e.prod) / 100));
      out.prod = e.prod < 0 ? -Math.min(city.prod.progress, amount) : Math.min(amount, Math.max(0, city.prod.cost - city.prod.progress));
    }
  }
  if (e.great && !availableEventGreatPerson(g)) {
    delete out.great;
    const tech = civ.currentTech ? TECH_MAP[civ.currentTech] : undefined;
    if (tech) out.sci = (out.sci ?? 0) + Math.max(1, Math.round(tech.cost * 0.5));
    else out.gold = (out.gold ?? 0) + Math.round(40 * scale);
  }
  if (e.fleet && !g.units.some((u) => u.owner === g.playerCiv && UNITS[u.type].naval)) {
    delete out.fleet;
    out.food = (out.food ?? 0) - 8;
  }
  if (e.follow && e.delay === undefined) out.delay = 10;
  return out;
}

export function eventEffectText(g: GameState, e: EventEffect, city: City): string {
  const parts: string[] = [];
  const sign = (n: number): string => (n > 0 ? "+" : "") + fmtGold(n);
  if (e.gold) parts.push(sign(e.gold) + " Or");
  if (e.sci) parts.push(sign(e.sci) + " Science");
  if (e.food) parts.push(sign(e.food) + " Nourriture à " + city.name);
  if (e.pop) parts.push(sign(e.pop) + " Population à " + city.name);
  if (e.hygiene) parts.push(sign(e.hygiene) + " Hygiène à " + city.name);
  if (e.prod) parts.push(sign(e.prod) + " Production à " + city.name);
  if (e.loyalty) {
    if (city.isCapital) parts.push("Capitale : loyauté inchangée");
    else parts.push(sign(e.loyalty) + " % loyauté à " + city.name);
  }
  if (e.allLoyalty) parts.push(sign(e.allLoyalty) + " % loyauté des autres villes");
  if (e.army) parts.push(sign(e.army) + " % loyauté de l'armée");
  if (e.recruit) parts.push("+" + e.recruit + " Guerrier" + (e.recruit > 1 ? "s" : ""));
  if (e.great) { const id = availableEventGreatPerson(g); if (id) parts.push("Illustre : " + GREAT_PEOPLE[id].name); }
  if (e.sea) parts.push("Révèle une zone maritime");
  if (e.atlantis) parts.push("Indice et carte vers l'Atlantide");
  if (e.diplo) parts.push((e.diplo > 0 ? "+" : "") + e.diplo + " tension diplomatique");
  if (e.damage) parts.push("-" + e.damage + " PV à une unité militaire");
  if (e.fleet) parts.push("-" + e.fleet + " PV à chaque navire");
  if (e.freeBldg) parts.push("Bâtiment gratuit à " + city.name);
  if (e.wonderProd) parts.push("+" + e.wonderProd + " Production de chantier");
  if (e.unitGift) parts.push("+" + e.unitGift.count + " " + (UNITS[e.unitGift.type]?.name ?? e.unitGift.type));
  if (e.buff) parts.push(e.buff.labelFr + " (" + e.buff.turns + " t.)");
  if (e.otherDiplo) parts.push((e.otherDiplo > 0 ? "+" : "") + e.otherDiplo + " tension avec ce voisin");
  if (e.declareWar) parts.push("⚔ Déclare la guerre !");
  if (e.loseCity) parts.push("⚠ Perte d'une ville secondaire");
  if (e.gainCity) parts.push("⛺ +1 Pop & Colon libre");
  if (e.follow) parts.push("Suite dans environ " + (e.delay ?? 10) + " tours");
  return parts.length ? parts.join(" · ") : "Aucun changement";
}

export function eventEligible(g: GameState, e: ChoiceEvent, era: number): boolean {
  if (e.followOnly) return false;
  if (e.civ && e.civ !== g.playerCiv) return false;
  if (e.era && e.era !== era) return false;
  if (e.minEra && era < e.minEra) return false;
  if (e.needsProd && !g.cities.some((c) => c.owner === g.playerCiv && c.prod?.kind === "bldg")) return false;
  if (e.needsOtherCiv && !CIV_IDS.some((o) => o !== g.playerCiv && g.civs[o].alive && g.civs[g.playerCiv].diplo[o].met)) return false;
  return true;
}

export function pickEventCity(g: GameState, e: ChoiceEvent): City {
  let cities = g.cities.filter((c) => c.owner === g.playerCiv);
  if (e.needsProd) cities = cities.filter((c) => c.prod?.kind === "bldg");
  // Privilégier parfois une ville secondaire pour rendre les effets de loyauté utiles.
  return cities[Math.floor(Math.random() * cities.length)];
}

export function updateChoiceEvents(g: GameState): void {
  if (g.turn <= 1 || g.victory) return;
  const era = getCivEra(g.civs[g.playerCiv]);
  const s = g.choiceEvents ? cloneChoiceEvents(g.choiceEvents) : initialChoiceEvents(g);
  g.choiceEvents = s;
  const fastCadence = era >= 2;
  const minGap = fastCadence ? Math.max(3, turnSpan(g, 5)) : turnSpan(g, 10);
  if (s.era !== era) {
    s.era = era; s.eraStart = g.turn; s.count = 0; s.target = fastCadence ? randInt(14, 16) : randInt(7, 8);
    s.nextTurn = Math.max(g.turn + turnSpan(g, fastCadence ? randInt(4, 6) : randInt(8, 11)), s.lastTurn + minGap);
  }
  const cities = g.cities.filter((c) => c.owner === g.playerCiv);
  if (cities.length === 0 || s.pending) return;

  const due = s.followups.findIndex((f) => f.due <= g.turn);
  if (due >= 0) {
    const f = s.followups.splice(due, 1)[0];
    const city = eventCity(g, f.cityId)!;
    s.pending = { id: f.id, cityId: city.id, era, turn: g.turn, otherCiv: f.otherCiv };
    s.count++; s.lastTurn = g.turn;
    s.history = [...s.history.slice(-39), { id: f.id, turn: g.turn, era }];
    s.nextTurn = Math.max(s.nextTurn, g.turn + minGap);
    return;
  }

  // Adapter légèrement le rythme à la vitesse de progression dans l'ère.
  const civ = g.civs[g.playerCiv];
  const progress = eraTechCount(civ, era);
  const expected = Math.floor(progress / 12 * s.target);
  if (s.count < expected && g.turn >= s.lastTurn + minGap && s.nextTurn > g.turn + 2 && s.followups.length === 0) {
    s.nextTurn = Math.max(g.turn, s.lastTurn + minGap, s.eraStart + turnSpan(g, 3));
  }

  if (g.turn < s.nextTurn) return;
  if (s.lastRandomTurn > 0 && g.turn - s.lastRandomTurn < minGap) return;
  if (s.lastTurn > 0 && g.turn - s.lastTurn < minGap) return;
  if (s.count + s.followups.length >= s.target) return;
  // Ne pas déclencher un événement aléatoire juste avant une suite.
  if (s.followups.some((f) => f.due - g.turn < minGap)) return;

  const eligible = ALL_CHOICE_EVENTS.filter((e) => eventEligible(g, e, era));
  let pool = eligible.filter((e) => !s.seen.includes(e.id));
  if (pool.length === 0) { s.seen = []; pool = eligible; }
  // Réserver une place pour une éventuelle suite afin de rester à 7–8 événements.
  if (s.count + s.followups.length >= s.target - 1) {
    const simple = pool.filter((e) => !e.choices.some((c) => c.effect.follow));
    if (simple.length) pool = simple;
  }
  const families = (Object.keys(EVENT_FAMILIES) as EventFamily[]).filter((f) => pool.some((e) => e.family === f));
  if (families.length === 0) return;
  const recentFamilies = s.history.slice(-3).map((h) => CHOICE_EVENT_MAP[h.id]?.family);
  const freshFamilies = families.filter((f) => !recentFamilies.includes(f));
  const choices = freshFamilies.length ? freshFamilies : families;
  let family = choices[Math.floor(Math.random() * choices.length)];
  const civSeenThisEra = s.history.some((h) => h.era === era && h.turn >= s.eraStart && CHOICE_EVENT_MAP[h.id]?.family === "civ");
  if (!civSeenThisEra && s.count >= 2) {
    const civEvents = eligible.filter((e) => e.family === "civ");
    if (civEvents.length) {
      family = "civ";
      const unseen = civEvents.filter((e) => !s.seen.includes(e.id));
      const pickFrom = unseen.length ? unseen : civEvents;
      pool = [...pool.filter((e) => e.family !== "civ"), pickFrom[Math.floor(Math.random() * pickFrom.length)]];
    }
  }
  const familyPool = pool.filter((e) => e.family === family);
  const ev = familyPool[Math.floor(Math.random() * familyPool.length)];
  const city = pickEventCity(g, ev);
  const metOthers = CIV_IDS.filter((o) => o !== g.playerCiv && g.civs[o].alive && g.civs[g.playerCiv].diplo[o].met);
  const otherCiv = ev.needsOtherCiv && metOthers.length ? metOthers[Math.floor(Math.random() * metOthers.length)] : undefined;
  s.pending = { id: ev.id, cityId: city.id, era, turn: g.turn, otherCiv };
  s.count++; s.lastTurn = g.turn; s.lastRandomTurn = g.turn;
  s.seen.push(ev.id);
  s.history = [...s.history.slice(-39), { id: ev.id, turn: g.turn, era }];
  s.nextTurn = g.turn + turnSpan(g, fastCadence ? randInt(7, 9) : randInt(14, 17));
}

export function revealEventArea(g: GameState, cq: number, cr: number, radius: number): void {
  forEachHexInRadius(cq, cr, radius, (q, r) => {
    if (g.fog[idx(q, r)] === 0) g.fog[idx(q, r)] = 1;
  }, g.w, g.h, !!g.wrapX);
}

export function resolveChoiceEvent(prev: GameState, choiceIndex: number): GameState {
  const pending = prev.choiceEvents?.pending;
  if (!pending || !prev.choiceEvents) return prev;
  const ev = CHOICE_EVENT_MAP[pending.id];
  if (!ev) return { ...prev, choiceEvents: { ...cloneChoiceEvents(prev.choiceEvents), pending: null } };
  if (!ev.choices[choiceIndex]) return prev;
  const originalCity = eventCity(prev, pending.cityId);
  if (!originalCity) {
    return { ...prev, choiceEvents: { ...cloneChoiceEvents(prev.choiceEvents), pending: null } };
  }
  const effect = resolvedEventEffect(prev, ev.choices[choiceIndex].effect, originalCity, pending.era);
  if ((effect.gold ?? 0) < 0 && prev.civs[prev.playerCiv].gold < -(effect.gold ?? 0)) return prev;

  const g: GameState = {
    ...prev,
    tiles: prev.tiles,
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((c) => ({ ...c, prod: c.prod ? { ...c.prod } : null, workedTiles: [...c.workedTiles] })),
    civs: Object.fromEntries(ALL_CIVS.map((id) => [id, {
      ...prev.civs[id],
      diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...prev.civs[id].diplo[o] }])) as Record<CivId, DiploRel>,
    }])) as Record<CivId, CivState>,
    fog: [...prev.fog],
    claimedGreatPeople: [...prev.claimedGreatPeople],
    choiceEvents: cloneChoiceEvents(prev.choiceEvents),
    log: [...prev.log],
  };
  const cid = g.playerCiv;
  const civ = g.civs[cid];
  const city = g.cities.find((c) => c.id === originalCity.id)!;
  const description = eventEffectText(prev, effect, originalCity);

  if (effect.gold) civ.gold = roundGold(civ.gold + effect.gold);
  if (effect.sci) civ.techProgress = Math.max(0, Math.round((civ.techProgress + effect.sci) * 100) / 100);
  if (effect.food) city.food = Math.max(0, roundGold(city.food + effect.food));
  if (effect.pop) {
    city.pop = Math.max(1, city.pop + effect.pop);
    if (city.workedTiles.length > city.pop) city.workedTiles = city.workedTiles.slice(0, city.pop);
  }
  if (effect.hygiene) city.eventHygiene = (city.eventHygiene ?? 0) + effect.hygiene;
  if (effect.prod && city.prod) city.prod.progress = Math.max(0, Math.min(city.prod.cost, city.prod.progress + effect.prod));
  const changeLoyalty = (c: City, delta: number) => {
    if (c.isCapital) { c.loyalty = 100; return; }
    // Un événement ne provoque pas à lui seul une rébellion immédiate.
    c.loyalty = Math.max(delta < 0 ? Math.min(10, cityLoyalty(c)) : 0, Math.min(100, cityLoyalty(c) + delta));
  };
  if (effect.loyalty) changeLoyalty(city, effect.loyalty);
  if (effect.allLoyalty) for (const c of g.cities) if (c.owner === cid && !c.isCapital) changeLoyalty(c, effect.allLoyalty);
  if (effect.army) for (const u of g.units) if (u.owner === cid && isMilitary(u)) u.loyalty = Math.max(0, Math.min(100, (u.loyalty ?? 100) + effect.army));
  if (effect.recruit) {
    for (let i = 0; i < effect.recruit; i++) {
      const spot = !g.units.some((u) => u.q === city.q && u.r === city.r) ? [city.q, city.r] as [number, number] : findFreeSpot(g, city, 8);
      if (spot) {
        const u = createUnit("warrior", cid, spot[0], spot[1], civ, city, g);
        u.moves = 0;
        g.units.push(u);
      }
    }
  }
  if (effect.great) {
    const id = availableEventGreatPerson(g);
    if (id) grantGreatPerson(g, cid, id, city);
  }
  if (effect.sea) {
    const waters = g.tiles.filter((t) => TERRAINS[t.terrain].water && g.fog[idx(t.q, t.r)] === 0);
    waters.sort((a, b) => hexDist(a.q, a.r, city.q, city.r) - hexDist(b.q, b.r, city.q, city.r));
    if (waters.length) revealEventArea(g, waters[0].q, waters[0].r, 4);
    else revealEventArea(g, city.q, city.r, 5);
  }
  if (effect.atlantis) {
    revealEventArea(g, 3, 31, 2);
    g.log.unshift("🧭 Les navigateurs situent l'Atlantide à l'extrême ouest de la carte, autour de la case (3, 32). Une partie de ses eaux est maintenant révélée.");
  }
  if (effect.diplo) {
    const others = CIV_IDS.filter((o) => o !== cid && g.civs[o].alive);
    const met = others.filter((o) => civ.diplo[o].met);
    for (const o of met.length ? met : others) {
      const rel = civ.diplo[o];
      rel.tension = Math.max(0, Math.min(100, rel.tension + effect.diplo));
      if (rel.status !== "war") rel.status = rel.tension >= 45 ? "tense" : "peace";
      g.civs[o].diplo[cid].tension = rel.tension;
    }
  }
  if (effect.damage) {
    const army = g.units.filter((u) => u.owner === cid && isMilitary(u)).sort((a, b) => hexDist(a.q, a.r, city.q, city.r) - hexDist(b.q, b.r, city.q, city.r));
    if (army[0]) army[0].hp = Math.max(1, army[0].hp - effect.damage);
  }
  if (effect.fleet) for (const u of g.units) if (u.owner === cid && UNITS[u.type].naval) u.hp = Math.max(1, u.hp - effect.fleet);
  applyEventSpecialEffects(g, cid, city, effect, pending.otherCiv);
  if (effect.follow) {
    const delay = Math.max(5, Math.min(12, turnSpan(g, effect.delay ?? 10)));
    g.choiceEvents!.followups.push({ id: effect.follow, due: g.turn + delay, cityId: city.id, otherCiv: pending.otherCiv });
  }
  g.choiceEvents!.pending = null;
  g.log.unshift(ev.icon + " " + ev.title + " — " + ev.choices[choiceIndex].label + " : " + description);
  if (effect.great) g.fog = recomputeFog(g);
  return g;
}

// ─── WORLD EVENT: DARK AGE ──────────────────────────────────────────────────
export const DARK_AGE_DURATION = 10;
export const DARK_AGE_BARB_CAP = 100;
export const NORMAL_BARB_CAP = 45;
export const EARLY_BARB_CAP = 52;
export const ERA1_DARK_AGE_BARB_CAP = 70;

function barbSpawnInterval(g: GameState, turns: number): number {
  return gameSpeed(g) === "fast" ? Math.max(1, Math.round(turns / 2)) : turns;
}
export const ERA1_DARK_AGE_TECHS = 8;

export function initialDarkAge(): DarkAgeState {
  return { era: 1, triggered: [], nextTurn: 12 + Math.floor(Math.random() * 29), remaining: 0, activeEra: 1, cooldownUntil: 0, notice: null };
}

export function isDarkAge(g: GameState): boolean {
  return (g.darkAge?.remaining ?? 0) > 0;
}

export function worldCityGrowth(g: GameState, city: City, food: number, civ?: CivState): number {
  const growth = cityGrowth(city, food, civ);
  return isDarkAge(g) && growth > 0 ? growth * 0.5 : growth;
}

export function trimEarlyBarbarians(g: GameState): void {
  if (worldEra(g) !== 1 || isDarkAge(g) || isInvasion(g)) return;
  const cap = gameBarbCap(g, EARLY_BARB_CAP, 3);
  let excess = g.units.filter((u) => u.owner === "barbarian").length - cap;
  if (excess <= 0) return;
  const remove = new Set<string>();
  for (let i = g.units.length - 1; i >= 0 && excess > 0; i--) {
    const u = g.units[i];
    if (u.owner === "barbarian" && !u.rebelFrom) { remove.add(u.id); excess--; }
  }
  g.units = g.units.filter((u) => !remove.has(u.id));
}

export function spawnDarkAgeHorde(g: GameState, early = false): void {
  if (worldEra(g) >= 2) return;
  const cap = early ? EARLY_BARB_CAP : isDarkAge(g) ? ERA1_DARK_AGE_BARB_CAP : DARK_AGE_BARB_CAP;
  let count = g.units.filter((u) => u.owner === "barbarian").length;
  if (count >= gameBarbCap(g, cap, early ? 3 : 4)) return;
  const occupied = new Set<number>(g.units.map((u) => idx(u.q, u.r)));
  const safe = (q: number, r: number): boolean => {
    if (!inBounds(q, r)) return false;
    const i = idx(q, r), t = g.tiles[i], td = TERRAINS[t.terrain];
    if (td.water || td.impassable || occupied.has(i) || isAtlantis(q, r, g)) return false;
    if (t.poi && t.poi !== "barb_camp") return false;
    if (g.cities.some((c) => hexDist(c.q, c.r, q, r) <= 2)) return false;
    return !g.units.some((u) => u.owner === g.playerCiv && hexDist(u.q, u.r, q, r) <= 2);
  };
  const camps = g.tiles.filter((t) => t.poi === "barb_camp");
  let spawned = 0;
  const wave = Math.max(scaledCount(3, 1), mapAreaScale() < 0.5 ? 2 : 1);
  while (spawned < wave && count < gameBarbCap(g, cap, early ? 3 : 4)) {
    let spot: [number, number] | null = null;
    if (camps.length > 0) {
      const start = Math.floor(Math.random() * camps.length);
      for (let k = 0; k < camps.length && !spot; k++) {
        const camp = camps[(start + k) % camps.length];
        const options: [number, number][] = [[camp.q, camp.r], ...neighbors(camp.q, camp.r)];
        const free = options.find(([q, r]) => safe(q, r));
        if (free) spot = free;
      }
    }
    if (!spot) {
      // Repli dans les terres sauvages, en privilégiant les bords de la carte.
      const wild: [number, number][] = [];
      for (const t of g.tiles) {
        if (t.owner || TERRAINS[t.terrain].water || TERRAINS[t.terrain].impassable) continue;
        if (t.r <= 2 || t.r >= MAP_H - 3 || (!g.wrapX && (t.q <= 2 || t.q >= MAP_W - 3))) wild.push([t.q, t.r]);
      }
      const offset = wild.length ? Math.floor(Math.random() * wild.length) : 0;
      for (let k = 0; k < wild.length && !spot; k++) {
        const p = wild[(offset + k) % wild.length];
        if (safe(p[0], p[1])) spot = p;
      }
      if (!spot) {
        const off = Math.floor(Math.random() * g.tiles.length);
        for (let k = 0; k < g.tiles.length && !spot; k++) {
          const t = g.tiles[(off + k) % g.tiles.length];
          if (!t.owner && safe(t.q, t.r)) spot = [t.q, t.r];
        }
      }
    }
    if (!spot) break;
    occupied.add(idx(spot[0], spot[1]));
    g.units.push({ id: nextId("b"), type: "barb_warrior", owner: "barbarian", q: spot[0], r: spot[1], hp: 10, maxHp: 10, moves: 1, maxMoves: 1, atkBonus: 0, kills: 0, ruinsFound: 0, loyalty: 100 });
    spawned++;
    count++;
  }
}

export function spawnDarkAgeInvasion(g: GameState): number {
  if (worldEra(g) >= 2) return 0;
  // Une vague modérée au-dessus de la présence barbare habituelle, adaptée à la taille de la carte.
  const current = g.units.filter((u) => u.owner === "barbarian").length;
  const target = gameBarbCap(g, ERA1_DARK_AGE_BARB_CAP, 6);
  const darkAmount = Math.max(0, target - current);
  const occupied = new Set<number>(g.units.map((u) => idx(u.q, u.r)));
  const regions: Tile[][] = Array.from({ length: 40 }, () => []);
  for (const t of g.tiles) {
    const td = TERRAINS[t.terrain];
    if (td.water || td.impassable || occupied.has(idx(t.q, t.r)) || isAtlantis(t.q, t.r, g)) continue;
    if (t.poi && t.poi !== "barb_camp") continue;
    if (g.cities.some((c) => hexDist(c.q, c.r, t.q, t.r) < 2)) continue;
    const cx = Math.min(7, Math.floor(t.q / 10)), cy = Math.min(4, Math.floor(t.r / 10.4));
    regions[cy * 8 + cx].push(t);
  }
  let spawned = 0;
  while (spawned < darkAmount) {
    const active = regions.filter((r) => r.length > 0);
    if (!active.length) break;
    for (let i = active.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [active[i], active[j]] = [active[j], active[i]];
    }
    for (const region of active) {
      if (spawned >= darkAmount) break;
      const j = Math.floor(Math.random() * region.length);
      const t = region[j];
      region[j] = region[region.length - 1];
      region.pop();
      g.units.push({ id: nextId("b"), type: "barb_warrior", owner: "barbarian", q: t.q, r: t.r, hp: 10, maxHp: 10, moves: 1, maxMoves: 1, atkBonus: 0, kills: 0, ruinsFound: 0, loyalty: 100 });
      spawned++;
    }
  }
  return spawned;
}


/** Anciennes sauvegardes : l'Atlantide passe à 6 cases si les cases voisines sont libres, et reçoit ses ressources. */
export function migrateAtlantis(g: GameState): void {
  let tiles = getAtlantisTiles(g);
  if (tiles.length < 6) {
    const origin = tiles.reduce((best, t) => (t[1] < best[1] || (t[1] === best[1] && t[0] < best[0]) ? t : best), tiles[0]);
    if (origin) {
      const want = atlantisCluster(origin[0], origin[1]);
      const next = [...tiles];
      for (const [q, r] of want) {
        if (next.length >= 6) break;
        if (next.some(([a, b]) => a === q && b === r)) continue;
        if (q < 0 || r < 0 || q >= g.w || r >= g.h) continue;
        const t = g.tiles[r * g.w + q];
        if (!t || t.cityId || t.owner || g.cities.some((c) => c.q === q && c.r === r)) continue;
        if (!TERRAINS[t.terrain].water) continue;
        t.terrain = "plains";
        next.push([q, r]);
      }
      g.atlantisTiles = next;
      tiles = next;
    }
  }
  enrichAtlantis(g);
}

export function worldEra(g: GameState): number {
  let era = 1;
  for (const cid of ALL_CIVS) if (g.civs[cid]?.alive) era = Math.max(era, getCivEra(g.civs[cid]));
  return era;
}

/** Les Barbares sont actifs pendant l'ère 1, puis seulement pendant les Invasions de fin de partie. */
export function barbariansActive(g: GameState): boolean {
  return worldEra(g) < 2 || isInvasion(g);
}

function barbarianGrace(g: GameState): number {
  return turnSpan(g, 6);
}

function disperseBarbarians(g: GameState): void {
  const before = g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom).length;
  g.units = g.units.filter((u) => u.owner !== "barbarian" || !!u.rebelFrom);
  let camps = 0;
  for (const t of g.tiles) if (t.poi === "barb_camp") { t.poi = undefined; camps++; }
  if ((before > 0 || camps > 0) && !g.barbariansDispersed) {
    g.barbariansDispersed = true;
    g.borderNotice = "🏴 Les tribus barbares se dispersent.";
    g.borderNoticeEn = "🏴 The barbarian tribes disperse.";
    g.log.unshift("🏴 Les tribus barbares se dispersent.");
  }
}

export function updateBarbarianEra(g: GameState): void {
  if (barbariansActive(g)) {
    if (isInvasion(g)) g.barbariansDispersed = false;
    return;
  }
  disperseBarbarians(g);
}

function civilianUnescorted(g: GameState, target: Unit): boolean {
  if (target.type !== "settler" && target.type !== "worker") return false;
  return !g.units.some((o) => o.id !== target.id && o.owner === target.owner && isMilitary(o)
    && hexDist(o.q, o.r, target.q, target.r) <= 1);
}

function captureCivilian(g: GameState, bu: Unit): boolean {
  if (g.turn <= barbarianGrace(g)) return false;
  const prey = g.units.find((t) => t.owner !== "barbarian" && t.owner !== "vandals" && hexDist(bu.q, bu.r, t.q, t.r) <= 1 && civilianUnescorted(g, t)
    && !g.units.some((o) => o.id !== t.id && o.q === t.q && o.r === t.r));
  if (!prey) return false;
  const pq = prey.q, pr = prey.r;
  const name = UNITS[prey.type].name;
  const owner = prey.owner;
  g.units = g.units.filter((x) => x.id !== prey.id);
  if (!g.units.some((o) => o.id !== bu.id && o.q === pq && o.r === pr)) { bu.q = pq; bu.r = pr; }
  const civName = owner !== "barbarian" ? CIVS[owner as CivId].name : "";
  const fr = "💀 Les Barbares capturent un " + name + " non escorté de " + civName + " !";
  const en = "💀 Barbarians capture an unescorted " + (prey.type === "settler" ? "Settler" : "Worker") + " of " + civName + "!";
  g.log.unshift(fr);
  if (owner === g.playerCiv) {
    g.borderNotice = fr;
    g.borderNoticeEn = en;
  }
  return true;
}

export function updateDarkAge(g: GameState, wasActive: boolean): void {
  const da: DarkAgeState = g.darkAge ? { ...g.darkAge, triggered: [...g.darkAge.triggered], notice: null } : initialDarkAge();
  g.darkAge = da;
  let era = da.era;
  for (const cid of ALL_CIVS) {
    if (g.civs[cid].alive) era = Math.max(era, getCivEra(g.civs[cid]));
  }
  if (era > da.era) {
    da.era = era;
    da.nextTurn = g.turn + turnSpan(g, 10 + Math.floor(Math.random() * 71));
  }
  // Ère 1 : un seul Âge sombre, déclenché vers la fin de l'ère, jusqu'au passage à l'Ère 2.
  if (wasActive && da.activeEra === 1) {
    if (worldEra(g) < 2) {
      da.remaining = Math.max(1, da.remaining);
      if (!da.triggered.includes(1)) da.triggered.push(1);
      return;
    }
    da.remaining = 0;
    da.cooldownUntil = g.turn + 3;
    da.notice = { kind: "end", era: 1 };
    g.log.unshift("☀ Fin de l'Âge sombre : le monde entre dans une nouvelle ère et les villes retrouvent leur croissance normale.");
    return;
  }
  if (wasActive) {
    da.remaining = Math.max(0, da.remaining - 1);
    if (da.remaining === 0) {
      // Les hordes excédentaires se dispersent à la fin de l'Âge sombre.
      let excess = g.units.filter((u) => u.owner === "barbarian").length - NORMAL_BARB_CAP;
      if (excess > 0) {
        const candidates = g.units.filter((u) => u.owner === "barbarian" && u.type === "barb_warrior" && !u.rebelFrom)
          .sort((a, b) => g.fog[idx(a.q, a.r)] - g.fog[idx(b.q, b.r)]);
        const remove = new Set(candidates.slice(0, excess).map((u) => u.id));
        g.units = g.units.filter((u) => !remove.has(u.id));
        excess = 0;
      }
      da.notice = { kind: "end", era: da.activeEra };
      da.cooldownUntil = g.turn + 5;
      g.log.unshift("☀ Fin de l'Âge sombre : les hordes se dispersent et les villes retrouvent leur croissance normale.");
    }
    return;
  }
  if (worldEra(g) < 2) {
    if (g.victory || da.triggered.includes(1) || isInvasion(g)) return;
    const mostAdvanced = Math.max(0, ...ALL_CIVS.filter((cid) => g.civs[cid]?.alive).map((cid) => eraTechCount(g.civs[cid], 1)));
    if (mostAdvanced < ERA1_DARK_AGE_TECHS) return;
    da.triggered.push(1);
    da.activeEra = 1;
    da.remaining = darkAgeDuration(g);
    da.notice = { kind: "start", era: 1 };
    const invaded = spawnDarkAgeInvasion(g);
    g.fog = recomputeFog(g);
    g.log.unshift("🌑 Début de l'Âge sombre (" + ERA_NAMES[1] + ") : " + invaded + " guerriers barbares apparaissent partout dans le monde. L'Âge sombre dure jusqu'à l'Ère 2.");
    return;
  }
  if (g.victory || g.turn < 12 || g.turn < da.cooldownUntil || isInvasion(g)) return;
  let pending = 0;
  for (let e = 1; e <= da.era; e++) {
    if (!da.triggered.includes(e)) { pending = e; break; }
  }
  if (!pending) return;
  if (pending === da.era && g.turn < da.nextTurn) return;
  da.triggered.push(pending);
  da.activeEra = pending;
  da.remaining = darkAgeDuration(g);
  da.notice = { kind: "start", era: pending };
  const invaded = worldEra(g) < 2 ? spawnDarkAgeInvasion(g) : 0;
  g.fog = recomputeFog(g);
  g.log.unshift(`🌑 Début de l'Âge sombre (${ERA_NAMES[pending]}) : ${invaded} guerriers barbares apparaissent partout dans le monde. Pendant 10 tours, la croissance de toutes les villes est divisée par 2.`);
}


// ─── WORLD EVENT: BARBARIAN INVASIONS (ERA 4) ───────────────────────────────
export const INVASION_DURATION = 20;
export const INVASION_BARB_CAP = 120;
export const INVASION_RULE = "🔥 Les Invasions Barbares : une seule fois, à un tour aléatoire après le passage du monde à l'Ère 4, et jamais en même temps qu'un Âge sombre. Pendant 20 tours, des hordes d'élite envahissent la carte : 60 unités au départ, puis 9 renforts tous les 2 tours, dans la limite de 120 Barbares. Chef de guerre barbare : 11 ATT, 9 DÉF, 34 PV, 2 MOUV. Cavalier des steppes : 9 ATT, 7 DÉF, 28 PV, 3 MOUV. Les villes prises rejoignent le Royaume Vandale. À la fin, les Barbares excédentaires se dispersent progressivement jusqu'au plafond normal de 45.";

export function isInvasion(g: GameState): boolean {
  return g.invasions?.status === "active";
}
export function isEliteBarbarian(u: Unit): boolean {
  return u.type === "barb_warlord" || u.type === "barb_raider";
}
export function initialInvasions(): InvasionState {
  return { status: "waiting", nextTurn: null, remaining: 0, elapsed: 0, dispersing: false, notice: null };
}

export function spawnInvasionElites(g: GameState, amount: number, initial: boolean): number {
  if (worldEra(g) < 4) return 0;
  const occupied = new Set<number>(g.units.map((u) => idx(u.q, u.r)));
  const regions: Tile[][] = Array.from({ length: 40 }, () => []);
  for (const t of g.tiles) {
    const td = TERRAINS[t.terrain];
    if (td.water || td.impassable || occupied.has(idx(t.q, t.r)) || isAtlantis(t.q, t.r, g)) continue;
    if (t.poi && t.poi !== "barb_camp") continue;
    if (g.cities.some((c) => hexDist(c.q, c.r, t.q, t.r) < 2)) continue;
    const cx = Math.min(7, Math.floor(t.q / 10)), cy = Math.min(4, Math.floor(t.r / 10.4));
    regions[cy * 8 + cx].push(t);
  }
  let count = g.units.filter((u) => u.owner === "barbarian").length;
  let spawned = 0;
  const makeType = (): string => spawned % 3 === 0 ? "barb_warlord" : "barb_raider";

  // Si la carte est déjà chargée, une partie des guerriers ordinaires rejoint les hordes d'élite.
  let toConvert = initial ? Math.max(0, amount - Math.max(0, scaledCount(INVASION_BARB_CAP, 16) - count)) : 0;
  if (toConvert > 0) {
    const candidates = g.units.filter((u) => u.owner === "barbarian" && u.type === "barb_warrior" && !u.rebelFrom
      && !g.cities.some((c) => hexDist(c.q, c.r, u.q, u.r) < 2));
    // Répartit les conversions sur la carte en parcourant la liste avec un pas régulier.
    const step = Math.max(1, Math.floor(candidates.length / toConvert));
    const chosen: Unit[] = [];
    for (let i = 0; i < candidates.length && chosen.length < toConvert; i += step) chosen.push(candidates[i]);
    for (const u of candidates) {
      if (chosen.length >= toConvert) break;
      if (!chosen.includes(u)) chosen.push(u);
    }
    for (const u of chosen) {
      const type = makeType(), d = UNITS[type];
      u.type = type; u.hp = d.hp; u.maxHp = d.hp; u.moves = d.mov; u.maxMoves = d.mov;
      spawned++;
    }
    toConvert = 0;
  }

  while (spawned < amount && count < scaledCount(INVASION_BARB_CAP, 16)) {
    const active = regions.filter((r) => r.length > 0);
    if (!active.length) break;
    for (let i = active.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [active[i], active[j]] = [active[j], active[i]];
    }
    for (const region of active) {
      if (spawned >= amount || count >= INVASION_BARB_CAP) break;
      const j = Math.floor(Math.random() * region.length);
      const t = region[j];
      region[j] = region[region.length - 1];
      region.pop();
      const type = makeType(), d = UNITS[type];
      g.units.push({ id: nextId("b"), type, owner: "barbarian", q: t.q, r: t.r, hp: d.hp, maxHp: d.hp, moves: d.mov, maxMoves: d.mov, atkBonus: 0, kills: 0, ruinsFound: 0, loyalty: 100 });
      spawned++;
      count++;
    }
  }
  return spawned;
}

export function updateInvasions(g: GameState, darkEndedNow: boolean): void {
  let worldEra = g.darkAge?.era ?? 1;
  for (const cid of ALL_CIVS) if (g.civs[cid].alive) worldEra = Math.max(worldEra, getCivEra(g.civs[cid]));
  if (!g.invasions && worldEra < 4) return;
  const inv: InvasionState = g.invasions ? { ...g.invasions, notice: null } : initialInvasions();
  g.invasions = inv;

  if (inv.status === "active") {
    inv.remaining = Math.max(0, inv.remaining - 1);
    inv.elapsed++;
    if (inv.remaining === 0) {
      inv.status = "ended";
      inv.dispersing = true;
      inv.notice = { kind: "end", count: 0 };
      if (g.darkAge) g.darkAge.cooldownUntil = Math.max(g.darkAge.cooldownUntil, g.turn + 3);
      g.log.unshift("☀ Fin des Invasions Barbares : les hordes d'élite commencent à se disperser.");
      disperseInvasions(g);
    } else if (inv.elapsed % 2 === 0) {
      const added = spawnInvasionElites(g, scaledCount(9, 2), false);
      if (added > 0) g.log.unshift("🔥 Invasions Barbares : " + added + " renforts d'élite arrivent sur la carte.");
    }
    return;
  }

  if (inv.status === "ended") {
    if (inv.dispersing) disperseInvasions(g);
    return;
  }

  if (worldEra < 4 || g.victory) return;
  if (inv.nextTurn === null) {
    inv.nextTurn = g.turn + 5 + Math.floor(Math.random() * 16);
    return;
  }
  if (g.turn < inv.nextTurn) return;
  if (isDarkAge(g) || darkEndedNow) {
    inv.nextTurn = g.turn + 1;
    return;
  }
  inv.status = "active";
  inv.remaining = invasionDuration(g);
  inv.elapsed = 0;
  const added = spawnInvasionElites(g, scaledCount(60, 12), true);
  inv.notice = { kind: "start", count: added };
  g.log.unshift("🔥 Les Invasions Barbares ! " + added + " unités barbares d'élite envahissent le monde pendant 20 tours.");
}

export function disperseInvasions(g: GameState): void {
  const inv = g.invasions;
  if (!inv) return;
  const excess = g.units.filter((u) => u.owner === "barbarian").length - NORMAL_BARB_CAP;
  if (excess <= 0) { inv.dispersing = false; return; }
  const candidates = g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom
    && (isEliteBarbarian(u) || (!isDarkAge(g) && u.type === "barb_warrior")))
    .sort((a, b) => {
      const ea = isEliteBarbarian(a) ? 0 : 1, eb = isEliteBarbarian(b) ? 0 : 1;
      return ea - eb || g.fog[idx(a.q, a.r)] - g.fog[idx(b.q, b.r)];
    });
  const remove = new Set(candidates.slice(0, Math.min(15, excess)).map((u) => u.id));
  g.units = g.units.filter((u) => !remove.has(u.id));
  if (excess - remove.size <= 0 || remove.size === 0) inv.dispersing = false;
}

// ─── SAVES ──────────────────────────────────────────────────────────────────
export type SaveSlot = "autosave" | "slot1" | "slot2" | "slot3";
export const SAVE_SLOTS: SaveSlot[] = ["autosave", "slot1", "slot2", "slot3"];
export const SAVE_PREFIX = "imperium-romanum-v9-";
export interface SaveCamera { x: number; y: number; zoom: number; }
export interface SaveMeta { civ: CivId; leader: string; era: number; turn: number; savedAt: number; }
export interface SaveData {
  game: GameState;
  cam: SaveCamera;
  selUnitId: string | null;
  selCityId: string | null;
  cityOpen: boolean;
  introStep: number;
}
export interface SaveEntry { meta: SaveMeta; corrupt?: boolean; temporary?: boolean; }
export type SaveList = Partial<Record<SaveSlot, SaveEntry>>;

export const memorySaves: Partial<Record<SaveSlot, string>> = {};

export function saveSlotName(slot: SaveSlot): string {
  return slot === "autosave" ? "Sauvegarde automatique" : "Emplacement " + slot.slice(4);
}
export function saveDate(t: number): string {
  return new Date(t).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
export function saveMeta(g: GameState): SaveMeta {
  const civ = g.civs[g.playerCiv];
  return {
    civ: g.playerCiv,
    leader: civ.founder?.name ?? CIVS[g.playerCiv].leaders.find((l) => l.id === civ.leaderId)?.name ?? CIVS[g.playerCiv].name,
    era: getCivEra(civ), turn: g.turn, savedAt: Date.now(),
  };
}

export function encodeSave(data: SaveData): string {
  const { tiles, fog, ...rest } = data.game;
  const dictionary: Omit<Tile, "q" | "r">[] = [];
  const lookup = new Map<string, number>();
  const runs: number[] = [];
  for (const tile of tiles) {
    const { q, r, ...content } = tile;
    const key = JSON.stringify(content);
    let id = lookup.get(key);
    if (id === undefined) {
      id = dictionary.length;
      dictionary.push(content);
      lookup.set(key, id);
    }
    if (runs.length > 0 && runs[runs.length - 2] === id) runs[runs.length - 1]++;
    else runs.push(id, 1);
  }
  return JSON.stringify({
    format: "imperium-romanum", version: 1, researchVersion: 2, wonderCostVersion: 11,
    meta: saveMeta(data.game),
    game: { ...rest, tiles: { dictionary, runs }, fog: fog.join("") },
    cam: safeCamera(data.cam),
    selUnitId: data.selUnitId, selCityId: data.selCityId,
    cityOpen: data.cityOpen, introStep: data.introStep,
    uidCounter,
  });
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function decodeSave(text: string): SaveData {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("Sauvegarde illisible : le contenu n'est pas un JSON valide."); }
  const fail = (): never => { throw new Error("Cette sauvegarde est incompatible ou endommagée."); };
  if (!isRecord(parsed) || parsed.format !== "imperium-romanum" || parsed.version !== 1 || !isRecord(parsed.game)) return fail();
  const raw = parsed.game;
  const savedW = typeof raw.w === "number" ? raw.w : 80;
  const savedH = typeof raw.h === "number" ? raw.h : 52;
  const knownSize = Object.values(MAP_SIZE_DIMS).some(([w, h]) => w === savedW && h === savedH);
  if (!knownSize || !Number.isInteger(raw.turn) || (raw.turn as number) < 1) return fail();
  setMapDimensions(savedW, savedH);
  if (!CIV_IDS.includes(raw.playerCiv as CivId)) return fail();
  if (!isRecord(raw.tiles) || !Array.isArray(raw.tiles.dictionary) || !Array.isArray(raw.tiles.runs)) return fail();
  const dictionary = raw.tiles.dictionary as unknown[];
  const runs = raw.tiles.runs as unknown[];
  if (runs.length % 2 !== 0) return fail();
  const tiles: Tile[] = [];
  for (let k = 0; k < runs.length; k += 2) {
    const id = runs[k], count = runs[k + 1];
    if (!Number.isInteger(id) || !Number.isInteger(count) || (id as number) < 0 || (id as number) >= dictionary.length || (count as number) < 1 || tiles.length + (count as number) > MAP_W * MAP_H) return fail();
    const content = dictionary[id as number];
    if (!isRecord(content) || typeof content.terrain !== "string" || !Object.prototype.hasOwnProperty.call(TERRAINS, content.terrain)) return fail();
    for (let j = 0; j < (count as number); j++) {
      const i = tiles.length;
      tiles.push({ q: i % MAP_W, r: Math.floor(i / MAP_W), ...(content as unknown as Omit<Tile, "q" | "r">) });
    }
  }
  if (tiles.length !== MAP_W * MAP_H) return fail();
  if (typeof raw.fog !== "string" || raw.fog.length !== MAP_W * MAP_H || !/^[012]+$/.test(raw.fog)) return fail();
  const fog = Array.from(raw.fog, (c) => Number(c) as FogState);
  if (!isRecord(raw.civs) || !Array.isArray(raw.units) || !Array.isArray(raw.cities) || !Array.isArray(raw.log) || !Array.isArray(raw.attackAlerts)) return fail();
  for (const cid of ALL_CIVS) {
    const c = raw.civs[cid];
    if (!isRecord(c) || !Array.isArray(c.techs) || !isRecord(c.diplo)) return fail();
  }
  const validPos = (v: unknown): v is Record<string, unknown> =>
    isRecord(v) && typeof v.id === "string" && Number.isInteger(v.q) && Number.isInteger(v.r) && inBounds(v.q as number, v.r as number);
  for (const u of raw.units) {
    if (!validPos(u) || typeof u.type !== "string" || !Object.prototype.hasOwnProperty.call(UNITS, u.type)) return fail();
  }
  for (const c of raw.cities) {
    if (!validPos(c) || !ALL_CIVS.includes(c.owner as CivId) || !Array.isArray(c.buildings) || !Array.isArray(c.ownedTiles) || !Array.isArray(c.workedTiles)) return fail();
  }
  if (raw.invasions !== undefined) {
    const inv = raw.invasions;
    if (!isRecord(inv) || !["waiting", "active", "ended"].includes(inv.status as string)
      || !(inv.nextTurn === null || (Number.isInteger(inv.nextTurn) && (inv.nextTurn as number) >= 0))
      || !Number.isInteger(inv.remaining) || (inv.remaining as number) < 0 || (inv.remaining as number) > INVASION_DURATION
      || !Number.isInteger(inv.elapsed) || (inv.elapsed as number) < 0
      || typeof inv.dispersing !== "boolean") return fail();
    if (inv.notice !== null && (!isRecord(inv.notice) || !["start", "end"].includes(inv.notice.kind as string) || typeof inv.notice.count !== "number")) return fail();
  }
  if (!isRecord(raw.firstDiscovererByTech) || !isRecord(raw.worldWondersBuilt) || !isRecord(raw.eraRace) || !Array.isArray(raw.claimedGreatPeople)) return fail();
  const game = { ...raw, tiles, fog } as unknown as GameState;
  migrateV10(game);
  migrateV1210(game);
  migrateHistory(game);
  migrateSpeed(game);
  migrateCulture(game);
  migrateAtlantis(game);
  migrateDiplomacy(game);
  migrateV1216(game);
  if (game.difficulty !== "easy" && game.difficulty !== "hard" && game.difficulty !== "emperor") game.difficulty = "normal";
  migrateV1218(game, BUILDINGS);
  migrateV12181(game);
  migrateV1219(game);
  trimEarlyBarbarians(game);
  normalizeNaturalWonderCitizens(game);
  for (const c of game.cities) {
    if (c.prod?.kind === "project" && !CITY_PROJECTS[c.prod.id]) c.prod = null;
    if (c.projectsDone !== undefined && !isRecord(c.projectsDone)) delete c.projectsDone;
    // Les chantiers de Merveilles des anciennes parties conservent leur pourcentage d'avancement.
    if ((parsed as Record<string, unknown>).wonderCostVersion !== 11 && c.prod?.kind === "bldg" && BUILDINGS[c.prod.id]?.wonder) {
      c.prod = { ...c.prod, cost: c.prod.cost * 2, progress: c.prod.progress * 2 };
    }
  }
  // Conserve le pourcentage de recherche des sauvegardes antérieures à la v9.1.
  if (parsed.researchVersion !== 2) {
    const legacyCosts = [40, 48, 59, 74, 93, 117, 145, 179, 219, 264, 315, 373, 437, 509, 589, 676, 771, 875, 987, 1109, 1240, 1381, 1532, 1694, 1866, 2049, 2244, 2451, 2670, 2901, 3145, 3402, 3673, 3957, 4255, 4568, 4896, 5238, 5596, 5970, 6360, 6766, 7189, 7629, 8087, 8562, 9055, 9567];
    for (const cid of ALL_CIVS) {
      const civ = game.civs[cid];
      const n = TECHS.findIndex((t) => t.id === civ.currentTech);
      if (n >= 0 && typeof civ.techProgress === "number" && Number.isFinite(civ.techProgress)) {
        civ.techProgress = Math.round(civ.techProgress * TECHS[n].cost / legacyCosts[n] * 100) / 100;
      }
    }
  }
  const cam = isRecord(parsed.cam) ? safeCamera({ x: Number(parsed.cam.x), y: Number(parsed.cam.y), zoom: Number(parsed.cam.zoom) }) : safeCamera({ x: NaN, y: NaN, zoom: 1 });
  return {
    game, cam,
    selUnitId: typeof parsed.selUnitId === "string" && game.units.some((u) => u.id === parsed.selUnitId) ? parsed.selUnitId : null,
    selCityId: typeof parsed.selCityId === "string" && game.cities.some((c) => c.id === parsed.selCityId) ? parsed.selCityId : null,
    cityOpen: parsed.cityOpen === true,
    introStep: typeof parsed.introStep === "number" ? parsed.introStep : 0,
  };
}

export function restoreSaveIds(text: string, g: GameState): void {
  let max = 0;
  try {
    const p = JSON.parse(text) as { uidCounter?: unknown };
    if (typeof p.uidCounter === "number" && Number.isSafeInteger(p.uidCounter)) max = p.uidCounter - 1;
  } catch { /* déjà validé */ }
  for (const item of [...g.units, ...g.cities]) {
    const m = /_(\d+)$/.exec(item.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  uidCounter = max + 1;
}

export function readSaveText(slot: SaveSlot): string | null {
  if (memorySaves[slot] !== undefined) return memorySaves[slot]!;
  try { return window.localStorage.getItem(SAVE_PREFIX + slot); }
  catch { return null; }
}

export function listSaves(): SaveList {
  const list: SaveList = {};
  for (const slot of SAVE_SLOTS) {
    const text = readSaveText(slot);
    if (text === null) continue;
    try {
      const p = JSON.parse(text) as { meta?: SaveMeta };
      const m = p.meta;
      if (!m || !CIV_IDS.includes(m.civ) || typeof m.leader !== "string" || !Number.isFinite(m.turn) || !Number.isFinite(m.savedAt)) throw new Error("meta");
      list[slot] = { meta: m, temporary: memorySaves[slot] !== undefined };
    } catch {
      list[slot] = { meta: { civ: "rome", leader: "", era: 1, turn: 0, savedAt: 0 }, corrupt: true };
    }
  }
  return list;
}

export function writeSaveText(slot: SaveSlot, text: string): { ok: boolean; message: string } {
  try {
    window.localStorage.setItem(SAVE_PREFIX + slot, text);
    delete memorySaves[slot];
    return { ok: true, message: saveSlotName(slot) + " : partie enregistrée." };
  } catch (e) {
    memorySaves[slot] = text;
    const quota = isRecord(e) && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED") || (e instanceof Error && /quota/i.test(e.name));
    return {
      ok: false,
      message: (quota ? "Espace de stockage du navigateur insuffisant." : "Le stockage local est indisponible dans ce navigateur.") + " La partie est conservée uniquement pendant cette session. Utilisez Exporter / Importer pour la garder.",
    };
  }
}

export function deleteSave(slot: SaveSlot): { ok: boolean; message: string } {
  try {
    window.localStorage.removeItem(SAVE_PREFIX + slot);
    delete memorySaves[slot];
    return { ok: true, message: saveSlotName(slot) + " : sauvegarde supprimée." };
  } catch {
    if (memorySaves[slot] !== undefined) {
      delete memorySaves[slot];
      return { ok: true, message: saveSlotName(slot) + " : sauvegarde supprimée." };
    }
    return { ok: false, message: "Impossible de supprimer cette sauvegarde : le stockage local est indisponible." };
  }
}

export function latestSave(list: SaveList): SaveSlot | null {
  let best: SaveSlot | null = null;
  for (const slot of SAVE_SLOTS) {
    const e = list[slot];
    if (!e || e.corrupt) continue;
    if (!best || e.meta.savedAt > list[best]!.meta.savedAt) best = slot;
  }
  return best;
}



// ─── V11 : CATASTROPHES PROPRES À CHAQUE CIVILISATION ──────────────────────
export type CatastropheKind = "fire" | "revolt" | "quake" | "plague" | "sea" | "farm" | "flood";
export interface CatastropheDef {
  id: string; civ: CivId; era: number; icon: string; title: string; text: string;
  kind: CatastropheKind; labels: [string, string, string];
}
export interface CatastrophePending {
  civ?: CivId; id: string; cityId: string; era: number; turn: number; }
export interface CatastropheCivState { done: number[]; scheduled: Record<string, number>; startEra: number; eraStart: Record<string, number>; }
export interface CatastropheState {
  civs: Partial<Record<CivId, CatastropheCivState>>;
  pending: CatastrophePending[];
  history: { id: string; civ: CivId; era: number; turn: number; choice: number; cityId: string }[];
  notices: string[];
}
export interface CatastropheDebuff { id: string; remaining: number; food: number; prod: number; gold: number; }
export interface CatastropheEffect {
  gold: number; pop: number; loyalty: number; improvements: number; building: number;
  armyDamage: number; cityDamage: number; turns: number; food: number; prod: number; goldLoss: number;
}

export const CATASTROPHE_DATA: Record<CivId, string[][]> = {"rome":[["🌊","Crue du Tibre et incendie du Palatin","Le Tibre déborde et les flammes gagnent les maisons de bois. À {city}, les habitants fuient entre l'eau et la fumée.","fire","Financer les secours et la reconstruction","Abandonner les quartiers menacés","Mobiliser les soldats pour éteindre l'incendie"],["⛓","Révolte servile de Spartacus","Des esclaves révoltés marchent sur {city}. Les domaines agricoles sont désertés et les notables réclament une réponse immédiate.","revolt","Racheter la paix et affranchir des captifs","Laisser les insurgés ravager les campagnes","Envoyer l'armée affronter les révoltés"],["🌋","Éruption du Vésuve","Un nuage de cendres obscurcit le ciel. Les retombées volcaniques ensevelissent les champs et menacent {city}.","quake","Organiser l'évacuation et payer des abris","Laisser la population affronter les cendres","Mobiliser les troupes pour évacuer les habitants"],["🤒","Peste antonine / Crise du IIIe siècle","Une épidémie venue des frontières frappe {city}. Le commerce s'effondre et l'autorité de l'État vacille.","plague","Financer médecins et distributions de vivres","Accepter les pertes et laisser la crise suivre son cours","Imposer une quarantaine militaire"]],"carthage":[["🌪","Tempête du détroit de Sicile","Une violente tempête disperse les navires marchands. Les quais de {city} sont endommagés et les cargaisons ont disparu.","sea","Indemniser les armateurs et réparer les quais","Abandonner les cargaisons perdues","Envoyer les soldats secourir les naufragés"],["⚔","Révolte des Mercenaires","Les mercenaires impayés se soulèvent et assiègent les environs de {city}. Ils exigent leur solde sous la menace.","revolt","Verser immédiatement la solde réclamée","Négocier en cédant des terres et des vivres","Opposer les troupes fidèles aux mercenaires"],["☀","Sécheresse du Sahel","Les pluies ont cessé depuis des mois. Autour de {city}, les puits tarissent et les récoltes brûlent au soleil.","farm","Acheter de l'eau et faire creuser des citernes","Rationner sévèrement la population","Mobiliser l'armée pour transporter de l'eau"],["⚓","Blocus maritime et famine","Des flottes ennemies bloquent les routes maritimes. À {city}, les greniers se vident et la faim provoque des émeutes.","sea","Acheter un passage et importer du grain","Subir la famine derrière les murs","Forcer le blocus avec nos forces"]],"greece":[["🏚","Séisme de la mer Égée","La terre tremble violemment. Plusieurs édifices de {city} s'effondrent et des habitants restent prisonniers des décombres.","quake","Payer architectes et équipes de secours","Laisser les citoyens reconstruire eux-mêmes","Mobiliser les soldats pour déblayer les ruines"],["🤒","Peste d'Athènes","Une fièvre mortelle se répand dans les rues bondées de {city}. Les médecins eux-mêmes succombent.","plague","Financer des soins et isoler les malades","Laisser l'épidémie suivre son cours","Faire garder les portes par l'armée"],["🛡","Guerre civile des cités","Les factions rivales prennent les armes à {city}. Les voisins deviennent ennemis et la cité se divise.","revolt","Financer une assemblée de réconciliation","Laisser les factions s'affronter","Rétablir l'ordre avec l'armée"],["🌊","Tsunami de Crète","Une vague immense frappe les côtes et les campagnes proches de {city}. Les survivants cherchent refuge sur les hauteurs.","sea","Financer les digues et l'accueil des survivants","Abandonner les zones submergées","Mobiliser les troupes pour les secours"]],"egypt":[["🏜","Étiage catastrophique du Nil","Le Nil ne monte presque pas cette année. Les terres de {city} restent sèches et la récolte est compromise.","farm","Ouvrir les réserves et acheter du grain","Réduire les rations des habitants","Mobiliser l'armée pour creuser des canaux"],["🦗","Nuée de criquets","Des millions de criquets recouvrent les champs autour de {city}. En quelques jours, il ne reste presque rien à moissonner.","farm","Payer des batteurs pour protéger les récoltes","Subir la destruction des cultures","Envoyer les soldats défendre les champs"],["🌪","Tempête de sable du Sahara","Le vent du désert ensevelit routes, canaux et maisons. À {city}, personne ne peut sortir sans risquer de se perdre.","quake","Financer le déblaiement et protéger les bâtiments","Attendre que le vent retombe","Mobiliser les troupes pour dégager la ville"],["🌊","Crue destructrice du Delta","Le Nil rompt les digues et inonde le territoire de {city}. Les villages sont isolés au milieu des eaux.","flood","Payer la réparation urgente des digues","Laisser les eaux emporter les aménagements","Mobiliser l'armée pour renforcer les digues"]],"gaul":[["❄","Hiver glaciaire de la forêt hercynienne","Un froid sans précédent frappe {city}. Le bois manque et les familles se serrent autour des derniers feux.","farm","Acheter du bois et des provisions","Laisser chaque famille survivre à l'hiver","Envoyer les guerriers chercher du bois"],["🔥","Incendie des oppida","Le feu se propage entre les remparts de bois et les toits de chaume de {city}. Tout l'oppidum est menacé.","fire","Payer des équipes pour arrêter le feu","Sacrifier les quartiers extérieurs","Mobiliser les guerriers contre les flammes"],["🐄","Épizootie des troupeaux","Une maladie décime les troupeaux autour de {city}. Les éleveurs redoutent de perdre tous leurs animaux.","farm","Indemniser les éleveurs et isoler les bêtes","Laisser la maladie décimer les troupeaux","Mobiliser les guerriers pour abattre les bêtes malades"],["🪓","Razzia germanique du Rhin","Des pillards venus d'au-delà du Rhin attaquent les campagnes de {city}. Ils emportent vivres et captifs.","revolt","Payer un tribut pour éloigner les pillards","Se replier et abandonner les campagnes","Rassembler les guerriers pour repousser la razzia"]],"persia":[["⚔","Révolte des satrapies","Des satrapes ambitieux refusent de verser le tribut royal à {city} et lèvent leurs propres garnisons.","revolt","Négocier leur loyauté avec des présents royaux","Tolérer leur autonomie et perdre leurs revenus","Envoyer les Immortels mater la rébellion"],["🏚","Séisme du Zagros","Les montagnes du Zagros tremblent violemment. À {city}, les aqueducs et les palais de briques se fissurent.","quake","Financer les architectes royaux et les secours","Laisser la population reconstruire seule","Mobiliser l'armée pour déblayer les ruines"],["☀","Sécheresse du plateau iranien","Les qanats s'assèchent autour de {city}. Les jardins royaux et les moissons dépérissent sous un soleil implacable.","farm","Creuser de nouveaux canaux et importer du grain","Rationner l'eau et subir de lourdes pertes","Mobiliser les troupes pour acheminer l'eau"],["🔥","Crise dynastique & Invasion macédonienne","Des rivaux se disputent le trône pendant qu'une armée étrangère menace les routes de {city}.","revolt","Acheter l'union des nobles et renforcer les mercenaires","Céder les provinces frontalières pour gagner du temps","Engager toute l'armée impériale dans la bataille"]],"macedon":[["⚔","Querelle des Diadoques","Les généraux se disputent le commandement autour de {city}. Les garnisons hésitent entre deux factions.","revolt","Acheter la fidélité des officiers","Laisser les factions s'affronter","Imposer l'ordre par la phalange"],["❄","Hiver glacial des Balkans","Des vents glacés bloquent les cols autour de {city} et détruisent les réserves de grains.","famine","Importer des vivres à prix d'or","Rationner la population","Réquisitionner les chariots militaires"],["🌊","Crue de l'Axios","Les eaux en furie submergent les plaines agricoles près de {city}.","flood","Financer les digues et les secours","Laisser la rivière se retirer","Mobiliser l'armée pour renforcer les berges"],["🔥","Incendie des arsenaux de Pella","Un feu ravage les entrepôts de bois et de sarisses à {city}.","fire","Rebâtir aussitôt les arsenaux","Abandonner les quartiers touchés","Envoyer les troupes contenir les flammes"]],"babylon":[["🌊","Grande crue de l'Euphrate","L'Euphrate rompt ses digues et inonde les quartiers bas et les canaux de {city}.","flood","Financer la réparation des digues","Laisser les eaux s'écouler","Mobiliser les soldats aux canaux"],["🏜","Tempête de sable chaldéenne","Un vent brûlant recouvre les champs et assèche les citernes de {city}.","famine","Distribuer les réserves du palais","Laisser les habitants endurer la disette","Rationner et garder les greniers par l'armée"],["🤒","Fièvre des marais","Une épidémie se répand le long des canaux stagnants autour de {city}.","plague","Payer médecins et assainissement","Fermer les quartiers touchés","Établir un cordon militaire"],["⛓","Révolte fiscale des provinces","Des cités tributaires refusent de verser l'impôt dû à {city}.","revolt","Accorder des remises d'impôts","Ignorer la contestation","Envoyer la garde d'Ishtar"]],"iberia":[["⛰","Éboulement des mines d'argent","Des galeries s'effondrent près de {city}, ensevelissant outils et mineurs.","quake","Financer le sauvetage et l'étayage","Abandonner la galerie effondrée","Mobiliser les guerriers pour déblayer"],["🔥","Incendie des sierras","La sécheresse embrase les forêts et menace les castros autour de {city}.","fire","Payer secours et coupe-feu","Laisser le feu s'éteindre seul","Envoyer les troupes protéger les villages"],["🌾","Sécheresse de la Meseta","Des mois sans pluie brûlent les récoltes autour de {city}.","famine","Acheter du blé aux ports côtiers","Laisser les clans se débrouiller","Escorter des convois militaires de vivres"],["⚔","Rivalité entre clans ibères","Deux chefs voisins s'affrontent pour le contrôle des pâturages près de {city}.","revolt","Indemniser les clans pour la paix","Laisser la querelle s'envenimer","Imposer la trêve par les armes"]],"scythia":[["❄","Blizzard de la steppe","Un gel soudain décime les troupeaux et bloque les pistes autour de {city}.","famine","Distribuer fourrage et vivres achetés","Laisser les clans affronter le gel","Organiser des convois militaires"],["🔥","Feu de steppe","Les hautes herbes s'embrasent sous le vent et menacent les campements de {city}.","fire","Dédommager et reloger les clans","Laisser la prairie brûler","Creuser des tranchées avec l'armée"],["🤒","Épizootie des haras","Une maladie frappe les chevaux et affaiblit les troupeaux de {city}.","plague","Isoler les haras et payer des remèdes","Laisser l'épidémie passer","Réquisitionner des montures saines"],["⚔","Scission d'un clan nomade","Un chef ambitieux menace de quitter la confédération près de {city}.","revolt","Offrir de l'or pour sceller l'alliance","Le laisser partir avec ses hommes","Soumettre le clan rebelle"]],"vandals":[["🔥","Incendie du camp des exilés","Un incendie ravage les abris de {city}. Les familles déplacées perdent leurs maigres réserves.","fire","Financer de nouveaux abris","Abandonner les biens aux flammes","Mobiliser les guerriers pour éteindre le feu"],["⚔","Mutinerie des chefs de guerre","Plusieurs chefs contestent l'autorité du roi à {city}. Leurs partisans sont prêts à combattre.","revolt","Distribuer de l'or aux chefs mécontents","Laisser la discorde affaiblir la ville","Réprimer la mutinerie avec les fidèles"],["🤒","Fièvre des grandes migrations","Une maladie contagieuse accompagne les colonnes de voyageurs et atteint {city}.","plague","Financer les guérisseurs","Laisser la fièvre se propager","Isoler les malades avec l'armée"],["🐎","Soulèvement contre le royaume","Les populations soumises se soulèvent à {city} et refusent de livrer leurs récoltes.","revolt","Accorder des compensations aux habitants","Laisser le soulèvement gagner du terrain","Envoyer l'armée rétablir l'autorité"]]};
export const CATASTROPHES: CatastropheDef[] = ALL_CIVS.flatMap((civ) => CATASTROPHE_DATA[civ].map((x, i) => ({
  id: "cat_" + civ + "_" + (i + 1), civ, era: i + 1, icon: x[0], title: x[1], text: x[2],
  kind: x[3] as CatastropheKind, labels: [x[4], x[5], x[6]] as [string, string, string],
})));
export const CATASTROPHE_MAP: Record<string, CatastropheDef> = Object.fromEntries(CATASTROPHES.map((c) => [c.id, c]));

export function cloneCatastrophes(s: CatastropheState): CatastropheState {
  return JSON.parse(JSON.stringify(s)) as CatastropheState;
}

export function catastropheCity(g: GameState, p: CatastrophePending, cid: CivId): City | undefined {
  return g.cities.find((c) => c.id === p.cityId && c.owner === cid)
    ?? g.cities.find((c) => c.owner === cid && c.isCapital)
    ?? g.cities.find((c) => c.owner === cid);
}

export function catastropheRemovableBuilding(c: City): string | undefined {
  // Ne détruit ni Merveille ni bâtiment dont dépend une construction existante.
  return [...c.buildings].reverse().find((id) => {
    const b = BUILDINGS[id];
    return b && !b.wonder && id !== "walls" && !c.buildings.some((other) => BUILDINGS[other]?.requiresBldg === id)
      && !(c.buildings.includes("scriptorium") && (id === "school" || id === "library"));
  });
}

export function catastropheEffect(g: GameState, p: CatastrophePending, choice: number, cid: CivId): CatastropheEffect {
  const def = CATASTROPHE_MAP[p.id];
  const c = catastropheCity(g, p, cid);
  const cities = g.cities.filter((x) => x.owner === cid).length;
  const era = p.era;
  const e: CatastropheEffect = { gold: 0, pop: 0, loyalty: 0, improvements: 0, building: 0, armyDamage: 0, cityDamage: 0, turns: 0, food: 0, prod: 0, goldLoss: 0 };
  if (!c) return e;
  if (choice === 0) {
    e.gold = -(20 + 15 * era + 8 * Math.max(0, cities - 1));
    return e;
  }
  if (choice === 2) {
    e.armyDamage = 3 + Math.floor(era / 2);
    e.turns = 3;
    e.prod = 1;
    if (def.kind === "revolt") e.loyalty = -10;
    return e;
  }
  e.turns = 5;
  e.loyalty = c.isCapital ? 0 : -20;
  switch (def.kind) {
    case "fire":
    case "quake":
      e.pop = -1; e.building = 1; e.cityDamage = 6; e.prod = 2;
      break;
    case "plague":
      e.pop = era >= 4 ? -2 : -1; e.food = 2; e.prod = 1;
      break;
    case "revolt":
      e.improvements = 1; e.loyalty = c.isCapital ? 0 : -35; e.goldLoss = 2;
      e.gold = -Math.min(Math.max(0, Math.floor(g.civs[cid].gold)), 5 + 5 * era);
      break;
    case "sea":
      e.improvements = 1; e.goldLoss = 3; e.food = 1;
      break;
    case "farm":
    case "flood":
      e.pop = -1; e.improvements = 2; e.food = 2;
      break;
  }
  e.pop = -Math.min(Math.max(0, c.pop - 1), -e.pop);
  const improved = cityTerritoryTiles(c, g.tiles).filter((t) => !!t.imp && !(t.q === c.q && t.r === c.r)).length;
  e.improvements = Math.min(e.improvements, improved);
  if (!catastropheRemovableBuilding(c)) e.building = 0;
  return e;
}

export function catastropheEffectText(g: GameState, p: CatastrophePending, choice: number, cid: CivId): string {
  const e = catastropheEffect(g, p, choice, cid);
  const c = catastropheCity(g, p, cid);
  if (!c) return "";
  const parts: string[] = [];
  if (e.gold) parts.push(fmtGold(e.gold) + " Or");
  if (choice === 0) parts.push("Population, bâtiments et aménagements préservés");
  if (e.pop) parts.push(e.pop + " Population à " + c.name);
  if (e.building) {
    const id = catastropheRemovableBuilding(c);
    if (id) parts.push("Destruction : " + BUILDINGS[id].name);
  }
  if (e.improvements) parts.push("-" + e.improvements + " aménagement" + (e.improvements > 1 ? "s" : ""));
  if (e.cityDamage) parts.push("-" + e.cityDamage + " PV à la ville (minimum 1)");
  if (e.loyalty) parts.push(e.loyalty + " % loyauté");
  if (e.armyDamage) parts.push("-" + e.armyDamage + " PV à toutes vos unités militaires (minimum 1 PV)");
  if (e.turns) {
    const losses = [e.food ? "-" + e.food + " Nourr" : "", e.prod ? "-" + e.prod + " Prod" : "", e.goldLoss ? "-" + e.goldLoss + " Or" : ""].filter(Boolean).join(", ");
    parts.push(c.name + " : " + losses + " par tour pendant " + e.turns + " tours");
  }
  return parts.join(" · ");
}

export function applyCatastrophe(g: GameState, p: CatastrophePending, choice: number, cid: CivId): void {
  const s = g.catastrophes!;
  const def = CATASTROPHE_MAP[p.id];
  const c = catastropheCity(g, p, cid);
  if (!c || !def) return;
  const e = catastropheEffect(g, p, choice, cid);
  const civ = g.civs[cid];
  civ.gold = Math.max(0, roundGold(civ.gold + e.gold));
  if (e.pop) {
    c.pop = Math.max(1, c.pop + e.pop);
    if (c.workedTiles.length > c.pop) c.workedTiles = c.workedTiles.slice(0, c.pop);
  }
  if (e.loyalty && !c.isCapital) c.loyalty = Math.max(1, cityLoyalty(c) + e.loyalty);
  if (e.building) {
    const id = catastropheRemovableBuilding(c);
    if (id) c.buildings = c.buildings.filter((b) => b !== id);
  }
  if (e.cityDamage) c.hp = Math.max(1, c.hp - e.cityDamage);
  if (e.improvements) {
    const targets = cityTerritoryTiles(c, g.tiles).filter((t) => !!t.imp && !(t.q === c.q && t.r === c.r)).slice(0, e.improvements);
    for (const t of targets) {
      const i = idx(t.q, t.r);
      g.tiles[i] = { ...g.tiles[i] };
      delete g.tiles[i].imp;
    }
  }
  if (e.armyDamage) {
    for (const u of g.units) if (u.owner === cid && isMilitary(u)) u.hp = Math.max(1, u.hp - e.armyDamage);
  }
  if (e.turns) {
    const next: CatastropheDebuff = { id: def.id, remaining: e.turns, food: e.food, prod: e.prod, gold: e.goldLoss };
    const old = c.catastrophe;
    c.catastrophe = old ? {
      id: def.id, remaining: Math.max(old.remaining, next.remaining),
      food: Math.max(old.food, next.food), prod: Math.max(old.prod, next.prod), gold: Math.max(old.gold, next.gold),
    } : next;
  }
  s.history = [...s.history.slice(-59), { id: def.id, civ: cid, era: p.era, turn: g.turn, choice, cityId: c.id }];
  if (cid === g.playerCiv) g.log.unshift(def.icon + " Catastrophe — " + def.title + " : " + def.labels[choice] + ".");
}

export function aiCatastropheChoice(g: GameState, p: CatastrophePending, cid: CivId): number {
  const civ = g.civs[cid];
  const pay = -catastropheEffect(g, p, 0, cid).gold;
  if (civ.gold >= pay + 20) return 0;
  const army = g.units.filter((u) => u.owner === cid && isMilitary(u));
  const damage = catastropheEffect(g, p, 2, cid).armyDamage;
  if (army.length > 0 && army.every((u) => u.hp > damage + 2)) return 2;
  if (civ.gold >= pay && civ.gold >= pay * 1.5) return 0;
  return 1;
}

export function triggerCatastrophe(g: GameState, cid: CivId, era: number): void {
  const s = g.catastrophes!;
  const cs = s.civs[cid]!;
  if (cs.done.includes(era)) return;
  const cities = g.cities.filter((c) => c.owner === cid);
  if (!cities.length) return;
  const def = CATASTROPHES.find((x) => x.civ === cid && x.era === era);
  if (!def) return;
  const secondary = cities.filter((c) => !c.isCapital);
  const pool = secondary.length && Math.random() < 0.65 ? secondary : cities;
  const city = pool[Math.floor(Math.random() * pool.length)];
  const p: CatastrophePending = { id: def.id, cityId: city.id, era, turn: g.turn };
  cs.done.push(era);
  delete cs.scheduled[String(era)];
  if (isHumanCiv(g, cid)) {
    s.pending.push({ ...p, civ: cid });
    g.log.unshift(def.icon + " Catastrophe : " + def.title + " à " + city.name + " !");
  } else {
    applyCatastrophe(g, p, aiCatastropheChoice(g, p, cid), cid);
    const msg = def.icon + " Catastrophe chez " + CIVS[cid].name + " : " + def.title + " !";
    g.log.unshift(msg);
    s.notices.push(msg);
  }
}

export function updateCatastrophes(g: GameState): void {
  const s: CatastropheState = g.catastrophes
    ? cloneCatastrophes(g.catastrophes)
    : { civs: {}, pending: [], history: [], notices: [] };
  s.notices = [];
  g.catastrophes = s;

  for (const c of g.cities) {
    if (c.catastrophe) {
      const remaining = c.catastrophe.remaining - 1;
      if (remaining <= 0) delete c.catastrophe;
      else c.catastrophe = { ...c.catastrophe, remaining };
    }
  }
  if (g.victory) return;

  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (!civ.alive || !g.cities.some((c) => c.owner === cid)) continue;
    const era = getCivEra(civ);
    let cs = s.civs[cid];
    if (!cs) {
      cs = { done: [], scheduled: {}, startEra: era, eraStart: {} };
      s.civs[cid] = cs;
    }
    for (let e = cs.startEra; e <= era; e++) {
      if (cs.done.includes(e)) continue;
      const key = String(e);
      if (cs.scheduled[key] === undefined) {
        cs.eraStart[key] = g.turn;
        cs.scheduled[key] = Math.max(8, g.turn + randInt(15, 75));
      }
      const past = e < era;
      const nearEnd = e === era && (eraTechCount(civ, e) >= 10 || g.turn - (cs.eraStart[key] ?? g.turn) >= 100);
      if (g.turn >= 8 && (past || nearEnd || g.turn >= cs.scheduled[key])) triggerCatastrophe(g, cid, e);
    }
  }
}

export function resolveCatastrophe(prev: GameState, choice: number): GameState {
  const p = prev.catastrophes?.pending[0];
  if (!p || !prev.catastrophes || choice < 0 || choice > 2) return prev;
  const c = catastropheCity(prev, p, prev.playerCiv);
  const s = cloneCatastrophes(prev.catastrophes);
  s.pending.shift();
  if (!c) return { ...prev, catastrophes: s };
  const e = catastropheEffect(prev, p, choice, prev.playerCiv);
  if (e.gold < 0 && prev.civs[prev.playerCiv].gold < -e.gold) return prev;
  const g: GameState = {
    ...prev,
    tiles: [...prev.tiles],
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((x) => ({ ...x, buildings: [...x.buildings], workedTiles: [...x.workedTiles] })),
    civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv] } },
    catastrophes: s,
    log: [...prev.log],
  };
  applyCatastrophe(g, p, choice, g.playerCiv);
  return g;
}

export function migrateCatastrophes(g: GameState): void {
  for (const c of g.cities) {
    const x = c.catastrophe;
    if (x !== undefined && (!isRecord(x) || !Number.isFinite(x.remaining) || !Number.isFinite(x.food) || !Number.isFinite(x.prod) || !Number.isFinite(x.gold))) delete c.catastrophe;
  }
  const s = g.catastrophes;
  if (s === undefined) return;
  if (!isRecord(s) || !isRecord(s.civs) || !Array.isArray(s.pending)) {
    delete g.catastrophes;
    return;
  }
  s.pending = s.pending.filter((p) => p && CATASTROPHE_MAP[p.id]);
  if (!Array.isArray(s.history)) s.history = [];
  if (!Array.isArray(s.notices)) s.notices = [];
  for (const cid of ALL_CIVS) {
    const cs = s.civs[cid];
    if (cs && (!Array.isArray(cs.done) || !isRecord(cs.scheduled) || !isRecord(cs.eraStart) || !Number.isFinite(cs.startEra))) delete s.civs[cid];
  }
}


export function migrateV10(game: GameState): void {
  if (!game.atlantisTiles || game.atlantisTiles.length === 0) game.atlantisTiles = ATLANTIS.map(([q, r]) => [q, r] as [number, number]);
  if (!game.mapType) game.mapType = "mediterranean";
  if (!game.civs.persia) {
    const diplo = {} as Record<CivId, DiploRel>;
    for (const o of ALL_CIVS) diplo[o] = { met: false, status: "peace", tension: 5, grievances: [] };
    game.civs.persia = {
      id: "persia", leaderId: "cyrus", isPlayer: false, alive: false,
      gold: 0, sci: 0, techs: [], currentTech: null, techProgress: 0,
      cityIdx: 0, diplo, firstTechDiscounts: [], greatPeople: [], raceMod: 0,
    };
  }
  for (const cid of ALL_CIVS) {
    const cs = game.civs[cid];
    if (!cs) continue;
    if (!cs.diplo) cs.diplo = {} as Record<CivId, DiploRel>;
    for (const o of ALL_CIVS) {
      if (!cs.diplo[o]) cs.diplo[o] = { met: false, status: "peace", tension: 5, grievances: [] };
    }
  }
  migrateCatastrophes(game);
  for (const c of game.cities) {
    if (typeof c.loyalty !== "number" || !Number.isFinite(c.loyalty)) c.loyalty = 100;
    c.loyalty = Math.max(0, Math.min(100, c.loyalty));
    if (typeof c.isCapital !== "boolean") c.isCapital = false;
  }
  syncCapitals(game);
  for (const u of game.units) {
    if (u.plannedPath !== undefined) {
      const p = u.plannedPath;
      const valid = Array.isArray(p) && p.every((xy, i) => Array.isArray(xy) && xy.length === 2 && Number.isInteger(xy[0]) && Number.isInteger(xy[1]) && inBounds(xy[0], xy[1])
        && (i === 0 ? hexDist(u.q, u.r, xy[0], xy[1]) === 1 : hexDist(p[i - 1][0], p[i - 1][1], xy[0], xy[1]) === 1));
      if (!valid || p.length === 0) clearPlannedPath(u);
    }
    if (u.pathKnownThreats !== undefined && !Array.isArray(u.pathKnownThreats)) u.pathKnownThreats = [];
  }
  const e = game.choiceEvents;
  if (e === undefined) {
    game.choiceEvents = initialChoiceEvents(game);
  } else if (!isRecord(e) || !Array.isArray(e.seen) || !Array.isArray(e.followups) || !Array.isArray(e.history)
      || !Number.isFinite(e.nextTurn) || !Number.isFinite(e.era) || !Number.isFinite(e.count)) {
    game.choiceEvents = initialChoiceEvents(game);
  } else {
    if (e.pending && (!CHOICE_EVENT_MAP[e.pending.id])) e.pending = null;
    e.followups = e.followups.filter((f) => f && CHOICE_EVENT_MAP[f.id] && Number.isFinite(f.due));
  }
  if (game.cityRebellionAlerts !== undefined && !Array.isArray(game.cityRebellionAlerts)) game.cityRebellionAlerts = [];
}

// ─── AI & END TURN ──────────────────────────────────────────────────────────

export function transferCity(g: GameState, city: City, owner: CivId): void {
  if (city.owner !== owner) {
    city.isCapital = false;
    city.loyalty = 100;
    city.loyaltyOwner = owner;
  }
  city.owner = owner; city.hp = 10; city.prod = null;
  city.founderHygiene = fb(g.civs[owner], "hygiene");
  for (const ti of city.ownedTiles) g.tiles[ti].owner = owner;
  g.tiles[idx(city.q, city.r)].owner = owner;
  // La ville conquise reste la seule à pouvoir exploiter ses merveilles naturelles.
  for (const other of g.cities) {
    if (other.id === city.id) continue;
    if (other.workedTiles.some((ti) => !!g.tiles[ti]?.naturalWonder && city.ownedTiles.includes(ti))) {
      other.workedTiles = other.workedTiles.filter((ti) => !(g.tiles[ti]?.naturalWonder && city.ownedTiles.includes(ti)));
    }
  }
  const valid = city.workedTiles.filter((ti, k) => !g.tiles[ti]?.naturalWonder
    || (cityCanWorkNaturalWonder(city, g.tiles, ti) && city.workedTiles.slice(0, k).filter((x) => x === ti).length < NATURAL_WONDER_MAX_CITIZENS));
  if (valid.length !== city.workedTiles.length) city.workedTiles = valid;
}

export function runEndTurn(prev: GameState): GameState {
  syncMapState(prev);
  const g: GameState = {
    ...prev,
    turn: prev.turn + 1,
    tiles: prev.tiles.map((t) => ({ ...t })),
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((c) => ({ ...c, buildings: [...c.buildings], ownedTiles: [...c.ownedTiles], workedTiles: [...c.workedTiles], prod: c.prod ? { ...c.prod } : null })),
    civs: Object.fromEntries(ALL_CIVS.map((id) => [id, {
      ...prev.civs[id],
      techs: [...prev.civs[id].techs],
      firstTechDiscounts: [...prev.civs[id].firstTechDiscounts],
      greatPeople: [...prev.civs[id].greatPeople],
      eventBuffs: (prev.civs[id].eventBuffs ?? []).map((b) => ({ ...b })),
      diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...prev.civs[id].diplo[o], grievances: [...prev.civs[id].diplo[o].grievances] }])) as Record<CivId, DiploRel>,
    }])) as Record<CivId, CivState>,
    firstDiscovererByTech: { ...prev.firstDiscovererByTech },
    worldWondersBuilt: { ...prev.worldWondersBuilt },
    diplomacy: cloneDiplomacy(prev.diplomacy),
    espionage: cloneEspionage(prev.espionage),
    congress: cloneCongress(prev.congress),
    culturalStats: { ...(prev.culturalStats ?? { flips: 0, warnings: 0 }) },
    attackAlerts: [],
    cityRebellionAlerts: [],
    borderNotice: null,
    borderNoticeEn: null,
    warAlert: null,
    loyaltyAlert: null,
    log: prev.log.slice(0, 30),
    discovery: null,
  };
  g.darkAge = prev.darkAge
    ? { ...prev.darkAge, triggered: [...prev.darkAge.triggered], notice: null }
    : initialDarkAge();
  const darkTurn = isDarkAge(g);
  if (prev.invasions) g.invasions = { ...prev.invasions, notice: null };
  migrateCityTerritories(g);
  migrateNaturalWonders(g);
  migrateV12181(g);
  migrateV1219(g);
  syncCapitals(g);
  syncEconomy(g);

  // 1. Process economy, city growth, production & research for all civs
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (!civ.alive) continue;
    let totalSci = 0;
    const tradeInfo = computeTradeRoutes(g, cid);
    civ.gold += tradeInfo.totalGold;
    const myCities = g.cities.filter((c) => c.owner === cid);
    for (const c of myCities) {
      if (!isHumanCiv(g, cid) && g.naturalWonders?.length) assignAINaturalWonders(g, c);
      if (c.mayor?.goals?.length && isHumanCiv(g, cid)) {
        assignMayorCitizens(g, c);
        chooseMayorProduction(g, c);
      }
      const y = cityYields(c, g.tiles, civ);
      civ.gold += y.gold;
      totalSci += y.sci;
      if (c.hp < c.maxHp) c.hp = Math.min(c.maxHp, c.hp + 2);
      // Growth slowed by insufficient hygiene
      c.food = Math.round((c.food + worldCityGrowth(g, c, y.food, civ)) * 100) / 100;
      const need = growthNeed(g, c.pop);
      if (c.ownedTiles.length < CITY_TILE_LIMIT) growCityBorders(g, c);
      if (c.food >= need && hygienePenalty(c) < 1) {
        c.food -= need;
        c.pop += 1;
        // Auto-assign new citizen if free tile available
        if (c.workedTiles.length < cityWorkLimit(c, g.tiles)) {
          const allowedNatural = (ti: number): boolean => {
            const t = g.tiles[ti];
            return !!t?.naturalWonder && cityCanWorkNaturalWonder(c, g.tiles, ti)
              && !g.cities.some((o) => o.id !== c.id && (o.ownedTiles.includes(ti) || o.workedTiles.includes(ti)));
          };
          const free = c.ownedTiles.filter((ti) => !c.workedTiles.includes(ti) && (!g.tiles[ti]?.naturalWonder || allowedNatural(ti)));
          const second = c.ownedTiles.find((ti) => allowedNatural(ti) && citizensOnTile(c, ti) > 0 && citizensOnTile(c, ti) < NATURAL_WONDER_MAX_CITIZENS);
          if (second !== undefined && !free.some((ti) => !!g.tiles[ti]?.naturalWonder)) {
            free.unshift(second);
          }
          if (free.length > 0) {
            const natural = free.find((ti) => !!g.tiles[ti]?.naturalWonder);
            if (natural !== undefined) c.workedTiles.push(natural);
            else c.workedTiles.push(free[0]);
          }
        }
      }
      // Production queue
      const victoryPaused = !!c.prod && c.prod.kind === "bldg" && BUILDINGS[c.prod.id]?.wonder === "victory" && !victoryWonderUnlocked(g, cid, c.prod.id);
      if (c.prod && !victoryPaused && c.prod.kind === "bldg" && BUILDINGS[c.prod.id] && !cityMeetsBuildingCondition(c, BUILDINGS[c.prod.id], g.tiles)) {
        const lost = BUILDINGS[c.prod.id];
        const refund = Math.round(c.prod.progress * 1.5);
        civ.gold += refund;
        if (cid === g.playerCiv) g.log.unshift("⚠ " + c.name + " : chantier " + lost.name + " annulé (" + buildingCondition(lost) + "), remboursement +" + refund + " Or.");
        c.prod = null;
      }
      if (c.prod && !victoryPaused) {
        c.prod.progress += cityProduction(c, y.prod);
        if (c.prod.kind === "project") {
          if (c.prod.progress >= c.prod.cost) {
            const projectId = c.prod.id;
            const overflow = c.prod.progress - c.prod.cost;
            completeCityProject(g, c, projectId);
            if (cid === g.playerCiv) {
              const nextCost = projectCost(projectId, civ);
              c.prod = { kind: "project", id: projectId, progress: Math.min(overflow, Math.max(0, nextCost - 1)), cost: nextCost };
            } else c.prod = null;
          }
        } else if (c.prod.progress >= c.prod.cost) {
          if (c.prod.kind === "bldg") {
            const bDef = BUILDINGS[c.prod.id];
            if (bDef?.wonder === "world" && g.worldWondersBuilt[bDef.id]) {
              const refund = Math.round(c.prod.progress * 1.5);
              civ.gold += refund;
              if (cid === g.playerCiv) g.log.unshift(`⚠ ${bDef.name} a déjà été achevée ailleurs (remboursement +${refund} Or).`);
            } else if (!c.buildings.includes(c.prod.id)) {
              c.buildings.push(c.prod.id);
              if (bDef?.greatPersonId) grantGreatPerson(g, cid, bDef.greatPersonId, c);
              if (c.prod.id === "walls") { c.maxHp += 8; c.hp += 8; }
              applyBuildingCompletion(c, bDef);
              if (civ.firstTechDiscounts.includes(c.prod.id)) {
                civ.firstTechDiscounts = civ.firstTechDiscounts.filter((x) => x !== c.prod!.id);
              }
              if (bDef?.wonder === "world") {
                g.worldWondersBuilt[bDef.id] = cid;
                // Annule les chantiers concurrents avec remboursement partiel
                for (const other of g.cities) {
                  if (other.id !== c.id && other.prod?.kind === "bldg" && other.prod.id === bDef.id) {
                    const ref = Math.round(other.prod.progress * 1.5);
                    g.civs[other.owner].gold += ref;
                    if (other.owner === g.playerCiv) g.log.unshift(`⚠ Chantier ${bDef.name} à ${other.name} annulé (+${ref} Or remboursés).`);
                    other.prod = null;
                  }
                }
                if (bDef.id === "w_alexandria") {
                  const freeT = nextResearch(civ);
                  if (freeT) { civ.techs.push(freeT.id); recordFreeTech(g, cid, freeT); if (civ.currentTech && !canResearch(civ, TECH_MAP[civ.currentTech])) civ.currentTech = nextResearch(civ)?.id ?? null; }
                }
                const msg = `${CIVS[cid].name} achève la Merveille mondiale : ${bDef.name} (${bDef.desc}) !`;
                g.discovery = { title: `🏛 Merveille mondiale : ${bDef.name} !`, body: msg };
                g.log.unshift(`🏛 ${msg}`);
              } else if (cid === g.playerCiv) {
                g.log.unshift(`🏗 ${c.name} termine : ${bDef.name}.`);
              }
            }
          } else {
            if (!canCivBuildUnit(civ, c.prod.id, g, true)) c.prod.id = bestCivMilitaryUnit(cid, civ, g);
            const uDef = UNITS[c.prod.id];
            if (c.prod.id === "settler" && c.pop >= 2) {
              c.pop -= 1;
              if (c.workedTiles.length > c.pop) c.workedTiles = c.workedTiles.slice(0, c.pop);
            }
            // Spawn on city or neighbor
            let sq = c.q, sr = c.r;
            if (uDef.naval) {
              const sea = neighbors(c.q, c.r).find(([nq, nr]) => TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !g.units.some((u) => u.q === nq && u.r === nr));
              if (sea) { sq = sea[0]; sr = sea[1]; }
            } else if (g.units.some((u) => u.q === sq && u.r === sr)) {
              const free = neighbors(c.q, c.r).find(([nq, nr]) => !TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !TERRAINS[g.tiles[idx(nq, nr)].terrain].impassable && !g.units.some((u) => u.q === nq && u.r === nr));
              if (free) { sq = free[0]; sr = free[1]; }
            }
            g.units.push(createUnit(c.prod.id, cid, sq, sr, civ, c, g));
            if (cid === g.playerCiv) g.log.unshift(`⚔ ${c.name} recrute : ${uDef.name}.`);
          }
          c.prod = null;
        }
      }
    }
    for (const c of myCities) {
      if (c.mayor?.goals?.length && isHumanCiv(g, cid) && !c.prod) chooseMayorProduction(g, c);
    }
    const buildingsCost = civBuildingUpkeep(g, cid);
    if (buildingsCost > 0) {
      if (civ.gold + 0.000001 < buildingsCost && cid === g.playerCiv) {
        g.loyaltyAlert = "⚠ Trésor insuffisant pour payer l'entretien des bâtiments (" + fmtGold(buildingsCost) + " Or/tour).";
        g.log.unshift(g.loyaltyAlert);
      }
      civ.gold = Math.max(0, roundGold(civ.gold - buildingsCost));
    }
    payMilitaryUpkeep(g, cid);
    autoBuyTiles(g, cid);

    // Research
    if (civ.currentTech && !canResearch(civ, TECH_MAP[civ.currentTech])) civ.currentTech = nextResearch(civ)?.id ?? null;
    if (civ.currentTech) {
      civ.techProgress = Math.round((civ.techProgress + researchRate(totalSci, TECH_MAP[civ.currentTech])) * 100) / 100;
      const td = TECH_MAP[civ.currentTech];
      if (td && civ.techProgress >= effectiveTechCost(g, td)) {
        civ.techs.push(td.id);
        civ.techProgress -= effectiveTechCost(g, td);
        let firstMsg = "";
        if (!g.firstDiscovererByTech[td.id]) {
          g.firstDiscovererByTech[td.id] = cid;
          const unlocked = Object.values(BUILDINGS).filter((b) => b.tech === td.id && (!b.civ || b.civ === cid) && !b.wonder && !b.v11);
          if (td.greatPersonId) grantGreatPerson(g, cid, td.greatPersonId);
          if (unlocked.length > 0) {
            if (!civ.firstTechDiscounts.includes(unlocked[0].id)) civ.firstTechDiscounts.push(unlocked[0].id);
            firstMsg = `Premier découvreur ! -50 % de Production sur votre premier ${unlocked[0].name}.`;
          } else {
            civ.gold += 40;
            firstMsg = "Premier découvreur ! +40 Or de récompense immédiate.";
          }
          if (td.greatPersonId) firstMsg += ` Personnage illustre : ${GREAT_PEOPLE[td.greatPersonId].name}.`;
          if (cid === g.playerCiv) {
            g.discovery = { title: `🏆 Premier découvreur : ${td.name} !`, body: firstMsg };
          }
        }
        if (cid === g.playerCiv) g.log.unshift(`🔬 Technologie découverte : ${td.name} (${td.desc}).${firstMsg ? " " + firstMsg : ""}`);
        syncEras(g);
        const nextT = nextResearch(civ);
        civ.currentTech = nextT ? nextT.id : null;
      }
    }
  }

  // 2. Refresh all unit moves (les unités fortifiées restent en garde jusqu'à réactivation)
  syncNaturalWonders(g);
  healNaturalWonderUnits(g);
  for (const u of g.units) {
    applyLogistics(g, u);
    u.acted = false;
    u.skipped = false;
    if (!Number.isFinite(u.maxMoves) || u.maxMoves < 1) u.maxMoves = Math.max(1, UNITS[u.type]?.mov ?? 1);
    u.moves = u.fortified ? 0 : u.maxMoves;
  }

  // 3. AI Turn + Diplomacy evaluation
  for (const cid of ALL_CIVS) {
    if (isHumanCiv(g, cid) || !g.civs[cid].alive) continue;
    const ai = g.civs[cid];
    const aiDef = CIVS[cid];
    // Found city with settler
    for (const u of g.units.filter((x) => x.owner === cid && x.type === "settler")) {
      const tooClose = g.cities.some((c) => hexDist(c.q, c.r, u.q, u.r) <= 3);
      const here = g.tiles[idx(u.q, u.r)];
      const hereNatural = !tooClose && !TERRAINS[here.terrain].water && !here.naturalWonder ? aiNaturalSettlerScore(g, cid, u.q, u.r) : 0;
      const seekNatural = !tooClose && hereNatural > 0 && hereNatural < 2.5 && (!here.owner || here.owner === cid)
        && neighbors(u.q, u.r).some(([nq, nr]) => {
          const t = g.tiles[idx(nq, nr)];
          return canEnterTile(u, t, g) && !TERRAINS[t.terrain].water && !t.naturalWonder && (!t.owner || t.owner === cid)
            && !g.units.some((o) => o.q === nq && o.r === nr) && !g.cities.some((c) => hexDist(c.q, c.r, nq, nr) <= 3)
            && aiNaturalSettlerScore(g, cid, nq, nr) > hereNatural;
        });
      if (!tooClose && !seekNatural && !TERRAINS[here.terrain].water && (!here.owner || here.owner === cid) && !here.naturalWonder) foundCity(g, cid, u.q, u.r, u.id);
      else {
        const steps = neighbors(u.q, u.r).filter(([nq, nr]) => {
          const t = g.tiles[idx(nq, nr)];
          return canEnterTile(u, t, g) && (!TERRAINS[t.terrain].water || TERRAINS[here.terrain].water)
            && !g.units.some((o) => o.q === nq && o.r === nr) && !g.cities.some((c) => c.q === nq && c.r === nr)
            && (!t.owner || t.owner === cid);
        });
        const score = ([nq, nr]: [number, number]) => Math.min(4, ...g.cities.map((c) => hexDist(c.q, c.r, nq, nr))) + (TERRAINS[g.tiles[idx(nq, nr)].terrain].water ? -1 : 0) + Math.random() * 0.4 + aiNaturalSettlerScore(g, cid, nq, nr) - (g.tiles[idx(nq, nr)].naturalWonder ? 3 : 0);
        steps.sort((a, b) => score(b) - score(a));
        let improving = steps;
        if (seekNatural) {
          improving = steps.filter(([nq, nr]) => {
            const t = g.tiles[idx(nq, nr)];
            return !TERRAINS[t.terrain].water && !t.naturalWonder && !g.cities.some((c) => hexDist(c.q, c.r, nq, nr) <= 3)
              && aiNaturalSettlerScore(g, cid, nq, nr) > hereNatural;
          });
        }
        if (improving.length) {
          [u.q, u.r] = improving[0];
          const t = g.tiles[idx(u.q, u.r)];
          if (t.poi === "ruin" || t.poi === "atlantis") triggerPoi(g, u, t);
        }
      }
    }
    // AI great people walk toward a friendly city or army and merge
    for (const gp of g.units.filter((x) => x.owner === cid && x.type === "great_person")) {
      const p = GREAT_PEOPLE[gp.greatPersonId ?? ""];
      if (!p) continue;
      for (let step = 0; step <= 3; step++) {
        const army = p.canMergeArmy ? g.units.find((x) => x.owner === cid && isMilitary(x) && !x.mergedGreatPeople?.length && hexDist(gp.q, gp.r, x.q, x.r) <= 1) : undefined;
        if (army && fuseGreatPerson(g, gp.id, "army", army.id)) break;
        const city = g.cities.find((c) => c.owner === cid && hexDist(gp.q, gp.r, c.q, c.r) <= 1);
        if (city && fuseGreatPerson(g, gp.id, "city", city.id)) break;
        if (step === 3) break;
        const targets: { q: number; r: number }[] = g.cities.filter((c) => c.owner === cid);
        if (!targets.length) break;
        const target = [...targets].sort((a, b) => hexDist(gp.q, gp.r, a.q, a.r) - hexDist(gp.q, gp.r, b.q, b.r))[0];
        const options = neighbors(gp.q, gp.r).filter(([q, r]) => canEnterTile(gp, g.tiles[idx(q, r)], g) && !g.units.some((o) => o.q === q && o.r === r)
          && !g.cities.some((c) => c.q === q && c.r === r && c.owner !== cid));
        options.sort((a, b) => hexDist(a[0], a[1], target.q, target.r) - hexDist(b[0], b[1], target.q, target.r));
        if (!options.length) break;
        [gp.q, gp.r] = options[0];
      }
    }
    {
      const gross = g.cities.filter((x) => x.owner === cid).reduce((a, x) => a + cityYields(x, g.tiles, ai).gold, 0) + computeTradeRoutes(g, cid).totalGold;
      const net = gross - civBuildingUpkeep(g, cid) - militaryUpkeep(g, cid).total;
      if (net < 0 && ai.gold < 40) {
        for (const c of g.cities.filter((x) => x.owner === cid)) {
          if (c.prod?.kind === "bldg") {
            const b = BUILDINGS[c.prod.id];
            if (b && buildingUpkeep(b) > 0 && (b.gold ?? 0) <= buildingUpkeep(b) && !((b.hygiene ?? 0) > 0 && c.pop >= cityHygiene(c))) {
              const fiscal = Object.values(BUILDINGS).find((x) => !x.wonder && (!x.civ || x.civ === cid) && (!x.tech || ai.techs.includes(x.tech))
                && (!x.coastal || isCityCoastal(c, g.tiles)) && !buildingRequirementIssue(c, x, g.tiles, ai) && !c.buildings.includes(x.id) && (x.gold ?? 0) > buildingUpkeep(x));
              if (fiscal) c.prod = { kind: "bldg", id: fiscal.id, progress: Math.min(c.prod.progress, effectiveProdCost("bldg", fiscal.id, ai, c) - 1), cost: effectiveProdCost("bldg", fiscal.id, ai, c) };
              else {
                c.prod = null;
                ai.gold += Math.max(5, Math.ceil(-net));
              }
            }
          }
        }
      }
    }
    for (const c of g.cities.filter((x) => x.owner === cid && !x.prod)) {
      const myUnits = g.units.filter((u) => u.owner === cid && !UNITS[u.type].civil).length;
      const up = militaryUpkeep(g, cid);
      const income = g.cities.filter((x) => x.owner === cid).reduce((a, x) => a + cityYields(x, g.tiles, ai).gold, 0) + computeTradeRoutes(g, cid).totalGold - civBuildingUpkeep(g, cid);
      const queuedMilitary = g.cities.filter((x) => x.owner === cid && x.prod?.kind === "unit" && !UNITS[x.prod.id].civil).length;
      const diffB = aiDifficultyBonus(g);
      const atWar = CIV_IDS.some((o) => o !== cid && ai.diplo[o]?.status === "war");
      const desiredArmy = Math.max(1, Math.round(up.cap * (atWar ? 1.15 : 0.95)));
      const aiUnitCost = (id: string) => Math.max(1, Math.round(effectiveProdCost("unit", id, ai) * diffB.unitCost));
      const canRecruit = myUnits + queuedMilitary < desiredArmy && (ai.gold >= 20 || up.total < income);
      const hygieneBuilding = c.pop >= cityHygiene(c) - 1 ? Object.values(BUILDINGS).find((b) => (b.hygiene ?? 0) > 0 && !buildingRequirementIssue(c, b, g.tiles, ai) && !b.wonder && (!b.civ || b.civ === cid) && (!b.tech || ai.techs.includes(b.tech)) && !c.buildings.includes(b.id)) : undefined;
      const wonder = myUnits >= 1 && c.isCapital ? Object.values(BUILDINGS).find((b) => b.wonder && b.wonder !== "victory" && (!b.civ || b.civ === cid)
        && (!b.tech || ai.techs.includes(b.tech)) && (b.era ?? 1) <= getCivEra(ai)
        && (b.wonder !== "national" || (b.era === getCivEra(ai) && !g.cities.some((o) => o.owner === cid && o.buildings.includes(b.id))))
        && (b.wonder !== "world" || !g.worldWondersBuilt[b.id]) && (!b.coastal || isCityCoastal(c, g.tiles)) && !c.buildings.includes(b.id)) : undefined;
      const aiNet = income - up.total;
      const queuedUpkeep = g.cities.filter((x) => x.owner === cid && x.prod?.kind === "bldg").reduce((a, x) => a + buildingUpkeep(BUILDINGS[x.prod!.id]), 0);
      const strained = (aiNet - queuedUpkeep < 0 && ai.gold < 150) || (ai.gold < 15 && aiNet - queuedUpkeep <= 0);
      const fiscalBuilding = Object.values(BUILDINGS).find((x) => !x.wonder && (!x.civ || x.civ === cid) && (!x.tech || ai.techs.includes(x.tech))
        && (!x.coastal || isCityCoastal(c, g.tiles)) && !buildingRequirementIssue(c, x, g.tiles, ai) && !c.buildings.includes(x.id) && (x.gold ?? 0) > buildingUpkeep(x));
      const needsGarrison = !c.isCapital && !hasFortifiedGarrison(g, c) && !g.units.some((u) => u.owner === cid && u.q === c.q && u.r === c.r && isMilitary(u));
      const aiBestUnit = () => {
          const cands = Object.values(UNITS).filter((u) => u.atk > 0 && !u.naval && (!u.civ || u.civ === cid) && canCivBuildUnit(ai, u.id, g));
          if (cands.length === 0) return "warrior";
          cands.sort((a, b) => (b.atk * 2 + b.def + (b.civ === cid ? 3 : 0)) - (a.atk * 2 + a.def + (a.civ === cid ? 3 : 0)));
          return cands[0].id;
        };
      if (needsGarrison && cityLoyalty(c) <= 70) {
        const uid = aiBestUnit();
        c.prod = { kind: "unit", id: uid, progress: 0, cost: aiUnitCost(uid) };
      } else if (strained && !(hygieneBuilding && c.pop > cityHygiene(c))) {
        if (fiscalBuilding) c.prod = { kind: "bldg", id: fiscalBuilding.id, progress: 0, cost: effectiveProdCost("bldg", fiscalBuilding.id, ai, c) };
        else if (needsGarrison) { const uid = aiBestUnit(); c.prod = { kind: "unit", id: uid, progress: 0, cost: aiUnitCost(uid) }; }
        else c.prod = { kind: "project", id: "project_fair", progress: 0, cost: projectCost("project_fair", ai) };
      } else if (hygieneBuilding) {
        c.prod = { kind: "bldg", id: hygieneBuilding.id, progress: 0, cost: effectiveProdCost("bldg", hygieneBuilding.id, ai, c) };
      } else if (g.wrapX && !g.circumnavigation && ai.techs.includes("shipbuilding") && isCityCoastal(c, g.tiles)
        && (g.cities.filter((x) => x.owner === cid).length >= 2 || g.turn >= 45)
        && !g.units.some((u) => u.owner === cid && UNITS[u.type]?.naval) && Math.random() < 0.45) {
        const navCands = Object.values(UNITS).filter((u) => u.naval && (!u.civ || u.civ === cid) && canCivBuildUnit(ai, u.id, g)).sort((a, b) => b.mov - a.mov || a.cost - b.cost);
        if (navCands.length > 0) c.prod = { kind: "unit", id: navCands[0].id, progress: 0, cost: aiUnitCost(navCands[0].id) };
      } else if (!c.buildings.includes("monument") && BUILDINGS.monument && !buildingRequirementIssue(c, BUILDINGS.monument, g.tiles, ai)) {
        c.prod = { kind: "bldg", id: "monument", progress: 0, cost: effectiveProdCost("bldg", "monument", ai, c) };
      } else if (cityMood(c, g.tiles, g).kind === "unhappy" && Object.values(BUILDINGS).some((b) => !b.wonder && (CULTURE_BUILDINGS[b.id] ?? 0) > 0 && (!b.civ || b.civ === cid) && (!b.tech || ai.techs.includes(b.tech)) && !buildingRequirementIssue(c, b, g.tiles, ai) && !c.buildings.includes(b.id))) {
        const cb = Object.values(BUILDINGS).find((b) => !b.wonder && (CULTURE_BUILDINGS[b.id] ?? 0) > 0 && (!b.civ || b.civ === cid) && (!b.tech || ai.techs.includes(b.tech)) && !buildingRequirementIssue(c, b, g.tiles, ai) && !c.buildings.includes(b.id))!;
        c.prod = { kind: "bldg", id: cb.id, progress: 0, cost: effectiveProdCost("bldg", cb.id, ai, c) };
      } else if (atWar && canRecruit) {
        const uid = aiBestUnit();
        c.prod = { kind: "unit", id: uid, progress: 0, cost: aiUnitCost(uid) };
      } else if (c.pop >= 2 && g.cities.filter((x) => x.owner === cid).length < diffB.maxCities && !g.units.some((x) => x.owner === cid && x.type === "settler") && !g.cities.some((x) => x.owner === cid && x.prod?.kind === "unit" && x.prod.id === "settler")) {
        c.prod = { kind: "unit", id: "settler", progress: 0, cost: Math.max(1, Math.round(30 * (ai.pace ?? NORMAL_PACE) * diffB.unitCost)) };
      } else if (!c.buildings.includes("granary") && ai.techs.includes("agriculture")) {
        c.prod = { kind: "bldg", id: "granary", progress: 0, cost: effectiveProdCost("bldg", "granary", ai, c) };
      } else if (!c.buildings.includes("library") && ai.techs.includes("writing")) {
        c.prod = { kind: "bldg", id: "library", progress: 0, cost: effectiveProdCost("bldg", "library", ai, c) };
      } else if (wonder && (g.turn % 3 === 0)) {
        c.prod = { kind: "bldg", id: wonder.id, progress: 0, cost: effectiveProdCost("bldg", wonder.id, ai, c) };
      } else if (canRecruit) {
        const uid = aiBestUnit();
        c.prod = { kind: "unit", id: uid, progress: 0, cost: aiUnitCost(uid) };
      } else {
        const options = Object.values(BUILDINGS).filter((x) => !x.wonder && (!x.civ || x.civ === cid) && (!x.tech || ai.techs.includes(x.tech)) && !buildingRequirementIssue(c, x, g.tiles, ai) && !c.buildings.includes(x.id));
        const oldOptions = options.filter((x) => !x.v11);
        const newOptions = options.filter((x) => x.v11);
        const b = newOptions.length > 0 && (oldOptions.length === 0 || (g.turn + c.buildings.length) % 2 === 0)
          ? newOptions[(g.turn + c.q + c.r) % newOptions.length]
          : oldOptions[0];
        if (b) c.prod = { kind: "bldg", id: b.id, progress: 0, cost: effectiveProdCost("bldg", b.id, ai, c) };
        else {
          const projectId = !c.isCapital && cityLoyalty(c) < 70 ? "project_games" : aiNet <= 2 || ai.gold < 100 ? "project_fair" : ai.currentTech ? "project_science" : "project_drills";
          c.prod = { kind: "project", id: projectId, progress: 0, cost: projectCost(projectId, ai) };
        }
      }
    }
    // Diplomatic evaluation vs player
    const rel = g.civs[g.playerCiv].diplo[cid];
    if (rel.met && rel.status !== "war") {
      const troopsNear = g.units.filter((u) => u.owner === g.playerCiv && !UNITS[u.type].civil &&
        g.cities.some((c) => c.owner === cid && hexDist(c.q, c.r, u.q, u.r) <= 3)).length;
      if (troopsNear >= 2) {
        rel.tension = Math.min(100, rel.tension + 15);
        if (!rel.grievances.includes("Troupes massées près de leurs frontières")) rel.grievances.push("Troupes massées près de leurs frontières");
      }
      if (aiDef.personality === "aggressive" && g.turn > 8) rel.tension = Math.min(100, rel.tension + 1);
      if (rel.tension >= 45 && rel.status === "peace") rel.status = "tense";
      const warThreshold = aiDef.personality === "aggressive" ? 55 : aiDef.personality === "expansionist" ? 75 : 90;
      if (rel.tension >= warThreshold && !hasTreaty(g, cid, g.playerCiv, "non_aggression")) {
        declareWarWithConsequences(g, cid, g.playerCiv);
        const reason = rel.grievances[0] ?? (aiDef.personality === "aggressive"
          ? "Leur tempérament belliqueux les pousse à envahir vos terres !"
          : "Leurs ambitions territoriales se heurtent à votre expansion.");
        g.warAlert = { civId: cid, leaderName: aiDef.leaders.find((l) => l.id === ai.leaderId)?.name ?? aiDef.name, reason };
        g.log.unshift(`🔥 GUERRE ! ${aiDef.name} vous déclare la guerre : ${reason}`);
      }
    }
    manageAIGarrisons(g, cid);
    // Ère 1 : un soldat libre escorte un Colon ou un Ouvrier isolé. En fin de partie, les soldats proches des Barbares vont les combattre.
    if (barbariansActive(g)) {
      const civilians = g.units.filter((x) => x.owner === cid && (x.type === "settler" || x.type === "worker") && civilianUnescorted(g, x));
      const threatened = isInvasion(g) || worldEra(g) < 2;
      if (threatened) {
        for (const u of g.units.filter((x) => x.owner === cid && isMilitary(x) && !UNITS[x.type].naval && !x.fortified && x.aiGarrisonTurn !== g.turn)) {
          let target: Unit | undefined;
          let best = worldEra(g) < 2 ? 5 : 7;
          const pool = worldEra(g) < 2 ? civilians : g.units.filter((x) => x.owner === "barbarian");
          for (const c of pool) {
            const d = hexDist(u.q, u.r, c.q, c.r);
            if (d > 1 && d < best) { best = d; target = c; }
          }
          if (!target && worldEra(g) < 2) continue;
          if (!target) {
            const city = g.cities.filter((c) => c.owner === cid).sort((a, b) => hexDist(u.q, u.r, a.q, a.r) - hexDist(u.q, u.r, b.q, b.r))[0];
            if (!city || hexDist(u.q, u.r, city.q, city.r) <= 1) continue;
            target = { q: city.q, r: city.r } as Unit;
          }
          const tg = target;
          const step = neighbors(u.q, u.r).filter(([nq, nr]) => {
            const t = g.tiles[idx(nq, nr)];
            return canEnterTile(u, t, g) && !TERRAINS[t.terrain].water && canPassUnits(g, u, nq, nr) && !g.cities.some((c) => c.q === nq && c.r === nr && c.owner !== cid);
          }).sort((a, b) => hexDist(a[0], a[1], tg.q, tg.r) - hexDist(b[0], b[1], tg.q, tg.r))[0];
          if (step && hexDist(step[0], step[1], tg.q, tg.r) < hexDist(u.q, u.r, tg.q, tg.r)) {
            const prevQ = u.q;
            u.q = step[0]; u.r = step[1];
            recordUnitMove(g, u, prevQ, u.q);
            u.aiGarrisonTurn = g.turn;
          }
        }
      }
    }
    // AI naval exploration & circumnavigation (v12.19)
    for (const u of g.units.filter((x) => x.owner === cid && UNITS[x.type]?.naval)) {
      if (!u.aiNavDir) u.aiNavDir = Math.random() < 0.5 ? 1 : -1;
      const steps = Math.max(1, Math.round(u.maxMoves));
      for (let st = 0; st < steps; st++) {
        const curIdx = idx(u.q, u.r);
        const nbs = neighbors(u.q, u.r).filter(([nq, nr]) => {
          const nt = g.tiles[idx(nq, nr)];
          return canEnterTile(u, nt, g) && canPassUnits(g, u, nq, nr) && !g.cities.some((c) => c.q === nq && c.r === nr && c.owner !== cid);
        });
        if (!nbs.length) break;
        const dir = u.aiNavDir;
        const scoreNb = ([nq, nr]: [number, number]) => {
          const ni = idx(nq, nr);
          const dq = wrappedDeltaQ(u.q, nq, !!g.wrapX, g.w);
          let sc = dq * dir * 4;
          if (ni === u.aiPrevTile) sc -= 3.5;
          if (g.tiles[ni].poi === "wreck") sc += 2.5;
          if (nr <= 1 || nr >= g.h - 2) sc -= 1.2;
          return sc + Math.random() * 0.6;
        };
        nbs.sort((a, b) => scoreNb(b) - scoreNb(a));
        const pick = nbs[0];
        const prevQ = u.q;
        const dqStep = wrappedDeltaQ(prevQ, pick[0], !!g.wrapX, g.w);
        if (dqStep * dir <= 0 && Math.random() < 0.12) u.aiNavDir = (dir === 1 ? -1 : 1);
        u.aiPrevTile = curIdx;
        u.q = pick[0]; u.r = pick[1];
        recordUnitMove(g, u, prevQ, u.q);
        const aiPoi = g.tiles[idx(u.q, u.r)].poi;
        if (aiPoi === "wreck") triggerPoi(g, u, g.tiles[idx(u.q, u.r)]);
      }
    }
    // AI military movement / combat
    const atWarWithPlayer = g.civs[g.playerCiv].diplo[cid].status === "war";
    for (const u of g.units.filter((x) => x.owner === cid && !UNITS[x.type].civil && !UNITS[x.type].naval)) {
      if (u.aiGarrisonTurn === g.turn) continue;
      const targets = g.units.filter((t) => t.owner !== cid && (t.owner !== g.playerCiv || atWarWithPlayer));
      const adjEnemy = targets.find((t) => hexDist(u.q, u.r, t.q, t.r) <= UNITS[u.type].range);
      if (adjEnemy) {
        const atkS = unitStats(u, g).atk;
        const defS = unitStats(adjEnemy, g).def;
        const dmg = Math.max(2, Math.round(atkS * 1.6 - defS * 0.6));
        adjEnemy.hp -= dmg;
        if (adjEnemy.plannedPath?.length) cancelPlannedPath(g, adjEnemy, "unité attaquée");
        const destroyed = adjEnemy.hp <= 0;
        if (adjEnemy.owner === g.playerCiv) {
          g.attackAlerts.push({
            attackerCiv: cid, attackerName: UNITS[u.type].name,
            targetName: UNITS[adjEnemy.type].name, targetKind: "unit",
            dmg, destroyed, q: adjEnemy.q, r: adjEnemy.r,
          });
          g.log.unshift(`🚨 ${CIVS[cid].name} (${UNITS[u.type].name}) attaque votre ${UNITS[adjEnemy.type].name} (-${dmg} PV${destroyed ? ", DÉTRUITE" : ""}) !`);
        }
        if (destroyed) g.units = g.units.filter((x) => x.id !== adjEnemy.id);
        continue;
      }
      if (u.fortified) continue;
      if (cid === "vandals") {
        const otherCity = g.cities.find((c) => c.owner !== cid && c.owner !== g.playerCiv && ai.diplo[c.owner].status === "war" && hexDist(u.q, u.r, c.q, c.r) <= 1);
        if (otherCity) {
          otherCity.hp -= Math.max(2, Math.round(unitStats(u, g).atk * 1.5 - cityYields(otherCity, g.tiles, g.civs[otherCity.owner]).def * 0.45));
          if (otherCity.hp <= 0) transferCity(g, otherCity, cid);
          continue;
        }
      }
      if (atWarWithPlayer) {
        const adjCity = g.cities.find((c) => c.owner === g.playerCiv && hexDist(u.q, u.r, c.q, c.r) <= UNITS[u.type].range);
        if (adjCity) {
          const atkS = unitStats(u, g).atk;
          const cDef = cityYields(adjCity, g.tiles, g.civs[g.playerCiv]).def;
          const dmg = Math.max(2, Math.round(atkS * 1.5 - cDef * 0.45));
          adjCity.hp -= dmg;
          const captured = adjCity.hp <= 0;
          if (captured) {
            adjCity.owner = cid; adjCity.hp = 10; adjCity.founderHygiene = fb(g.civs[cid], "hygiene");
            for (const oti of adjCity.ownedTiles) g.tiles[oti].owner = cid;
            g.tiles[idx(adjCity.q, adjCity.r)].owner = cid;
          }
          g.attackAlerts.push({
            attackerCiv: cid, attackerName: UNITS[u.type].name,
            targetName: adjCity.name, targetKind: "city",
            dmg, destroyed: captured, q: adjCity.q, r: adjCity.r,
          });
          g.log.unshift(`🚨 ${CIVS[cid].name} assiège ${adjCity.name} (-${dmg} PV${captured ? ", CAPTURÉE !" : ""}) !`);
          continue;
        }
      }
      const nbs = neighbors(u.q, u.r).filter(([nq, nr]) => {
        const t = g.tiles[idx(nq, nr)];
        return canEnterTile(u, t, g) && (!TERRAINS[t.terrain].water || atWarWithPlayer || TERRAINS[g.tiles[idx(u.q, u.r)].terrain].water || Math.random() < 0.08)
          && canPassUnits(g, u, nq, nr) && !g.cities.some((c) => c.q === nq && c.r === nr && c.owner !== cid);
      });
      if (nbs.length > 0) {
        let pick = nbs[Math.floor(Math.random() * nbs.length)];
        if (atWarWithPlayer) {
          const pCity = g.cities.find((c) => c.owner === g.playerCiv);
          if (pCity) pick = [...nbs].sort((a, b) => hexDist(a[0], a[1], pCity.q, pCity.r) - hexDist(b[0], b[1], pCity.q, pCity.r))[0];
        }
        const prevQ = u.q;
        u.q = pick[0]; u.r = pick[1];
        recordUnitMove(g, u, prevQ, u.q);
        const aiPoi = g.tiles[idx(u.q, u.r)].poi;
        if (aiPoi === "ruin" || aiPoi === "atlantis") triggerPoi(g, u, g.tiles[idx(u.q, u.r)]);
      }
    }
  }

  // 3b. Barbarian camps spawn & patrol/attack
  const barbUnits = g.units.filter((u) => u.owner === "barbarian");
  const earlyBarb = worldEra(g) < 2 && !darkTurn && !isInvasion(g);
  const barbCap = gameBarbCap(g, isInvasion(g) ? INVASION_BARB_CAP : darkTurn ? ERA1_DARK_AGE_BARB_CAP : earlyBarb ? EARLY_BARB_CAP : NORMAL_BARB_CAP, earlyBarb ? 3 : 4);
  if (worldEra(g) < 2 && g.turn >= barbarianGrace(g) && (earlyBarb ? g.turn % barbSpawnInterval(g, 15) === 3 % barbSpawnInterval(g, 15) : g.turn % 15 === 3) && barbUnits.length < barbCap) {
    let campSpawns = 0;
    const camps = g.tiles.filter((t) => t.poi === "barb_camp");
    for (let i = camps.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [camps[i], camps[j]] = [camps[j], camps[i]];
    }
    for (const camp of camps) {
      if (g.units.filter((u) => u.owner === "barbarian").length >= barbCap) break;
      const spot = neighbors(camp.q, camp.r).find(([nq, nr]) => {
        const td = TERRAINS[g.tiles[idx(nq, nr)].terrain];
        return !td.water && !td.impassable && !g.units.some((u) => u.q === nq && u.r === nr) && !g.cities.some((c) => c.q === nq && c.r === nr);
      });
      if (spot) {
        campSpawns++;
        g.units.push({ id: nextId("b"), type: "barb_warrior", owner: "barbarian", q: spot[0], r: spot[1], hp: 10, maxHp: 10, moves: 1, maxMoves: 1, atkBonus: 0, kills: 0, ruinsFound: 0, loyalty: 100 });
      }
    }
  }
  if (worldEra(g) < 2 && g.turn >= barbarianGrace(g)) {
    if (earlyBarb) {
      if (gameSpeed(g) === "fast" ? g.turn % 3 !== 0 : g.turn % 2 === 0) spawnDarkAgeHorde(g, true);
    } else if (g.turn % barbSpawnInterval(g, 2) === 0) spawnDarkAgeHorde(g);
  }
  const barbSiegeDamage = new Map<string, number>();
  let eliteOccupied: Set<number> | null = null;
  for (const bu of g.units.filter((u) => u.owner === "barbarian")) {
    if (bu.owner !== "barbarian" || bu.rebelTurn === g.turn) continue;
    const siege = g.cities.find((c) => hexDist(bu.q, bu.r, c.q, c.r) <= 1);
    if (siege && g.turn >= 8) {
      const rawDmg = Math.max(3, Math.round(unitStats(bu, g).atk * 1.5 - cityYields(siege, g.tiles, g.civs[siege.owner]).def * 0.35));
      const siegeLimit = isEliteBarbarian(bu) ? 14 : worldEra(g) === 1 ? (g.turn < turnSpan(g, 30) ? 3 : 4) : g.turn < 30 ? 6 : 9;
      const dmg = Math.min(rawDmg, Math.max(0, siegeLimit - (barbSiegeDamage.get(siege.id) ?? 0)));
      if (dmg === 0) continue;
      barbSiegeDamage.set(siege.id, (barbSiegeDamage.get(siege.id) ?? 0) + dmg);
      const victim = siege.owner;
      siege.hp -= dmg;
      const captured = siege.hp <= 0;
      if (victim === g.playerCiv) {
        g.attackAlerts.push({ attackerCiv: "barbarian", attackerName: UNITS[bu.type].name, targetName: siege.name, targetKind: "city", dmg, destroyed: captured, q: siege.q, r: siege.r });
      }
      if (captured) {
        transferCity(g, siege, "vandals");
        const v = g.civs.vandals;
        if (!v.alive) {
          v.alive = true;
          v.techs = [...g.civs[victim].techs];
          v.currentTech = nextResearch(v)?.id ?? null;
          v.spec = "war";
          // Les Vandales héritent des ères sans remporter rétroactivement la course d'ère.
          for (let e = 2; e <= getCivEra(v); e++) if (!(g.eraRace[e] ?? []).includes("vandals")) g.eraRace = { ...g.eraRace, [e]: [...(g.eraRace[e] ?? []), "vandals"] };
          siege.isCapital = true;
          for (const other of g.units) {
            if (other.owner === "barbarian" && (other.id === bu.id || hexDist(other.q, other.r, siege.q, siege.r) <= 8)) {
              other.owner = "vandals"; if (!isEliteBarbarian(other) || worldEra(g) < 4) convertUnitPreservingHealth(other, vandalUnitForEra(g));
            }
          }
          for (const cid of CIV_IDS) {
            v.diplo[cid] = { met: cid === victim || cid === g.playerCiv, status: cid === victim ? "war" : "peace", tension: cid === victim ? 100 : 35, grievances: cid === victim ? ["Conquête barbare"] : [] };
            g.civs[cid].diplo.vandals = { met: cid === victim || cid === g.playerCiv, status: cid === victim ? "war" : "peace", tension: cid === victim ? 100 : 35, grievances: cid === victim ? ["Conquête barbare"] : [] };
          }
          g.discovery = { title: "⚔ Naissance du Royaume Vandale", body: `Après la prise de ${siege.name}, les Barbares fondent le Royaume Vandale, dirigé par Genséric. Cette nouvelle civilisation est agressive.` };
          g.log.unshift(`⚔ Les Barbares prennent ${siege.name} et fondent le Royaume Vandale (Genséric) !`);
          if (victim === g.playerCiv) g.warAlert = { civId: "vandals", leaderName: "Genséric", reason: `Les Barbares ont capturé ${siege.name} et fondé le Royaume Vandale.` };
          syncEraRace(g);
        } else {
          if (isEliteBarbarian(bu)) {
            for (const other of g.units) {
              if (other.owner === "barbarian" && isEliteBarbarian(other) && (other.id === bu.id || hexDist(other.q, other.r, siege.q, siege.r) <= 2)) other.owner = "vandals";
            }
          }
          g.log.unshift(`⚔ Le Royaume Vandale s'empare de ${siege.name}.`);
        }
      }
      continue;
    }
    if (captureCivilian(g, bu)) continue;
    const adj = g.turn <= 2 ? undefined : g.units.find((t) => t.owner !== "barbarian" && hexDist(bu.q, bu.r, t.q, t.r) <= 1 && !(g.turn <= 4 && t.type === "settler"));
    if (adj) {
      const dmg = Math.max(2, Math.round(unitStats(bu, g).atk * 1.5 - unitStats(adj, g).def * 0.6));
      adj.hp -= dmg;
      if (adj.plannedPath?.length) cancelPlannedPath(g, adj, "unité attaquée");
      const destroyed = adj.hp <= 0;
      if (adj.owner === g.playerCiv) {
        g.attackAlerts.push({ attackerCiv: "barbarian", attackerName: UNITS[bu.type].name, targetName: UNITS[adj.type].name, targetKind: "unit", dmg, destroyed, q: adj.q, r: adj.r });
        g.log.unshift(`💀 Un ${UNITS[bu.type].name} attaque votre ${UNITS[adj.type].name} (-${dmg} PV${destroyed ? ", DÉTRUITE" : ""}) !`);
      }
      if (destroyed) g.units = g.units.filter((x) => x.id !== adj.id);
      continue;
    }
    if (isEliteBarbarian(bu)) {
      if (!eliteOccupied) {
        eliteOccupied = new Set<number>(g.units.map((u) => idx(u.q, u.r)));
        for (const c of g.cities) eliteOccupied.add(idx(c.q, c.r));
      }
      let target: { q: number; r: number } | undefined;
      let best = 11;
      for (const c of g.cities) {
        if (c.owner === "vandals") continue;
        const d = hexDist(bu.q, bu.r, c.q, c.r);
        if (d < best) { best = d; target = c; }
      }
      for (const o of g.units) {
        if (o.owner === "barbarian" || o.owner === "vandals") continue;
        const d = hexDist(bu.q, bu.r, o.q, o.r);
        if (d <= 3 && d < best) { best = d; target = o; }
      }
      // Une partie des hordes avance plus lentement, ce qui laisse le temps d'organiser la défense.
      const aggressive = (Number(bu.id.split("_").pop()) || 0) % 2 === 0;
      const steps = aggressive ? UNITS[bu.type].mov : 1;
      for (let step = 0; step < steps; step++) {
        const options = neighbors(bu.q, bu.r).filter(([nq, nr]) => {
          const i = idx(nq, nr), td = TERRAINS[g.tiles[i].terrain];
          return !td.water && !td.impassable && !eliteOccupied!.has(i) && !isAtlantis(nq, nr, g);
        });
        if (!options.length) break;
        let pick = options[Math.floor(Math.random() * options.length)];
        if (target) {
          const tg = target;
          let distance = hexDist(bu.q, bu.r, tg.q, tg.r);
          let improved = false;
          for (const p of options) {
            const d = hexDist(p[0], p[1], tg.q, tg.r);
            if (d < distance) { distance = d; pick = p; improved = true; }
          }
          if (!improved && step > 0) break;
        }
        eliteOccupied.delete(idx(bu.q, bu.r));
        bu.q = pick[0]; bu.r = pick[1];
        eliteOccupied.add(idx(bu.q, bu.r));
        if (target && hexDist(bu.q, bu.r, target.q, target.r) <= 1) break;
        if (!target) break;
      }
      continue;
    }
    const nbs = neighbors(bu.q, bu.r).filter(([nq, nr]) => {
      const td = TERRAINS[g.tiles[idx(nq, nr)].terrain];
      return !td.water && !td.impassable && !g.units.some((o) => o.q === nq && o.r === nr) && !g.cities.some((c) => c.q === nq && c.r === nr);
    });
    if (nbs.length > 0) {
      let pick = nbs[Math.floor(Math.random() * nbs.length)];
      const raider = (Number(bu.id.split("_").pop()) || 0) % 3 === 0;
      const fierce = darkTurn || worldEra(g) < 2;
      if (raider && g.turn >= 3 && (fierce ? g.turn % 2 === 0 : g.turn % 3 === 0)) {
        let target: { q: number; r: number } | undefined;
        let best = fierce ? 7 : 8;
        for (const c of g.cities) {
          const d = hexDist(bu.q, bu.r, c.q, c.r);
          if (d < best) { best = d; target = c; }
        }
        for (const o of g.units) {
          if (o.owner === "barbarian" || (g.turn <= 4 && o.type === "settler")) continue;
          const d = hexDist(bu.q, bu.r, o.q, o.r);
          if (d <= 4 && d < best) { best = d; target = o; }
        }
        if (target) {
          const tg = target;
          pick = [...nbs].sort((a, b) => hexDist(a[0], a[1], tg.q, tg.r) - hexDist(b[0], b[1], tg.q, tg.r))[0];
        }
      }
      if (eliteOccupied) eliteOccupied.delete(idx(bu.q, bu.r));
      bu.q = pick[0]; bu.r = pick[1];
      if (eliteOccupied) eliteOccupied.add(idx(bu.q, bu.r));
    }
  }

  syncGreatPeople(g);
  syncNaturalWonders(g);
  updateCityLoyalty(g);
  syncEconomy(g);
  g.fog = recomputeFog(g);
  for (const u of g.units) {
    if (!u.plannedPath?.length) continue;
    const before = prev.units.find((o) => o.id === u.id);
    if (before && (u.hp < before.hp || u.owner !== before.owner)) {
      cancelPlannedPath(g, u, "unité attaquée");
      continue;
    }
    advancePlannedPath(g, u);
  }
  for (const u of g.units) {
    if (u.exploring) advanceExploration(g, u);
  }

  // 4. Update alive flags & victory/defeat
  for (const cid of ALL_CIVS) {
    const hasCity = g.cities.some((c) => c.owner === cid);
    const hasSettler = g.units.some((u) => u.owner === cid && u.type === "settler");
    g.civs[cid].alive = hasCity || hasSettler;
  }
  syncEraRace(g);
  const pCities = g.cities.filter((c) => c.owner === g.playerCiv);
  if (!g.humanCivs && !g.civs[g.playerCiv].alive) {
    g.victory = "loss";
    g.victoryMsg = "Votre civilisation n'a plus ni ville ni Colon. L'Histoire vous oublie...";
  }

  g.fog = recomputeFog(g);
  if (!g.humanCivs?.length) discoverNaturalWonders(g);
  else discoverMultiplayerNaturalWonders(g);
  syncNaturalWonders(g);
  // Update trade victory sustained streak (v12.17)
  for (const cid of CIV_IDS) {
    if (!g.civs[cid].alive) continue;
    const st = tradeVictoryStatus(g, cid);
    g.civs[cid].tradeVictoryStreak = st.instantOk ? Math.min(st.streakNeeded + 5, (g.civs[cid].tradeVictoryStreak ?? 0) + 1) : 0;
  }
  if (!g.victory) checkVictory(g);
  checkMeetings(g);
  updateDarkAge(g, darkTurn);
  updateInvasions(g, darkTurn && !isDarkAge(g));
  updateBarbarianEra(g);
  migrateV12181(g);
  migrateV1219(g);
  updateDiplomacy(g);
  updateEspionage(g);
  updateCongress(g);
  updateCulturalInfluence(g);
  updateChoiceEvents(g);
  runAIChoiceEvents(g);
  updateCatastrophes(g);
  recordHistory(g);
  if (g.attackAlerts.length > 1) {
    const grouped: AttackAlert[] = [];
    for (const a of g.attackAlerts) {
      const same = grouped.find((p) => p.attackerCiv === a.attackerCiv && p.attackerName === a.attackerName && p.targetKind === a.targetKind && p.targetName === a.targetName && p.q === a.q && p.r === a.r);
      if (same) { same.dmg += a.dmg; same.destroyed = same.destroyed || a.destroyed; }
      else grouped.push({ ...a });
    }
    g.attackAlerts = grouped;
  }
  return g;
}


// ─── V12.7 : APERÇU DE COMBAT, SCORES, HISTORIQUE ───────────────────────────

export interface CombatModifier { fr: string; en: string; terrain?: string; building?: string; greatPerson?: string; value?: number; }

export interface CombatPreview {
  kind: "unit" | "city";
  attackerId: string;
  attackerName: string;
  targetName: string;
  attackerType: string;
  targetType?: string;
  targetOwner: FactionId;
  attackerHp: number;
  attackerMaxHp: number;
  targetHp: number;
  targetMaxHp: number;
  attack: number;
  defense: number;
  damageDealt: number;
  damageTaken: number;
  targetDestroyed: boolean;
  attackerDies: boolean;
  /** 100 si la cible est détruite par cette attaque et que l'attaquant survit, sinon 0 (combat déterministe). */
  winChance: number;
  /** Issue si l'attaquant répétait la même attaque jusqu'à la destruction d'un camp. */
  duelWin: boolean;
  attacksToDestroy: number;
  declaresWar: boolean;
  ranged: boolean;
  modifiers: CombatModifier[];
}

function combatModifiers(g: GameState, attacker: Unit, defender: Unit | null, city: City | null): CombatModifier[] {
  const out: CombatModifier[] = [];
  const xpA = unitXpBonus(attacker);
  if (xpA.atk > 0) out.push({ fr: `XP attaquant : +${xpA.atk} ATT (${xpA.xp} XP)`, en: `Attacker XP: +${xpA.atk} ATK (${xpA.xp} XP)` });
  if (attacker.atkBonus) out.push({ fr: `Bonus d'attaque de l'unité : +${attacker.atkBonus} ATT`, en: `Unit attack bonus: +${attacker.atkBonus} ATK` });
  if (attacker.owner === g.playerCiv && g.civs[g.playerCiv]?.leaderId === "brennus") out.push({ fr: "Brennus : +1 ATT en attaque", en: "Brennus: +1 ATK when attacking" });
  if (attacker.type === "catapult" && city) out.push({ fr: "Catapulte contre une ville : +3 ATT", en: "Catapult vs city: +3 ATK" });
  if (defender) {
    const tile = g.tiles[idx(defender.q, defender.r)];
    const terr = TERRAINS[tile.terrain];
    if (terr.def) out.push({
      fr: `Terrain (${terr.name}) : +${terr.def} DÉF`,
      en: `Terrain (${terr.name}) : +${terr.def} DÉF`,
      terrain: tile.terrain,
      value: terr.def,
    });
    if (tile.terrain === "hills") out.push({ fr: "Colline : bonus de défense du terrain", en: "Hill: terrain defense bonus" });
    if (tile.river || tile.terrain === "river_valley") out.push({ fr: "Rivière / vallée fluviale : aucun bonus de défense propre", en: "River / river valley: no separate defense bonus" });
    if (defender.fortified) out.push({ fr: "Défenseur fortifié : +2 DÉF", en: "Fortified defender: +2 DEF" });
    const xpD = unitXpBonus(defender);
    if (xpD.def > 0) out.push({ fr: `XP défenseur : +${xpD.def} DÉF (${xpD.xp} XP)`, en: `Defender XP: +${xpD.def} DEF (${xpD.xp} XP)` });
    if (defender.defBonus) out.push({ fr: `Bonus de défense : +${defender.defBonus} DÉF`, en: `Defense bonus: +${defender.defBonus} DEF` });
    if (UNITS[attacker.type].range > 1) out.push({ fr: "Attaque à distance : aucune riposte", en: "Ranged attack: no retaliation" });
  }
  if (city) {
    const walls = city.buildings.filter((b) => (BUILDINGS[b]?.def ?? 0) > 0);
    for (const b of walls) out.push({
      fr: `${BUILDINGS[b].name} : +${BUILDINGS[b].def} défense de ville`,
      en: `${BUILDINGS[b].name} : +${BUILDINGS[b].def} défense de ville`,
      building: b,
      value: BUILDINGS[b].def,
    });
    for (const id of city.greatPeople ?? []) {
      const p = GREAT_PEOPLE[id];
      if (p?.def) out.push({
        fr: `${p.name} : +${p.def} défense`,
        en: `${p.name} : +${p.def} défense`,
        greatPerson: id,
        value: p.def,
      });
    }
    if (g.civs[city.owner]?.techs.includes("fortification")) out.push({ fr: "Fortification : +3 défense de ville", en: "Fortification: +3 city defense" });
    out.push({ fr: `Population : +${Math.floor(city.pop / 2)} défense`, en: `Population: +${Math.floor(city.pop / 2)} defense` });
    if (UNITS[attacker.type].range > 1) out.push({ fr: "Attaque à distance : aucune riposte", en: "Ranged attack: no retaliation" });
  }
  out.push({ fr: `PV actuels : attaquant ${attacker.hp}/${attacker.maxHp}, cible ${defender ? defender.hp + "/" + defender.maxHp : city ? city.hp + "/" + city.maxHp : "?"}`, en: `Current HP: attacker ${attacker.hp}/${attacker.maxHp}, target ${defender ? defender.hp + "/" + defender.maxHp : city ? city.hp + "/" + city.maxHp : "?"}` });
  return out;
}

/** Aperçu pur (sans effet de bord) d'une attaque du joueur, avec exactement la formule de combat du jeu. */
export function previewCombat(g: GameState, attackerId: string, targetQ: number, targetR: number): CombatPreview | null {
  const attacker = g.units.find((u) => u.id === attackerId);
  if (!attacker || !inBounds(targetQ, targetR)) return null;
  const ud = UNITS[attacker.type];
  if (!ud || ud.civil) return null;
  const enemyUnit = g.units.find((u) => u.q === targetQ && u.r === targetR && u.owner !== attacker.owner);
  const enemyCity = g.cities.find((c) => c.q === targetQ && c.r === targetR && c.owner !== attacker.owner);
  if (!enemyUnit && !enemyCity) return null;
  if (hexDist(attacker.q, attacker.r, targetQ, targetR) > unitRange(attacker, g)) return null;
  const aStat = unitStats(attacker, g).atk + (attacker.owner === g.playerCiv && g.civs[g.playerCiv].leaderId === "brennus" ? 1 : 0);
  const ranged = ud.range !== 1;
  const targetOwner = enemyUnit ? enemyUnit.owner : enemyCity!.owner;
  const declaresWar = targetOwner !== "barbarian" && attacker.owner !== "barbarian"
    && g.civs[attacker.owner]?.diplo?.[targetOwner as CivId]?.status !== "war";

  if (enemyUnit) {
    const defense = unitStats(enemyUnit, g).def;
    const damageDealt = Math.max(2, Math.round(aStat * 1.7 - defense * 0.55));
    const damageTaken = !ranged && enemyUnit.hp - damageDealt > 0
      ? Math.max(1, Math.round(unitStats(enemyUnit, g).atk * 1.1 - unitStats(attacker, g).def * 0.5))
      : 0;
    const targetDestroyed = enemyUnit.hp - damageDealt <= 0;
    const attackerDies = attacker.hp - damageTaken <= 0;
    let hp = enemyUnit.hp, ahp = attacker.hp, n = 0;
    const retaliation = !ranged ? Math.max(1, Math.round(unitStats(enemyUnit, g).atk * 1.1 - unitStats(attacker, g).def * 0.5)) : 0;
    while (hp > 0 && ahp > 0 && n < 500) {
      hp -= damageDealt;
      n++;
      if (hp > 0) ahp -= retaliation;
    }
    return {
      kind: "unit", attackerId, attackerName: ud.name, targetName: UNITS[enemyUnit.type].name, attackerType: attacker.type, targetType: enemyUnit.type, targetOwner,
      attackerHp: attacker.hp, attackerMaxHp: attacker.maxHp, targetHp: enemyUnit.hp, targetMaxHp: enemyUnit.maxHp,
      attack: aStat, defense, damageDealt, damageTaken, targetDestroyed, attackerDies,
      winChance: targetDestroyed && !attackerDies ? 100 : 0,
      duelWin: hp <= 0 && ahp > 0, attacksToDestroy: n, declaresWar, ranged,
      modifiers: combatModifiers(g, attacker, enemyUnit, null),
    };
  }
  const city = enemyCity!;
  const defense = cityYields(city, g.tiles, g.civs[city.owner]).def;
  const siegeBonus = attacker.type === "catapult" ? 3 : 0;
  const damageDealt = Math.max(2, Math.round((aStat + siegeBonus) * 1.6 - defense * 0.45));
  const damageTaken = !ranged ? Math.max(1, Math.round(defense * 0.55)) : 0;
  const targetDestroyed = city.hp - damageDealt <= 0;
  const attackerDies = attacker.hp - damageTaken <= 0;
  let hp = city.hp, ahp = attacker.hp, n = 0;
  while (hp > 0 && ahp > 0 && n < 500) {
    hp -= damageDealt;
    n++;
    ahp -= damageTaken;
  }
  return {
    kind: "city", attackerId, attackerName: ud.name, targetName: city.name, attackerType: attacker.type, targetOwner,
    attackerHp: attacker.hp, attackerMaxHp: attacker.maxHp, targetHp: city.hp, targetMaxHp: city.maxHp,
    attack: aStat + siegeBonus, defense, damageDealt, damageTaken, targetDestroyed, attackerDies,
    winChance: targetDestroyed && !attackerDies ? 100 : 0,
    duelWin: hp <= 0 && ahp > 0, attacksToDestroy: n, declaresWar, ranged,
    modifiers: combatModifiers(g, attacker, null, city),
  };
}

/** Résout l'attaque du joueur (même formule que l'aperçu). Retourne prev si l'attaque est impossible. */
export function resolvePlayerAttack(prev: GameState, attackerId: string, q: number, r: number): GameState {
  const sel = prev.units.find((u) => u.id === attackerId);
  if (!sel || sel.owner !== prev.playerCiv || sel.moves <= 0) return prev;
  const ud = UNITS[sel.type];
  const dist = hexDist(sel.q, sel.r, q, r);
  const enemyUnit = prev.units.find((u) => u.q === q && u.r === r && u.owner !== prev.playerCiv);
  const enemyCity = prev.cities.find((c) => c.q === q && c.r === r && c.owner !== prev.playerCiv);
  if (!((enemyUnit || enemyCity) && !ud.civil && dist <= unitRange(sel, prev))) return prev;
  const g: GameState = {
    ...prev,
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((c) => ({ ...c })),
    tiles: prev.tiles.map((t) => ({ ...t })),
    civs: { ...prev.civs },
    log: [...prev.log],
  };
  const attacker = g.units.find((u) => u.id === attackerId)!;
  clearPlannedPath(attacker);
  const targetOwner = enemyUnit ? enemyUnit.owner : enemyCity!.owner;
  if (targetOwner !== "barbarian" && g.civs[g.playerCiv].diplo[targetOwner].status !== "war") {
    g.civs[g.playerCiv] = {
      ...g.civs[g.playerCiv],
      diplo: { ...g.civs[g.playerCiv].diplo, [targetOwner]: { ...g.civs[g.playerCiv].diplo[targetOwner], met: true, status: "war", tension: 100 } },
    };
    g.log.unshift(`⚔ Vous attaquez ${CIVS[targetOwner].name} — la guerre est déclarée !`);
  }
  const aStat = unitStats(attacker, g).atk + (attacker.owner === g.playerCiv && g.civs[g.playerCiv].leaderId === "brennus" ? 1 : 0);
  attacker.moves = 0;

  if (enemyUnit) {
    const defU = g.units.find((u) => u.id === enemyUnit.id)!;
    const dStat = unitStats(defU, g).def;
    const dmg = Math.max(2, Math.round(aStat * 1.7 - dStat * 0.55));
    defU.hp -= dmg;
    if (ud.range === 1 && defU.hp > 0) {
      const ret = Math.max(1, Math.round(unitStats(defU, g).atk * 1.1 - unitStats(attacker, g).def * 0.5));
      attacker.hp -= ret;
    }
    if (defU.hp <= 0) {
      g.units = g.units.filter((u) => u.id !== defU.id);
      awardKillXp(attacker, g);
      g.log.unshift(`⚔ ${ud.name} élimine ${UNITS[defU.type].name} (${factionName(defU.owner)}) !`);
      if (ud.range === 1 && !enemyCity) {
        const prevAtkQ = attacker.q; attacker.q = q; attacker.r = r; recordUnitMove(g, attacker, prevAtkQ, q);
        if (g.tiles[idx(q, r)].poi === "barb_camp") triggerPoi(g, attacker, g.tiles[idx(q, r)]);
      }
    }
    if (attacker.hp <= 0) g.units = g.units.filter((u) => u.id !== attacker.id);
  } else if (enemyCity) {
    const tgtC = g.cities.find((c) => c.id === enemyCity.id)!;
    const cDef = cityYields(tgtC, g.tiles, g.civs[tgtC.owner]).def;
    const siegeBonus = attacker.type === "catapult" ? 3 : 0;
    const dmg = Math.max(2, Math.round((aStat + siegeBonus) * 1.6 - cDef * 0.45));
    tgtC.hp -= dmg;
    if (ud.range === 1) attacker.hp -= Math.max(1, Math.round(cDef * 0.55));
    if (tgtC.hp <= 0) {
      const prevOwner = tgtC.owner;
      tgtC.owner = g.playerCiv; tgtC.hp = 10; tgtC.founderHygiene = fb(g.civs[g.playerCiv], "hygiene");
      if (fb(g.civs[g.playerCiv], "captureGold")) {
        const loot = fb(g.civs[g.playerCiv], "captureGold");
        g.civs[g.playerCiv] = { ...g.civs[g.playerCiv], gold: g.civs[g.playerCiv].gold + loot };
        g.log.unshift("🪙 Butin de " + tgtC.name + " : +" + loot + " Or.");
      }
      for (const oti of tgtC.ownedTiles) g.tiles[oti].owner = g.playerCiv;
      g.tiles[idx(tgtC.q, tgtC.r)].owner = g.playerCiv;
      if (g.civs[g.playerCiv].leaderId === "caesar") g.civs[g.playerCiv].gold += 25;
      if (g.civs[g.playerCiv].leaderId === "alex_macedon") g.civs[g.playerCiv].gold += 20;
      if (ud.range === 1) { const prevAtkQ = attacker.q; attacker.q = q; attacker.r = r; recordUnitMove(g, attacker, prevAtkQ, q); }
      g.log.unshift(`🏆 Vous capturez ${tgtC.name} !${g.civs[g.playerCiv].leaderId === "caesar" ? " (+25 Or Jules César)" : ""}`);
      pushMoment(g, "capture", `🏰 ${CIVS[g.playerCiv].name} capture ${tgtC.name} (${CIVS[prevOwner].name}).`, `🏰 ${CIVS[g.playerCiv].name} captures ${tgtC.name} (${CIVS[prevOwner].name}).`, { civ: g.playerCiv, other: prevOwner, name: tgtC.name });
    }
    if (attacker.hp <= 0) g.units = g.units.filter((u) => u.id !== attacker.id);
  }
  syncCapitals(g);
  g.fog = recomputeFog(g);
  checkMeetings(g);
  return g;
}

export interface CivScore {
  civ: CivId;
  alive: boolean;
  known: boolean;
  total: number;
  population: number;
  cities: number;
  science: number;
  army: number;
  wonders: number;
  economy: number;
  pop: number;
  techCount: number;
  armyCount: number;
  wonderCount: number;
  gold: number;
  trade: number;
  circumnavigation: number;
}

/**
 * Score d'une civilisation :
 * population ×2 + villes ×10 + technologies ×3 + unités militaires ×3
 * + Merveilles ×12 + Or/5 (arrondi) + revenu des routes commerciales ×2.
 */
export function computeScore(g: GameState, civ: CivId): CivScore {
  const cs = g.civs[civ];
  const cities = g.cities.filter((c) => c.owner === civ);
  const pop = cities.reduce((s, c) => s + c.pop, 0);
  const techCount = cs?.techs.length ?? 0;
  const armyCount = g.units.filter((u) => u.owner === civ && isMilitary(u)).length;
  const wonderCount = cities.reduce((s, c) => s + c.buildings.filter((b) => !!BUILDINGS[b]?.wonder).length, 0);
  const gold = Math.max(0, Math.floor(cs?.gold ?? 0));
  let trade = 0;
  try { trade = Math.max(0, Math.round(computeTradeRoutes(g, civ).totalGold)); } catch { trade = 0; }
  const population = pop * 2;
  const cityPts = cities.length * 10;
  const science = techCount * 3;
  const army = armyCount * 3;
  const wonders = wonderCount * 12;
  const economy = Math.round(gold / 5) + trade * 2;
  const circumnavigation = g.circumnavigation?.civ === civ ? CIRCUMNAV_SCORE_BONUS : 0;
  const viewer = g.playerCiv;
  const known = civ === viewer || civ === "vandals" || !!cs?.diplo?.[viewer]?.met || !!g.civs[viewer]?.diplo?.[civ]?.met;
  return {
    civ, alive: !!cs?.alive || cities.length > 0, known,
    total: population + cityPts + science + army + wonders + economy + circumnavigation,
    population, cities: cityPts, science, army, wonders, economy, circumnavigation,
    pop, techCount, armyCount, wonderCount, gold, trade,
  };
}

export function scoreboard(g: GameState): CivScore[] {
  return ALL_CIVS.map((c) => computeScore(g, c)).filter((s) => s.alive).sort((a, b) => b.total - a.total);
}

export interface HistoryCivSnap { score: number; pop: number; science: number; army: number; cities: number; }
export interface HistoryMoment { turn: number; kind: string; fr: string; en: string; civ?: CivId; other?: CivId; ref?: string; name?: string; era?: number; }
export interface GameHistory {
  turns: number[];
  civs: Partial<Record<CivId, HistoryCivSnap[]>>;
  moments: HistoryMoment[];
  track?: {
    cities: Record<string, CivId>;
    wonders: Record<string, CivId>;
    wars: string[];
    eras: Partial<Record<CivId, number>>;
    dark: boolean;
    invasion: boolean;
    catastrophes: number;
  };
}

export function emptyHistory(): GameHistory {
  return { turns: [], civs: {}, moments: [] };
}

export function migrateHistory(g: GameState): void {
  const h = g.history;
  if (!h || typeof h !== "object" || !Array.isArray(h.turns) || !h.civs || typeof h.civs !== "object" || !Array.isArray(h.moments)) {
    g.history = emptyHistory();
  }
}

function pushMoment(g: GameState, kind: string, fr: string, en: string, extra?: Partial<HistoryMoment>): void {
  if (!g.history || !Array.isArray(g.history.moments)) g.history = emptyHistory();
  g.history.moments.push({ turn: g.turn, kind, fr, en, ...extra });
  if (g.history.moments.length > 400) g.history.moments = g.history.moments.slice(-400);
}

/** Enregistre un instantané compact par civilisation et détecte les grands moments. */
export function recordHistory(g: GameState): void {
  migrateHistory(g);
  const h = g.history!;
  const track = h.track ?? { cities: {}, wonders: {}, wars: [], eras: {}, dark: false, invasion: false, catastrophes: 0 };
  const first = !h.track;
  const cityNow: Record<string, CivId> = {};
  for (const c of g.cities) {
    cityNow[c.id] = c.owner;
    const before = track.cities[c.id];
    if (before === undefined) {
      if (!first) pushMoment(g, "found", `🏛 ${CIVS[c.owner].name} fonde ${c.name}.`, `🏛 ${CIVS[c.owner].name} founds ${c.name}.`, { civ: c.owner, name: c.name });
    } else if (before !== c.owner) {
      const last = h.moments[h.moments.length - 1];
      if (!(last && last.kind === "capture" && last.turn === g.turn && last.fr.includes(c.name))) {
        pushMoment(g, "capture", `🏰 ${CIVS[c.owner].name} prend ${c.name} à ${CIVS[before].name}.`, `🏰 ${CIVS[c.owner].name} takes ${c.name} from ${CIVS[before].name}.`, { civ: c.owner, other: before, name: c.name });
      }
    }
  }
  for (const [id, owner] of Object.entries(track.cities)) {
    if (!(id in cityNow) && !first) pushMoment(g, "razed", `🔥 Une ville de ${CIVS[owner].name} disparaît.`, `🔥 A city of ${CIVS[owner].name} is lost.`, { civ: owner });
  }
  const wondersNow: Record<string, CivId> = {};
  for (const c of g.cities) for (const b of c.buildings) if (BUILDINGS[b]?.wonder) wondersNow[b] = c.owner;
  for (const [id, owner] of Object.entries(wondersNow)) {
    if (track.wonders[id] !== owner) pushMoment(g, "wonder", `🏺 ${CIVS[owner].name} : ${BUILDINGS[id].name}.`, `🏺 ${CIVS[owner].name}: ${BUILDINGS[id].name}.`, { civ: owner, ref: id });
  }
  const warsNow: string[] = [];
  for (let i = 0; i < ALL_CIVS.length; i++) for (let j = i + 1; j < ALL_CIVS.length; j++) {
    const a = ALL_CIVS[i], b = ALL_CIVS[j];
    if (g.civs[a]?.diplo?.[b]?.status === "war") warsNow.push(a + "|" + b);
  }
  if (!first) {
    for (const w of warsNow) if (!track.wars.includes(w)) {
      const [a, b] = w.split("|") as [CivId, CivId];
      pushMoment(g, "war", `⚔ Guerre entre ${CIVS[a].name} et ${CIVS[b].name}.`, `⚔ War between ${CIVS[a].name} and ${CIVS[b].name}.`, { civ: a, other: b });
    }
    for (const w of track.wars) if (!warsNow.includes(w)) {
      const [a, b] = w.split("|") as [CivId, CivId];
      pushMoment(g, "peace", `🕊 Paix entre ${CIVS[a].name} et ${CIVS[b].name}.`, `🕊 Peace between ${CIVS[a].name} and ${CIVS[b].name}.`, { civ: a, other: b });
    }
  }
  const eras: Partial<Record<CivId, number>> = {};
  for (const cid of ALL_CIVS) {
    const e = getCivEra(g.civs[cid]);
    eras[cid] = e;
    const prev = track.eras[cid];
    if (!first && prev !== undefined && e > prev) pushMoment(g, "era", `📜 ${CIVS[cid].name} entre dans l'ère ${ERA_NAMES[e] ?? e}.`, `📜 ${CIVS[cid].name} enters the ${ERA_NAMES[e] ?? e} era.`, { civ: cid, era: e });
  }
  const dark = isDarkAge(g);
  if (!first && dark && !track.dark) pushMoment(g, "dark", "🌑 Début d'un Âge sombre.", "🌑 A Dark Age begins.");
  if (!first && !dark && track.dark) pushMoment(g, "dark", "☀ Fin de l'Âge sombre.", "☀ The Dark Age ends.");
  const invasion = g.invasions?.status === "active";
  if (!first && invasion && !track.invasion) pushMoment(g, "invasion", "🔥 Début des Invasions Barbares.", "🔥 Barbarian Invasions begin.");
  const catCount = g.catastrophes?.history?.length ?? 0;
  if (!first && catCount > track.catastrophes) {
    for (const c of g.catastrophes!.history.slice(track.catastrophes)) {
      const def = CATASTROPHE_MAP[c.id];
      pushMoment(g, "catastrophe", `⚠ Catastrophe : ${def?.title ?? c.id} (${CIVS[c.civ]?.name ?? c.civ}).`, `⚠ Catastrophe: ${def?.title ?? c.id} (${CIVS[c.civ]?.name ?? c.civ}).`, { civ: c.civ, ref: c.id });
    }
  }
  if (h.turns[h.turns.length - 1] !== g.turn) {
    h.turns.push(g.turn);
    for (const cid of ALL_CIVS) {
      const s = computeScore(g, cid);
      (h.civs[cid] ??= []).push({ score: s.total, pop: s.pop, science: s.techCount, army: s.armyCount, cities: s.cities / 10 });
    }
    if (h.turns.length > 600) {
      h.turns = h.turns.filter((_, i) => i % 2 === 0 || i === h.turns.length - 1);
      for (const cid of ALL_CIVS) if (h.civs[cid]) h.civs[cid] = h.civs[cid]!.filter((_, i) => i % 2 === 0 || i === h.civs[cid]!.length - 1);
    }
  }
  h.track = { cities: cityNow, wonders: wondersNow, wars: warsNow, eras, dark, invasion, catastrophes: catCount };
}


// ─── V12.8 : VITESSE DE PARTIE & MAIRE ──────────────────────────────────────

export type GameSpeed = "normal" | "fast";
export type Difficulty = "easy" | "normal" | "hard" | "emperor";
export const DIFFICULTIES: Difficulty[] = ["easy", "normal", "hard", "emperor"];
export interface DifficultyBonus {
  id: Difficulty;
  nameFr: string;
  nameEn: string;
  prod: number;
  sci: number;
  gold: number;
  unitCost: number;
  extraWarriors: number;
  extraWorkers: number;
  extraSettlers: number;
  maxCities: number;
}
export const DIFFICULTY_MODS: Record<Difficulty, DifficultyBonus> = {
  easy:    { id: "easy",    nameFr: "Facile",    nameEn: "Easy",    prod: 1.00, sci: 1.00, gold: 1.00, unitCost: 1.00, extraWarriors: 0, extraWorkers: 0, extraSettlers: 0, maxCities: 4 },
  normal:  { id: "normal",  nameFr: "Normal",    nameEn: "Normal",  prod: 1.20, sci: 1.15, gold: 1.15, unitCost: 0.85, extraWarriors: 1, extraWorkers: 0, extraSettlers: 0, maxCities: 5 },
  hard:    { id: "hard",    nameFr: "Difficile", nameEn: "Hard",    prod: 1.35, sci: 1.30, gold: 1.30, unitCost: 0.75, extraWarriors: 2, extraWorkers: 1, extraSettlers: 0, maxCities: 6 },
  emperor: { id: "emperor", nameFr: "Empereur",  nameEn: "Emperor", prod: 1.50, sci: 1.45, gold: 1.45, unitCost: 0.65, extraWarriors: 2, extraWorkers: 1, extraSettlers: 1, maxCities: 7 },
};
export function gameDifficulty(g: GameState | null | undefined): Difficulty {
  const d = g?.difficulty;
  return d === "easy" || d === "hard" || d === "emperor" ? d : "normal";
}
export function aiDifficultyBonus(g: GameState | null | undefined): DifficultyBonus {
  return DIFFICULTY_MODS[gameDifficulty(g)];
}
export type MayorGoal = "growth" | "production" | "science" | "gold" | "defense" | "hygiene";

/**
 * Multiplicateur de rythme.
 * Mesure initiale (IA, Méditerranée) : les 48 techs vers le tour 260.
 * Normal est ralenti pour viser ~400 tours ; Rapide = moitié de Normal (~200).
 * Le taux de recherche dépend du coût de base, donc on agit sur le seuil effectif.
 */
export const NORMAL_PACE = 1.5;
/** Facteur appliqué uniquement au coût des technologies, pour viser ~400 tours (Normal) et ~200 (Rapide). */
export const TECH_COST_SCALE = 0.90;
export const FAST_TECH_COST_SCALE = 1.00;

export function migrateSpeed(g: GameState): void {
  if (g.speed !== "fast") g.speed = "normal";
  const pace = paceFactor(g);
  for (const cid of ALL_CIVS) if (g.civs[cid]) g.civs[cid].pace = pace;
}

export function applyGameSpeed(g: GameState, speed: GameSpeed): GameState {
  g.speed = speed === "fast" ? "fast" : "normal";
  migrateSpeed(g);
  return g;
}

export function gameSpeed(g: GameState | null | undefined): GameSpeed {
  return g?.speed === "fast" ? "fast" : "normal";
}
export function paceFactor(g: GameState | null | undefined): number {
  return gameSpeed(g) === "fast" ? NORMAL_PACE / 2 : NORMAL_PACE;
}
export function effectiveTechCost(g: GameState | null | undefined, t: TechDef | null | undefined): number {
  if (!t) return 0;
  return Math.max(1, Math.round(t.cost * paceFactor(g) * (gameSpeed(g) === "fast" ? FAST_TECH_COST_SCALE : TECH_COST_SCALE)));
}
export function scaleProdCost(g: GameState | null | undefined, cost: number): number {
  return Math.max(1, Math.round(cost * paceFactor(g)));
}
export function growthNeed(g: GameState | null | undefined, pop: number): number {
  return Math.max(1, Math.round((12 + pop * 7) * paceFactor(g)));
}
export function turnSpan(g: GameState | null | undefined, turns: number): number {
  return gameSpeed(g) === "fast" ? Math.max(1, Math.round(turns / 2)) : turns;
}
export function darkAgeDuration(g: GameState): number {
  return turnSpan(g, DARK_AGE_DURATION);
}
export function invasionDuration(g: GameState): number {
  return turnSpan(g, INVASION_DURATION);
}

export function techRequirements(t: TechDef): string[] {
  return t.requires ?? t.req ?? [];
}

export const MAYOR_GOALS: MayorGoal[] = ["growth", "production", "science", "gold", "defense", "hygiene"];

function goalWeight(goals: MayorGoal[], goal: MayorGoal): number {
  return goals.includes(goal) ? 3 : 1;
}

export function assignMayorCitizens(g: GameState, city: City): void {
  const goals = city.mayor?.goals ?? [];
  if (!goals.length) return;
  const civ = g.civs[city.owner];
  const center = idx(city.q, city.r);
  const candidates = city.ownedTiles.filter((ti) => {
    if (ti === center) return false;
    if (!g.tiles[ti]?.naturalWonder) return true;
    return cityCanWorkNaturalWonder(city, g.tiles, ti)
      && !g.cities.some((o) => o.id !== city.id && (o.ownedTiles.includes(ti) || o.workedTiles.includes(ti)));
  }).flatMap((ti) => tileCitizenCapacity(g.tiles[ti]) === 2 ? [ti, ti] : [ti]);
  const scoreTile = (ti: number) => {
    const [f, p, gold, s] = tileYields(g.tiles[ti], civ);
    return (g.tiles[ti].naturalWonder ? 20 : 0) + f * goalWeight(goals, "growth")
      + p * goalWeight(goals, "production")
      + gold * goalWeight(goals, "gold")
      + s * goalWeight(goals, "science")
      + (goals.includes("defense") ? p * 0.4 + f * 0.2 : 0)
      + (goals.includes("hygiene") ? f * 0.6 : 0);
  };
  const ranked = [...candidates].sort((a, b) => scoreTile(b) - scoreTile(a) || a - b);
  const slots = cityWorkLimit(city, g.tiles);
  const specialistScore = goalWeight(goals, "science") + goalWeight(goals, "gold");
  const chosen: number[] = [];
  for (const ti of ranked) {
    if (chosen.length >= slots) break;
    if ((goals.includes("science") || goals.includes("gold")) && !goals.includes("growth") && scoreTile(ti) < specialistScore) continue;
    chosen.push(ti);
  }
  city.workedTiles = chosen;
}

function mayorBuildingScore(b: BldgDef, goals: MayorGoal[], city: City): number {
  let s = 1;
  s += (b.food ?? 0) * goalWeight(goals, "growth") * 2;
  s += (b.prod ?? 0) * goalWeight(goals, "production") * 2;
  s += (b.sci ?? 0) * goalWeight(goals, "science") * 2;
  s += (b.gold ?? 0) * goalWeight(goals, "gold") * 2;
  s += (b.def ?? 0) * goalWeight(goals, "defense") * 2;
  s += (b.hygiene ?? 0) * goalWeight(goals, "hygiene") * 3;
  s += (b.loyaltyGain ?? 0) * goalWeight(goals, "hygiene");
  s += (b.loyaltyLoss ?? 0) * goalWeight(goals, "hygiene");
  if (b.wonder && goals.includes("production")) s += 2;
  if (city.pop >= 4 && (b.food ?? 0) > 0) s += goals.includes("growth") ? 2 : 0;
  return s;
}

function mayorCanBuild(g: GameState, city: City, b: BldgDef, civ: CivState): boolean {
  if (b.wonder === "victory") return canBuildVictoryWonder(g, city.owner, b.id, city.id);
  if (b.civ && b.civ !== city.owner) return false;
  if (b.tech && !civ.techs.includes(b.tech)) return false;
  if ((b.era ?? 1) > getCivEra(civ) && b.wonder) return false;
  if (b.coastal && !isCityCoastal(city, g.tiles)) return false;
  if (city.buildings.includes(b.id)) return false;
  if (buildingRequirementIssue(city, b, g.tiles, civ)) return false;
  if (b.wonder === "world" && g.worldWondersBuilt[b.id]) return false;
  if (b.wonder === "national" && g.cities.some((o) => o.owner === city.owner && o.buildings.includes(b.id))) return false;
  return true;
}

export function mayorManagesBuildings(city: City): boolean {
  return !!city.mayor?.goals?.length && city.mayor.manageBuildings !== false;
}

export function chooseMayorProduction(g: GameState, city: City): void {
  if (cityMood(city, g.tiles, g).kind === "unhappy") {
    const civ = g.civs[city.owner];
    const cb = Object.values(BUILDINGS).find((b) => !b.wonder && (CULTURE_BUILDINGS[b.id] ?? 0) > 0 && (!b.civ || b.civ === city.owner) && (!b.tech || civ.techs.includes(b.tech)) && (!b.coastal || isCityCoastal(city, g.tiles)) && !buildingRequirementIssue(city, b, g.tiles, civ) && !city.buildings.includes(b.id));
    if (cb) {
      city.prod = { kind: "bldg", id: cb.id, progress: 0, cost: effectiveProdCost("bldg", cb.id, civ, city) };
      return;
    }
  }
  const goals = city.mayor?.goals ?? [];
  if (!goals.length || city.prod || city.mayor?.manageBuildings === false) return;
  const civ = g.civs[city.owner];
  const buildings = Object.values(BUILDINGS).filter((b) => mayorCanBuild(g, city, b, civ));
  if (cityMood(city, g.tiles, g).kind === "unhappy") {
    const culBldg = buildings.find((b) => (CULTURE_BUILDINGS[b.id] ?? 0) > 0);
    if (culBldg) {
      city.prod = { kind: "bldg", id: culBldg.id, progress: 0, cost: effectiveProdCost("bldg", culBldg.id, civ, city) };
      return;
    }
  }
  buildings.sort((a, b) => mayorBuildingScore(b, goals, city) - mayorBuildingScore(a, goals, city));

  const myUnits = g.units.filter((u) => u.owner === city.owner && !UNITS[u.type].civil).length;
  const up = militaryUpkeep(g, city.owner);
  const income = g.cities.filter((x) => x.owner === city.owner).reduce((a, x) => a + cityYields(x, g.tiles, civ).gold, 0) + computeTradeRoutes(g, city.owner).totalGold - civBuildingUpkeep(g, city.owner);
  const queuedMilitary = g.cities.filter((x) => x.owner === city.owner && x.prod?.kind === "unit" && !UNITS[x.prod.id]?.civil).length;
  const canRecruit = myUnits + queuedMilitary < Math.max(1, up.cap) && (civ.gold >= 20 || up.total < income);
  const strained = income - up.total < 0 && civ.gold < 80;

  const setProd = (kind: "unit" | "bldg" | "project", id: string, cost: number) => {
    if (kind === "unit" && !canCivBuildUnit(civ, id, g)) {
      id = bestCivMilitaryUnit(city.owner, civ, g);
      cost = effectiveProdCost("unit", id, civ);
    }
    city.prod = { kind, id, progress: 0, cost };
    const label = kind === "unit" ? UNITS[id]?.name ?? id : kind === "bldg" ? BUILDINGS[id]?.name ?? id : (CITY_PROJECTS[id]?.name ?? id);
    g.log.unshift("🎩 " + city.name + " : le maire lance " + label + ".");
  };

  if (goals.includes("defense") && canRecruit) {
    const uid = civ.techs.includes("iron") && UNITS[CIVS[city.owner].uniqueUnit] ? CIVS[city.owner].uniqueUnit : civ.techs.includes("bronze") ? "spearman" : "warrior";
    setProd("unit", uid, effectiveProdCost("unit", uid, civ));
    return;
  }
  if (goals.includes("hygiene")) {
    const hy = buildings.find((b) => (b.hygiene ?? 0) > 0 && !b.wonder);
    if (hy) { setProd("bldg", hy.id, effectiveProdCost("bldg", hy.id, civ, city)); return; }
  }
  if (strained) {
    const fiscal = buildings.find((b) => !b.wonder && (b.gold ?? 0) > buildingUpkeep(b));
    if (fiscal) { setProd("bldg", fiscal.id, effectiveProdCost("bldg", fiscal.id, civ, city)); return; }
    setProd("project", "project_fair", projectCost("project_fair", civ));
    return;
  }
  if (goals.includes("growth") && !city.buildings.includes("granary") && civ.techs.includes("agriculture")) {
    const granary = BUILDINGS.granary;
    if (granary && mayorCanBuild(g, city, granary, civ)) { setProd("bldg", "granary", effectiveProdCost("bldg", "granary", civ, city)); return; }
  }
  const best = buildings[0];
  if (best) { setProd("bldg", best.id, effectiveProdCost("bldg", best.id, civ, city)); return; }
  if (canRecruit && goals.includes("defense")) {
    setProd("unit", "warrior", effectiveProdCost("unit", "warrior", civ));
    return;
  }
  const projectId = goals.includes("science") ? "project_science" : goals.includes("gold") ? "project_fair" : goals.includes("defense") ? "project_drills" : "project_fair";
  setProd("project", projectId, projectCost(projectId, civ));
}

export function runMayors(g: GameState): void {
  for (const city of g.cities) {
    if (!city.mayor?.goals?.length) continue;
    if (!isHumanCiv(g, city.owner)) continue;
    assignMayorCitizens(g, city);
    chooseMayorProduction(g, city);
  }
}

export function appointMayor(prev: GameState, cityId: string, goals: MayorGoal[], manageBuildings = true): GameState {
  const clean = goals.filter((x, i) => MAYOR_GOALS.includes(x) && goals.indexOf(x) === i).slice(0, 2);
  if (clean.length < 1) return prev;
  const g: GameState = {
    ...prev,
    cities: prev.cities.map((c) => c.id === cityId && c.owner === prev.playerCiv ? { ...c, mayor: { goals: clean, manageBuildings } } : { ...c }),
    log: [...prev.log],
  };
  const city = g.cities.find((c) => c.id === cityId);
  if (city && city.owner === g.playerCiv) {
    assignMayorCitizens(g, city);
    chooseMayorProduction(g, city);
  }
  return g;
}

export function setMayorBuildings(prev: GameState, cityId: string, manageBuildings: boolean): GameState {
  const g: GameState = {
    ...prev,
    cities: prev.cities.map((c) => c.id === cityId && c.mayor ? { ...c, mayor: { ...c.mayor, manageBuildings } } : c),
    log: [...prev.log],
  };
  const city = g.cities.find((c) => c.id === cityId);
  if (city && manageBuildings) chooseMayorProduction(g, city);
  return g;
}

export function dismissMayor(prev: GameState, cityId: string): GameState {
  return {
    ...prev,
    cities: prev.cities.map((c) => c.id === cityId ? { ...c, mayor: null } : c),
  };
}

// ─── MULTIPLAYER ENGINE HELPERS ─────────────────────────────────────────────
export function isCityTile(g: GameState, q: number, r: number): boolean {
  if (q < 0 || r < 0 || q >= g.w || r >= g.h) return false;
  const tile = g.tiles[idx(q, r)];
  if (tile?.cityId) return true;
  return g.cities.some((c) => c.q === q && c.r === r);
}

export function canWorkerBuildImp(g: GameState, u: Unit, impId: ImpId): boolean {
  if (u.type !== "worker" || u.moves <= 0 || u.owner === "barbarian") return false;
  if (isCityTile(g, u.q, u.r)) return false;
  const tile = g.tiles[idx(u.q, u.r)];
  const im = IMPROVEMENTS[impId];
  if (!tile || !im || tile.naturalWonder) return false;
  if (!im.terrains.includes(tile.terrain)) return false;
  const civ = g.civs[u.owner];
  if (!civ) return false;
  if (im.tech && !civ.techs.includes(im.tech)) return false;
  if (impId === "road") {
    if (tile.road) return false;
    return !tile.owner || tile.owner === u.owner || !!civ.diplo[tile.owner]?.roadAccess;
  }
  return tile.imp !== impId && (!tile.owner || tile.owner === u.owner);
}

export function buildWorkerImp(prev: GameState, unitId: string, impId: ImpId): GameState {
  const u = prev.units.find((x) => x.id === unitId);
  if (!u || !canWorkerBuildImp(prev, u, impId)) return prev;
  const ti = idx(u.q, u.r);
  const tiles = prev.tiles.map((t, i) =>
    i === ti ? (impId === "road" ? { ...t, road: true } : { ...t, imp: impId }) : t
  );
  const rem = (u.charges ?? 1) - 1;
  const units = rem <= 0
    ? prev.units.filter((x) => x.id !== u.id)
    : prev.units.map((x) =>
        x.id === u.id
          ? { ...x, charges: rem, moves: 0, acted: true, plannedPath: undefined, pathKnownThreats: undefined, pathTurn: undefined }
          : x
      );
  return {
    ...prev,
    tiles,
    units,
    log: [`🔨 Aménagement construit : ${IMPROVEMENTS[impId].name}.`, ...prev.log],
  };
}

export function removeHumanPlayerFromGame(g: GameState, cid: CivId): GameState {
  if (g.humanCivs) {
    g.humanCivs = g.humanCivs.filter((c) => c !== cid);
  }
  if (g.civs[cid]) {
    g.civs[cid].isPlayer = false;
  }
  if (g.playerCiv === cid && g.humanCivs && g.humanCivs.length > 0) {
    g.playerCiv = g.humanCivs[0];
  }
  return g;
}

export function isHumanCiv(g: GameState, cid: CivId): boolean {
  return g.humanCivs ? g.humanCivs.includes(cid) : cid === g.playerCiv;
}

export function recomputeFogForCiv(g: GameState, cid: CivId, prevFog?: FogState[]): FogState[] {
  const base = prevFog && prevFog.length === MAP_W * MAP_H ? prevFog : new Array<FogState>(MAP_W * MAP_H).fill(0);
  const fog: FogState[] = base.map((f) => (f === 2 ? 1 : f));
  syncMapState(g);
  const reveal = (cq: number, cr: number, rad: number) => {
    forEachHexInRadius(cq, cr, rad, (q, r) => { fog[idx(q, r)] = 2; }, g.w, g.h, !!g.wrapX);
  };
  for (const u of g.units) {
    if (u.owner === cid) {
      reveal(u.q, u.r, (UNITS[u.type].naval ? 3 : 2) + (isDiscoverer(u) ? 1 : 0) + (g.civs[cid].spec === "explore" ? 1 : 0));
    }
  }
  for (const c of g.cities) {
    if (c.owner === cid) {
      reveal(c.q, c.r, 3 + c.buildings.reduce((a, id) => a + (BUILDINGS[id]?.vision ?? 0), 0));
    }
  }
  return fog;
}

export function checkMeetingsForCiv(g: GameState, cid: CivId, fog: FogState[]): void {
  const p = g.civs[cid];
  if (!p || !p.alive) return;
  for (const other of ALL_CIVS) {
    if (other === cid || !g.civs[other].alive || p.diplo[other].met) continue;
    const seen =
      g.units.some((u) => u.owner === other && fog[idx(u.q, u.r)] === 2) ||
      g.cities.some((c) => c.owner === other && fog[idx(c.q, c.r)] === 2);
    if (seen) {
      p.diplo[other].met = true;
      g.civs[other].diplo[cid].met = true;
      g.log.unshift(`🤝 ${CIVS[cid].name} rencontre ${CIVS[other].name}.`);
    }
  }
}

export function initMultiplayerGame(
  players: { civ: CivId; name: string; founder?: FounderProfile }[],
  options?: { mapType?: MapType; mapSeed?: number; mapPresetId?: string; speed?: GameSpeed; mapSize?: MapSize; difficulty?: Difficulty; civCount?: number }
): { game: GameState; fogByCiv: Partial<Record<CivId, FogState[]>> } {
  const ordered = [...players].sort((a, b) => CIV_IDS.indexOf(a.civ) - CIV_IDS.indexOf(b.civ));
  const first = ordered[0];
  const g = initGame(first.civ, first.founder ? "founder" : CIVS[first.civ].leaders[0].id, first.founder, {
    ...options,
    requiredCivs: ordered.map((p) => p.civ),
  });
  g.humanCivs = ordered.map((p) => p.civ);
  const fogByCiv: Partial<Record<CivId, FogState[]>> = {};

  for (const p of ordered) {
    const civ = g.civs[p.civ];
    civ.isPlayer = true;
    civ.spec = undefined;
    if (p.founder) {
      civ.leaderId = "founder";
      civ.founder = p.founder;
      normalizeGreekFounder(civ);
    }
    // Re-apply founder bonuses to starting units of non-first human players
    if (p.civ !== first.civ && p.founder) {
      for (const u of g.units) {
        if (u.owner === p.civ) {
          const ud = UNITS[u.type];
          const maxM = Math.max(1, ud.mov + founderMoveBonus(u.type, civ));
          u.maxMoves = maxM;
          u.moves = maxM;
        }
      }
    }
    // Human civs start knowing each other in multiplayer diplomacy so they can negotiate right away
    for (const q of ordered) {
      if (q.civ !== p.civ) {
        civ.diplo[q.civ].met = true;
      }
    }
    fogByCiv[p.civ] = recomputeFogForCiv(g, p.civ, new Array<FogState>(MAP_W * MAP_H).fill(0));
  }

  g.fog = fogByCiv[first.civ]!;
  g.log = [
    `🌐 Partie multijoueur lancée (${ordered.map((p) => `${p.name} — ${CIVS[p.civ].name}`).join(" · ")}) !`,
    "🏛 753 av. J.-C. — Fondez votre capitale avec votre Colon et étendez votre empire !",
  ];
  return { game: g, fogByCiv };
}

export function projectStateForCiv(
  master: GameState,
  cid: CivId,
  prevFog: FogState[] | undefined,
  isMyTurn: boolean
): { view: GameState; visibleUnitIds: string[]; visibleCityIds: string[]; fog: FogState[] } {
  migrateCityTerritories(master);
  migrateNaturalWonders(master);
  migrateV12181(master);
  migrateV1219(master);
  syncNaturalWonders(master);
  const fog = recomputeFogForCiv(master, cid, prevFog);
  const myUnits = master.units.filter((u) => u.owner === cid);
  const nearMyUnits = (q: number, r: number) =>
    isMyTurn && myUnits.some((u) => hexDist(u.q, u.r, q, r) <= 4);

  const visibleUnitIds: string[] = [];
  const units = master.units
    .filter((u) => {
      if (u.owner === cid) return true;
      const vis = fog[idx(u.q, u.r)] === 2 || nearMyUnits(u.q, u.r);
      if (vis) visibleUnitIds.push(u.id);
      return vis;
    })
    .map((u) => ({ ...u }));

  const visibleCityIds: string[] = [];
  const cities = master.cities
    .filter((c) => {
      if (c.owner === cid) return true;
      const vis = fog[idx(c.q, c.r)] > 0 || nearMyUnits(c.q, c.r);
      if (vis) visibleCityIds.push(c.id);
      return vis;
    })
    .map((c) => ({
      ...c,
      buildings: [...c.buildings],
      ownedTiles: [...c.ownedTiles],
      workedTiles: [...c.workedTiles],
      prod: c.owner === cid && c.prod ? { ...c.prod } : null,
    }));

  const civs = {} as Record<CivId, CivState>;
  for (const id of ALL_CIVS) {
    const src = master.civs[id];
    if (id === cid) {
      civs[id] = {
        ...src,
        isPlayer: true,
        techs: [...src.techs],
        firstTechDiscounts: [...src.firstTechDiscounts],
        greatPeople: [...src.greatPeople],
        diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...src.diplo[o], grievances: [...src.diplo[o].grievances] }])) as Record<CivId, DiploRel>,
      };
    } else {
      // Mask private treasury, research progress & current tech of other civilizations
      civs[id] = {
        ...src,
        isPlayer: false,
        gold: 0,
        sci: 0,
        techProgress: 0,
        currentTech: null,
        techs: [...src.techs],
        firstTechDiscounts: [],
        greatPeople: [...src.greatPeople],
        diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...src.diplo[o], grievances: [...src.diplo[o].grievances] }])) as Record<CivId, DiploRel>,
      };
    }
  }

  const catastrophes = master.catastrophes
    ? {
        ...cloneCatastrophes(master.catastrophes),
        pending: master.catastrophes.pending.filter((p) => (p.civ ? p.civ === cid : master.playerCiv === cid)),
      }
    : undefined;

  const view: GameState = {
    ...master,
    playerCiv: cid,
    fog,
    tiles: master.tiles.map((t, i) =>
      fog[i] === 0 && !isMyTurn
        ? { ...t, poi: undefined, imp: undefined, owner: undefined, naturalWonder: undefined }
        : { ...t }
    ),
    units,
    cities,
    civs,
    catastrophes,
    choiceEvents: master.playerCiv === cid ? master.choiceEvents : undefined,
    diplomacy: cloneDiplomacy(master.diplomacy),
    congress: cloneCongress(master.congress),
    espionage: master.espionage ? {
      spies: master.espionage.spies.filter((s) => s.owner === cid).map((s) => ({ ...s })),
      reports: master.espionage.reports.filter((r) => r.forCiv === cid).map((r) => ({ ...r })),
      stats: { ...master.espionage.stats },
    } : initialEspionage(),
    culturalStats: { ...(master.culturalStats ?? { flips: 0, warnings: 0 }) },
    attackAlerts: master.attackAlerts.filter((a) => a.attackerCiv !== cid),
  };

  if (master.naturalWonders) {
    // Hors tour, masquer les merveilles inexplorées. En tour actif, le joueur peut explorer de nouvelles cases.
    view.naturalWonders = master.naturalWonders
      .filter((n) => isMyTurn || fog[n.r * master.w + n.q] > 0 || master.tiles[n.r * master.w + n.q]?.owner === cid)
      .map((n) => ({ ...n }));
  }
  return { view, visibleUnitIds, visibleCityIds, fog };
}

export function mergePlayerTurn(
  master: GameState,
  submitted: GameState,
  cid: CivId,
  visibleUnitIds: Set<string>,
  visibleCityIds: Set<string>,
  fogByCiv: Partial<Record<CivId, FogState[]>>
): GameState {
  master = migratedTerritoryCopy(master);
  const g: GameState = {
    ...master,
    tiles: master.tiles.map((t) => ({ ...t })),
    units: master.units.map((u) => ({ ...u })),
    cities: master.cities.map((c) => ({
      ...c,
      buildings: [...c.buildings],
      ownedTiles: [...c.ownedTiles],
      workedTiles: [...c.workedTiles],
      prod: c.prod ? { ...c.prod } : null,
    })),
    civs: Object.fromEntries(
      ALL_CIVS.map((id) => [
        id,
        {
          ...master.civs[id],
          techs: [...master.civs[id].techs],
          firstTechDiscounts: [...master.civs[id].firstTechDiscounts],
          greatPeople: [...master.civs[id].greatPeople],
          diplo: Object.fromEntries(
            ALL_CIVS.map((o) => [o, { ...master.civs[id].diplo[o], grievances: [...master.civs[id].diplo[o].grievances] }])
          ) as Record<CivId, DiploRel>,
        },
      ])
    ) as Record<CivId, CivState>,
    firstDiscovererByTech: { ...master.firstDiscovererByTech, ...submitted.firstDiscovererByTech },
    worldWondersBuilt: { ...master.worldWondersBuilt, ...submitted.worldWondersBuilt },
    claimedGreatPeople: Array.from(new Set([...master.claimedGreatPeople, ...submitted.claimedGreatPeople])),
    atlantisDiscovered: master.atlantisDiscovered || submitted.atlantisDiscovered,
    fusions: submitted.fusions ?? master.fusions,
  };

  // 1. Update cid's own civ state
  if (submitted.civs[cid]) {
    const subCiv = submitted.civs[cid];
    const prevDiplo = g.civs[cid].diplo;
    g.civs[cid] = {
      ...subCiv,
      isPlayer: true,
      diplo: Object.fromEntries(
        ALL_CIVS.map((o) => [
          o,
          isHumanCiv(g, o) && o !== cid
            ? prevDiplo[o] // Human-to-human diplomacy is authoritative on server
            : { ...subCiv.diplo[o], grievances: [...subCiv.diplo[o].grievances] },
        ])
      ) as Record<CivId, DiploRel>,
    };
    // Sync AI-side diplomacy for any AI civ that cid interacted with
    for (const o of ALL_CIVS) {
      if (o !== cid && !isHumanCiv(g, o) && submitted.civs[o]?.diplo?.[cid]) {
        g.civs[o].diplo[cid] = {
          ...submitted.civs[o].diplo[cid],
          grievances: [...submitted.civs[o].diplo[cid].grievances],
        };
      }
    }
  }

  // 2. Merge units: keep hidden non-cid units from master (and any visible unit whose tile wasn't actively seen in submitted.fog),
  // take all cid units & updated visible non-cid units from submitted
  const subUnitIds = new Set(submitted.units.map((u) => u.id));
  const keptMasterUnits = g.units.filter((u) => {
    if (u.owner === cid) return false;
    if (!visibleUnitIds.has(u.id)) return true;
    if (subUnitIds.has(u.id)) return false;
    // Only treat a visible enemy unit as killed if cid actively had vision (fog === 2) on its tile
    return (submitted.fog?.[idx(u.q, u.r)] ?? 0) < 2;
  });
  const keptUnitIds = new Set(keptMasterUnits.map((u) => u.id));
  const subUnits = submitted.units
    .filter((u) => u.owner === cid || visibleUnitIds.has(u.id))
    .map((u) => {
      // Guard against legacy/cross-client ID collisions with another player's unit
      if (u.owner === cid && keptUnitIds.has(u.id)) {
        return { ...u, id: nextId("u") };
      }
      return { ...u };
    });
  g.units = [...keptMasterUnits, ...subUnits];

  // 3. Merge cities: NEVER delete any existing city from master (cities can only be founded or captured, never vanished)
  const mergedCityMap = new Map<string, City>();
  for (const mc of g.cities) {
    mergedCityMap.set(mc.id, mc);
  }
  for (const sc of submitted.cities) {
    const orig = mergedCityMap.get(sc.id);
    if (sc.owner === cid) {
      // Guard against cross-client ID collision with a different city at different coordinates
      const idCollidesOtherCity = orig && (orig.q !== sc.q || orig.r !== sc.r);
      const cityId = idCollidesOtherCity ? nextId("c") : sc.id;
      mergedCityMap.set(cityId, {
        ...sc,
        id: cityId,
        buildings: [...sc.buildings],
        ownedTiles: [...sc.ownedTiles],
        workedTiles: [...sc.workedTiles],
        prod: sc.prod ? { ...sc.prod } : null,
      });
    } else if (orig && visibleCityIds.has(sc.id)) {
      // Visible non-cid city (e.g., damaged by cid): preserve master's production queue
      mergedCityMap.set(sc.id, {
        ...sc,
        buildings: [...sc.buildings],
        ownedTiles: [...sc.ownedTiles],
        workedTiles: [...sc.workedTiles],
        prod: orig.prod ? { ...orig.prod } : null,
      });
    }
  }
  g.cities = Array.from(mergedCityMap.values());

  // 4. Merge tiles (improvements, roads, cleared POIs, ownership changes by cid) — never allow imp on a city tile
  const cityTileSet = new Set<number>(g.cities.map((c) => idx(c.q, c.r)));
  for (let i = 0; i < g.tiles.length && i < submitted.tiles.length; i++) {
    const mt = g.tiles[i];
    const st = submitted.tiles[i];
    if (st.owner === cid || mt.owner === cid) {
      mt.owner = st.owner;
    }
    if (!cityTileSet.has(i) && !mt.cityId && !mt.naturalWonder && st.imp !== undefined && st.imp !== mt.imp) {
      mt.imp = st.imp;
    }
    if (st.road && !mt.road && !mt.naturalWonder) mt.road = true;
    if (mt.poi && !st.poi && (submitted.fog?.[i] ?? 0) > 0) mt.poi = undefined;
  }
  if (!master.circumnavigation && submitted.circumnavigation && submitted.circumnavigation.civ === cid && g.wrapX) {
    g.circumnavigation = { ...submitted.circumnavigation };
    applyCircumnavNavalBonus(g, cid);
    const { goldBonus, sciBonus } = g.circumnavigation;
    const civNameFr = CIVS[cid].name;
    g.discovery = {
      title: "🌍 Premier tour du monde !",
      titleEn: "🌍 First Circumnavigation!",
      body: `${civNameFr} est la première civilisation à faire le tour du monde ! Bonus : +1 MOUV permanent à tous ses navires, +${goldBonus} Or, +${sciBonus} Science et +${CIRCUMNAV_SCORE_BONUS} points de score.`,
      bodyEn: `${civNameFr} is the first civilization to circumnavigate the globe! Bonus: +1 permanent MOV for all ships, +${goldBonus} Gold, +${sciBonus} Science, and +${CIRCUMNAV_SCORE_BONUS} score.`,
    };
  }
  if (master.naturalWonders) {
    g.naturalWonders = master.naturalWonders.map((nw) => {
      const sub = submitted.naturalWonders?.find((n) => n.id === nw.id && n.q === nw.q && n.r === nw.r);
      if (!nw.discoveredBy && sub?.discoveredBy === cid && (submitted.fog?.[nw.r * g.w + nw.q] ?? 0) > 0) {
        return { ...nw, discoveredBy: cid };
      }
      return { ...nw };
    });
  }

  // Ensure every city tile has cityId set and never carries a worker improvement
  for (const c of g.cities) {
    const ct = g.tiles[idx(c.q, c.r)];
    if (ct) {
      ct.cityId = c.id;
      ct.owner = c.owner;
      delete ct.imp;
    }
  }

  reconcileMergedTerritories(g, master);

  // 5. Merge catastrophes (keep other civs' pending, replace cid's pending with submitted)
  if (master.catastrophes || submitted.catastrophes) {
    const mc = master.catastrophes ? cloneCatastrophes(master.catastrophes) : { civs: {}, pending: [], history: [], notices: [] };
    const othersPending = mc.pending.filter((p) => p.civ && p.civ !== cid);
    const subPending = (submitted.catastrophes?.pending ?? []).map((p) => ({ ...p, civ: p.civ ?? cid }));
    mc.pending = [...othersPending, ...subPending];
    if (submitted.catastrophes?.history?.length) {
      const seen = new Set(mc.history.map((h) => `${h.civ}:${h.id}:${h.turn}:${h.cityId}`));
      for (const h of submitted.catastrophes.history) {
        const k = `${h.civ}:${h.id}:${h.turn}:${h.cityId}`;
        if (!seen.has(k)) { seen.add(k); mc.history.push({ ...h }); }
      }
      if (mc.history.length > 60) mc.history = mc.history.slice(-60);
    }
    g.catastrophes = mc;
  }

  // 5b. Merge choiceEvents for the host player so resolved events never reappear on subsequent turns
  if (cid === master.playerCiv && submitted.choiceEvents) {
    g.choiceEvents = cloneChoiceEvents(submitted.choiceEvents);
  }
  if (submitted.diplomacy) {
    g.diplomacy = cloneDiplomacy(submitted.diplomacy);
  }
  if (submitted.espionage) {
    const base = cloneEspionage(master.espionage);
    base.spies = [...base.spies.filter((s) => s.owner !== cid), ...submitted.espionage.spies.filter((s) => s.owner === cid).map((s) => ({ ...s }))];
    g.espionage = base;
  }
  if (submitted.congress?.currentSession && master.congress?.currentSession && submitted.congress.currentSession.number === master.congress.currentSession.number) {
    const baseC = cloneCongress(master.congress);
    baseC.currentSession!.favoursBought[cid] = submitted.congress.currentSession.favoursBought[cid] ?? baseC.currentSession!.favoursBought[cid];
    submitted.congress.currentSession.proposals.forEach((p, idxP) => {
      if (p.votes[cid] && baseC.currentSession!.proposals[idxP]) {
        baseC.currentSession!.proposals[idxP].votes[cid] = { ...p.votes[cid]! };
      }
    });
    g.congress = baseC;
  } else if (submitted.congress && !master.congress?.currentSession) {
    g.congress = cloneCongress(submitted.congress);
  }

  // 6. Merge log (prepend new lines from submitted that aren't already in master.log)
  const existingLog = new Set(master.log.slice(0, 30));
  const newEntries = (submitted.log ?? []).filter((line) => !existingLog.has(line)).slice(0, 10);
  g.log = [...newEntries, ...master.log].slice(0, 40);

  // 7. Update fog for cid and recompute all human fogs + meetings
  if (submitted.fog && submitted.fog.length === MAP_W * MAP_H) {
    fogByCiv[cid] = submitted.fog;
  }
  for (const hcid of g.humanCivs ?? [cid]) {
    fogByCiv[hcid] = recomputeFogForCiv(g, hcid, fogByCiv[hcid]);
    checkMeetingsForCiv(g, hcid, fogByCiv[hcid]!);
  }
  // If the player discovered a wonder without the local notification having run, award it now.
  if (g.naturalWonders?.some((n) => !n.discoveredBy)) {
    for (let k = 0; k < g.naturalWonders.length; k++) {
      const nw = g.naturalWonders[k];
      if (nw.discoveredBy) continue;
      for (const hcid of g.humanCivs ?? [cid]) {
        if ((fogByCiv[hcid]?.[nw.r * g.w + nw.q] ?? 0) === 2) {
          const originalPlayer = g.playerCiv;
          awardNaturalDiscovery(g, k, hcid);
          if (hcid !== originalPlayer) g.discovery = master.discovery;
          break;
        }
      }
    }
  }
  g.fog = fogByCiv[g.playerCiv] ?? g.fog;
  syncNaturalWonders(g);
  migrateV12181(g);
  migrateV1219(g);
  return g;
}

export function applyHumanDiploAction(
  master: GameState,
  fromCiv: CivId,
  toCiv: CivId,
  kind: "peace" | "road_pact" | "tribute" | "war" | "treaty" | "trade" | "break_treaty",
  amount = 30,
  extra?: { treatyKind?: TreatyKind; tradeOffer?: TradeOffer }
): { ok: boolean; error?: string; message?: string } {
  const from = master.civs[fromCiv];
  const to = master.civs[toCiv];
  if (!from || !to) return { ok: false, error: "Civilisation introuvable." };
  from.diplo[toCiv].met = true;
  to.diplo[fromCiv].met = true;

  if (kind === "war") {
    declareWarWithConsequences(master, fromCiv, toCiv);
    const msg = `⚔ ${CIVS[fromCiv].name} déclare la guerre à ${CIVS[toCiv].name} !`;
    master.log.unshift(msg);
    return { ok: true, message: msg };
  }
  if (kind === "peace") {
    from.diplo[toCiv].status = "peace";
    to.diplo[fromCiv].status = "peace";
    from.diplo[toCiv].tension = 20;
    to.diplo[fromCiv].tension = 20;
    const msg = `🕊 Pacte de paix signé entre ${CIVS[fromCiv].name} et ${CIVS[toCiv].name} !`;
    master.log.unshift(msg);
    return { ok: true, message: msg };
  }
  if (kind === "road_pact") {
    from.diplo[toCiv].roadAccess = true;
    to.diplo[fromCiv].roadAccess = true;
    const msg = `🛣 Accord de route commerciale signé entre ${CIVS[fromCiv].name} et ${CIVS[toCiv].name} !`;
    master.log.unshift(msg);
    return { ok: true, message: msg };
  }
  if (kind === "tribute") {
    const gold = Math.max(10, Math.min(200, Math.round(amount)));
    if (from.gold < gold) return { ok: false, error: `Or insuffisant (${gold} Or requis).` };
    from.gold -= gold;
    to.gold += gold;
    from.diplo[toCiv].tension = Math.max(0, from.diplo[toCiv].tension - 20);
    to.diplo[fromCiv].tension = Math.max(0, to.diplo[fromCiv].tension - 20);
    const msg = `🎁 ${CIVS[fromCiv].name} verse ${gold} Or à ${CIVS[toCiv].name}.`;
    master.log.unshift(msg);
    return { ok: true, message: msg };
  }
  if (kind === "treaty" && extra?.treatyKind) {
    signTreatyInPlace(master, fromCiv, toCiv, extra.treatyKind);
    const msg = `📜 ${CIVS[fromCiv].name} et ${CIVS[toCiv].name} signent un traité (${extra.treatyKind}).`;
    return { ok: true, message: msg };
  }
  if (kind === "break_treaty" && extra?.treatyKind) {
    const next = breakTreaty(master, fromCiv, toCiv, extra.treatyKind);
    master.diplomacy = next.diplomacy;
    master.civs = next.civs;
    master.cities = next.cities;
    master.log = next.log;
    return { ok: true, message: next.log[0] ?? "Traité rompu." };
  }
  if (kind === "trade" && extra?.tradeOffer) {
    const ok = executeTradeOfferInPlace(master, extra.tradeOffer);
    if (!ok) return { ok: false, error: "Échange invalide ou ressources insuffisantes." };
    const msg = `⚖ Échange commercial conclu entre ${CIVS[fromCiv].name} et ${CIVS[toCiv].name}.`;
    return { ok: true, message: msg };
  }
  return { ok: false, error: "Action diplomatique inconnue." };
}
