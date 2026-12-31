import {
  naturalWonderRules,
  BUILDINGS,
  CATASTROPHE_MAP,
  CIVS,
  ERA_NAMES,
  FOUNDER_LABELS,
  FOUNDING,
  GREAT_PEOPLE,
  HANDCRAFTED_MAP_BY_ID,
  IMPROVEMENTS,
  CITY_PROJECTS,
  RESOURCES,
  SPECS,
  TECH_MAP,
  TERRAINS,
  UNITS,
  type CivId,
  type FounderEffect,
  type FoundingDef,
  type MapType,
  type SpecId,
} from "./engine";

export type Lang = "fr" | "en";
export const LANG_STORAGE_KEY = "imperium_lang";

export function loadSavedLang(): Lang {
  try {
    const v = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (v === "en" || v === "fr") return v;
  } catch {
    // ignore storage errors
  }
  return "fr";
}

export function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

const UI_FR: Record<string, string> = {
  // Home & modes
  subtitle: "Jeu de stratégie antique au tour par tour",
  mode_solo: "🏛 Partie Solo",
  mode_online: "🌐 Multijoueur en ligne",
  mode_hotseat: "📱 Hotseat local",
  mode_share: "📤 Partage de tour",
  resume_mp_title: "Partie en ligne en cours",
  resume_mp_btn: "🔄 Reprendre la partie",
  forget_session: "Oublier",
  choose_civ: "Choisissez votre civilisation (6 jouables)",
  choose_map: "Type de carte",
  map_continents: "🗺 2 Continents aléatoires",
  map_continents_desc: "10 cartes terrestres faites main tirées au sort · carte ronde est-ouest · 2 continents & mer peu profonde · Atlantide en plein océan",
  map_mediterranean: "🏛 Méditerranée historique",
  map_mediterranean_desc: "Carte classique du bassin méditerranéen (Perse à l'est)",
    map_pangaea: "🌍 Pangée",
    map_pangaea_desc: "Carte ronde est-ouest · un seul supercontinent, côtes découpées, mers intérieures, montagnes et fleuves · 6 départs espacés",
    map_earth: "🌎 Terre",
    map_earth_desc: "Carte ronde est-ouest (Pacifique rebouclé) · les continents de la Terre · départs tirés au sort",
    map_archipelago: "🏝 Archipel",
    map_archipelago_desc: "Carte ronde est-ouest · nombreuses îles reliées par la mer peu profonde · 3–4 villes par départ",
  start_solo: "⚔ Fonder ma civilisation",
  continue_solo: "📂 Continuer la partie Solo",
  load_save: "Importer une sauvegarde",
  // Online Lobby
  online_title: "🌐 Multijoueur en ligne (2 à 6 joueurs)",
  online_subtitle: "Jouez à distance sur mobile ou PC (MQTT temps réel, sans serveur dédié).",
  your_name: "Votre pseudo",
  create_room: "✨ Créer un salon",
  join_room: "🚪 Rejoindre un salon",
  room_code: "Code du salon",
  room_code_placeholder: "ex. ROMA-4821",
  connecting: "Connexion en cours…",
  lobby_title: "Salon",
  copy_code: "📋 Copier le code",
  copied: "✅ Copié !",
  players_count: "Joueurs",
  host_badge: "Hôte",
  ready_badge: "Prêt",
  waiting_badge: "En attente",
  founder_done: "Dirigeant créé",
  customize_founder: "📜 Récit de fondation & Dirigeant",
  ready_btn: "✅ Je suis prêt",
  unready_btn: "⏳ Pas encore prêt",
  launch_game: "⚔ Lancer la partie",
  need_two_players: "Il faut au moins 2 joueurs pour lancer la partie.",
  leave_lobby: "Quitter le salon",
  back_home: "← Accueil",
  // Hotseat
  hotseat_title: "📱 Hotseat local (2 à 6 joueurs)",
  hotseat_subtitle: "Passez l'appareil entre joueurs avec écran de confidentialité.",
  add_player: "+ Ajouter un joueur",
  remove_player: "Retirer",
  launch_hotseat: "⚔ Lancer le Hotseat",
  pass_device_title: "Passez l'appareil à",
  pass_device_btn: "👁 Afficher mon tour",
  // Turn Share
  share_title: "📤 Partage de tour (asynchrone)",
  share_subtitle: "Copiez/collez un code de tour (IMPMPZ:…) par SMS, WhatsApp ou e-mail.",
  import_turn_code: "Coller un code de tour",
  load_turn_btn: "📥 Charger ce tour",
  export_turn_btn: "📤 Copier le code du tour suivant",
  // Founding
  founding_title: "Récit de fondation",
  founding_name_label: "Nom de votre dirigeant",
  founding_question: "Question",
  founding_hidden_hint: "Les bonus exacts restent secrets jusqu'à la fin du questionnaire !",
  founding_summary_title: "Votre Dirigeant Fondateur",
  founding_begin: "⚔ Commencer l'aventure",
  founding_save_lobby: "✅ Valider pour le salon",
  founding_cancel: "Annuler",
  // Top bar & Tabs
  turn_label: "Tour",
  gold_label: "Or",
  sci_label: "Sci",
  cities_label: "Villes",
  end_turn: "Fin de tour",
  end_turn_short: "Fin tour",
  your_turn: "Votre tour",
  waiting_turn: "Tour de",
  tab_map: "Carte",
  tab_cities: "Villes",
  tab_army: "Armée",
  tab_tech: "Sciences",
  tab_trade: "Commerce",
  tab_diplo: "Diplomatie",
  tab_victory: "Victoires",
  tab_chat: "Chat",
  tab_rules: "Règles",
  tab_save: "Sauvegarde",
  // Menu
  menu_title: "Menu",
  menu_language: "Langue / Language",
  menu_resume: "Reprendre",
  menu_save: "Sauvegarder",
  menu_rules: "Règles & Aide",
  menu_home: "Retour à l'accueil",
  quit_to_menu: "🚪 Quitter vers le menu principal",
  // In-game cards & actions
  found_city: "⛺ Fonder une ville",
  build_road: "🛣 Construire une route",
  improve_tile: "🔨 Aménager",
  fortify: "🛡 Fortifier",
  heal: "💚 Soigner",
  merge_gp: "🌟 Fusionner le Personnage illustre",
  attack: "⚔ Attaquer",
  move: "Déplacer",
  production: "Production",
  choose_prod: "Choisir une production",
  buildings_section: "Bâtiments",
  units_section: "Unités",
  wonders_section: "Merveilles",
  projects_section: "Projets",
  hygiene_label: "Hygiène",
  loyalty_label: "Loyauté",
  pop_label: "Pop",
  food_label: "Nourr.",
  prod_label: "Prod.",
  def_label: "DÉF",
  atk_label: "ATT",
  hp_label: "PV",
  mov_label: "MOUV",
  cost_label: "Coût",
  upkeep_label: "Entretien",
  // Diplomacy & Chat
  peace: "Paix",
  war: "Guerre",
  declare_war: "⚔ Déclarer la guerre",
  propose_peace: "🕊 Proposer la paix",
  road_pact: "🛣 Pacte routier",
  tribute: "🪙 Tribut",
  chat_placeholder: "Écrire un message…",
  chat_send: "Envoyer",
  // Events & Alerts
  dark_age_title: "🌑 Âge sombre",
  invasions_title: "🔥 Invasions barbares",
  catastrophe_title: "⚠ Catastrophe",
  victory_title: "🏆 Victoire !",
  defeat_title: "💀 Défaite",
  close: "Fermer",
  ok: "OK",
  confirm: "Confirmer",
  cancel: "Annuler",
  unique_unit_label: "Unité unique",
  unique_bldg_label: "Bâtiment unique",
  trait_label: "Trait",
  rules_xp_summary: "Paliers d'attaque XP : +1 ATT à 10 XP · +2 ATT à 30 XP · +3 ATT max à 100 XP (+5 XP par victoire ou ruine XP).",
  rules_ruins_summary: "Ruines antiques : Carte de la région (30 %), petite somme d'Or (23,3 %), Science (23,3 %) ou +5 XP (23,3 %).",
  civ_count_label: "Nombre de civilisations",
  civ_count_hint: "2 à {max} civilisations (les Vandales restent un royaume barbare séparé).",
  civ_count_item: "{n} civs",
};

