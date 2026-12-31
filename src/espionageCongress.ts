import {
  ALL_CIVS,
  BUILDINGS,
  CIV_IDS,
  CIVS,
  TECH_MAP,
  TECHS,
  cityCulturePerTurn,
  declareWarWithConsequences,
  getCivEra,
  hasFortifiedGarrison,
  hexDist,
  isHumanCiv,
  isTraitor,
  nextId,
  roundGold,
  transferCity,
  turnSpan,
  type CivId,
  type City,
  type GameState,
} from "./engine";

// ═══════════════════════════════════════════════════════════════════════════
// E. ESPIONAGE (unlocked by "writing" / Écriture)
// ═══════════════════════════════════════════════════════════════════════════

export const SPY_UNLOCK_TECH = "writing";

export type SpyMissionKind = "idle" | "counter_spy" | "steal_tech" | "sabotage" | "incite_revolt";

export interface SpyAgent {
  id: string;
  owner: CivId;
  name: string;
  targetCityId: string | null;
  mission: SpyMissionKind;
  turnsLeft: number;
  capturedUntil?: number;
}

export interface SpyReport {
  id: string;
  turn: number;
  forCiv: CivId;
  kind: "success" | "fail" | "captured" | "targeted";
  textFr: string;
  textEn: string;
}

export interface EspionageStats {
  missionsAttempted: number;
  missionsSucceeded: number;
  spiesCaptured: number;
  techsStolen: number;
  revoltsIncited: number;
}

export interface EspionageState {
  spies: SpyAgent[];
  reports: SpyReport[];
  stats: EspionageStats;
}

const SPY_NAMES = ["Cassius", "Livia", "Vesper", "Corvus", "Nyx", "Silas", "Tullia", "Rufus", "Sora", "Darius"];

export function initialEspionage(): EspionageState {
  return {
    spies: [],
    reports: [],
    stats: { missionsAttempted: 0, missionsSucceeded: 0, spiesCaptured: 0, techsStolen: 0, revoltsIncited: 0 },
  };
}

export function cloneEspionage(e?: EspionageState): EspionageState {
  if (!e) return initialEspionage();
  return {
    spies: e.spies.map((s) => ({ ...s })),
    reports: e.reports.map((r) => ({ ...r })),
    stats: { ...(e.stats ?? initialEspionage().stats) },
  };
}

export function maxSpiesForCiv(g: GameState, cid: CivId): number {
  const civ = g.civs[cid];
  if (!civ || !civ.alive || !civ.techs.includes(SPY_UNLOCK_TECH)) return 0;
  const era = getCivEra(civ);
  return Math.min(3, Math.max(1, era - 1));
}

export function syncCivSpies(g: GameState): void {
  if (!g.espionage) g.espionage = initialEspionage();
  for (const cid of CIV_IDS) {
    const cap = maxSpiesForCiv(g, cid);
    const owned = g.espionage.spies.filter((s) => s.owner === cid);
    for (let i = owned.length; i < cap; i++) {
      g.espionage.spies.push({
        id: nextId("spy"),
        owner: cid,
        name: SPY_NAMES[(i + CIV_IDS.indexOf(cid) * 3) % SPY_NAMES.length],
        targetCityId: null,
        mission: "idle",
        turnsLeft: 0,
      });
    }
  }
}

export function spySuccessChance(
  g: GameState,
  owner: CivId,
  targetCity: City,
  mission: Exclude<SpyMissionKind, "idle" | "counter_spy">
): { chance: number; defenseSpies: number; defBuildings: number; techDiff: number; banned: boolean } {
  const base = mission === "sabotage" ? 0.60 : mission === "steal_tech" ? 0.52 : 0.48;
  const defenseSpies = (g.espionage?.spies ?? []).filter(
    (s) => s.owner === targetCity.owner && s.mission === "counter_spy" && s.targetCityId === targetCity.id && !(s.capturedUntil && s.capturedUntil > g.turn)
  ).length;
  const defBldgIds = new Set(["walls", "barracks", "forum", "courthouse", "castle", "fortress"]);
  const defBuildings = targetCity.buildings.filter((b) => defBldgIds.has(b)).length;
  const techDiff = (g.civs[owner]?.techs.length ?? 0) - (g.civs[targetCity.owner]?.techs.length ?? 0);
  const banned = hasActiveResolution(g, "spy_ban");
  let chance = base - defenseSpies * 0.16 - defBuildings * 0.05 + Math.max(-0.12, Math.min(0.12, techDiff * 0.02)) - (banned ? 0.22 : 0);
  if (targetCity.isCapital) chance -= 0.06;
  chance = Math.max(0.15, Math.min(0.85, Math.round(chance * 100) / 100));
  return { chance, defenseSpies, defBuildings, techDiff, banned };
}

