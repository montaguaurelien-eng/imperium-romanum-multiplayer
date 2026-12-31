
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const save = (g) => E.encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });
const game = (opts = {}) => E.initGame("gaul", "vercingetorix", undefined, { mapType: "continents", mapSeed: 11, mapSize: "normal", ...opts });
function setEra(c, era) {
  c.techs = E.TECHS.filter((t) => t.era < era).map((t) => t.id);
}
function capital(g, cid = g.playerCiv) {
  const s = g.units.find((u) => u.owner === cid && u.type === "settler");
  return E.foundCity(g, cid, s.q, s.r, s.id);
}
const barbarians = (g) => g.units.filter((u) => u.owner === "barbarian");

test("v12.18.1: barbarian-only units and all 28 unique units obey centralized gates", () => {
  const g = game();
  const restricted = Object.values(E.UNITS).filter((u) => u.barbarianOnly).map((u) => u.id).sort();
  assert.deepEqual(restricted, ["barb_raider", "barb_warlord", "barb_warrior"]);
  assert.equal(Object.values(E.UNITS).filter((u) => u.civ).length, E.ALL_CIVS.length * 4);
  for (const cid of E.ALL_CIVS) {
    const civ = g.civs[cid];
    civ.alive = true;
    for (let era = 1; era <= 4; era++) {
      for (const other of E.ALL_CIVS) setEra(g.civs[other], era);
      // All technologies, including future ones, must not bypass the era gate.
      const future = E.TECHS.map((t) => t.id);
      const current = [...civ.techs, ...E.TECHS.filter((t) => t.era === era).slice(0, 11).map((t) => t.id)];
      civ.techs = [...new Set(current)];
      for (const u of Object.values(E.UNITS)) {
        if (u.barbarianOnly) assert.equal(E.canCivBuildUnit(civ, u.id, g), false, cid + " " + u.id);
        else if (u.id !== "great_person") {
          if ((u.era ?? 0) > era || (u.civ && u.civ !== cid)) assert.equal(E.canCivBuildUnit(civ, u.id, g), false, cid + " era " + era + " " + u.id);
          if (u.civ === cid && u.era === era) {
            assert.equal(E.canCivBuildUnit(civ, u.id, g), !u.tech || civ.techs.includes(u.tech), cid + " " + u.id);
            if (u.tech && !civ.techs.includes(u.tech)) {
              // Reach the same era with the unique unit's technology.
              civ.techs = [...new Set([...E.TECHS.filter((t) => t.era < era).map((t) => t.id), u.tech])];
              assert.equal(E.canCivBuildUnit(civ, u.id, g), true, cid + " unlock " + u.id);
              civ.techs = [...new Set(current)];
            }
          }
        }
      }
      if (era < 4) {
        const before = civ.techs;
        // Mixing future techs into the list would advance the era only if 12 are present.
        for (const u of Object.values(E.UNITS).filter((x) => x.era > era && !x.barbarianOnly && x.tech && (!x.civ || x.civ === cid))) {
          civ.techs = [...new Set([...E.TECHS.filter((t) => t.era < era).map((t) => t.id), u.tech])];
          assert.equal(E.canCivBuildUnit(civ, u.id, g), false, "future tech " + cid + " " + u.id);
        }
        civ.techs = before;
      }
      void future;
    }
  }
});

test("v12.18.1: every unit is audited; only era-1 units can be built or upgraded at start", () => {
  const g = game();
  for (const u of Object.values(E.UNITS)) {
    assert.ok([1, 2, 3, 4].includes(u.era), u.id + " era");
    if (u.tech) assert.ok(E.TECH_MAP[u.tech], u.id + " tech exists");
    if (!u.barbarianOnly && u.era > 1) assert.ok(u.tech, u.id + " requires tech");
  }
  for (const cid of E.ALL_CIVS) {
    const civ = g.civs[cid];
    for (const u of Object.values(E.UNITS)) {
      if (E.canCivBuildUnit(civ, u.id, g)) {
        assert.equal(u.era, 1, cid + " " + u.id);
        assert.ok(!u.barbarianOnly);
      }
      if (u.civ && u.civ !== cid) assert.equal(E.canCivBuildUnit(civ, u.id, g), false);
      const sample = { id: "sample", type: u.id, owner: cid, q: 1, r: 1, hp: u.hp, maxHp: u.hp, moves: 1, maxMoves: 1, atkBonus: 0 };
      const up = E.getUpgradeTarget(sample, civ);
      if (up) {
        assert.ok(!E.UNITS[up].barbarianOnly);
        assert.equal(E.UNITS[up].era, 1);
      }
      const info = E.unitUpgradeInfo(g, sample);
      if (info) assert.ok(!E.UNITS[info.toId].barbarianOnly);
    }
  }
});

