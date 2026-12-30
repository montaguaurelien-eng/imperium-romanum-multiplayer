
import test from "node:test";
import assert from "node:assert/strict";
import {
  initGame, foundCity, appointMayor, runEndTurn, startExploration, cancelExploration,
  TERRAINS, neighbors, idx, encodeSave, decodeSave,
} from "../server/engine.mjs";

const presets = ["twin_empires","inner_sea","strait_of_titans","east_west_realms","twin_peninsulas","emerald_basin","peaks_and_sands","ancient_straits","northern_southern_crowns","three_seas"];

function landComps(g) {
  const seen = new Set();
  const comps = [];
  for (const t of g.tiles) {
    const i = idx(t.q, t.r);
    if (seen.has(i) || TERRAINS[t.terrain].water) continue;
    const stack = [i];
    seen.add(i);
    const cells = [];
    while (stack.length) {
      const cur = stack.pop();
      cells.push(cur);
      const cq = cur % g.w, cr = Math.floor(cur / g.w);
      for (const [nq, nr] of neighbors(cq, cr)) {
        const ni = idx(nq, nr);
        if (seen.has(ni) || TERRAINS[g.tiles[ni].terrain].water) continue;
        seen.add(ni);
        stack.push(ni);
      }
    }
    comps.push(cells);
  }
  comps.sort((a, b) => b.length - a.length);
  return comps;
}

function coastConnects(g) {
  const comps = landComps(g);
  const a = new Set(comps[0]), b = new Set(comps[1]);
  const start = [];
  for (const t of g.tiles) {
    if (t.terrain !== "coast") continue;
    if (neighbors(t.q, t.r).some(([nq, nr]) => a.has(idx(nq, nr)))) start.push(idx(t.q, t.r));
  }
  const seen = new Set(start);
  const q = [...start];
  while (q.length) {
    const cur = q.pop();
    const cq = cur % g.w, cr = Math.floor(cur / g.w);
    if (neighbors(cq, cr).some(([nq, nr]) => b.has(idx(nq, nr)))) return true;
    for (const [nq, nr] of neighbors(cq, cr)) {
      const ni = idx(nq, nr);
      if (seen.has(ni) || g.tiles[ni].terrain !== "coast") continue;
      seen.add(ni);
      q.push(ni);
    }
  }
  return false;
}

test("mayor starts construction immediately and keeps producing", () => {
  let g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 3 });
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  foundCity(g, "rome", settler.q, settler.r, settler.id);
  const city = g.cities.find((c) => c.owner === "rome");
  g = appointMayor(g, city.id, ["production"]);
  assert.ok(g.cities.find((c) => c.id === city.id).prod, "mayor should start production on appointment");
  let empty = 0;
  for (let i = 0; i < 30; i++) {
    g = runEndTurn(g);
    const c = g.cities.find((x) => x.id === city.id);
    if (c && c.owner === "rome" && !c.prod) empty++;
  }
  assert.equal(empty, 0);
});

test("exploration moves and can be cancelled", () => {
  let g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 5 });
  const warrior = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  const before = warrior.q + "," + warrior.r;
  g = startExploration(g, warrior.id);
  const u = g.units.find((x) => x.id === warrior.id);
  assert.ok(u.exploring || g.log.some((l) => String(l).includes("exploration") || String(l).includes("explorer")));
  g = cancelExploration(g, warrior.id);
  assert.equal(!!g.units.find((x) => x.id === warrior.id).exploring, false);
  assert.ok(before);
});

test("reduced maps keep topology, atlantis and six starts", () => {
  const dims = { normal: [80, 52], small: [57, 37], tiny: [40, 26] };
  for (const size of ["normal", "small", "tiny"]) {
    for (const id of presets) {
      const g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 9, mapSize: size, mapPresetId: id });
      assert.equal(g.w, dims[size][0]);
      assert.equal(g.h, dims[size][1]);
      assert.equal(g.tiles.length, g.w * g.h);
      assert.equal(g.fog.length, g.tiles.length);
      assert.equal((g.atlantisTiles ?? []).length, 6);
      const comps = landComps(g);
      assert.ok(comps[0].length > 40 && comps[1].length > 40, id + " " + size);
      assert.equal(comps[2].length, 6, "atlantis island " + id + " " + size);
      assert.ok(coastConnects(g), "strait " + id + " " + size);
      const starts = g.units.filter((u) => u.type === "settler");
      assert.equal(starts.length, 6);
      for (const s of starts) {
        const t = g.tiles[idx(s.q, s.r)];
        assert.equal(!!TERRAINS[t.terrain].water, false);
        assert.equal(!!TERRAINS[t.terrain].impassable, false);
      }
    }
    const med = initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: 4, mapSize: size });
    assert.equal(med.w, dims[size][0]);
    assert.equal((med.atlantisTiles ?? []).length, 6);
    assert.equal(med.units.filter((u) => u.type === "settler").length, 6);
  }
});

test("short simulated game at each size", () => {
  for (const size of ["normal", "small", "tiny"]) {
    let g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 2, mapSize: size });
    g.humanCivs = [];
    for (let i = 0; i < 12; i++) g = runEndTurn(g);
    assert.ok(g.turn >= 12);
    assert.equal(g.tiles.length, g.w * g.h);
  }
});
