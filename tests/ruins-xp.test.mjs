import assert from "node:assert/strict";
import {
  initGame,
  rollRuinReward,
  triggerPoi,
  xpAttackBonus,
  nextXpThreshold,
  unitAtk,
  awardUnitXp,
  isDiscoverer,
} from "../server/engine.mjs";

// ─── 1. 10,000 RUIN DRAWS DISTRIBUTION & 0 DIRECT atkBonus ──────────────────
{
  const N = 10000;
  const counts = { map: 0, gold: 0, science: 0, xp: 0 };
  for (let i = 0; i < N; i++) {
    const kind = rollRuinReward();
    assert.ok(kind in counts, "Unexpected reward kind: " + kind);
    counts[kind]++;
  }
  const pct = {
    map: (counts.map / N) * 100,
    gold: (counts.gold / N) * 100,
    science: (counts.science / N) * 100,
    xp: (counts.xp / N) * 100,
  };
  console.log(
    `10 000 tirages rollRuinReward : Carte=${pct.map.toFixed(2)}% (${counts.map}), Or=${pct.gold.toFixed(2)}% (${counts.gold}), Science=${pct.science.toFixed(2)}% (${counts.science}), +5 XP=${pct.xp.toFixed(2)}% (${counts.xp})`
  );
  assert.ok(Math.abs(pct.map - 30.0) <= 2.0, "Map frequency out of ±2% tolerance: " + pct.map);
  assert.ok(Math.abs(pct.gold - 70 / 3) <= 2.0, "Gold frequency out of ±2% tolerance: " + pct.gold);
  assert.ok(Math.abs(pct.science - 70 / 3) <= 2.0, "Science frequency out of ±2% tolerance: " + pct.science);
  assert.ok(Math.abs(pct.xp - 70 / 3) <= 2.0, "XP frequency out of ±2% tolerance: " + pct.xp);

  // Also test real triggerPoi() over 1000 ruins: 0 direct u.atkBonus increments, exact +5 XP on XP ruins
  const g = initGame("rome", "caesar", undefined, "mediterranean");
  const warrior = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(warrior, "Expected starting Roman warrior");
  const startAtkBonus = warrior.atkBonus;
  const tile = g.tiles[warrior.r * g.w + warrior.q];
  let xpRuins = 0;
  for (let i = 0; i < 1000; i++) {
    const prevXp = warrior.xp ?? 0;
    tile.poi = "ruin";
    triggerPoi(g, warrior, tile);
    assert.equal(warrior.atkBonus, startAtkBonus, "Ruins must NEVER increment u.atkBonus directly!");
    if ((warrior.xp ?? 0) > prevXp) {
      assert.equal((warrior.xp ?? 0) - prevXp, 5, "XP ruin must grant exactly +5 XP");
      xpRuins++;
    }
  }
  assert.ok(xpRuins > 180 && xpRuins < 290, "Expected ~233 XP ruins in 1000 draws, got " + xpRuins);
  assert.equal(isDiscoverer(warrior), true, "Discoverer title must activate after >= 3 ruins");
  console.log(`PASS Test 1 (Ruins distribution & triggerPoi): 0 direct +1 ATT across 1000 ruins (${xpRuins} XP ruins).`);
}

// ─── 2. EXACT XP ATTACK THRESHOLDS (10 / 30 / 100 XP) ───────────────────────
{
  const expected = [
    [0, 0, 10],
    [5, 0, 10],
    [9, 0, 10],
    [10, 1, 30],
    [29, 1, 30],
    [30, 2, 100],
    [99, 2, 100],
    [100, 3, null],
    [250, 3, null],
  ];
  const g = initGame("rome", "caesar", undefined, "mediterranean");
  const warrior = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(warrior);
  warrior.xp = 0;
  const baseAtk = unitAtk(warrior, g);

  for (const [xp, bonus, nextT] of expected) {
    assert.equal(xpAttackBonus(xp), bonus, `xpAttackBonus(${xp}) must be ${bonus}`);
    assert.equal(nextXpThreshold(xp), nextT, `nextXpThreshold(${xp}) must be ${nextT}`);
    warrior.xp = xp;
    assert.equal(unitAtk(warrior, g), baseAtk + bonus, `unitAtk at ${xp} XP must be baseAtk + ${bonus}`);
  }
  console.log("PASS Test 2 (xpAttackBonus & unitAtk): exact tiers 0/5/9->+0, 10/29->+1, 30/99->+2, 100/250->+3.");
}

// ─── 3. WARRIOR GAINING +5 XP STEP BY STEP FROM RUINS ───────────────────────
{
  const g = initGame("rome", "caesar", undefined, "mediterranean");
  const warrior = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(warrior);
  warrior.xp = 0;
  const baseAtk = unitAtk(warrior, g);
  const startAtkBonus = warrior.atkBonus;

  const promotedAt = [];
  for (let step = 1; step <= 30; step++) {
    const res = awardUnitXp(warrior, 5, g);
    assert.equal(warrior.xp, step * 5);
    assert.equal(warrior.atkBonus, startAtkBonus, "atkBonus must stay untouched by XP");
    if (res.promoted) promotedAt.push([warrior.xp, res.nextBonus]);
    const expectedBonus = warrior.xp >= 100 ? 3 : warrior.xp >= 30 ? 2 : warrior.xp >= 10 ? 1 : 0;
    assert.equal(unitAtk(warrior, g), baseAtk + expectedBonus);
  }
  assert.deepEqual(promotedAt, [
    [10, 1],
    [30, 2],
    [100, 3],
  ], "Promotions must happen ONLY at 10, 30, and 100 XP");
  console.log("PASS Test 3 (Step-by-step +5 XP): promotions triggered strictly at 10, 30, and 100 XP (max +3 ATT).");
}

// ─── 4. ATLANTIS SANCTUARY STILL GRANTS ATLAS ───────────────────────────────
{
  const g = initGame("rome", "caesar", undefined, "mediterranean");
  const warrior = g.units.find((u) => u.owner === "rome" && u.type === "warrior");
  assert.ok(warrior);
  const tile = g.tiles[warrior.r * g.w + warrior.q];
  tile.poi = "atlantis";
  triggerPoi(g, warrior, tile);
  assert.ok(g.claimedGreatPeople.includes("gp_atlas"), "Atlantis sanctuary must still grant Atlas Great Person");
  console.log("PASS Test 4 (Atlantis sanctuary): Atlas Great Person intact.");
}

console.log("\nALL RUINS & XP NON-REGRESSION TESTS PASSED!");