const UI_EN: Record<string, string> = {
  // Home & modes
  subtitle: "Turn-based ancient 4X strategy game",
  mode_solo: "🏛 Solo Game",
  mode_online: "🌐 Online Multiplayer",
  mode_hotseat: "📱 Local Hotseat",
  mode_share: "📤 Turn Sharing",
  resume_mp_title: "Active Online Game",
  resume_mp_btn: "🔄 Resume Game",
  forget_session: "Forget",
  choose_civ: "Choose your civilization (6 playable)",
  choose_map: "Map Type",
  map_continents: "🗺 2 Random Continents",
  map_continents_desc: "10 handcrafted world maps drawn randomly · round east–west globe · 2 continents & shallow sea · Atlantis in deep ocean",
  map_mediterranean: "🏛 Historical Mediterranean",
  map_mediterranean_desc: "Classic Mediterranean basin map (Persia in the east)",
    map_pangaea: "🌍 Pangaea",
    map_pangaea_desc: "Round east–west globe · one supercontinent with jagged coasts, inland seas, mountains and rivers · 6 spaced starts",
    map_earth: "🌎 Earth",
    map_earth_desc: "Round east–west globe (Pacific wrap) · Earth's continents · random starts",
    map_archipelago: "🏝 Archipelago",
    map_archipelago_desc: "Round east–west globe · many islands linked by shallow seas · room for 3–4 cities per start",
  start_solo: "⚔ Found My Civilization",
  continue_solo: "📂 Continue Solo Game",
  load_save: "Import Save",
  // Online Lobby
  online_title: "🌐 Online Multiplayer (2 to 6 players)",
  online_subtitle: "Play remotely on mobile or desktop (real-time MQTT, no dedicated server).",
  your_name: "Your nickname",
  create_room: "✨ Create Room",
  join_room: "🚪 Join Room",
  room_code: "Room Code",
  room_code_placeholder: "e.g. ROMA-4821",
  connecting: "Connecting…",
  lobby_title: "Room",
  copy_code: "📋 Copy Code",
  copied: "✅ Copied!",
  players_count: "Players",
  host_badge: "Host",
  ready_badge: "Ready",
  waiting_badge: "Waiting",
  founder_done: "Leader created",
  customize_founder: "📜 Founding Story & Leader",
  ready_btn: "✅ I'm Ready",
  unready_btn: "⏳ Not Ready Yet",
  launch_game: "⚔ Launch Game",
  need_two_players: "At least 2 players are required to start.",
  leave_lobby: "Leave Room",
  back_home: "← Home",
  // Hotseat
  hotseat_title: "📱 Local Hotseat (2 to 6 players)",
  hotseat_subtitle: "Pass the device between players with a privacy screen.",
  add_player: "+ Add Player",
  remove_player: "Remove",
  launch_hotseat: "⚔ Start Hotseat",
  pass_device_title: "Pass the device to",
  pass_device_btn: "👁 Reveal My Turn",
  // Turn Share
  share_title: "📤 Turn Sharing (Async)",
  share_subtitle: "Copy/paste a turn code (IMPMPZ:…) via SMS, WhatsApp, or email.",
  import_turn_code: "Paste a turn code",
  load_turn_btn: "📥 Load Turn",
  export_turn_btn: "📤 Copy Next Turn Code",
  // Founding
  founding_title: "Founding Story",
  founding_name_label: "Leader Name",
  founding_question: "Question",
  founding_hidden_hint: "Exact bonuses remain hidden until you finish the Sage's questions!",
  founding_summary_title: "Your Founding Leader",
  founding_begin: "⚔ Begin the Adventure",
  founding_save_lobby: "✅ Save for Room",
  founding_cancel: "Cancel",
  // Top bar & Tabs
  turn_label: "Turn",
  gold_label: "Gold",
  sci_label: "Sci",
  cities_label: "Cities",
  end_turn: "End Turn",
  end_turn_short: "End Turn",
  your_turn: "Your Turn",
  waiting_turn: "Turn of",
  tab_map: "Map",
  tab_cities: "Cities",
  tab_army: "Army",
  tab_tech: "Sciences",
  tab_trade: "Trade",
  tab_diplo: "Diplomacy",
  tab_victory: "Victories",
  tab_chat: "Chat",
  tab_rules: "Rules",
  tab_save: "Save",
  // Menu
  menu_title: "Menu",
  menu_language: "Language / Langue",
  menu_resume: "Resume",
  menu_save: "Save Game",
  menu_rules: "Rules & Help",
  menu_home: "Back to Home",
  quit_to_menu: "🚪 Quit to Main Menu",
  // In-game cards & actions
  found_city: "⛺ Found City",
  build_road: "🛣 Build Road",
  improve_tile: "🔨 Improve Tile",
  fortify: "🛡 Fortify",
  heal: "💚 Heal",
  merge_gp: "🌟 Merge Great Person",
  attack: "⚔ Attack",
  move: "Move",
  production: "Production",
  choose_prod: "Choose Production",
  buildings_section: "Buildings",
  units_section: "Units",
  wonders_section: "Wonders",
  projects_section: "Projects",
  hygiene_label: "Hygiene",
  loyalty_label: "Loyalty",
  pop_label: "Pop",
  food_label: "Food",
  prod_label: "Prod.",
  def_label: "DEF",
  atk_label: "ATK",
  hp_label: "HP",
  mov_label: "MOV",
  cost_label: "Cost",
  upkeep_label: "Upkeep",
  // Diplomacy & Chat
  peace: "Peace",
  war: "War",
  declare_war: "⚔ Declare War",
  propose_peace: "🕊 Propose Peace",
  road_pact: "🛣 Road Pact",
  tribute: "🪙 Tribute",
  chat_placeholder: "Write a message…",
  chat_send: "Send",
  // Events & Alerts
  dark_age_title: "🌑 Dark Age",
  invasions_title: "🔥 Barbarian Invasions",
  catastrophe_title: "⚠ Catastrophe",
  victory_title: "🏆 Victory!",
  defeat_title: "💀 Defeat",
  close: "Close",
  ok: "OK",
  confirm: "Confirm",
  cancel: "Cancel",
  unique_unit_label: "Unique Unit",
  unique_bldg_label: "Unique Building",
  trait_label: "Trait",
  rules_xp_summary: "XP Attack Tiers: +1 ATK at 10 XP · +2 ATK at 30 XP · +3 ATK max at 100 XP (+5 XP per victory or XP ruin).",
  rules_ruins_summary: "Ancient Ruins: Regional Map (30%), small Gold cache (23.3%), Science points (23.3%), or +5 XP (23.3%).",
  civ_count_label: "Number of civilizations",
  civ_count_hint: "2 to {max} civilizations (Vandals remain a separate barbarian kingdom).",
  civ_count_item: "{n} civs",
};

export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let out = (lang === "en" ? UI_EN[key] : UI_FR[key]) ?? UI_FR[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
  }
  return out;
}

const CIV_EN: Record<CivId, string> = {
  rome: "Rome",
  carthage: "Carthage",
  gaul: "Gaul",
  greece: "Greece",
  egypt: "Egypt",
  persia: "Persia",
  macedon: "Macedon",
  babylon: "Babylon",
  iberia: "Iberians",
  scythia: "Scythians",
  vandals: "Vandal Kingdom",
};

export function tCiv(lang: Lang, id: CivId): string {
  return lang === "en" ? (CIV_EN[id] ?? CIVS[id]?.name ?? id) : (CIVS[id]?.name ?? id);
}

const TERRAIN_EN: Record<string, string> = {
  ocean: "Deep Ocean",
  coast: "Shallow Sea",
  plains: "Plains",
  river_valley: "River Valley",
  forest: "Forest",
  hills: "Hills",
  mountains: "Mountains",
  desert: "Desert",
  marsh: "Marsh",
};

export function tTerrain(lang: Lang, id: string): string {
  return lang === "en" ? (TERRAIN_EN[id] ?? TERRAINS[id as keyof typeof TERRAINS]?.name ?? id) : (TERRAINS[id as keyof typeof TERRAINS]?.name ?? id);
}

const RES_EN: Record<string, string> = {
  wheat: "Wheat",
  wine: "Wine",
  horses: "Horses",
  iron: "Iron",
  marble: "Marble",
  gold_ore: "Gold Ore",
  timber: "Timber",
  fish: "Fish",
};

export function tRes(lang: Lang, id: string): string {
  return lang === "en" ? (RES_EN[id] ?? RESOURCES[id as keyof typeof RESOURCES]?.name ?? id) : (RESOURCES[id as keyof typeof RESOURCES]?.name ?? id);
}

const IMP_EN: Record<string, string> = {
  farm: "Farm",
  mine: "Mine",
  quarry: "Quarry",
  lumbermill: "Lumbermill",
  plantation: "Plantation",
  pasture: "Pasture",
  fishery: "Fishery",
  road: "Road",
};

export function tImp(lang: Lang, id: string): string {
  return lang === "en" ? (IMP_EN[id] ?? IMPROVEMENTS[id as keyof typeof IMPROVEMENTS]?.name ?? id) : (IMPROVEMENTS[id as keyof typeof IMPROVEMENTS]?.name ?? id);
}