test("v12.18.1: gifts, creation, production, AI and mayor never grant barbarian units", () => {
  let g = game();
  const city = capital(g);
  for (const id of ["barb_warrior", "barb_warlord", "barb_raider"]) {
    const made = E.createUnit(id, "gaul", city.q, city.r, g.civs.gaul, city, g);
    assert.ok(!E.UNITS[made.type].barbarianOnly);
    E.applyEventSpecialEffects(g, "gaul", city, { unitGift: { type: id, count: 1 } });
  }
  E.applyEventSpecialEffects(g, "gaul", city, { unitGift: { type: "imperial_guard", count: 1 } });
  assert.ok(g.units.filter((u) => u.owner === "gaul").every((u) => !E.UNITS[u.type].barbarianOnly && E.UNITS[u.type].era === 1));

  city.prod = { kind: "unit", id: "barb_raider", progress: 999, cost: 1 };
  const ai = g.civs[(g.activeCivs ?? E.CIV_IDS).find((c) => c !== "gaul")];
  const aiCivId = (g.activeCivs ?? E.CIV_IDS).find((c) => c !== "gaul");
  const aiCity = capital(g, aiCivId);
  aiCity.prod = { kind: "unit", id: "vandal_raider", progress: 0, cost: 100 };
  g = E.appointMayor(g, city.id, ["defense"]);
  for (let i = 0; i < 5; i++) g = E.runEndTurn(g);
  for (const u of g.units) {
    if (u.owner === "barbarian") assert.equal(u.type, "barb_warrior");
    else assert.equal(!!E.UNITS[u.type].barbarianOnly, false, u.owner + " " + u.type);
  }
  for (const c of g.cities) if (c.prod?.kind === "unit") assert.ok(E.canCivBuildUnit(g.civs[c.owner], c.prod.id, g, true), c.name + " " + c.prod.id);
  void ai;

  const panel = fs.readFileSync(new URL("../src/CityProductionPanel.tsx", import.meta.url), "utf8");
  assert.match(panel, /!u\.barbarianOnly/);
  assert.match(panel, /canCivBuildUnit\(pCiv, u\.id, game\)/);
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.match(ui, /kind === "unit" && !canCivBuildUnit\(civ, id, game\)/);
  const codex = fs.readFileSync(new URL("../src/CodexPanel.tsx", import.meta.url), "utf8");
  assert.match(codex, /codex-barbarians/);
});

test("v12.18.1: city revolts and new Vandal kingdoms spawn units scaled to the world era", () => {
  const expected = { 1: "vandal_skirmisher", 2: "vandal_lancer", 3: "vandal_raider", 4: "vandal_warlord" };
  for (let era = 1; era <= 4; era++) {
    const g = game();
    const city = capital(g);
    for (const cid of E.ALL_CIVS) if (cid !== "vandals") setEra(g.civs[cid], era);
    E.rebelCity(g, city);
    const guards = g.units.filter((u) => u.owner === "vandals");
    assert.ok(guards.some((u) => u.type === expected[era]), "era " + era + ": " + guards.map((u) => u.type));
    for (const u of guards) assert.ok(E.UNITS[u.type].era <= era);
    if (era < 4) {
      const next = Object.values(E.UNITS).find((u) => u.civ === "vandals" && u.era === era + 1);
      assert.equal(E.canCivBuildUnit(g.civs.vandals, next.id, g), false);
    }
  }

  // Barbarians capture a city in era 1 and found the Vandal kingdom.
  let g = game();
  const city = capital(g, "carthage");
  capital(g, "gaul");
  const b = barbarians(g)[0];
  const [q, r] = E.neighbors(city.q, city.r).find(([x, y]) => {
    const t = g.tiles[y * g.w + x];
    return t && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable && !g.units.some((u) => u.q === x && u.r === y);
  });
  b.q = q; b.r = r;
  city.hp = 1;
  g.turn = 10;
  g = E.runEndTurn(g);
  const vandals = g.units.filter((u) => u.owner === "vandals");
  assert.ok(vandals.length > 0, "Vandal kingdom founded");
  assert.ok(vandals.every((u) => u.type === "vandal_skirmisher" || E.UNITS[u.type].era === 1), vandals.map((u) => u.type).join(","));
});

