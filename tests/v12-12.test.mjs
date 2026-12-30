import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../server/engine.mjs";

const clone = (x) => structuredClone(x);
const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });

function setup(id = "atlas", pop = 4) {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 21, mapSize: "normal" });
  for (const t of g.tiles) {
    t.terrain = "plains";
    delete t.owner; delete t.cityId; delete t.naturalWonder; delete t.poi; delete t.imp; delete t.road; delete t.res;
  }
  g.cities = [];
  g.naturalWonders = [];
  g.atlantisTiles = [[1, 1]];
  g.civs.rome.techs = [];
  g.civs.rome.leaderId = "caesar";
  delete g.civs.rome.spec;
  delete g.civs.rome.founder;
  const c = E.foundCity(g, "rome", 20, 20);
  const other = E.foundCity(g, "carthage", 40, 20);
  E.expandCityTerritory(g, c);
  E.expandCityTerritory(g, other);
  const ring = c.ownedTiles.filter((i) => E.hexDist(20, 20, g.tiles[i].q, g.tiles[i].r) === 3);
  const ti = ring[0];
  const ordinary = ring.slice(1);
  g.tiles[ti].naturalWonder = id;
  g.naturalWonders = [{ id, q: g.tiles[ti].q, r: g.tiles[ti].r, discoveredBy: "rome" }];
  c.pop = pop;
  c.buildings = [];
  c.workedTiles = ordinary.slice(0, pop);
  other.pop = 3;
  other.buildings = [];
  E.syncNaturalWonders(g);
  return { g, c, other, ti, ordinary };
}

test("all 12 natural wonders have fixed strong yields and workers cannot build", () => {
  const defs = Object.values(E.NATURAL_WONDERS);
  assert.equal(defs.length, 12);
  assert.equal(new Set(defs.map((d) => d.yields.join(","))).size, 12);
  for (const d of defs) {
    const { g, c, ti } = setup(d.id);
    const total = d.yields.reduce((a, b) => a + b, 0);
    assert.ok(total >= 9 && total <= 12, d.id + " " + total);
    assert.ok(d.bonusFr && d.bonusEn);
    const t = g.tiles[ti];
    assert.deepEqual(E.tileYields(t, g.civs.rome), d.yields);
    g.civs.rome.techs = E.TECHS.map((x) => x.id);
    const worker = E.createUnit("worker", "rome", t.q, t.r, g.civs.rome);
    worker.moves = 3;
    g.units.push(worker);
    for (const imp of Object.keys(E.IMPROVEMENTS)) {
      assert.equal(E.canWorkerBuildImp(g, worker, imp), false, d.id + " " + imp);
      assert.equal(E.buildWorkerImp(g, worker.id, imp), g);
    }
    t.imp = "farm"; t.res = Object.keys(E.RESOURCES)[0]; t.terrain = "river_valley";
    g.civs.rome.leaderId = "ramses";
    assert.deepEqual(E.tileYields(t, g.civs.rome), d.yields, d.id);
    assert.ok(c.ownedTiles.includes(ti));
  }
});

test("two citizens of the same city each receive the full natural wonder yield", () => {
  for (const id of Object.keys(E.NATURAL_WONDERS)) {
    const { g, c, ti } = setup(id, 3);
    const civ = g.civs.rome;
    c.workedTiles = [];
    const base = E.cityYields(c, g.tiles, civ);
    c.workedTiles = [ti];
    const one = E.cityYields(c, g.tiles, civ);
    c.workedTiles = [ti, ti];
    const two = E.cityYields(c, g.tiles, civ);
    const d = E.NATURAL_WONDERS[id].yields;
    const delta = (a, b) => [a.food - b.food, a.prod - b.prod, a.gold - b.gold, a.sci - b.sci];
    assert.equal(one.specialists, 2);
    assert.equal(two.specialists, 1);
    // Approximate because city-wide percentage bonuses round.
    const expected = [d[0], d[1], d[2] - 1, d[3] - 1];
    const mult = {
      food: id === "nile" ? 1.1 : 1,
      prod: id === "atlas" ? 1.1 : 1,
      gold: id === "blue_grotto" ? 1.1 : 1,
      sci: id === "olympus" ? 1.1 : 1,
    };
    const keys = ["food", "prod", "gold", "sci"];
    for (const [a, b] of [[one, base], [two, one]]) {
      delta(a, b).forEach((v, i) => assert.ok(Math.abs(v - expected[i] * mult[keys[i]]) <= 1, id + " " + keys[i] + " " + v));
    }
    c.workedTiles = [ti, ti, ti];
    assert.deepEqual(E.cityYields(c, g.tiles, civ), { ...two, specialists: two.specialists, ...E.cityYields({ ...c, workedTiles: [ti, ti] }, g.tiles, civ) });
    assert.deepEqual(E.effectiveWorkedTiles(c, g.tiles), [ti, ti]);
    assert.deepEqual(civ.naturalBonuses ?? g.civs.rome.naturalBonuses ?? [], [id]);
  }
});

