import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });
const barbs = (g) => g.units.filter((u) => u.owner === "barbarian");
function seeded(seed = 11) {
  let x = seed;
  Math.random = () => {
    x = x + 0x6D2B79F5 | 0;
    let t = Math.imul(x ^ x >>> 15, 1 | x);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

test("v12.18.2: about 50 early barbarians on Normal maps, scaled by size and speed, with unchanged weak stats", () => {
  const original = Math.random;
  try {
    const at = {};
    for (const [mapSize, speed, turn] of [["normal", "normal", 30], ["normal", "fast", 15], ["small", "normal", 30], ["tiny", "normal", 30]]) {
      seeded(11);
      let g = E.initGame("gaul", "vercingetorix", undefined, { mapType: "continents", mapSeed: 11, mapSize, speed });
      g.humanCivs = [];
      g.civs.gaul.spec = "build";
      const free = g.tiles.filter((t) => t.poi === "barb_camp");
      assert.equal(barbs(g).length, free.filter((t) => barbs(g).some((u) => u.q === t.q && u.r === t.r)).length);
      assert.ok(barbs(g).length > 0);
      while (g.turn < turn) g = E.runEndTurn(g);
      assert.equal(E.isDarkAge(g), false);
      assert.ok(barbs(g).every((u) => u.type === "barb_warrior" && u.maxHp === 10));
      at[mapSize + speed] = barbs(g).length;
    }
    assert.ok(at.normalnormal >= 42 && at.normalnormal <= 55, "normal: " + at.normalnormal);
    assert.ok(at["normal" + "fast"] >= 38 && at["normal" + "fast"] <= 55, "fast: " + at["normal" + "fast"]);
    assert.ok(at.smallnormal >= 18 && at.smallnormal <= 28, "small: " + at.smallnormal);
    assert.ok(at.tinynormal >= 8 && at.tinynormal <= 14, "tiny: " + at.tinynormal);
    const d = E.UNITS.barb_warrior;
    assert.deepEqual([d.atk, d.def, d.hp], [3, 1, 10]);
    for (const id of ["barb_warrior", "barb_warlord", "barb_raider"]) assert.equal(E.UNITS[id].barbarianOnly, true);
  } finally {
    Math.random = original;
  }
});

test("v12.18.2: late Dark Age raises barbarians moderately above the base level until era 2", () => {
  const original = Math.random;
  try {
    for (const [mapSize, base, dark] of [["normal", 52, 70], ["small", 26, 35], ["tiny", 13, 18]]) {
      seeded(22);
      let g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 22, mapSize });
      g.humanCivs = [];
      g.civs.rome.spec = "build";
      while (g.turn < 30) g = E.runEndTurn(g);
      assert.equal(E.isDarkAge(g), false);
      assert.ok(barbs(g).length <= base);
      const era1 = E.TECHS.filter((t) => t.era === 1).map((t) => t.id);
      const cid = E.CIV_IDS.find((c) => g.civs[c].alive);
      g.civs[cid].techs = era1.slice(0, 8);
      g = E.runEndTurn(g);
      assert.equal(E.isDarkAge(g), true);
      assert.equal(barbs(g).length, dark, mapSize);
      for (let i = 0; i < 5; i++) {
        g = E.runEndTurn(g);
        if (E.worldEra(g) > 1) break;
        assert.equal(E.isDarkAge(g), true);
        assert.ok(barbs(g).length <= Math.max(dark, base));
        assert.ok(barbs(g).every((u) => u.type === "barb_warrior"));
      }
      const alive = E.CIV_IDS.find((c) => g.civs[c].alive);
      g.civs[alive].techs = era1.slice();
      g = E.runEndTurn(g);
      assert.equal(E.isDarkAge(g), false);
      assert.equal(barbs(g).filter((u) => !u.rebelFrom).length, 0);
    }
  } finally {
    Math.random = original;
  }
});

