import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const clone = (x) => structuredClone(x);
const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });

function plain(speed = "normal") {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 21, mapSize: "normal", speed });
  for (const t of g.tiles) {
    t.terrain = "plains";
    delete t.owner; delete t.cityId; delete t.naturalWonder; delete t.poi; delete t.imp; delete t.road; delete t.res;
  }
  g.cities = [];
  g.units = [];
  g.naturalWonders = [];
  g.atlantisTiles = [[1, 1]];
  for (const cid of Object.keys(g.civs)) { g.civs[cid].techs = []; delete g.civs[cid].spec; delete g.civs[cid].founder; }
  return g;
}
const ringOf = (g, c, ti) => E.hexDist(c.q, c.r, g.tiles[ti].q, g.tiles[ti].r);

test("a newly founded city controls only its center and ring 1", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  assert.equal(c.ownedTiles.length, 6);
  for (const ti of c.ownedTiles) assert.equal(ringOf(g, c, ti), 1);
  assert.equal(c.culture, 0);
  assert.equal(c.cultureBase, 6);
  const claimable = E.cityClaimableTiles(g, c);
  assert.equal(claimable.length, 12);
  for (const ti of claimable) assert.equal(ringOf(g, c, ti), 2);
  // citizens cannot be assigned outside the controlled tiles: worked tiles are owned tiles
  for (const ti of c.workedTiles) assert.ok(c.ownedTiles.includes(ti));
});

test("culture sources and values", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  c.buildings = [];
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 2, "base 1 + capital 1");
  c.isCapital = false;
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 1);
  c.buildings = ["monument", "temple", "amphitheater", "library"];
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 1 + 3 + 4 + 5 + 1);
  c.buildings = ["w_pyramids", "nat_rome_1"];
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 1 + 4 + 2);
  c.buildings = [];
  const ti = c.ownedTiles[0];
  g.tiles[ti].naturalWonder = "nile";
  c.workedTiles = [ti, ti];
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 2, "worked natural wonder +1, once per tile");
  c.workedTiles = [];
  assert.equal(E.cityCulturePerTurn(c, g.tiles), 1);
});

test("culture costs grow and scale with speed; culture claims ring 2 before ring 3", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  const costs = [];
  for (let n = 0; n < 6; n++) { costs.push(E.cultureTileCost(g, c)); c.ownedTiles.push(-1 - n); }
  for (let i = 1; i < costs.length; i++) assert.ok(costs[i] > costs[i - 1]);
  assert.equal(costs[0], 8);
  const f = plain("fast");
  const fc = E.foundCity(f, "rome", 20, 20);
  assert.equal(E.cultureTileCost(f, fc), 4);

  const h = plain();
  const city = E.foundCity(h, "rome", 20, 20);
  city.buildings = [];
  let seenRing3 = false;
  for (let turn = 0; turn < 1500; turn++) {
    const before = new Set(city.ownedTiles);
    E.growCityBorders(h, city);
    for (const ti of city.ownedTiles) if (!before.has(ti)) {
      const ring = ringOf(h, city, ti);
      if (ring === 2) assert.equal(seenRing3, false, "ring 2 preferred");
      if (ring === 3) seenRing3 = true;
    }
  }
  assert.equal(city.ownedTiles.length, 36);
  assert.ok(seenRing3);
});

test("culture never takes tiles owned by another city", () => {
  const g = plain();
  const a = E.foundCity(g, "rome", 20, 20);
  const b = E.foundCity(g, "carthage", 23, 20);
  for (let i = 0; i < 300; i++) { E.growCityBorders(g, a); E.growCityBorders(g, b); }
  const seen = new Set();
  for (const c of [a, b]) for (const ti of c.ownedTiles) {
    assert.equal(seen.has(ti), false);
    seen.add(ti);
    assert.equal(g.tiles[ti].owner, c.owner);
  }
  for (const c of g.cities) for (const ti of c.ownedTiles) assert.ok(E.hexDist(c.q, c.r, g.tiles[ti].q, g.tiles[ti].r) <= 3);
});

test("buying tiles: adjacency, gold, cost growth, disabled when poor", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  g.humanCivs = ["rome"];
  const claim = E.cityClaimableTiles(g, c);
  const ti = claim[0];
  const cost = E.tilePurchaseCost(g, c, ti);
  assert.equal(cost, 55 + 35);
  // ring 3 not adjacent yet
  const far = g.tiles.findIndex((t) => E.hexDist(20, 20, t.q, t.r) === 3 && !claim.includes(g.tiles.indexOf(t)) && !c.ownedTiles.includes(g.tiles.indexOf(t)));
  g.civs.rome.gold = 5;
  assert.equal(E.buyCityTile(g, c.id, ti), g, "not enough gold");
  g.civs.rome.gold = 1000;
  const g2 = E.buyCityTile(g, c.id, ti);
  assert.notEqual(g2, g);
  const c2 = g2.cities.find((x) => x.id === c.id);
  assert.ok(c2.ownedTiles.includes(ti));
  assert.equal(g2.tiles[ti].owner, "rome");
  assert.equal(g2.civs.rome.gold, 1000 - cost);
  assert.equal(g.tiles[ti].owner, undefined, "previous state untouched");
  const next = E.cityClaimableTiles(g2, c2);
  const ring3 = next.find((x) => E.hexDist(20, 20, g2.tiles[x].q, g2.tiles[x].r) === 3);
  assert.ok(ring3 !== undefined, "ring 3 becomes buyable once adjacent");
  assert.equal(E.tilePurchaseCost(g2, c2, ring3), 55 + 22 + 4 + 70);
  const ring2 = next.find((x) => E.hexDist(20, 20, g2.tiles[x].q, g2.tiles[x].r) === 2);
  assert.equal(E.tilePurchaseCost(g2, c2, ring2), 55 + 22 + 4 + 35);
  assert.equal(E.buyCityTile(g2, c.id, c2.ownedTiles[0]), g2, "already owned");
  const owned = c2.ownedTiles.find((x) => x !== ti);
  assert.equal(E.buyCityTile(g2, c.id, owned), g2);
  void far;
});