test("tapping cycles a natural wonder through 0, 1 and 2 citizens", () => {
  let { g, c, other, ti, ordinary } = setup("nile", 4);
  c.workedTiles = [];
  const tap = () => {
    c = E.toggleCityCitizen(g, c, ti);
    g.cities = g.cities.map((x) => x.id === c.id ? c : x);
  };
  tap(); assert.deepEqual(c.workedTiles, [ti]);
  tap(); assert.deepEqual(c.workedTiles, [ti, ti]);
  tap(); assert.deepEqual(c.workedTiles, []);

  // A full city moves another citizen onto the wonder without removing the first one already there.
  c.workedTiles = [ti, ordinary[0], ordinary[1], ordinary[2]];
  g.cities = g.cities.map((x) => x.id === c.id ? c : x);
  tap();
  assert.equal(E.citizensOnTile(c, ti), 2);
  assert.equal(c.workedTiles.length, 4);
  assert.equal(c.workedTiles.includes(ordinary[0]), false);

  // Another city cannot work the wonder, even if an invalid assignment is injected.
  const before = E.cityYields(other, g.tiles, g.civs.carthage);
  const untouched = E.toggleCityCitizen(g, other, ti);
  assert.deepEqual(untouched.workedTiles, other.workedTiles);
  const saved = [...other.workedTiles];
  other.workedTiles = [...saved, ti, ti];
  const injected = E.cityYields({ ...other, pop: other.pop + 2 }, g.tiles, g.civs.carthage);
  assert.deepEqual(E.effectiveWorkedTiles(other, g.tiles), saved);
  assert.ok(injected);
  other.workedTiles = saved;
  assert.deepEqual(E.cityYields(other, g.tiles, g.civs.carthage), before);
});

test("mayor, AI and growth fill both natural wonder slots", () => {
  const { g, c, ti, ordinary } = setup("olympus", 5);
  const m = E.appointMayor(clone(g), c.id, ["production"]);
  assert.equal(E.citizensOnTile(m.cities.find((x) => x.id === c.id), ti), 2);

  const ai = clone(g);
  const ac = ai.cities.find((x) => x.id === c.id);
  E.assignAINaturalWonders(ai, ac);
  assert.equal(E.citizensOnTile(ac, ti), 2);
  assert.equal(ac.workedTiles.length, 5);
  E.assignAINaturalWonders(ai, ac);
  assert.equal(E.citizensOnTile(ac, ti), 2);

  const big = setup("atlas", 40);
  E.assignMayorCitizens(big.g, Object.assign(big.c, { mayor: { goals: ["growth"] } }));
  assert.equal(big.c.workedTiles.length, 37);
  assert.equal(E.citizensOnTile(big.c, big.ti), 2);
  assert.equal(E.cityYields(big.c, big.g.tiles, big.g.civs.rome).specialists, 3);

  const grow = setup("nile", 2);
  grow.c.workedTiles = [grow.ti, grow.ordinary[0]];
  grow.c.food = 100000;
  const next = E.runEndTurn(grow.g);
  const nc = next.cities.find((x) => x.id === grow.c.id);
  assert.equal(nc.pop, 3);
  assert.equal(E.citizensOnTile(nc, grow.ti), 2);
  assert.ok(ordinary.length > 0);
});

test("capture removes citizens from a city that lost the natural wonder", () => {
  const { g, c, other, ti } = setup("etna", 3);
  c.workedTiles = [ti, ti];
  other.workedTiles = [ti, ti];
  E.transferCity(g, c, "greece");
  assert.deepEqual(c.workedTiles, [ti, ti]);
  assert.equal(other.workedTiles.includes(ti), false);
  assert.equal(g.tiles[ti].owner, "greece");
});

