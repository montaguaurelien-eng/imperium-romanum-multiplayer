import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  CONGRESS_RESOLUTIONS,
  BUILDINGS,
  SPY_UNLOCK_TECH,
  TECHS,
  assignSpy,
  buyCongressFavour,
  castCongressVote,
  cityCulturePerTurn,
  cityHygiene,
  cityYields,
  computeCityCulturalPressure,
  congressVoteWeight,
  decodeSave,
  encodeSave,
  foundCity,
  hasActiveResolution,
  initGame,
  maxSpiesForCiv,
  mergePlayerTurn,
  projectStateForCiv,
  recallSpy,
  runEndTurn,
  spySuccessChance,
  syncCivSpies,
  updateCongress,
  updateCulturalInfluence,
  updateEspionage,
} from "../server/engine.mjs";

function makeEra2World(speed = "normal") {
  let g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 77, speed, requiredCivs: ["rome", "carthage", "gaul", "greece", "egypt", "persia"] });
  const s = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  if (s) foundCity(g, "rome", s.q, s.r, s.id);
  g = runEndTurn(g);
  g = runEndTurn(g);
  const era1Techs = TECHS.filter((t) => t.era === 1).map((t) => t.id);
  for (const cid of ["rome", "carthage", "gaul", "greece", "egypt", "persia"]) {
    g.civs[cid].techs = [...new Set([...g.civs[cid].techs, ...era1Techs, SPY_UNLOCK_TECH])];
    g.civs[cid].gold = 300;
    for (const o of ["rome", "carthage", "gaul", "greece", "egypt", "persia"]) {
      if (o !== cid) {
        g.civs[cid].diplo[o].met = true;
        g.civs[cid].diplo[o].status = "peace";
        g.civs[cid].diplo[o].tension = 20;
      }
    }
  }
  syncCivSpies(g);
  return g;
}

test("v12.16 Espionage: Writing unlock, spy cap by era, success chance modifiers, assign & recall", () => {
  let g = makeEra2World("normal");
  assert.equal(maxSpiesForCiv(g, "rome"), 1, "Era 2 with Writing grants 1 spy");
  const mySpy = g.espionage.spies.find((s) => s.owner === "rome");
  assert.ok(mySpy);

  const greeceCity = g.cities.find((c) => c.owner === "greece");
  assert.ok(greeceCity);
  const baseChance = spySuccessChance(g, "rome", greeceCity, "steal_tech").chance;
  assert.ok(baseChance >= 0.15 && baseChance <= 0.85);

  // Adding a Greek counter-spy & Walls lowers success chance
  const gSpy = g.espionage.spies.find((s) => s.owner === "greece");
  g = assignSpy(g, "greece", gSpy.id, greeceCity.id, "counter_spy");
  greeceCity.buildings.push("walls", "barracks");
  const defendedChance = spySuccessChance(g, "rome", greeceCity, "steal_tech").chance;
  assert.ok(defendedChance < baseChance, `Defended chance (${defendedChance}) should be < base (${baseChance})`);

  // Assign & recall
  g = assignSpy(g, "rome", mySpy.id, greeceCity.id, "sabotage");
  const assigned = g.espionage.spies.find((s) => s.id === mySpy.id);
  assert.equal(assigned.mission, "sabotage");
  assert.ok(assigned.turnsLeft >= 3);

  g = recallSpy(g, "rome", mySpy.id);
  assert.equal(g.espionage.spies.find((s) => s.id === mySpy.id).mission, "idle");
});

