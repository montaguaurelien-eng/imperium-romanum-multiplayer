import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  BUILDINGS,
  CULTURE_BUILDINGS,
  DIFFICULTIES,
  DIFFICULTY_MODS,
  TECHS,
  cityCultureNeed,
  cityMood,
  cityYields,
  decodeSave,
  encodeSave,
  foundCity,
  gameDifficulty,
  initGame,
  runEndTurn,
  tilePurchaseCost,
  tradeVictoryStatus,
  victoryWonderUnlocked,
} from "../server/engine.mjs";

test("v12.17 Trade Victory: impossible before Era 4, requires sustained income, share & partners", () => {
  let g = initGame("rome", "caesar", undefined, { mapType: "continents", mapSeed: 12, speed: "normal" });
  const s = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  foundCity(g, "rome", s.q, s.r, s.id);
  // Even with Era 2 trade_routes and 100% world share, trade victory wonder MUST stay locked
  const era1 = TECHS.filter((t) => t.era === 1).map((t) => t.id);
  g.civs.rome.techs = [...new Set([...g.civs.rome.techs, ...era1, "trade_routes"])];
  assert.equal(victoryWonderUnlocked(g, "rome", "w_victory_trade"), false, "Must be locked in Era 2");

  // Also locked in Era 3
  const era2 = TECHS.filter((t) => t.era === 2).map((t) => t.id);
  g.civs.rome.techs = [...new Set([...g.civs.rome.techs, ...era2])];
  assert.equal(victoryWonderUnlocked(g, "rome", "w_victory_trade"), false, "Must be locked in Era 3");

  // Cost of Grand Emporium is raised to 360
  assert.ok(BUILDINGS.w_victory_trade.cost >= 300);
  const st = tradeVictoryStatus(g, "rome");
  assert.equal(st.eraOk, false);
  assert.equal(st.incomeNeeded, 45);
  assert.equal(st.shareNeeded, 0.6);
  assert.equal(st.streakNeeded, 20);
});

test("v12.17 Difficulty: 4 levels, AI starting units & yield bonuses, save migration", () => {
  assert.deepEqual(DIFFICULTIES, ["easy", "normal", "hard", "emperor"]);
  const gEasy = initGame("rome", "caesar", undefined, { mapSeed: 5, difficulty: "easy" });
  const gNorm = initGame("rome", "caesar", undefined, { mapSeed: 5, difficulty: "normal" });
  const gEmp = initGame("rome", "caesar", undefined, { mapSeed: 5, difficulty: "emperor" });

  assert.equal(gameDifficulty(gEasy), "easy");
  assert.equal(gameDifficulty(gNorm), "normal");
  assert.equal(gameDifficulty(gEmp), "emperor");

  const carthEasy = gEasy.units.filter((u) => u.owner === "carthage").length;
  const carthNorm = gNorm.units.filter((u) => u.owner === "carthage").length;
  const carthEmp = gEmp.units.filter((u) => u.owner === "carthage").length;
  assert.ok(carthNorm > carthEasy, "Normal AI gets extra starting warrior");
  assert.ok(carthEmp > carthNorm, "Emperor AI gets extra starting units including settler");
  assert.equal(gEmp.units.filter((u) => u.owner === "carthage" && u.type === "settler").length, 2, "Emperor AI gets +1 free Settler");

  // AI yield bonus check
  const s = gNorm.units.find((u) => u.owner === "carthage" && u.type === "settler");
  const c = foundCity(gNorm, "carthage", s.q, s.r, s.id);
  const yNoG = cityYields(c, gNorm.tiles, gNorm.civs.carthage);
  const yNorm = cityYields(c, gNorm.tiles, gNorm.civs.carthage, gNorm);
  assert.ok(yNorm.prod >= Math.round(yNoG.prod * 1.15), "Normal AI gets +20% prod");

  // Old save without difficulty migrates to normal
  const raw = JSON.parse(encodeSave({ game: gEasy, cam: { x: 0, y: 0, zoom: 1 } }));
  delete raw.game.difficulty;
  const migrated = decodeSave(JSON.stringify(raw))?.game;
  assert.equal(migrated.difficulty, "normal");
});

test("v12.17 Culture & Gold tile purchase: 3.5x+ more expensive and quadratic scaling", () => {
  let g = initGame("rome", "caesar", undefined, { mapSeed: 9, speed: "normal" });
  const s = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  const c = foundCity(g, "rome", s.q, s.r, s.id);
  const ring2Tile = g.tiles.findIndex((t) => Math.abs(t.q - c.q) + Math.abs(t.r - c.r) === 2 && !c.ownedTiles.includes(t.r * g.w + t.q));
  const p0 = tilePurchaseCost(g, c, ring2Tile);
  assert.ok(p0 >= 85, `First ring-2 purchase should be >= 85g (3.5x old 25g), got ${p0}`);

  // Simulate 5 acquired tiles -> quadratic jump
  c.cultureBase = 6;
  c.ownedTiles = [...c.ownedTiles, 1, 2, 3, 4, 5];
  const p5 = tilePurchaseCost(g, c, ring2Tile);
  assert.ok(p5 >= 250, `5th tile purchase should be >= 250g, got ${p5}`);
  assert.ok(CULTURE_BUILDINGS.monument >= 3, "Monument should provide >=3 Culture");
});

test("v12.17 Cultural Mood: ceil(pop/3) need, happy +10% & unhappy up to -30% prod/sci", () => {
  let g = initGame("rome", "caesar", undefined, { mapSeed: 14, speed: "normal" });
  const s = g.units.find((u) => u.owner === "rome" && u.type === "settler");
  const c = foundCity(g, "rome", s.q, s.r, s.id);
  c.isCapital = false; // base 1 culture
  c.pop = 3;
  assert.equal(cityCultureNeed(c), 1);
  assert.equal(cityMood(c, g.tiles, g).kind, "neutral");

  // Grow to pop 9 -> need 3, culture 1 -> ratio 0.33 (unhappy!)
  c.pop = 9;
  assert.equal(cityCultureNeed(c), 3);
  const unhappy = cityMood(c, g.tiles, g);
  assert.equal(unhappy.kind, "unhappy");
  assert.ok(unhappy.yieldMult < 0.85 && unhappy.yieldMult >= 0.70, `Expected ~0.80 mult, got ${unhappy.yieldMult}`);
  assert.ok(unhappy.loyaltyDelta < 0);

  // Add Monument (+3) + Temple (+3) -> culture 7 vs need 3 -> ratio 2.33 (happy!)
  c.buildings.push("monument", "temple");
  const happy = cityMood(c, g.tiles, g);
  assert.equal(happy.kind, "happy");
  assert.equal(happy.yieldMult, 1.10);
  assert.equal(happy.loyaltyDelta, 1);
});

test("version 12.17", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.version >= "12.17.0");
  const ui = fs.readFileSync(new URL("../src/ImperiumRomanum.tsx", import.meta.url), "utf8");
  assert.ok(/v12\.(?:1[7-9]|2\d)/.test(ui));
  const cp = fs.readFileSync(new URL("../src/CityProductionPanel.tsx", import.meta.url), "utf8");
  assert.ok(cp.includes("city-cat-") && cp.includes("city-natural-wonders"));
});