export function assignSpy(
  prev: GameState,
  owner: CivId,
  spyId: string,
  targetCityId: string,
  mission: Exclude<SpyMissionKind, "idle">
): GameState {
  const g: GameState = {
    ...prev,
    espionage: cloneEspionage(prev.espionage),
    log: [...prev.log],
  };
  const spy = g.espionage!.spies.find((s) => s.id === spyId && s.owner === owner);
  const city = g.cities.find((c) => c.id === targetCityId);
  if (!spy || !city) return prev;
  if (spy.capturedUntil && spy.capturedUntil > g.turn) return prev;
  if (mission === "counter_spy" && city.owner !== owner) return prev;
  if (mission !== "counter_spy" && (city.owner === owner || city.owner === "vandals")) return prev;

  spy.targetCityId = city.id;
  spy.mission = mission;
  spy.turnsLeft = mission === "counter_spy" ? 0 : Math.max(3, turnSpan(g, mission === "steal_tech" ? 9 : 7));
  if (owner === g.playerCiv) {
    const label =
      mission === "counter_spy" ? "contre-espionnage" :
      mission === "steal_tech" ? "vol de technologie" :
      mission === "sabotage" ? "sabotage" : "incitation à la révolte";
    g.log.unshift(`🕵 ${spy.name} est assigné à ${city.name} (${label}).`);
  }
  return g;
}

export function recallSpy(prev: GameState, owner: CivId, spyId: string): GameState {
  const g: GameState = { ...prev, espionage: cloneEspionage(prev.espionage) };
  const spy = g.espionage!.spies.find((s) => s.id === spyId && s.owner === owner);
  if (!spy) return prev;
  spy.targetCityId = null;
  spy.mission = "idle";
  spy.turnsLeft = 0;
  return g;
}

function pushSpyReport(g: GameState, r: Omit<SpyReport, "id" | "turn">): void {
  if (!g.espionage) g.espionage = initialEspionage();
  g.espionage.reports.unshift({ ...r, id: nextId("sr"), turn: g.turn });
  if (g.espionage.reports.length > 30) g.espionage.reports.length = 30;
}

