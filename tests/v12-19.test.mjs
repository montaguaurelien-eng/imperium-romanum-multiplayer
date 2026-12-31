import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });

test("v12.19: world maps wrap east-west while Mediterranean and old saves do not", () => {
  for (const mapType of ["continents", "pangaea", "earth", "archipelago"]) {
    const g = E.initGame("rome", "caesar", undefined, { mapType, mapSeed: 17, mapSize: "small" });
    assert.equal(g.wrapX, true, mapType + " should wrap east-west");
    assert.equal(g.circumnavigation, null);
  }
  const med = E.initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: 17 });
  assert.equal(med.wrapX, false, "mediterranean must stay bounded");

  // Old save without wrapX stays false after decodeSave + migration
  const old = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 17 });
  delete old.wrapX;
  const loaded = E.decodeSave(save(old)).game;
  assert.equal(loaded.wrapX, false, "old save without wrapX must remain false");
});

test("v12.19: hex neighbors, distance, radius, and camera wrap cleanly across seam on all sizes", () => {
  for (const mapSize of ["normal", "small", "tiny"]) {
    const g = E.initGame("rome", "caesar", undefined, { mapType: "pangaea", mapSeed: 21, mapSize });
    E.syncMapState(g);
    const W = g.w;
    for (const r of [4, 5, 10, 11]) {
      const nRight = E.neighbors(W - 1, r);
      const nLeft = E.neighbors(0, r);
      assert.ok(nRight.some(([nq, nr]) => nq === 0 && nr === r), `size=${mapSize} r=${r} right edge links to q=0`);
      assert.ok(nLeft.some(([nq, nr]) => nq === W - 1 && nr === r), `size=${mapSize} r=${r} left edge links to q=W-1`);
      assert.equal(E.hexDist(0, r, W - 1, r), 1, `size=${mapSize} r=${r} wrapped distance is 1`);
      // Mutual neighbor symmetry across seam
      for (const [nq, nr] of nRight) {
        assert.ok(E.neighbors(nq, nr).some(([bq, br]) => bq === W - 1 && br === r), "symmetry across seam");
      }
    }
    const camWrapped = E.safeCamera({ x: -50, y: 100, zoom: 1 }, true);
    assert.ok(camWrapped.x > 0 && camWrapped.x < E.worldWidthPx(W), "camera wraps horizontally");
    assert.equal(E.hexDist(0, 6, W - 1, 6, false, W), W - 1, "non-wrapping distance stays flat");
  }
});

test("v12.19: pathfinding, fog, and city territory cross the east-west seam", () => {
  const g = E.initGame("carthage", "hannibal", undefined, { mapType: "archipelago", mapSeed: 9, mapSize: "tiny" });
  E.syncMapState(g);
  const W = g.w;
  const r = 10;
  // Clear a plains strip across the seam
  for (const q of [W - 2, W - 1, 0, 1]) {
    const t = g.tiles[E.idx(q, r)];
    t.terrain = "plains";
    delete t.poi;
    g.fog[E.idx(q, r)] = 2;
  }
  const u = g.units.find((x) => x.owner === "carthage" && x.type === "warrior");
  u.q = W - 1; u.r = r; u.moves = 3; u.maxMoves = 3;
  // Remove any blocking units on those tiles
  g.units = g.units.filter((x) => x.id === u.id || !(x.r === r && [W - 2, W - 1, 0, 1].includes(x.q)));
  const path = E.findUnitPath(g, u, 0, r);
  assert.ok(path && path.length === 1 && path[0][0] === 0 && path[0][1] === r, "1-step path across seam");
  const longPath = E.findLongPath(g, u, 1, r);
  assert.ok(longPath && longPath.length === 2, "2-step long path across seam");

  // Fog wraps across seam
  g.fog.fill(0);
  g.fog = E.recomputeFog(g);
  assert.equal(g.fog[E.idx(0, r)], 2, "fog visible across seam");
  assert.equal(g.fog[E.idx(1, r)], 2, "fog visible 2 tiles across seam");
});

