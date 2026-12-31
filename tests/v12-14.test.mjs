import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });

test("Atlantis has 6 connected land tiles with strong resources on every map and size", () => {
  for (const mapType of ["mediterranean", "continents", "pangaea", "earth", "archipelago"]) {
    for (const mapSize of ["normal", "small", "tiny"]) {
      const g = E.initGame("rome", "caesar", undefined, { mapType, mapSeed: 7, mapSize });
      const atl = E.getAtlantisTiles(g);
      assert.equal(atl.length, 6, mapType + " " + mapSize);
      const set = new Set(atl.map(([q, r]) => r * g.w + q));
      const seen = new Set([set.values().next().value]);
      const queue = [...seen];
      while (queue.length) {
        const i = queue.pop();
        const t = g.tiles[i];
        for (const [nq, nr] of E.neighbors(t.q, t.r)) {
          const j = nr * g.w + nq;
          if (set.has(j) && !seen.has(j)) { seen.add(j); queue.push(j); }
        }
      }
      assert.equal(seen.size, 6, "connected " + mapType);
      for (const [q, r] of atl) {
        const t = g.tiles[r * g.w + q];
        assert.ok(!E.TERRAINS[t.terrain].water);
        assert.ok(t.res, "resource");
        assert.equal(t.atlantis, true);
        const y = E.tileYields(t);
        assert.ok(y[0] + y[1] + y[2] + y[3] >= 7, "high yields " + y);
        for (const [nq, nr] of E.neighbors(q, r)) {
          if (nq < 0 || nr < 0 || nq >= g.w || nr >= g.h) continue;
          const n = g.tiles[nr * g.w + nq];
          if (!set.has(nr * g.w + nq)) assert.equal(n.terrain, "ocean", "deep ocean around");
        }
      }
      const pois = atl.map(([q, r]) => g.tiles[r * g.w + q].poi);
      assert.equal(pois.filter((p) => p === "atlantis").length, 1);
      assert.equal(pois.filter((p) => p === "ruin").length, 3);
    }
  }
});

test("old 4-tile Atlantis saves upgrade to 6 tiles", () => {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 5, mapSize: "normal" });
  const atl = [...g.atlantisTiles];
  const removed = atl.slice(4);
  for (const [q, r] of removed) {
    const t = g.tiles[r * g.w + q];
    t.terrain = "ocean"; delete t.res; delete t.atlantis; delete t.poi;
  }
  g.atlantisTiles = atl.slice(0, 4);
  for (const [q, r] of g.atlantisTiles) delete g.tiles[r * g.w + q].atlantis;
  const loaded = E.decodeSave(save(g)).game;
  assert.equal(loaded.atlantisTiles.length, 6);
  for (const [q, r] of loaded.atlantisTiles) {
    const t = loaded.tiles[r * loaded.w + q];
    assert.equal(t.atlantis, true);
    assert.ok(t.res);
    assert.ok(!E.TERRAINS[t.terrain].water);
  }
});

function eraGame() {
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 11, mapSize: "normal" });
  g.humanCivs = ["rome"];
  return g;
}

test("barbarians are present in era 1 and disperse when the first civ enters era 2", () => {
  let g = eraGame();
  assert.ok(g.units.filter((u) => u.owner === "barbarian").length > 0);
  assert.equal(E.worldEra(g), 1);
  for (let i = 0; i < 30; i++) g = E.runEndTurn(g);
  assert.equal(E.worldEra(g), 1);
  assert.ok(g.units.filter((u) => u.owner === "barbarian").length >= 8, "era 1 pressure");
  // Rebels join Barbarians independently of the cap; a Dark Age raises the cap.
  const barbarianLimit = E.isDarkAge(g) ? E.ERA1_DARK_AGE_BARB_CAP : E.EARLY_BARB_CAP;
  assert.ok(g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom).length <= barbarianLimit, "era 1 early cap");
  const era2 = E.TECHS.filter((t) => t.era === 1).map((t) => t.id);
  assert.ok(era2.length >= 12);
  const leader = Object.keys(g.civs).find((c) => g.civs[c].alive && c !== "vandals");
  g.civs[leader].techs = [...new Set([...g.civs[leader].techs, ...era2.slice(0, 12)])];
  assert.equal(E.getCivEra(g.civs[leader]), 2);
  g = E.runEndTurn(g);
  assert.equal(g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom).length, 0);
  assert.equal(g.tiles.filter((t) => t.poi === "barb_camp").length, 0);
  assert.ok((g.borderNotice ?? "").includes("dispersent") || g.log.some((l) => l.includes("dispersent")));
  for (let i = 0; i < 20; i++) g = E.runEndTurn(g);
  assert.equal(g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom).length, 0);
});

test("a Dark Age after era 1 does not bring barbarians back", () => {
  let g = eraGame();
  const era1 = E.TECHS.filter((t) => t.era === 1).map((t) => t.id);
  g.civs.rome.techs = [...new Set([...g.civs.rome.techs, ...era1.slice(0, 12)])];
  g = E.runEndTurn(g);
  g.darkAge = { era: 2, triggered: [], nextTurn: g.turn, remaining: 0, activeEra: 2, cooldownUntil: 0, notice: null };
  let saw = false;
  for (let i = 0; i < 25; i++) {
    g = E.runEndTurn(g);
    if (E.isDarkAge(g)) saw = true;
    assert.equal(g.units.filter((u) => u.owner === "barbarian" && !u.rebelFrom).length, 0, "turn " + g.turn);
  }
  assert.equal(saw, true, "dark age happened");
});

test("barbarians capture an unescorted settler but not an escorted one", () => {
  const g = eraGame();
  g.turn = 12;
  const barb = g.units.find((u) => u.owner === "barbarian");
  assert.ok(barb);
  const spot = E.neighbors(barb.q, barb.r).find(([q, r]) => {
    const t = g.tiles[r * g.w + q];
    return t && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable && !g.units.some((u) => u.q === q && u.r === r) && !g.cities.some((c) => c.q === q && c.r === r);
  });
  assert.ok(spot);
  const settler = E.createUnit("settler", "rome", spot[0], spot[1], g.civs.rome);
  g.units.push(settler);
  const next = E.runEndTurn(g);
  assert.equal(next.units.some((u) => u.id === settler.id), false, "unescorted settler captured");
  assert.ok(next.log.some((l) => l.includes("capturent")) || (next.borderNotice ?? "").includes("capturent"), JSON.stringify(next.log.slice(0,5)));

  const g2 = eraGame();
  g2.turn = 12;
  const b2 = g2.units.find((u) => u.owner === "barbarian");
  const spot2 = E.neighbors(b2.q, b2.r).find(([q, r]) => {
    const t = g2.tiles[r * g2.w + q];
    return t && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable && !g2.units.some((u) => u.q === q && u.r === r) && !g2.cities.some((c) => c.q === q && c.r === r);
  });
  const s2 = E.createUnit("settler", "rome", spot2[0], spot2[1], g2.civs.rome);
  const guardSpot = E.neighbors(spot2[0], spot2[1]).find(([q, r]) => {
    const t = g2.tiles[r * g2.w + q];
    return t && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable && !g2.units.some((u) => u.q === q && u.r === r) && !(q === b2.q && r === b2.r);
  });
  g2.units.push(s2, E.createUnit("warrior", "rome", guardSpot[0], guardSpot[1], g2.civs.rome));
  const n2 = E.runEndTurn(g2);
  assert.equal(n2.units.some((u) => u.id === s2.id), true, "escorted settler survives capture");
});

test("version 12.14", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.version >= "12.14.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(/v12\.(?:1[4-9]|2\d)/.test(ui));
});