export function updateEspionage(g: GameState): void {
  syncCivSpies(g);
  const esp = g.espionage!;

  // 1. Release recovered captured spies
  for (const s of esp.spies) {
    if (s.capturedUntil && s.capturedUntil <= g.turn) {
      s.capturedUntil = undefined;
      s.mission = "idle";
      s.targetCityId = null;
      s.turnsLeft = 0;
    }
  }

  // 2. Tick active missions
  for (const s of esp.spies) {
    if (s.capturedUntil && s.capturedUntil > g.turn) continue;
    if (s.mission === "idle" || s.mission === "counter_spy") {
      // Clear counter-spy if city was lost
      if (s.mission === "counter_spy" && !g.cities.some((c) => c.id === s.targetCityId && c.owner === s.owner)) {
        s.mission = "idle";
        s.targetCityId = null;
      }
      continue;
    }
    const targetCity = g.cities.find((c) => c.id === s.targetCityId);
    if (!targetCity || targetCity.owner === s.owner || !g.civs[s.owner]?.alive) {
      s.mission = "idle";
      s.targetCityId = null;
      s.turnsLeft = 0;
      continue;
    }
    s.turnsLeft = Math.max(0, s.turnsLeft - 1);
    if (s.turnsLeft > 0) continue;

    // Resolve mission!
    esp.stats.missionsAttempted++;
    const info = spySuccessChance(g, s.owner, targetCity, s.mission);
    const victim = targetCity.owner;
    const roll = Math.random();

    if (roll < info.chance) {
      esp.stats.missionsSucceeded++;
      if (s.mission === "steal_tech") {
        const stealable = g.civs[victim].techs.filter((tid) => !g.civs[s.owner].techs.includes(tid));
        if (stealable.length > 0) {
          const stolen = stealable[Math.floor(Math.random() * stealable.length)];
          g.civs[s.owner].techs.push(stolen);
          esp.stats.techsStolen++;
          const tName = TECH_MAP[stolen]?.name ?? stolen;
          pushSpyReport(g, {
            forCiv: s.owner,
            kind: "success",
            textFr: `🕵 ${s.name} a volé la technologie « ${tName} » à ${targetCity.name} (${CIVS[victim].name}) !`,
            textEn: `🕵 ${s.name} stole the technology "${tName}" from ${targetCity.name} (${CIVS[victim].name})!`,
          });
          if (s.owner === g.playerCiv) g.log.unshift(`🕵 ${s.name} a volé « ${tName} » à ${targetCity.name} !`);
        } else {
          g.civs[s.owner].techProgress += 35;
          pushSpyReport(g, {
            forCiv: s.owner,
            kind: "success",
            textFr: `🕵 ${s.name} a dérobé des plans scientifiques à ${targetCity.name} (+35 Science).`,
            textEn: `🕵 ${s.name} stole scientific blueprints from ${targetCity.name} (+35 Science).`,
          });
        }
        pushSpyReport(g, {
          forCiv: victim,
          kind: "targeted",
          textFr: `⚠ Un espion inconnu a dérobé des secrets scientifiques à ${targetCity.name} !`,
          textEn: `⚠ An unknown spy stole scientific secrets from ${targetCity.name}!`,
        });
      } else if (s.mission === "sabotage") {
        if (targetCity.prod && targetCity.prod.progress > 0) {
          const loss = Math.max(8, Math.round(targetCity.prod.progress * 0.55));
          targetCity.prod.progress = Math.max(0, targetCity.prod.progress - loss);
          pushSpyReport(g, {
            forCiv: s.owner,
            kind: "success",
            textFr: `💣 ${s.name} a saboté le chantier de ${targetCity.name} (-${loss} Production) !`,
            textEn: `💣 ${s.name} sabotaged production in ${targetCity.name} (-${loss} Production)!`,
          });
          pushSpyReport(g, {
            forCiv: victim,
            kind: "targeted",
            textFr: `💣 Sabotage à ${targetCity.name} : le chantier a perdu ${loss} Production !`,
            textEn: `💣 Sabotage in ${targetCity.name}: production lost ${loss}!`,
          });
        } else {
          const goldLoss = Math.min(40, Math.floor(g.civs[victim].gold * 0.15));
          g.civs[victim].gold = roundGold(g.civs[victim].gold - goldLoss);
          pushSpyReport(g, {
            forCiv: s.owner,
            kind: "success",
            textFr: `💣 ${s.name} a saboté les entrepôts de ${targetCity.name} (-${goldLoss} Or pour ${CIVS[victim].name}).`,
            textEn: `💣 ${s.name} sabotaged depots in ${targetCity.name} (-${goldLoss} Gold for ${CIVS[victim].name}).`,
          });
        }
        if (s.owner === g.playerCiv) g.log.unshift(`💣 ${s.name} a saboté ${targetCity.name} !`);
      } else if (s.mission === "incite_revolt") {
        esp.stats.revoltsIncited++;
        const dmg = targetCity.isCapital ? 15 : 26;
        targetCity.loyalty = Math.max(0, (targetCity.loyalty ?? 100) - dmg);
        let flipped = false;
        if (!targetCity.isCapital && targetCity.loyalty <= 5) {
          transferCity(g, targetCity, s.owner);
          flipped = true;
        }
        pushSpyReport(g, {
          forCiv: s.owner,
          kind: "success",
          textFr: flipped
            ? `🔥 ${s.name} a soulevé ${targetCity.name}, qui rejoint votre empire !`
            : `🔥 ${s.name} a attisé la révolte à ${targetCity.name} (-${dmg} Loyauté, reste ${targetCity.loyalty}).`,
          textEn: flipped
            ? `🔥 ${s.name} incited a full revolt in ${targetCity.name}, which joins your empire!`
            : `🔥 ${s.name} incited unrest in ${targetCity.name} (-${dmg} Loyalty, now ${targetCity.loyalty}).`,
        });
        pushSpyReport(g, {
          forCiv: victim,
          kind: "targeted",
          textFr: flipped
            ? `🔥 Révolte fomentée : ${targetCity.name} a basculé chez ${CIVS[s.owner].name} !`
            : `🔥 Agitateurs à ${targetCity.name} : -${dmg} Loyauté !`,
          textEn: flipped
            ? `🔥 Incited revolt: ${targetCity.name} flipped to ${CIVS[s.owner].name}!`
            : `🔥 Agitators in ${targetCity.name}: -${dmg} Loyalty!`,
        });
        if (s.owner === g.playerCiv || victim === g.playerCiv) {
          g.log.unshift(flipped ? `🔥 ${targetCity.name} se soulève et rejoint ${CIVS[s.owner].name} !` : `🔥 Agitation espionne à ${targetCity.name} (-${dmg} Loyauté).`);
        }
      }
      // Spy returns idle ready for next mission
      s.mission = "idle";
      s.targetCityId = null;
      s.turnsLeft = 0;
    } else {
      // Failure — risk of capture (50% base, +15% if defending counter-spy)
      const capChance = 0.45 + info.defenseSpies * 0.18 + (info.banned ? 0.12 : 0);
      const captured = Math.random() < capChance;
      if (captured) {
        esp.stats.spiesCaptured++;
        s.capturedUntil = g.turn + turnSpan(g, 12);
        s.mission = "idle";
        s.targetCityId = null;
        s.turnsLeft = 0;
        const tensAdd = info.banned ? 40 : 25;
        const relA = g.civs[victim]?.diplo[s.owner];
        const relB = g.civs[s.owner]?.diplo[victim];
        if (relA && relB) {
          relA.tension = Math.min(100, relA.tension + tensAdd);
          relB.tension = Math.min(100, relB.tension + tensAdd);
          if (!relA.grievances.includes("Espion capturé")) relA.grievances.push("Espion capturé");
          if (relA.status === "peace" && relA.tension >= 45) { relA.status = "tense"; relB.status = "tense"; }
        }
        pushSpyReport(g, {
          forCiv: s.owner,
          kind: "captured",
          textFr: `🚨 ${s.name} a été capturé à ${targetCity.name} ! Incident diplomatique avec ${CIVS[victim].name} (+${tensAdd} tension).`,
          textEn: `🚨 ${s.name} was captured in ${targetCity.name}! Diplomatic incident with ${CIVS[victim].name} (+${tensAdd} tension).`,
        });
        pushSpyReport(g, {
          forCiv: victim,
          kind: "targeted",
          textFr: `🛡 Vos gardes ont capturé l'espion ${s.name} de ${CIVS[s.owner].name} à ${targetCity.name} !`,
          textEn: `🛡 Your guards captured spy ${s.name} from ${CIVS[s.owner].name} in ${targetCity.name}!`,
        });
        if (s.owner === g.playerCiv || victim === g.playerCiv) {
          g.log.unshift(`🚨 Espion de ${CIVS[s.owner].name} capturé à ${targetCity.name} (${CIVS[victim].name}) !`);
        }
      } else {
        s.mission = "idle";
        s.targetCityId = null;
        s.turnsLeft = 0;
        pushSpyReport(g, {
          forCiv: s.owner,
          kind: "fail",
          textFr: `🕵 ${s.name} a échoué à ${targetCity.name} mais a réussi à s'enfuir.`,
          textEn: `🕵 ${s.name} failed in ${targetCity.name} but escaped undetected.`,
        });
      }
    }
  }

  // 3. AI spy assignment & defense (every 4 turns)
  if (g.turn % 4 !== 0 || g.victory) return;
  for (const cid of CIV_IDS) {
    if (isHumanCiv(g, cid) || !g.civs[cid].alive) continue;
    const mySpies = esp.spies.filter((s) => s.owner === cid && !(s.capturedUntil && s.capturedUntil > g.turn));
    if (!mySpies.length) continue;
    const myCap = g.cities.find((c) => c.owner === cid && c.isCapital) ?? g.cities.find((c) => c.owner === cid);
    // Keep 1 spy defending capital if we have 2+ spies
    const hasDefender = mySpies.some((s) => s.mission === "counter_spy");
    for (const s of mySpies) {
      if (s.mission !== "idle") continue;
      if (!hasDefender && mySpies.length >= 2 && myCap) {
        s.mission = "counter_spy";
        s.targetCityId = myCap.id;
        continue;
      }
      const targets = g.cities.filter(
        (c) => c.owner !== cid && c.owner !== "vandals" && g.civs[cid].diplo[c.owner]?.met && g.civs[c.owner]?.alive
      );
      if (!targets.length) {
        if (myCap) { s.mission = "counter_spy"; s.targetCityId = myCap.id; }
        continue;
      }
      // Prefer rivals with higher tension or more techs
      targets.sort((a, b) => (g.civs[cid].diplo[b.owner]?.tension ?? 0) - (g.civs[cid].diplo[a.owner]?.tension ?? 0));
      const pick = targets[Math.floor(Math.random() * Math.min(3, targets.length))];
      const canSteal = g.civs[pick.owner].techs.some((t) => !g.civs[cid].techs.includes(t));
      const mission: Exclude<SpyMissionKind, "idle" | "counter_spy"> =
        canSteal && Math.random() < 0.55 ? "steal_tech" :
        !pick.isCapital && (pick.loyalty ?? 100) < 70 && Math.random() < 0.45 ? "incite_revolt" :
        "sabotage";
      s.targetCityId = pick.id;
      s.mission = mission;
      s.turnsLeft = Math.max(4, turnSpan(g, mission === "steal_tech" ? 9 : 7));
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// F. CONGRESS OF NATIONS (Sénat des nations)
// ═══════════════════════════════════════════════════════════════════════════

export type ResolutionId =
  | "embargo"
  | "arms_limit"
  | "sci_festival"
  | "culture_festival"
  | "trade_tax"
  | "wonder_protection"
  | "spy_ban"
  | "joint_war_leader"
  | "sanction_traitor"
  | "hygiene_accord"
  | "peace_dividend"
  | "open_seas";

export interface ResolutionDef {
  id: ResolutionId;
  icon: string;
  needsTarget?: "rival" | "leader" | "traitor";
  nameFr: string;
  nameEn: string;
  descFr: string;
  descEn: string;
}

export const CONGRESS_RESOLUTIONS: ResolutionDef[] = [
  { id: "embargo", icon: "🚫", needsTarget: "rival", nameFr: "Embargo commercial", nameEn: "Trade Embargo", descFr: "-50 % de revenus commerciaux internationaux pour la cible.", descEn: "-50% international trade income for the target." },
  { id: "arms_limit", icon: "⚖", nameFr: "Limitation des armements", nameEn: "Arms Limitation", descFr: "+25 % d'entretien militaire pour toutes les nations.", descEn: "+25% military upkeep for all nations." },
  { id: "sci_festival", icon: "🔬", nameFr: "Festival mondial des sciences", nameEn: "Global Science Festival", descFr: "+20 % de Science dans toutes les villes.", descEn: "+20% Science in all cities." },
  { id: "culture_festival", icon: "🎭", nameFr: "Jeux & Festival culturel", nameEn: "Global Culture Festival", descFr: "+40 % de Culture dans toutes les villes.", descEn: "+40% Culture in all cities." },
  { id: "trade_tax", icon: "🪙", nameFr: "Charte du commerce maritime", nameEn: "Maritime Trade Charter", descFr: "+25 % d'Or sur toutes les routes commerciales.", descEn: "+25% Gold on all trade routes." },
  { id: "wonder_protection", icon: "🏺", nameFr: "Protection des Merveilles", nameEn: "Wonder Protection", descFr: "+25 % Production de Merveilles et +2 Culture par Merveille.", descEn: "+25% Wonder production and +2 Culture per Wonder." },
  { id: "spy_ban", icon: "🛡", nameFr: "Interdiction de l'espionnage", nameEn: "Ban on Espionage", descFr: "-22 % de réussite des espions et griefs doublés en cas de capture.", descEn: "-22% spy success chance and double grievance on capture." },
  { id: "joint_war_leader", icon: "⚔", needsTarget: "leader", nameFr: "Coalition contre le meneur", nameEn: "Joint War on the Leader", descFr: "Les nations non alliées déclarent la guerre à l'empire en tête.", descEn: "Non-allied nations declare war on the leading empire." },
  { id: "sanction_traitor", icon: "⛓", needsTarget: "traitor", nameFr: "Sanction contre le Traître", nameEn: "Sanction the Traitor", descFr: "-25 % d'Or pour la civilisation traîtresse.", descEn: "-25% Gold for the traitor civilization." },
  { id: "hygiene_accord", icon: "🛁", nameFr: "Grand Accord d'Hygiène", nameEn: "Great Hygiene Accord", descFr: "+2 Hygiène dans toutes les villes du monde.", descEn: "+2 Hygiene in all cities worldwide." },
  { id: "peace_dividend", icon: "🕊", nameFr: "Dividende de la paix", nameEn: "Peace Dividend", descFr: "+15 % Nourriture et +10 % Or pour les nations en paix.", descEn: "+15% Food and +10% Gold for nations at peace." },
  { id: "open_seas", icon: "⛵", nameFr: "Liberté des mers", nameEn: "Freedom of the Seas", descFr: "+15 % de commerce international et +1 Or dans les villes côtières.", descEn: "+15% international trade and +1 Gold in coastal cities." },
];

export const RESOLUTION_MAP: Record<ResolutionId, ResolutionDef> = Object.fromEntries(
  CONGRESS_RESOLUTIONS.map((r) => [r.id, r])
) as Record<ResolutionId, ResolutionDef>;

export interface ProposedResolution {
  id: ResolutionId;
  targetCiv?: CivId;
  votes: Partial<Record<CivId, { choice: "yea" | "nay"; weight: number }>>;
}

export interface ActiveResolution {
  id: ResolutionId;
  targetCiv?: CivId;
  passedTurn: number;
  expiresTurn: number;
}

export interface CongressSession {
  number: number;
  startedTurn: number;
  deadlineTurn: number;
  proposals: ProposedResolution[];
  favoursBought: Partial<Record<CivId, number>>;
}

export interface CongressResult {
  sessionNumber: number;
  turn: number;
  items: { id: ResolutionId; targetCiv?: CivId; passed: boolean; yea: number; nay: number }[];
}

export interface CongressState {
  founded: boolean;
  nextSessionTurn: number;
  sessionCount: number;
  currentSession: CongressSession | null;
  activeResolutions: ActiveResolution[];
  lastResult: CongressResult | null;
}

export function initialCongress(): CongressState {
  return {
    founded: false,
    nextSessionTurn: 0,
    sessionCount: 0,
    currentSession: null,
    activeResolutions: [],
    lastResult: null,
  };
}

export function cloneCongress(c?: CongressState): CongressState {
  if (!c) return initialCongress();
  return {
    founded: c.founded,
    nextSessionTurn: c.nextSessionTurn,
    sessionCount: c.sessionCount,
    currentSession: c.currentSession
      ? {
          ...c.currentSession,
          proposals: c.currentSession.proposals.map((p) => ({
            ...p,
            votes: Object.fromEntries(Object.entries(p.votes).map(([k, v]) => [k, v ? { ...v } : v])),
          })),
          favoursBought: { ...c.currentSession.favoursBought },
        }
      : null,
    activeResolutions: c.activeResolutions.map((a) => ({ ...a })),
    lastResult: c.lastResult ? { ...c.lastResult, items: c.lastResult.items.map((x) => ({ ...x })) } : null,
  };
}

export function hasActiveResolution(g: GameState, id: ResolutionId, targetCiv?: CivId): boolean {
  return (g.congress?.activeResolutions ?? []).some(
    (r) => r.id === id && r.expiresTurn > g.turn && (!targetCiv || r.targetCiv === targetCiv)
  );
}

export function congressVoteWeight(g: GameState, cid: CivId): number {
  const cities = g.cities.filter((c) => c.owner === cid);
  const pop = cities.reduce((s, c) => s + c.pop, 0);
  const wonders = cities.reduce((s, c) => s + c.buildings.filter((b) => BUILDINGS[b]?.wonder).length, 0);
  const base = Math.max(1, cities.length * 2 + Math.floor(pop / 4) + wonders * 2);
  const bought = (g.congress?.currentSession?.favoursBought[cid] ?? 0) * 2;
  return base + bought;
}

export function buyCongressFavour(prev: GameState, cid: CivId): GameState {
  const sess = prev.congress?.currentSession;
  if (!sess) return prev;
  const bought = sess.favoursBought[cid] ?? 0;
  if (bought >= 3 || prev.civs[cid].gold < 30) return prev;
  const g: GameState = {
    ...prev,
    civs: { ...prev.civs, [cid]: { ...prev.civs[cid], gold: roundGold(prev.civs[cid].gold - 30) } },
    congress: cloneCongress(prev.congress),
  };
  g.congress!.currentSession!.favoursBought[cid] = bought + 1;
  // Update already-cast votes weight if any
  const w = congressVoteWeight(g, cid);
  for (const p of g.congress!.currentSession!.proposals) {
    if (p.votes[cid]) p.votes[cid] = { ...p.votes[cid]!, weight: w };
  }
  return g;
}

function aiVoteForResolution(g: GameState, cid: CivId, prop: ProposedResolution): "yea" | "nay" {
  const pers = CIVS[cid].personality;
  if (prop.targetCiv === cid) return "nay";
  if (prop.id === "embargo" || prop.id === "joint_war_leader" || prop.id === "sanction_traitor") {
    const t = prop.targetCiv;
    if (!t) return "nay";
    const rel = g.civs[cid].diplo[t];
    if (rel?.status === "war" || (rel?.tension ?? 0) >= 45 || isTraitor(g, t)) return "yea";
    return "nay";
  }
  if (prop.id === "arms_limit") return pers === "peaceful" ? "yea" : "nay";
  if (prop.id === "spy_ban") return pers === "peaceful" ? "yea" : Math.random() < 0.45 ? "yea" : "nay";
  if (prop.id === "peace_dividend") {
    const atWar = CIV_IDS.some((o) => o !== cid && g.civs[cid].diplo[o]?.status === "war");
    return atWar ? "nay" : "yea";
  }
  // Global buffs (sci/culture/trade/hygiene/wonders/open_seas): generally popular
  return Math.random() < 0.72 ? "yea" : "nay";
}

function resolveCongressSessionInPlace(g: GameState): void {
  const cg = g.congress!;
  const sess = cg.currentSession;
  if (!sess) return;

  // Fill in AI votes (and any uncast votes)
  for (const cid of CIV_IDS) {
    if (!g.civs[cid].alive) continue;
    const w = congressVoteWeight(g, cid);
    for (const prop of sess.proposals) {
      if (!prop.votes[cid]) {
        prop.votes[cid] = { choice: aiVoteForResolution(g, cid, prop), weight: w };
      }
    }
  }

  const dur = turnSpan(g, 25);
  const items: CongressResult["items"] = [];
  for (const prop of sess.proposals) {
    let yea = 0, nay = 0;
    for (const v of Object.values(prop.votes)) {
      if (!v) continue;
      if (v.choice === "yea") yea += v.weight;
      else nay += v.weight;
    }
    const passed = yea > nay;
    items.push({ id: prop.id, targetCiv: prop.targetCiv, passed, yea, nay });
    if (passed) {
      cg.activeResolutions = cg.activeResolutions.filter((r) => r.id !== prop.id);
      cg.activeResolutions.push({ id: prop.id, targetCiv: prop.targetCiv, passedTurn: g.turn, expiresTurn: g.turn + dur });
      const def = RESOLUTION_MAP[prop.id];
      g.log.unshift(`🏛 Sénat des nations : « ${def.nameFr} » adopté (${yea} Pour / ${nay} Contre) !`);
      // Immediate effect for joint_war_leader
      if (prop.id === "joint_war_leader" && prop.targetCiv && g.civs[prop.targetCiv]?.alive) {
        for (const cid of CIV_IDS) {
          if (cid !== prop.targetCiv && g.civs[cid].alive && g.civs[cid].diplo[prop.targetCiv].status !== "war" && g.civs[cid].diplo[prop.targetCiv].tension >= 30) {
            declareWarWithConsequences(g, cid, prop.targetCiv, "Résolution du Sénat des nations");
          }
        }
      }
    } else {
      const def = RESOLUTION_MAP[prop.id];
      g.log.unshift(`🏛 Sénat des nations : « ${def.nameFr} » rejeté (${yea} Pour / ${nay} Contre).`);
    }
  }

  cg.lastResult = { sessionNumber: sess.number, turn: g.turn, items };
  cg.currentSession = null;
  cg.nextSessionTurn = g.turn + turnSpan(g, 28);
}

export function castCongressVote(prev: GameState, cid: CivId, resIndex: number, choice: "yea" | "nay"): GameState {
  const sess = prev.congress?.currentSession;
  if (!sess || !sess.proposals[resIndex]) return prev;
  const g: GameState = {
    ...prev,
    congress: cloneCongress(prev.congress),
    log: [...prev.log],
    civs: Object.fromEntries(ALL_CIVS.map((id) => [id, { ...prev.civs[id], diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...prev.civs[id].diplo[o], grievances: [...prev.civs[id].diplo[o].grievances] }])) as any }])) as any,
    cities: prev.cities.map((c) => ({ ...c })),
  };
  const w = congressVoteWeight(g, cid);
  g.congress!.currentSession!.proposals[resIndex].votes[cid] = { choice, weight: w };

  // Check if all alive human civs have voted on all proposals -> resolve immediately!
  const aliveHumans = CIV_IDS.filter((id) => g.civs[id].alive && isHumanCiv(g, id));
  const allVoted = aliveHumans.every((h) => g.congress!.currentSession!.proposals.every((p) => !!p.votes[h]));
  if (allVoted) {
    resolveCongressSessionInPlace(g);
  }
  return g;
}