const UNIT_EN: Record<string, [string, string]> = {
  settler: ["Settler", "Founds a city (-1 Pop on recruitment)"],
  worker: ["Worker", "3 tile improvement charges"],
  warrior: ["Warrior", "Versatile core melee unit"],
  archer: ["Archer", "Ranged attack (range 2)"],
  spearman: ["Spearman", "Strong defensive unit"],
  cavalry: ["Cavalry", "Fast mounted unit (3 MOV)"],
  catapult: ["Catapult", "Siege range 2 (+3 ATK vs cities)"],
  galley: ["Galley", "Naval ship (explores shipwrecks)"],
  legion: ["Legionary ★", "Rome: Boosted attack & discipline"],
  elephant: ["War Elephant ★", "Carthage: Heavy assault colossus"],
  gallic_warrior: ["Gallic Warrior ★", "Gaul: +1 ATK in forest"],
  hoplite: ["Hoplite ★", "Greece: Impenetrable phalanx"],
  chariot: ["War Chariot ★", "Egypt: Lightning raid (3 MOV)"],
  immortal: ["Immortal ★", "Persia: Elite versatile guard (6 ATK, 5 DEF, 2 MOV)"],
  vandal_raider: ["Vandal Raider ★", "Vandal Kingdom: Aggressive raider"],
  great_person: ["Great Person", "One-time merge with a city or, for some, an army"],
  barb_warrior: ["Barbarian Warrior", "Barbarian raider"],
  barb_warlord: ["Barbarian Warlord", "Barbarian Invasions elite (Era 4)"],
  barb_raider: ["Steppe Rider", "Heavy Barbarian Invasions raider (Era 4)"],
};

export function tUnit(lang: Lang, id: string): string {
  return lang === "en" ? (UNITS[id]?.nameEn ?? UNIT_EN[id]?.[0] ?? UNITS[id]?.name ?? id) : (UNITS[id]?.name ?? id);
}

export function tUnitSpecial(lang: Lang, id: string): string {
  return lang === "en" ? (UNITS[id]?.specialEn ?? UNIT_EN[id]?.[1] ?? UNITS[id]?.special ?? "") : (UNITS[id]?.special ?? "");
}

const BLDG_EN: Record<string, [string, string]> = {
  granary: ["Granary", "+2 Food"],
  workshop: ["Workshop", "+3 Prod"],
  shrine: ["Shrine", "+2 Gold, +1 Food"],
  barracks: ["Barracks", "+1 ATK & +2 HP to trained units"],
  walls: ["Walls", "+4 City DEF"],
  library: ["Library", "+3 Science"],
  market: ["Market", "+4 Gold"],
  harbor: ["Harbor", "+2 Food, +3 Gold (coastal)"],
  temple: ["Temple", "+2 Food, +2 Gold, +1 Sci"],
  cistern: ["Cistern", "+2 Hygiene"],
  latrines: ["Public Latrines", "+2 Hygiene"],
  public_aqueduct: ["Public Aqueduct", "+4 Hygiene"],
  baths: ["Roman Baths", "+4 Hygiene, +1 Food, +1 Sci"],
  hospital: ["Hospital", "+5 Hygiene, faster healing"],
  sewers: ["Sewers", "+5 Hygiene"],
  aqueduct: ["Aqueduct ★", "Rome: +4 Food, +2 Sci, ×2 city healing (+8 HP)"],
  cothon: ["Cothon ★", "Carthage: +4 Gold, +2 Prod, +2 Naval MOV"],
  sacred_grove: ["Sacred Grove ★", "Gaul: +3 Food, +3 Sci, +2 Hygiene"],
  academy: ["Academy ★", "Greece: +5 Science, +2 Gold"],
  nilometer: ["Nilometer ★", "Egypt: +4 Food, +3 Gold/turn"],
  royal_garden: ["Royal Paradise ★", "Persia: +3 Food, +3 Gold/turn, +4 Hygiene"],
  nat_persia_1: ["Royal Road", "Persia National Wonder (Era 1): +2 Prod, +5 Gold"],
  nat_persia_2: ["Gate of All Nations", "Persia National Wonder (Era 2): +4 Sci, +4 Gold"],
  nat_persia_3: ["Apadana of Persepolis", "Persia National Wonder (Era 3): +5 Prod, +6 Gold"],
  nat_persia_4: ["Palace of Ctesiphon", "Persia National Wonder (Era 4): +6 Prod, +5 Sci, +4 Gold"],
  nat_persia_1_ill: ["Tomb of Pasargadae", "Persia Great Wonder (Era 1): +1 Food, +2 Prod, +2 Gold + summons Cyrus the Great"],
  nat_persia_2_ill: ["Behistun Inscription", "Persia Great Wonder (Era 2): +1 Food, +2 Prod, +3 Gold, +1 Sci + summons Darius I"],
  nat_persia_3_ill: ["Fire Temple of Atar", "Persia Great Wonder (Era 3): +2 Food, +1 Prod, +2 Gold, +2 Sci + summons Zoroaster"],
  nat_persia_4_ill: ["Admiralty of Halicarnassus", "Persia Great Wonder (Era 4): +1 Food, +2 Prod, +3 Gold, +2 Sci + summons Artemisia"],
  w_victory_science: ["Grand Universal Observatory", "Science Victory Wonder: requires all 48 technologies"],
  w_victory_trade: ["Grand World Emporium", "Trade Victory Wonder: requires at least 80% of world trade"],
};

export function tBldg(lang: Lang, id: string): string {
  return lang === "en" ? (BUILDINGS[id]?.nameEn ?? BLDG_EN[id]?.[0] ?? BUILDINGS[id]?.name ?? id) : (BUILDINGS[id]?.name ?? id);
}

export function tBldgDesc(lang: Lang, id: string): string {
  return lang === "en" ? (BUILDINGS[id]?.descEn ?? BLDG_EN[id]?.[1] ?? BUILDINGS[id]?.desc ?? "") : (BUILDINGS[id]?.desc ?? "");
}

const PROJ_EN: Record<string, string> = {
  gold_proj: "Imperial Mint (+Gold)",
  sci_proj: "Scholarly Research (+Science)",
  festival: "Civic Festival (+Loyalty)",
  hygiene_proj: "Sanitation Campaign (+Hygiene)",
};

export function tProject(lang: Lang, id: string): string {
  return lang === "en" ? (PROJ_EN[id] ?? CITY_PROJECTS[id]?.name ?? id) : (CITY_PROJECTS[id]?.name ?? id);
}

const TECH_EN: Record<string, [string, string]> = {
  agriculture: ["Agriculture", "Unlocks Farm, Granary & Pyramids"],
  roads: ["Roads", "Unlocks Roads (×2 movement)"],
  mining: ["Mining & Quarrying", "Unlocks Mine, Quarry & Workshop (+3P)"],
  pottery: ["Pottery", "Unlocks Plantation, Shrine & Cistern (+2 Hygiene)"],
  husbandry: ["Animal Husbandry", "Unlocks Pasture & Cavalry"],
  sailing: ["Coastal Sailing", "Galley, Harbor, Fishery; coastal embarkation"],
  archery: ["Archery", "Unlocks Archer (range 2)"],
  oral: ["Oral Tradition", "+1 Science in every city"],
  fishing: ["Fishing", "+1 Food in every city"],
  weaving: ["Weaving", "+1 Gold in every city"],
  woodwork: ["Woodworking", "+1 Prod in every city"],
  rituals: ["Funerary Rituals", "+1 Food in every city"],
  trade_routes: ["Trade Routes", "Gold income on roads linking 2 cities"],
  bronze: ["Bronze Working", "Unlocks Barracks, Spearman, Hoplite ★"],
  masonry: ["Masonry", "Unlocks Walls (+4 DEF) & Lumbermill"],
  writing: ["Writing", "Unlocks Library (+3 Sci) & Great Library"],
  wheel: ["The Wheel", "Unlocks War Chariot ★ & faster roads"],
  trade: ["Commerce", "Unlocks Market (+4 Gold) & Cothon ★"],
  calendar: ["Calendar", "Unlocks Temple & Nilometer ★"],
  shipbuilding: ["Shipbuilding", "Deep ocean embarkation & Galleys"],
  irrigation: ["Irrigation", "+1 Food in every city · Unlocks Public Latrines & Royal Paradise ★"],
  iron: ["Iron Working", "Unlocks Legionary ★, Elephant ★, Gallic Warrior ★ & Immortal ★"],
  engineering: ["Engineering", "Unlocks Catapult, Aqueduct ★ & Colosseum"],
  philosophy: ["Philosophy", "Unlocks Academy ★ & Pantheon"],
  mathematics: ["Mathematics", "+2 Science in every city"],
  medicine: ["Medicine", "+1 Food & Hospital (+5 Hygiene)"],
  currency: ["Currency", "+2 Gold in every city"],
  hydraulics: ["Hydraulics", "+2 Food & Sewers (+5 Hygiene)"],
};

export function tTech(lang: Lang, id: string): string {
  return lang === "en" ? (TECH_EN[id]?.[0] ?? TECH_MAP[id]?.name ?? id) : (TECH_MAP[id]?.name ?? id);
}