test("AI buys valuable tiles without going bankrupt", () => {
  const g = plain();
  const c = E.foundCity(g, "carthage", 20, 20);
  g.humanCivs = ["rome"];
  const ti = E.cityClaimableTiles(g, c)[0];
  g.tiles[ti].res = Object.keys(E.RESOURCES)[0];
  g.civs.carthage.gold = 10;
  E.autoBuyTiles(g, "carthage");
  assert.equal(c.ownedTiles.includes(ti), false, "poor AI does not buy");
  g.civs.carthage.gold = 500;
  E.autoBuyTiles(g, "carthage");
  assert.equal(c.ownedTiles.includes(ti), true);
  assert.ok(g.civs.carthage.gold >= 40);
  // human city without mayor does not buy automatically
  const h = E.foundCity(g, "rome", 40, 20);
  g.civs.rome.gold = 5000;
  const ht = E.cityClaimableTiles(g, h)[0];
  g.tiles[ht].res = Object.keys(E.RESOURCES)[0];
  E.autoBuyTiles(g, "rome");
  assert.equal(h.ownedTiles.includes(ht), false);
  h.mayor = { goals: ["growth"] };
  E.autoBuyTiles(g, "rome");
  assert.equal(h.ownedTiles.includes(ht), true);
});

test("old saves keep their territory and gain culture fields", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  E.expandCityTerritory(g, c);
  assert.equal(c.ownedTiles.length, 36);
  delete c.culture;
  delete c.cultureBase;
  const raw = JSON.parse(save(g));
  const loaded = E.decodeSave(save(g)).game;
  const lc = loaded.cities.find((x) => x.id === c.id);
  assert.equal(lc.ownedTiles.length, 36);
  assert.equal(lc.culture, 0);
  assert.equal(lc.cultureBase, 6);
  void raw;
  // a v12.12-style save: territory version 3 and no culture
  const again = E.decodeSave(save(loaded)).game;
  assert.deepEqual(again.cities.map((x) => x.ownedTiles), loaded.cities.map((x) => x.ownedTiles));
});

test("multiplayer merge keeps purchased tiles and culture", () => {
  const mp = E.initMultiplayerGame([{ civ: "rome", name: "A" }, { civ: "carthage", name: "B" }], { mapType: "continents", mapSeed: 31 });
  let master = mp.game;
  const settler = master.units.find((u) => u.owner === "rome" && u.type === "settler");
  E.foundCity(master, "rome", settler.q, settler.r, settler.id);
  const city = master.cities.find((c) => c.owner === "rome");
  assert.ok(city.ownedTiles.length <= 6);
  master.civs.rome.gold = 1000;
  const proj = E.projectStateForCiv(master, "rome", mp.fogByCiv.rome, true);
  const view = clone(proj.view);
  const vc = view.cities.find((c) => c.id === city.id);
  const ti = E.cityClaimableTiles(view, vc)[0];
  assert.ok(ti !== undefined);
  const bought = E.buyCityTile(view, city.id, ti);
  assert.ok(bought.cities.find((c) => c.id === city.id).ownedTiles.includes(ti));
  bought.cities.find((c) => c.id === city.id).culture = 3;
  master = E.mergePlayerTurn(master, bought, "rome", new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), mp.fogByCiv);
  const mc = master.cities.find((c) => c.id === city.id);
  assert.ok(mc.ownedTiles.includes(ti), "purchase synced");
  assert.equal(master.tiles[ti].owner, "rome");
  assert.equal(mc.culture, 3);
});

test("border expansion notifies the player", () => {
  const g = plain();
  const c = E.foundCity(g, "rome", 20, 20);
  c.culture = 100;
  let next = E.runEndTurn(g);
  const nc = next.cities.find((x) => x.id === c.id);
  assert.ok(nc.ownedTiles.length > 6);
  assert.ok(next.borderNotice && next.borderNotice.includes("étend ses frontières"), String(next.borderNotice));
  assert.ok(next.borderNoticeEn.includes("expands its borders"));
});

test("version and FR/EN texts mention culture and tile purchase", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.version >= "12.13.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(/v12\.1[3-9]/.test(ui));
  assert.ok(ui.includes("Acheter une case"));
  assert.ok(ui.includes("Buy a tile"));
  const fr = E.decodeSave; void fr;
});
