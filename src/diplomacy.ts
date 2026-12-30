import {
  ALL_CIVS,
  BUILDINGS,
  CIV_IDS,
  CIVS,
  CITY_RADIUS,
  CITY_TILE_LIMIT,
  RESOURCES,
  TECH_MAP,
  TECHS,
  TERRAINS,
  UNITS,
  canResearch,
  cityYields,
  createUnit,
  getCivEra,
  hexDist,
  idx,
  isHumanCiv,
  isMilitary,
  neighbors,
  nextId,
  roundGold,
  transferCity,
  turnSpan,
  type ChoiceEvent,
  type CivId,
  type CivState,
  type City,
  type GameState,
  type ResId,
} from "./engine";

export type TreatyKind = "defensive_alliance" | "open_borders" | "non_aggression";
export type DemandKind = "tribute" | "join_war" | "cede_tile" | "share_tech";

export interface CivBuff {
  kind: "prod" | "sci" | "gold" | "food" | "atk";
  pct: number;
  expiresTurn: number;
  labelFr: string;
  labelEn: string;
}

export interface Treaty {
  id: string;
  a: CivId;
  b: CivId;
  kind: TreatyKind;
  signedTurn: number;
  expiresTurn: number;
}

export interface PendingDemand {
  id: string;
  from: CivId;
  to: CivId;
  kind: DemandKind;
  gold?: number;
  warTarget?: CivId;
  tileIdx?: number;
  techId?: string;
  turn: number;
}

export interface TradeBundle {
  gold?: number;
  goldPerTurn?: number;
  resources?: ResId[];
  techs?: string[];
  tiles?: number[];
}

export interface TradeOffer {
  id: string;
  from: CivId;
  to: CivId;
  give: TradeBundle;
  receive: TradeBundle;
  turn: number;
  counter?: boolean;
}

export interface ActiveTrade {
  id: string;
  from: CivId;
  to: CivId;
  goldPerTurn: number;
  resources: ResId[];
  expiresTurn: number;
}

export interface PendingTreatyProposal {
  id: string;
  from: CivId;
  to: CivId;
  kind: TreatyKind;
  turn: number;
}

export interface DiplomacyStats {
  demandsMade: number;
  demandsAccepted: number;
  treatiesSigned: number;
  treatiesBroken: number;
  tradesCompleted: number;
  tradesRefused: number;
}

export interface DiplomacyState {
  treaties: Treaty[];
  activeTrades: ActiveTrade[];
  pendingDemands: PendingDemand[];
  pendingTreaties: PendingTreatyProposal[];
  pendingTrades: TradeOffer[];
  lastDemandTurn: Partial<Record<CivId, number>>;
  lastProposalTurn: Partial<Record<CivId, number>>;
  traitorUntil: Partial<Record<CivId, number>>;
  stats?: DiplomacyStats;
}

export function initialDiplomacy(): DiplomacyState {
  return {
    treaties: [],
    activeTrades: [],
    pendingDemands: [],
    pendingTreaties: [],
    pendingTrades: [],
    lastDemandTurn: {},
    lastProposalTurn: {},
    traitorUntil: {},
    stats: { demandsMade: 0, demandsAccepted: 0, treatiesSigned: 0, treatiesBroken: 0, tradesCompleted: 0, tradesRefused: 0 },
  };
}

export function cloneDiplomacy(d?: DiplomacyState): DiplomacyState {
  if (!d) return initialDiplomacy();
  return {
    treaties: (d.treaties ?? []).map((t) => ({ ...t })),
    activeTrades: (d.activeTrades ?? []).map((t) => ({ ...t, resources: [...(t.resources ?? [])] })),
    pendingDemands: (d.pendingDemands ?? []).map((x) => ({ ...x })),
    pendingTreaties: (d.pendingTreaties ?? []).map((x) => ({ ...x })),
    pendingTrades: (d.pendingTrades ?? []).map((x) => ({
      ...x,
      give: { ...x.give, resources: x.give.resources ? [...x.give.resources] : undefined, techs: x.give.techs ? [...x.give.techs] : undefined, tiles: x.give.tiles ? [...x.give.tiles] : undefined },
      receive: { ...x.receive, resources: x.receive.resources ? [...x.receive.resources] : undefined, techs: x.receive.techs ? [...x.receive.techs] : undefined, tiles: x.receive.tiles ? [...x.receive.tiles] : undefined },
    })),
    lastDemandTurn: { ...(d.lastDemandTurn ?? {}) },
    lastProposalTurn: { ...(d.lastProposalTurn ?? {}) },
    traitorUntil: { ...(d.traitorUntil ?? {}) },
    stats: d.stats ? { ...d.stats } : { demandsMade: 0, demandsAccepted: 0, treatiesSigned: 0, treatiesBroken: 0, tradesCompleted: 0, tradesRefused: 0 },
  };
}

export function migrateDiplomacy(g: GameState): void {
  if (!g.diplomacy) g.diplomacy = initialDiplomacy();
  else g.diplomacy = cloneDiplomacy(g.diplomacy);
  for (const cid of ALL_CIVS) {
    if (g.civs[cid] && !Array.isArray(g.civs[cid].eventBuffs)) g.civs[cid].eventBuffs = [];
  }
}

export function treatyDuration(g: GameState): number {
  return turnSpan(g, 30);
}

export function tradeDuration(g: GameState): number {
  return turnSpan(g, 20);
}

export function treatyLabel(kind: TreatyKind, en = false): string {
  if (kind === "defensive_alliance") return en ? "Defensive Alliance" : "Alliance défensive";
  if (kind === "open_borders") return en ? "Open Borders" : "Libre passage";
  return en ? "Non-Aggression Pact" : "Pacte de non-agression";
}

export function isTraitor(g: GameState, cid: CivId): boolean {
  return (g.diplomacy?.traitorUntil?.[cid] ?? 0) > g.turn;
}

export function hasTreaty(g: GameState, a: CivId, b: CivId, kind: TreatyKind): boolean {
  return (g.diplomacy?.treaties ?? []).some(
    (t) => t.kind === kind && t.expiresTurn > g.turn && ((t.a === a && t.b === b) || (t.a === b && t.b === a))
  );
}

export function getActiveTreaties(g: GameState, a: CivId, b?: CivId): Treaty[] {
  return (g.diplomacy?.treaties ?? []).filter(
    (t) => t.expiresTurn > g.turn && (b ? ((t.a === a && t.b === b) || (t.a === b && t.b === a)) : (t.a === a || t.b === a))
  );
}

function addGrievance(g: GameState, civA: CivId, civB: CivId, text: string, tensionDelta: number): void {
  const ra = g.civs[civA]?.diplo[civB];
  const rb = g.civs[civB]?.diplo[civA];
  if (!ra || !rb) return;
  ra.tension = Math.max(0, Math.min(100, ra.tension + tensionDelta));
  rb.tension = ra.tension;
  if (ra.status !== "war") {
    ra.status = ra.tension >= 45 ? "tense" : "peace";
    rb.status = ra.status;
  }
  if (text && !ra.grievances.includes(text)) ra.grievances.push(text);
  if (ra.grievances.length > 5) ra.grievances = ra.grievances.slice(-5);
  if (text && !rb.grievances.includes(text)) rb.grievances.push(text);
  if (rb.grievances.length > 5) rb.grievances = rb.grievances.slice(-5);
}

function applyBetrayalPenalty(g: GameState, breaker: CivId, victim: CivId, reason: string): void {
  migrateDiplomacy(g);
  const d = g.diplomacy!;
  d.traitorUntil[breaker] = g.turn + turnSpan(g, 30);
  if (d.stats) d.stats.treatiesBroken++;
  for (const o of ALL_CIVS) {
    if (o === breaker || !g.civs[o]?.alive) continue;
    if (g.civs[breaker].diplo[o]?.met || o === victim) {
      addGrievance(g, breaker, o, o === victim ? reason : "Traître aux traités", o === victim ? 35 : 20);
    }
  }
  for (const c of g.cities) {
    if (c.owner === breaker && !c.isCapital) {
      c.loyalty = Math.max(10, (c.loyalty ?? 100) - 10);
    }
  }
  g.log.unshift("🗡 " + CIVS[breaker].name + " trahit son traité avec " + CIVS[victim].name + " et gagne la réputation de Traître !");
}

