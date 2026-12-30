import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../server/engine.mjs";

const clone = (x) => structuredClone(x);
const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });

function plainGame() {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 21, mapSize: "normal" });
  for (const t of g.tiles) {
    t.terrain = "plains";
    delete t.owner; delete t.cityId; delete t.naturalWonder; delete t.poi; delete t.imp; delete t.road; delete t.res;
  }
  g.naturalWonders = [];
  g.atlantisTiles = [[1, 1]];
  return g;
}

function inlandWonderGame() {
  return E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 753, mapSize: "normal" });
}

function cityNear(g, nw, cid = "rome") {
  const candidates = g.tiles.filter((t) => {
    const d = E.hexDist(t.q, t.r, nw.q, nw.r);
    return d === 3 && !TERRAINS_(t) && !t.naturalWonder && !t.owner && !t.cityId
      && !E.isAtlantis(t.q, t.r, g) && !g.cities.some((c) => E.hexDist(c.q, c.r, t.q, t.r) < 3);
  });
  // Prefer a city that can acquire the requested tile.
  for (const t of candidates) {
    const copy = clone(g);
    const c = E.foundCity(copy, cid, t.q, t.r);
    E.expandCityTerritory(copy, c);
    if (c.ownedTiles.includes(nw.r * g.w + nw.q)) {
      const city = E.foundCity(g, cid, t.q, t.r);
      E.expandCityTerritory(g, city);
      return city;
    }
  }
  throw new Error("no city site near " + nw.id);
}
function TERRAINS_(t) { return E.TERRAINS[t.terrain].water || E.TERRAINS[t.terrain].impassable; }

function stripNatural(g) {
  const old = clone(g);
  for (const t of old.tiles) delete t.naturalWonder;
  delete old.naturalWonders;
  return old;
}

function assertUnique(g) {
  const seen = new Map();
  for (const c of g.cities) {
    for (const ti of c.ownedTiles) {
      assert.equal(seen.has(ti), false, "duplicate tile " + ti);
      seen.set(ti, c.id);
      assert.equal(g.tiles[ti].owner, c.owner);
    }
  }
}

test("cities control and work all 36 tiles within radius 3", () => {
  const g = plainGame();
  const c = E.foundCity(g, "rome", 20, 20);
  assert.equal(E.CITY_RADIUS, 3);
  assert.equal(c.ownedTiles.length, 6, "v12.13: une ville fondée ne contrôle que l'anneau 1");
  E.expandCityTerritory(g, c);
  assert.equal(c.ownedTiles.length, 36);
  for (const [ring, count] of [[1, 6], [2, 12], [3, 18]]) {
    assert.equal(c.ownedTiles.filter((ti) => E.hexDist(20, 20, g.tiles[ti].q, g.tiles[ti].r) === ring).length, count);
  }
  c.pop = 38;
  c.buildings = [];
  E.expandCityTerritory(g, c);
  assert.equal(c.ownedTiles.length, 36);
  const appointed = E.appointMayor(g, c.id, ["growth"]);
  const mc = appointed.cities.find((x) => x.id === c.id);
  assert.equal(mc.workedTiles.length, 36);
  assert.equal(E.cityYields(mc, appointed.tiles, appointed.civs.rome).specialists, 2);
  assert.ok(mc.workedTiles.some((ti) => E.hexDist(mc.q, mc.r, appointed.tiles[ti].q, appointed.tiles[ti].r) === 3));
});

test("overlapping cities never share or steal owned tiles", () => {
  const g = plainGame();
  const a = E.foundCity(g, "rome", 20, 20);
  E.expandCityTerritory(g, a);
  const first = [...a.ownedTiles];
  const foreign = first.find((ti) => E.hexDist(20, 20, g.tiles[ti].q, g.tiles[ti].r) === 3);
  g.playerCiv = "carthage";
  assert.equal(E.canFoundAt(g, g.tiles[foreign].q, g.tiles[foreign].r), false);
  g.playerCiv = "rome";

  const b = E.foundCity(g, "carthage", 25, 20);
  assert.deepEqual(a.ownedTiles, first);
  for (const ti of first) assert.equal(g.tiles[ti].owner, "rome");
  E.expandCityTerritory(g, a);
  E.expandCityTerritory(g, b);
  assertUnique(g);

  const c = E.foundCity(g, "rome", 15, 20);
  assertUnique(g);
  assert.equal(g.tiles[c.r * g.w + c.q].owner, "rome");
});

