import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const NEW_CIVS = ["macedon", "babylon", "iberia", "scythia"];

test("v12.20: 10 playable civs + vandals, full data parity for the 4 new civs", () => {
  assert.equal(E.CIV_IDS.length, 10);
  assert.equal(E.ALL_CIVS.length, 11);
  assert.ok(!E.CIV_IDS.includes("vandals"));
  for (const cid of NEW_CIVS) {
    const c = E.CIVS[cid];
    assert.ok(c, cid + " exists in CIVS");
    assert.ok(c.name && c.color && c.accent && c.personality && c.uniqueUnit && c.uniqueBldg, cid + " core metadata");
    assert.equal(c.leaders.length, 2, cid + " has 2 leaders");
    assert.ok(c.cities.length >= 10, cid + " has >= 10 city names");
    const ubs = Object.values(E.CIV_UNIQUE_BUILDINGS_V1218).filter((b) => b.civ === cid);
    assert.equal(ubs.length, 16, cid + " has 16 unique buildings");
    for (const era of [1, 2, 3, 4]) {
      assert.equal(ubs.filter((b) => b.era === era).length, 4, cid + " era " + era + " has 4 UBs");
    }
    const uus = Object.values(E.UNITS).filter((u) => u.civ === cid);
    assert.equal(uus.length, 4, cid + " has 4 unique units");
    for (const era of [1, 2, 3, 4]) {
      assert.equal(uus.filter((u) => u.era === era).length, 1, cid + " era " + era + " has 1 UU");
    }
    const f = E.FOUNDING[cid];
    assert.ok(f && f.q.length === 3 && f.q.every((step) => step.a.length === 3), cid + " founding story");
    assert.equal(E.CATASTROPHES.filter((cat) => cat.civ === cid).length, 4, cid + " has 4 catastrophes");
    const nws = Object.values(E.BUILDINGS).filter((b) => b.wonder && b.civ === cid);
    assert.equal(nws.length, 8, cid + " has 8 national wonders");
    const gps = [1, 2, 3, 4].map((i) => E.GREAT_PEOPLE["gp_" + cid + "_" + i]).filter(Boolean);
    assert.equal(gps.length, 4, cid + " has 4 Great People");
  }
  const babSciOpts = E.FOUNDING.babylon.q.flatMap((step) => step.a).filter((o) => Object.keys(o.effects || {}).some((k) => /sci/i.test(k)));
  assert.ok(babSciOpts.length <= 1, "Babylon founding offers at most 1 science bonus");
});

test("v12.20: Mediterranean historical starts for all 10 civs are on land and distinct", () => {
  const g = E.initGame("macedon", "alex_macedon", undefined, { mapType: "mediterranean", mapSize: "normal", civCount: 10, mapSeed: 753 });
  assert.equal(g.activeCivs.length, 10);
  const coords = [];
  for (const cid of E.CIV_IDS) {
    assert.equal(g.civs[cid].alive, true, cid + " alive");
    const setter = g.units.find((u) => u.owner === cid && u.type === "settler");
    assert.ok(setter, cid + " has settler");
    const tile = g.tiles[setter.r * g.w + setter.q];
    assert.ok(tile && tile.terrain !== "ocean" && tile.terrain !== "coast" && tile.terrain !== "mountains", cid + " starts on walkable land: " + tile?.terrain);
    for (const [oq, or, ocid] of coords) {
      assert.ok(E.hexDist(setter.q, setter.r, oq, or) >= 5, cid + " and " + ocid + " sufficiently separated");
    }
    coords.push([setter.q, setter.r, cid]);
  }
  assert.equal(g.civs.vandals.alive, false, "Vandals not counted as active playable civ");
});

