import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  ALL_CHOICE_EVENTS,
  CHOICE_EVENT_MAP,
  CIVS,
  ERA2_CHOICE_EVENTS,
  TECHS,
  applyHumanDiploAction,
  breakTreaty,
  civBuffMultiplier,
  civHasResourceAccess,
  civOwnedResources,
  declareWarWithConsequences,
  decodeSave,
  encodeSave,
  evaluateTradeOffer,
  getActiveTreaties,
  hasTreaty,
  foundCity,
  initGame,
  isTraitor,
  mergePlayerTurn,
  projectStateForCiv,
  proposeTrade,
  proposeTreaty,
  resolveChoiceEvent,
  respondDemand,
  runEndTurn,
  signTreatyInPlace,
  transferableBorderTiles,
  updateChoiceEvents,
} from "../server/engine.mjs";

function makeEra2Game(speed = "normal") {
  let g = initGame("rome", "caesar", undefined, { mapType: "continents", speed, mapSeed: 42, requiredCivs: ["rome", "carthage", "gaul", "greece", "egypt", "persia"] });
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  if (settler) foundCity(g, 'rome', settler.q, settler.r, settler.id);
  g = runEndTurn(g);
  g = runEndTurn(g);
  // Give all civs Era 1 techs so everyone is in Era 2 and has met each other
  const era1Techs = TECHS.filter((t) => t.era === 1).map((t) => t.id);
  for (const cid of ["rome", "carthage", "gaul", "greece", "egypt", "persia"]) {
    g.civs[cid].techs = [...new Set([...g.civs[cid].techs, ...era1Techs])];
    g.civs[cid].gold = 300;
    for (const o of ["rome", "carthage", "gaul", "greece", "egypt", "persia"]) {
      if (o !== cid) {
        g.civs[cid].diplo[o].met = true;
        g.civs[cid].diplo[o].status = "peace";
        g.civs[cid].diplo[o].tension = 15;
      }
    }
  }
  return g;
}

test("v12.15 Era 2+ events: >=15 new events, >=5 follow-ups, >=6 involving another civ, 3 choices each", () => {
  const main = ERA2_CHOICE_EVENTS.filter((e) => !e.followOnly);
  const followups = ERA2_CHOICE_EVENTS.filter((e) => e.followOnly);
  const civEvents = main.filter((e) => e.needsOtherCiv);
  assert.ok(main.length >= 15, `Expected >=15 main Era 2+ events, got ${main.length}`);
  assert.ok(followups.length >= 5, `Expected >=5 follow-up events, got ${followups.length}`);
  assert.ok(civEvents.length >= 6, `Expected >=6 civ-involving events, got ${civEvents.length}`);
  for (const ev of main) {
    assert.equal(ev.choices.length, 3, `Event ${ev.id} should have 3 choices`);
    assert.ok((ev.minEra ?? 0) >= 2, `Event ${ev.id} should require Era 2+`);
    assert.ok(CHOICE_EVENT_MAP[ev.id], `Event ${ev.id} missing from CHOICE_EVENT_MAP`);
  }
  assert.ok(ALL_CHOICE_EVENTS.length >= ERA2_CHOICE_EVENTS.length + 20);
});