test("v12.18.1: era-1 barbarian warriors are weaker and favor the player; invasion elites stay strong", () => {
  const g = game();
  const w = g.units.find((u) => u.owner === "gaul" && u.type === "warrior");
  const b = barbarians(g)[0];
  assert.deepEqual([E.UNITS.barb_warrior.atk, E.UNITS.barb_warrior.def, E.UNITS.barb_warrior.hp], [3, 1, 10]);
  const [q, r] = E.neighbors(20, 20)[0];
  g.units = [w, b];
  w.q = 20; w.r = 20; b.q = q; b.r = r;
  for (const t of [g.tiles[20 * g.w + 20], g.tiles[r * g.w + q]]) { t.terrain = "plains"; delete t.naturalWonder; }

  for (const difficulty of ["easy", "normal", "hard", "emperor"]) {
    g.difficulty = difficulty;
    g.darkAge.remaining = 10;
    b.xp = 100; b.atkBonus = 2; b.defBonus = 2;
    assert.deepEqual(E.unitStats(b, g), { atk: 3, def: 1 });
  }
  g.civs.gaul.leaderId = "brennus";
  assert.equal(E.previewCombat(g, b.id, w.q, w.r).attack, 3, "Brennus bonus does not apply to barbarians");
  g.civs.gaul.leaderId = "vercingetorix";
  const p = E.previewCombat(g, w.id, b.q, b.r);
  assert.equal(p.duelWin, true);
  assert.ok(p.damageDealt >= 5);
  assert.ok(p.attacksToDestroy <= 2);
  const remaining = w.hp - p.damageTaken * (p.attacksToDestroy - 1);
  assert.ok(remaining >= w.maxHp * 0.7);

  assert.equal(E.spawnInvasionElites(g, 3, true), 0);
  for (const cid of E.CIV_IDS) setEra(g.civs[cid], 4);
  assert.equal(E.spawnInvasionElites(g, 3, true), 3);
  assert.deepEqual([E.UNITS.barb_warlord.atk, E.UNITS.barb_warlord.def, E.UNITS.barb_warlord.hp], [16, 12, 32]);
  assert.deepEqual([E.UNITS.barb_raider.atk, E.UNITS.barb_raider.def, E.UNITS.barb_raider.hp], [17, 11, 30]);
  E.migrateV12181(g);
  assert.equal(g.units.filter((u) => E.isEliteBarbarian(u)).length, 3);
});

test("v12.18.1: saves migrate out-of-era barbarian and Vandal units and invalid queues", () => {
  const g = game();
  const city = capital(g);
  const [b1, b2, b3] = barbarians(g);
  b1.type = "vandal_raider";
  b2.type = "barb_raider";
  b3.type = "legion";
  const v = { ...b1, id: "old_vandal", owner: "vandals", type: "vandal_raider" };
  const owned = { ...b1, id: "old_player", owner: "gaul", type: "barb_raider" };
  g.units.push(v, owned);
  g.civs.vandals.alive = true;
  city.prod = { kind: "unit", id: "barb_raider", progress: 2, cost: 99 };

  const loaded = E.decodeSave(save(g)).game;
  for (const id of [b1.id, b2.id, b3.id]) {
    const u = loaded.units.find((x) => x.id === id);
    if (u) assert.equal(u.type, "barb_warrior");
  }
  assert.equal(loaded.units.find((u) => u.id === v.id).type, "vandal_skirmisher");
  assert.equal(E.UNITS[loaded.units.find((u) => u.id === owned.id).type].barbarianOnly, undefined);
  assert.notEqual(loaded.cities.find((c) => c.id === city.id).prod.id, "barb_raider");

  // Later eras keep units that are appropriate to that era.
  const late = game();
  for (const cid of E.CIV_IDS) setEra(late.civs[cid], 3);
  late.civs.vandals.alive = true;
  setEra(late.civs.vandals, 3);
  const extra = { ...late.units.find((u) => u.owner === "barbarian"), id: "late_vandal", owner: "vandals", type: "vandal_raider" };
  late.units.push(extra);
  E.migrateV12181(late);
  assert.equal(extra.type, "vandal_raider");
});

