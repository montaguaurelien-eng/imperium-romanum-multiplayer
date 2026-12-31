import { canCivBuildUnit, type BldgDef, type CivId, type GameState, type Unit, type UnitDef } from "./engine";

export type BldgCategory = "science" | "culture" | "gold" | "prod" | "food" | "military" | "hygiene";

export interface CommonBldgDef extends BldgDef {
  era: 1 | 2 | 3 | 4;
  category: BldgCategory;
  common: true;
  culture?: number;
  nameEn: string;
  descEn: string;
}

export interface UniqueBldgDef extends BldgDef {
  era: 1 | 2 | 3 | 4;
  civ: CivId;
  culture?: number;
  nameEn: string;
  descEn: string;
}

export interface OverhaulUnitDef extends UnitDef {
  era?: 1 | 2 | 3 | 4;
  line?: "melee" | "ranged" | "cavalry" | "siege" | "naval" | "civil";
  obsoleteBy?: string[];
  upgradeTo?: string;
  replaces?: string;
  nameEn?: string;
  specialEn?: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. EXACTLY 28 COMMON BUILDINGS (7 CATEGORIES × 4 ERAS)
// ═══════════════════════════════════════════════════════════════════════════
export const COMMON_BUILDINGS_V1218: Record<string, CommonBldgDef> = {
  // ─── ERA 1 (7) ────────────────────────────────────────────────────────────
  scribe_hut:       { id: "scribe_hut",       era: 1, category: "science",  common: true, name: "Maison des scribes",     nameEn: "Scribe House",        icon: "📖", cost: 20, tech: "oral",        sci: 2,                               desc: "+2 Science/tour", descEn: "+2 Science/turn" },
  monument:         { id: "monument",         era: 1, category: "culture",  common: true, name: "Monument",               nameEn: "Monument",            icon: "🗿", cost: 16,                      culture: 3, gold: 1,                  desc: "+3 Culture, +1 Or/tour", descEn: "+3 Culture, +1 Gold/turn" },
  shrine:           { id: "shrine",           era: 1, category: "gold",     common: true, name: "Comptoir des offrandes", nameEn: "Offering Post",       icon: "🕯", cost: 20, tech: "pottery",     gold: 3,                              desc: "+3 Or/tour", descEn: "+3 Gold/turn" },
  workshop:         { id: "workshop",         era: 1, category: "prod",     common: true, name: "Atelier",                nameEn: "Workshop",            icon: "⚒",  cost: 20, tech: "mining",      prod: 3,                              desc: "+3 Production/tour", descEn: "+3 Production/turn" },
  granary:          { id: "granary",          era: 1, category: "food",     common: true, name: "Grenier",                nameEn: "Granary",             icon: "🌾", cost: 20, tech: "agriculture", food: 3,                              desc: "+3 Nourriture/tour", descEn: "+3 Food/turn" },
  palisade:         { id: "palisade",         era: 1, category: "military", common: true, name: "Palissade",              nameEn: "Palisade",            icon: "🪵", cost: 20, tech: "woodwork",    def: 2, prod: 1,                      desc: "+2 DÉF ville, +1 Prod", descEn: "+2 City DEF, +1 Prod" },
  cistern:          { id: "cistern",          era: 1, category: "hygiene",  common: true, name: "Citerne",                nameEn: "Cistern",             icon: "💧", cost: 18, tech: "pottery",     hygiene: 2,                           desc: "+2 Hygiène", descEn: "+2 Hygiene" },

  // ─── ERA 2 (7) ────────────────────────────────────────────────────────────
  library:          { id: "library",          era: 2, category: "science",  common: true, name: "Bibliothèque",           nameEn: "Library",             icon: "📜", cost: 28, tech: "writing",     reqBuilding: "scribe_hut", sci: 4, culture: 1, desc: "+4 Science, +1 Culture/tour", descEn: "+4 Science, +1 Culture/turn" },
  temple:           { id: "temple",           era: 2, category: "culture",  common: true, name: "Temple",                 nameEn: "Temple",              icon: "🏛", cost: 28, tech: "calendar",    reqBuilding: "monument", culture: 4, gold: 2,  desc: "+4 Culture, +2 Or/tour", descEn: "+4 Culture, +2 Gold/turn" },
  market:           { id: "market",           era: 2, category: "gold",     common: true, name: "Marché",                 nameEn: "Market",              icon: "⚖",  cost: 28, tech: "trade",       reqBuilding: "shrine", gold: 5,                desc: "+5 Or/tour", descEn: "+5 Gold/turn" },
  sawmill:          { id: "sawmill",          era: 2, category: "prod",     common: true, name: "Scierie & Fonderie",     nameEn: "Sawmill & Smelter",   icon: "🪚", cost: 28, tech: "masonry",     reqBuilding: "workshop", prod: 4,              desc: "+4 Production/tour", descEn: "+4 Production/turn" },
  irrigation_canal: { id: "irrigation_canal", era: 2, category: "food",     common: true, name: "Canaux d'irrigation",    nameEn: "Irrigation Canals",   icon: "🌊", cost: 28, tech: "irrigation",  reqBuilding: "granary", food: 4,               desc: "+4 Nourriture/tour", descEn: "+4 Food/turn" },
  barracks:         { id: "barracks",         era: 2, category: "military", common: true, name: "Caserne",                nameEn: "Barracks",            icon: "⚔",  cost: 28, tech: "bronze",      reqBuilding: "palisade", def: 3, prod: 2,      desc: "+3 DÉF, +2 Prod, +1 ATT/+2 PV recrues", descEn: "+3 DEF, +2 Prod, +1 ATK/+2 HP recruits" },
  public_well:      { id: "public_well",      era: 2, category: "hygiene",  common: true, name: "Puits public",           nameEn: "Public Well",         icon: "⛲", cost: 24, tech: "masonry",     reqBuilding: "cistern", hygiene: 3,            desc: "+3 Hygiène", descEn: "+3 Hygiene" },

  // ─── ERA 3 (7) ────────────────────────────────────────────────────────────
  academy:          { id: "academy",          era: 3, category: "science",  common: true, name: "Académie",               nameEn: "Academy",             icon: "🎓", cost: 40, tech: "philosophy",  reqBuilding: "library", sci: 6, culture: 2,    desc: "+6 Science, +2 Culture/tour", descEn: "+6 Science, +2 Culture/turn" },
  amphitheater:     { id: "amphitheater",     era: 3, category: "culture",  common: true, name: "Amphithéâtre",           nameEn: "Amphitheater",        icon: "🎭", cost: 38, tech: "engineering", reqBuilding: "temple", culture: 5, gold: 3,    desc: "+5 Culture, +3 Or/tour", descEn: "+5 Culture, +3 Gold/turn" },
  bank:             { id: "bank",             era: 3, category: "gold",     common: true, name: "Banque & Change",        nameEn: "Bank & Exchange",     icon: "🏦", cost: 40, tech: "banking",     reqBuilding: "market", gold: 7,                desc: "+7 Or/tour", descEn: "+7 Gold/turn" },
  forge:            { id: "forge",            era: 3, category: "prod",     common: true, name: "Grande Forge",           nameEn: "Great Forge",         icon: "🔥", cost: 38, tech: "iron",        reqBuilding: "sawmill", prod: 6,               desc: "+6 Production/tour, +1 ATT recrues", descEn: "+6 Production/turn, +1 ATK recruits" },
  mill:             { id: "mill",             era: 3, category: "food",     common: true, name: "Moulin hydraulique",     nameEn: "Watermill",           icon: "⚙",  cost: 38, tech: "agriculture2",reqBuilding: "irrigation_canal", food: 6,      desc: "+6 Nourriture/tour", descEn: "+6 Food/turn" },
  walls:            { id: "walls",            era: 3, category: "military", common: true, name: "Remparts de pierre",     nameEn: "Stone Walls",         icon: "🧱", cost: 38, tech: "siege",       reqBuilding: "barracks", def: 6,               desc: "+6 DÉF ville, +10 PV max ville", descEn: "+6 City DEF, +10 max City HP" },
  baths:            { id: "baths",            era: 3, category: "hygiene",  common: true, name: "Thermes publics",        nameEn: "Public Baths",        icon: "🛁", cost: 34, tech: "medicine",    reqBuilding: "public_well", hygiene: 4, culture: 1, desc: "+4 Hygiène, +1 Culture", descEn: "+4 Hygiene, +1 Culture" },

  // ─── ERA 4 (7) ────────────────────────────────────────────────────────────
  university:       { id: "university",       era: 4, category: "science",  common: true, name: "Université impériale",   nameEn: "Imperial University", icon: "🔭", cost: 54, tech: "geography",   reqBuilding: "academy", sci: 9, culture: 3,    desc: "+9 Science, +3 Culture/tour", descEn: "+9 Science, +3 Culture/turn" },
  forum:            { id: "forum",            era: 4, category: "culture",  common: true, name: "Grand Forum",            nameEn: "Grand Forum",         icon: "🏟", cost: 52, tech: "imperialism", reqBuilding: "amphitheater", culture: 7, gold: 4, sci: 2, desc: "+7 Culture, +4 Or, +2 Sci/tour", descEn: "+7 Culture, +4 Gold, +2 Sci/turn" },
  imperial_mint:    { id: "imperial_mint",    era: 4, category: "gold",     common: true, name: "Hôtel des Monnaies",     nameEn: "Imperial Mint",       icon: "🪙", cost: 54, tech: "administration", reqBuilding: "bank", gold: 10,             desc: "+10 Or/tour", descEn: "+10 Gold/turn" },
  imperial_foundry: { id: "imperial_foundry", era: 4, category: "prod",     common: true, name: "Manufacture impériale",  nameEn: "Imperial Foundry",    icon: "🏭", cost: 54, tech: "metallurgy",  reqBuilding: "forge", prod: 9,                 desc: "+9 Production/tour", descEn: "+9 Production/turn" },
  imperial_granary: { id: "imperial_granary", era: 4, category: "food",     common: true, name: "Entrepôts impériaux",    nameEn: "Imperial Granary",    icon: "🌽", cost: 52, tech: "concrete",    reqBuilding: "mill", food: 8,                  desc: "+8 Nourriture/tour", descEn: "+8 Food/turn" },
  citadel:          { id: "citadel",          era: 4, category: "military", common: true, name: "Citadelle impériale",    nameEn: "Imperial Citadel",    icon: "🏰", cost: 54, tech: "fortification", reqBuilding: "walls", def: 10, prod: 2,    desc: "+10 DÉF ville, +2 Prod, +2 ATT recrues", descEn: "+10 City DEF, +2 Prod, +2 ATK recruits" },
  sewers:           { id: "sewers",           era: 4, category: "hygiene",  common: true, name: "Grand Égout",            nameEn: "Grand Sewers",        icon: "🚰", cost: 48, tech: "medicine2",   reqBuilding: "baths", hygiene: 5,              desc: "+5 Hygiène", descEn: "+5 Hygiene" },
};

// ═══════════════════════════════════════════════════════════════════════════
// 2. CIV-SPECIFIC BUILDINGS (4 PER ERA × 4 ERAS = 16 PER CIV)
// ═══════════════════════════════════════════════════════════════════════════
const UB = (
  id: string, civ: CivId, era: 1 | 2 | 3 | 4, tech: string | undefined, cost: number, icon: string,
  name: string, nameEn: string,
  stats: Partial<UniqueBldgDef>,
  desc: string, descEn: string
): UniqueBldgDef => ({ id, civ, era, tech, cost, icon, name: name + " ★", nameEn: nameEn + " ★", desc, descEn, ...stats });

export const CIV_UNIQUE_BUILDINGS_V1218: Record<string, UniqueBldgDef> = Object.fromEntries([
  // ─── ROME (16) ────────────────────────────────────────────────────────────
  UB("rome_e1_curia",    "rome", 1, "oral",          20, "🏛", "Curie romaine",      "Roman Curia",        { culture: 2, gold: 2 },             "Rome : +2 Culture, +2 Or", "Rome: +2 Culture, +2 Gold"),
  UB("rome_e1_castrum",  "rome", 1, "mining",        22, "🛡", "Castrum",            "Castrum",            { def: 3, prod: 2 },                 "Rome : +3 DÉF, +2 Prod", "Rome: +3 DEF, +2 Prod"),
  UB("rome_e1_horrea",   "rome", 1, "agriculture",   20, "🌾", "Horrea",             "Horrea",             { food: 3, gold: 1 },                "Rome : +3 Nourr, +1 Or", "Rome: +3 Food, +1 Gold"),
  UB("rome_e1_cloaca",   "rome", 1, "pottery",       20, "💧", "Cloaca Maxima",      "Cloaca Maxima",      { hygiene: 3, prod: 1 },             "Rome : +3 Hygiène, +1 Prod", "Rome: +3 Hygiene, +1 Prod"),
  UB("rome_e2_via",      "rome", 2, "trade_routes",  28, "🛣", "Relais de la Via",   "Via Relay",          { gold: 4, prod: 2 },                "Rome : +4 Or, +2 Prod", "Rome: +4 Gold, +2 Prod"),
  UB("rome_e2_basilica", "rome", 2, "law",           30, "⚖",  "Basilique civile",   "Civil Basilica",     { culture: 3, gold: 3, sci: 1 },     "Rome : +3 Culture, +3 Or, +1 Sci", "Rome: +3 Culture, +3 Gold, +1 Sci"),
  UB("rome_e2_ludus",    "rome", 2, "drill",         28, "⚔",  "Ludus gladiatoire",  "Gladiator Ludus",    { culture: 3, def: 2, prod: 1 },     "Rome : +3 Culture, +2 DÉF, +1 Prod", "Rome: +3 Culture, +2 DEF, +1 Prod"),
  UB("rome_e2_villa",    "rome", 2, "irrigation",    28, "🍇", "Villa rustica",      "Villa Rustica",      { food: 4, gold: 2 },                "Rome : +4 Nourr, +2 Or", "Rome: +4 Food, +2 Gold"),
  UB("aqueduct",         "rome", 3, "engineering",   36, "🌉", "Aqueduc romain",     "Roman Aqueduct",     { hygiene: 6, food: 4, sci: 2 },     "Rome : +6 Hygiène, +4 Nourr, +2 Sci, soin ×2", "Rome: +6 Hygiene, +4 Food, +2 Sci, 2× healing"),
  UB("rome_e3_senate",   "rome", 3, "citizenship",   40, "🦅", "Sénat provincial",   "Provincial Senate",  { culture: 4, gold: 4, sci: 2 },     "Rome : +4 Culture, +4 Or, +2 Sci", "Rome: +4 Culture, +4 Gold, +2 Sci"),
  UB("rome_e3_armory",   "rome", 3, "iron",          38, "🔨", "Fabrica légion.",    "Legion Fabrica",     { prod: 5, def: 3 },                 "Rome : +5 Prod, +3 DÉF", "Rome: +5 Prod, +3 DEF"),
  UB("rome_e3_circus",   "rome", 3, "currency",      38, "🐎", "Cirque romain",      "Roman Circus",       { culture: 5, gold: 3 },             "Rome : +5 Culture, +3 Or", "Rome: +5 Culture, +3 Gold"),
  UB("rome_e4_triumph",  "rome", 4, "imperialism",   52, "🏆", "Voie triomphale",    "Triumphal Way",      { culture: 6, prod: 4, def: 3 },     "Rome : +6 Culture, +4 Prod, +3 DÉF", "Rome: +6 Culture, +4 Prod, +3 DEF"),
  UB("rome_e4_praet",    "rome", 4, "tactics",       54, "🦁", "Camp prétorien",     "Praetorian Camp",    { def: 7, prod: 5 },                 "Rome : +7 DÉF, +5 Prod", "Rome: +7 DEF, +5 Prod"),
  UB("rome_e4_thermae",  "rome", 4, "concrete",      50, "🛁", "Thermes impériaux",  "Imperial Thermae",   { hygiene: 6, culture: 5, sci: 3 },  "Rome : +6 Hygiène, +5 Culture, +3 Sci", "Rome: +6 Hygiene, +5 Culture, +3 Sci"),
  UB("rome_e4_fiscus",   "rome", 4, "administration",52, "🪙", "Fiscus impérial",    "Imperial Fiscus",    { gold: 9, sci: 4 },                 "Rome : +9 Or, +4 Sci", "Rome: +9 Gold, +4 Sci"),

  // ─── CARTHAGE (16) ────────────────────────────────────────────────────────
  UB("carth_e1_dock",    "carthage", 1, "sailing",      20, "⚓", "Quai phénicien",     "Phoenician Quay",    { gold: 3, food: 2, coastal: true }, "Carthage : +3 Or, +2 Nourr (côtière)", "Carthage: +3 Gold, +2 Food (coastal)"),
  UB("carth_e1_dye",     "carthage", 1, "weaving",      20, "🟣", "Teinturerie pourpre","Purple Dye Works",   { gold: 3, culture: 2 },             "Carthage : +3 Or, +2 Culture", "Carthage: +3 Gold, +2 Culture"),
  UB("carth_e1_tophet",  "carthage", 1, "rituals",      20, "🕯", "Sanctuaire Tanit",   "Tanit Shrine",       { culture: 3, food: 1 },             "Carthage : +3 Culture, +1 Nourr", "Carthage: +3 Culture, +1 Food"),
  UB("carth_e1_cistern", "carthage", 1, "pottery",      20, "💧", "Citernes puniques",  "Punic Cisterns",     { hygiene: 3, gold: 1 },             "Carthage : +3 Hygiène, +1 Or", "Carthage: +3 Hygiene, +1 Gold"),
  UB("cothon",           "carthage", 2, "trade",        30, "⛵", "Cothon",             "Cothon",             { gold: 6, prod: 3, coastal: true }, "Carthage : +6 Or, +3 Prod, +2 PV navires (côtière)", "Carthage: +6 Gold, +3 Prod, +2 Ship HP (coastal)"),
  UB("carth_e2_suffete", "carthage", 2, "law",          28, "⚖",  "Conseil des Suffètes","Suffete Council",   { gold: 4, culture: 3 },             "Carthage : +4 Or, +3 Culture", "Carthage: +4 Gold, +3 Culture"),
  UB("carth_e2_stable",  "carthage", 2, "wheel",        28, "🐘", "Enclos éléphants",   "Elephant Pen",       { prod: 3, def: 3 },                 "Carthage : +3 Prod, +3 DÉF", "Carthage: +3 Prod, +3 DEF"),
  UB("carth_e2_magon",   "carthage", 2, "irrigation",   28, "🫒", "Domaine de Magon",   "Mago Estate",        { food: 4, gold: 3 },                "Carthage : +4 Nourr, +3 Or", "Carthage: +4 Food, +3 Gold"),
  UB("carth_e3_guild",   "carthage", 3, "banking",      38, "🪙", "Guilde maritime",    "Maritime Guild",     { gold: 8, sci: 2 },                 "Carthage : +8 Or, +2 Sci", "Carthage: +8 Gold, +2 Sci"),
  UB("carth_e3_byrsa",   "carthage", 3, "siege",        38, "🏰", "Fortin de Byrsa",    "Byrsa Fort",         { def: 6, prod: 3 },                 "Carthage : +6 DÉF, +3 Prod", "Carthage: +6 DEF, +3 Prod"),
  UB("carth_e3_glass",   "carthage", 3, "engineering",  38, "🏺", "Verrerie punique",   "Punic Glassworks",   { prod: 4, gold: 4, culture: 2 },    "Carthage : +4 Prod, +4 Or, +2 Culture", "Carthage: +4 Prod, +4 Gold, +2 Culture"),
  UB("carth_e3_chart",   "carthage", 3, "mathematics",  38, "🧭", "École de périples",  "Periplus School",    { sci: 5, gold: 4 },                 "Carthage : +5 Sci, +4 Or", "Carthage: +5 Sci, +4 Gold"),
  UB("carth_e4_arsenal", "carthage", 4, "navigation",   52, "🚢", "Grand Arsenal naval","Grand Naval Arsenal",{ prod: 7, gold: 6, def: 4 },        "Carthage : +7 Prod, +6 Or, +4 DÉF", "Carthage: +7 Prod, +6 Gold, +4 DEF"),
  UB("carth_e4_bourse",  "carthage", 4, "administration",52,"💎", "Bourse méditerr.",   "Med. Exchange",      { gold: 12, culture: 3 },            "Carthage : +12 Or, +3 Culture", "Carthage: +12 Gold, +3 Culture"),
  UB("carth_e4_merc",    "carthage", 4, "logistics",    52, "⚔",  "Quartier mercenaire","Mercenary Quarter",  { def: 6, prod: 6, gold: 3 },        "Carthage : +6 DÉF, +6 Prod, +3 Or", "Carthage: +6 DEF, +6 Prod, +3 Gold"),
  UB("carth_e4_bath",    "carthage", 4, "medicine2",    48, "🛁", "Bains d'Antonin",    "Carthage Baths",     { hygiene: 6, culture: 5, gold: 3 }, "Carthage : +6 Hygiène, +5 Culture, +3 Or", "Carthage: +6 Hygiene, +5 Culture, +3 Gold"),

  // ─── GAULE (16) ───────────────────────────────────────────────────────────
  UB("gaul_e1_nem",      "gaul", 1, "rituals",        20, "🌳", "Nemeton sacré",      "Sacred Nemeton",     { culture: 3, sci: 1 },              "Gaule : +3 Culture, +1 Sci", "Gaul: +3 Culture, +1 Sci"),
  UB("gaul_e1_hall",     "gaul", 1, "woodwork",       20, "🏠", "Grande Halle",       "Great Hall",         { prod: 3, food: 2 },                "Gaule : +3 Prod, +2 Nourr", "Gaul: +3 Prod, +2 Food"),
  UB("gaul_e1_hunt",     "gaul", 1, "archery",        20, "🦌", "Camp de chasse",     "Hunting Camp",       { food: 3, def: 1 },                 "Gaule : +3 Nourr, +1 DÉF", "Gaul: +3 Food, +1 DEF"),
  UB("gaul_e1_spring",   "gaul", 1, "pottery",        18, "💧", "Source guérisseuse", "Healing Spring",     { hygiene: 3, culture: 1 },          "Gaule : +3 Hygiène, +1 Culture", "Gaul: +3 Hygiene, +1 Culture"),
  UB("gaul_e2_smithy",   "gaul", 2, "bronze",         28, "⚒",  "Forge celtique",     "Celtic Smithy",      { prod: 4, def: 2 },                 "Gaule : +4 Prod, +2 DÉF", "Gaul: +4 Prod, +2 DEF"),
  UB("gaul_e2_bard",     "gaul", 2, "calendar",       28, "🎵", "Cercle des Bardes",  "Bardic Circle",      { culture: 4, sci: 2 },              "Gaule : +4 Culture, +2 Sci", "Gaul: +4 Culture, +2 Sci"),
  UB("gaul_e2_barrel",   "gaul", 2, "trade",          28, "🛢", "Tonnellerie",        "Cooperage",          { gold: 4, food: 3 },                "Gaule : +4 Or, +3 Nourr", "Gaul: +4 Gold, +3 Food"),
  UB("gaul_e2_murus",    "gaul", 2, "masonry",        28, "🧱", "Murus Gallicus",     "Murus Gallicus",     { def: 5, prod: 2 },                 "Gaule : +5 DÉF, +2 Prod", "Gaul: +5 DEF, +2 Prod"),
  UB("gaul_e3_druid",    "gaul", 3, "philosophy",     38, "🌿", "Collège druidique",  "Druidic College",    { sci: 5, culture: 4, hygiene: 2 },  "Gaule : +5 Sci, +4 Culture, +2 Hygiène", "Gaul: +5 Sci, +4 Culture, +2 Hygiene"),
  UB("gaul_e3_chariot",  "gaul", 3, "horseback",      38, "🐎", "Haras gaulois",      "Gallic Stud Farm",   { prod: 5, gold: 3, def: 2 },        "Gaule : +5 Prod, +3 Or, +2 DÉF", "Gaul: +5 Prod, +3 Gold, +2 DEF"),
  UB("gaul_e3_plow",     "gaul", 3, "agriculture2",   36, "🌾", "Charrue à roues",    "Wheeled Plowworks",  { food: 6, prod: 3 },                "Gaule : +6 Nourr, +3 Prod", "Gaul: +6 Food, +3 Prod"),
  UB("gaul_e3_fair",     "gaul", 3, "currency",       38, "⚖",  "Foire des tribus",   "Tribal Fair",        { gold: 6, culture: 3 },             "Gaule : +6 Or, +3 Culture", "Gaul: +6 Gold, +3 Culture"),
  UB("oppidum",          "gaul", 4, "fortification",  50, "🛡", "Grand Oppidum",      "Grand Oppidum",      { def: 9, prod: 6, culture: 3 },     "Gaule : +9 DÉF, +6 Prod, +3 Culture, +2 ATT recrues", "Gaul: +9 DEF, +6 Prod, +3 Culture, +2 ATK recruits"),
  UB("gaul_e4_council",  "gaul", 4, "imperialism",    52, "🔥", "Assemblée des Gaules","Council of Gaul",   { culture: 7, gold: 5, sci: 3 },     "Gaule : +7 Culture, +5 Or, +3 Sci", "Gaul: +7 Culture, +5 Gold, +3 Sci"),
  UB("gaul_e4_steel",    "gaul", 4, "metallurgy",     54, "⚔",  "Forges d'Alésia",    "Alesia Ironworks",   { prod: 9, def: 4 },                 "Gaule : +9 Prod, +4 DÉF", "Gaul: +9 Prod, +4 DEF"),
  UB("gaul_e4_spa",      "gaul", 4, "medicine2",      48, "♨",  "Thermes de Nemausus","Nemausus Springs",   { hygiene: 6, food: 4, culture: 3 }, "Gaule : +6 Hygiène, +4 Nourr, +3 Culture", "Gaul: +6 Hygiene, +4 Food, +3 Culture"),

  // ─── GRÈCE (16) ───────────────────────────────────────────────────────────
  UB("gr_e1_agora",      "greece", 1, "oral",         20, "🏛", "Agora",              "Agora",              { sci: 1, gold: 2, culture: 2 }, "Grèce : +1 Sci, +2 Or, +2 Culture", "Greece: +1 Sci, +2 Gold, +2 Culture"),
  UB("gr_e1_gym",        "greece", 1, "woodwork",     20, "🏃", "Gymnase",            "Gymnasium",          { culture: 2, def: 2, hygiene: 1 },  "Grèce : +2 Culture, +2 DÉF, +1 Hygiène", "Greece: +2 Culture, +2 DEF, +1 Hygiene"),
  UB("gr_e1_olive",      "greece", 1, "agriculture",  20, "🫒", "Pressoir d'olives",  "Olive Press",        { food: 2, gold: 2 },                "Grèce : +2 Nourr, +2 Or", "Greece: +2 Food, +2 Gold"),
  UB("gr_e1_potter",     "greece", 1, "pottery",      20, "🏺", "Céramique attique",  "Attic Pottery",      { culture: 2, prod: 2 },             "Grèce : +2 Culture, +2 Prod", "Greece: +2 Culture, +2 Prod"),
  UB("gr_e2_theater",    "greece", 2, "calendar",     28, "🎭", "Théâtre grec",       "Greek Theater",      { culture: 6, gold: 1 }, "Grèce : +6 Culture, +1 Or", "Greece: +6 Culture, +2 Gold"),
  UB("gr_e2_stoa",       "greece", 2, "writing",      28, "📜", "Stoa des sages",     "Stoa of Sages",      { sci: 2, gold: 4, prod: 1 }, "Grèce : +2 Sci, +4 Or, +1 Prod", "Greece: +2 Sci, +4 Gold, +1 Prod"),
  UB("gr_e2_hoplon",     "greece", 2, "bronze",       28, "🛡", "Atelier d'hoplites", "Hoplite Armory",     { def: 4, prod: 3 },                 "Grèce : +4 DÉF, +3 Prod", "Greece: +4 DEF, +3 Prod"),
  UB("gr_e2_asclep",     "greece", 2, "irrigation",   26, "⚕",  "Asclépiéion",        "Asclepeion",         { hygiene: 4, food: 1, sci: 1 }, "Grèce : +4 Hygiène, +1 Nourr, +1 Sci", "Greece: +4 Hygiene, +1 Food, +1 Sci"),
  UB("acropolis",        "greece", 3, "philosophy",   40, "🏛", "Acropole",           "Acropolis",          { sci: 2, culture: 6, def: 4 }, "Grèce : +2 Sci, +6 Culture, +4 DÉF", "Greece: +2 Sci, +6 Culture, +4 DEF"),
  UB("gr_e3_lyceum",     "greece", 3, "mathematics",  38, "🎓", "Lycée d'Aristote",   "Lyceum",             { sci: 3, culture: 3, prod: 1 }, "Grèce : +3 Sci, +3 Culture, +1 Prod", "Greece: +3 Sci, +3 Culture, +1 Prod"),
  UB("gr_e3_stadium",    "greece", 3, "engineering",  38, "🏅", "Stade panhellénique","Panhellenic Stadium",{ culture: 5, gold: 4 },             "Grèce : +5 Culture, +4 Or", "Greece: +5 Culture, +4 Gold"),
  UB("gr_e3_boule",      "greece", 3, "citizenship",  38, "⚖",  "Boulè",              "Bouleuterion",       { gold: 6, prod: 1, culture: 3 }, "Grèce : +6 Or, +1 Prod, +3 Culture", "Greece: +6 Gold, +1 Prod, +3 Culture"),
  UB("gr_e4_mouseion",   "greece", 4, "geography",    54, "🔭", "Mouseîon",           "Mouseion",           { sci: 4, culture: 7, gold: 2 }, "Grèce : +4 Sci, +7 Culture, +2 Or", "Greece: +4 Sci, +7 Culture, +4 Gold"),
  UB("gr_e4_odeion",     "greece", 4, "imperialism",  50, "🎶", "Odéon impérial",     "Imperial Odeon",     { culture: 8, gold: 4 },             "Grèce : +8 Culture, +4 Or", "Greece: +8 Culture, +4 Gold"),
  UB("gr_e4_piraeus",    "greece", 4, "navigation",   52, "⚓", "Chantier du Pirée",  "Piraeus Shipyard",   { gold: 8, prod: 6 },                "Grèce : +8 Or, +6 Prod", "Greece: +8 Gold, +6 Prod"),
  UB("gr_e4_hippo",      "greece", 4, "medicine2",    48, "🌿", "École d'Hippocrate", "Hippocratic School", { hygiene: 6, sci: 2, food: 2 }, "Grèce : +6 Hygiène, +2 Sci, +2 Nourr", "Greece: +6 Hygiene, +2 Sci, +2 Food"),

  // ─── ÉGYPTE (16) ──────────────────────────────────────────────────────────
  UB("eg_e1_obelisk",    "egypt", 1, "oral",          20, "🗿", "Obélisque",          "Obelisk",            { culture: 3, sci: 1 },              "Égypte : +3 Culture, +1 Sci", "Egypt: +3 Culture, +1 Sci"),
  UB("eg_e1_papyrus",    "egypt", 1, "pottery",       20, "📜", "Atelier de papyrus", "Papyrus Workshop",   { sci: 2, gold: 2 },                 "Égypte : +2 Sci, +2 Or", "Egypt: +2 Sci, +2 Gold"),
  UB("eg_e1_shaduf",     "egypt", 1, "agriculture",   20, "🌾", "Chadoufs du Nil",    "Nile Shadufs",       { food: 4 },                         "Égypte : +4 Nourr", "Egypt: +4 Food"),
  UB("eg_e1_quarry",     "egypt", 1, "mining",        20, "🪨", "Carrière de granit", "Granite Quarry",     { prod: 3, culture: 1 },             "Égypte : +3 Prod, +1 Culture", "Egypt: +3 Prod, +1 Culture"),
  UB("nilometer",        "egypt", 2, "calendar",      28, "🌊", "Nilomètre",          "Nilometer",          { food: 5, gold: 3, hygiene: 3 },    "Égypte : +5 Nourr, +3 Or, +3 Hygiène", "Egypt: +5 Food, +3 Gold, +3 Hygiene"),
  UB("eg_e2_house_life", "egypt", 2, "writing",       28, "📖", "Maison de Vie",      "House of Life",      { sci: 4, culture: 3 },              "Égypte : +4 Sci, +3 Culture", "Egypt: +4 Sci, +3 Culture"),
  UB("eg_e2_sphinx",     "egypt", 2, "masonry",       30, "🦁", "Allée des Sphinx",   "Sphinx Avenue",      { culture: 4, prod: 3 },             "Égypte : +4 Culture, +3 Prod", "Egypt: +4 Culture, +3 Prod"),
  UB("eg_e2_chariotry",  "egypt", 2, "wheel",         28, "🛞", "Remise des chars",   "Chariotry",          { prod: 3, def: 3 },                 "Égypte : +3 Prod, +3 DÉF", "Egypt: +3 Prod, +3 DEF"),
  UB("eg_e3_karnak",     "egypt", 3, "engineering",   40, "🏛", "Salle hypostyle",    "Hypostyle Hall",     { culture: 6, prod: 4, sci: 2 },     "Égypte : +6 Culture, +4 Prod, +2 Sci", "Egypt: +6 Culture, +4 Prod, +2 Sci"),
  UB("eg_e3_goldmine",   "egypt", 3, "currency",      38, "🪙", "Trésor de Nubie",    "Nubian Treasury",    { gold: 8, prod: 2 },                "Égypte : +8 Or, +2 Prod", "Egypt: +8 Gold, +2 Prod"),
  UB("eg_e3_embalm",     "egypt", 3, "medicine",      36, "⚱",  "Maison des embaum.", "Embalming House",    { hygiene: 5, sci: 3, culture: 2 },  "Égypte : +5 Hygiène, +3 Sci, +2 Culture", "Egypt: +5 Hygiene, +3 Sci, +2 Culture"),
  UB("eg_e3_delta",      "egypt", 3, "agriculture2",  38, "🌾", "Greniers du Delta",  "Delta Granaries",    { food: 7, gold: 3 },                "Égypte : +7 Nourr, +3 Or", "Egypt: +7 Food, +3 Gold"),
  UB("eg_e4_alex",       "egypt", 4, "geography",     54, "📚", "Archives d'Alexand.","Alexandrian Archive",{ sci: 10, culture: 5 },             "Égypte : +10 Sci, +5 Culture", "Egypt: +10 Sci, +5 Culture"),
  UB("eg_e4_pharos",     "egypt", 4, "navigation",    52, "🗼", "Môle d'Alexandrie",  "Alexandria Mole",    { gold: 9, food: 5 },                "Égypte : +9 Or, +5 Nourr", "Egypt: +9 Gold, +5 Food"),
  UB("eg_e4_temple",     "egypt", 4, "imperialism",   52, "☀",  "Temple solaire",     "Solar Temple",       { culture: 8, prod: 5 },             "Égypte : +8 Culture, +5 Prod", "Egypt: +8 Culture, +5 Prod"),
  UB("eg_e4_fort",       "egypt", 4, "fortification", 52, "🏰", "Forteresse de Buhen","Buhen Fortress",     { def: 8, prod: 5, food: 2 },        "Égypte : +8 DÉF, +5 Prod, +2 Nourr", "Egypt: +8 DEF, +5 Prod, +2 Food"),

  // ─── PERSE (16) ───────────────────────────────────────────────────────────
  UB("pe_e1_qanat",      "persia", 1, "agriculture",  20, "💧", "Qanat",              "Qanat",              { food: 3, hygiene: 2 },             "Perse : +3 Nourr, +2 Hygiène", "Persia: +3 Food, +2 Hygiene"),
  UB("pe_e1_caravan",    "persia", 1, "roads",        20, "🐪", "Caravansérail",      "Caravanserai",       { gold: 3, prod: 1 },                "Perse : +3 Or, +1 Prod", "Persia: +3 Gold, +1 Prod"),
  UB("pe_e1_fire",       "persia", 1, "rituals",      20, "🔥", "Autel du Feu",       "Fire Altar",         { culture: 3, gold: 1 },             "Perse : +3 Culture, +1 Or", "Persia: +3 Culture, +1 Gold"),
  UB("pe_e1_carpet",     "persia", 1, "weaving",      20, "🧶", "Atelier de tapis",   "Carpet Loom",        { gold: 2, culture: 2 },             "Perse : +2 Or, +2 Culture", "Persia: +2 Gold, +2 Culture"),
  UB("royal_garden",     "persia", 2, "irrigation",   28, "🌺", "Jardin Royal",       "Royal Garden",       { food: 4, gold: 3, culture: 4, hygiene: 3 }, "Perse : +4 Nourr, +3 Or, +4 Culture, +3 Hygiène", "Persia: +4 Food, +3 Gold, +4 Culture, +3 Hygiene"),
  UB("pe_e2_satrap",     "persia", 2, "law",          28, "👑", "Palais du Satrape",  "Satrap Palace",      { gold: 5, prod: 2, culture: 2 },    "Perse : +5 Or, +2 Prod, +2 Culture", "Persia: +5 Gold, +2 Prod, +2 Culture"),
  UB("pe_e2_relay",      "persia", 2, "trade_routes", 28, "🐎", "Poste royale",       "Royal Post",         { gold: 5, sci: 2 },                 "Perse : +5 Or, +2 Sci", "Persia: +5 Gold, +2 Sci"),
  UB("pe_e2_archery",    "persia", 2, "drill",        28, "🏹", "Cour des archers",   "Archery Court",      { def: 3, prod: 3 },                 "Perse : +3 DÉF, +3 Prod", "Persia: +3 DEF, +3 Prod"),
  UB("pe_e3_apadana",    "persia", 3, "engineering",  40, "🏛", "Apadana",            "Apadana",            { culture: 6, gold: 5 },             "Perse : +6 Culture, +5 Or", "Persia: +6 Culture, +5 Gold"),
  UB("pe_e3_daric",      "persia", 3, "banking",      38, "🪙", "Atelier du Darique", "Daric Mint",         { gold: 8, prod: 2 },                "Perse : +8 Or, +2 Prod", "Persia: +8 Gold, +2 Prod"),
  UB("pe_e3_gundi",      "persia", 3, "medicine",     38, "⚕",  "Maison de Gundish.", "Gundishapur House",  { sci: 6, hygiene: 4 },              "Perse : +6 Sci, +4 Hygiène", "Persia: +6 Sci, +4 Hygiene"),
  UB("pe_e3_immortal",   "persia", 3, "iron",         38, "⚔",  "Caserne Immortels",  "Immortal Garrison",  { def: 5, prod: 5 },                 "Perse : +5 DÉF, +5 Prod", "Persia: +5 DEF, +5 Prod"),
  UB("pe_e4_silk",       "persia", 4, "administration",52,"Silk".length ? "🏮" : "🏮", "Bazar de la Soie", "Silk Bazaar", { gold: 11, culture: 4 },      "Perse : +11 Or, +4 Culture", "Persia: +11 Gold, +4 Culture"),
  UB("pe_e4_astro",      "persia", 4, "geography",    54, "✨", "Observatoire perse", "Persian Observatory",{ sci: 10, culture: 4 },             "Perse : +10 Sci, +4 Culture", "Persia: +10 Sci, +4 Culture"),
  UB("pe_e4_cataph",     "persia", 4, "metallurgy",   54, "🐴", "Haras cataphracte",  "Cataphract Stables", { prod: 8, def: 6 },                 "Perse : +8 Prod, +6 DÉF", "Persia: +8 Prod, +6 DEF"),
  UB("pe_e4_paradise",   "persia", 4, "medicine2",    50, "🌴", "Grand Pairidaeza",   "Grand Pairidaeza",   { hygiene: 6, food: 6, culture: 5 }, "Perse : +6 Hygiène, +6 Nourr, +5 Culture", "Persia: +6 Hygiene, +6 Food, +5 Culture"),

  // ─── VANDALES (16) ────────────────────────────────────────────────────────
  UB("va_e1_camp",       "vandals", 1, "woodwork",    20, "⛺", "Camp de pillards",   "Raider Camp",        { prod: 3, def: 2 },                 "Vandales : +3 Prod, +2 DÉF", "Vandals: +3 Prod, +2 DEF"),
  UB("va_e1_loot",       "vandals", 1, "pottery",     20, "🪙", "Dépôt de butin",     "Loot Depot",         { gold: 3, food: 1 },                "Vandales : +3 Or, +1 Nourr", "Vandals: +3 Gold, +1 Food"),
  UB("va_e1_totem",      "vandals", 1, "rituals",     20, "🗿", "Totem de clan",      "Clan Totem",         { culture: 3, prod: 1 },             "Vandales : +3 Culture, +1 Prod", "Vandals: +3 Culture, +1 Prod"),
  UB("va_e1_well",       "vandals", 1, "agriculture", 18, "💧", "Puits nomade",       "Nomad Well",         { hygiene: 2, food: 2 },             "Vandales : +2 Hygiène, +2 Nourr", "Vandals: +2 Hygiene, +2 Food"),
  UB("va_e2_shipyard",   "vandals", 2, "shipbuilding",28, "⛵", "Cale corsaire",      "Corsair Slipway",    { gold: 4, prod: 3 },                "Vandales : +4 Or, +3 Prod", "Vandals: +4 Gold, +3 Prod"),
  UB("va_e2_mead",       "vandals", 2, "calendar",    28, "🍺", "Salle d'hydromel",   "Mead Hall",          { culture: 4, food: 2 },             "Vandales : +4 Culture, +2 Nourr", "Vandals: +4 Culture, +2 Food"),
  UB("va_e2_iron",       "vandals", 2, "bronze",      28, "⚒",  "Armurerie vandale",  "Vandal Armory",      { prod: 4, def: 3 },                 "Vandales : +4 Prod, +3 DÉF", "Vandals: +4 Prod, +3 DEF"),
  UB("va_e2_bath",       "vandals", 2, "masonry",     26, "💧", "Bains de camp",      "Camp Baths",         { hygiene: 3, gold: 2 },             "Vandales : +3 Hygiène, +2 Or", "Vandals: +3 Hygiene, +2 Gold"),
  UB("va_e3_haven",      "vandals", 3, "currency",    38, "🏴", "Repaire corsaire",   "Corsair Haven",      { gold: 7, def: 3 },                 "Vandales : +7 Or, +3 DÉF", "Vandals: +7 Gold, +3 DEF"),
  UB("va_e3_ring",       "vandals", 3, "siege",       38, "🛡", "Fort circulaire",    "Ring Fort",          { def: 6, prod: 4 },                 "Vandales : +6 DÉF, +4 Prod", "Vandals: +6 DEF, +4 Prod"),
  UB("va_e3_saga",       "vandals", 3, "philosophy",  38, "📜", "Halle des sagas",    "Saga Hall",          { culture: 5, sci: 4 },              "Vandales : +5 Culture, +4 Sci", "Vandals: +5 Culture, +4 Sci"),
  UB("va_e3_granary",    "vandals", 3, "agriculture2",36, "🌾", "Silos fortifiés",    "Fortified Silos",    { food: 6, hygiene: 3 },             "Vandales : +6 Nourr, +3 Hygiène", "Vandals: +6 Food, +3 Hygiene"),
  UB("va_e4_palace",     "vandals", 4, "imperialism", 52, "👑", "Palais de Genséric", "Genseric Palace",    { gold: 8, culture: 6, prod: 4 },    "Vandales : +8 Or, +6 Culture, +4 Prod", "Vandals: +8 Gold, +6 Culture, +4 Prod"),
  UB("va_e4_fleet",      "vandals", 4, "navigation",  52, "🚢", "Arsenal corsaire",   "Corsair Arsenal",    { prod: 8, gold: 6 },                "Vandales : +8 Prod, +6 Or", "Vandals: +8 Prod, +6 Gold"),
  UB("va_e4_keep",       "vandals", 4, "fortification",54,"🏰", "Bastion vandale",    "Vandal Bastion",     { def: 10, prod: 5 },                "Vandales : +10 DÉF, +5 Prod", "Vandals: +10 DEF, +5 Prod"),
  UB("va_e4_infirm",     "vandals", 4, "medicine2",   48, "🌿", "Hospice royal",      "Royal Infirmary",    { hygiene: 6, sci: 5 },              "Vandales : +6 Hygiène, +5 Sci", "Vandals: +6 Hygiene, +5 Sci"),
  // ─── MACÉDOINE (16) ───────────────────────────────────────────────────────
  UB("mac_e1_agora",     "macedon", 1, "oral",         20, "☀",  "Assemblée de Pella", "Pella Assembly",     { culture: 2, prod: 2 },             "Macédoine : +2 Culture, +2 Prod", "Macedon: +2 Culture, +2 Prod"),
  UB("mac_e1_timber",    "macedon", 1, "woodwork",     20, "🪵", "Chantier de sarisses","Sarissa Yard",      { prod: 3, def: 1 },                 "Macédoine : +3 Prod, +1 DÉF", "Macedon: +3 Prod, +1 DEF"),
  UB("mac_e1_pasture",   "macedon", 1, "husbandry",    20, "🐎", "Élevage d'Émathie",  "Emathian Stables",   { food: 2, prod: 2 },                "Macédoine : +2 Nourr, +2 Prod", "Macedon: +2 Food, +2 Prod"),
  UB("mac_e1_mint",      "macedon", 1, "mining",       20, "🪙", "Mine du Pangée",     "Pangaeum Mine",      { gold: 3, prod: 1 },                "Macédoine : +3 Or, +1 Prod", "Macedon: +3 Gold, +1 Prod"),
  UB("mac_e2_sarissa",   "macedon", 2, "bronze",       28, "🛡", "Caserne de phalange","Phalanx Barracks",   { def: 4, prod: 3 },                 "Macédoine : +4 DÉF, +3 Prod", "Macedon: +4 DEF, +3 Prod"),
  UB("mac_e2_royal_hunt","macedon", 2, "drill",        28, "🦁", "Chasse royale",      "Royal Hunt",         { culture: 3, food: 3 },             "Macédoine : +3 Culture, +3 Nourr", "Macedon: +3 Culture, +3 Food"),
  UB("mac_e2_pages",     "macedon", 2, "writing",      28, "📜", "École des Pages",    "School of Pages",    { sci: 2, culture: 3, gold: 1 },     "Macédoine : +2 Sci, +3 Culture, +1 Or", "Macedon: +2 Sci, +3 Culture, +1 Gold"),
  UB("mac_e2_treasury",  "macedon", 2, "trade_routes", 28, "💰", "Trésor de Philippe", "Philip's Treasury",  { gold: 5, prod: 1 },                "Macédoine : +5 Or, +1 Prod", "Macedon: +5 Gold, +1 Prod"),
  UB("mac_e3_hetairoi",  "macedon", 3, "horseback",    38, "🐴", "Haras des Hétairoi", "Hetairoi Stud",      { prod: 5, def: 3, gold: 2 },        "Macédoine : +5 Prod, +3 DÉF, +2 Or", "Macedon: +5 Prod, +3 DEF, +2 Gold"),
  UB("mac_e3_mieza",     "macedon", 3, "mathematics",  38, "🎓", "Nymphée de Miéza",   "Nymphaeum of Mieza", { sci: 3, culture: 4, hygiene: 2 },  "Macédoine : +3 Sci, +4 Culture, +2 Hygiène", "Macedon: +3 Sci, +4 Culture, +2 Hygiene"),
  UB("mac_e3_fort",      "macedon", 3, "engineering",  38, "🏰", "Citadelle d'Aigai",  "Aigai Citadel",      { def: 5, prod: 3, culture: 2 },     "Macédoine : +5 DÉF, +3 Prod, +2 Culture", "Macedon: +5 DEF, +3 Prod, +2 Culture"),
  UB("mac_e3_stater",    "macedon", 3, "currency",     38, "👑", "Hôtel du Statère",   "Stater Mint",        { gold: 6, culture: 2 },             "Macédoine : +6 Or, +2 Culture", "Macedon: +6 Gold, +2 Culture"),
  UB("mac_e4_alexandria","macedon", 4, "imperialism",  52, "🏛", "Fondation alexand.", "Alexandrian Polis",  { culture: 6, gold: 6, sci: 3 },     "Macédoine : +6 Culture, +6 Or, +3 Sci", "Macedon: +6 Culture, +6 Gold, +3 Sci"),
  UB("mac_e4_arsenal",   "macedon", 4, "metallurgy",   54, "⚔",  "Arsenal de Pella",   "Pella Arsenal",      { prod: 7, def: 5 },                 "Macédoine : +7 Prod, +5 DÉF", "Macedon: +7 Prod, +5 DEF"),
  UB("mac_e4_baths",     "macedon", 4, "medicine2",    50, "💧", "Bains royaux",       "Royal Baths",        { hygiene: 6, food: 4, culture: 3 }, "Macédoine : +6 Hygiène, +4 Nourr, +3 Culture", "Macedon: +6 Hygiene, +4 Food, +3 Culture"),
  UB("mac_e4_diadochi",  "macedon", 4, "administration",52,"🦅", "Palais du Basileus", "Basileus Palace",    { gold: 8, prod: 4, culture: 4 },    "Macédoine : +8 Or, +4 Prod, +4 Culture", "Macedon: +8 Gold, +4 Prod, +4 Culture"),

  // ─── BABYLONE (16) ────────────────────────────────────────────────────────
  UB("bab_e1_clay",      "babylon", 1, "oral",         20, "📜", "Tablettes d'argile", "Clay Tablets",       { sci: 1, culture: 2, gold: 1 },     "Babylone : +1 Sci, +2 Culture, +1 Or", "Babylon: +1 Sci, +2 Culture, +1 Gold"),
  UB("bab_e1_canal",     "babylon", 1, "agriculture",  20, "🌊", "Canal de l'Euphrate","Euphrates Canal",    { food: 3, hygiene: 2 },             "Babylone : +3 Nourr, +2 Hygiène", "Babylon: +3 Food, +2 Hygiene"),
  UB("bab_e1_brick",     "babylon", 1, "pottery",      20, "🧱", "Four à briques",     "Brick Kiln",         { prod: 3, def: 1 },                 "Babylone : +3 Prod, +1 DÉF", "Babylon: +3 Prod, +1 DEF"),
  UB("bab_e1_temple",    "babylon", 1, "rituals",      20, "🦁", "Sanctuaire de Marduk","Marduk Shrine",     { culture: 3, gold: 1 },             "Babylone : +3 Culture, +1 Or", "Babylon: +3 Culture, +1 Gold"),
  UB("bab_e2_ziggurat",  "babylon", 2, "writing",      28, "🏛", "Ziggourat",          "Ziggurat",           { sci: 2, culture: 4, gold: 1 },     "Babylone : +2 Sci, +4 Culture, +1 Or", "Babylon: +2 Sci, +4 Culture, +1 Gold"),
  UB("bab_e2_code",      "babylon", 2, "law",          28, "⚖",  "Stèle de Hammurabi", "Hammurabi Stele",    { culture: 3, gold: 3, hygiene: 2 }, "Babylone : +3 Culture, +3 Or, +2 Hygiène", "Babylon: +3 Culture, +3 Gold, +2 Hygiene"),
  UB("bab_e2_terrace",   "babylon", 2, "irrigation",   28, "🌿", "Jardins en terrasse","Terraced Gardens",   { food: 4, hygiene: 3 },             "Babylone : +4 Nourr, +3 Hygiène", "Babylon: +4 Food, +3 Hygiene"),
  UB("bab_e2_gate",      "babylon", 2, "masonry",      28, "🛡", "Rempart émaillé",    "Glazed Rampart",     { def: 4, culture: 2, prod: 1 },     "Babylone : +4 DÉF, +2 Culture, +1 Prod", "Babylon: +4 DEF, +2 Culture, +1 Prod"),
  UB("bab_e3_astro",     "babylon", 3, "mathematics",  38, "✨", "Tour astronomique",  "Astronomical Tower", { sci: 3, culture: 3, gold: 2 },     "Babylone : +3 Sci, +3 Culture, +2 Or", "Babylon: +3 Sci, +3 Culture, +2 Gold"),
  UB("bab_e3_ishtar",    "babylon", 3, "engineering",  40, "🦁", "Porte d'Ishtar",     "Ishtar Gate",        { def: 5, culture: 5, gold: 2 },     "Babylone : +5 DÉF, +5 Culture, +2 Or", "Babylon: +5 DEF, +5 Culture, +2 Gold"),
  UB("bab_e3_bank",      "babylon", 3, "banking",      38, "🪙", "Maison Egibi",       "Egibi Banking House",{ gold: 6, prod: 2 },                "Babylone : +6 Or, +2 Prod", "Babylon: +6 Gold, +2 Prod"),
  UB("bab_e3_healer",    "babylon", 3, "medicine",     38, "⚕",  "Maison des Asû",     "House of Asu",       { hygiene: 5, food: 3, sci: 2 },     "Babylone : +5 Hygiène, +3 Nourr, +2 Sci", "Babylon: +5 Hygiene, +3 Food, +2 Sci"),
  UB("bab_e4_esagila",   "babylon", 4, "imperialism",  52, "🏛", "Grand Esagila",      "Grand Esagila",      { culture: 7, gold: 6, sci: 3 },     "Babylone : +7 Culture, +6 Or, +3 Sci", "Babylon: +7 Culture, +6 Gold, +3 Sci"),
  UB("bab_e4_chaldea",   "babylon", 4, "geography",    54, "🔭", "Observatoire chald.","Chaldean Observatory",{ sci: 3, culture: 5, gold: 4 },    "Babylone : +3 Sci, +5 Culture, +4 Or", "Babylon: +3 Sci, +5 Culture, +4 Gold"),
  UB("bab_e4_hanging",   "babylon", 4, "medicine2",    52, "🌴", "Jardins suspendus",  "Hanging Terraces",   { food: 6, hygiene: 6, culture: 4 }, "Babylone : +6 Nourr, +6 Hygiène, +4 Culture", "Babylon: +6 Food, +6 Hygiene, +4 Culture"),
  UB("bab_e4_walls",     "babylon", 4, "concrete",     52, "🏰", "Double Muraille",    "Double Walls",       { def: 8, prod: 5 },                 "Babylone : +8 DÉF, +5 Prod", "Babylon: +8 DEF, +5 Prod"),

  // ─── IBÈRES (16) ──────────────────────────────────────────────────────────
  UB("ib_e1_castro",     "iberia",  1, "woodwork",     20, "🏰", "Castro des collines","Hill Castro",        { def: 3, prod: 1 },                 "Ibères : +3 DÉF, +1 Prod", "Iberia: +3 DEF, +1 Prod"),
  UB("ib_e1_mine",       "iberia",  1, "mining",       20, "⛏",  "Mine de Tartessos",  "Tartessos Mine",     { gold: 3, prod: 2 },                "Ibères : +3 Or, +2 Prod", "Iberia: +3 Gold, +2 Prod"),
  UB("ib_e1_olive",      "iberia",  1, "agriculture",  20, "🫒", "Verger ibérique",    "Iberian Orchard",    { food: 3, gold: 1 },                "Ibères : +3 Nourr, +1 Or", "Iberia: +3 Food, +1 Gold"),
  UB("ib_e1_sanctuary",  "iberia",  1, "rituals",      20, "🗿", "Sanctuaire rupestre","Rock Sanctuary",     { culture: 3, def: 1 },              "Ibères : +3 Culture, +1 DÉF", "Iberia: +3 Culture, +1 DEF"),
  UB("ib_e2_silver",     "iberia",  2, "trade_routes", 28, "🪙", "Fonderie d'argent",  "Silver Foundry",     { gold: 5, prod: 2 },                "Ibères : +5 Or, +2 Prod", "Iberia: +5 Gold, +2 Prod"),
  UB("ib_e2_falcata",    "iberia",  2, "bronze",       28, "🗡", "Forge de falcata",   "Falcata Forge",      { prod: 4, def: 3 },                 "Ibères : +4 Prod, +3 DÉF", "Iberia: +4 Prod, +3 DEF"),
  UB("ib_e2_watch",      "iberia",  2, "drill",        28, "🗼", "Tour de guet",       "Guerrilla Watchtower",{ def: 4, culture: 2, gold: 1 },    "Ibères : +4 DÉF, +2 Culture, +1 Or", "Iberia: +4 DEF, +2 Culture, +1 Gold"),
  UB("ib_e2_terrace",    "iberia",  2, "irrigation",   28, "🍇", "Vignoble de Bétique","Baetican Vineyard",  { food: 3, gold: 3, hygiene: 1 },    "Ibères : +3 Nourr, +3 Or, +1 Hygiène", "Iberia: +3 Food, +3 Gold, +1 Hygiene"),
  UB("ib_e3_numantia",   "iberia",  3, "engineering",  38, "🛡", "Rempart de Numance", "Numantia Rampart",   { def: 6, prod: 3, culture: 2 },     "Ibères : +6 DÉF, +3 Prod, +2 Culture", "Iberia: +6 DEF, +3 Prod, +2 Culture"),
  UB("ib_e3_riotinto",   "iberia",  3, "banking",      38, "💰", "Mines du Río Tinto", "Río Tinto Mines",    { gold: 7, prod: 3 },                "Ibères : +7 Or, +3 Prod", "Iberia: +7 Gold, +3 Prod"),
  UB("ib_e3_stables",    "iberia",  3, "horseback",    38, "🐎", "Écuries lusitaines", "Lusitanian Stables", { prod: 4, food: 3, def: 2 },        "Ibères : +4 Prod, +3 Nourr, +2 DÉF", "Iberia: +4 Prod, +3 Food, +2 DEF"),
  UB("ib_e3_script",     "iberia",  3, "citizenship",  38, "📜", "Tablettes ibères",   "Iberian Scriptorium",{ sci: 3, culture: 4, gold: 2 },     "Ibères : +3 Sci, +4 Culture, +2 Or", "Iberia: +3 Sci, +4 Culture, +2 Gold"),
  UB("ib_e4_emporion",   "iberia",  4, "administration",52,"⚓", "Grand Emporion",     "Grand Emporion",     { gold: 9, culture: 5, sci: 2 },     "Ibères : +9 Or, +5 Culture, +2 Sci", "Iberia: +9 Gold, +5 Culture, +2 Sci"),
  UB("ib_e4_steel",      "iberia",  4, "metallurgy",   54, "⚔",  "Acier de Tolède",    "Toledo Steelworks",  { prod: 7, def: 5, gold: 2 },        "Ibères : +7 Prod, +5 DÉF, +2 Or", "Iberia: +7 Prod, +5 DEF, +2 Gold"),
  UB("ib_e4_springs",    "iberia",  4, "medicine2",    50, "💧", "Thermes des sierras","Sierra Springs",     { hygiene: 6, food: 4, culture: 3 }, "Ibères : +6 Hygiène, +4 Nourr, +3 Culture", "Iberia: +6 Hygiene, +4 Food, +3 Culture"),
  UB("ib_e4_citadel",    "iberia",  4, "concrete",     52, "🏰", "Forteresse ibère",   "Iberian Fortress",   { def: 8, prod: 4, culture: 4 },     "Ibères : +8 DÉF, +4 Prod, +4 Culture", "Iberia: +8 DEF, +4 Prod, +4 Culture"),

  // ─── SCYTHES (16) ─────────────────────────────────────────────────────────
  UB("sc_e1_yurt",       "scythia", 1, "husbandry",    20, "⛺", "Camp de yourtes",    "Yurt Camp",          { food: 3, prod: 1 },                "Scythes : +3 Nourr, +1 Prod", "Scythia: +3 Food, +1 Prod"),
  UB("sc_e1_corral",     "scythia", 1, "agriculture",  20, "🐎", "Enclos des steppes", "Steppe Corral",      { food: 2, gold: 2 },                "Scythes : +2 Nourr, +2 Or", "Scythia: +2 Food, +2 Gold"),
  UB("sc_e1_bowyer",     "scythia", 1, "archery",      20, "🏹", "Atelier d'arcs",     "Composite Bowyer",   { prod: 3, def: 1 },                 "Scythes : +3 Prod, +1 DÉF", "Scythia: +3 Prod, +1 DEF"),
  UB("sc_e1_totem",      "scythia", 1, "rituals",      20, "🦌", "Stèle du cerf d'or", "Golden Stag Stele",  { culture: 3, gold: 1 },             "Scythes : +3 Culture, +1 Or", "Scythia: +3 Culture, +1 Gold"),
  UB("sc_e2_kurgan",     "scythia", 2, "masonry",      28, "⛰", "Kourgane royal",     "Royal Kurgan",       { culture: 4, gold: 3 },             "Scythes : +4 Culture, +3 Or", "Scythia: +4 Culture, +3 Gold"),
  UB("sc_e2_stud",       "scythia", 2, "wheel",        28, "🐴", "Haras des steppes",  "Steppe Stud Farm",   { prod: 4, food: 3 },                "Scythes : +4 Prod, +3 Nourr", "Scythia: +4 Prod, +3 Food"),
  UB("sc_e2_goldsmith",  "scythia", 2, "trade_routes", 28, "🪙", "Orfèvre scythe",     "Scythian Goldsmith", { gold: 5, culture: 2 },             "Scythes : +5 Or, +2 Culture", "Scythia: +5 Gold, +2 Culture"),
  UB("sc_e2_steambath",  "scythia", 2, "irrigation",   28, "💧", "Tente à vapeurs",    "Steppe Steam Tent",  { hygiene: 4, food: 2 },             "Scythes : +4 Hygiène, +2 Nourr", "Scythia: +4 Hygiene, +2 Food"),
  UB("sc_e3_caravan",    "scythia", 3, "currency",     38, "🐪", "Relais de la steppe","Steppe Relay",       { gold: 6, food: 3, prod: 1 },       "Scythes : +6 Or, +3 Nourr, +1 Prod", "Scythia: +6 Gold, +3 Food, +1 Prod"),
  UB("sc_e3_range",      "scythia", 3, "horseback",    38, "🎯", "Champ de tir monté", "Mounted Range",      { prod: 5, def: 4 },                 "Scythes : +5 Prod, +4 DÉF", "Scythia: +5 Prod, +4 DEF"),
  UB("sc_e3_pontic",     "scythia", 3, "banking",      38, "⚓", "Comptoir du Pont",   "Pontic Emporium",    { gold: 6, sci: 2, culture: 2 },     "Scythes : +6 Or, +2 Sci, +2 Culture", "Scythia: +6 Gold, +2 Sci, +2 Culture"),
  UB("sc_e3_herbs",      "scythia", 3, "medicine",     38, "🌿", "Herboriste nomade",  "Nomad Herbalist",    { hygiene: 5, food: 3, sci: 1 },     "Scythes : +5 Hygiène, +3 Nourr, +1 Sci", "Scythia: +5 Hygiene, +3 Food, +1 Sci"),
  UB("sc_e4_palace",     "scythia", 4, "imperialism",  52, "👑", "Grand Pavillon",     "Grand Pavilion",     { culture: 7, gold: 6, prod: 3 },    "Scythes : +7 Culture, +6 Or, +3 Prod", "Scythia: +7 Culture, +6 Gold, +3 Prod"),
  UB("sc_e4_horde",      "scythia", 4, "logistics",    54, "🐎", "Campement impérial", "Imperial Horse Camp",{ prod: 7, def: 5, food: 3 },        "Scythes : +7 Prod, +5 DÉF, +3 Nourr", "Scythia: +7 Prod, +5 DEF, +3 Food"),
  UB("sc_e4_amber",      "scythia", 4, "administration",52,"✨", "Route de l'Ambre",   "Amber Route Post",   { gold: 9, sci: 3, culture: 3 },     "Scythes : +9 Or, +3 Sci, +3 Culture", "Scythia: +9 Gold, +3 Sci, +3 Culture"),
  UB("sc_e4_fort",       "scythia", 4, "metallurgy",   52, "🛡", "Forteresse de Néap.","Neapolis Citadel",   { def: 7, prod: 5, hygiene: 3 },     "Scythes : +7 DÉF, +5 Prod, +3 Hygiène", "Scythia: +7 DEF, +5 Prod, +3 Hygiene"),
].map((b) => [b.id, b]));

// ═══════════════════════════════════════════════════════════════════════════
// 3. UNITS OVERHAUL (CLEAR ERA PROGRESSION + 1 UNIQUE UNIT PER ERA PER CIV)
// ═══════════════════════════════════════════════════════════════════════════
export const UNITS_V1218: Record<string, OverhaulUnitDef> = {
  // Civil
  settler:          { id: "settler",          era: 1, line: "civil",   name: "Colon",               nameEn: "Settler",            icon: "⛺", atk: 0,  def: 1,  hp: 8,  mov: 2, range: 1, cost: 30, civil: true, special: "Fonde une ville (-1 Pop au recrutement)", specialEn: "Founds a city (-1 Pop)" },
  worker:           { id: "worker",           era: 1, line: "civil",   name: "Ouvrier",             nameEn: "Worker",             icon: "🔨", atk: 0,  def: 1,  hp: 8,  mov: 2, range: 1, cost: 22, civil: true, special: "3 charges d'aménagement de cases", specialEn: "3 tile improvement charges" },
  great_person:     { id: "great_person",     era: 1, line: "civil",   name: "Personnage illustre", nameEn: "Great Person",       icon: "🌟", atk: 0,  def: 1,  hp: 10, mov: 3, range: 1, cost: 99, civil: true, special: "Fusionne avec une ville ou une armée", specialEn: "Merges with a city or army" },

  // ─── STANDARD MILITARY BY ERA ─────────────────────────────────────────────
  // Era 1 (obsolete in Era 2!)
  warrior:          { id: "warrior",          era: 1, line: "melee",   name: "Guerrier",            nameEn: "Warrior",            icon: "⚔",  atk: 3,  def: 2,  hp: 12, mov: 2, range: 1, cost: 18, obsoleteBy: ["bronze"], upgradeTo: "spearman", special: "Infanterie archaïque (obsolète en Ère 2)", specialEn: "Archaic infantry (obsolete in Era 2)" },
  archer:           { id: "archer",           era: 1, line: "ranged",  name: "Archer",              nameEn: "Archer",             icon: "🏹", atk: 4,  def: 2,  hp: 10, mov: 2, range: 2, cost: 22, tech: "archery", obsoleteBy: ["drill"], upgradeTo: "composite_archer", special: "Tir à distance (portée 2)", specialEn: "Ranged attack (range 2)" },
  cavalry:          { id: "cavalry",          era: 1, line: "cavalry", name: "Cavalier léger",      nameEn: "Light Cavalry",      icon: "🐴", atk: 5,  def: 3,  hp: 13, mov: 3, range: 1, cost: 28, tech: "husbandry", obsoleteBy: ["wheel"], upgradeTo: "heavy_cavalry", special: "Cavalerie rapide (3 MOUV)", specialEn: "Fast cavalry (3 MOV)" },
  galley:           { id: "galley",           era: 1, line: "naval",   name: "Galère",              nameEn: "Galley",             icon: "⛵", atk: 4,  def: 3,  hp: 14, mov: 3, range: 1, cost: 24, tech: "sailing", naval: true, obsoleteBy: ["shipbuilding"], upgradeTo: "trireme", special: "Navire côtier (fouille les épaves)", specialEn: "Coastal ship" },

  // Era 2 (clearly stronger — warriors are obsolete!)
  spearman:         { id: "spearman",         era: 2, line: "melee",   name: "Lancier",             nameEn: "Spearman",           icon: "🛡", atk: 7,  def: 6,  hp: 16, mov: 2, range: 1, cost: 28, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "swordsman", special: "Infanterie classique (remplace Guerrier)", specialEn: "Classical infantry (replaces Warrior)" },
  composite_archer: { id: "composite_archer", era: 2, line: "ranged",  name: "Archer composite",    nameEn: "Composite Archer",   icon: "🏹", atk: 8,  def: 4,  hp: 14, mov: 2, range: 2, cost: 30, tech: "drill", obsoleteBy: ["mathematics"], upgradeTo: "crossbowman", special: "Tir puissant (portée 2)", specialEn: "Strong ranged (range 2)" },
  heavy_cavalry:    { id: "heavy_cavalry",    era: 2, line: "cavalry", name: "Cavalerie lourde",    nameEn: "Heavy Cavalry",      icon: "🐎", atk: 9,  def: 5,  hp: 18, mov: 3, range: 1, cost: 36, tech: "wheel", obsoleteBy: ["horseback"], upgradeTo: "cataphract", special: "Charge rapide (3 MOUV)", specialEn: "Heavy charge (3 MOV)" },
  battering_ram:    { id: "battering_ram",    era: 2, line: "siege",   name: "Bélier de siège",     nameEn: "Battering Ram",      icon: "🪵", atk: 9,  def: 4,  hp: 16, mov: 1, range: 1, cost: 34, tech: "masonry", obsoleteBy: ["siege"], upgradeTo: "catapult", special: "Siège (+4 ATT vs villes)", specialEn: "Siege (+4 ATK vs cities)" },
  trireme:          { id: "trireme",          era: 2, line: "naval",   name: "Trirème",             nameEn: "Trireme",            icon: "⛵", atk: 8,  def: 6,  hp: 20, mov: 3, range: 1, cost: 34, tech: "shipbuilding", naval: true, obsoleteBy: ["hydraulics"], upgradeTo: "quinquereme", special: "Navire de haute mer", specialEn: "Ocean warship" },

  // Era 3 (early units completely outclassed!)
  swordsman:        { id: "swordsman",        era: 3, line: "melee",   name: "Épéiste d'élite",     nameEn: "Swordsman",          icon: "🗡", atk: 12, def: 10, hp: 22, mov: 2, range: 1, cost: 40, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "imperial_guard", special: "Infanterie lourde en fer", specialEn: "Heavy iron infantry" },
  crossbowman:      { id: "crossbowman",      era: 3, line: "ranged",  name: "Arbalétrier antique", nameEn: "Gastraphetes",       icon: "🎯", atk: 13, def: 6,  hp: 18, mov: 2, range: 2, cost: 42, tech: "mathematics", obsoleteBy: ["tactics"], upgradeTo: "imperial_archer", special: "Perce-armure (portée 2)", specialEn: "Armor-piercing (range 2)" },
  cataphract:       { id: "cataphract",       era: 3, line: "cavalry", name: "Cataphracte",         nameEn: "Cataphract",         icon: "🐴", atk: 14, def: 9,  hp: 24, mov: 3, range: 1, cost: 46, tech: "horseback", obsoleteBy: ["logistics"], upgradeTo: "cuirassier", special: "Cavalerie cuirassée (3 MOUV)", specialEn: "Armored cavalry (3 MOV)" },
  catapult:         { id: "catapult",         era: 3, line: "siege",   name: "Catapulte",           nameEn: "Catapult",           icon: "☄",  atk: 15, def: 5,  hp: 16, mov: 1, range: 2, cost: 46, tech: "siege", obsoleteBy: ["concrete"], upgradeTo: "ballista", special: "Siège portée 2 (+5 ATT vs villes)", specialEn: "Range-2 siege (+5 ATK vs cities)" },
  quinquereme:      { id: "quinquereme",      era: 3, line: "naval",   name: "Quinquirème",         nameEn: "Quinquereme",        icon: "🚢", atk: 14, def: 10, hp: 26, mov: 4, range: 1, cost: 46, tech: "hydraulics", naval: true, obsoleteBy: ["navigation"], upgradeTo: "dromon", special: "Cuirassé antique (4 MOUV)", specialEn: "Heavy warship (4 MOV)" },

  // Era 4 (Imperial peak)
  imperial_guard:   { id: "imperial_guard",   era: 4, line: "melee",   name: "Garde impériale",     nameEn: "Imperial Guard",     icon: "🛡", atk: 19, def: 16, hp: 30, mov: 2, range: 1, cost: 56, tech: "metallurgy", special: "Infanterie d'élite impériale", specialEn: "Elite imperial infantry" },
  imperial_archer:  { id: "imperial_archer",  era: 4, line: "ranged",  name: "Archers impériaux",   nameEn: "Imperial Archers",   icon: "🏹", atk: 19, def: 9,  hp: 24, mov: 2, range: 2, cost: 56, tech: "tactics", special: "Volée impériale (portée 2)", specialEn: "Imperial volley (range 2)" },
  cuirassier:       { id: "cuirassier",       era: 4, line: "cavalry", name: "Cuirassier impérial", nameEn: "Imperial Cuirassier",icon: "🐎", atk: 21, def: 13, hp: 32, mov: 3, range: 1, cost: 62, tech: "logistics", special: "Choc suprême (3 MOUV)", specialEn: "Supreme shock cavalry (3 MOV)" },
  ballista:         { id: "ballista",         era: 4, line: "siege",   name: "Baliste lourde",      nameEn: "Heavy Ballista",     icon: "💥", atk: 23, def: 7,  hp: 22, mov: 1, range: 2, cost: 64, tech: "concrete", special: "Artillerie impériale (+7 ATT vs villes)", specialEn: "Imperial siege (+7 ATK vs cities)" },
  dromon:           { id: "dromon",           era: 4, line: "naval",   name: "Dromon de guerre",    nameEn: "War Dromon",         icon: "🔥", atk: 21, def: 15, hp: 34, mov: 4, range: 2, cost: 62, tech: "navigation", naval: true, special: "Feu grégeois (portée 2, 4 MOUV)", specialEn: "Greek fire warship (range 2, 4 MOV)" },

  // ─── UNIQUE MILITARY UNITS (1 PER ERA PER CIV = 28) ───────────────────────
  // Rome
  hastatus:           { id: "hastatus",           era: 1, line: "melee",   civ: "rome",     replaces: "warrior",          name: "Hastatus ★",           nameEn: "Hastatus ★",          icon: "🗡", atk: 4,  def: 3,  hp: 14, mov: 2, range: 1, cost: 20, obsoleteBy: ["bronze"], upgradeTo: "velite", special: "Rome (Ère 1) : +1 ATT/DÉF sur Guerrier", specialEn: "Rome (Era 1): +1 ATK/DEF over Warrior" },
  velite:             { id: "velite",             era: 2, line: "ranged",  civ: "rome",     replaces: "composite_archer", name: "Vélite ★",             nameEn: "Velite ★",            icon: "🏹", atk: 9,  def: 5,  hp: 16, mov: 2, range: 2, cost: 30, tech: "drill", obsoleteBy: ["mathematics"], upgradeTo: "crossbowman", special: "Rome (Ère 2) : Tirailleur javelotier agile", specialEn: "Rome (Era 2): Agile javelin skirmisher" },
  legion:             { id: "legion",             era: 3, line: "melee",   civ: "rome",     replaces: "swordsman",        name: "Légionnaire ★",        nameEn: "Legionary ★",         icon: "🦅", atk: 14, def: 12, hp: 25, mov: 2, range: 1, cost: 42, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "praetorian", special: "Rome (Ère 3) : Discipline & formation tortue", specialEn: "Rome (Era 3): Discipline & testudo" },
  praetorian:         { id: "praetorian",         era: 4, line: "melee",   civ: "rome",     replaces: "imperial_guard",   name: "Prétorien ★",          nameEn: "Praetorian ★",        icon: "🦁", atk: 22, def: 19, hp: 34, mov: 2, range: 1, cost: 60, tech: "metallurgy", special: "Rome (Ère 4) : Élite impériale invaincue", specialEn: "Rome (Era 4): Unmatched imperial elite" },

  // Carthage
  numidian_scout:     { id: "numidian_scout",     era: 1, line: "cavalry", civ: "carthage", replaces: "cavalry",          name: "Cavalier numide ★",    nameEn: "Numidian Cavalry ★",  icon: "🐴", atk: 6,  def: 3,  hp: 14, mov: 4, range: 1, cost: 28, tech: "husbandry", obsoleteBy: ["wheel"], upgradeTo: "heavy_cavalry", special: "Carthage (Ère 1) : 4 MOUV, harcèlement", specialEn: "Carthage (Era 1): 4 MOV skirmisher" },
  sacred_band:        { id: "sacred_band",        era: 2, line: "melee",   civ: "carthage", replaces: "spearman",         name: "Bataillon sacré ★",    nameEn: "Sacred Band ★",       icon: "🛡", atk: 8,  def: 8,  hp: 18, mov: 2, range: 1, cost: 30, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "swordsman", special: "Carthage (Ère 2) : Garde civique d'élite", specialEn: "Carthage (Era 2): Elite citizen guard" },
  elephant:           { id: "elephant",           era: 3, line: "cavalry", civ: "carthage", replaces: "cataphract",       name: "Éléphant de guerre ★", nameEn: "War Elephant ★",      icon: "🐘", atk: 16, def: 11, hp: 30, mov: 2, range: 1, cost: 48, tech: "iron", obsoleteBy: ["logistics"], upgradeTo: "cuirassier", special: "Carthage (Ère 3) : Colosse briseur de lignes", specialEn: "Carthage (Era 3): Line-breaking colossus" },
  carthaginian_quinq: { id: "carthaginian_quinq", era: 4, line: "naval",   civ: "carthage", replaces: "dromon",           name: "Super-Quinquirème ★",  nameEn: "Punic Flagship ★",    icon: "🚢", atk: 24, def: 17, hp: 38, mov: 4, range: 2, cost: 64, tech: "navigation", naval: true, special: "Carthage (Ère 4) : Maîtresse des mers", specialEn: "Carthage (Era 4): Mistress of the seas" },

  // Gaule
  gallic_hunter:      { id: "gallic_hunter",      era: 1, line: "ranged",  civ: "gaul",     replaces: "archer",           name: "Chasseur celte ★",     nameEn: "Celtic Hunter ★",     icon: "🏹", atk: 5,  def: 3,  hp: 12, mov: 2, range: 2, cost: 22, tech: "archery", obsoleteBy: ["drill"], upgradeTo: "composite_archer", special: "Gaule (Ère 1) : Embuscade forestière", specialEn: "Gaul (Era 1): Forest ambush" },
  gaesatae:           { id: "gaesatae",           era: 2, line: "melee",   civ: "gaul",     replaces: "spearman",         name: "Gésate ★",             nameEn: "Gaesatae ★",          icon: "🪓", atk: 9,  def: 6,  hp: 17, mov: 2, range: 1, cost: 28, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "gallic_warrior", special: "Gaule (Ère 2) : Assaut furieux", specialEn: "Gaul (Era 2): Fierce assault" },
  gallic_warrior:     { id: "gallic_warrior",     era: 3, line: "melee",   civ: "gaul",     replaces: "swordsman",        name: "Guerrier gaulois ★",   nameEn: "Gallic Warrior ★",    icon: "🪓", atk: 15, def: 10, hp: 24, mov: 2, range: 1, cost: 40, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "vercingetorix_guard", special: "Gaule (Ère 3) : +2 ATT en forêt", specialEn: "Gaul (Era 3): +2 ATK in forest" },
  vercingetorix_guard:{ id: "vercingetorix_guard",era: 4, line: "cavalry", civ: "gaul",     replaces: "cuirassier",       name: "Noble arverne ★",      nameEn: "Arverni Noble ★",     icon: "🐎", atk: 23, def: 15, hp: 35, mov: 3, range: 1, cost: 62, tech: "logistics", special: "Gaule (Ère 4) : Charge héroïque celtique", specialEn: "Gaul (Era 4): Heroic Celtic charge" },

  // Grèce
  peltast:            { id: "peltast",            era: 1, line: "ranged",  civ: "greece",   replaces: "archer",           name: "Peltaste ★",           nameEn: "Peltast ★",           icon: "🎯", atk: 5,  def: 3,  hp: 12, mov: 2, range: 2, cost: 22, tech: "archery", obsoleteBy: ["drill"], upgradeTo: "composite_archer", special: "Grèce (Ère 1) : Tirailleur mobile", specialEn: "Greece (Era 1): Mobile skirmisher" },
  hoplite:            { id: "hoplite",            era: 2, line: "melee",   civ: "greece",   replaces: "spearman",         name: "Hoplite ★",            nameEn: "Hoplite ★",           icon: "🏛", atk: 8,  def: 9,  hp: 19, mov: 2, range: 1, cost: 30, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "swordsman", special: "Grèce (Ère 2) : Phalange imprenable", specialEn: "Greece (Era 2): Unbreakable phalanx" },
  companion_cav:      { id: "companion_cav",      era: 3, line: "cavalry", civ: "greece",   replaces: "cataphract",       name: "Compagnon ★",          nameEn: "Companion Cav. ★",    icon: "🐴", atk: 16, def: 10, hp: 26, mov: 4, range: 1, cost: 48, tech: "horseback", obsoleteBy: ["logistics"], upgradeTo: "cuirassier", special: "Grèce (Ère 3) : 4 MOUV, choc macédonien", specialEn: "Greece (Era 3): 4 MOV Macedonian shock" },
  hellenic_siege:     { id: "hellenic_siege",     era: 4, line: "siege",   civ: "greece",   replaces: "ballista",         name: "Hélépole ★",           nameEn: "Helepolis ★",         icon: "🗼", atk: 26, def: 10, hp: 28, mov: 1, range: 2, cost: 66, tech: "concrete", special: "Grèce (Ère 4) : Tour de siège géante", specialEn: "Greece (Era 4): Giant siege tower" },

  // Égypte
  medjay:             { id: "medjay",             era: 1, line: "melee",   civ: "egypt",    replaces: "warrior",          name: "Medjaÿ ★",             nameEn: "Medjay ★",            icon: "⚔",  atk: 4,  def: 3,  hp: 14, mov: 2, range: 1, cost: 20, obsoleteBy: ["bronze"], upgradeTo: "spearman", special: "Égypte (Ère 1) : Gardien du Nil", specialEn: "Egypt (Era 1): Guardian of the Nile" },
  chariot:            { id: "chariot",            era: 2, line: "cavalry", civ: "egypt",    replaces: "heavy_cavalry",    name: "Char de guerre ★",     nameEn: "War Chariot ★",       icon: "🛞", atk: 10, def: 6,  hp: 19, mov: 4, range: 1, cost: 34, tech: "wheel", obsoleteBy: ["horseback"], upgradeTo: "cataphract", special: "Égypte (Ère 2) : Raid éclair (4 MOUV)", specialEn: "Egypt (Era 2): Lightning raid (4 MOV)" },
  kushite_archer:     { id: "kushite_archer",     era: 3, line: "ranged",  civ: "egypt",    replaces: "crossbowman",      name: "Archer koushite ★",    nameEn: "Kushite Archer ★",    icon: "🏹", atk: 15, def: 7,  hp: 20, mov: 2, range: 2, cost: 42, tech: "mathematics", obsoleteBy: ["tactics"], upgradeTo: "imperial_archer", special: "Égypte (Ère 3) : Tir d'élite du Nil", specialEn: "Egypt (Era 3): Elite Nile marksman" },
  pharaoh_guard:      { id: "pharaoh_guard",      era: 4, line: "melee",   civ: "egypt",    replaces: "imperial_guard",   name: "Garde du Pharaon ★",   nameEn: "Pharaoh's Guard ★",   icon: "☀",  atk: 21, def: 19, hp: 34, mov: 2, range: 1, cost: 60, tech: "metallurgy", special: "Égypte (Ère 4) : Garde sacrée solaire", specialEn: "Egypt (Era 4): Sacred solar guard" },

  // Perse
  sparabara:          { id: "sparabara",          era: 1, line: "melee",   civ: "persia",   replaces: "warrior",          name: "Sparabara ★",          nameEn: "Sparabara ★",         icon: "🛡", atk: 4,  def: 4,  hp: 14, mov: 2, range: 1, cost: 20, obsoleteBy: ["bronze"], upgradeTo: "spearman", special: "Perse (Ère 1) : Mur de boucliers", specialEn: "Persia (Era 1): Shield wall" },
  persian_archer:     { id: "persian_archer",     era: 2, line: "ranged",  civ: "persia",   replaces: "composite_archer", name: "Archer achéménide ★",  nameEn: "Achaemenid Archer ★", icon: "🏹", atk: 9,  def: 5,  hp: 16, mov: 2, range: 2, cost: 30, tech: "drill", obsoleteBy: ["mathematics"], upgradeTo: "crossbowman", special: "Perse (Ère 2) : Pluie de flèches", specialEn: "Persia (Era 2): Rain of arrows" },
  immortal:           { id: "immortal",           era: 3, line: "melee",   civ: "persia",   replaces: "swordsman",        name: "Immortel ★",           nameEn: "Immortal ★",          icon: "⚔",  atk: 14, def: 12, hp: 26, mov: 2, range: 1, cost: 42, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "imperial_guard", special: "Perse (Ère 3) : Se soigne après victoire", specialEn: "Persia (Era 3): Heals after victory" },
  royal_cataphract:   { id: "royal_cataphract",   era: 4, line: "cavalry", civ: "persia",   replaces: "cuirassier",       name: "Cataphracte royal ★",  nameEn: "Royal Cataphract ★",  icon: "🐴", atk: 24, def: 16, hp: 36, mov: 3, range: 1, cost: 64, tech: "logistics", special: "Perse (Ère 4) : Cavalerie blindée royale", specialEn: "Persia (Era 4): Royal armored cavalry" },

  // Vandales
  vandal_skirmisher:  { id: "vandal_skirmisher",  era: 1, line: "melee",   civ: "vandals",  replaces: "warrior",          name: "Éclaireur vandale ★",  nameEn: "Vandal Skirmisher ★", icon: "🔥", atk: 4,  def: 3,  hp: 13, mov: 3, range: 1, cost: 19, obsoleteBy: ["bronze"], upgradeTo: "vandal_lancer", special: "Vandales (Ère 1) : Rapide (3 MOUV)", specialEn: "Vandals (Era 1): Fast (3 MOV)" },
  vandal_lancer:      { id: "vandal_lancer",      era: 2, line: "cavalry", civ: "vandals",  replaces: "heavy_cavalry",    name: "Lancier vandale ★",    nameEn: "Vandal Lancer ★",     icon: "🐎", atk: 10, def: 6,  hp: 19, mov: 3, range: 1, cost: 34, tech: "wheel", obsoleteBy: ["horseback"], upgradeTo: "vandal_raider", special: "Vandales (Ère 2) : Raid frontalier", specialEn: "Vandals (Era 2): Border raid" },
  vandal_raider:      { id: "vandal_raider",      era: 3, line: "cavalry", civ: "vandals",  replaces: "cataphract",       name: "Pillard vandale ★",    nameEn: "Vandal Raider ★",     icon: "🔥", atk: 16, def: 10, hp: 26, mov: 3, range: 1, cost: 44, tech: "iron", obsoleteBy: ["logistics"], upgradeTo: "vandal_warlord", special: "Vandales (Ère 3) : Pillage rapide", specialEn: "Vandals (Era 3): Fast plunderer" },
  vandal_warlord:     { id: "vandal_warlord",     era: 4, line: "cavalry", civ: "vandals",  replaces: "cuirassier",       name: "Seigneur vandale ★",   nameEn: "Vandal Warlord ★",    icon: "💀", atk: 24, def: 15, hp: 36, mov: 3, range: 1, cost: 62, tech: "logistics", special: "Vandales (Ère 4) : Terreur de la mer", specialEn: "Vandals (Era 4): Terror of the sea" },

  // Macédoine
  macedon_hypaspist:  { id: "macedon_hypaspist",  era: 1, line: "melee",   civ: "macedon",  replaces: "warrior",          name: "Hypaspiste ★",         nameEn: "Hypaspist ★",         icon: "🛡", atk: 4,  def: 4,  hp: 14, mov: 2, range: 1, cost: 20, obsoleteBy: ["bronze"], upgradeTo: "pezhetairoi", special: "Macédoine (Ère 1) : Garde d'élite", specialEn: "Macedon (Era 1): Elite shield-bearer" },
  pezhetairoi:        { id: "pezhetairoi",        era: 2, line: "melee",   civ: "macedon",  replaces: "spearman",         name: "Phalange à sarisse ★", nameEn: "Sarissa Phalanx ★",   icon: "☀",  atk: 9,  def: 8,  hp: 19, mov: 2, range: 1, cost: 30, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "swordsman", special: "Macédoine (Ère 2) : Mur de piques", specialEn: "Macedon (Era 2): Wall of pikes" },
  hetairoi:           { id: "hetairoi",           era: 3, line: "cavalry", civ: "macedon",  replaces: "cataphract",       name: "Hétairoi ★",           nameEn: "Hetairoi ★",          icon: "🐴", atk: 16, def: 10, hp: 27, mov: 4, range: 1, cost: 48, tech: "horseback", obsoleteBy: ["logistics"], upgradeTo: "cuirassier", special: "Macédoine (Ère 3) : 4 MOUV, choc royal", specialEn: "Macedon (Era 3): 4 MOV royal shock" },
  argyraspides:       { id: "argyraspides",       era: 4, line: "melee",   civ: "macedon",  replaces: "imperial_guard",   name: "Argyraspides ★",       nameEn: "Silver Shields ★",    icon: "⚔",  atk: 23, def: 18, hp: 35, mov: 2, range: 1, cost: 62, tech: "metallurgy", special: "Macédoine (Ère 4) : Vétérans invaincus", specialEn: "Macedon (Era 4): Undefeated veterans" },

  // Babylone
  babylon_bowman:     { id: "babylon_bowman",     era: 1, line: "ranged",  civ: "babylon",  replaces: "archer",           name: "Archer de Babylone ★", nameEn: "Babylonian Bowman ★", icon: "🏹", atk: 5,  def: 4,  hp: 13, mov: 2, range: 2, cost: 22, tech: "archery", obsoleteBy: ["drill"], upgradeTo: "composite_archer", special: "Babylone (Ère 1) : Défenseur des remparts", specialEn: "Babylon (Era 1): Rampart defender" },
  babylon_chariot:    { id: "babylon_chariot",    era: 2, line: "cavalry", civ: "babylon",  replaces: "heavy_cavalry",    name: "Char de Marduk ★",     nameEn: "Marduk Chariot ★",    icon: "🛞", atk: 10, def: 7,  hp: 19, mov: 3, range: 1, cost: 34, tech: "wheel", obsoleteBy: ["horseback"], upgradeTo: "cataphract", special: "Babylone (Ère 2) : Char lourd royal", specialEn: "Babylon (Era 2): Royal heavy chariot" },
  ishtar_guard:       { id: "ishtar_guard",       era: 3, line: "melee",   civ: "babylon",  replaces: "swordsman",        name: "Garde d'Ishtar ★",     nameEn: "Ishtar Guard ★",      icon: "🦁", atk: 14, def: 13, hp: 26, mov: 2, range: 1, cost: 42, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "imperial_guard", special: "Babylone (Ère 3) : Garde loyale des portes", specialEn: "Babylon (Era 3): Loyal gate guard" },
  babylon_siege:      { id: "babylon_siege",      era: 4, line: "siege",   civ: "babylon",  replaces: "ballista",         name: "Bélier chaldéen ★",    nameEn: "Chaldean Siege Ram ★",icon: "🗼", atk: 25, def: 12, hp: 30, mov: 1, range: 2, cost: 64, tech: "concrete", special: "Babylone (Ère 4) : Engin de siège blindé", specialEn: "Babylon (Era 4): Armored siege engine" },

  // Ibères
  iberia_slinger:     { id: "iberia_slinger",     era: 1, line: "ranged",  civ: "iberia",   replaces: "archer",           name: "Frondeur baléare ★",   nameEn: "Balearic Slinger ★",  icon: "🎯", atk: 5,  def: 3,  hp: 13, mov: 2, range: 2, cost: 21, tech: "archery", obsoleteBy: ["drill"], upgradeTo: "composite_archer", special: "Ibères (Ère 1) : Tir de précision", specialEn: "Iberia (Era 1): Precision skirmisher" },
  caetrati:           { id: "caetrati",           era: 2, line: "melee",   civ: "iberia",   replaces: "spearman",         name: "Caetrati ★",           nameEn: "Caetrati ★",          icon: "🛡", atk: 8,  def: 8,  hp: 18, mov: 3, range: 1, cost: 30, tech: "bronze", obsoleteBy: ["iron"], upgradeTo: "falcata_warrior", special: "Ibères (Ère 2) : 3 MOUV, guérilla", specialEn: "Iberia (Era 2): 3 MOV guerrilla" },
  falcata_warrior:    { id: "falcata_warrior",    era: 3, line: "melee",   civ: "iberia",   replaces: "swordsman",        name: "Guerrier à falcata ★", nameEn: "Falcata Warrior ★",   icon: "🗡", atk: 15, def: 11, hp: 25, mov: 2, range: 1, cost: 41, tech: "iron", obsoleteBy: ["metallurgy"], upgradeTo: "imperial_guard", special: "Ibères (Ère 3) : Lame courbe redoutable", specialEn: "Iberia (Era 3): Deadly curved blade" },
  iberia_jinete:      { id: "iberia_jinete",      era: 4, line: "cavalry", civ: "iberia",   replaces: "cuirassier",       name: "Cavalier jinete ★",    nameEn: "Iberian Jinete ★",    icon: "🐎", atk: 23, def: 15, hp: 34, mov: 4, range: 1, cost: 62, tech: "logistics", special: "Ibères (Ère 4) : 4 MOUV, harcèlement", specialEn: "Iberia (Era 4): 4 MOV light shock" },

  // Scythes
  scythian_rider:     { id: "scythian_rider",     era: 1, line: "cavalry", civ: "scythia",  replaces: "cavalry",          name: "Éclaireur scythe ★",   nameEn: "Scythian Outrider ★", icon: "🐴", atk: 6,  def: 3,  hp: 14, mov: 4, range: 1, cost: 27, tech: "husbandry", obsoleteBy: ["wheel"], upgradeTo: "heavy_cavalry", special: "Scythes (Ère 1) : 4 MOUV des steppes", specialEn: "Scythia (Era 1): 4 MOV steppe rider" },
  saka_horse_archer:  { id: "saka_horse_archer",  era: 2, line: "ranged",  civ: "scythia",  replaces: "composite_archer", name: "Archer monté saka ★",  nameEn: "Saka Horse Archer ★", icon: "🏹", atk: 9,  def: 5,  hp: 16, mov: 4, range: 2, cost: 32, tech: "drill", obsoleteBy: ["mathematics"], upgradeTo: "crossbowman", special: "Scythes (Ère 2) : 4 MOUV, tir à cheval", specialEn: "Scythia (Era 2): 4 MOV mounted archer" },
  steppe_lancer:      { id: "steppe_lancer",      era: 3, line: "cavalry", civ: "scythia",  replaces: "cataphract",       name: "Lancier des steppes ★",nameEn: "Steppe Lancer ★",     icon: "🐎", atk: 16, def: 10, hp: 26, mov: 4, range: 1, cost: 46, tech: "horseback", obsoleteBy: ["logistics"], upgradeTo: "royal_scythian", special: "Scythes (Ère 3) : 4 MOUV, charge nomade", specialEn: "Scythia (Era 3): 4 MOV nomad charge" },
  royal_scythian:     { id: "royal_scythian",     era: 4, line: "cavalry", civ: "scythia",  replaces: "cuirassier",       name: "Cavalier royal scythe ★",nameEn: "Royal Scythian ★",  icon: "👑", atk: 24, def: 15, hp: 35, mov: 4, range: 1, cost: 63, tech: "logistics", special: "Scythes (Ère 4) : 4 MOUV, élite des steppes", specialEn: "Scythia (Era 4): 4 MOV steppe elite" },

  // Barbarian specials (kept for Era 1 & Era 4 Invasions)
  barb_warrior: { id: "barb_warrior", name: "Guerrier barbare", nameEn: "Barbarian Warrior", icon: "🪓", cost: 14, atk: 3, def: 1, mov: 2, hp: 10, range: 1, tech: null, era: 1, line: "melee", barbarianOnly: true, special: "Troupe barbare", specialEn: "Barbarian raider" },
  barb_warlord:       { id: "barb_warlord",       era: 4, line: "melee",   name: "Chef de guerre",      nameEn: "Barbarian Warlord",  icon: "💀", atk: 16, def: 12, hp: 32, mov: 2, range: 1, cost: 99, barbarianOnly: true, special: "Chef élite des Invasions Barbares (Ère 4)", specialEn: "Elite Invasion Warlord (Era 4)" },
  barb_raider:        { id: "barb_raider",        era: 4, line: "cavalry", name: "Cavalier des steppes",nameEn: "Steppe Raider",      icon: "🔥", atk: 17, def: 11, hp: 30, mov: 3, range: 1, cost: 99, barbarianOnly: true, special: "Pillard lourd des Invasions Barbares (Ère 4)", specialEn: "Heavy Invasion Raider (Era 4)" },
};

// ═══════════════════════════════════════════════════════════════════════════
// 4. LEGACY SAVE MIGRATION MAP + UNIT UPGRADE HELPER
// ═══════════════════════════════════════════════════════════════════════════
export const LEGACY_BLDG_MIGRATION: Record<string, string> = {
  harbor: "shrine",
  scriptorium: "scribe_hut",
  library_2: "library",
  library_3: "academy",
  observatory: "university",
  ancient_university: "university",
  water_tower: "baths",
  dispensary: "sewers",
  well: "public_well",
  drain: "cistern",
};

export function civUniqueUnitFor(cid: CivId, replacesStdId: string): string | null {
  const found = Object.values(UNITS_V1218).find((u) => u.civ === cid && u.replaces === replacesStdId);
  return found ? found.id : null;
}

export function isUnitObsoleteForCiv(unitId: string, civTechs: string[]): boolean {
  const u = UNITS_V1218[unitId];
  if (!u?.obsoleteBy?.length) return false;
  return u.obsoleteBy.some((t) => civTechs.includes(t));
}

export function unitUpgradeInfo(g: GameState, u: Unit): { toId: string; cost: number } | null {
  if (u.owner === "barbarian") return null;
  const def = UNITS_V1218[u.type];
  if (!def?.upgradeTo) return null;
  const civ = g.civs[u.owner];
  if (!civ) return null;
  // Prefer civ's unique replacement for the target standard unit if unlocked
  if (def.barbarianOnly) return null;
  const uniq = civUniqueUnitFor(u.owner, def.upgradeTo);
  const toId = uniq && canCivBuildUnit(civ, uniq, g, true) ? uniq : def.upgradeTo;
  const target = UNITS_V1218[toId];
  if (!target || !canCivBuildUnit(civ, toId, g, true)) return null;
  const diff = Math.max(8, target.cost - def.cost);
  const speedScale = g.speed === "fast" ? 0.5 : 1;
  const cost = Math.max(15, Math.round((diff * 2 + 25) * speedScale));
  return { toId, cost };
}

export function upgradeUnit(prev: GameState, unitId: string): GameState {
  const u = prev.units.find((x) => x.id === unitId);
  if (!u || u.owner === "barbarian") return prev;
  const info = unitUpgradeInfo(prev, u);
  if (!info) return prev;
  const civ = prev.civs[u.owner];
  if (civ.gold < info.cost) return prev;
  const target = UNITS_V1218[info.toId];
  const hpRatio = u.hp / Math.max(1, u.maxHp);
  const newUnits = prev.units.map((x) =>
    x.id !== unitId
      ? x
      : {
          ...x,
          type: info.toId,
          maxHp: target.hp,
          hp: Math.max(1, Math.min(target.hp, Math.round(target.hp * hpRatio))),
          moves: 0,
        }
  );
  return {
    ...prev,
    units: newUnits,
    civs: {
      ...prev.civs,
      [u.owner]: { ...civ, gold: Math.round((civ.gold - info.cost) * 100) / 100 },
    },
    log: [`⬆ ${defName(u.type)} amélioré en ${target.name} (-${info.cost} Or).`, ...prev.log],
  };
}

function defName(id: string): string {
  return UNITS_V1218[id]?.name ?? id;
}

export function migrateV1218(g: GameState, validBuildings: Record<string, BldgDef>): void {
  for (const c of g.cities) {
    const mapped: string[] = [];
    for (const bid of c.buildings) {
      const next = validBuildings[bid] ? bid : LEGACY_BLDG_MIGRATION[bid];
      if (next && validBuildings[next] && !mapped.includes(next)) mapped.push(next);
    }
    c.buildings = mapped;
    if (c.prod?.kind === "bldg" && !validBuildings[c.prod.id]) {
      const next = LEGACY_BLDG_MIGRATION[c.prod.id];
      if (next && validBuildings[next]) c.prod.id = next;
      else c.prod = null;
    }
  }
}