test("old saves migrate territories and natural wonders only onto free tiles", () => {
  const g = plainGame();
  const a = E.foundCity(g, "rome", 20, 20);
  const b = E.foundCity(g, "carthage", 25, 20);
  E.expandCityTerritory(g, a);
  E.expandCityTerritory(g, b);
  for (const c of [a, b]) {
    for (const ti of c.ownedTiles) {
      if (E.hexDist(c.q, c.r, g.tiles[ti].q, g.tiles[ti].r) > 2) delete g.tiles[ti].owner;
    }
    c.ownedTiles = c.ownedTiles.filter((ti) => E.hexDist(c.q, c.r, g.tiles[ti].q, g.tiles[ti].r) <= 2);
    c.workedTiles = c.workedTiles.filter((ti) => c.ownedTiles.includes(ti));
    c.mayor = null;
  }
  a.pop = 20;
  a.workedTiles = [...a.ownedTiles];
  assert.equal(a.ownedTiles.length, 18);
  for (const t of g.tiles) if (t.q === 55) t.terrain = "ocean";
  delete g.territoryVersion;
  delete g.naturalWonders;
  const beforeOwners = new Map(g.tiles.map((t, i) => [i, t.owner]));
  const loaded = E.decodeSave(save(g)).game;
  assert.equal(loaded.territoryVersion, 3);
  const la = loaded.cities.find((c) => c.id === a.id);
  assert.ok(la.ownedTiles.some((ti) => E.hexDist(la.q, la.r, loaded.tiles[ti].q, loaded.tiles[ti].r) === 3));
  assert.equal(la.workedTiles.length, 20);
  for (const [ti, owner] of beforeOwners) if (owner) assert.equal(loaded.tiles[ti].owner, owner);
  assertUnique(loaded);
  assert.ok(loaded.naturalWonders.length >= 8 && loaded.naturalWonders.length <= 10);
  for (const n of loaded.naturalWonders) {
    const ti = n.r * loaded.w + n.q;
    assert.equal(loaded.tiles[ti].owner, undefined);
    assert.equal(loaded.cities.some((c) => c.ownedTiles.includes(ti) || (c.q === n.q && c.r === n.r)), false);
  }
  const again = E.decodeSave(save(loaded)).game;
  assert.deepEqual(again.naturalWonders, loaded.naturalWonders);
  assert.deepEqual(again.cities.map((c) => c.ownedTiles), loaded.cities.map((c) => c.ownedTiles));
});

