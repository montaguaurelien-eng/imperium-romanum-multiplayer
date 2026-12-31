import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as E from "../server/engine.mjs";

const ALL_CIVS = ["rome", "carthage", "gaul", "greece", "egypt", "persia", "vandals"];
const CATS = ["science", "culture", "gold", "prod", "food", "military", "hygiene"];

test("v12.18: exactly 28 common buildings (7 per era x 4 eras, 1 per category)", () => {
  const commons = Object.values(E.COMMON_BUILDINGS_V1218);
  assert.equal(commons.length, 28, "28 common buildings total");
  for (const era of [1, 2, 3, 4]) {
    const inEra = commons.filter((b) => b.era === era);
    assert.equal(inEra.length, 7, `Era ${era} has 7 common buildings`);
    for (const cat of CATS) {
      const m = inEra.filter((b) => b.category === cat);
      assert.equal(m.length, 1, `Era ${era} has 1 ${cat} building`);
      assert.ok(E.BUILDINGS[m[0].id], `${m[0].id} registered in BUILDINGS`);
      assert.ok(m[0].name && m[0].nameEn && m[0].desc && m[0].descEn, `${m[0].id} has FR+EN`);
      if (era > 1) {
        assert.ok(m[0].reqBuilding && E.BUILDINGS[m[0].reqBuilding], `${m[0].id} requires previous era building`);
      }
    }
  }
});

test("v12.18: exactly 16 unique buildings per civ (4 per era x 4 eras) for all 7 civs", () => {
  const uniq = Object.values(E.CIV_UNIQUE_BUILDINGS_V1218);
  assert.equal(uniq.length, 7 * 16, "112 civ-specific buildings total");
  for (const cid of ALL_CIVS) {
    const civB = uniq.filter((b) => b.civ === cid);
    assert.equal(civB.length, 16, `${cid} has 16 unique buildings`);
    for (const era of [1, 2, 3, 4]) {
      const inEra = civB.filter((b) => b.era === era);
      assert.equal(inEra.length, 4, `${cid} Era ${era} has 4 unique buildings`);
      for (const b of inEra) {
        assert.ok(E.BUILDINGS[b.id], `${b.id} registered in BUILDINGS`);
        assert.ok(b.name && b.nameEn && b.desc && b.descEn, `${b.id} has FR+EN`);
      }
    }
  }
});

test("v12.18: 4 unique military units per civ (1 per era) & 4-era combat progression", () => {
  const units = Object.values(E.UNITS);
  for (const cid of ALL_CIVS) {
    const civU = units.filter((u) => u.civ === cid);
    assert.equal(civU.length, 4, `${cid} has 4 unique units`);
    for (const era of [1, 2, 3, 4]) {
      const inEra = civU.filter((u) => u.era === era);
      assert.equal(inEra.length, 1, `${cid} Era ${era} has 1 unique unit`);
      assert.ok(inEra[0].name && inEra[0].nameEn, `${inEra[0].id} has FR+EN`);
    }
  }
  // Strict era power progression
  assert.ok(E.UNITS.warrior.atk < E.UNITS.spearman.atk);
  assert.ok(E.UNITS.spearman.atk < E.UNITS.swordsman.atk);
  assert.ok(E.UNITS.swordsman.atk < E.UNITS.imperial_guard.atk);
  assert.ok(E.UNITS.imperial_guard.atk >= E.UNITS.warrior.atk * 4, "Era 4 unit vastly stronger than Era 1 warrior");
});

test("v12.18: warrior becomes obsolete in Era 2 and upgrades via Gold preserving XP", () => {
  assert.equal(E.isUnitObsoleteForCiv("warrior", []), false);
  assert.equal(E.isUnitObsoleteForCiv("warrior", ["bronze"]), true);

  let g = E.initGame("rome", "caesar", undefined, { mapSeed: 101, mapSize: "medium" });
  const civ = g.civs.rome;
  civ.techs = [...new Set([...civ.techs, ...E.TECHS.filter((t) => t.era === 1).map((t) => t.id).filter((t) => t !== "bronze").slice(0, 12), "bronze"])];
  civ.gold = 500;
  const w = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(w, "Rome starts with warrior");
  w.xp = 3;
  assert.equal(E.getUpgradeTarget(w, civ), "spearman", "Rome warrior upgrades to spearman with bronze");

  const info = E.unitUpgradeInfo(g, w);
  assert.ok(info && info.toId === "spearman" && info.cost > 0);
  const g2 = E.upgradeUnit(g, w.id);
  const u2 = g2.units.find((u) => u.id === w.id);
  assert.equal(u2.type, "spearman");
  assert.equal(u2.xp, 3, "XP preserved after upgrade");
  assert.ok(g2.civs.rome.gold < 500, "Gold deducted");
});

test("v12.18: legacy save migration maps retired buildings cleanly", () => {
  const g = E.initGame("rome", "caesar", undefined, { mapSeed: 42, mapSize: "small" });
  const s = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  const c = g.cities.find((x) => x.owner === "rome") ?? E.foundCity(g, "rome", s.q, s.r);
  c.buildings = ["granary", "harbor", "scriptorium", "water_tower", "dispensary", "library_2"];
  E.migrateV1218(g, E.BUILDINGS);
  for (const bId of c.buildings) {
    assert.ok(E.BUILDINGS[bId], `migrated building ${bId} exists in BUILDINGS`);
  }
  assert.equal(new Set(c.buildings).size, c.buildings.length, "no duplicate buildings after migration");
  assert.ok(c.buildings.includes("shrine") && c.buildings.includes("library") && c.buildings.includes("sewers"));
});

test("v12.18: version bump and Codex UI present", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.ok(pkg.version >= "12.18.0");
  const ui = fs.readFileSync("src/ImperiumRomanum.tsx", "utf8");
  assert.ok(ui.includes("v12.19"), "UI badge shows v12.18");
  assert.ok(ui.includes("CodexPanel"), "CodexPanel wired in UI");
  assert.ok(fs.existsSync("src/CodexPanel.tsx"), "CodexPanel component exists");
});