test("saves preserve two citizens and old saves migrate", () => {
  const { g, c, other, ti, ordinary } = setup("blue_grotto", 4);
  c.workedTiles = [ti, ti, ordinary[0]];
  const loaded = E.decodeSave(save(g)).game;
  assert.deepEqual(loaded.cities.find((x) => x.id === c.id).workedTiles, [ti, ti, ordinary[0]]);

  const legacy = clone(g);
  legacy.cities.find((x) => x.id === c.id).workedTiles = [ti, ordinary[0]];
  const old = E.decodeSave(save(legacy)).game;
  assert.deepEqual(old.cities.find((x) => x.id === c.id).workedTiles, [ti, ordinary[0]]);
  assert.deepEqual(E.tileYields(old.tiles[ti], old.civs.rome), E.NATURAL_WONDERS.blue_grotto.yields);

  const veryOld = clone(legacy);
  delete veryOld.naturalWonders;
  delete veryOld.tiles[ti].naturalWonder;
  const migrated = E.decodeSave(save(veryOld)).game;
  assert.ok(migrated.naturalWonders.length >= 8);
  assert.deepEqual(migrated.cities.find((x) => x.id === c.id).workedTiles, [ti, ordinary[0]]);

  const bad = clone(g);
  bad.cities.find((x) => x.id === c.id).workedTiles = [ti, ti, ti, ordinary[0], ordinary[0]];
  bad.cities.find((x) => x.id === other.id).workedTiles = [ti];
  const fixed = E.decodeSave(save(bad)).game;
  assert.deepEqual(fixed.cities.find((x) => x.id === c.id).workedTiles, [ti, ti, ordinary[0]]);
  assert.deepEqual(fixed.cities.find((x) => x.id === other.id).workedTiles, []);
});

test("multiplayer synchronizes two citizens and rejects assignments by another city", () => {
  const mp = E.initMultiplayerGame([{ civ: "rome", name: "A" }, { civ: "carthage", name: "B" }], { mapType: "continents", mapSeed: 31 });
  let master = mp.game;
  const nw = master.naturalWonders[0];
  const ti = nw.r * master.w + nw.q;
  let city;
  for (const t of master.tiles) {
    if (E.hexDist(t.q, t.r, nw.q, nw.r) !== 2 || !E.canFoundAt(master, t.q, t.r)) continue;
    const copy = clone(master);
    E.foundCity(copy, "rome", t.q, t.r);
    const found = copy.cities[copy.cities.length - 1];
    if (found) E.expandCityTerritory(copy, found);
    if (found?.ownedTiles.includes(ti)) {
      E.foundCity(master, "rome", t.q, t.r);
      city = master.cities[master.cities.length - 1];
      E.expandCityTerritory(master, city);
      break;
    }
  }
  assert.ok(city);
  city.pop = 4;
  city.workedTiles = [ti, ti];

  let proj = E.projectStateForCiv(master, "rome", mp.fogByCiv.rome, true);
  assert.deepEqual(proj.view.cities.find((x) => x.id === city.id).workedTiles, [ti, ti]);
  const view = clone(proj.view);
  master = E.mergePlayerTurn(master, view, "rome", new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), mp.fogByCiv);
  assert.deepEqual(master.cities.find((x) => x.id === city.id).workedTiles, [ti, ti]);

  proj = E.projectStateForCiv(master, "rome", mp.fogByCiv.rome, true);
  const excess = clone(proj.view);
  excess.cities.find((x) => x.id === city.id).workedTiles = [ti, ti, ti];
  master = E.mergePlayerTurn(master, excess, "rome", new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), mp.fogByCiv);
  assert.deepEqual(master.cities.find((x) => x.id === city.id).workedTiles, [ti, ti]);

  const rivalSpot = master.tiles.find((t) => E.hexDist(t.q, t.r, city.q, city.r) >= 4 && E.hexDist(t.q, t.r, city.q, city.r) <= 6 && E.canFoundAt(master, t.q, t.r));
  E.foundCity(master, "carthage", rivalSpot.q, rivalSpot.r);
  const rival = master.cities[master.cities.length - 1];
  rival.pop = 3;
  const second = E.projectStateForCiv(master, "carthage", mp.fogByCiv.carthage, true);
  const sv = clone(second.view);
  const sr = sv.cities.find((x) => x.id === rival.id);
  sr.ownedTiles.push(ti);
  sr.workedTiles = [ti, ti];
  master = E.mergePlayerTurn(master, sv, "carthage", new Set(second.visibleUnitIds), new Set(second.visibleCityIds), mp.fogByCiv);
  assert.equal(master.cities.find((x) => x.id === rival.id).workedTiles.includes(ti), false);
  assert.deepEqual(master.cities.find((x) => x.id === city.id).workedTiles, [ti, ti]);
});

test("French and English rules state the two-citizen limit and yields", () => {
  const fr = E.naturalWonderRules(false), en = E.naturalWonderRules(true);
  assert.equal(fr.length, 13);
  assert.equal(en.length, 13);
  for (let i = 0; i < 13; i++) {
    assert.ok(fr[i].toLowerCase().includes("2 citoyens max"), fr[i]);
    assert.ok(en[i].toLowerCase().includes("max") && en[i].includes("2 citizens"), en[i]);
  }
  assert.ok(fr.some((p) => p.includes(E.naturalWonderYieldText("atlas", false))));
});