export function tTechDesc(lang: Lang, id: string): string {
  return lang === "en" ? (TECH_EN[id]?.[1] ?? TECH_MAP[id]?.desc ?? "") : (TECH_MAP[id]?.desc ?? "");
}

const SPEC_EN: Record<SpecId, { name: string; desc: string }> = {
  agri: { name: "Agricultural Boom", desc: "+15% Food in all cities" },
  build: { name: "Master Builders", desc: "+15% Production in all cities" },
  trade: { name: "Merchant Networks", desc: "+20% Total Gold" },
  learn: { name: "Scholarly Academies", desc: "+15% Total Science" },
  war: { name: "Martial Doctrine", desc: "+1 ATK to all military units" },
  explore: { name: "Exploration & Logistics", desc: "+1 MOV to civilian units & +1 vision" },
};

export function tSpec(lang: Lang, id: SpecId): { name: string; desc: string } {
  return lang === "en" ? SPEC_EN[id] : SPECS[id];
}

const ERA_EN: Record<number, string> = {
  1: "Era I — Archaic",
  2: "Era II — Classical",
  3: "Era III — Republic",
  4: "Era IV — Empire",
};

export function tEra(lang: Lang, era: number): string {
  return lang === "en" ? (ERA_EN[era] ?? ERA_NAMES[era] ?? `Era ${era}`) : (ERA_NAMES[era] ?? `Ère ${era}`);
}

const GP_EN: Record<string, string> = {
  gp_persia_1: "Cyrus the Great",
  gp_persia_2: "Darius I",
  gp_persia_3: "Zoroaster",
  gp_persia_4: "Artemisia",
};

export function tGreatPerson(lang: Lang, id: string): string {
  return lang === "en" ? (GP_EN[id] ?? GREAT_PEOPLE[id]?.name ?? id) : (GREAT_PEOPLE[id]?.name ?? id);
}

const FOUNDER_EN: Record<FounderEffect, [string, string]> = {
  atk: ["+", " ATK for military units"],
  def: ["+", " DEF for military units"],
  hp: ["+", " max HP for new military units"],
  food: ["+", " Food per city"],
  prod: ["+", " Production per city"],
  gold: ["+", " Gold per city"],
  sci: ["+", " Science per city"],
  foodPct: ["+", "% Food"],
  prodPct: ["+", "% Production"],
  goldPct: ["+", "% City Gold"],
  sciPct: ["+", "% Science"],
  trade: ["+", "% Trade route income"],
  hygiene: ["+", " Hygiene per city"],
  growth: ["+", "% City growth"],
  cityDef: ["+", " City DEF"],
  upkeep: ["-", "% Military upkeep"],
  wonderCost: ["-", "% Wonder cost"],
  buildingCost: ["-", "% Regular building cost"],
  unitCost: ["-", "% Unit cost"],
  workerMov: ["+", " Worker MOV"],
  workerCharges: ["+", " Worker charge(s)"],
  navalMov: ["+", " Naval MOV"],
  navalAtk: ["+", " Naval ATK"],
  range: ["+", " Ranged attack"],
  captureGold: ["+", " Gold on city capture"],
  militaryMov: ["+", " Military MOV"],
};

export function tFounderEffect(lang: Lang, key: FounderEffect, val: number): string {
  const pair = lang === "en" ? FOUNDER_EN[key] : FOUNDER_LABELS[key];
  if (!pair) return `+${val} ${key}`;
  return `${pair[0]}${val}${pair[1]}`;
}