export function declareWarWithConsequences(g: GameState, attacker: CivId, defender: CivId, reason?: string): void {
  migrateDiplomacy(g);
  const d = g.diplomacy!;
  const activeBetween = getActiveTreaties(g, attacker, defender);
  if (activeBetween.length > 0) {
    d.treaties = d.treaties.filter((t) => !((t.a === attacker && t.b === defender) || (t.a === defender && t.b === attacker)));
    applyBetrayalPenalty(g, attacker, defender, "Trahison d'un traité");
  }
  d.activeTrades = d.activeTrades.filter((t) => !((t.from === attacker && t.to === defender) || (t.from === defender && t.to === attacker)));
  const ra = g.civs[attacker].diplo[defender];
  const rb = g.civs[defender].diplo[attacker];
  ra.met = true; rb.met = true;
  ra.status = "war"; rb.status = "war";
  ra.roadAccess = false; rb.roadAccess = false;
  ra.tension = 100; rb.tension = 100;
  if (reason && !ra.grievances.includes(reason)) ra.grievances.push(reason);
  if (reason && !rb.grievances.includes(reason)) rb.grievances.push(reason);

  // Trigger defensive alliances of defender
  const allies = ALL_CIVS.filter(
    (ally) => ally !== attacker && ally !== defender && g.civs[ally]?.alive && hasTreaty(g, defender, ally, "defensive_alliance")
      && g.civs[ally].diplo[attacker]?.status !== "war"
  );
  for (const ally of allies) {
    g.civs[ally].diplo[attacker].met = true;
    g.civs[attacker].diplo[ally].met = true;
    g.civs[ally].diplo[attacker].status = "war";
    g.civs[attacker].diplo[ally].status = "war";
    g.civs[ally].diplo[attacker].roadAccess = false;
    g.civs[attacker].diplo[ally].roadAccess = false;
    g.civs[ally].diplo[attacker].tension = 100;
    g.civs[attacker].diplo[ally].tension = 100;
    d.treaties = d.treaties.filter((t) => !((t.a === ally && t.b === attacker) || (t.a === attacker && t.b === ally)));
    const msg = "🛡 Alliance défensive : " + CIVS[ally].name + " déclare la guerre à " + CIVS[attacker].name + " pour défendre " + CIVS[defender].name + " !";
    g.log.unshift(msg);
    if (attacker === g.playerCiv) {
      g.warAlert = { civId: ally, leaderName: CIVS[ally].leaders.find((l) => l.id === g.civs[ally].leaderId)?.name ?? CIVS[ally].name, reason: "Alliance défensive avec " + CIVS[defender].name };
    }
  }
}

export function signTreatyInPlace(g: GameState, a: CivId, b: CivId, kind: TreatyKind): Treaty {
  migrateDiplomacy(g);
  const d = g.diplomacy!;
  const dur = treatyDuration(g);
  const existing = d.treaties.find((t) => t.kind === kind && ((t.a === a && t.b === b) || (t.a === b && t.b === a)));
  if (existing) {
    existing.signedTurn = g.turn;
    existing.expiresTurn = g.turn + dur;
    g.civs[a].diplo[b].tension = Math.max(0, g.civs[a].diplo[b].tension - 10);
    g.civs[b].diplo[a].tension = g.civs[a].diplo[b].tension;
    g.log.unshift("📜 Traité renouvelé : " + treatyLabel(kind) + " entre " + CIVS[a].name + " et " + CIVS[b].name + " (" + dur + " tours).");
    return existing;
  }
  const t: Treaty = { id: nextId("tr"), a, b, kind, signedTurn: g.turn, expiresTurn: g.turn + dur };
  d.treaties.push(t);
  if (d.stats) d.stats.treatiesSigned++;
  g.civs[a].diplo[b].met = true; g.civs[b].diplo[a].met = true;
  g.civs[a].diplo[b].tension = Math.max(0, g.civs[a].diplo[b].tension - 15);
  g.civs[b].diplo[a].tension = g.civs[a].diplo[b].tension;
  if (g.civs[a].diplo[b].status === "tense" && g.civs[a].diplo[b].tension < 45) {
    g.civs[a].diplo[b].status = "peace";
    g.civs[b].diplo[a].status = "peace";
  }
  g.log.unshift("📜 " + treatyLabel(kind) + " signé entre " + CIVS[a].name + " et " + CIVS[b].name + " (" + dur + " tours).");
  return t;
}

export function aiAcceptsTreaty(g: GameState, aiCiv: CivId, other: CivId, kind: TreatyKind): { accept: boolean; reasonFr: string; reasonEn: string } {
  const rel = g.civs[aiCiv].diplo[other];
  if (!rel || !rel.met || rel.status === "war") return { accept: false, reasonFr: "En guerre ou inconnu.", reasonEn: "At war or unknown." };
  if (isTraitor(g, other)) return { accept: false, reasonFr: "Ne fait pas confiance à un traître.", reasonEn: "Does not trust a traitor." };
  const pers = CIVS[aiCiv].personality;
  const sharedEnemy = ALL_CIVS.some((o) => o !== aiCiv && o !== other && g.civs[o].alive && g.civs[aiCiv].diplo[o].status === "war" && g.civs[other].diplo[o].status === "war");
  const limit = kind === "defensive_alliance"
    ? (pers === "peaceful" ? 35 : pers === "expansionist" ? 28 : 20) + (sharedEnemy ? 25 : 0)
    : kind === "open_borders"
    ? (pers === "peaceful" ? 55 : pers === "expansionist" ? 45 : 30)
    : (pers === "peaceful" ? 65 : pers === "expansionist" ? 55 : 40);
  if (rel.tension <= limit) return { accept: true, reasonFr: "Accord accepté.", reasonEn: "Treaty accepted." };
  return { accept: false, reasonFr: "Tension trop élevée (" + rel.tension + "/100).", reasonEn: "Tension too high (" + rel.tension + "/100)." };
}

function cloneForDiploAction(prev: GameState): GameState {
  return {
    ...prev,
    tiles: prev.tiles.map((t) => ({ ...t })),
    units: prev.units.map((u) => ({ ...u })),
    cities: prev.cities.map((c) => ({ ...c, ownedTiles: [...c.ownedTiles], workedTiles: [...c.workedTiles], buildings: [...c.buildings] })),
    civs: Object.fromEntries(ALL_CIVS.map((id) => [id, {
      ...prev.civs[id],
      techs: [...prev.civs[id].techs],
      eventBuffs: (prev.civs[id].eventBuffs ?? []).map((b) => ({ ...b })),
      diplo: Object.fromEntries(ALL_CIVS.map((o) => [o, { ...prev.civs[id].diplo[o], grievances: [...prev.civs[id].diplo[o].grievances] }])) as GameState["civs"][CivId]["diplo"],
    }])) as GameState["civs"],
    diplomacy: cloneDiplomacy(prev.diplomacy),
    log: [...prev.log],
  };
}

export function proposeTreaty(prev: GameState, from: CivId, to: CivId, kind: TreatyKind): { game: GameState; ok: boolean; messageFr: string; messageEn: string } {
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  if (g.civs[from].diplo[to].status === "war") return { game: prev, ok: false, messageFr: "Impossible pendant une guerre.", messageEn: "Impossible during a war." };
  // If target is another human (hotseat or MP), queue proposal
  if (isHumanCiv(g, to) && to !== from) {
    const dup = g.diplomacy!.pendingTreaties.some((p) => p.from === from && p.to === to && p.kind === kind);
    if (!dup) g.diplomacy!.pendingTreaties.push({ id: nextId("tp"), from, to, kind, turn: g.turn });
    const fr = "📜 Proposition de " + treatyLabel(kind, false) + " envoyée à " + CIVS[to].name + ".";
    const en = "📜 " + treatyLabel(kind, true) + " proposal sent to " + CIVS[to].name + ".";
    g.log.unshift(fr);
    return { game: g, ok: true, messageFr: fr, messageEn: en };
  }
  const ev = aiAcceptsTreaty(g, to, from, kind);
  if (!ev.accept) return { game: prev, ok: false, messageFr: CIVS[to].name + " refuse : " + ev.reasonFr, messageEn: CIVS[to].name + " refuses: " + ev.reasonEn };
  signTreatyInPlace(g, from, to, kind);
  return { game: g, ok: true, messageFr: treatyLabel(kind, false) + " signé avec " + CIVS[to].name + " !", messageEn: treatyLabel(kind, true) + " signed with " + CIVS[to].name + "!" };
}

export function breakTreaty(prev: GameState, breaker: CivId, other: CivId, kind: TreatyKind): GameState {
  if (!hasTreaty(prev, breaker, other, kind)) return prev;
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  g.diplomacy!.treaties = g.diplomacy!.treaties.filter((t) => !(t.kind === kind && ((t.a === breaker && t.b === other) || (t.a === other && t.b === breaker))));
  applyBetrayalPenalty(g, breaker, other, "Rupture de " + treatyLabel(kind));
  return g;
}