test("v12.15 Era 2+ event frequency doubles (~7-9 turns) while Era 1 stays ~14-17 turns", () => {
  let g1 = initGame("rome", "continents", undefined, "normal", "normal", 101);
  const s1 = g1.units.find((u) => u.owner === "rome" && u.type === "settler");
  if (s1) foundCity(g1, 'rome', s1.q, s1.r, s1.id);
  g1 = runEndTurn(g1);
  // Era 1 check
  g1.turn = 25;
  g1.choiceEvents.nextTurn = 25;
  g1.choiceEvents.lastTurn = 0;
  g1.choiceEvents.lastRandomTurn = 0;
  updateChoiceEvents(g1);
  assert.ok(g1.choiceEvents.pending, "Era 1 should trigger an event");
  const gap1 = g1.choiceEvents.nextTurn - g1.turn;
  assert.ok(gap1 >= 14 && gap1 <= 17, `Era 1 gap should be 14-17, got ${gap1}`);

  // Era 2 check
  let g2 = makeEra2Game("normal");
  g2.turn = 100;
  g2.choiceEvents.era = 2;
  g2.choiceEvents.eraStart = 90;
  g2.choiceEvents.target = 15;
  g2.choiceEvents.nextTurn = 100;
  g2.choiceEvents.lastTurn = 0;
  g2.choiceEvents.lastRandomTurn = 0;
  updateChoiceEvents(g2);
  assert.ok(g2.choiceEvents.pending, "Era 2 should trigger an event");
  const gap2 = g2.choiceEvents.nextTurn - g2.turn;
  assert.ok(gap2 >= 7 && gap2 <= 9, `Era 2 gap should be 7-9, got ${gap2}`);
});

test("v12.15 event special effects: buff, follow-up with otherCiv, declareWar", () => {
  let g = makeEra2Game("normal");
  const city = g.cities.find((c) => c.owner === "rome");
  assert.ok(city);
  g.choiceEvents.pending = { id: "e2_assassinated_envoy", cityId: city.id, era: 2, turn: g.turn, otherCiv: "carthage" };
  // Choice 0 declares war + buff + follow-up
  const after = resolveChoiceEvent(g, 0);
  assert.equal(after.civs.rome.diplo.carthage.status, "war");
  assert.ok((after.civs.rome.eventBuffs ?? []).length >= 1);
  assert.ok(civBuffMultiplier(after.civs.rome, "atk", after.turn) > 1);
  // Also test choice 1 (follow-up with otherCiv)
  g.choiceEvents.pending = { id: "e2_assassinated_envoy", cityId: city.id, era: 2, turn: g.turn, otherCiv: "greece" };
  const after1 = resolveChoiceEvent(g, 2);
  assert.ok(after1.choiceEvents.followups.some((f) => f.id === "e2_envoy_followup" && f.otherCiv === "greece"));
});

test("v12.15 treaties: defensive alliance auto-war, open borders, non-aggression & betrayal traitor penalty", () => {
  let g = makeEra2Game("normal");
  g.turn = 50;
  signTreatyInPlace(g, "rome", "greece", "defensive_alliance");
  signTreatyInPlace(g, "rome", "egypt", "open_borders");
  assert.ok(hasTreaty(g, "rome", "greece", "defensive_alliance"));
  assert.ok(hasTreaty(g, "rome", "egypt", "open_borders"));
  assert.equal(getActiveTreaties(g, "rome", "greece").length, 1);

  // Carthage attacks Rome -> Greece (defensive ally) auto-declares war on Carthage!
  declareWarWithConsequences(g, "carthage", "rome");
  assert.equal(g.civs.carthage.diplo.rome.status, "war");
  assert.equal(g.civs.greece.diplo.carthage.status, "war", "Defensive ally must auto-declare war on aggressor");

  // Rome breaks open borders early -> Traitor reputation + loyalty hit + grievances
  const tensBefore = g.civs.egypt.diplo.rome.tension;
  g = breakTreaty(g, "rome", "egypt", "open_borders");
  assert.ok(!hasTreaty(g, "rome", "egypt", "open_borders"));
  assert.ok(isTraitor(g, "rome"), "Breaking a treaty early must grant Traitor reputation");
  assert.ok(g.civs.egypt.diplo.rome.tension > tensBefore, "Breaking a treaty must increase tension/grievances");
});