const FOUNDING_EN: Record<string, FoundingDef> = {
  rome: {
    identity: "A civilization of law, discipline, and monumental engineering, destined to unite peoples under one order.",
    story: "Upon the hills of the Palatine, a gathering rises to leave the dark age behind and found a civilization. What kind of civilization shall we become?",
    sage: "The Old Sage of the Palatine",
    defaultName: "Romulus",
    titles: ["Consul", "Guardian of Law", "Eternal Builder"],
    q: [
      {
        q: "When fear divides the people, what should authority rest upon?",
        a: [
          { text: "On the strength of those who march in the front line.", trait: "Conqueror", effects: FOUNDING.rome.q[0].a[0].effects },
          { text: "On the law, protecting everyone behind the same walls.", trait: "Lawgiver", effects: FOUNDING.rome.q[0].a[1].effects },
          { text: "On roads, aqueducts, and great works that bind the realm.", trait: "Master Builder", effects: FOUNDING.rome.q[0].a[2].effects },
        ],
      },
      {
        q: "What shall be the pride of Rome across the Mediterranean?",
        a: [
          { text: "Disciplined legions feared on every border.", trait: "Imperator", effects: FOUNDING.rome.q[1].a[0].effects },
          { text: "Prosperous cities fed by fertile valleys and baths.", trait: "Father of Cities", effects: FOUNDING.rome.q[1].a[1].effects },
          { text: "Wonders of marble and bustling merchant forums.", trait: "Patron of Rome", effects: FOUNDING.rome.q[1].a[2].effects },
        ],
      },
      {
        q: "How should Rome treat newly conquered or neighboring lands?",
        a: [
          { text: "Integrate them through trade roads and Roman citizenship.", trait: "Unifier", effects: FOUNDING.rome.q[2].a[0].effects },
          { text: "Fortify every frontier and keep the army ever ready.", trait: "Border Warden", effects: FOUNDING.rome.q[2].a[1].effects },
          { text: "Build academies and libraries to spread Roman knowledge.", trait: "Enlightened Consul", effects: FOUNDING.rome.q[2].a[2].effects },
        ],
      },
    ],
  },
  carthage: {
    identity: "A maritime republic of bold navigators, wealthy ports, and unstoppable war elephants.",
    story: "On the sunlit shores of Byrsa, Phoenician exiles gather around the harbor fire to forge a new destiny. What empire of the seas shall we build?",
    sage: "The Navigator of Byrsa",
    defaultName: "Dido",
    titles: ["Suffete", "Master of the Seas", "Lord of Commerce"],
    q: [
      {
        q: "What is the true foundation of Carthage's power?",
        a: [
          { text: "Our fleets ruling every strait and trade lane.", trait: "Admiral", effects: FOUNDING.carthage.q[0].a[0].effects },
          { text: "Our golden treasuries and merchant guilds.", trait: "Merchant Prince", effects: FOUNDING.carthage.q[0].a[1].effects },
          { text: "Our war elephants and fearless mercenaries.", trait: "Warlord", effects: FOUNDING.carthage.q[0].a[2].effects },
        ],
      },
      {
        q: "Where should Carthage invest its first great riches?",
        a: [
          { text: "In grand harbors and coastal shipyards.", trait: "Port Architect", effects: FOUNDING.carthage.q[1].a[0].effects },
          { text: "In fertile estates and granaries for growing cities.", trait: "Agronomist", effects: FOUNDING.carthage.q[1].a[1].effects },
          { text: "In scholars, charts, and astronomical navigation.", trait: "Explorer", effects: FOUNDING.carthage.q[1].a[2].effects },
        ],
      },
      {
        q: "When rivals challenge our trade supremacy, how do we answer?",
        a: [
          { text: "Strike swiftly across land and sea before they prepare.", trait: "Bold Strategist", effects: FOUNDING.carthage.q[2].a[0].effects },
          { text: "Outbuild and out-trade them until they depend on us.", trait: "Grand Financier", effects: FOUNDING.carthage.q[2].a[1].effects },
          { text: "Fortify our ports and outlast any siege.", trait: "Defender of Byrsa", effects: FOUNDING.carthage.q[2].a[2].effects },
        ],
      },
    ],
  },
  gaul: {
    identity: "A fierce confederation of woodland clans, sacred groves, and skilled artisans.",
    story: "Beneath the ancient oaks of Bibracte, the chiefs of the tribes assemble around the sacred fire. What spirit shall unite Gaul?",
    sage: "The Druid of the Sacred Grove",
    defaultName: "Vercingetorix",
    titles: ["High Chief", "Shield of the Clans", "Keeper of the Oaks"],
    q: [
      {
        q: "What binds the free tribes of Gaul together?",
        a: [
          { text: "Courage in battle and mastery of our forests.", trait: "Fierce Chieftain", effects: FOUNDING.gaul.q[0].a[0].effects },
          { text: "The wisdom of the druids and sacred groves.", trait: "Druid King", effects: FOUNDING.gaul.q[0].a[1].effects },
          { text: "Rich harvests and thriving oppida.", trait: "Lord of Oppida", effects: FOUNDING.gaul.q[0].a[2].effects },
        ],
      },
      {
        q: "How shall our craftsmen and warriors prepare for the coming eras?",
        a: [
          { text: "Forge fine iron blades and swift warbands.", trait: "Master Smith", effects: FOUNDING.gaul.q[1].a[0].effects },
          { text: "Clear roads and expand our workshops.", trait: "Builder of Clans", effects: FOUNDING.gaul.q[1].a[1].effects },
          { text: "Trade amber, gold, and timber across all lands.", trait: "Clan Trader", effects: FOUNDING.gaul.q[1].a[2].effects },
        ],
      },
      {
        q: "When foreign empires march toward our borders, what is our strength?",
        a: [
          { text: "Impregnable hill forts and loyal defenders.", trait: "Bastion of Gaul", effects: FOUNDING.gaul.q[2].a[0].effects },
          { text: "Relentless ambushes and swift counterattacks.", trait: "Wolf of the Woods", effects: FOUNDING.gaul.q[2].a[1].effects },
          { text: "United alliances and deep wisdom.", trait: "Voice of the Assembly", effects: FOUNDING.gaul.q[2].a[2].effects },
        ],
      },
    ],
  },
  greece: {
    identity: "A beacon of philosophy, science, maritime mastery, and unbreakable hoplite phalanxes.",
    story: "At the foot of the Acropolis, citizens, philosophers, and sailors debate the future of the polis. Which ideal shall guide Greece?",
    sage: "The Philosopher of the Agora",
    defaultName: "Pericles",
    titles: ["Strategos", "Light of the Polis", "First Citizen"],
    q: [
      {
        q: "What makes a Greek city truly immortal?",
        a: [
          { text: "Its academies, philosophers, and scientific discoveries.", trait: "Philosopher King", effects: FOUNDING.greece.q[0].a[0].effects },
          { text: "Its unbreakable phalanx of citizen-hoplites.", trait: "Polemarch", effects: FOUNDING.greece.q[0].a[1].effects },
          { text: "Its marble temples and world-famous wonders.", trait: "Patron of Arts", effects: FOUNDING.greece.q[0].a[2].effects },
        ],
      },
      {
        q: "How should Greece expand its influence across the known world?",
        a: [
          { text: "Through naval expeditions and island colonies.", trait: "Thalassocrat", effects: FOUNDING.greece.q[1].a[0].effects },
          { text: "Through flourishing trade and silver coinage.", trait: "Agora Master", effects: FOUNDING.greece.q[1].a[1].effects },
          { text: "Through bold military campaigns led by heroes.", trait: "Hegemon", effects: FOUNDING.greece.q[1].a[2].effects },
        ],
      },
      {
        q: "What legacy do you leave to future generations?",
        a: [
          { text: "Knowledge that illuminates every era.", trait: "Sage of Athens", effects: FOUNDING.greece.q[2].a[0].effects },
          { text: "Healthy, thriving cities blessed by medicine and baths.", trait: "Civic Reformer", effects: FOUNDING.greece.q[2].a[1].effects },
          { text: "Victories sung by poets for millennia.", trait: "Legend of Hellas", effects: FOUNDING.greece.q[2].a[2].effects },
        ],
      },
    ],
  },
  egypt: {
    identity: "An eternal kingdom of fertile river valleys, monumental wonders, and golden prosperity.",
    story: "Along the banks of the Nile, priests and builders await the rising waters to inaugurate a new dynasty. What shall define Egypt?",
    sage: "The High Scribe of Memphis",
    defaultName: "Ramses",
    titles: ["Pharaoh", "Lord of the Two Lands", "Son of Ra"],
    q: [
      {
        q: "What gift of the Nile shall you elevate above all others?",
        a: [
          { text: "Endless harvests feeding mighty cities.", trait: "Lord of Harvests", effects: FOUNDING.egypt.q[0].a[0].effects },
          { text: "Colossal pyramids and eternal temples.", trait: "Great Architect", effects: FOUNDING.egypt.q[0].a[1].effects },
          { text: "Golden trade flowing from desert to sea.", trait: "Golden Pharaoh", effects: FOUNDING.egypt.q[0].a[2].effects },
        ],
      },
      {
        q: "How will you protect the Two Lands from invaders?",
        a: [
          { text: "With lightning war chariots sweeping the plains.", trait: "Chariot King", effects: FOUNDING.egypt.q[1].a[0].effects },
          { text: "With fortified cities and watchful garrisons.", trait: "Shield of the Nile", effects: FOUNDING.egypt.q[1].a[1].effects },
          { text: "With diplomacy, wealth, and towering prestige.", trait: "Diplomat of Ra", effects: FOUNDING.egypt.q[1].a[2].effects },
        ],
      },
      {
        q: "What shall the scribes carve into the obelisks of your reign?",
        a: [
          { text: "That Egypt mastered astronomy, medicine, and writing.", trait: "Keeper of Wisdom", effects: FOUNDING.egypt.q[2].a[0].effects },
          { text: "That every province flourished with canals and workers.", trait: "Master of Canals", effects: FOUNDING.egypt.q[2].a[1].effects },
          { text: "That no wonder on earth rivaled our monuments.", trait: "Immortal Builder", effects: FOUNDING.egypt.q[2].a[2].effects },
        ],
      },
    ],
  },
  persia: {
    identity: "An empire of Royal Roads, enlightened tolerance, and lush paradise gardens linking East and West.",
    story: "Upon the high plateau of Persepolis, the Iranian tribes gather at dawn to forge a universal kingdom. What kind of empire shall we become?",
    sage: "The Magus of Ecbatana",
    defaultName: "Cyrus",
    titles: ["King of Kings", "Lord of the Four Quarters", "Master of the Royal Road"],
    q: [
      {
        q: "How should one rule so many diverse peoples?",
        a: [
          { text: "Through prosperous satrapies linked by swift Royal Roads.", trait: "Road Builder", effects: FOUNDING.persia.q[0].a[0].effects },
          { text: "Through an invincible, disciplined guard of Immortals.", trait: "Conquering King", effects: FOUNDING.persia.q[0].a[1].effects },
          { text: "Through lush paradise gardens and fertile canals.", trait: "Lord of Paradises", effects: FOUNDING.persia.q[0].a[2].effects },
        ],
      },
      {
        q: "What wealth will make Persepolis shine for centuries?",
        a: [
          { text: "Caravan gold and imperial treasuries.", trait: "Imperial Treasurer", effects: FOUNDING.persia.q[1].a[0].effects },
          { text: "Grand palaces and wonders carved in stone.", trait: "Royal Architect", effects: FOUNDING.persia.q[1].a[1].effects },
          { text: "The wisdom of magi, astronomers, and physicians.", trait: "Enlightened King", effects: FOUNDING.persia.q[1].a[2].effects },
        ],
      },
      {
        q: "As our borders stretch toward the horizon, what is your priority?",
        a: [
          { text: "Mobile armies able to strike swiftly on every front.", trait: "Achaemenid Strategist", effects: FOUNDING.persia.q[2].a[0].effects },
          { text: "Fortified cities and inviolable frontiers.", trait: "Gatekeeper", effects: FOUNDING.persia.q[2].a[1].effects },
          { text: "Tireless workers improving every province.", trait: "Provincial Steward", effects: FOUNDING.persia.q[2].a[2].effects },
        ],
      },
    ],
  },
};