export function respondTreatyProposal(prev: GameState, proposalId: string, accept: boolean): GameState {
  const prop = prev.diplomacy?.pendingTreaties.find((p) => p.id === proposalId);
  if (!prop) return prev;
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  g.diplomacy!.pendingTreaties = g.diplomacy!.pendingTreaties.filter((p) => p.id !== proposalId);
  if (accept && g.civs[prop.from].diplo[prop.to].status !== "war") {
    signTreatyInPlace(g, prop.from, prop.to, prop.kind);
  } else {
    g.log.unshift("❌ " + CIVS[prop.to].name + " refuse la proposition de " + treatyLabel(prop.kind) + " de " + CIVS[prop.from].name + ".");
  }
  return g;
}

// ─── RESOURCES & TILES FOR TRADE ────────────────────────────────────────────
export function civOwnedResources(g: GameState, cid: CivId): ResId[] {
  const res = new Set<ResId>();
  for (const c of g.cities) {
    if (c.owner !== cid) continue;
    const ct = g.tiles[idx(c.q, c.r)];
    if (ct?.res) res.add(ct.res);
    for (const ti of c.ownedTiles) {
      const t = g.tiles[ti];
      if (t?.res) res.add(t.res);
    }
  }
  return [...res];
}

export function civHasResourceAccess(g: GameState, cid: CivId, res: ResId): boolean {
  if (civOwnedResources(g, cid).includes(res)) return true;
  return (g.diplomacy?.activeTrades ?? []).some((t) => t.to === cid && t.expiresTurn > g.turn && t.resources.includes(res));
}

export function transferableBorderTiles(g: GameState, from: CivId, to: CivId): number[] {
  const toCities = g.cities.filter((c) => c.owner === to);
  if (!toCities.length) return [];
  const toOwned = new Set<number>();
  for (const c of toCities) {
    toOwned.add(idx(c.q, c.r));
    for (const ti of c.ownedTiles) toOwned.add(ti);
  }
  const out: number[] = [];
  for (const fc of g.cities) {
    if (fc.owner !== from) continue;
    const fCenter = idx(fc.q, fc.r);
    for (const ti of fc.ownedTiles) {
      if (ti === fCenter) continue;
      const t = g.tiles[ti];
      if (!t || t.cityId) continue;
      const withinReceiver = toCities.some((tc) => hexDist(tc.q, tc.r, t.q, t.r) <= CITY_RADIUS && tc.ownedTiles.length < CITY_TILE_LIMIT);
      if (!withinReceiver) continue;
      const adj = neighbors(t.q, t.r).some(([nq, nr]) => toOwned.has(idx(nq, nr)));
      if (adj) out.push(ti);
    }
  }
  return out;
}

export function transferTileBetweenCivs(g: GameState, from: CivId, to: CivId, ti: number): boolean {
  const srcCity = g.cities.find((c) => c.owner === from && c.ownedTiles.includes(ti));
  const t = g.tiles[ti];
  if (!srcCity || !t || t.cityId) return false;
  const dstCity = g.cities
    .filter((c) => c.owner === to && c.ownedTiles.length < CITY_TILE_LIMIT && hexDist(c.q, c.r, t.q, t.r) <= CITY_RADIUS)
    .sort((a, b) => hexDist(a.q, a.r, t.q, t.r) - hexDist(b.q, b.r, t.q, t.r))[0];
  if (!dstCity) return false;
  srcCity.ownedTiles = srcCity.ownedTiles.filter((x) => x !== ti);
  srcCity.workedTiles = srcCity.workedTiles.filter((x) => x !== ti);
  dstCity.ownedTiles.push(ti);
  t.owner = to;
  return true;
}

export function bundleValue(g: GameState, b: TradeBundle, giver: CivId, receiver: CivId): number {
  let val = 0;
  const dur = tradeDuration(g);
  val += Math.max(0, b.gold ?? 0);
  val += Math.max(0, b.goldPerTurn ?? 0) * Math.round(dur * 0.75);
  for (const res of b.resources ?? []) {
    const r = RESOURCES[res];
    const needed = !civOwnedResources(g, receiver).includes(res);
    val += (r?.stratAtk ? 45 : 30) * (needed ? 1.2 : 0.4);
  }
  for (const tid of b.techs ?? []) {
    const td = TECH_MAP[tid];
    if (td && !g.civs[receiver].techs.includes(tid)) val += Math.round(td.cost * 1.8);
  }
  for (const ti of b.tiles ?? []) {
    const t = g.tiles[ti];
    if (t) val += 35 + (t.res ? 30 : 0) + (t.naturalWonder ? 90 : 0);
  }
  void giver;
  return Math.round(val);
}

export function evaluateTradeOffer(g: GameState, offer: TradeOffer): { decision: "accept" | "refuse" | "counter"; reasonFr: string; reasonEn: string; counter?: TradeOffer } {
  const ai = offer.to;
  const other = offer.from;
  const rel = g.civs[ai].diplo[other];
  if (!rel || !rel.met || rel.status === "war") return { decision: "refuse", reasonFr: "Impossible en temps de guerre.", reasonEn: "Impossible during war." };
  const aiGets = bundleValue(g, offer.give, other, ai);
  const aiGives = bundleValue(g, offer.receive, ai, other);
  if (aiGets <= 0 && aiGives <= 0) return { decision: "refuse", reasonFr: "Offre vide.", reasonEn: "Empty offer." };
  const traitorMul = isTraitor(g, other) ? 1.35 : 1;
  const tensionMul = (1 + rel.tension / 200) * traitorMul;
  const needed = Math.round(aiGives * tensionMul);
  if (aiGets >= needed) return { decision: "accept", reasonFr: "Échange jugé équitable.", reasonEn: "Deal considered fair." };
  if (aiGets >= needed * 0.65 && (needed - aiGets) <= 150) {
    const extraGold = Math.ceil((needed - aiGets) / 5) * 5;
    if (g.civs[other].gold >= (offer.give.gold ?? 0) + extraGold) {
      const counter: TradeOffer = {
        ...offer,
        id: nextId("to"),
        give: { ...offer.give, gold: (offer.give.gold ?? 0) + extraGold },
        counter: true,
      };
      return {
        decision: "counter",
        reasonFr: "Contre-offre : ajoutez " + extraGold + " Or.",
        reasonEn: "Counter-offer: add " + extraGold + " Gold.",
        counter,
      };
    }
  }
  return { decision: "refuse", reasonFr: "Offre insuffisante pour " + CIVS[ai].name + ".", reasonEn: "Offer insufficient for " + CIVS[ai].name + "." };
}

export function executeTradeOfferInPlace(g: GameState, offer: TradeOffer): { ok: boolean; error?: string } {
  migrateDiplomacy(g);
  const from = g.civs[offer.from];
  const to = g.civs[offer.to];
  if (!from || !to) return { ok: false, error: "Civilisation introuvable." };
  const gGold = Math.max(0, Math.round(offer.give.gold ?? 0));
  const rGold = Math.max(0, Math.round(offer.receive.gold ?? 0));
  if (from.gold + 0.0001 < gGold) return { ok: false, error: "Or insuffisant." };
  if (to.gold + 0.0001 < rGold) return { ok: false, error: CIVS[offer.to].name + " n'a pas assez d'Or." };

  from.gold = roundGold(from.gold - gGold + rGold);
  to.gold = roundGold(to.gold - rGold + gGold);

  const dur = tradeDuration(g);
  if ((offer.give.goldPerTurn ?? 0) > 0 || (offer.give.resources?.length ?? 0) > 0) {
    g.diplomacy!.activeTrades.push({
      id: nextId("at"),
      from: offer.from,
      to: offer.to,
      goldPerTurn: Math.max(0, Math.round(offer.give.goldPerTurn ?? 0)),
      resources: [...(offer.give.resources ?? [])],
      expiresTurn: g.turn + dur,
    });
  }
  if ((offer.receive.goldPerTurn ?? 0) > 0 || (offer.receive.resources?.length ?? 0) > 0) {
    g.diplomacy!.activeTrades.push({
      id: nextId("at"),
      from: offer.to,
      to: offer.from,
      goldPerTurn: Math.max(0, Math.round(offer.receive.goldPerTurn ?? 0)),
      resources: [...(offer.receive.resources ?? [])],
      expiresTurn: g.turn + dur,
    });
  }
  for (const tid of offer.give.techs ?? []) {
    if (from.techs.includes(tid) && !to.techs.includes(tid)) to.techs.push(tid);
  }
  for (const tid of offer.receive.techs ?? []) {
    if (to.techs.includes(tid) && !from.techs.includes(tid)) from.techs.push(tid);
  }
  for (const ti of offer.give.tiles ?? []) transferTileBetweenCivs(g, offer.from, offer.to, ti);
  for (const ti of offer.receive.tiles ?? []) transferTileBetweenCivs(g, offer.to, offer.from, ti);

  from.diplo[offer.to].tension = Math.max(0, from.diplo[offer.to].tension - 8);
  to.diplo[offer.from].tension = from.diplo[offer.to].tension;
  if (g.diplomacy!.stats) g.diplomacy!.stats.tradesCompleted++;
  g.log.unshift("🤝 Accord commercial conclu entre " + CIVS[offer.from].name + " et " + CIVS[offer.to].name + ".");
  return { ok: true };
}