test("v12.15 trade: valuation, counter-offer, gold/GPT/resources/techs execution", () => {
  let g = makeEra2Game("normal");
  g.turn = 60;
  // Give Greece a tech Rome doesn't have and a resource
  const era2Tech = TECHS.find((t) => t.era === 2).id;
  g.civs.greece.techs.push(era2Tech);
  const greeceCity = g.cities.find((c) => c.owner === "greece");
  g.tiles[greeceCity.ownedTiles[0]].res = "iron";

  // Unbalanced offer -> refused
  const bad = evaluateTradeOffer(g, {
    id: "t1", from: "rome", to: "greece",
    give: { gold: 5 },
    receive: { techs: [era2Tech] },
    turn: g.turn,
  });
  assert.equal(bad.decision, "refuse");

  // Slightly under-valued offer -> counter-offer
  const mid = evaluateTradeOffer(g, {
    id: "t2", from: "rome", to: "greece",
    give: { gold: 100 },
    receive: { techs: [era2Tech] },
    turn: g.turn,
  });
  assert.ok(mid.decision === "counter" || mid.decision === "accept", `Expected counter or accept, got ${mid.decision}`);

  // Fair offer -> accepted & transfers tech + resource + GPT
  const res = proposeTrade(g, {
    id: "t3", from: "rome", to: "greece",
    give: { gold: 180, goldPerTurn: 6 },
    receive: { techs: [era2Tech], resources: ["iron"] },
    turn: g.turn,
  });
  assert.equal(res.decision, "accept");
  assert.ok(res.game.civs.rome.techs.includes(era2Tech));
  assert.ok(civHasResourceAccess(res.game, "rome", "iron"));
  assert.ok(res.game.diplomacy.activeTrades.length >= 1);
});

test("v12.15 demands: accept improves relations, refuse adds grievance", () => {
  let g = makeEra2Game("normal");
  g.turn = 70;
  g.diplomacy.pendingDemands.push({
    id: "d1", from: "carthage", to: "rome", kind: "tribute", gold: 30, turn: 70,
  });
  const refused = respondDemand(g, "d1", false);
  assert.equal(refused.diplomacy.pendingDemands.length, 0);
  assert.ok(refused.civs.rome.diplo.carthage.tension > g.civs.rome.diplo.carthage.tension);
  assert.ok(refused.civs.carthage.diplo.rome.grievances.length > 0);

  const accepted = respondDemand(g, "d1", true);
  assert.equal(accepted.civs.rome.gold, g.civs.rome.gold - 30);
  assert.equal(accepted.civs.carthage.gold, g.civs.carthage.gold + 30);
  assert.ok(accepted.civs.rome.diplo.carthage.tension <= g.civs.rome.diplo.carthage.tension);
});

test("v12.15 save migration & MP merge preserve diplomacy", () => {
  let g = makeEra2Game("normal");
  signTreatyInPlace(g, "rome", "greece", "non_aggression");
  // Simulate old save without diplomacy field
  const raw = JSON.parse(encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 } }));
  delete raw.game.diplomacy;
  const migrated = decodeSave(JSON.stringify(raw))?.game;
  assert.ok(migrated && migrated.diplomacy, "Old save must migrate with initialized diplomacy");
  assert.deepEqual(migrated.diplomacy.treaties, []);

  // MP project & merge preserves diplomacy treaties
  const { view, visibleUnitIds, visibleCityIds, fog } = projectStateForCiv(g, "rome", undefined, true);
  assert.ok(hasTreaty(view, "rome", "greece", "non_aggression"));
  const merged = mergePlayerTurn(g, view, "rome", new Set(visibleUnitIds), new Set(visibleCityIds), { rome: fog });
  assert.ok(hasTreaty(merged, "rome", "greece", "non_aggression"));

  // Human-to-human treaty action works
  const act = applyHumanDiploAction(g, "rome", "egypt", "treaty", 0, { treatyKind: "open_borders" });
  assert.ok(act.ok);
  assert.ok(hasTreaty(g, "rome", "egypt", "open_borders"));
});

test("version 12.15", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.version >= "12.15.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(/v12\.(?:1[5-9]|2\d)/.test(ui));
});