// Add EN founding stories for v12.20 civs
Object.assign(FOUNDING_EN, {
  macedon: {
    identity: "A conquering kingdom uniting the sarissa phalanx, Companion cavalry, and Hellenistic brilliance.",
    story: "In the foothills of Mount Olympus, Pella raises the Vergina sun. The Macedonian clans await a king to lead them to the ends of the world.",
    sage: "Aristotle of Stageira",
    defaultName: "Alexander",
    titles: ["Basileus", "Hegemon of the Greeks", "Lord of Asia"],
    q: [
      {
        q: "Which military pillar founds the kingdom?",
        a: [
          { text: "The Sarissa Phalanx — disciplined iron infantry.", trait: "Phalanx Master", effects: FOUNDING.macedon.q[0].a[0].effects },
          { text: "The Companion Cavalry — lightning royal charges.", trait: "Companion Lord", effects: FOUNDING.macedon.q[0].a[1].effects },
          { text: "The Royal Arsenals — forges of Pella.", trait: "War Quartermaster", effects: FOUNDING.macedon.q[0].a[2].effects },
        ],
      },
      {
        q: "What destiny drives our campaigns?",
        a: [
          { text: "Unite the Greeks and fill the royal treasury.", trait: "Hegemon", effects: FOUNDING.macedon.q[1].a[0].effects },
          { text: "Found Alexandrias across every frontier.", trait: "City Founder", effects: FOUNDING.macedon.q[1].a[1].effects },
          { text: "Spread Hellenistic science and philosophy.", trait: "Philosopher-King", effects: FOUNDING.macedon.q[1].a[2].effects },
        ],
      },
      {
        q: "How shall Pella rule the conquered lands?",
        a: [
          { text: "Lead from the front in every battle.", trait: "Invincible", effects: FOUNDING.macedon.q[2].a[0].effects },
          { text: "Train officers and fortify royal citadels.", trait: "Strategos", effects: FOUNDING.macedon.q[2].a[1].effects },
          { text: "Fuse peoples through trade, feasts, and culture.", trait: "Cosmopolitan", effects: FOUNDING.macedon.q[2].a[2].effects },
        ],
      },
    ],
  },
  babylon: {
    identity: "The eternal metropolis of the Euphrates: written law, hanging gardens, astral science, and loyalty.",
    story: "Between the Tigris and the Euphrates, blue-glazed bricks rise toward the stars. Babylon proclaims its Code to the four corners of the world.",
    sage: "The High Scribe of Esagila",
    defaultName: "Hammurabi",
    titles: ["King of the Four Quarters", "Lawgiver", "Star Watcher"],
    q: [
      {
        q: "Upon what foundation does Babylon rise?",
        a: [
          { text: "The Code of Laws carved in basalt for all to see.", trait: "Just Lawgiver", effects: FOUNDING.babylon.q[0].a[0].effects },
          { text: "The Euphrates canals feeding endless terraced gardens.", trait: "Master Irrigator", effects: FOUNDING.babylon.q[0].a[1].effects },
          { text: "Astronomer-scribes charting the heavens in clay.", trait: "Astral Scholar", effects: FOUNDING.babylon.q[0].a[2].effects },
        ],
      },
      {
        q: "What monument will make Babylon immortal?",
        a: [
          { text: "The glazed blue walls of the Ishtar Gate.", trait: "Fortifier", effects: FOUNDING.babylon.q[1].a[0].effects },
          { text: "Bustling Mesopotamian bazaars and caravan guilds.", trait: "Caravan Lord", effects: FOUNDING.babylon.q[1].a[1].effects },
          { text: "Hanging gardens cooling the city in summer heat.", trait: "Garden Builder", effects: FOUNDING.babylon.q[1].a[2].effects },
        ],
      },
      {
        q: "How does Babylon keep its empire loyal?",
        a: [
          { text: "Fair tribunals and public granaries in every province.", trait: "Pillar of Order", effects: FOUNDING.babylon.q[2].a[0].effects },
          { text: "Great ziggurats that inspire awe and unity.", trait: "Monumental King", effects: FOUNDING.babylon.q[2].a[1].effects },
          { text: "Silver weights and royal trade contracts.", trait: "Merchant Sovereign", effects: FOUNDING.babylon.q[2].a[2].effects },
        ],
      },
    ],
  },
  iberia: {
    identity: "Untamed hill tribes, masters of ambush, the falcata blade, and the silver mines of the peninsula.",
    story: "From the sierras of Lusitania to the shores of Tartessos, hillforts light their signal fires. No empire shall bend Iberia.",
    sage: "The Elder of the Castro",
    defaultName: "Viriathus",
    titles: ["Chief of the Sierra", "Sword of Iberia", "Lord of Tartessos"],
    q: [
      {
        q: "What is the strength of the Iberian tribes?",
        a: [
          { text: "Sierra guerrilla warfare in hills and forests.", trait: "Shadow of the Hills", effects: FOUNDING.iberia.q[0].a[0].effects },
          { text: "The silver mines of Riotinto and Cartagena.", trait: "Silver Lord", effects: FOUNDING.iberia.q[0].a[1].effects },
          { text: "Tempered curved steel of the Iberian falcata.", trait: "Falcata Master", effects: FOUNDING.iberia.q[0].a[2].effects },
        ],
      },
      {
        q: "How do the tribes organize across the peninsula?",
        a: [
          { text: "Fortified stone castros crowning every ridge.", trait: "Castro Builder", effects: FOUNDING.iberia.q[1].a[0].effects },
          { text: "Swift mountain scouts and jinete riders.", trait: "Swift Raider", effects: FOUNDING.iberia.q[1].a[1].effects },
          { text: "Coastal Tartessian ports trading silver and wine.", trait: "Maritime Chief", effects: FOUNDING.iberia.q[1].a[2].effects },
        ],
      },
      {
        q: "How will Iberia answer foreign conquerors?",
        a: [
          { text: "Bleed them dry in every pass and valley.", trait: "Unconquered", effects: FOUNDING.iberia.q[2].a[0].effects },
          { text: "Unite the clans in a fierce counter-offensive.", trait: "War Chief", effects: FOUNDING.iberia.q[2].a[1].effects },
          { text: "Buy mercenaries and forge alliances with our silver.", trait: "Silver Diplomat", effects: FOUNDING.iberia.q[2].a[2].effects },
        ],
      },
    ],
  },
  scythia: {
    identity: "Lords of the Pontic steppe: mounted archers, golden kurgans, and lightning raids.",
    story: "Under the endless sky of the northern steppes, ten thousand hooves shake the grass. The Scythian riders bend their composite bows.",
    sage: "The Shaman of the Kurgan",
    defaultName: "Tomyris",
    titles: ["Queen of the Steppe", "Khan of the Kurgan", "Wind Rider"],
    q: [
      {
        q: "What tradition forges the Scythian horde?",
        a: [
          { text: "The composite bow fired at full gallop.", trait: "Master Archer", effects: FOUNDING.scythia.q[0].a[0].effects },
          { text: "Tireless steppe steeds faster than any army.", trait: "Wind Rider", effects: FOUNDING.scythia.q[0].a[1].effects },
          { text: "Endless pastures and vast herds of horses.", trait: "Herd Lord", effects: FOUNDING.scythia.q[0].a[2].effects },
        ],
      },
      {
        q: "How do the clans enrich themselves?",
        a: [
          { text: "Lightning raids along the Black Sea coast.", trait: "Steppe Raider", effects: FOUNDING.scythia.q[1].a[0].effects },
          { text: "Golden kurgan smiths forging royal stag armor.", trait: "Goldsmith Khan", effects: FOUNDING.scythia.q[1].a[1].effects },
          { text: "Wagon-camps settling every horizon.", trait: "Nomad Founder", effects: FOUNDING.scythia.q[1].a[2].effects },
        ],
      },
      {
        q: "How does Scythia break invading empires?",
        a: [
          { text: "Feigned retreat, then annihilate them with arrows.", trait: "Scourge of Kings", effects: FOUNDING.scythia.q[2].a[0].effects },
          { text: "Plunder their supply trains and fill our war chests.", trait: "Plunderer", effects: FOUNDING.scythia.q[2].a[1].effects },
          { text: "Outrun them until the steppe itself defeats them.", trait: "Ghost of the Steppe", effects: FOUNDING.scythia.q[2].a[2].effects },
        ],
      },
    ],
  },
});

export function tFounding(lang: Lang, civId: string): FoundingDef {
  if (lang === "en" && FOUNDING_EN[civId]) return FOUNDING_EN[civId];
  return FOUNDING[civId] ?? FOUNDING.rome;
}

const CAT_EN: Record<string, { title: string; text: string; labels: [string, string, string] }> = {
  cat_persia_1: {
    title: "Revolt of the Satrapies",
    text: "Ambitious satraps refuse to pay royal tribute in {city} and raise their own garrisons.",
    labels: ["Negotiate loyalty with royal gifts", "Tolerate their autonomy and lose revenue", "Send the Immortals to crush the revolt"],
  },
  cat_persia_2: {
    title: "Zagros Earthquake",
    text: "The Zagros mountains shake violently. In {city}, aqueducts and brick palaces crack.",
    labels: ["Fund royal architects and relief", "Let the population rebuild alone", "Mobilize the army to clear the rubble"],
  },
  cat_persia_3: {
    title: "Iranian Plateau Drought",
    text: "The qanats dry up around {city}. Royal gardens and harvests wither under a relentless sun.",
    labels: ["Dig new canals and import grain", "Ration water and endure heavy losses", "Mobilize troops to haul water"],
  },
  cat_persia_4: {
    title: "Dynastic Crisis & Macedonian Invasion",
    text: "Rivals contest the throne while a foreign army threatens the roads of {city}.",
    labels: ["Buy noble unity and reinforce mercenaries", "Cede border provinces to buy time", "Commit the entire imperial army to battle"],
  },
};

export function tCatastrophe(lang: Lang, id: string): { title: string; text: string; labels: [string, string, string] } {
  const base = CATASTROPHE_MAP[id];
  if (lang === "en" && CAT_EN[id]) return CAT_EN[id];
  return base ? { title: base.title, text: base.text, labels: base.labels } : { title: id, text: "", labels: ["", "", ""] };
}

export function tMapTypeLabel(lang: Lang, mapType: MapType): string {
  if (mapType === "continents") return t(lang, "map_continents");
  if (mapType === "pangaea") return t(lang, "map_pangaea");
  if (mapType === "earth") return t(lang, "map_earth");
  if (mapType === "archipelago") return t(lang, "map_archipelago");
  return t(lang, "map_mediterranean");
}