function congressCanFound(g: GameState): boolean {
  const alive = CIV_IDS.filter((c) => g.civs[c].alive);
  if (alive.length < 2) return false;
  const anyEra2 = alive.some((c) => getCivEra(g.civs[c]) >= 2);
  if (!anyEra2) return false;
  // Quorum scales with active civ count (2..10): 2->2, 3-4->2, 5-6->3, 7-8->4, 9-10->5
  const quorum = Math.min(alive.length, Math.max(2, Math.ceil(alive.length / 2)));
  const minMet = Math.min(alive.length - 1, Math.max(1, Math.min(2, quorum - 1)));
  const connected = alive.filter((a) => alive.filter((b) => b !== a && g.civs[a].diplo[b]?.met).length >= minMet);
  return connected.length >= quorum;
}

function pickSessionProposals(g: GameState): ProposedResolution[] {
  const alive = CIV_IDS.filter((c) => g.civs[c].alive);
  const scored = alive.map((cid) => {
    const cities = g.cities.filter((c) => c.owner === cid);
    const score = cities.length * 10 + cities.reduce((s, c) => s + c.pop * 2, 0) + g.civs[cid].techs.length * 3;
    return { cid, score };
  }).sort((a, b) => b.score - a.score);
  const leader = scored[0]?.cid;
  const traitor = alive.find((c) => isTraitor(g, c));

  const eligible = CONGRESS_RESOLUTIONS.filter((r) => {
    if (r.needsTarget === "traitor" && !traitor) return false;
    if (r.needsTarget === "leader" && !leader) return false;
    return true;
  });

  const shuffled = [...eligible].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 2);
  return picked.map((r) => {
    let targetCiv: CivId | undefined;
    if (r.needsTarget === "leader") targetCiv = leader;
    else if (r.needsTarget === "traitor") targetCiv = traitor;
    else if (r.needsTarget === "rival") targetCiv = scored[Math.min(1, scored.length - 1)]?.cid ?? leader;
    return { id: r.id, targetCiv, votes: {} };
  });
}

