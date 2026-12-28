import assert from "node:assert/strict";
import {
  initGame,
  initMultiplayerGame,
  foundCity,
  runEndTurn,
  projectStateForCiv,
  mergePlayerTurn,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  nextId,
} from "../server/engine.mjs";

// ─── TEST 1: SOLO — CITY BUILDS WARRIOR, UNIQUE ID, VALID OWNER & MOVES ────
{
  let g = initGame("rome", "caesar", undefined, "mediterranean");
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  assert.ok(settler);
  const city = foundCity(g, "rome", settler.q, settler.r, settler.id);
  city.prod = { kind: "unit", id: "warrior", progress: 0, cost: 8 };

  const beforeIds = new Set(g.units.map((u) => u.id));
  let built = null;
  for (let t = 0; t < 15; t++) {
    g = runEndTurn(g);
    built = g.units.find((u) => u.owner === "rome" && u.type === "warrior" && !beforeIds.has(u.id));
    if (built) break;
  }
  assert.ok(built, "City must finish building Warrior");
  assert.equal(built.owner, "rome");
  assert.ok(built.hp > 0 && built.moves > 0, "Freshly built Warrior must have HP > 0 and moves > 0");
  assert.equal(new Set(g.units.map((u) => u.id)).size, g.units.length, "All unit IDs must be strictly unique");
  console.log("PASS Test 1 (Solo): City builds Warrior cleanly with unique ID:", built.id);
}

// ─── TEST 2: MULTIPLAYER — CROSS-CLIENT ID COLLISION GUARD (UNITS & CITIES) ─
{
  const humanCivs = ["rome", "carthage"];
  const init = initMultiplayerGame(humanCivs.map((civ) => ({ civ })), "mediterranean");
  let master = init.game;
  const fogByCiv = init.fogByCiv;

  const romeSettler = master.units.find((u) => u.owner === "rome" && u.type === "settler");
  const romeCity = foundCity(master, "rome", romeSettler.q, romeSettler.r, romeSettler.id);
  const romeWarrior = master.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(romeCity && romeWarrior);

  // Carthage submits a turn where its client generated the EXACT SAME city ID and warrior ID as Rome!
  const proj = projectStateForCiv(master, "carthage", fogByCiv.carthage, true);
  const view = proj.view;
  const carthSettler = view.units.find((u) => u.owner === "carthage" && u.type === "settler");
  assert.ok(carthSettler);
  const carthCity = foundCity(view, "carthage", carthSettler.q, carthSettler.r, carthSettler.id);
  carthCity.id = romeCity.id; // Simulate legacy/cross-client city ID collision!
  view.tiles[carthCity.r * view.w + carthCity.q].cityId = carthCity.id;

  // Simulate Carthage buying a warrior whose ID collides with Rome's warrior!
  view.units.push({
    id: romeWarrior.id,
    type: "warrior",
    owner: "carthage",
    q: carthCity.q,
    r: carthCity.r,
    hp: 12,
    maxHp: 12,
    moves: 2,
    maxMoves: 2,
    atkBonus: 0,
    xp: 0,
    kills: 0,
    ruinsFound: 0,
    loyalty: 100,
  });

  master = mergePlayerTurn(master, view, "carthage", new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), fogByCiv);

  // Verify ZERO ID collisions and BOTH cities & BOTH warriors exist!
  assert.equal(master.cities.length, 2, "Both Rome and Carthage cities must exist after merge");
  assert.equal(new Set(master.cities.map((c) => c.id)).size, 2, "City IDs must be strictly unique");
  assert.equal(new Set(master.units.map((u) => u.id)).size, master.units.length, "Unit IDs must be strictly unique");

  const mergedCarthCity = master.cities.find((c) => c.owner === "carthage");
  const mergedCarthWarrior = master.units.find((u) => u.owner === "carthage" && u.q === mergedCarthCity.q && u.r === mergedCarthCity.r);
  assert.ok(mergedCarthCity && mergedCarthWarrior, "Carthage city and freshly built warrior must both exist on the city tile");
  assert.equal(master.tiles[mergedCarthCity.r * master.w + mergedCarthCity.q].cityId, mergedCarthCity.id, "Tile cityId must match deduplicated city ID");

  // Run a full turn and verify Carthage's projected view sees both its city and its warrior cleanly
  master = runEndTurn(master);
  fogByCiv.carthage = recomputeFogForCiv(master, "carthage", fogByCiv.carthage);
  checkMeetingsForCiv(master, "carthage", fogByCiv.carthage);
  const nextProj = projectStateForCiv(master, "carthage", fogByCiv.carthage, true);
  assert.ok(nextProj.view.cities.some((c) => c.owner === "carthage"), "Carthage sees its city");
  assert.ok(nextProj.view.units.some((u) => u.owner === "carthage" && u.type === "warrior"), "Carthage sees its warrior");
  console.log("PASS Test 2 (Multiplayer): Cross-client city & unit ID collisions automatically deduplicated; both selectable.");
}

// ─── TEST 3: nextId FORMAT INCLUDES SESSION TAG ─────────────────────────────
{
  const a = nextId("u");
  const b = nextId("u");
  assert.notEqual(a, b);
  assert.match(a, /^u_[a-z0-9-]+_\d+$/i, "nextId must include session tag to prevent cross-client collisions");
  console.log("PASS Test 3 (nextId): globally unique format verified:", a);
}

console.log("\nALL V12.6 CITY & UNIT SELECTION ENGINE TESTS PASSED!");