export function tMapTypeDesc(lang: Lang, mapType: MapType): string {
  if (mapType === "continents") return t(lang, "map_continents_desc");
  if (mapType === "pangaea") return t(lang, "map_pangaea_desc");
  if (mapType === "earth") return t(lang, "map_earth_desc");
  if (mapType === "archipelago") return t(lang, "map_archipelago_desc");
  return t(lang, "map_mediterranean_desc");
}

export function tMapPresetName(lang: Lang, presetId?: string): string {
  if (!presetId) return "";
  const p = HANDCRAFTED_MAP_BY_ID[presetId];
  if (!p) return "";
  return lang === "en" ? p.nameEn : p.nameFr;
}


// ─── V12.5: COMPLETE ENGLISH TRANSLATIONS (RULES, VICTORIES, EVENTS, LOGS, UI) ───
export function tUnitTitle(lang: Lang, title: string): string {
  if (lang !== "en") return title;
  if (title === "Héros") return "Hero";
  if (title === "Vétéran d'élite") return "Elite Veteran";
  if (title === "Élite") return "Elite";
  return title;
}

export function tEventFamily(lang: Lang, family: string): string {
  if (lang !== "en") return family;
  const map: Record<string, string> = {
    "Vie civique": "Civic Life",
    "Économie": "Economy",
    "Armée": "Military",
    "Diplomatie": "Diplomacy",
    "Science": "Science",
    "Civilisation": "Civilization",
    "Culture": "Culture",
    "Religion": "Religion",
    "Exploration": "Exploration",
    "Commerce": "Trade",
    "Politique": "Politics",
  };
  return map[family] ?? family;
}

export function tRuleTabLabel(lang: Lang, id: string, frLabel: string): string {
  if (lang !== "en") return frLabel;
  const map: Record<string, string> = {
    victory: "🏆 Victories",
  codex: "📚 Encyclopedia",
    cities: "🏛 Cities & Hygiene",
    army: "⚔ Army & XP",
    tech: "🔬 Technologies",
    trade: "🛣 Roads & Trade",
    wonders: "🏺 Wonders & Great People",
    barbarians: "⛺ Barbarians & Ruins",
    atlantis: "🔱 Atlantis",
    scores: "🏆 Scores",
  };
  return map[id] ?? frLabel;
}

export function tRuleParagraphs(lang: Lang, tab: string, frParagraphs: string[]): string[] {
  if (lang !== "en") return frParagraphs;
  switch (tab) {
    case "victory":
      return [
        "All five victory conditions are checked at the end of every turn. The first one you complete grants victory. You lose if you have neither a city nor a Settler left.",
        "🌑 Dark Age: once per era. In Era 1, it starts when the most advanced civilization knows 8 of the 12 Era 1 technologies and lasts until Era 2, with many barbarian hordes. From Era 2 onward, it starts randomly, lasts 10 turns (5 in Fast) and no longer brings Barbarians back. City growth is halved for all civilizations.",
        "🔥 Barbarian Invasions: once during Era 4, elite barbarian hordes (Warlords & Steppe Raiders, up to 120 units) invade the map for 20 turns. Captured cities join the Vandal Kingdom.",
      ];
    case "cities":
      return [
        "😊 Cultural Mood: each city needs ceil(Population / 3) Culture per turn. Satisfaction = Culture/turn ÷ Need. At ≥ 150% (😊 Happy): +10% Production & Science and +1 Loyalty/turn. 100–149% (😐 Neutral). Below 100% (😠 Unhappy): proportional malus up to -30% Production & Science plus Loyalty loss. Build Monument (+3), Temple (+3), Amphitheater (+4) and Wonders!",
        "⚔ AI Difficulty: choose Easy (no AI bonus), Normal (+20% Prod, +15% Sci/Gold, +1 Warrior), Hard (+35% Prod, +30% Sci/Gold), or Emperor (+50% Prod, +45% Sci/Gold, +1 free Settler).",
        "Select a Settler and found a city on open land at least 3 tiles from any other city, outside other civilizations' territory. Recruiting a Settler costs 1 Population (minimum 2 Population required).",
        "A newly founded city controls only its center and the first ring (7 tiles). Culture expands the borders automatically: 1 Culture/turn, +1 for the capital, plus cultural buildings (Monument +2, Temple +2, Amphitheater +3, Library +1…), +3 per world wonder, +1 per national wonder and +1 per worked natural wonder. The next tile costs 8 + 3 × n^1.15 Culture (n = tiles already acquired), halved in Fast speed. You can also buy an adjacent free tile with Gold in the Citizens tab or on the map: 55 + 22 × n + 4 × n² + 35 × (ring − 1) Gold, halved in Fast speed. Tiles owned by another city are never taken. Each city works up to 36 tiles within a 3-tile radius. Unassigned citizens become Specialists generating +1 Gold and +1 Science each. If cities overlap, each tile belongs to only one city: the first city to acquire it keeps it unless that city is conquered.",
        "Surplus Food grows the city (12 + 7 × Population required). Workers build farms, mines, roads, and improvements — never on a city tile itself.",
        "Base Hygiene is 5. Above Hygiene, growth slows by 25% / 50% / 75% and stops at +4 over Hygiene. Build Hygiene buildings (Wells, Aqueducts, Baths, Sewers) to sustain large cities.",
        "Building upkeep: regular buildings cost 1–3 Gold/turn depending on era. Wonders cost 0 upkeep. The capital Palace provides +8 Gold/turn.",
      ];
    case "army":
      return [
        "Combat victories (+5 XP) and Ancient Ruins (+5 XP) grant experience to units. XP Attack Tiers: +1 ATK at 10 XP (Elite), +2 ATK at 30 XP (Elite Veteran), and +3 ATK maximum at 100 XP (Hero). XP is preserved when upgrading units.",
        "Allied units can pass through fortified allied military units. Fortify a military unit inside every non-capital city to preserve its Loyalty.",
        "Forests, hills, and fortifications boost Defense. Track your army cap and upkeep in ☰ → Army & Upkeep.",
      ];
    case "tech":
      return [
        "The tech tree contains 48 technologies across 4 eras of 12: Archaic, Classical, Republic, and Empire. Research all 12 techs of an era to advance.",
        "At the start of each era, choose an Era Specialization active for that entire era.",
        "First Discoverer bonus: −50% Production on the first building unlocked by that tech (or +40 Gold if none). Certain techs also grant a Great Person.",
        "Era Race: the first civilization to reach a new era gains a Great Person and +10% Production until a second civilization catches up. Lagging civs suffer −10% Production.",
      ];
    case "trade":
      return [
        "🤝 Diplomacy & Treaties: sign Defensive Alliances (allies automatically declare war on any aggressor), Open Borders (peaceful transit and +15% trade route income), or Non-Aggression Pacts (30 turns on Normal, renewable). Breaking a treaty early grants a Traitor reputation, heavy grievances with all known civs, and a loyalty hit.",
        "⚖ Trade & Demands: negotiate Gold, Gold/turn, strategic/luxury resources (timed bonus), technologies, and adjacent border tiles. AI civs value deals (accept, refuse, or counter-offer) and periodically make diplomatic demands (tribute, join war, border tile, tech) where refusal creates slowly decaying grievances.",
        "📜 Era 2+ Events: from Era 2 onward, multiple-choice events double in frequency (~every 7–9 turns on Normal) with major consequences, delayed follow-ups, and crises involving known neighbours.",
        "🕵 Espionage: unlocked by Writing (Era 2: 1 spy, Era 3: 2, Era 4: 3). Assign agents to foreign cities (steal tech, sabotage production, incite revolt) or your own cities (counter-espionage). Failure risks capture and a diplomatic incident.",
        "🏛 Congress of Nations: convenes once 3+ civilizations meet in Era 2+, every ~28 turns (Normal). Votes on 2 global resolutions from 12 (embargo, arms limit, science/culture festival, spy ban, joint war, hygiene accord…). Votes are weighted by cities, pop, and wonders, and favours can be bought with Gold.",
        "🎭 Cultural Influence: nearby foreign cities exert cultural pressure based on Culture output, distance, and Wonders. A low-loyalty non-capital city under heavy foreign pressure can flip peacefully after several warning turns. Counter with a fortified garrison, mayor, and culture/loyalty buildings.",
        "Roads halve terrain movement cost (0.5 on plains, 1 on forest/hill/marsh). Workers build roads on valid non-city tiles.",
        "Planned paths: select a unit and tap a distant explored tile to auto-move over multiple turns. Cancels automatically if an enemy appears within 2 tiles.",
        "With Trade Routes tech, two cities linked by a continuous road create an automatic trade route. International routes earn ×1.5 Gold (requires a Road Pact in Diplomacy).",
      ];
    case "wonders":
      return [
        ...naturalWonderRules(true),
        "There are 24 unique World Wonders. If another civilization finishes the same Wonder first, your project is refunded partially. Capturing a city transfers its Wonders.",
        "Each civilization also has era-specific National Wonders, and two special Victory Wonders exist: Grand Universal Observatory (48 techs) and Grand World Emporium (80% world trade share).",
        "Great People are mobile units: move one onto or adjacent to a city or military unit to merge permanently.",
      ];
    case "barbarians":
      return [
        "A Normal map starts with up to 39 barbarian camps, with a warrior in each free camp, and 44 Ancient Ruins (including 3 on Atlantis). Exploring a ruin grants: Regional Map (30%, reveals 6 tiles), small Gold cache (23.3%), Science points (23.3%), or +5 XP (23.3%, attack tiers at 10/30/100 XP). Destroying a camp grants 35 Gold and +5 XP.",
        "Era 1: Barbarians harass civilizations in moderate numbers after a short grace period. Barbarian Warriors are slightly weaker than civilization Warriors. Near the end of Era 1, the Dark Age brings a surge of barbarian hordes. They capture unescorted Settlers and Workers (no military unit on their tile or next to it). When the first civilization enters Era 2, the barbarian tribes disperse: units and camps vanish. Dark Age (once per era, until Era 2 during Era 1, then 10 turns in later eras): city growth is halved; from Era 2 it no longer brings Barbarians back.",
        "Barbarian Invasions (20 turns, Era 4): Elite Warlords and Steppe Raiders invade the map. Cities captured by Barbarians form the Vandal Kingdom.",
      ];
    case "scores":
      return [
        "A civilization's score = population × 2 + cities × 10 + technologies × 3 + military units × 3 + wonders × 12 + gold ÷ 5 (rounded) + trade-route income × 2.",
        "The ranking is recomputed every turn and available in ☰ → 🏆 Scores. Civilizations you have not met yet appear as “Unknown civilization”: their score stays visible, but their name is hidden.",
        "History (score, population, science, army, cities) is recorded at the end of every turn. Charts and the timeline of major moments are available from the Scores tab and at the end of the game.",
      ];
    case "atlantis":
      return [
        "Atlantis is a 6-tile island in the deep ocean. Every tile holds a strong resource (Wheat, Gold, Marble, Iron, Vineyard, Horses) and +2 Food, +2 Production, +2 Gold and +1 Science. It keeps 3 Ancient Ruins and 1 Sanctuary.",
        "Coastal Sailing lets land units embark on coast tiles; Shipbuilding or Navigation unlocks deep ocean.",
        "Round maps: all world maps (Continents, Pangaea, Earth, Archipelago) wrap east–west like a globe. Only the Historical Mediterranean stays bounded. The first civilization whose single unit goes all the way around the world earns +1 permanent naval MOV, an era-scaled Gold & Science bonus, and +40 score!",
        "The Sanctuary recruits Atlas of Atlantis (+4 Prod, +4 Gold, +4 Science, +4 Hygiene in a city, or merge into an army). An adjacent Galley can explore Atlantis from the sea.",
        "Grow your Atlantis city to 30 Population to achieve the Atlantis Victory!",
      ];
    default:
      return frParagraphs.map((p) => tText(lang, p));
  }
}

