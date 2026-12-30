import assert from "node:assert/strict";
import {
  initGame,
  initMultiplayerGame,
  foundCity,
  previewCombat,
  resolvePlayerAttack,
  computeScore,
  recordHistory,
  runEndTurn,
  encodeSave,
  decodeSave,
  migrateHistory,
} from "../server/engine.mjs";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const hostOut = join(mkdtempSync(join(tmpdir(), "imperium-host-")), "p2p-host.mjs");
execFileSync("npx", ["esbuild", "src/p2p-host.ts", "--bundle", "--platform=node", "--format=esm", "--outfile=" + hostOut, "--banner:js=import { createRequire } from 'module'; const require = createRequire(import.meta.url);"], { cwd: new URL("..", import.meta.url).pathname, stdio: "pipe" });
const { createHotseatRoom, expireTurnTimer } = await import(pathToFileURL(hostOut).href);

function placeAdjacentEnemy(g, attacker, type = "warrior") {
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  for (const [dq, dr] of dirs) {
    const q = attacker.q + dq, r = attacker.r + dr;
    if (q < 0 || r < 0 || q >= g.w || r >= g.h) continue;
    const t = g.tiles[r * g.w + q];
    if (!t || t.terrain === "ocean" || t.terrain === "coast" || t.terrain === "mountain") continue;
    if (g.units.some((u) => u.q === q && u.r === r) || g.cities.some((c) => c.q === q && c.r === r)) continue;
    const enemy = {
      id: "enemy_test_" + q + "_" + r,
      type,
      owner: "barbarian",
      q, r,
      hp: 10, maxHp: 10, moves: 1, maxMoves: 1,
      atkBonus: 0, xp: 0, kills: 0, ruinsFound: 0, loyalty: 100,
    };
    g.units.push(enemy);
    return enemy;
  }
  throw new Error("no adjacent tile");
}

// 1. previewCombat matches real combat statistically
{
  let winsPreview = 0, winsReal = 0, n = 0;
  let dmgMismatch = 0;
  for (let i = 0; i < 2000; i++) {
    const g = initGame("rome", "caesar", undefined, "mediterranean");
    const attacker = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
    attacker.hp = 4 + (i % 12);
    attacker.xp = (i % 5) * 8;
    const enemy = placeAdjacentEnemy(g, attacker, i % 3 === 0 ? "spearman" : "barb_warrior");
    enemy.hp = 3 + (i % 11);
    enemy.fortified = i % 4 === 0;
    const pv = previewCombat(g, attacker.id, enemy.q, enemy.r);
    assert.ok(pv, "preview exists");
    const beforeEnemy = enemy.hp;
    const beforeAtk = attacker.hp;
    const next = resolvePlayerAttack(g, attacker.id, enemy.q, enemy.r);
    const enemyAfter = next.units.find((u) => u.id === enemy.id);
    const atkAfter = next.units.find((u) => u.id === attacker.id);
    const destroyed = !enemyAfter;
    if (destroyed !== pv.targetDestroyed) dmgMismatch++;
    if (!destroyed && beforeEnemy - enemyAfter.hp !== pv.damageDealt) dmgMismatch++;
    if (destroyed && pv.damageDealt < beforeEnemy) dmgMismatch++;
    const attackerGone = !atkAfter;
    if (attackerGone !== pv.attackerDies) dmgMismatch++;
    // Une élimination peut soigner l'attaquant (XP) : on ne compare les PV subis que si la cible survit.
    if (!destroyed && atkAfter && beforeAtk - atkAfter.hp !== pv.damageTaken) dmgMismatch++;
    if (!destroyed && !atkAfter && pv.damageTaken < beforeAtk) dmgMismatch++;
    const realWin = !enemyAfter && !!atkAfter;
    if (pv.winChance === 100) winsPreview++;
    if (realWin) winsReal++;
    n++;
  }
  const pPrev = (winsPreview / n) * 100;
  const pReal = (winsReal / n) * 100;
  console.log(`preview win rate ${pPrev.toFixed(2)}% vs real ${pReal.toFixed(2)}% over ${n} combats; damage mismatches ${dmgMismatch}`);
  assert.ok(Math.abs(pPrev - pReal) <= 3, "win rate gap > 3 points");
  assert.equal(dmgMismatch, 0, "preview damage must match real combat");
  console.log("PASS previewCombat vs real combat");
}

// 2. computeScore formula
{
  const g = initGame("rome", "caesar", undefined, "mediterranean");
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  const city = foundCity(g, "rome", settler.q, settler.r, settler.id);
  const s = computeScore(g, "rome");
  const pop = g.cities.filter((c) => c.owner === "rome").reduce((a, c) => a + c.pop, 0);
  const cities = g.cities.filter((c) => c.owner === "rome").length;
  const techs = g.civs.rome.techs.length;
  const army = g.units.filter((u) => u.owner === "rome" && u.type !== "settler" && u.type !== "worker" && u.type !== "great_person").length;
  assert.equal(s.pop, pop);
  assert.equal(s.cities, cities * 10);
  assert.equal(s.population, pop * 2);
  assert.equal(s.science, techs * 3);
  assert.equal(s.total, s.population + s.cities + s.science + s.army + s.wonders + s.economy);
  assert.equal(s.known, true);
  console.log("PASS computeScore", s.total, "city", city.name, "army", army);
}

// 3. history over 30 turns + old save migration
{
  let g = initGame("rome", "caesar", undefined, "mediterranean");
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  foundCity(g, "rome", settler.q, settler.r, settler.id);
  for (let i = 0; i < 30; i++) g = runEndTurn(g);
  assert.ok(g.history && g.history.turns.length >= 30, "history should record 30 turns, got " + (g.history?.turns.length ?? 0));
  assert.ok((g.history.civs.rome ?? []).length >= 30);
  const encoded = encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });
  const decoded = decodeSave(encoded);
  assert.ok(decoded.game.history && decoded.game.history.turns.length >= 30, "history survives save");

  const old = JSON.parse(encoded);
  delete old.game.history;
  const migrated = decodeSave(JSON.stringify(old));
  assert.ok(migrated.game.history && Array.isArray(migrated.game.history.turns), "old save gets empty history");
  migrateHistory(migrated.game);
  console.log("PASS history 30 turns + migration", g.history.turns.length, "moments", g.history.moments.length);
}

// 4. turn timer expires through host flow
{
  const room = createHotseatRoom([{ name: "A", civ: "rome" }, { name: "B", civ: "carthage" }], "mediterranean");
  room.turnLimitSec = 60;
  room.turnDeadline = Date.now() - 1000;
  const beforeCiv = room.turnOrder[room.activeTurnIndex];
  const beforeTurn = room.masterState.turn;
  const res = expireTurnTimer(room, Date.now());
  assert.equal(res.expired, true, "timer should expire");
  const afterCiv = room.turnOrder[room.activeTurnIndex];
  assert.notEqual(afterCiv, beforeCiv, "active player should change after timeout");
  assert.equal(room.masterState.turn, beforeTurn, "only first human ended, world turn unchanged");
  room.turnDeadline = Date.now() - 1000;
  const res2 = expireTurnTimer(room, Date.now());
  assert.equal(res2.expired, true);
  assert.equal(room.masterState.turn, beforeTurn + 1, "second timeout completes the world turn");
  const notYet = expireTurnTimer(room, Date.now());
  assert.equal(notYet.expired, false, "fresh deadline must not expire immediately");
  console.log("PASS turn timer host flow", beforeCiv, "->", afterCiv, "turn", room.masterState.turn);
}

console.log("ALL V12.7 TESTS PASSED");
