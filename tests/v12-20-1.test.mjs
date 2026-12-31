import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const TYPES = ["mediterranean", "continents", "pangaea", "earth", "archipelago"];
const SIZES = ["tiny", "small", "normal"];
const SEEDS = [17, 753, 4242];

function checkStarts(g, label) {
  E.syncMapState(g);
  assert.equal(g.victory, null, label + " victory at start");
  const starts = [];
  const atl = new Set(E.getAtlantisTiles(g).map(([q, r]) => r * g.w + q));
  for (const cid of g.activeCivs) {
    assert.equal(g.civs[cid].alive, true, label + " alive " + cid);
    const u = g.units.find((x) => x.owner === cid && x.type === "settler");
    assert.ok(u, label + " settler " + cid);
    const i = u.r * g.w + u.q, t = g.tiles[i];
    assert.ok(t && !atl.has(i) && !t.naturalWonder && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable, label + " valid land " + cid);
    assert.ok(E.neighbors(u.q, u.r).some(([q, r]) => {
      const n = g.tiles[r * g.w + q];
      return n && !atl.has(r * g.w + q) && !E.TERRAINS[n.terrain].water && !E.TERRAINS[n.terrain].impassable;
    }), label + " connected land " + cid);
    assert.ok(!t.poi, label + " start free of POI " + cid + " " + t.poi);
    starts.push(u);
  }
  for (let i = 0; i < starts.length; i++) for (let j = i + 1; j < starts.length; j++) {
    const d = E.hexDist(starts[i].q, starts[i].r, starts[j].q, starts[j].r);
    assert.ok(d >= E.MIN_CITY_DISTANCE, label + " distance " + starts[i].owner + "/" + starts[j].owner + " = " + d);
  }
  // Chaque colon peut fonder sa capitale sur sa case de départ.
  const copy = structuredClone(g);
  for (const u of starts) {
    const original = copy.playerCiv;
    copy.playerCiv = u.owner;
    assert.ok(E.canFoundAt(copy, u.q, u.r), label + " can found " + u.owner);
    E.foundCity(copy, u.owner, u.q, u.r, u.id);
    copy.playerCiv = original;
  }
  return starts;
}

test("v12.20.1: 2 to 10 civs are allowed on every map size", () => {
  for (const size of SIZES) {
    for (let n = 2; n <= 10; n++) assert.equal(E.clampCivCount(n, size), n);
    assert.equal(E.clampCivCount(undefined, size), 6);
    assert.equal(E.clampCivCount(1, size), 2);
    assert.equal(E.clampCivCount(11, size), 10);
    assert.equal(E.clampCivCount(2, size, 4), 4);
  }
  assert.equal(E.isContestedMap(6, "tiny"), false);
  assert.equal(E.isContestedMap(7, "tiny"), true);
  assert.equal(E.isContestedMap(8, "small"), false);
  assert.equal(E.isContestedMap(9, "small"), true);
  assert.equal(E.isContestedMap(10, "normal"), false);
});

for (const mapType of TYPES) for (const mapSize of SIZES) {
  test("v12.20.1: placement matrix " + mapType + " / " + mapSize + " / 2..10 civs", () => {
    let count = 0;
    for (let civCount = 2; civCount <= 10; civCount++) for (const mapSeed of SEEDS) {
      const label = mapType + "/" + mapSize + "/" + civCount + "/" + mapSeed;
      const presets = mapType === "continents" ? E.HANDCRAFTED_MAPS : null;
      const mapPresetId = presets ? presets[count % presets.length].id : undefined;
      let g = E.initGame("babylon", "hammurabi", undefined, { mapType, mapSize, civCount, mapSeed, mapPresetId });
      assert.equal(g.activeCivs.length, civCount, label);
      assert.ok(g.activeCivs.includes("babylon"), label);
      const starts = checkStarts(g, label);
      const active = [...g.activeCivs];
      g.humanCivs = [];
      g = E.runEndTurn(g);
      assert.equal(g.victory, null, label + " victory after first turn");
      for (const cid of active) assert.equal(g.civs[cid].alive, true, label + " alive after first turn " + cid);
      if (mapType === "mediterranean" && mapSize === "normal") {
        for (const u of starts) assert.deepEqual([u.q, u.r], E.CIVS[u.owner].start, label + " historical start");
      }
      count++;
    }
    assert.equal(count, 27);
  });
}