test("natural wonders appear on every map and size, away from cities, starts and Atlantis", () => {
  const defs = Object.values(E.NATURAL_WONDERS);
  assert.ok(defs.length >= 12);
  assert.equal(new Set(defs.map((d) => d.icon)).size, defs.length);
  for (const d of defs) {
    const total = d.yields.reduce((a, b) => a + b, 0);
    assert.ok(total >= 9 && total <= 12, d.id);
  }
  const maps = [...E.HANDCRAFTED_MAPS.map((m) => m.id), "mediterranean"];
  assert.equal(maps.length, 11);
  let variants = new Set();
  for (const size of ["normal", "small", "tiny"]) {
    for (const seed of [753, 754, 755]) {
      for (const m of maps) {
        const g = E.initGame("rome", "caesar", undefined, {
          mapType: m === "mediterranean" ? "mediterranean" : "continents",
          mapPresetId: m === "mediterranean" ? undefined : m,
          mapSeed: seed, mapSize: size,
        });
        const list = g.naturalWonders;
        const label = size + " " + m + " " + seed;
        assert.ok(list.length <= 10, label);
        if (size === "normal") { assert.ok(list.length >= 8 && list.length <= 10, label + ": " + list.length); variants.add(list.length); }
        else assert.equal(list.length, size === "small" ? 6 : 4, label);
        assert.equal(g.tiles.filter((t) => t.naturalWonder).length, list.length, label);
        assert.equal(new Set(list.map((n) => n.id)).size, list.length);

        // Determine continents independently from the map.
        const atl = new Set(E.getAtlantisTiles(g).map(([q, r]) => r * g.w + q));
        const seen = new Set(), comps = [];
        for (let i = 0; i < g.tiles.length; i++) {
          if (seen.has(i) || E.TERRAINS[g.tiles[i].terrain].water || atl.has(i)) continue;
          const comp = [i]; seen.add(i);
          for (let k = 0; k < comp.length; k++) {
            const t = g.tiles[comp[k]];
            for (const [q, r] of E.neighbors(t.q, t.r)) {
              const j = r * g.w + q;
              if (!seen.has(j) && !E.TERRAINS[g.tiles[j].terrain].water && !atl.has(j)) { seen.add(j); comp.push(j); }
            }
          }
          comps.push(comp);
        }
        comps.sort((a, b) => b.length - a.length);
        const groups = m === "mediterranean"
          ? [0, 1].map((south) => list.filter((n) => Number(E.isMediterraneanAfrica(g, n.q, n.r)) === south).length)
          : comps.slice(0, 2).map((comp) => list.filter((n) => comp.includes(n.r * g.w + n.q)).length);
        assert.ok(groups[0] > 0 && groups[1] > 0, label + " distribution " + groups);

        for (const n of list) {
          const t = g.tiles[n.r * g.w + n.q];
          assert.equal(t.naturalWonder, n.id);
          assert.equal(!!E.TERRAINS[t.terrain].water, false, label);
          assert.equal(!!E.TERRAINS[t.terrain].impassable, false, label);
          assert.equal(E.isAtlantis(t.q, t.r, g), false, label);
          assert.equal(!!t.cityId, false);
          assert.equal(!!t.owner, false);
          for (const u of g.units.filter((u) => u.owner !== "barbarian")) {
            assert.ok(E.hexDist(u.q, u.r, t.q, t.r) > 3, label + " near start");
          }
          assert.equal(E.canFoundAt(g, t.q, t.r), false);
          if (m === "mediterranean") assert.equal(E.isMediterraneanAfrica(g, t.q, t.r), !!E.NATURAL_WONDERS[n.id].south);
        }
      }
    }
  }
  assert.ok(variants.size > 1);
});

test("natural wonder yields and all unique bonuses apply only while controlled", () => {
  for (const id of Object.keys(E.NATURAL_WONDERS)) {
    const g = plainGame();
    const c = E.foundCity(g, "rome", 20, 20);
    E.expandCityTerritory(g, c);
    const ti = c.ownedTiles.find((i) => E.hexDist(20, 20, g.tiles[i].q, g.tiles[i].r) === 3);
    const t = g.tiles[ti];
    const other = E.foundCity(g, "rome", 40, 20);
    c.pop = 5;
    const ship = E.createUnit("galley", "rome", 20, 21, g.civs.rome);
    const army = E.createUnit("warrior", "rome", t.q, t.r, g.civs.rome);
    army.hp = 2;
    g.units.push(ship, army);
    const wonder = Object.values(E.BUILDINGS).find((b) => b.wonder === "world");
    c.prod = { kind: "bldg", id: wonder.id, progress: 0, cost: wonder.cost };

    const beforeTile = E.tileYields(t, g.civs.rome);
    const before = E.cityYields(c, g.tiles, g.civs.rome);
    const otherBefore = E.cityYields(other, g.tiles, g.civs.rome);
    const hygiene = E.cityHygiene(c), otherHygiene = E.cityHygiene(other);
    const loyalty = E.cityLoyaltyLoss(c), moves = ship.maxMoves;

    t.naturalWonder = id;
    g.naturalWonders = [{ id, q: t.q, r: t.r }];
    E.syncNaturalWonders(g);
    const def = E.NATURAL_WONDERS[id];
    assert.deepEqual(E.tileYields(t, g.civs.rome), def.yields, id);
    const after = E.cityYields(c, g.tiles, g.civs.rome);
    const pct = (v) => v + Math.max(1, Math.round(v * .1));
    if (id === "etna") assert.equal(E.cityProduction(c, 100), 115);
    if (id === "vesuvius") { assert.equal(E.cityHygiene(c), hygiene + 2); assert.equal(E.cityHygiene(other), otherHygiene); }
    if (id === "olympus") assert.equal(after.sci, pct(before.sci));
    if (id === "nile") assert.equal(after.food, pct(before.food));
    if (id === "gibraltar") assert.equal(ship.maxMoves, moves + 1);
    if (id === "blue_grotto") assert.equal(after.gold, pct(before.gold));
    if (id === "sinai") assert.equal(E.cityLoyaltyLoss(c), loyalty - 2);
    if (id === "meteora") assert.equal(after.def, before.def + 4);
    if (id === "cedars") { E.healNaturalWonderUnits(g); assert.equal(army.hp, 3); }
    if (id === "pamukkale") { assert.equal(E.cityHygiene(c), hygiene + 1); assert.equal(E.cityHygiene(other), otherHygiene + 1); }
    if (id === "atlas") assert.equal(after.prod, pct(before.prod));
    if (id === "plitvice") { assert.equal(after.gold, before.gold + 2); assert.equal(after.sci, before.sci + 1); }
    assert.equal(E.cityScienceBreakdown(c, g.tiles, g.civs.rome).total, after.sci);

    // The bonus disappears if the civilization loses the city.
    E.transferCity(g, c, "carthage");
    E.syncNaturalWonders(g);
    assert.equal((g.civs.rome.naturalBonuses ?? []).includes(id), false, id);
    assert.equal((g.civs.carthage.naturalBonuses ?? []).includes(id), true, id);
    assert.deepEqual(E.cityYields(other, g.tiles, g.civs.rome), otherBefore, id);
    assert.equal(ship.maxMoves, moves);
    assert.equal(E.cityHygiene(other), otherHygiene);
  }
});