export function proposeTrade(prev: GameState, offer: Omit<TradeOffer, "id" | "turn">): {
  game: GameState;
  decision: "accept" | "refuse" | "counter" | "pending";
  messageFr: string;
  messageEn: string;
  counter?: TradeOffer;
} {
  const full: TradeOffer = { ...offer, id: nextId("to"), turn: prev.turn };
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  if (isHumanCiv(g, offer.to) && offer.to !== offer.from) {
    g.diplomacy!.pendingTrades.push(full);
    const fr = "🤝 Offre d'échange envoyée à " + CIVS[offer.to].name + ".";
    const en = "🤝 Trade offer sent to " + CIVS[offer.to].name + ".";
    g.log.unshift(fr);
    return { game: g, decision: "pending", messageFr: fr, messageEn: en };
  }
  const res = evaluateTradeOffer(g, full);
  if (res.decision === "accept") {
    const exec = executeTradeOfferInPlace(g, full);
    if (!exec.ok) return { game: prev, decision: "refuse", messageFr: exec.error ?? "Impossible.", messageEn: exec.error ?? "Impossible." };
    return { game: g, decision: "accept", messageFr: res.reasonFr, messageEn: res.reasonEn };
  }
  if (g.diplomacy!.stats) g.diplomacy!.stats.tradesRefused++;
  return { game: g, decision: res.decision, messageFr: res.reasonFr, messageEn: res.reasonEn, counter: res.counter };
}

export function respondTradeOffer(prev: GameState, offerId: string, accept: boolean): GameState {
  const offer = prev.diplomacy?.pendingTrades.find((o) => o.id === offerId);
  if (!offer) return prev;
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  g.diplomacy!.pendingTrades = g.diplomacy!.pendingTrades.filter((o) => o.id !== offerId);
  if (accept) {
    const exec = executeTradeOfferInPlace(g, offer);
    if (!exec.ok) g.log.unshift("⚠ Échange impossible : " + (exec.error ?? ""));
  } else {
    if (g.diplomacy!.stats) g.diplomacy!.stats.tradesRefused++;
    g.log.unshift("❌ " + CIVS[offer.to].name + " refuse l'offre d'échange de " + CIVS[offer.from].name + ".");
  }
  return g;
}

// ─── DEMANDS ────────────────────────────────────────────────────────────────
export function demandText(g: GameState, d: PendingDemand, en = false): string {
  if (d.kind === "tribute") return en ? "Pay " + d.gold + " Gold in tribute" : "Verser un tribut de " + d.gold + " Or";
  if (d.kind === "join_war") return en ? "Join the war against " + CIVS[d.warTarget!].name : "Entrer en guerre contre " + CIVS[d.warTarget!].name;
  if (d.kind === "cede_tile") {
    const t = d.tileIdx !== undefined ? g.tiles[d.tileIdx] : undefined;
    const pos = t ? " (" + t.q + "," + t.r + ")" : "";
    return en ? "Cede a border tile" + pos : "Céder une case frontalière" + pos;
  }
  const tech = d.techId ? TECH_MAP[d.techId]?.name ?? d.techId : "";
  return en ? "Share technology: " + tech : "Partager la technologie : " + tech;
}

export function applyDemandInPlace(g: GameState, d: PendingDemand, accept: boolean): void {
  migrateDiplomacy(g);
  const from = g.civs[d.from];
  const to = g.civs[d.to];
  if (!from || !to) return;
  if (!accept) {
    addGrievance(g, d.from, d.to, "Demande refusée", 18);
    g.log.unshift("❌ " + CIVS[d.to].name + " refuse la demande de " + CIVS[d.from].name + " (" + demandText(g, d) + ").");
    return;
  }
  let ok = false;
  if (d.kind === "tribute" && d.gold && to.gold >= d.gold) {
    to.gold = roundGold(to.gold - d.gold);
    from.gold = roundGold(from.gold + d.gold);
    ok = true;
  } else if (d.kind === "join_war" && d.warTarget && g.civs[d.warTarget]?.alive) {
    declareWarWithConsequences(g, d.to, d.warTarget, "Exigence de " + CIVS[d.from].name);
    ok = true;
  } else if (d.kind === "cede_tile" && d.tileIdx !== undefined) {
    ok = transferTileBetweenCivs(g, d.to, d.from, d.tileIdx);
  } else if (d.kind === "share_tech" && d.techId && to.techs.includes(d.techId)) {
    if (!from.techs.includes(d.techId)) from.techs.push(d.techId);
    ok = true;
  }
  if (ok) {
    if (g.diplomacy!.stats) g.diplomacy!.stats.demandsAccepted++;
    from.diplo[d.to].tension = Math.max(0, from.diplo[d.to].tension - 20);
    to.diplo[d.from].tension = from.diplo[d.to].tension;
    if (from.diplo[d.to].grievances.length > 0) from.diplo[d.to].grievances.shift();
    if (to.diplo[d.from].grievances.length > 0) to.diplo[d.from].grievances.shift();
    g.log.unshift("🤝 " + CIVS[d.to].name + " accepte la demande de " + CIVS[d.from].name + " (" + demandText(g, d) + ").");
  } else {
    addGrievance(g, d.from, d.to, "Demande non honorée", 12);
  }
}

export function respondDemand(prev: GameState, demandId: string, accept: boolean): GameState {
  const d = prev.diplomacy?.pendingDemands.find((x) => x.id === demandId);
  if (!d) return prev;
  const g = cloneForDiploAction(prev);
  migrateDiplomacy(g);
  g.diplomacy!.pendingDemands = g.diplomacy!.pendingDemands.filter((x) => x.id !== demandId);
  applyDemandInPlace(g, d, accept);
  return g;
}

function civPower(g: GameState, cid: CivId): number {
  const cities = g.cities.filter((c) => c.owner === cid).length;
  const mil = g.units.filter((u) => u.owner === cid && isMilitary(u)).length;
  return cities * 12 + mil * 4 + (g.civs[cid]?.techs.length ?? 0);
}