test("v12.18.1: fewer early barbarians, one late era-1 Dark Age lasting until era 2", () => {
  let g = game();
  assert.ok(barbarians(g).length > 0);
  assert.ok(barbarians(g).length <= E.EARLY_BARB_CAP);
  capital(g);
  const era1 = E.TECHS.filter((t) => t.era === 1).map((t) => t.id);
  g.civs.gaul.techs = era1.slice(0, 7);
  g.turn = 40;
  g = E.runEndTurn(g);
  if (Math.max(...Object.values(g.civs).filter((c) => c.alive).map((c) => E.eraTechCount(c, 1))) < 8)
    assert.equal(E.isDarkAge(g), false);

  g.civs.gaul.techs = era1.slice(0, 8);
  g = E.runEndTurn(g);
  assert.equal(E.isDarkAge(g), true);
  assert.equal(g.darkAge.notice.kind, "start");
  assert.ok(barbarians(g).length > E.EARLY_BARB_CAP);
  for (let i = 0; i < 14; i++) {
    g = E.runEndTurn(g);
    if (E.worldEra(g) > 1) break;
    assert.equal(E.isDarkAge(g), true);
    assert.notEqual(g.darkAge.notice?.kind, "start");
    assert.equal(g.darkAge.triggered.filter((e) => e === 1).length, 1);
    assert.ok(barbarians(g).every((u) => u.type === "barb_warrior"));
  }
  // Donner la transition à toutes les civilisations vivantes, car la Gaule peut être éliminée pendant la partie.
  for (const cid of g.activeCivs) if (g.civs[cid].alive) g.civs[cid].techs = [...era1];
  g = E.runEndTurn(g);
  assert.equal(E.isDarkAge(g), false);
  assert.equal(barbarians(g).filter((u) => !u.rebelFrom).length, 0);

  // A previously completed era-1 Dark Age does not restart.
  const old = game();
  old.civs.gaul.techs = era1.slice(0, 10);
  old.darkAge = { era: 1, triggered: [1], nextTurn: 1, remaining: 0, activeEra: 1, cooldownUntil: 0, notice: null };
  E.updateDarkAge(old, false);
  assert.equal(E.isDarkAge(old), false);
});

test("v12.18.1: land ruins are halved on every map and size; saved ruins are preserved", () => {
  const expected = { normal: 41, small: 21, tiny: 11 };
  const cases = ["continents", "mediterranean", "pangaea", "earth", "archipelago"].map((mapType) => ({ mapType }));
  for (const preset of E.HANDCRAFTED_MAPS) cases.push({ mapType: "continents", mapPresetId: preset.id });
  for (const opts of cases) {
    for (const mapSize of ["normal", "small", "tiny"]) {
      const g = game({ ...opts, mapSize });
      const land = g.tiles.filter((t) => t.poi === "ruin" && !t.atlantis).length;
      assert.equal(land, expected[mapSize], JSON.stringify({ ...opts, mapSize }));
      assert.equal(g.tiles.filter((t) => t.poi === "ruin" && t.atlantis).length, 3);
      assert.equal(g.tiles.filter((t) => t.poi === "atlantis").length, 1);
      assert.ok(g.tiles.some((t) => t.poi === "wreck"));
    }
  }
  const old = E.initGame("gaul", "vercingetorix", undefined, { mapType: "pangaea", mapSeed: 11, mapSize: "normal" });
  // Simulate an existing save with the previous number of ruins.
  const extra = old.tiles.filter((t) => !t.poi && !t.atlantis && !E.TERRAINS[t.terrain].water && !E.TERRAINS[t.terrain].impassable && !old.units.some((u) => u.q === t.q && u.r === t.r)).slice(0, 41);
  for (const t of extra) t.poi = "ruin";
  const loaded = E.decodeSave(save(old)).game;
  assert.equal(loaded.tiles.filter((t) => t.poi === "ruin" && !t.atlantis).length, 82);
});

test("v12.18.1: version", () => {
  assert.ok(E.RULE_TABS.some(([id]) => id === "codex"));
  assert.deepEqual(E.ruleParagraphs("codex"), []);
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.version, "12.20.1");
  assert.ok(fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8").includes("v12.20"));
});
