import assert from "node:assert/strict";
import {
  initGame,
  initMultiplayerGame,
  runEndTurn,
  TECHS,
  resolveChoiceEvent,
  resolveCatastrophe,
  projectStateForCiv,
  mergePlayerTurn,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  isDarkAge,
  DARK_AGE_DURATION,
} from "../server/engine.mjs";

function foundCapitalIfNeeded(g, civId) {
  if (g.cities.some((c) => c.owner === civId)) return;
  const settler = g.units.find((u) => u.owner === civId && u.type === "settler");
  assert.ok(settler, "Expected settler for " + civId);
  const cityId = "test_city_" + civId;
  const tileIdx = settler.r * g.w + settler.q;
  g.cities.push({
    id: cityId,
    name: "TestCapital_" + civId,
    owner: civId,
    q: settler.q,
    r: settler.r,
    pop: 3,
    food: 0,
    hp: 20,
    maxHp: 20,
    isCapital: true,
    buildings: [],
    prod: null,
    ownedTiles: [tileIdx],
    workedTiles: [tileIdx],
    loyalty: 100,
  });
  g.units = g.units.filter((u) => u.id !== settler.id);
}

// ─── TEST 1: SOLO MODE (runEndTurn) ─────────────────────────────────────────
{
  let g = initGame("rome", "caesar", undefined, "mediterranean");
  foundCapitalIfNeeded(g, "rome");
  g.civs.rome.gold = 500;
  g.turn = 12;

  // Schedule Dark Age, Choice Event, and Catastrophe to trigger together on turn 13
  g.darkAge = {
    era: 1,
    triggered: [],
    nextTurn: 13,
    remaining: 0,
    activeEra: 1,
    cooldownUntil: 0,
    notice: null,
  };
  g.choiceEvents = {
    era: 1,
    eraStart: 1,
    count: 0,
    target: 8,
    nextTurn: 13,
    lastTurn: 0,
    lastRandomTurn: 0,
    seen: [],
    pending: null,
    followups: [],
    history: [],
  };
  g.catastrophes = {
    civs: {
      rome: { done: [], scheduled: { "1": 13 }, startEra: 1, eraStart: { "1": 1 } },
    },
    pending: [],
    history: [],
    notices: [],
  };
  g.cityRebellionAlerts = ["Test rebellion alert on turn 12"];

  const era1 = TECHS.filter((t) => t.era === 1).map((t) => t.id);
  g.civs.rome.techs = [...new Set([...g.civs.rome.techs, ...era1.slice(0, 8)])];

  // Advance to turn 13 -> Dark Age + Choice Event + Catastrophe all fire
  g = runEndTurn(g);
  assert.equal(g.turn, 13);
  assert.equal(g.cityRebellionAlerts?.length ?? 0, 0, "cityRebellionAlerts must be cleared by runEndTurn");
  assert.equal(g.darkAge?.notice?.kind, "start", "Dark Age start notice must fire on turn 13");
  assert.equal(isDarkAge(g), true, "Dark Age must be active");
  assert.equal(g.darkAge?.remaining, DARK_AGE_DURATION);
  assert.ok(g.choiceEvents?.pending, "Choice event must fire on turn 13");
  assert.equal(g.catastrophes?.pending.length, 1, "Catastrophe must fire on turn 13");

  const firstEventId = g.choiceEvents.pending.id;
  const firstCatId = g.catastrophes.pending[0].id;

  // Resolve choice event and catastrophe, intentionally leaving darkAge.notice set
  // to verify runEndTurn never leaks it into subsequent turns
  g = resolveChoiceEvent(g, 0);
  assert.equal(g.choiceEvents?.pending, null, "Choice event pending must be null after resolution");
  g = resolveCatastrophe(g, 0);
  assert.equal(g.catastrophes?.pending.length, 0, "Catastrophe pending must be empty after resolution");

  let startNotices = 0;
  let endNotices = 0;
  for (let i = 0; i < DARK_AGE_DURATION + 3; i++) {
    if (i === 2) {
      assert.equal(isDarkAge(g), true);
      g.civs.rome.techs = [...new Set([...g.civs.rome.techs, ...era1.slice(0, 12)])];
    } else if (i < 2) assert.equal(isDarkAge(g), true);
    g = runEndTurn(g);
    if (g.darkAge?.notice?.kind === "start") startNotices++;
    if (g.darkAge?.notice?.kind === "end") endNotices++;
    if (g.choiceEvents?.pending) {
      assert.notEqual(
        g.choiceEvents.pending.id,
        firstEventId,
        "Resolved choice event must NEVER reappear on turn " + g.turn
      );
      g = resolveChoiceEvent(g, 0);
    }
    if (g.catastrophes?.pending.length) {
      assert.notEqual(
        g.catastrophes.pending[0].id,
        firstCatId,
        "Resolved catastrophe must NEVER reappear on turn " + g.turn
      );
      g = resolveCatastrophe(g, 0);
    }
  }
  assert.equal(startNotices, 0, "Dark Age start notice must NOT reappear on any subsequent turn");
  assert.equal(endNotices, 1, "Dark Age end notice must appear exactly once");
  console.log("PASS Test 1 (Solo): Dark Age + Choice Event + Catastrophe never repeat across 13 turns.");
}

