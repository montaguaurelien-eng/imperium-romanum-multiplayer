import assert from "node:assert/strict";
import {
  initGame,
  initMultiplayerGame,
  isCityTile,
  canWorkerBuildImp,
  buildWorkerImp,
  projectStateForCiv,
  mergePlayerTurn,
  runEndTurn,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  removeHumanPlayerFromGame,
  isHumanCiv,
  IMPROVEMENTS,
} from "../server/engine.mjs";

function foundCapital(g, civId) {
  const existing = g.cities.find((c) => c.owner === civId);
  if (existing) return existing;
  const settler = g.units.find((u) => u.owner === civId && u.type === "settler");
  assert.ok(settler, "Expected settler for " + civId);
  const tileIdx = settler.r * g.w + settler.q;
  const city = {
    id: "city_" + civId,
    name: "Capital_" + civId,
    owner: civId,
    q: settler.q,
    r: settler.r,
    pop: 2,
    food: 0,
    hp: 20,
    maxHp: 20,
    isCapital: true,
    buildings: [],
    prod: null,
    ownedTiles: [tileIdx],
    workedTiles: [tileIdx],
    loyalty: 100,
  };
  g.cities.push(city);
  g.tiles[tileIdx].cityId = city.id;
  g.tiles[tileIdx].owner = civId;
  g.units = g.units.filter((u) => u.id !== settler.id);
  return city;
}

// ─── TEST 1: WORKER CANNOT BUILD ANY IMPROVEMENT ON A CITY TILE ─────────────
{
  let g = initGame("rome", "caesar", undefined, "mediterranean");
  const city = foundCapital(g, "rome");
  g.civs.rome.techs.push("agriculture", "mining", "roads", "masonry");
  const tileIdx = city.r * g.w + city.q;
  g.tiles[tileIdx].terrain = "plains";

  const worker = {
    id: "w_test_rome",
    type: "worker",
    owner: "rome",
    q: city.q,
    r: city.r,
    hp: 10,
    maxHp: 10,
    moves: 2,
    maxMoves: 2,
    atkBonus: 0,
    charges: 3,
    xp: 0,
    kills: 0,
    ruinsFound: 0,
    loyalty: 100,
  };
  g.units.push(worker);

  assert.equal(isCityTile(g, city.q, city.r), true, "City tile must be detected by isCityTile");
  for (const impId of Object.keys(IMPROVEMENTS)) {
    assert.equal(
      canWorkerBuildImp(g, worker, impId),
      false,
      "Worker must NOT be allowed to build " + impId + " on a city tile"
    );
    const next = buildWorkerImp(g, worker.id, impId);
    assert.equal(next, g, "buildWorkerImp on city tile must be a no-op");
  }
  assert.equal(g.cities.length, 1, "City must remain intact");
  assert.equal(g.tiles[tileIdx].imp, undefined, "City tile must never get an improvement");
  console.log("PASS Test 1: Worker strictly forbidden from building any improvement on a city tile.");
}