test("natural wonders block workers, reward first discovery once, and attract mayor and AI", () => {
  const g = plainGame();
  const c = E.foundCity(g, "rome", 20, 20);
  E.expandCityTerritory(g, c);
    const ti = c.ownedTiles.find((i) => E.hexDist(20, 20, g.tiles[i].q, g.tiles[i].r) === 3);
  const t = g.tiles[ti];
     c.workedTiles = [c.ownedTiles[0]];
  t.naturalWonder = "olympus";
  g.naturalWonders = [{ id: "olympus", q: t.q, r: t.r }];
  g.civs.rome.techs = E.TECHS.map((x) => x.id);
  const worker = E.createUnit("worker", "rome", t.q, t.r, g.civs.rome);
  worker.moves = 2;
  g.units.push(worker);
  for (const imp of Object.keys(E.IMPROVEMENTS)) {
    assert.equal(E.canWorkerBuildImp(g, worker, imp), false, imp);
    assert.equal(E.buildWorkerImp(g, worker.id, imp), g);
  }
  worker.q = 20; worker.r = 21;
  const next = g.tiles[worker.r * g.w + worker.q];
  assert.equal(!!next.naturalWonder, false);
  assert.ok(Object.keys(E.IMPROVEMENTS).some((imp) => E.canWorkerBuildImp(g, worker, imp)));

  assert.equal(E.canFoundAt(g, t.q, t.r), false);
  const mayoral = E.appointMayor(clone(g), c.id, ["science"]);
  assert.ok(mayoral.cities.find((x) => x.id === c.id).workedTiles.includes(ti));
  const ai = clone(g);
  E.assignAINaturalWonders(ai, ai.cities.find((x) => x.id === c.id));
  assert.ok(ai.cities.find((x) => x.id === c.id).workedTiles.includes(ti));

  const progress = g.civs.rome.techProgress;
  g.fog = E.recomputeFog(g);
  g.discovery = null;
  const discovered = E.refreshNaturalWonderState(g);
  assert.equal(discovered.naturalWonders[0].discoveredBy, "rome");
  assert.equal(discovered.civs.rome.techProgress, progress + 25);
  assert.ok(discovered.discovery?.titleEn.includes("Mount Olympus"));
  assert.ok(discovered.discovery.title.includes("Mont Olympe"));
  assert.equal(g.naturalWonders[0].discoveredBy, undefined, "previous UI state remains unchanged");
  const again = E.refreshNaturalWonderState(discovered);
  assert.equal(again.civs.rome.techProgress, progress + 25);
  const loaded = E.decodeSave(save(discovered)).game;
  assert.equal(loaded.tiles[ti].naturalWonder, "olympus");
  assert.deepEqual(loaded.civs.rome.naturalBonuses, ["olympus"]);

  assert.ok(E.ruleParagraphs("wonders").some((p) => p.startsWith("Merveilles naturelles")));
  assert.ok(E.naturalWonderRules(true).some((p) => p.startsWith("Natural wonders")));
});