function buildDemand(g: GameState, from: CivId, to: CivId): PendingDemand | null {
  const fc = g.civs[from], tc = g.civs[to];
  if (!fc || !tc || fc.diplo[to].status === "war") return null;
  const candidates: PendingDemand[] = [];
  const era = getCivEra(fc);
  const trib = Math.min(Math.max(30, era * 30), Math.floor(tc.gold * 0.45));
  if (trib >= 30 && tc.gold >= trib) {
    candidates.push({ id: nextId("dm"), from, to, kind: "tribute", gold: Math.round(trib / 5) * 5, turn: g.turn });
  }
  const warEnemy = CIV_IDS.find((o) => o !== from && o !== to && g.civs[o].alive && fc.diplo[o].status === "war" && tc.diplo[o].met && tc.diplo[o].status !== "war");
  if (warEnemy) {
    candidates.push({ id: nextId("dm"), from, to, kind: "join_war", warTarget: warEnemy, turn: g.turn });
  }
  const border = transferableBorderTiles(g, to, from);
  if (border.length > 0) {
    candidates.push({ id: nextId("dm"), from, to, kind: "cede_tile", tileIdx: border[0], turn: g.turn });
  }
  const shareable = tc.techs.find((tid) => !fc.techs.includes(tid) && TECH_MAP[tid] && canResearch(fc, TECH_MAP[tid]));
  if (shareable) {
    candidates.push({ id: nextId("dm"), from, to, kind: "share_tech", techId: shareable, turn: g.turn });
  }
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

// ─── TURN UPDATE FOR DIPLOMACY ──────────────────────────────────────────────
export function updateDiplomacy(g: GameState): void {
  migrateDiplomacy(g);
  const d = g.diplomacy!;
  // 0. Mutual discovery between all civilizations (units/cities within 7 tiles, or maritime contact in Era 2+)
  if (g.turn % 3 === 0) {
    for (let i = 0; i < CIV_IDS.length; i++) {
      const a = CIV_IDS[i];
      if (!g.civs[a].alive) continue;
      const aPts = [
        ...g.cities.filter((c) => c.owner === a).map((c) => [c.q, c.r] as const),
        ...g.units.filter((u) => u.owner === a).slice(0, 12).map((u) => [u.q, u.r] as const),
      ];
      for (let j = i + 1; j < CIV_IDS.length; j++) {
        const b = CIV_IDS[j];
        if (!g.civs[b].alive || g.civs[a].diplo[b].met) continue;
        const bPts = [
          ...g.cities.filter((c) => c.owner === b).map((c) => [c.q, c.r] as const),
          ...g.units.filter((u) => u.owner === b).slice(0, 12).map((u) => [u.q, u.r] as const),
        ];
        const close = aPts.some(([aq, ar]) => bPts.some(([bq, br]) => hexDist(aq, ar, bq, br) <= 7));
        const maritime = (getCivEra(g.civs[a]) >= 2 || getCivEra(g.civs[b]) >= 2) && g.turn >= turnSpan(g, 75) && Math.random() < 0.08;
        if (close || maritime) {
          g.civs[a].diplo[b].met = true;
          g.civs[b].diplo[a].met = true;
        }
      }
    }
  }
  // 0b. AI-to-AI tension & war/peace dynamics (keeps world alive without constant total war)
  if (g.turn >= turnSpan(g, 40) && g.turn % 5 === 0) {
    for (let i = 0; i < CIV_IDS.length; i++) {
      const a = CIV_IDS[i];
      if (!g.civs[a].alive || isHumanCiv(g, a)) continue;
      for (let j = i + 1; j < CIV_IDS.length; j++) {
        const b = CIV_IDS[j];
        if (!g.civs[b].alive || isHumanCiv(g, b) || !g.civs[a].diplo[b].met) continue;
        const rel = g.civs[a].diplo[b];
        if (rel.status === "war") {
          if (Math.random() < 0.14) {
            rel.status = "peace"; rel.tension = 30;
            g.civs[b].diplo[a].status = "peace"; g.civs[b].diplo[a].tension = 30;
            g.log.unshift("🕊 " + CIVS[a].name + " et " + CIVS[b].name + " signent la paix.");
          }
        } else {
          const pers = CIVS[a].personality;
          const thresh = pers === "aggressive" ? 68 : pers === "expansionist" ? 78 : 90;
          if (rel.tension >= thresh && !hasTreaty(g, a, b, "non_aggression") && Math.random() < 0.28) {
            declareWarWithConsequences(g, a, b);
          }
        }
      }
    }
  }


  // 1. Tick down civ event buffs
  for (const cid of ALL_CIVS) {
    const civ = g.civs[cid];
    if (civ?.eventBuffs?.length) {
      civ.eventBuffs = civ.eventBuffs.filter((b) => b.expiresTurn > g.turn);
    }
  }

  // 2. Expire treaties & cool tension for non-aggression
  const expiredTreaties = d.treaties.filter((t) => t.expiresTurn <= g.turn);
  for (const t of expiredTreaties) {
    if (t.a === g.playerCiv || t.b === g.playerCiv) {
      const other = t.a === g.playerCiv ? t.b : t.a;
      g.log.unshift("⌛ Le traité (" + treatyLabel(t.kind) + ") avec " + CIVS[other].name + " a expiré.");
    }
  }
  d.treaties = d.treaties.filter((t) => t.expiresTurn > g.turn);
  for (const t of d.treaties) {
    if (t.kind === "non_aggression" && g.civs[t.a].diplo[t.b].status !== "war") {
      g.civs[t.a].diplo[t.b].tension = Math.max(0, g.civs[t.a].diplo[t.b].tension - 1);
      g.civs[t.b].diplo[t.a].tension = g.civs[t.a].diplo[t.b].tension;
    }
  }

  // 3. Process active gold-per-turn trades & expire old trades
  for (const tr of d.activeTrades) {
    if (tr.expiresTurn <= g.turn) continue;
    if (tr.goldPerTurn > 0 && g.civs[tr.from]?.alive && g.civs[tr.to]?.alive) {
      const pay = Math.min(g.civs[tr.from].gold, tr.goldPerTurn);
      if (pay > 0) {
        g.civs[tr.from].gold = roundGold(g.civs[tr.from].gold - pay);
        g.civs[tr.to].gold = roundGold(g.civs[tr.to].gold + pay);
      }
    }
  }
  d.activeTrades = d.activeTrades.filter((t) => t.expiresTurn > g.turn);

  // 4. Slow grievance decay every ~25 turns (scaled by speed)
  const decayStep = Math.max(8, turnSpan(g, 25));
  if (g.turn > 1 && g.turn % decayStep === 0) {
    for (let i = 0; i < ALL_CIVS.length; i++) {
      for (let j = i + 1; j < ALL_CIVS.length; j++) {
        const a = ALL_CIVS[i], b = ALL_CIVS[j];
        const ra = g.civs[a].diplo[b], rb = g.civs[b].diplo[a];
        if (ra.status !== "war") {
          if (ra.grievances.length > 0) ra.grievances.shift();
          if (rb.grievances.length > 0) rb.grievances.shift();
          if (ra.tension > 10) { ra.tension = Math.max(10, ra.tension - 5); rb.tension = ra.tension; }
        }
      }
    }
  }

  // Clean stale pending proposals (> 10 turns old)
  d.pendingDemands = d.pendingDemands.filter((x) => g.turn - x.turn <= 10 && g.civs[x.from]?.alive && g.civs[x.to]?.alive);
  d.pendingTreaties = d.pendingTreaties.filter((x) => g.turn - x.turn <= 10 && g.civs[x.from]?.alive && g.civs[x.to]?.alive);
  d.pendingTrades = d.pendingTrades.filter((x) => g.turn - x.turn <= 10 && g.civs[x.from]?.alive && g.civs[x.to]?.alive);

  // 5. AI-to-AI and AI-to-Player demands, treaty proposals and trade offers (from Era 2 or turn >= 18)
  const demandCooldown = turnSpan(g, 18);
  const proposalCooldown = turnSpan(g, 20);
  if (g.turn < turnSpan(g, 14) || g.victory) return;

  for (const cid of CIV_IDS) {
    if (isHumanCiv(g, cid) || !g.civs[cid].alive) continue;
    const ai = g.civs[cid];
    const pers = CIVS[cid].personality;
    const metOthers = CIV_IDS.filter((o) => o !== cid && g.civs[o].alive && ai.diplo[o].met && ai.diplo[o].status !== "war");
    if (!metOthers.length) continue;

    // 5a. Demands (power & personality driven, rate-limited)
    const lastD = d.lastDemandTurn[cid] ?? -999;
    const demandChance = pers === "aggressive" ? 0.16 : pers === "expansionist" ? 0.11 : 0.05;
    if (g.turn - lastD >= demandCooldown && Math.random() < demandChance) {
      const target = metOthers[Math.floor(Math.random() * metOthers.length)];
      const pRatio = civPower(g, cid) / Math.max(1, civPower(g, target));
      if (pRatio >= (pers === "aggressive" ? 0.85 : 1.05) && !hasTreaty(g, cid, target, "defensive_alliance")) {
        const dem = buildDemand(g, cid, target);
        if (dem) {
          d.lastDemandTurn[cid] = g.turn;
          if (d.stats) d.stats.demandsMade++;
          if (isHumanCiv(g, target)) {
            if (!d.pendingDemands.some((x) => x.to === target)) {
              d.pendingDemands.push(dem);
              g.log.unshift("📩 " + CIVS[cid].name + " vous adresse une exigence : " + demandText(g, dem) + ".");
            }
          } else {
            // AI target evaluates demand
            const accept = pRatio >= 1.25 && CIVS[target].personality !== "aggressive";
            applyDemandInPlace(g, dem, accept);
          }
        }
      }
    }

    // 5b. Treaty proposals & AI trades (rate-limited)
    const lastP = d.lastProposalTurn[cid] ?? -999;
    if (g.turn - lastP >= proposalCooldown && Math.random() < 0.12) {
      const target = metOthers[Math.floor(Math.random() * metOthers.length)];
      if (ai.diplo[target].tension <= 45 && !isTraitor(g, target)) {
        d.lastProposalTurn[cid] = g.turn;
        const kinds: TreatyKind[] = ["open_borders", "non_aggression", "defensive_alliance"];
        const missing = kinds.find((k) => !hasTreaty(g, cid, target, k) && aiAcceptsTreaty(g, cid, target, k).accept);
        if (missing && Math.random() < 0.6) {
          if (isHumanCiv(g, target)) {
            if (!d.pendingTreaties.some((x) => x.to === target && x.from === cid && x.kind === missing)) {
              d.pendingTreaties.push({ id: nextId("tp"), from: cid, to: target, kind: missing, turn: g.turn });
              g.log.unshift("📜 " + CIVS[cid].name + " vous propose : " + treatyLabel(missing) + ".");
            }
          } else if (aiAcceptsTreaty(g, target, cid, missing).accept) {
            signTreatyInPlace(g, cid, target, missing);
          }
        } else {
          // Propose a resource-for-resource or resource-for-gold trade
          const myRes = civOwnedResources(g, cid).find((r) => !civOwnedResources(g, target).includes(r));
          const theirRes = civOwnedResources(g, target).find((r) => !civOwnedResources(g, cid).includes(r));
          let offer: TradeOffer | null = null;
          if (myRes && theirRes) {
            offer = { id: nextId("to"), from: cid, to: target, give: { resources: [myRes] }, receive: { resources: [theirRes] }, turn: g.turn };
          } else if (myRes && g.civs[target].gold >= 40) {
            const askGold = Math.random() < 0.65 ? 30 : 45;
            offer = { id: nextId("to"), from: cid, to: target, give: { resources: [myRes] }, receive: { gold: askGold }, turn: g.turn };
          }
          if (offer) {
            if (isHumanCiv(g, target)) {
              if (!d.pendingTrades.some((x) => x.to === target)) {
                d.pendingTrades.push(offer);
                g.log.unshift("🤝 " + CIVS[cid].name + " vous propose un échange commercial.");
              }
            } else {
              const ev = evaluateTradeOffer(g, offer);
              if (ev.decision === "accept") executeTradeOfferInPlace(g, offer);
              else if (d.stats) d.stats.tradesRefused++;
            }
          }
        }
      }
    }
  }
}

// ─── V12.15 : 16 NOUVEAUX ÉVÉNEMENTS ÈRE 2+ (ET 6 SUITES) ───────────────────
export const ERA2_CHOICE_EVENTS: ChoiceEvent[] = [
  // 7 événements impliquant une autre civilisation connue
  {
    id: "e2_assassinated_envoy", family: "politics", minEra: 2, needsOtherCiv: true, icon: "🗡",
    title: "Ambassadeur assassiné chez {other}",
    text: "Votre ambassadeur a été retrouvé poignardé à la cour de {other}. Le peuple exige vengeance, mais la guerre coûterait cher.",
    choices: [
      { label: "Déclarer la guerre et venger l'affront", effect: { declareWar: true, allLoyalty: 15, buff: { kind: "atk", pct: 15, turns: 8, labelFr: "Ferveur vengeresse (+15 % ATT)", labelEn: "Vengeful fervor (+15% ATK)" } } },
      { label: "Exiger une lourde réparation en or", effect: { gold: 100, otherDiplo: 25, grievance: "Affaire de l'ambassadeur" } },
      { label: "Étouffer l'affaire pour préserver la paix", effect: { allLoyalty: -15, otherDiplo: -10, follow: "e2_envoy_followup", delay: 8 } },
    ],
  },
  {
    id: "e2_envoy_followup", family: "politics", followOnly: true, icon: "🕵",
    title: "Les assassins démasqués",
    text: "Votre enquête discrète révèle qu'une faction rivale voulait déclencher une guerre. Des preuves tombent entre vos mains.",
    choices: [
      { label: "Partager les preuves et sceller l'amitié", effect: { otherDiplo: -25, allLoyalty: 15, sci: 35 } },
      { label: "Faire chanter les comploteurs", effect: { gold: 130, loyalty: -10 } },
      { label: "Exécuter les traîtres en place publique", effect: { allLoyalty: 20, recruit: 1 } },
    ],
  },
  {
    id: "e2_royal_marriage", family: "politics", minEra: 2, needsOtherCiv: true, icon: "💍",
    title: "Mariage royal avec {other}",
    text: "La maison régnante de {other} propose une union dynastique pour rapprocher vos deux empires.",
    choices: [
      { label: "Célébrer des noces fastueuses", effect: { gold: -80, otherDiplo: -30, allLoyalty: 15, follow: "e2_marriage_followup", delay: 10 } },
      { label: "Accepter une union modeste", effect: { gold: -25, otherDiplo: -15, sci: 25 } },
      { label: "Refuser fièrement l'alliance", effect: { otherDiplo: 20, grievance: "Mariage royal refusé", buff: { kind: "prod", pct: 15, turns: 8, labelFr: "Fierté nationale (+15 % Prod)", labelEn: "National pride (+15% Prod)" } } },
    ],
  },
  {
    id: "e2_marriage_followup", family: "politics", followOnly: true, icon: "👑",
    title: "Héritier de l'union royale",
    text: "L'union avec {other} porte ses fruits : les marchands et les savants circulent librement entre vos capitales.",
    choices: [
      { label: "Fonder un fonds commercial commun", effect: { gold: 120, buff: { kind: "gold", pct: 20, turns: 10, labelFr: "Dot impériale (+20 % Or)", labelEn: "Imperial dowry (+20% Gold)" } } },
      { label: "Ouvrir des académies jumelées", effect: { sci: 50, buff: { kind: "sci", pct: 15, turns: 10, labelFr: "Échanges savants (+15 % Sci)", labelEn: "Scholarly exchange (+15% Sci)" } } },
      { label: "Offrir une grande fête au peuple", effect: { allLoyalty: 25, food: 25 } },
    ],
  },
  {
    id: "e2_famous_defector", family: "culture", minEra: 2, needsOtherCiv: true, icon: "📜",
    title: "Savant transfuge de {other}",
    text: "Un grand érudit fuit {other} et demande l'asile à {city}, emportant avec lui des traités précieux.",
    choices: [
      { label: "Lui accorder l'asile et une chaire", effect: { sci: 55, otherDiplo: 25, grievance: "Asile d'un transfuge", buff: { kind: "sci", pct: 20, turns: 8, labelFr: "Savant transfuge (+20 % Sci)", labelEn: "Defector scholar (+20% Sci)" }, follow: "e2_defector_followup", delay: 9 } },
      { label: "Le livrer à {other} contre rançon", effect: { gold: 90, otherDiplo: -20, sci: -15 } },
      { label: "L'intégrer discrètement aux chantiers", effect: { gold: -35, freeBldg: true, otherDiplo: 10 } },
    ],
  },
  {
    id: "e2_defector_followup", family: "culture", followOnly: true, icon: "💡",
    title: "Découverte majeure du transfuge",
    text: "Les travaux du savant réfugié à {city} aboutissent à une avancée spectaculaire.",
    choices: [
      { label: "Appliquer ses plans à nos chantiers", effect: { wonderProd: 60, freeBldg: true } },
      { label: "Diffuser son traité dans tout l'empire", effect: { sci: 65, allLoyalty: 10 } },
      { label: "Vendre ses brevets aux guildes", effect: { gold: 140 } },
    ],
  },
  {
    id: "e2_border_incident", family: "politics", minEra: 2, needsOtherCiv: true, icon: "⚔",
    title: "Incident frontalier avec {other}",
    text: "Des patrouilles de {other} ont incendié un village près de {city}. Vos généraux attendent vos ordres.",
    choices: [
      { label: "Frapper sans attendre : guerre !", effect: { declareWar: true, unitGift: { type: "spearman", count: 2 } } },
      { label: "Fortifier la frontière", effect: { gold: -55, unitGift: { type: "spearman", count: 1 }, otherDiplo: 15 } },
      { label: "Indemniser les victimes et calmer le jeu", effect: { gold: -40, loyalty: -12, otherDiplo: -15 } },
    ],
  },
  {
    id: "e2_neighbor_plague", family: "crisis", minEra: 2, needsOtherCiv: true, icon: "☠",
    title: "Peste venue de {other}",
    text: "Les caravanes venant de {other} apportent une fièvre redoutable aux portes de {city}.",
    choices: [
      { label: "Fermer hermétiquement les frontières", effect: { otherDiplo: 15, buff: { kind: "gold", pct: -20, turns: 6, labelFr: "Frontières fermées (-20 % Or)", labelEn: "Closed borders (-20% Gold)" } } },
      { label: "Envoyer des médecins des deux côtés", effect: { gold: -75, otherDiplo: -20, hygiene: 2, sci: 30 } },
      { label: "Ne rien fermer et étudier la contagion", effect: { pop: -2, loyalty: -15, sci: 45 } },
    ],
  },
  {
    id: "e2_rival_general", family: "politics", minEra: 2, needsOtherCiv: true, icon: "🛡",
    title: "Défection d'un général de {other}",
    text: "Un commandant disgracié de {other} propose de passer à votre service avec ses vétérans.",
    choices: [
      { label: "Le recruter avec sa garde", effect: { gold: -85, unitGift: { type: "cavalry", count: 2 }, otherDiplo: 30, grievance: "Recrutement d'un général renégat", follow: "e2_general_followup", delay: 8 } },
      { label: "Renvoyer le traître à {other}", effect: { gold: 70, otherDiplo: -20 } },
      { label: "Acheter seulement ses plans de bataille", effect: { gold: -40, sci: 30, buff: { kind: "atk", pct: 15, turns: 8, labelFr: "Plans ennemis (+15 % ATT)", labelEn: "Enemy battle plans (+15% ATK)" } } },
    ],
  },
  {
    id: "e2_general_followup", family: "politics", followOnly: true, icon: "🎖",
    title: "Fidélité du général transfuge",
    text: "Le général venu de {other} a réorganisé vos légions. Ses hommes réclament des terres ou une prime.",
    choices: [
      { label: "Leur offrir des terres près de {city}", effect: { pop: 2, loyalty: 15, gold: -45 } },
      { label: "Payer une solde exceptionnelle", effect: { gold: -70, buff: { kind: "atk", pct: 20, turns: 10, labelFr: "Légions aguerries (+20 % ATT)", labelEn: "Veteran legions (+20% ATK)" } } },
      { label: "Refuser et dissoudre sa garde", effect: { army: -25, gold: 40 } },
    ],
  },
  {
    id: "e2_stolen_relic", family: "culture", minEra: 2, needsOtherCiv: true, icon: "🏺",
    title: "Relique sacrée dérobée par {other}",
    text: "Des agents de {other} ont volé une relique vénérée dans les temples de {city}. L'indignation gronde.",
    choices: [
      { label: "Exiger sa restitution par les armes", effect: { declareWar: true, allLoyalty: 20 } },
      { label: "Racheter secrètement la relique", effect: { gold: -80, allLoyalty: 15, otherDiplo: -10 } },
      { label: "Bâtir un nouveau sanctuaire encore plus grand", effect: { gold: -50, freeBldg: true, otherDiplo: 15 } },
    ],
  },

  // 9 grands événements internes Ère 2+
  {
    id: "e2_grand_architect", family: "culture", minEra: 2, icon: "🏛",
    title: "Grand architecte impérial",
    text: "Un architecte de génie propose de transformer {city} par des chantiers monumentaux.",
    choices: [
      { label: "Financer ses travaux colossaux", effect: { gold: -90, wonderProd: 75, freeBldg: true, follow: "e2_architect_followup", delay: 9 } },
      { label: "Lui confier l'urbanisme et l'hygiène", effect: { gold: -45, pop: 2, hygiene: 2 } },
      { label: "Vendre ses plans aux cités voisines", effect: { gold: 110, buff: { kind: "prod", pct: -15, turns: 6, labelFr: "Chantiers négligés (-15 % Prod)", labelEn: "Neglected works (-15% Prod)" } } },
    ],
  },
  {
    id: "e2_architect_followup", family: "culture", followOnly: true, icon: "✨",
    title: "Triomphe architectural",
    text: "Les monuments de {city} font l'admiration du monde antique. Des pèlerins et marchands affluent.",
    choices: [
      { label: "Ouvrir des foires permanentes", effect: { gold: 130, buff: { kind: "gold", pct: 15, turns: 10, labelFr: "Rayonnement monumental (+15 % Or)", labelEn: "Monumental fame (+15% Gold)" } } },
      { label: "Y attirer les plus grands savants", effect: { sci: 55, pop: 1 } },
      { label: "Célébrer la gloire impériale", effect: { allLoyalty: 25, wonderProd: 50 } },
    ],
  },
  {
    id: "e2_senate_conspiracy", family: "politics", minEra: 2, icon: "⚖",
    title: "Conspiration au Sénat",
    text: "Plusieurs sénateurs influents préparent votre renversement depuis {city}.",
    choices: [
      { label: "Purger les conjurés et saisir leurs biens", effect: { gold: 140, allLoyalty: -20, buff: { kind: "atk", pct: 15, turns: 8, labelFr: "Main de fer (+15 % ATT)", labelEn: "Iron fist (+15% ATK)" } } },
      { label: "Acheter leur ralliement", effect: { gold: -85, allLoyalty: 20 } },
      { label: "Réformer les institutions avec eux", effect: { gold: -35, sci: 45, loyalty: 15 } },
    ],
  },
  {
    id: "e2_merchant_monopoly", family: "economy", minEra: 2, icon: "💰",
    title: "Monopole des grandes guildes",
    text: "Les armateurs de {city} demandent un monopole commercial sur les routes de l'empire.",
    choices: [
      { label: "Accorder la charte royale", effect: { loyalty: -15, buff: { kind: "gold", pct: 25, turns: 10, labelFr: "Charte marchande (+25 % Or)", labelEn: "Merchant charter (+25% Gold)" } } },
      { label: "Taxer lourdement leurs profits", effect: { gold: 130, buff: { kind: "gold", pct: -15, turns: 6, labelFr: "Marchands découragés (-15 % Or)", labelEn: "Discouraged merchants (-15% Gold)" } } },
      { label: "Libéraliser le commerce", effect: { sci: 25, buff: { kind: "food", pct: 15, turns: 8, labelFr: "Libre commerce (+15 % Nourr.)", labelEn: "Free trade (+15% Food)" } } },
    ],
  },
  {
    id: "e2_heresy_schism", family: "culture", minEra: 2, icon: "🕯",
    title: "Schisme religieux à {city}",
    text: "Un nouveau culte enflamme les quartiers de {city} et divise les prêtres de l'empire.",
    choices: [
      { label: "Réprimer l'hérésie par la force", effect: { pop: -2, allLoyalty: 15, unitGift: { type: "spearman", count: 1 } } },
      { label: "Tolérer le culte et le débat", effect: { sci: 50, loyalty: -15, follow: "e2_schism_followup", delay: 9 } },
      { label: "Bâtir un grand sanctuaire d'union", effect: { gold: -75, freeBldg: true, loyalty: 15 } },
    ],
  },
  {
    id: "e2_schism_followup", family: "culture", followOnly: true, icon: "🕊",
    title: "Concile de réconciliation",
    text: "Les théologiens de {city} parviennent à unir les deux rites dans une synthèse brillante.",
    choices: [
      { label: "Proclamer la tolérance impériale", effect: { allLoyalty: 25, buff: { kind: "sci", pct: 15, turns: 10, labelFr: "Esprit ouvert (+15 % Sci)", labelEn: "Open spirit (+15% Sci)" } } },
      { label: "Collecter les offrandes des fidèles", effect: { gold: 120, pop: 1 } },
      { label: "Consacrer les dons aux greniers", effect: { food: 35, hygiene: 2 } },
    ],
  },
  {
    id: "e2_border_revolt", family: "crisis", minEra: 2, icon: "🔥",
    title: "Sécession menaçante à {city}",
    text: "Les notables de {city} menacent de faire sécession si leurs impôts ne sont pas abolis sur-le-champ.",
    choices: [
      { label: "Abandonner la province contre rançon", effect: { loseCity: true, gold: 150 } },
      { label: "Envoyer des troupes rétablir l'ordre", effect: { gold: -55, unitGift: { type: "spearman", count: 2 }, loyalty: -15 } },
      { label: "Accorder une large amnistie fiscale", effect: { gold: -80, loyalty: 30, food: 20 } },
    ],
  },
  {
    id: "e2_golden_fleet", family: "economy", minEra: 2, icon: "⛵",
    title: "Expédition des mers lointaines",
    text: "Des capitaines audacieux veulent lancer une grande expédition maritime depuis {city}.",
    choices: [
      { label: "Financer l'armada marchande", effect: { gold: -85, sci: 45, buff: { kind: "gold", pct: 25, turns: 10, labelFr: "Routes lointaines (+25 % Or)", labelEn: "Distant routes (+25% Gold)" } } },
      { label: "Affréter un navire d'exploration", effect: { gold: -25, sea: true, sci: 20 } },
      { label: "Affecter le bois aux chantiers locaux", effect: { buff: { kind: "prod", pct: 20, turns: 8, labelFr: "Chantiers prioritaires (+20 % Prod)", labelEn: "Priority works (+20% Prod)" } } },
    ],
  },
  {
    id: "e2_philosopher_school", family: "culture", minEra: 2, icon: "🎓",
    title: "Grande école philosophique",
    text: "Des penseurs renommés souhaitent fonder une école prestigieuse à {city}, mais leurs idées bousculent la tradition.",
    choices: [
      { label: "Doter généreusement l'école", effect: { gold: -80, sci: 60, buff: { kind: "sci", pct: 20, turns: 10, labelFr: "Âge philosophique (+20 % Sci)", labelEn: "Philosophical age (+20% Sci)" } } },
      { label: "Censurer leurs écrits", effect: { allLoyalty: 15, buff: { kind: "sci", pct: -15, turns: 6, labelFr: "Censure (-15 % Sci)", labelEn: "Censorship (-15% Sci)" } } },
      { label: "Inviter les savants étrangers", effect: { sci: 35, diplo: -12 } },
    ],
  },
  {
    id: "e2_frontier_colonists", family: "economy", minEra: 2, icon: "⛺",
    title: "Vague de colons libres",
    text: "Des centaines de familles pionnières se rassemblent autour de {city} et proposent de fonder une nouvelle colonie.",
    choices: [
      { label: "Financer la fondation d'une nouvelle cité", effect: { gold: -90, gainCity: true } },
      { label: "Les accueillir dans les faubourgs de {city}", effect: { pop: 2, food: 18 } },
      { label: "Les enrôler dans les légions", effect: { unitGift: { type: "spearman", count: 2 }, loyalty: -12 } },
    ],
  },
  {
    id: "e2_great_famine", family: "crisis", minEra: 2, icon: "🌾",
    title: "Grande famine impériale",
    text: "Un hiver rigoureux a ravagé les récoltes autour de {city}. Les greniers se vident dangereusement.",
    choices: [
      { label: "Acheter du blé à prix d'or", effect: { gold: -85, allLoyalty: 15, buff: { kind: "food", pct: 20, turns: 8, labelFr: "Greniers approvisionnés (+20 % Nourr.)", labelEn: "Stocked granaries (+20% Food)" } } },
      { label: "Réquisitionner les provinces", effect: { allLoyalty: -20, food: 25 } },
      { label: "Laisser passer la disette", effect: { pop: -2, gold: 40 } },
    ],
  },
];

export function civBuffMultiplier(civ: CivState | undefined, kind: CivBuff["kind"], turn?: number): number {
  if (!civ?.eventBuffs?.length) return 1;
  let pct = 0;
  for (const b of civ.eventBuffs) {
    if (b.kind === kind && (turn === undefined || b.expiresTurn > turn)) pct += b.pct;
  }
  return Math.max(0.5, 1 + pct / 100);
}

/** Résolution simplifiée d'un événement Ère 2+ pour une IA. */
export function runAIChoiceEvents(g: GameState): void {
  if (g.turn < 10 || g.victory) return;
  const interval = Math.max(5, turnSpan(g, 8));
  for (const cid of CIV_IDS) {
    if (isHumanCiv(g, cid) || !g.civs[cid].alive) continue;
    const civ = g.civs[cid];
    const era = getCivEra(civ);
    if (era < 2) continue;
    // Deterministic-feeling per-civ cadence
    if ((g.turn + cid.charCodeAt(0)) % interval !== 0) continue;
    const cities = g.cities.filter((c) => c.owner === cid);
    if (!cities.length) continue;
    const met = CIV_IDS.filter((o) => o !== cid && g.civs[o].alive && civ.diplo[o].met);
    const pool = ERA2_CHOICE_EVENTS.filter((e) => !e.followOnly && (!e.needsOtherCiv || met.length > 0));
    if (!pool.length) continue;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    const other = ev.needsOtherCiv && met.length ? met[Math.floor(Math.random() * met.length)] : undefined;
    const affordable = ev.choices.filter((ch) => !ch.effect.loseCity && !ch.effect.declareWar && ((ch.effect.gold ?? 0) >= 0 || civ.gold >= -(ch.effect.gold ?? 0) * 1.5));
    const pick = affordable.length ? affordable[Math.floor(Math.random() * affordable.length)] : ev.choices[ev.choices.length - 1];
    const eff = pick.effect;
    const city = cities[0];
    if (eff.gold) civ.gold = Math.max(0, roundGold(civ.gold + eff.gold));
    if (eff.sci) civ.techProgress = Math.max(0, civ.techProgress + eff.sci);
    if (eff.pop) city.pop = Math.max(1, city.pop + eff.pop);
    if (eff.buff) {
      if (!civ.eventBuffs) civ.eventBuffs = [];
      civ.eventBuffs.push({ kind: eff.buff.kind, pct: eff.buff.pct, expiresTurn: g.turn + turnSpan(g, eff.buff.turns), labelFr: eff.buff.labelFr, labelEn: eff.buff.labelEn });
    }
    if (eff.otherDiplo && other) {
      addGrievance(g, cid, other, eff.grievance ?? "", eff.otherDiplo);
    }
    if (eff.unitGift) {
      const ut = UNITS[eff.unitGift.type] ? eff.unitGift.type : "warrior";
      g.units.push(createUnit(ut, cid, city.q, city.r, civ, city, g));
    }
    if (eff.freeBldg) {
      const b = Object.values(BUILDINGS).find((x) => !x.wonder && (!x.civ || x.civ === cid) && !city.buildings.includes(x.id) && (!x.tech || civ.techs.includes(x.tech)));
      if (b) city.buildings.push(b.id);
    }
    if (other === g.playerCiv && eff.otherDiplo) {
      g.log.unshift("🌍 " + CIVS[cid].name + " (" + ev.title.replace("{other}", CIVS[other].name) + ") : " + pick.label + ".");
    }
  }
}

export function applyEventSpecialEffects(
  g: GameState,
  cid: CivId,
  city: City,
  effect: ChoiceEvent["choices"][number]["effect"],
  otherCiv?: CivId
): void {
  const civ = g.civs[cid];
  if (effect.freeBldg) {
    const b = Object.values(BUILDINGS).find(
      (x) => !x.wonder && (!x.civ || x.civ === cid) && !city.buildings.includes(x.id) && (!x.tech || civ.techs.includes(x.tech)) && !x.coastal
    );
    if (b) {
      city.buildings.push(b.id);
      g.log.unshift("🏗 " + city.name + " reçoit gratuitement : " + b.name + ".");
    } else {
      civ.gold = roundGold(civ.gold + 60);
    }
  }
  if (effect.wonderProd && city.prod) {
    city.prod.progress = Math.min(city.prod.cost, city.prod.progress + effect.wonderProd);
  }
  if (effect.unitGift) {
    const ut = UNITS[effect.unitGift.type] ? effect.unitGift.type : "warrior";
    for (let k = 0; k < effect.unitGift.count; k++) {
      const nb = neighbors(city.q, city.r).find(([nq, nr]) => !TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !TERRAINS[g.tiles[idx(nq, nr)].terrain].impassable && !g.units.some((u) => u.q === nq && u.r === nr));
      const [uq, ur] = nb ?? [city.q, city.r];
      const u = createUnit(ut, cid, uq, ur, civ, city, g);
      u.moves = 0;
      g.units.push(u);
    }
  }
  if (effect.buff) {
    if (!civ.eventBuffs) civ.eventBuffs = [];
    civ.eventBuffs.push({
      kind: effect.buff.kind,
      pct: effect.buff.pct,
      expiresTurn: g.turn + turnSpan(g, effect.buff.turns),
      labelFr: effect.buff.labelFr,
      labelEn: effect.buff.labelEn,
    });
  }
  if (effect.otherDiplo && otherCiv && g.civs[otherCiv]?.alive) {
    addGrievance(g, cid, otherCiv, effect.grievance ?? "", effect.otherDiplo);
  }
  if (effect.declareWar && otherCiv && g.civs[otherCiv]?.alive) {
    declareWarWithConsequences(g, cid, otherCiv, "Événement diplomatique");
  }
  if (effect.loseCity) {
    const nonCap = g.cities.find((c) => c.owner === cid && !c.isCapital);
    if (nonCap) {
      const receiver = otherCiv && g.civs[otherCiv]?.alive ? otherCiv : "vandals";
      if (receiver === "vandals") g.civs.vandals.alive = true;
      transferCity(g, nonCap, receiver);
      g.log.unshift("🔥 " + nonCap.name + " fait sécession et rejoint " + CIVS[receiver].name + " !");
    } else {
      city.pop = Math.max(1, city.pop - 2);
      city.loyalty = Math.max(10, (city.loyalty ?? 100) - 25);
    }
  }
  if (effect.gainCity) {
    // Boost population and spawn a settler ready to found (safe on all maps including tiny)
    city.pop += 1;
    const nb = neighbors(city.q, city.r).find(([nq, nr]) => !TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !TERRAINS[g.tiles[idx(nq, nr)].terrain].impassable && !g.units.some((u) => u.q === nq && u.r === nr));
    const [uq, ur] = nb ?? [city.q, city.r];
    g.units.push(createUnit("settler", cid, uq, ur, civ, city, g));
    g.log.unshift("⛺ Un Colon libre est prêt près de " + city.name + " !");
  }
  void cityYields;
}
