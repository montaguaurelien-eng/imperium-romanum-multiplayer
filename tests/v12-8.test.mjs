import assert from "node:assert/strict";
import {
  TECHS,
  initGame,
  foundCity,
  canResearch,
  runEndTurn,
  getCivEra,
  encodeSave,
  decodeSave,
  appointMayor,
  dismissMayor,
  techRequirements,
  effectiveTechCost,
  growthNeed,
} from "../server/engine.mjs";

// 1. prerequisite graph
{
  const byId = Object.fromEntries(TECHS.map((t) => [t.id, t]));
  assert.equal(TECHS.length, 48);
  const starts = TECHS.filter((t) => t.era === 1 && techRequirements(t).length === 0).map((t) => t.id).sort();
  assert.deepEqual(starts, ["agriculture", "mining", "pottery", "sailing"]);
  for (const t of TECHS.filter((t) => t.era === 1 && !starts.includes(t.id))) {
    const req = techRequirements(t);
    assert.ok(req.length === 1 || req.length === 2, t.id + " should need 1 or 2 prereqs");
  }
  for (const t of TECHS) {
    for (const r of techRequirements(t)) {
      assert.ok(byId[r], "missing prereq " + r + " for " + t.id);
      assert.ok(byId[r].era <= t.era, t.id + " depends on later era " + r);
    }
  }
  const state = {};
  const visit = (id, stack) => {
    if (state[id] === 2) return;
    if (state[id] === 1) throw new Error("cycle at " + id + " via " + stack.join(">"));
    state[id] = 1;
    for (const r of techRequirements(byId[id])) visit(r, [...stack, id]);
    state[id] = 2;
  };
  for (const t of TECHS) visit(t.id, []);

  const known = new Set();
  let guard = 0;
  while (known.size < 48 && guard++ < 200) {
    let progressed = false;
    for (const t of TECHS) {
      if (known.has(t.id)) continue;
      if (techRequirements(t).every((r) => known.has(r))) {
        known.add(t.id);
        progressed = true;
      }
    }
    assert.ok(progressed, "unreachable techs remain: " + TECHS.filter((t) => !known.has(t.id)).map((t) => t.id).join(","));
  }
  assert.equal(known.size, 48);
  console.log("PASS prerequisite graph", starts.join(", "));
}

// 2. AI respects prerequisites, and old saves with out-of-order techs stay valid
{
  let g = initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: 7 });
  g.humanCivs = [];
  const civ = g.civs.rome;
  const startAvail = TECHS.filter((t) => canResearch(civ, t)).map((t) => t.id).sort();
  assert.deepEqual(startAvail, ["agriculture", "mining", "pottery", "sailing"]);
  for (let i = 0; i < 80; i++) {
    g = runEndTurn(g);
    for (const cid of Object.keys(g.civs)) {
      const c = g.civs[cid];
      const known = new Set(c.techs);
      for (const id of c.techs) {
        const t = TECHS.find((x) => x.id === id);
        for (const r of techRequirements(t)) assert.ok(known.has(r), cid + " has " + id + " without " + r);
      }
    }
  }
  const encoded = encodeSave({ game: g, cam: { x: 0, y: 0, zoom: 1 }, selUnitId: null, selCityId: null, cityOpen: false, introStep: 0 });
  const old = JSON.parse(encoded);
  old.game.civs.rome.techs = ["husbandry", "weaving"];
  delete old.game.speed;
  const decoded = decodeSave(JSON.stringify(old));
  assert.ok(decoded.game.civs.rome.techs.includes("husbandry"));
  assert.equal(decoded.game.speed ?? "normal", "normal");
  console.log("PASS AI prerequisites + old save", g.turn);
}

// 3. duration normal vs fast
{
  function sim(seed, speed) {
    let g = initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: seed, speed });
    g.humanCivs = [];
    let all48 = null;
    for (let i = 0; i < 650; i++) {
      g = runEndTurn(g);
      const best = Math.max(...Object.keys(g.civs).map((c) => g.civs[c].techs.length));
      if (best >= 48) { all48 = g.turn; break; }
    }
    return all48;
  }
  const normal = [11, 22, 33].map((s) => sim(s, "normal"));
  const fast = [11, 22, 33].map((s) => sim(s, "fast"));
  const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  console.log("duration normal", normal, "avg", avg(normal).toFixed(1), "fast", fast, "avg", avg(fast).toFixed(1));
  assert.ok(avg(normal) > 320 && avg(normal) < 480, "normal should be around 400");
  assert.ok(avg(fast) > 150 && avg(fast) < 260, "fast should be around 200");
  assert.ok(avg(fast) < avg(normal) * 0.7, "fast should be clearly shorter");
  const gn = initGame("rome", "caesar", undefined, { speed: "normal" });
  const gf = initGame("rome", "caesar", undefined, { speed: "fast" });
  assert.ok(effectiveTechCost(gf, TECHS[0]) < effectiveTechCost(gn, TECHS[0]));
  assert.ok(growthNeed(gf, 3) < growthNeed(gn, 3));
  console.log("PASS durations");
}

// 4. mayor assigns tiles and production, then returns control
{
  let g = initGame("rome", "caesar", undefined, { mapType: "mediterranean", mapSeed: 5 });
  const settler = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  const city = foundCity(g, "rome", settler.q, settler.r, settler.id);
  g.civs.rome.spec = "science";
  g = appointMayor(g, city.id, ["science", "gold"]);
  const appointed = g.cities.find((c) => c.id === city.id);
  assert.deepEqual(appointed.mayor.goals, ["science", "gold"]);
  const goldBefore = g.civs.rome.gold;
  g = runEndTurn(g);
  const after = g.cities.find((c) => c.id === city.id);
  assert.ok(after.mayor?.goals?.length === 2, "mayor stays appointed");
  assert.ok(after.prod, "mayor should choose a construction");
  assert.ok(g.civs.rome.gold >= goldBefore - 5, "mayor must not buy with gold");
  assert.ok(g.log.some((l) => l.includes("maire lance")), "log mentions mayor construction");
  g = dismissMayor(g, city.id);
  const manual = g.cities.find((c) => c.id === city.id);
  assert.ok(!manual.mayor || !manual.mayor.goals?.length, "control returned");
  const prodBefore = manual.prod ? manual.prod.id : null;
  manual.prod = null;
  g = runEndTurn(g);
  const later = g.cities.find((c) => c.id === city.id);
  assert.equal(later.prod, null, "without mayor, idle city stays idle");
  console.log("PASS mayor", prodBefore);
}

console.log("ALL V12.8 TESTS PASSED");