test("v12.19: Premier tour du monde triggers once for first civ, grants bonuses, and is disabled on Mediterranean", () => {
  // 1. Disabled on Mediterranean
  const med = E.initGame("carthage", "hannibal", undefined, { mapType: "mediterranean", mapSeed: 5, mapSize: "tiny" });
  E.syncMapState(med);
  const mw = med.units.find((u) => u.owner === "carthage");
  for (let i = 0; i < med.w + 5; i++) E.recordUnitMove(med, mw, i % med.w, (i + 1) % med.w);
  assert.equal(med.circumnavigation ?? null, null, "no circumnavigation on non-wrapping map");

  // 2. Active on wrapping map
  const g = E.initGame("carthage", "hannibal", undefined, { mapType: "earth", mapSeed: 5, mapSize: "tiny" });
  E.syncMapState(g);
  const W = g.w;
  const r = 12;
  for (let q = 0; q < W; q++) {
    g.tiles[E.idx(q, r)].terrain = "coast";
    delete g.tiles[E.idx(q, r)].poi;
  }
  const ship = E.createUnit("galley", "carthage", 0, r, g.civs.carthage, undefined, g);
  g.units.push(ship);
  const baseMov = ship.maxMoves;
  const goldBefore = g.civs.carthage.gold;
  const sciBefore = g.civs.carthage.techProgress;
  const scoreBefore = E.computeScore(g, "carthage").total;

  // Oscillate east then west: must NOT trigger
  for (let i = 0; i < W; i++) {
    E.recordUnitMove(g, ship, 0, 1);
    E.recordUnitMove(g, ship, 1, 0);
  }
  assert.equal(ship.circNavNet, 0);
  assert.equal(g.circumnavigation, null);

  // Sail all the way east across every column
  for (let step = 0; step < W; step++) {
    const fromQ = step % W;
    const toQ = (step + 1) % W;
    ship.q = toQ;
    E.recordUnitMove(g, ship, fromQ, toQ);
  }
  assert.ok(g.circumnavigation, "circumnavigation awarded");
  assert.equal(g.circumnavigation.civ, "carthage");
  assert.equal(ship.maxMoves, baseMov + 1, "existing ship gets +1 MOV");
  const newShip = E.createUnit("galley", "carthage", 2, r, g.civs.carthage, undefined, g);
  assert.equal(newShip.maxMoves, baseMov + 1, "newly built ship gets +1 MOV");
  const expected = E.circumnavigationBonuses(g.circumnavigation.era);
  assert.equal(g.civs.carthage.gold, goldBefore + expected.gold, "era-scaled gold bonus");
  assert.equal(g.civs.carthage.techProgress, sciBefore + expected.sci, "era-scaled science bonus");
  const scoreAfter = E.computeScore(g, "carthage");
  assert.equal(scoreAfter.circumnavigation, E.CIRCUMNAV_SCORE_BONUS);
  assert.ok(scoreAfter.total >= scoreBefore + E.CIRCUMNAV_SCORE_BONUS, "score includes +40 circumnavigation bonus");
  assert.ok(g.discovery?.title?.includes("Premier tour du monde"));
  assert.ok(g.discovery?.titleEn?.includes("First Circumnavigation"));

  // Second civ completing a full loop does NOT overwrite the first
  const otherShip = E.createUnit("galley", "rome", 0, r, g.civs.rome, undefined, g);
  g.units.push(otherShip);
  for (let step = 0; step < W; step++) E.recordUnitMove(g, otherShip, step % W, (step + 1) % W);
  assert.equal(g.circumnavigation.civ, "carthage", "only first civ keeps title");
});

test("v12.19: Pericles has zero science bonus (+1 Gold/city, +1 Culture in capital) so Greece has at most 1 starting science bonus", () => {
  const g = E.initGame("greece", "pericles", undefined, { mapType: "continents", mapSeed: 11 });
  const s = g.units.find((u) => u.owner === "greece" && u.type === "settler");
  const c = E.foundCity(g, "greece", s.q, s.r, s.id);
  const withPericles = E.cityYields(c, g.tiles, g.civs.greece);
  const without = E.cityYields(c, g.tiles, { ...g.civs.greece, leaderId: "alexander" });
  assert.equal(withPericles.sci - without.sci, 0, "Pericles adds 0 science");
  assert.equal(withPericles.gold - without.gold, 1, "Pericles adds +1 gold per city");

  const cultPericles = E.cityCulturePerTurn(c, g.tiles, g);
  const gAlex = { ...g, civs: { ...g.civs, greece: { ...g.civs.greece, leaderId: "alexander" } } };
  const cultAlex = E.cityCulturePerTurn(c, g.tiles, gAlex);
  assert.equal(cultPericles - cultAlex, 1, "Pericles adds +1 culture in capital");

  // Confirm Greece founding story still has exactly 1 scientific option across all steps
  const sciChoices = E.FOUNDING.greece.q.flatMap((q) => q.a).filter((a) => (a.effects.sci ?? 0) > 0 || (a.effects.sciPct ?? 0) > 0);
  assert.equal(sciChoices.length, 1, "at most 1 scientific starting bonus in Greece founding story");
});

test("v12.19: version, FR/EN rules, and Earth Pacific seam", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.version, "12.20.1");
  assert.ok(fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8").includes("v12.20"));
  const frRules = E.ruleParagraphs("atlantis").join(" ") + " " + E.ruleParagraphs("scores").join(" ");
  assert.ok(frRules.includes("Cartes rondes") && frRules.includes("Premier tour du monde"));
  const earth = E.initGame("rome", "caesar", undefined, { mapType: "earth", mapSeed: 12, mapSize: "normal" });
  // Check Pacific seam around equator is open water
  const eq = Math.floor(earth.h * 0.55);
  assert.ok(E.TERRAINS[earth.tiles[E.idx(0, eq)].terrain].water, "Earth q=0 equator is Pacific water");
  assert.ok(E.TERRAINS[earth.tiles[E.idx(earth.w - 1, eq)].terrain].water, "Earth q=W-1 equator is Pacific water");
});