test("multiplayer hides, reveals and preserves territories and natural wonders", () => {
  const mp = E.initMultiplayerGame([{ civ: "rome", name: "A" }, { civ: "carthage", name: "B" }], { mapType: "continents", mapSeed: 31 });
  let master = mp.game;
  const fogByCiv = mp.fogByCiv;
  const nw = master.naturalWonders[0];
  const ti = nw.r * master.w + nw.q;

  const hidden = E.projectStateForCiv(master, "rome", fogByCiv.rome, false);
  assert.equal(hidden.view.tiles[ti].naturalWonder, undefined);
  assert.equal(hidden.view.naturalWonders.some((n) => n.id === nw.id), false);

  const proj = E.projectStateForCiv(master, "rome", fogByCiv.rome, true);
  const view = clone(proj.view);
  const unit = view.units.find((u) => u.owner === "rome" && u.type !== "settler");
  const spot = E.neighbors(nw.q, nw.r).find(([q, r]) => !TERRAINS_(view.tiles[r * view.w + q]) && !view.units.some((u) => u.q === q && u.r === r));
  unit.q = spot[0]; unit.r = spot[1];
  view.fog = E.recomputeFog(view);
  const refreshed = E.refreshNaturalWonderState(view);
  assert.equal(refreshed.naturalWonders.find((n) => n.id === nw.id).discoveredBy, "rome");

  const city = cityNear(refreshed, nw, "rome");
  // A client cannot turn a natural wonder into an improved tile.
  refreshed.tiles[ti].imp = "farm";
  refreshed.tiles[ti].road = true;
  master = E.mergePlayerTurn(master, refreshed, "rome", new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), fogByCiv);
  assert.equal(master.naturalWonders.length, mp.game.naturalWonders.length);
  assert.equal(master.tiles[ti].naturalWonder, nw.id);
  assert.equal(master.tiles[ti].imp, undefined);
  assert.equal(!!master.tiles[ti].road, false);
  assert.equal(master.naturalWonders.find((n) => n.id === nw.id).discoveredBy, "rome");
  assert.ok(master.cities.find((c) => c.id === city.id).ownedTiles.includes(ti));
  assert.ok(master.civs.rome.naturalBonuses.includes(nw.id));
  assertUnique(master);

  const second = E.projectStateForCiv(master, "carthage", fogByCiv.carthage, true);
  const sv = clone(second.view);
  const rival = E.foundCity(sv, "carthage", ...(() => {
    const p = sv.tiles.find((t) => E.hexDist(t.q, t.r, city.q, city.r) === 4 && !TERRAINS_(t) && !t.naturalWonder && !t.owner
      && !sv.cities.some((c) => E.hexDist(c.q, c.r, t.q, t.r) < 3));
    return [p.q, p.r];
  })());
  rival.ownedTiles.push(ti);
  sv.tiles[ti].owner = "carthage";
  master = E.mergePlayerTurn(master, sv, "carthage", new Set(second.visibleUnitIds), new Set(second.visibleCityIds), fogByCiv);
  assert.equal(master.tiles[ti].owner, "rome");
  assert.equal(master.cities.find((c) => c.id === rival.id).ownedTiles.includes(ti), false);
  assertUnique(master);

  // Legacy multiplayer state is migrated without mutating the original master.
  const legacy = stripNatural(inlandWonderGame());
  delete legacy.territoryVersion;
  const lp = E.projectStateForCiv(clone(legacy), "rome", undefined, true);
  assert.ok(lp.view.naturalWonders.length > 0);
  const lm = E.mergePlayerTurn(legacy, clone(lp.view), "rome", new Set(lp.visibleUnitIds), new Set(lp.visibleCityIds), {});
  assert.equal(lm.territoryVersion, 3);
  assert.equal(lm.naturalWonders.length, lp.view.naturalWonders.length);
});