test("v12.20: civ count 2..10 works across all map types and sizes with size caps", () => {
  assert.deepEqual(E.MAX_CIVS_BY_SIZE, { tiny: 6, small: 8, normal: 10 });
  assert.equal(E.clampCivCount(10, "tiny"), 6);
  assert.equal(E.clampCivCount(10, "small"), 8);
  assert.equal(E.clampCivCount(10, "normal"), 10);
  assert.equal(E.clampCivCount(1, "normal"), 2);

  for (const mapType of ["mediterranean", "continents", "pangaea", "earth", "archipelago"]) {
    for (const [mapSize, counts] of [["tiny", [2, 6]], ["small", [2, 8]], ["normal", [2, 6, 10]]]) {
      for (const civCount of counts) {
        const g = E.initGame("babylon", "hammurabi", undefined, { mapType, mapSize, civCount, mapSeed: 4242 + civCount });
        assert.equal(g.activeCivs.length, civCount, mapType + " " + mapSize + " " + civCount);
        assert.ok(g.activeCivs.includes("babylon"), "player civ always included");
        const alivePlayable = E.CIV_IDS.filter((c) => g.civs[c].alive);
        assert.equal(alivePlayable.length, civCount);
        for (const cid of g.activeCivs) {
          const u = g.units.find((x) => x.owner === cid && x.type === "settler");
          assert.ok(u, "settler for " + cid + " on " + mapType + "/" + mapSize + "/" + civCount);
          const t = g.tiles[u.r * g.w + u.q];
          assert.ok(t && t.terrain !== "ocean" && t.terrain !== "coast" && t.terrain !== "mountains", "valid land start for " + cid);
        }
      }
    }
  }
});

test("v12.20: Senate quorum and Trade Victory adapt to 2-civ games", () => {
  const g = E.initGame("iberia", "viriathus", undefined, { mapType: "mediterranean", mapSize: "tiny", civCount: 2, mapSeed: 99 });
  assert.equal(g.activeCivs.length, 2);
  const rival = g.activeCivs.find((c) => c !== "iberia");
  const era12 = [...E.TECHS.filter((t) => t.era === 1).map((t) => t.id), E.TECHS.find((t) => t.era === 2).id];
  g.civs.iberia.techs.push(...era12);
  g.civs[rival].techs.push(...era12);
  g.civs.iberia.diplo[rival].met = true;
  g.civs[rival].diplo.iberia.met = true;
  g.turn = 80;
  E.updateCongress(g);
  assert.equal(g.congress.founded, true, "Senate founds with 2 met civs in a 2-civ game");
  const tv = E.tradeVictoryStatus(g, "iberia");
  assert.equal(tv.partnersNeeded, 1, "Trade victory adapts partnersNeeded to 1 in a 2-civ game");
});

test("v12.20: old 6-civ save migrates cleanly via migrateV1220", () => {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "mediterranean", civCount: 6, mapSeed: 753, requiredCivs: ["rome", "carthage", "gaul", "greece", "egypt", "persia"] });
  for (const cid of NEW_CIVS) delete g.civs[cid];
  delete g.civCount;
  delete g.activeCivs;
  E.migrateV1220(g);
  for (const cid of NEW_CIVS) {
    assert.ok(g.civs[cid], cid + " restored as inactive civ");
    assert.equal(g.civs[cid].alive, false, cid + " remains inactive in old save");
  }
  assert.equal(g.civCount, 6);
  assert.equal(g.activeCivs.length, 6);
});

test("v12.20: multiplayer init preserves all human civs and fills up to civCount", () => {
  const { game } = E.initMultiplayerGame(
    [
      { civ: "macedon", name: "Alex" },
      { civ: "scythia", name: "Tomyris" },
    ],
    { mapType: "continents", mapSize: "normal", civCount: 8, mapSeed: 555 }
  );
  assert.equal(game.activeCivs.length, 8);
  assert.ok(game.activeCivs.includes("macedon"));
  assert.ok(game.activeCivs.includes("scythia"));
});

test("v12.20: version 12.20.0 and UI badge v12.20 + civ-count selectors", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.version, "12.20.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(ui.includes("v12.20"));
  assert.ok(ui.includes('data-testid="civ-count-selector"'));
  assert.ok(ui.includes('data-testid="hotseat-civ-count"'));
  assert.ok(ui.includes('data-testid="lobby-civ-count"'));
});