// ─── TEST 2: MULTIPLAYER / HOTSEAT MODE (mergePlayerTurn + runEndTurn) ──────
{
  const humanCivs = ["rome", "carthage"];
  const init = initMultiplayerGame(humanCivs.map((civ) => ({ civ })), "mediterranean");
  let master = init.game;
  const fogByCiv = init.fogByCiv;
  foundCapitalIfNeeded(master, "rome");
  foundCapitalIfNeeded(master, "carthage");
  master.civs.rome.gold = 500;
  master.civs.carthage.gold = 500;
  master.turn = 12;

  master.darkAge = {
    era: 1,
    triggered: [],
    nextTurn: 13,
    remaining: 0,
    activeEra: 1,
    cooldownUntil: 0,
    notice: null,
  };
  master.choiceEvents = {
    era: 1,
    eraStart: 1,
    count: 0,
    target: 8,
    nextTurn: 13,
    lastTurn: 0,
    lastRandomTurn: 0,
    seen: [],
    pending: null,
    followups: [],
    history: [],
  };
  master.catastrophes = {
    civs: {
      rome: { done: [], scheduled: { "1": 13 }, startEra: 1, eraStart: { "1": 1 } },
      carthage: { done: [], scheduled: { "1": 13 }, startEra: 1, eraStart: { "1": 1 } },
    },
    pending: [],
    history: [],
    notices: [],
  };

  const era1 = TECHS.filter((t) => t.era === 1).map((t) => t.id);
  master.civs.rome.techs = [...new Set([...master.civs.rome.techs, ...era1.slice(0, 8)])];

  // Trigger turn 13
  master = runEndTurn(master);
  for (const hcid of humanCivs) {
    fogByCiv[hcid] = recomputeFogForCiv(master, hcid, fogByCiv[hcid]);
    checkMeetingsForCiv(master, hcid, fogByCiv[hcid]);
  }
  assert.equal(master.darkAge?.notice?.kind, "start");
  assert.ok(master.choiceEvents?.pending, "Host choice event must fire on turn 13");
  const firstEventId = master.choiceEvents.pending.id;
  const firstRomeCatId = master.catastrophes?.pending.find((p) => p.civ === "rome")?.id;
  assert.ok(firstRomeCatId, "Rome catastrophe must fire on turn 13");

  // Helper: play one full MP turn for all human players + runEndTurn
  function playMpCycle(resolveAll) {
    const seenNotices = { rome: null, carthage: null };
    const seenRomeEvent = { id: null };
    const seenRomeCat = { id: null };

    for (const hcid of humanCivs) {
      const proj = projectStateForCiv(master, hcid, fogByCiv[hcid], true);
      let view = proj.view;
      seenNotices[hcid] = view.darkAge?.notice?.kind ?? null;
      if (hcid === "rome") {
        seenRomeEvent.id = view.choiceEvents?.pending?.id ?? null;
        seenRomeCat.id = view.catastrophes?.pending[0]?.id ?? null;
      }
      if (resolveAll) {
        if (view.darkAge?.notice) {
          view = { ...view, darkAge: { ...view.darkAge, notice: null } };
        }
        if (view.choiceEvents?.pending) {
          view = resolveChoiceEvent(view, 0);
        }
        while (view.catastrophes?.pending.length) {
          view = resolveCatastrophe(view, 0);
        }
      }
      master = mergePlayerTurn(master, view, hcid, new Set(proj.visibleUnitIds), new Set(proj.visibleCityIds), fogByCiv);
    }

    master = runEndTurn(master);
    for (const hcid of humanCivs) {
      fogByCiv[hcid] = recomputeFogForCiv(master, hcid, fogByCiv[hcid]);
      checkMeetingsForCiv(master, hcid, fogByCiv[hcid]);
    }
    return { seenNotices, seenRomeEvent: seenRomeEvent.id, seenRomeCat: seenRomeCat.id };
  }

  // Turn 13: Both players must see Dark Age start notice; Rome resolves choice event & catastrophe
  const turn13 = playMpCycle(true);
  assert.equal(turn13.seenNotices.rome, "start", "Rome must see Dark Age start on turn 13");
  assert.equal(turn13.seenNotices.carthage, "start", "Carthage must ALSO see Dark Age start on turn 13");
  assert.equal(turn13.seenRomeEvent, firstEventId);
  assert.equal(turn13.seenRomeCat, firstRomeCatId);

  // Turns 14..26 (all remaining Dark Age turns + end + 2 turns after)
  let laterStartRome = 0;
  let laterStartCarthage = 0;
  let endRome = 0;
  let endCarthage = 0;

  for (let i = 0; i < DARK_AGE_DURATION + 3; i++) {
    if (i === 2) {
      assert.equal(isDarkAge(master), true);
      master.civs.rome.techs = [...new Set([...master.civs.rome.techs, ...era1.slice(0, 12)])];
    }
    const res = playMpCycle(true);
    if (res.seenNotices.rome === "start") laterStartRome++;
    if (res.seenNotices.carthage === "start") laterStartCarthage++;
    if (res.seenNotices.rome === "end") endRome++;
    if (res.seenNotices.carthage === "end") endCarthage++;
    assert.notEqual(
      res.seenRomeEvent,
      firstEventId,
      "MP: Resolved choice event must NEVER reappear (turn " + (master.turn - 1) + ")"
    );
    assert.notEqual(
      res.seenRomeCat,
      firstRomeCatId,
      "MP: Resolved catastrophe must NEVER reappear (turn " + (master.turn - 1) + ")"
    );
  }

  assert.equal(laterStartRome, 0, "MP: Rome must never re-see Dark Age start notice");
  assert.equal(laterStartCarthage, 0, "MP: Carthage must never re-see Dark Age start notice");
  assert.equal(endRome, 1, "MP: Rome must see Dark Age end notice exactly once");
  assert.equal(endCarthage, 1, "MP: Carthage must see Dark Age end notice exactly once");
  console.log("PASS Test 2 (Multiplayer / Hotseat): Dark Age + Choice Event + Catastrophe never repeat across 13 MP cycles.");
}

// ─── TEST 3: INVASIONS NOTICE NEVER REPEATS ─────────────────────────────────
{
  let g = initGame("rome", "caesar", undefined, "mediterranean");
  foundCapitalIfNeeded(g, "rome");
  g.turn = 40;
  g.invasions = {
    status: "active",
    nextTurn: 39,
    remaining: 3,
    elapsed: 17,
    dispersing: false,
    notice: { kind: "start", count: 60 },
  };
  g = runEndTurn(g);
  assert.equal(g.invasions?.notice, null, "Invasions start notice must be cleared on next turn");
  g = runEndTurn(g);
  assert.equal(g.invasions?.notice, null, "Invasions notice must remain null while active");
  g = runEndTurn(g);
  assert.equal(g.invasions?.notice?.kind, "end", "Invasions end notice must fire once when remaining hits 0");
  g = runEndTurn(g);
  assert.equal(g.invasions?.notice, null, "Invasions end notice must not repeat on the turn after");
  console.log("PASS Test 3 (Invasions): Invasions start/end notices each appear once and never repeat.");
}

console.log("\nALL DARK AGE & EVENT NON-REGRESSION TESTS PASSED!");