// ─── TEST 2: MULTIPLAYER CITIES NEVER VANISH AFTER WORKER BUILDS OR STALE visibleCityIds ─
{
  const humanCivs = ["rome", "carthage"];
  const init = initMultiplayerGame(humanCivs.map((civ) => ({ civ })), "mediterranean");
  let master = init.game;
  const fogByCiv = init.fogByCiv;
  const romeCity = foundCapital(master, "rome");
  const carthCity = foundCapital(master, "carthage");
  master.civs.rome.techs.push("agriculture");
  master.civs.carthage.techs.push("agriculture");

  // Give both players a worker on an adjacent plains tile
  for (const [cid, city] of [["rome", romeCity], ["carthage", carthCity]]) {
    const nq = Math.min(master.w - 1, city.q + 1);
    const nr = city.r;
    const ti = nr * master.w + nq;
    master.tiles[ti].terrain = "plains";
    master.tiles[ti].owner = cid;
    delete master.tiles[ti].cityId;
    master.units.push({
      id: "w_" + cid,
      type: "worker",
      owner: cid,
      q: nq,
      r: nr,
      hp: 10,
      maxHp: 10,
      moves: 2,
      maxMoves: 2,
      atkBonus: 0,
      charges: 3,
      xp: 0,
      kills: 0,
      ruinsFound: 0,
      loyalty: 100,
    });
  }

  for (const cid of humanCivs) {
    const proj = projectStateForCiv(master, cid, fogByCiv[cid], true);
    let view = proj.view;
    // Build a farm on the valid non-city tile
    view = buildWorkerImp(view, "w_" + cid, "farm");
    // Simulate worst-case stale visibleCityIds containing ALL cities even if not in view.cities
    const staleVisibleCities = new Set([romeCity.id, carthCity.id]);
    // Also simulate a rogue client trying to set imp on its own city tile
    const ownCity = cid === "rome" ? romeCity : carthCity;
    view.tiles[ownCity.r * view.w + ownCity.q].imp = "farm";

    master = mergePlayerTurn(master, view, cid, new Set(proj.visibleUnitIds), staleVisibleCities, fogByCiv);
  }

  master = runEndTurn(master);
  for (const cid of humanCivs) {
    fogByCiv[cid] = recomputeFogForCiv(master, cid, fogByCiv[cid]);
    checkMeetingsForCiv(master, cid, fogByCiv[cid]);
  }

  assert.ok(master.cities.some((c) => c.id === romeCity.id), "Rome's city must NEVER vanish!");
  assert.ok(master.cities.some((c) => c.id === carthCity.id), "Carthage's city must NEVER vanish!");
  assert.equal(master.tiles[romeCity.r * master.w + romeCity.q].imp, undefined, "Rome city tile must have no imp");
  assert.equal(master.tiles[carthCity.r * master.w + carthCity.q].imp, undefined, "Carthage city tile must have no imp");
  assert.equal(master.tiles[romeCity.r * master.w + romeCity.q].cityId, romeCity.id, "Rome cityId preserved");
  assert.equal(master.tiles[carthCity.r * master.w + carthCity.q].cityId, carthCity.id, "Carthage cityId preserved");
  console.log("PASS Test 2: Both players' cities remain 100% intact across MP worker builds & stale visibleCityIds.");
}

// ─── TEST 3: AI TAKEOVER WHEN HUMAN PLAYER LEAVES ───────────────────────────
{
  const humanCivs = ["rome", "carthage"];
  const init = initMultiplayerGame(humanCivs.map((civ) => ({ civ })), "mediterranean");
  let g = init.game;
  foundCapital(g, "rome");
  assert.equal(isHumanCiv(g, "rome"), true);
  assert.equal(isHumanCiv(g, "carthage"), true);

  // Carthage player leaves the room -> AI takes over Carthage
  removeHumanPlayerFromGame(g, "carthage");
  assert.equal(isHumanCiv(g, "carthage"), false, "Carthage must no longer be a human civ");
  assert.equal(g.civs.carthage.isPlayer, false, "Carthage isPlayer must be false");
  assert.deepEqual(g.humanCivs, ["rome"], "Only Rome remains in humanCivs");

  // Run 5 turns -> no deadlock, turn advances, Carthage AI actively founds its capital!
  for (let i = 0; i < 5; i++) {
    g = runEndTurn(g);
  }
  assert.equal(g.turn, 6, "Game must advance cleanly to turn 6 without deadlock");
  assert.ok(
    g.cities.some((c) => c.owner === "carthage"),
    "Carthage AI must actively play and found its capital after human left"
  );
  console.log("PASS Test 3: Leaving human player is cleanly handed over to AI (Carthage AI founded its capital & game advanced to Turn 6).");
}

console.log("\nALL V12.5 FIX TESTS PASSED!");
