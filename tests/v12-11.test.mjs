import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../server/engine.mjs";

const isWater = (t) => t.terrain === "ocean" || t.terrain === "coast";
const KINDS = ["pangaea", "earth", "archipelago"];
const SIZES = ["normal", "small", "tiny"];

function landComponents(g) {
  const atl = new Set(E.getAtlantisTiles(g).map(([q, r]) => r * g.w + q));
  const seen = new Set();
  const out = [];
  for (let i = 0; i < g.tiles.length; i++) {
    const t = g.tiles[i];
    if (seen.has(i) || isWater(t) || atl.has(i)) continue;
    const comp = [i];
    seen.add(i);
    for (let k = 0; k < comp.length; k++) {
      const q = comp[k] % g.w, r = Math.floor(comp[k] / g.w);
      for (const [nq, nr] of E.neighbors(q, r)) {
        const j = nr * g.w + nq;
        if (!seen.has(j) && !isWater(g.tiles[j]) && !atl.has(j)) {
          seen.add(j);
          comp.push(j);
        }
      }
    }
    out.push(comp);
  }
  out.sort((a, b) => b.length - a.length);
  return out;
}

function startsOf(g) {
  return (g.activeCivs ?? E.CIV_IDS).map((cid) => {
    const u = g.units.find((unit) => unit.owner === cid && unit.type === "settler");
    assert.ok(u, "missing settler " + cid);
    return [u.q, u.r];
  });
}

function coastAround(g, comp) {
  const coast = new Set();
  for (const i of comp) {
    const q = i % g.w, r = Math.floor(i / g.w);
    for (const [nq, nr] of E.neighbors(q, r)) {
      if (g.tiles[nr * g.w + nq].terrain === "coast") coast.add(nr * g.w + nq);
    }
  }
  return coast;
}

function shallowConnected(g, starts) {
  const comps = landComponents(g);
  const coasts = starts.map(([q, r]) => {
    const comp = comps.find((c) => c.includes(r * g.w + q));
    return comp ? coastAround(g, comp) : new Set();
  });
  const seeds = [...coasts[0]];
  const seen = new Set(seeds);
  for (let k = 0; k < seeds.length; k++) {
    const i = seeds[k];
    const q = i % g.w, r = Math.floor(i / g.w);
    for (const [nq, nr] of E.neighbors(q, r)) {
      const j = nr * g.w + nq;
      if (!seen.has(j) && g.tiles[j].terrain === "coast") {
        seen.add(j);
        seeds.push(j);
      }
    }
  }
  return coasts.every((c) => [...c].some((i) => seen.has(i)));
}

test("the three new map types are offered alongside the existing maps", () => {
  assert.deepEqual(E.MAP_TYPES, ["continents", "mediterranean", "pangaea", "earth", "archipelago"]);
});