test("v12.20.1: invalid or colliding starts move only to the nearest free valid tile", () => {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSize: "tiny", civCount: 10, mapSeed: 753 });
  E.syncMapState(g);
  const starts = { ...Object.fromEntries(g.units.filter((u) => u.type === "settler").map((u) => [u.owner, [u.q, u.r]])) };
  const [a, b, c] = g.activeCivs;
  starts[b] = [...starts[a]];
  const water = g.tiles.find((t) => E.TERRAINS[t.terrain].water);
  starts[c] = [water.q, water.r];
  const terrain = g.tiles.map((t) => t.terrain);
  const fixed = E.ensureViableStarts(g.tiles, starts, g.activeCivs, E.getAtlantisTiles(g));
  assert.deepEqual(fixed[a], starts[a]);
  for (const cid of g.activeCivs) if (cid !== b && cid !== c) assert.deepEqual(fixed[cid], starts[cid], "valid start unchanged");
  assert.deepEqual(g.tiles.map((t) => t.terrain), terrain, "no extra land");
  for (const cid of [b, c]) {
    const t = g.tiles[fixed[cid][1] * g.w + fixed[cid][0]];
    assert.ok(!E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable);
    for (const o of g.activeCivs) if (o !== cid) assert.ok(E.hexDist(...fixed[cid], ...fixed[o]) >= E.MIN_CITY_DISTANCE);
  }
});

test("v12.20.1: contested maps only slightly reduce early barbarians", () => {
  for (const mapType of TYPES) {
    const g = E.initGame("rome", "caesar", undefined, { mapType, mapSize: "tiny", civCount: 10, mapSeed: 101, difficulty: "emperor" });
    const camps = g.tiles.filter((t) => t.poi === "barb_camp").length;
    assert.ok(camps > 0, mapType + " keeps barbarian camps");
    g.humanCivs = [];
    E.trimEarlyBarbarians(g);
    const limit = Math.round(E.scaledCount(E.EARLY_BARB_CAP, 3) * 0.8);
    assert.ok(g.units.filter((u) => u.owner === "barbarian").length <= limit, mapType + " early barbarian cap");
  }
  assert.equal(E.crowdedBarbFactor(6, "tiny"), 1);
  assert.equal(E.crowdedBarbFactor(10, "normal"), 1);
  assert.equal(E.crowdedBarbFactor(7, "tiny"), 0.9);
  assert.equal(E.crowdedBarbFactor(10, "tiny"), 0.8);
  assert.equal(E.crowdedBarbFactor(10, "small"), 0.9);
});

test("v12.20.1: multiplayer starts all 10 civs on tiny and small maps", () => {
  for (const mapSize of SIZES) {
    const { game } = E.initMultiplayerGame([{ civ: "macedon", name: "A" }, { civ: "scythia", name: "B" }], { mapType: "archipelago", mapSize, civCount: 10, mapSeed: 555 });
    assert.equal(game.activeCivs.length, 10);
    checkStarts(game, "multiplayer/" + mapSize);
  }
});

test("v12.20.1: version and bilingual contested-map hints", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.version, "12.20.1");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(ui.includes("v12.20.1"));
  for (const id of ["civ-count-hint", "hotseat-civ-count-hint", "lobby-civ-count-hint"]) assert.ok(ui.includes(id), id);
  assert.ok(ui.includes("Carte très disputée"));
  assert.ok(ui.includes("Highly contested map"));
});