export function updateCongress(g: GameState): void {
  if (!g.congress) g.congress = initialCongress();
  const cg = g.congress;

  // Expire finished resolutions
  cg.activeResolutions = cg.activeResolutions.filter((r) => r.expiresTurn > g.turn);

  if (g.victory) return;

  // Auto-resolve session if deadline reached (or no human civs in simulation)
  if (cg.currentSession) {
    const aliveHumans = CIV_IDS.filter((id) => g.civs[id].alive && isHumanCiv(g, id));
    if (aliveHumans.length === 0 || g.turn >= cg.currentSession.deadlineTurn) {
      resolveCongressSessionInPlace(g);
    }
    return;
  }

  // Found Congress when 3+ civs have met in Era 2+
  if (!cg.founded) {
    if (!congressCanFound(g)) return;
    cg.founded = true;
    cg.nextSessionTurn = g.turn + 1;
    g.log.unshift("🏛 Le Sénat des nations est fondé ! Les peuples connus se réuniront bientôt pour voter des résolutions mondiales.");
    return;
  }

  // Convene next session
  if (g.turn >= cg.nextSessionTurn) {
    cg.sessionCount++;
    cg.currentSession = {
      number: cg.sessionCount,
      startedTurn: g.turn,
      deadlineTurn: g.turn + 4,
      proposals: pickSessionProposals(g),
      favoursBought: {},
    };
    g.log.unshift(`🏛 Session #${cg.sessionCount} du Sénat des nations ! Ouvrez l'onglet Sénat pour voter.`);
    // If pure AI simulation, resolve right away
    const aliveHumans = CIV_IDS.filter((id) => g.civs[id].alive && isHumanCiv(g, id));
    if (aliveHumans.length === 0) {
      resolveCongressSessionInPlace(g);
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// G. CULTURAL INFLUENCE (built on v12.13 culture system)
// ═══════════════════════════════════════════════════════════════════════════

export interface CityCulturalPressure {
  dominantForeignCiv: CivId | null;
  foreignPressure: number;
  localDefense: number;
  netPressure: number; // > 0 means foreign culture dominates
  status: "safe" | "contested" | "threatened";
  warningTurns: number;
  flipThreshold: number;
}

export interface CulturalStats {
  flips: number;
  warnings: number;
}

export function computeCityCulturalPressure(g: GameState, city: City): CityCulturalPressure {
  const flipThreshold = Math.max(4, turnSpan(g, 6));
  if (city.isCapital) {
    return {
      dominantForeignCiv: null,
      foreignPressure: 0,
      localDefense: 99,
      netPressure: 0,
      status: "safe",
      warningTurns: 0,
      flipThreshold,
    };
  }

  // Sum pressure by foreign civ from foreign cities within 10 tiles
  const byCiv: Partial<Record<CivId, number>> = {};
  for (const other of g.cities) {
    if (other.owner === city.owner || other.owner === "vandals") continue;
    const dist = hexDist(city.q, city.r, other.q, other.r);
    if (dist > 10) continue;
    const otherCulture = cityCulturePerTurn(other, g.tiles, g);
    const otherWonders = other.buildings.filter((b) => BUILDINGS[b]?.wonder).length;
    const p = (otherCulture + otherWonders * 3) / Math.max(1, dist * 0.65);
    byCiv[other.owner] = (byCiv[other.owner] ?? 0) + p;
  }

  let dominantForeignCiv: CivId | null = null;
  let foreignPressure = 0;
  for (const [cid, val] of Object.entries(byCiv) as [CivId, number][]) {
    if (val > foreignPressure) {
      foreignPressure = val;
      dominantForeignCiv = cid;
    }
  }
  foreignPressure = Math.round(foreignPressure * 10) / 10;

  // Local cultural defense: own culture + garrison + mayor + loyalty/culture buildings
  const ownCulture = cityCulturePerTurn(city, g.tiles, g);
  const garrisonBonus = hasFortifiedGarrison(g, city) ? 7 : 0;
  const mayorBonus = city.mayor ? 3 : 0;
  const loyaltyBldgs = city.buildings.filter((b) => ["monument", "temple", "forum", "amphitheater", "courthouse", "baths"].includes(b)).length;
  const localDefense = Math.round((ownCulture * 1.45 + garrisonBonus + mayorBonus + loyaltyBldgs * 2.5 + 3) * 10) / 10;
  const netPressure = Math.round((foreignPressure - localDefense) * 10) / 10;

  const warningTurns = city.cultureFlipTurns ?? 0;
  const status: CityCulturalPressure["status"] =
    netPressure > 2 && (city.loyalty ?? 100) < 50 ? "threatened" :
    netPressure > 0 ? "contested" : "safe";

  return { dominantForeignCiv, foreignPressure, localDefense, netPressure, status, warningTurns, flipThreshold };
}

export function updateCulturalInfluence(g: GameState): void {
  if (!g.culturalStats) g.culturalStats = { flips: 0, warnings: 0 };
  if (g.turn < turnSpan(g, 35) || g.victory) return;

  for (const city of [...g.cities]) {
    if (city.isCapital || city.owner === "vandals") {
      city.cultureFlipTurns = 0;
      continue;
    }
    const info = computeCityCulturalPressure(g, city);
    if (info.dominantForeignCiv && info.netPressure > 2) {
      // Heavy foreign cultural pressure chips away at loyalty
      const loyLoss = Math.min(5, Math.max(2, Math.round(info.netPressure * 0.45)));
      city.loyalty = Math.max(0, (city.loyalty ?? 100) - loyLoss);

      if (city.loyalty < 45) {
        city.cultureFlipTurns = (city.cultureFlipTurns ?? 0) + 1;
        g.culturalStats.warnings++;
        if (city.owner === g.playerCiv && (city.cultureFlipTurns === 1 || city.cultureFlipTurns === info.flipThreshold - 1)) {
          g.log.unshift(
            `🎭 Alerte culturelle : ${city.name} subit une forte influence de ${CIVS[info.dominantForeignCiv].name} (${city.cultureFlipTurns}/${info.flipThreshold} tours avant bascule) !`
          );
        }
        if (city.cultureFlipTurns >= info.flipThreshold && city.loyalty <= 15) {
          const oldOwner = city.owner;
          const newOwner = info.dominantForeignCiv;
          city.cultureFlipTurns = 0;
          transferCity(g, city, newOwner);
          city.loyalty = 65;
          g.culturalStats.flips++;
          g.log.unshift(`🎭 ${city.name} bascule pacifiquement de ${CIVS[oldOwner].name} vers ${CIVS[newOwner].name} par rayonnement culturel !`);
        }
      } else {
        city.cultureFlipTurns = Math.max(0, (city.cultureFlipTurns ?? 0) - 1);
      }
    } else {
      city.cultureFlipTurns = Math.max(0, (city.cultureFlipTurns ?? 0) - 1);
    }
  }
}

export function migrateV1216(g: GameState): void {
  if (!g.espionage) g.espionage = initialEspionage();
  if (!g.congress) g.congress = initialCongress();
  if (!g.culturalStats) g.culturalStats = { flips: 0, warnings: 0 };
  syncCivSpies(g);
}