for (const kind of KINDS) {
  for (const size of SIZES) {
    test(kind + " " + size + " is a valid world map", () => {
      for (const seed of [3, 17, 42]) {
        const g = E.initGame("rome", "caesar", undefined, { mapType: kind, mapSeed: seed, mapSize: size });
        assert.equal(g.mapType, kind);
        assert.equal(g.mapSeed, seed);
        const expected = size === "tiny" ? [40, 26] : size === "small" ? [57, 37] : [80, 52];
        assert.equal(g.w, expected[0]);
        assert.equal(g.h, expected[1]);

        const terrains = new Set(g.tiles.map((t) => t.terrain));
        for (const need of ["ocean", "coast", "plains", "forest", "hills", "mountains"]) {
          assert.ok(terrains.has(need), kind + " missing " + need);
        }
        assert.ok(g.tiles.some((t) => t.res), "resources missing");
        assert.ok(g.tiles.some((t) => t.terrain === "river_valley" || t.river), "rivers missing");

        const atl = E.getAtlantisTiles(g);
        assert.equal(atl.length, 6);
        const pois = atl.map(([q, r]) => g.tiles[r * g.w + q].poi).sort();
        assert.deepEqual(pois, ["atlantis", "ruin", "ruin", "ruin", undefined, undefined]);
        const atlSet = new Set(atl.map(([q, r]) => r * g.w + q));
        for (const [q, r] of atl) {
          assert.equal(isWater(g.tiles[r * g.w + q]), false);
          for (const [nq, nr] of E.neighbors(q, r)) {
            const j = nr * g.w + nq;
            if (!atlSet.has(j)) assert.equal(g.tiles[j].terrain, "ocean", "Atlantis must sit in deep ocean");
          }
        }

        const wonders = g.naturalWonders ?? [];
        const scaled = size === "tiny" ? 4 : size === "small" ? 6 : 10;
        assert.ok(wonders.length <= 10);
        assert.ok(wonders.length <= scaled);
        assert.ok(wonders.length >= (size === "tiny" ? 3 : size === "small" ? 5 : 7), "too few natural wonders: " + wonders.length);

        const starts = startsOf(g);
        assert.equal(starts.length, 6);
        const comps = landComponents(g);
        const minComp = size === "tiny" ? 16 : size === "small" ? 24 : 36;
        for (let i = 0; i < starts.length; i++) {
          const [q, r] = starts[i];
          const tile = g.tiles[r * g.w + q];
          assert.equal(isWater(tile), false);
          assert.equal(E.isAtlantis(q, r, g), false);
          const comp = comps.find((c) => c.includes(r * g.w + q));
          assert.ok(comp && comp.length >= minComp, "start land too small " + (comp?.length ?? 0));
          let near = 0;
          for (const t of g.tiles) {
            if (!isWater(t) && !E.TERRAINS[t.terrain].impassable && E.hexDist(q, r, t.q, t.r) <= 4) near++;
          }
          assert.ok(near >= (size === "tiny" ? 12 : 16), "start lacks land " + near);
          for (let j = i + 1; j < starts.length; j++) {
            assert.ok(E.hexDist(q, r, starts[j][0], starts[j][1]) >= (size === "tiny" ? 4 : 6), "starts too close");
          }
        }

        if (kind === "pangaea") {
          const land = comps.reduce((n, c) => n + c.length, 0);
          assert.ok(comps[0].length / land > 0.9, "pangaea should be one supercontinent");
          const groups = new Set(starts.map(([q, r]) => comps.findIndex((c) => c.includes(r * g.w + q))));
          assert.equal(groups.size, 1);
        }
        if (kind === "archipelago") {
          assert.ok(comps.filter((c) => c.length >= minComp).length >= 6, "archipelago needs many islands");
          assert.ok(shallowConnected(g, starts), "shallow seas should link the starts");
        }
        if (kind === "earth") {
          const groups = new Set(starts.map(([q, r]) => comps.findIndex((c) => c.includes(r * g.w + q))));
          assert.ok(groups.size >= 3, "earth starts should span several continents");
        }

        const poi = { ruin: 0, wreck: 0, barb_camp: 0 };
        for (const t of g.tiles) if (t.poi && poi[t.poi] !== undefined) poi[t.poi]++;
        assert.ok(poi.ruin >= (size === "tiny" ? 8 : 12));
        assert.ok(poi.wreck >= (size === "tiny" ? 3 : 6));
        assert.ok(poi.barb_camp >= (size === "tiny" ? 4 : 8));
      }
    });
  }
}

test("pangaea and archipelago vary with the seed, earth keeps its outline", () => {
  const a = E.initGame("rome", "caesar", undefined, { mapType: "pangaea", mapSeed: 5, mapSize: "normal" });
  const b = E.initGame("rome", "caesar", undefined, { mapType: "pangaea", mapSeed: 6, mapSize: "normal" });
  const a2 = E.initGame("rome", "caesar", undefined, { mapType: "pangaea", mapSeed: 5, mapSize: "normal" });
  assert.equal(a.tiles.map((t) => t.terrain).join(","), a2.tiles.map((t) => t.terrain).join(","));
  assert.notEqual(a.tiles.map((t) => t.terrain).join(","), b.tiles.map((t) => t.terrain).join(","));

  const e1 = E.initGame("rome", "caesar", undefined, { mapType: "earth", mapSeed: 5, mapSize: "normal" });
  const e2 = E.initGame("rome", "caesar", undefined, { mapType: "earth", mapSeed: 9, mapSize: "normal" });
  const land = (g) => g.tiles.map((t) => isWater(t) ? "w" : "l").join("");
  assert.equal(land(e1), land(e2));
  const s1 = startsOf(e1).map((p) => p.join(",")).sort().join("|");
  const s2 = startsOf(e2).map((p) => p.join(",")).sort().join("|");
  assert.notEqual(s1, s2);
});

test("existing maps remain available", () => {
  const med = E.initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: 1 });
  const cont = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 1 });
  assert.equal(med.mapType, "mediterranean");
  assert.equal(cont.mapType, "continents");
  assert.equal(startsOf(med).length, 6);
  assert.equal(startsOf(cont).length, 6);
});

test("short simulated games run on each new map type", () => {
  for (const kind of KINDS) {
    let g = E.initGame("rome", "caesar", undefined, { mapType: kind, mapSeed: 21, mapSize: "small", speed: "fast" });
    g.humanCivs = [];
    for (let i = 0; i < 12; i++) g = E.runEndTurn(g);
    assert.ok(g.turn >= 12, kind + " stopped at " + g.turn);
    assert.equal(g.mapType, kind);
    assert.ok(g.cities.length >= 1);
  }
});