test("v12.18.2: Greek founding story offers exactly one scientific bonus", () => {
  const science = [];
  E.FOUNDING.greece.q.forEach((q, i) => q.a.forEach((a, j) => {
    for (const [k, v] of Object.entries(a.effects)) if ((k === "sci" || k === "sciPct") && v) science.push([i, j, k]);
  }));
  assert.deepEqual(science, [[0, 0, "sci"]]);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) {
    let s = E.setupBegin(E.setupSelectCiv(E.initialSetup(), "greece"));
    for (const answer of [a, b, c]) s = E.setupAnswer(s, answer);
    s = E.setupConfirmName(s);
    const f = E.makeFounder(s);
    assert.ok(f);
    const n = ["sci", "sciPct"].filter((k) => f.effects[k]).length;
    assert.equal(n, a === 0 ? 1 : 0);
    for (const k of Object.keys(f.effects)) assert.ok(E.FOUNDER_LABELS[k]);
  }
  assert.equal(E.CIVS.greece.uniqueBldg, "acropolis");
  const g = E.initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 11 });
  assert.equal(g.civs.greece.founder, undefined);
  assert.deepEqual(g.civs.greece.techs, []);
  assert.equal(g.civs.greece.techProgress, 0);
});

test("v12.18.2: old Greek founding bonuses are updated without changing other civilizations", () => {
  const legacy = { name: "Solon", title: "Archonte", answers: [0, 0, 1], effects: { sci: 2, sciPct: 30, wonderCost: 25 } };
  const g = E.initGame("greece", "founder", structuredClone(legacy), { mapType: "continents", mapSeed: 11 });
  assert.deepEqual(g.civs.greece.founder.effects, { sci: 1, gold: 1, wonderCost: 25, prod: 1, trade: 15 });
  g.civs.greece.founder = structuredClone(legacy);
  const rome = { name: "Romulus", title: "", answers: [0, 0, 2], effects: { atk: 1, sci: 1, sciPct: 10 } };
  g.civs.rome.founder = structuredClone(rome);
  const loaded = E.decodeSave(save(g));
  assert.ok(loaded);
  assert.deepEqual(loaded.game.civs.greece.founder.effects, { sci: 1, gold: 1, wonderCost: 25, prod: 1, trade: 15 });
  assert.equal(loaded.game.civs.greece.founder.effects.sci, 1);
  assert.equal(loaded.game.civs.greece.founder.effects.sciPct, undefined);
  assert.deepEqual(loaded.game.civs.rome.founder.effects, rome.effects);
  const before = JSON.stringify(loaded.game.civs.greece.founder);
  E.migrateV12181(loaded.game);
  assert.equal(JSON.stringify(loaded.game.civs.greece.founder), before);
});

test("v12.18.2: Greek buildings and great people give less stacking science but Greece remains science-oriented", () => {
  const sum = (cid) => Object.values(E.BUILDINGS).filter((b) => b.civ === cid && !b.wonder).reduce((a, b) => a + (b.sci ?? 0), 0);
  assert.ok(sum("greece") < 44 / 2);
  assert.ok(sum("greece") > sum("rome"));
  for (const b of Object.values(E.BUILDINGS).filter((b) => b.civ === "greece")) {
    const m = b.desc.match(/[+]([0-9]+) Sci/);
    assert.equal(m ? Number(m[1]) : 0, b.sci ?? 0, b.id);
    if (b.descEn) {
      const goldFr = b.desc.match(/[+]([0-9]+) Or/g) ?? [];
      const goldEn = b.descEn.match(/[+]([0-9]+) Gold/g) ?? [];
      assert.equal(goldFr.map((x) => parseInt(x.slice(1), 10)).join(","), goldEn.map((x) => parseInt(x.slice(1), 10)).join(","), b.id + " gold translation");
      const n = b.descEn.match(/[+]([0-9]+) Sci/);
      assert.equal(n ? Number(n[1]) : 0, b.sci ?? 0, b.id + " en");
    }
  }
  assert.ok([1, 2, 3, 4].reduce((a, i) => a + E.GREAT_PEOPLE["gp_greece_" + i].sci, 0) < 18);
  const g = E.initGame("greece", "pericles", undefined, { mapType: "continents", mapSeed: 11 });
  const s = g.units.find((u) => u.owner === "greece" && u.type === "settler");
  const c = E.foundCity(g, "greece", s.q, s.r, s.id);
  const withPericles = E.cityYields(c, g.tiles, g.civs.greece);
  const without = E.cityYields(c, g.tiles, { ...g.civs.greece, leaderId: "alexander" });
  assert.equal(withPericles.sci - without.sci, 1);
  assert.equal(withPericles.gold - without.gold, 1);
});

test("v12.18.2: version", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.version, "12.18.2");
  assert.ok(fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8").includes("v12.18.2"));
});