const PHRASE_EN: [RegExp, string][] = [
  [/🎩 (.+?) : le maire lance (.+?)\./g, "🎩 $1: the mayor starts $2."],
  [/🏛 753 av\. J\.-C\. — Vous guidez /g, "🏛 753 BC — You lead "],
  [/\. Fondez votre capitale avec votre Colon !/g, ". Found your capital with your Settler!"],
  [/🗺 Explorez le brouillard : ruines antiques sur terre et épaves en mer\./g, "🗺 Explore the fog: ancient ruins on land and shipwrecks at sea."],
  [/🔨 Aménagement construit : /g, "🔨 Improvement built: "],
  [/⬆ (.+?) amélioré en (.+?) \(-(\d+) Or, XP & titres conservés\) !/g, "⬆ $1 upgraded to $2 (-$3 Gold, XP & titles kept)!"],
  [/🧭 (.+?) devient Découvreur \(\+1 MOUV, \+1 vision\) !/g, "🧭 $1 becomes Discoverer (+1 MOV, +1 vision)!"],
  [/⭐ Promotion \((\d+) XP\) : (.+?) devient (.+?) \(\+(\d+) ATT, \+(\d+) DÉF, \+(\d+) PV max\) !/g, "⭐ Promotion ($1 XP): $2 becomes $3 (+$4 ATK, +$5 DEF, +$6 max HP)!"],
  [/🔥 Campement barbare détruit !/g, "🔥 Barbarian Camp Destroyed!"],
  [/\+35 Or pillés et \+1 victoire d'XP pour votre unité !/g, "+35 Gold looted and +5 XP for your unit!"],
  [/🔥 (.+?) détruit un campement barbare \(\+35 Or, \+1 victoire\) !/g, "🔥 $1 destroys a barbarian camp (+35 Gold, +5 XP)!"],
  [/✨ Sanctuaire de l'Atlantide/g, "✨ Sanctuary of Atlantis"],
  [/🌑 Début de l'Âge sombre/g, "🌑 Dark Age Begins"],
  [/☀ Fin de l'Âge sombre/g, "☀ Dark Age Ends"],
  [/🔥 Début des Invasions Barbares/g, "🔥 Barbarian Invasions Begin"],
  [/☀ Fin des Invasions Barbares/g, "☀ Barbarian Invasions End"],
  [/🎁 Tribut de (\d+) Or envoyé à /g, "🎁 Tribute of $1 Gold sent to "],
  [/🕊 Traité de paix signé avec /g, "🕊 Peace treaty signed with "],
  [/🛣 Accord de route commerciale conclu avec /g, "🛣 Trade road pact signed with "],
  [/⚔ Vous déclarez la guerre à /g, "⚔ You declare war on "],
  [/⚔ (.+?) déclare la guerre à /g, "⚔ $1 declares war on "],
  [/🕊 Pacte de paix signé entre /g, "🕊 Peace pact signed between "],
  [/🛣 Accord de route commerciale signé entre /g, "🛣 Trade road pact signed between "],
  [/⚠ Trésor vide : /g, "⚠ Empty treasury: "],
  [/🔥 Rébellion ! /g, "🔥 Rebellion! "],
  [/Victoire des Merveilles/g, "Wonder Victory"],
  [/Victoire militaire/g, "Military Victory"],
  [/Victoire de l'Atlantide/g, "Atlantis Victory"],
  [/Victoire scientifique/g, "Science Victory"],
  [/Victoire commerciale/g, "Trade Victory"],
  [/Accomplie/g, "Completed"],
  [/ av\. J\.-C\./g, " BC"],
  [/ apr\. J\.-C\./g, " AD"],
  [/\bNourr\b/g, "Food"],
  [/\bDÉF\b/g, "DEF"],
  [/\bATT\b/g, "ATK"],
  [/\bMOUV\b/g, "MOV"],
  [/\bPV\b/g, "HP"],
  [/\bOr\b/g, "Gold"],
  [/\bTours\b/g, "Turns"],
  [/\btours\b/g, "turns"],
  [/\btour\b/g, "turn"],
  [/\bTour\b/g, "Turn"],
  [/\bÈre\b/g, "Era"],
  [/\bVilles\b/g, "Cities"],
  [/\bville\b/g, "city"],
  [/\bvilles\b/g, "cities"],
  [/\bHygiène\b/g, "Hygiene"],
  [/\bLoyauté\b/g, "Loyalty"],
  [/\bloyauté\b/g, "loyalty"],
  [/\bPopulation\b/g, "Population"],
  [/\bMerveilles\b/g, "Wonders"],
  [/\bBâtiments\b/g, "Buildings"],
  [/\bAménagements\b/g, "Improvements"],
  [/\baménagement\b/g, "improvement"],
  [/\baménagements\b/g, "improvements"],
  [/\bOuvrier\b/g, "Worker"],
  [/\bGuerrier\b/g, "Warrior"],
  [/\bColon\b/g, "Settler"],
  [/\bÉclaireur\b/g, "Scout"],
  [/\bCatastrophe\b/g, "Catastrophe"],
  [/\bEn paix\b/g, "At Peace"],
  [/\bEn guerre\b/g, "At War"],
  [/\bTendu\b/g, "Tense"],
  [/\bGaule\b/g, "Gaul"],
  [/\bGrèce\b/g, "Greece"],
  [/\bÉgypte\b/g, "Egypt"],
  [/\bPerse\b/g, "Persia"],
  [/\bRoyaume Vandale\b/g, "Vandal Kingdom"],
  [/\bFerme\b/g, "Farm"],
  [/\bCarrière\b/g, "Quarry"],
  [/\bPâturage\b/g, "Pasture"],
  [/\bScierie\b/g, "Lumber Mill"],
  [/\bRoute\b/g, "Road"],
];

export function tText(lang: Lang, text: string): string {
  if (lang !== "en" || !text) return text;
  let out = text;
  for (const [re, rep] of PHRASE_EN) {
    out = out.replace(re, rep);
  }
  return out;
}