test("v12.16 Congress of Nations: >=10 resolutions, founding, favours, voting & global effects", () => {
  assert.ok(CONGRESS_RESOLUTIONS.length >= 10, `Expected >=10 resolutions, got ${CONGRESS_RESOLUTIONS.length}`);
  let g = makeEra2World("normal");
  g.turn = 80;
  updateCongress(g);
  assert.equal(g.congress.founded, true, "Congress should found with 3+ met civs in Era 2+");
  g.turn = g.congress.nextSessionTurn;
  updateCongress(g);
  assert.ok(g.congress.currentSession, "Congress session should convene");
  assert.equal(g.congress.currentSession.proposals.length, 2, "Session should propose 2 resolutions");

  const w0 = congressVoteWeight(g, "rome");
  g = buyCongressFavour(g, "rome");
  assert.equal(congressVoteWeight(g, "rome"), w0 + 2, "Buying favour adds +2 votes");

  // Cast both votes -> resolves immediately for solo player!
  g = castCongressVote(g, "rome", 0, "yea");
  g = castCongressVote(g, "rome", 1, "yea");
  assert.equal(g.congress.currentSession, null, "Session resolves once all human civs vote");
  assert.ok(g.congress.lastResult && g.congress.lastResult.items.length === 2);

  // Check active resolution effects directly
  g.congress.activeResolutions.push(
    { id: "sci_festival", passedTurn: g.turn, expiresTurn: g.turn + 20 },
    { id: "hygiene_accord", passedTurn: g.turn, expiresTurn: g.turn + 20 },
    { id: "culture_festival", passedTurn: g.turn, expiresTurn: g.turn + 20 }
  );
  assert.ok(hasActiveResolution(g, "sci_festival"));
  const rc = g.cities.find((c) => c.owner === "rome");
  assert.equal(cityHygiene(rc, g), cityHygiene(rc) + 2, "Hygiene accord adds +2 Hygiene");
  assert.ok(cityCulturePerTurn(rc, g.tiles, g) > cityCulturePerTurn(rc, g.tiles), "Culture festival boosts Culture");
  assert.ok(cityYields(rc, g.tiles, g.civs.rome, g).sci >= cityYields(rc, g.tiles, g.civs.rome).sci);
});

test("v12.16 Cultural Influence: pressure calculation, counter-play, warning & rare flip", () => {
  let g = makeEra2World("normal");
  g.turn = 120;
  const greeceCap = g.cities.find((c) => c.owner === "greece");
  assert.ok(greeceCap);
  // Boost Greek capital culture massively with buildings & wonders
  const wonders = Object.values(BUILDINGS).filter((b) => b.wonder).slice(0, 3).map((b) => b.id);
  greeceCap.buildings.push("monument", "temple", "amphitheater", "library", ...wonders);

  // Place a small undefended Roman non-capital city 4 tiles away from Greek capital
  const borderCity = {
    ...g.cities.find((c) => c.owner === "rome"),
    id: "c_border_test",
    name: "Ostia",
    isCapital: false,
    q: Math.max(2, Math.min(75, greeceCap.q + 3)),
    r: greeceCap.r,
    pop: 2,
    buildings: [],
    loyalty: 30,
    cultureFlipTurns: 0,
  };
  g.cities.push(borderCity);

  const cp = computeCityCulturalPressure(g, borderCity);
  assert.equal(cp.dominantForeignCiv, "greece");
  assert.ok(cp.netPressure > 2, `Expected heavy foreign pressure, got net=${cp.netPressure}`);
  assert.equal(cp.status, "threatened");

  // Run cultural influence over flipThreshold turns -> city should warn then flip to Greece
  for (let i = 0; i < cp.flipThreshold + 2; i++) {
    updateCulturalInfluence(g);
  }
  assert.equal(borderCity.owner, "greece", "Threatened low-loyalty non-capital city should flip to Greece");
  assert.ok(g.culturalStats.flips >= 1);

  // Capital is never threatened
  const romeCap = g.cities.find((c) => c.owner === "rome" && c.isCapital);
  assert.equal(computeCityCulturalPressure(g, romeCap).status, "safe");
});

test("v12.16 save migration & MP spy privacy / congress sync", () => {
  let g = makeEra2World("normal");
  const raw = JSON.parse(encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 } }));
  delete raw.game.espionage;
  delete raw.game.congress;
  delete raw.game.culturalStats;
  const migrated = decodeSave(JSON.stringify(raw))?.game;
  assert.ok(migrated && migrated.espionage && migrated.congress && migrated.culturalStats);

  // MP projection hides other civs' spies from Rome
  const { view, visibleUnitIds, visibleCityIds, fog } = projectStateForCiv(g, "rome", undefined, true);
  assert.ok(view.espionage.spies.every((s) => s.owner === "rome"), "MP view must only expose own spies");
  const merged = mergePlayerTurn(g, view, "rome", new Set(visibleUnitIds), new Set(visibleCityIds), { rome: fog });
  assert.ok(merged.espionage.spies.some((s) => s.owner === "greece"), "MP merge must preserve other civs' spies");
});

test("version 12.16", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.version >= "12.16.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(/v12\.(?:1[6-9]|2\d)/.test(ui));
});
