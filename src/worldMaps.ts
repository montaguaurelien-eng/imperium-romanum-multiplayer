import {
  ensureViableStarts,
  isContestedMap,
  scaledCount,
  CIV_IDS,
  CIVS,
  MAP_H,
  MAP_W,
  TERRAINS,
  forEachHexInRadius,
  hexDist,
  idx,
  inBounds,
  neighbors,
  setMapWrapX,
  wrapQ,
  wrappedDeltaQ,
  atlantisCluster,
  seededRand,
  type CivId,
  type TerrainId,
  type Tile,
} from "./engine";

export type WorldMapKind = "pangaea" | "earth" | "archipelago";

export interface WorldMapResult {
  tiles: Tile[];
  atlantisTiles: [number, number][];
  starts: Record<CivId, [number, number]>;
  seed: number;
  nameFr: string;
  nameEn: string;
}

type Pt = [number, number];

const NAMES: Record<WorldMapKind, [string, string]> = {
  pangaea: ["Pangée", "Pangaea"],
  earth: ["Terre", "Earth"],
  archipelago: ["Archipel", "Archipelago"],
};

function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number, periodX = 0): number {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const wx0 = periodX > 0 ? ((x0 % periodX) + periodX) % periodX : x0;
  const wx1 = periodX > 0 ? (((x0 + 1) % periodX) + periodX) % periodX : x0 + 1;
  const a = hash2(wx0, y0, seed), b = hash2(wx1, y0, seed);
  const c = hash2(wx0, y0 + 1, seed), d = hash2(wx1, y0 + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x: number, y: number, seed: number, periodX = 0): number {
  const p1 = periodX > 0 ? Math.max(2, Math.round(periodX)) : 0;
  const p2 = p1 > 0 ? p1 * 2 : 0;
  const p3 = p1 > 0 ? p1 * 4 : 0;
  return valueNoise(x, y, seed, p1) * 0.55 + valueNoise(x * 2, y * 2, seed + 19, p2) * 0.3 + valueNoise(x * 4, y * 4, seed + 47, p3) * 0.15;
}

function inEllipse(q: number, r: number, cx: number, cy: number, rx: number, ry: number, ang = 0, wrap = true): boolean {
  const dx = wrap ? wrappedDeltaQ(cx, q, true, MAP_W) : q - cx;
  const dy = r - cy, c = Math.cos(ang), s = Math.sin(ang);
  const x = dx * c + dy * s, y = -dx * s + dy * c;
  return (x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1;
}

function pointInPoly(x: number, y: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
  }
  return inside;
}

function lonLatToTile(lon: number, lat: number): Pt {
  const q = wrapQ(Math.round(((lon + 180) / 360) * MAP_W), MAP_W);
  const r = ((84 - lat) / 142) * (MAP_H - 1);
  return [q, r];
}

function tileLonLat(q: number, r: number): Pt {
  const lon = (q / Math.max(1, MAP_W)) * 360 - 180;
  const lat = 84 - (r / Math.max(1, MAP_H - 1)) * 142;
  return [lon, lat];
}

// Tracé fixe de la Terre, en longitude/latitude. Les côtes sont volontairement simplifiées mais reconnaissables.
const EARTH_LAND: Pt[][] = [
  // Amérique du Nord
  [[-168, 66], [-156, 71], [-140, 70], [-128, 70], [-110, 73], [-95, 74], [-82, 73], [-70, 68], [-64, 60], [-56, 52], [-66, 45], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-81, 25], [-90, 29], [-97, 26], [-97, 22], [-105, 22], [-110, 24], [-114, 28], [-117, 32], [-122, 37], [-124, 42], [-124, 48], [-130, 54], [-136, 58], [-148, 60], [-158, 58], [-166, 60], [-168, 66]],
  // Alaska / nord-ouest
  [[-168, 66], [-160, 71], [-152, 70], [-148, 70], [-156, 66], [-165, 64], [-168, 66]],
  // Groenland
  [[-68, 76], [-60, 82], [-42, 83], [-22, 76], [-20, 70], [-32, 66], [-44, 60], [-52, 64], [-58, 68], [-68, 76]],
  // Amérique du Sud
  [[-80, 8], [-77, 8], [-72, 12], [-64, 10], [-60, 8], [-52, 4], [-48, -2], [-40, -4], [-35, -6], [-35, -10], [-39, -16], [-40, -22], [-48, -26], [-52, -32], [-58, -38], [-62, -40], [-65, -46], [-68, -52], [-72, -54], [-75, -50], [-74, -44], [-72, -36], [-71, -30], [-71, -18], [-76, -14], [-79, -6], [-80, 0], [-79, 6], [-80, 8]],
  // Europe
  [[-10, 36], [-9, 42], [-8, 43], [-2, 43], [0, 46], [-4, 48], [-1, 49], [2, 51], [4, 52], [8, 54], [8, 57], [10, 58], [12, 56], [14, 55], [18, 55], [21, 56], [24, 58], [28, 60], [26, 65], [24, 68], [28, 71], [24, 70], [18, 69], [12, 66], [10, 64], [8, 62], [5, 60], [5, 58], [8, 56], [10, 54], [12, 54], [14, 54], [19, 54], [22, 55], [24, 58], [28, 60], [30, 60], [30, 56], [28, 52], [30, 46], [28, 42], [24, 40], [22, 37], [20, 38], [16, 40], [14, 42], [12, 44], [10, 44], [8, 44], [4, 43], [3, 42], [0, 40], [-2, 37], [-6, 36], [-10, 36]],
  // Îles britanniques
  [[-5, 50], [-5, 55], [-3, 58], [-2, 57], [1, 52], [1, 51], [-5, 50]],
  // Irlande
  [[-10, 52], [-10, 55], [-6, 55], [-6, 52], [-10, 52]],
  // Scandinavie déjà dans Europe ; Italie
  [[8, 44], [10, 44], [13, 42], [16, 41], [18, 40], [16, 38], [15, 38], [14, 40], [12, 42], [9, 43], [8, 44]],
  // Afrique
  [[-6, 35], [0, 36], [10, 37], [11, 33], [20, 32], [25, 32], [32, 31], [34, 28], [36, 22], [40, 16], [43, 12], [51, 12], [48, 6], [42, 0], [40, -6], [36, -12], [35, -18], [32, -26], [28, -33], [20, -35], [18, -34], [14, -28], [12, -18], [13, -12], [12, -6], [9, 4], [4, 5], [-4, 5], [-8, 4], [-14, 8], [-16, 12], [-17, 15], [-16, 21], [-14, 26], [-10, 30], [-6, 35]],
  // Madagascar
  [[43, -12], [48, -14], [50, -16], [47, -24], [44, -25], [43, -20], [43, -12]],
  // Asie
  [[28, 41], [32, 36], [36, 36], [36, 32], [34, 30], [36, 28], [40, 26], [44, 24], [48, 26], [52, 26], [56, 26], [58, 24], [60, 25], [66, 25], [70, 22], [72, 20], [73, 16], [77, 8], [80, 10], [80, 14], [82, 16], [86, 20], [88, 22], [90, 22], [92, 21], [94, 16], [98, 10], [100, 6], [102, 2], [104, 1], [106, 6], [108, 12], [109, 14], [109, 18], [106, 20], [108, 21], [110, 20], [114, 22], [118, 24], [120, 28], [122, 32], [122, 36], [126, 36], [128, 35], [129, 38], [128, 42], [132, 43], [135, 45], [140, 48], [142, 52], [142, 54], [140, 58], [150, 60], [158, 62], [164, 64], [170, 66], [178, 68], [180, 66], [170, 70], [160, 70], [140, 72], [120, 74], [100, 76], [80, 74], [70, 72], [60, 70], [50, 68], [44, 66], [40, 66], [36, 64], [32, 60], [30, 56], [32, 50], [36, 46], [32, 44], [28, 41]],
  // Arabie
  [[34, 28], [36, 30], [40, 28], [44, 26], [48, 28], [52, 26], [56, 24], [58, 22], [56, 18], [52, 16], [48, 14], [44, 12], [43, 14], [42, 16], [40, 20], [36, 24], [34, 28]],
  // Inde déjà dans Asie ; Japon
  [[130, 32], [132, 34], [136, 35], [140, 36], [141, 40], [142, 42], [140, 42], [138, 38], [134, 34], [131, 32], [130, 32]],
  // Australie
  [[114, -22], [114, -28], [116, -34], [122, -34], [128, -32], [134, -33], [138, -36], [140, -38], [146, -39], [150, -37], [153, -30], [153, -26], [146, -20], [142, -12], [136, -12], [132, -12], [128, -14], [124, -16], [118, -20], [114, -22]],
  // Nouvelle-Guinée
  [[132, -2], [140, -2], [148, -6], [150, -10], [144, -8], [138, -6], [132, -4], [132, -2]],
  // Nouvelle-Zélande
  [[166, -41], [172, -36], [176, -38], [178, -40], [174, -42], [170, -46], [167, -46], [166, -41]],
  // Sumatra / Java / Bornéo simplifiés
  [[96, 4], [100, 2], [104, -2], [106, -6], [102, -4], [98, 0], [96, 4]],
  [[106, -6], [112, -7], [114, -8], [110, -8], [106, -7], [106, -6]],
  [[109, 2], [114, 4], [118, 2], [116, -2], [110, -2], [109, 2]],
  // Cuba / Caraïbes
  [[-84, 22], [-80, 23], [-76, 21], [-78, 20], [-82, 21], [-84, 22]],
  // Islande
  [[-24, 65], [-20, 66], [-14, 65], [-16, 63], [-22, 63], [-24, 65]],
];

const EARTH_DESERT: Pt[][] = [
  [[-14, 28], [0, 30], [15, 30], [28, 28], [32, 22], [30, 16], [10, 16], [-4, 16], [-14, 20], [-14, 28]], // Sahara
  [[36, 30], [46, 28], [54, 24], [56, 18], [48, 16], [40, 20], [36, 26], [36, 30]], // Arabie
  [[54, 40], [66, 42], [72, 38], [66, 34], [56, 34], [54, 40]], // Asie centrale
  [[116, -28], [128, -24], [138, -26], [136, -32], [124, -32], [116, -28]], // Australie
  [[-114, 36], [-108, 34], [-106, 30], [-112, 28], [-116, 32], [-114, 36]],
  [[-70, -24], [-68, -20], [-68, -28], [-71, -28], [-70, -24]], // Atacama
];

const EARTH_FOREST: Pt[][] = [
  [[-74, 2], [-60, 2], [-50, -2], [-52, -10], [-62, -12], [-72, -6], [-74, 2]], // Amazonie
  [[12, 2], [24, 2], [28, -2], [22, -6], [12, -2], [12, 2]], // Congo
  [[-130, 56], [-110, 58], [-90, 54], [-80, 50], [-100, 48], [-124, 50], [-130, 56]], // Canada
  [[30, 62], [60, 64], [90, 64], [120, 62], [130, 56], [100, 54], [60, 54], [36, 56], [30, 62]], // taïga
  [[96, 4], [110, 2], [116, -2], [104, -4], [96, 0], [96, 4]],
  [[-92, 16], [-84, 14], [-82, 10], [-88, 10], [-92, 16]],
];

const EARTH_MOUNTAINS: Pt[][] = [
  [[-124, 50], [-116, 44], [-110, 38], [-106, 34], [-108, 32], [-114, 36], [-120, 42], [-124, 50]], // Rocheuses
  [[-78, 8], [-76, 0], [-76, -10], [-72, -20], [-70, -32], [-70, -44], [-72, -50], [-74, -40], [-74, -28], [-76, -16], [-78, -4], [-78, 8]], // Andes
  [[6, 46], [10, 46], [14, 47], [12, 46], [8, 45], [6, 46]], // Alpes
  [[72, 34], [78, 32], [86, 28], [92, 28], [88, 30], [80, 32], [74, 35], [72, 34]], // Himalaya
  [[40, 42], [46, 42], [48, 40], [44, 40], [40, 42]], // Caucase
  [[6, 60], [10, 62], [14, 64], [12, 62], [8, 60], [6, 60]],
];

const EARTH_RIVERS: Pt[][] = [
  [[-100, 46], [-94, 40], [-91, 34], [-90, 30]], // Mississippi
  [[-72, -4], [-64, -3], [-56, -2], [-50, -1]], // Amazone
  [[32, 0], [32, 10], [31, 20], [31, 30]], // Nil
  [[8, 48], [16, 48], [22, 46], [28, 45]], // Danube
  [[90, 32], [100, 30], [110, 31], [118, 32]], // Yangtsé
  [[78, 30], [82, 26], [88, 24]], // Gange
  [[60, 58], [68, 62], [74, 66]],
  [[-110, 60], [-104, 62], [-96, 64]],
];


function distToSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const len = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function nearChain(lon: number, lat: number, chains: Pt[][], width: number): boolean {
  for (const chain of chains) {
    for (let i = 0; i < chain.length - 1; i++) {
      if (distToSeg(lon, lat, chain[i][0], chain[i][1], chain[i + 1][0], chain[i + 1][1]) <= width) return true;
    }
  }
  return false;
}

const EARTH_RANGES: Pt[][] = [
  [[-150, 62], [-135, 58], [-124, 50], [-116, 44], [-110, 38], [-106, 32]], // Rocheuses
  [[-78, 8], [-76, -2], [-74, -14], [-71, -26], [-70, -38], [-72, -50]], // Andes
  [[-2, 43], [6, 46], [12, 47], [16, 46]], // Pyrénées / Alpes
  [[70, 36], [78, 33], [86, 29], [94, 28]], // Himalaya
  [[40, 43], [47, 42]], // Caucase
  [[6, 60], [12, 64], [18, 68]], // Scandinavie
];

function earthLand(lon: number, lat: number): boolean {
  return EARTH_LAND.some((poly) => pointInPoly(lon, lat, poly));
}

function inAny(lon: number, lat: number, polys: Pt[][]): boolean {
  return polys.some((poly) => pointInPoly(lon, lat, poly));
}

function landComponents(tiles: Tile[], atl: Set<number>): number[][] {
  const seen = new Uint8Array(tiles.length);
  const comps: number[][] = [];
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (seen[i] || TERRAINS[t.terrain].water || atl.has(i)) continue;
    const comp = [i];
    seen[i] = 1;
    for (let k = 0; k < comp.length; k++) {
      const c = tiles[comp[k]];
      for (const [x, y] of neighbors(c.q, c.r)) {
        const j = idx(x, y);
        if (!seen[j] && !TERRAINS[tiles[j].terrain].water && !atl.has(j)) {
          seen[j] = 1;
          comp.push(j);
        }
      }
    }
    comps.push(comp);
  }
  comps.sort((a, b) => b.length - a.length);
  return comps;
}

function passableLand(t: Tile, atl: Set<number>): boolean {
  return !atl.has(idx(t.q, t.r)) && !TERRAINS[t.terrain].water && !TERRAINS[t.terrain].impassable;
}

function nearbyLand(tiles: Tile[], q: number, r: number, radius: number, atl: Set<number>): number {
  let n = 0;
  forEachHexInRadius(q, r, radius, (qq, rr) => {
    if (passableLand(tiles[idx(qq, rr)], atl)) n++;
  }, MAP_W, MAP_H, true);
  return n;
}

function placeAtlantis(tiles: Tile[], rng: () => number, prefer: Pt[]): [number, number][] {
  const candidates: Pt[] = [];
  for (let r = 2; r < MAP_H - 3; r++) {
    for (let q = 2; q < MAP_W - 4; q++) {
      const block: Pt[] = atlantisCluster(q, r);
      if (q + 2 >= MAP_W - 1 || r + 1 >= MAP_H - 1) continue;
      let ok = true;
      for (const [bq, br] of block) {
        if (tiles[idx(bq, br)].terrain !== "ocean") { ok = false; break; }
      }
      if (!ok) continue;
      for (let rr = r - 3; rr <= r + 4 && ok; rr++) {
        for (let qq = q - 3; qq <= q + 5 && ok; qq++) {
          if (!inBounds(qq, rr)) continue;
          const t = tiles[idx(qq, rr)];
          const d = Math.min(...block.map(([bq, br]) => hexDist(qq, rr, bq, br)));
          if (!TERRAINS[t.terrain].water && d <= 3) ok = false;
          if (t.terrain === "coast" && d <= 2) ok = false;
        }
      }
      if (ok) candidates.push([q, r]);
    }
  }
  let chosen: Pt | undefined;
  for (const p of prefer) {
    const near = candidates
      .map((c) => ({ c, d: hexDist(c[0], c[1], p[0], p[1]) }))
      .sort((a, b) => a.d - b.d);
    if (near.length && near[0].d <= 8) { chosen = near[0].c; break; }
  }
  if (!chosen && candidates.length) chosen = candidates[Math.floor(rng() * candidates.length)];
  if (!chosen) {
    // Repli : coin océanique, en forçant l'océan profond autour.
    chosen = [2, Math.max(2, Math.floor(MAP_H * 0.55))];
    for (let rr = chosen[1] - 2; rr <= chosen[1] + 3; rr++) {
      for (let qq = chosen[0] - 2; qq <= chosen[0] + 3; qq++) {
        if (inBounds(qq, rr)) tiles[idx(qq, rr)].terrain = "ocean";
      }
    }
  }
  const atlantis: [number, number][] = atlantisCluster(chosen[0], chosen[1]);
  atlantis.forEach(([q, r], k) => {
    const t = tiles[idx(q, r)];
    t.terrain = "plains";
    t.poi = k === atlantis.length - 1 ? "atlantis" : k < 3 ? "ruin" : undefined;
  });
  return atlantis;
}

function paintCoast(tiles: Tile[], atl: Set<number>): void {
  for (const t of tiles) {
    if (t.terrain !== "ocean" || atl.has(idx(t.q, t.r))) continue;
    const nearLand = neighbors(t.q, t.r).some(([q, r]) => {
      const n = tiles[idx(q, r)];
      return !TERRAINS[n.terrain].water || atl.has(idx(q, r));
    });
    if (nearLand) t.terrain = "coast";
  }
}

function addRivers(tiles: Tile[], paths: Pt[][], atl: Set<number>): void {
  for (const path of paths) {
    for (let k = 0; k < path.length - 1; k++) {
      let [x, y] = path[k];
      const [bx, by] = path[k + 1];
      x = Math.round(x); y = Math.round(y);
      for (let guard = 0; guard < 80; guard++) {
        if (!inBounds(x, y)) break;
        const t = tiles[idx(x, y)];
        if (!TERRAINS[t.terrain].water && !atl.has(idx(x, y)) && t.terrain !== "mountains") {
          t.terrain = "river_valley";
          t.river = true;
        }
        if (x === Math.round(bx) && y === Math.round(by)) break;
        const next = neighbors(x, y).sort((a, b) => hexDist(a[0], a[1], Math.round(bx), Math.round(by)) - hexDist(b[0], b[1], Math.round(bx), Math.round(by)))[0];
        if (!next) break;
        [x, y] = next;
      }
    }
  }
}

function resources(tiles: Tile[], rng: () => number): void {
  for (const t of tiles) {
    const v = rng();
    if (t.terrain === "coast" && v < 0.10) t.res = "fish";
    else if (t.terrain === "plains" || t.terrain === "river_valley") {
      if (v < 0.08) t.res = "wheat";
      else if (v < 0.125) t.res = "wine";
      else if (v < 0.16) t.res = "horses";
    } else if (t.terrain === "hills") {
      if (v < 0.115) t.res = "iron";
      else if (v < 0.175) t.res = "marble";
      else if (v < 0.22) t.res = "gold_ore";
    } else if (t.terrain === "forest" && v < 0.105) t.res = "timber";
    else if (t.terrain === "desert") {
      if (v < 0.07) t.res = "gold_ore";
      else if (v < 0.105) t.res = "marble";
    } else if (t.terrain === "marsh" && v < 0.06) t.res = "wheat";
  }
}

function pois(tiles: Tile[], starts: Record<CivId, [number, number]>, atl: Set<number>, rng: () => number, active: CivId[]): void {
  const far = (q: number, r: number, minD: number) => active.every((cid) => hexDist(q, r, starts[cid][0], starts[cid][1]) >= minD);
  const distAtl = (q: number, r: number) => Math.min(...[...atl].map((i) => hexDist(q, r, i % MAP_W, Math.floor(i / MAP_W))));
  const place = (cands: Tile[], count: number, kind: "ruin" | "wreck" | "barb_camp") => {
    for (let k = 0; k < count && cands.length > 0; k++) {
      const j = Math.floor(rng() * cands.length);
      const pick = cands[j];
      cands[j] = cands[cands.length - 1];
      cands.pop();
      if (!pick.poi) pick.poi = kind;
    }
  };
  place(tiles.filter((t) => TERRAINS[t.terrain].water && (t.terrain === "coast" || (t.q + t.r) % 3 === 0) && far(t.q, t.r, 4) && distAtl(t.q, t.r) >= 3), scaledCount(22, 4), "wreck");
  const land = (t: Tile) => passableLand(t, atl);
  const camps: Tile[] = [];
  const campFree = (t: Tile, spacing: number, startDist = 5) => land(t) && !t.poi && far(t.q, t.r, startDist) && camps.every((c) => hexDist(c.q, c.r, t.q, t.r) >= spacing);
  const addCamp = (t: Tile) => { t.poi = "barb_camp"; camps.push(t); };
  for (const cid of active) {
    const [sq, sr] = starts[cid];
    const seen = new Set<number>([idx(sq, sr)]);
    const queue: Pt[] = [[sq, sr]];
    const reachable: Tile[] = [];
    for (let k = 0; k < queue.length; k++) {
      const [q, r] = queue[k];
      for (const [nq, nr] of neighbors(q, r)) {
        const i = idx(nq, nr), d = hexDist(sq, sr, nq, nr);
        if (seen.has(i) || d > 12 || !land(tiles[i])) continue;
        seen.add(i);
        queue.push([nq, nr]);
        if (d >= 6) reachable.push(tiles[i]);
      }
    }
    let nearby = camps.filter((c) => hexDist(c.q, c.r, sq, sr) >= 6 && hexDist(c.q, c.r, sq, sr) <= 12 && seen.has(idx(c.q, c.r))).length;
    for (const spacing of [3, 2, 1]) {
      while (nearby < 3) {
        const options = reachable.filter((t) => campFree(t, spacing));
        if (!options.length) break;
        addCamp(options[Math.floor(rng() * options.length)]);
        nearby++;
      }
    }
  }
  const spread = (count: number, kind: "ruin" | "barb_camp", allowed: (t: Tile) => boolean) => {
    const regions: Tile[][] = Array.from({ length: 40 }, () => []);
    for (const t of tiles) {
      if (!allowed(t)) continue;
      const cx = Math.min(7, Math.floor(t.q / Math.max(1, MAP_W / 8)));
      const cy = Math.min(4, Math.floor(t.r / Math.max(1, MAP_H / 5)));
      regions[cy * 8 + cx].push(t);
    }
    let placed = 0;
    while (placed < count) {
      let any = false;
      for (const region of regions) {
        if (placed >= count) break;
        while (region.length) {
          const j = Math.floor(rng() * region.length);
          const t = region[j];
          region[j] = region[region.length - 1];
          region.pop();
          if (!allowed(t)) continue;
          if (kind === "barb_camp") addCamp(t); else t.poi = kind;
          placed++; any = true;
          break;
        }
      }
      if (!any) break;
    }
  };
  spread(Math.max(0, scaledCount(39, 6) - camps.length), "barb_camp", (t) => campFree(t, 3));
  if (camps.length < scaledCount(39, 6)) spread(scaledCount(39, 6) - camps.length, "barb_camp", (t) => campFree(t, 1));
  const ruinsWanted = Math.round(scaledCount(82, 12) / 2);
  spread(ruinsWanted, "ruin", (t) => land(t) && !t.poi && far(t.q, t.r, 3));
  if (isContestedMap(active.length, MAP_W <= 40 ? "tiny" : MAP_W < 80 ? "small" : "normal")) {
    // Si l'espace manque, réduire progressivement le rayon d'exclusion hors du premier anneau.
    const floor = Math.min(active.length, scaledCount(39, 6));
    for (const d of [4, 3, 2]) if (camps.length < floor) spread(floor - camps.length, "barb_camp", (t) => campFree(t, 2, d));
    const ruins = tiles.filter((t) => t.poi === "ruin" && !atl.has(idx(t.q, t.r))).length;
    if (ruins < ruinsWanted) spread(ruinsWanted - ruins, "ruin", (t) => land(t) && !t.poi && far(t.q, t.r, 2));
  }
}

function polishStarts(tiles: Tile[], starts: Record<CivId, [number, number]>, active: CivId[]): void {
  for (const cid of active) {
    const [sq, sr] = starts[cid];
    const t = tiles[idx(sq, sr)];
    if (t.terrain === "mountains" || TERRAINS[t.terrain].water) t.terrain = "plains";
    if (t.terrain !== "river_valley") t.terrain = "plains";
    delete t.poi;
    for (const [nq, nr] of neighbors(sq, sr)) {
      const nt = tiles[idx(nq, nr)];
      if (nt.terrain === "mountains") nt.terrain = "hills";
    }
  }
}

function assignStarts(points: Pt[], rng: () => number, active: CivId[]): Record<CivId, [number, number]> {
  const civs = [...active];
  for (let i = civs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [civs[i], civs[j]] = [civs[j], civs[i]];
  }
  const starts = Object.fromEntries(CIV_IDS.map((c) => [c, CIVS[c].start])) as Record<CivId, [number, number]>;
  for (let i = 0; i < civs.length; i++) {
    const pt = points[i];
    if (pt) starts[civs[i]] = [pt[0], pt[1]];
  }
  starts.vandals = CIVS.vandals.start;
  return starts;
}

function pickSpaced(cands: { q: number; r: number; score: number; group: number }[], count: number, minDist: number, rng: () => number, preferGroups: boolean): Pt[] {
  const chosen: typeof cands = [];
  const pool = [...cands].sort((a, b) => b.score - a.score || a.q - b.q || a.r - b.r);
  // Mélange léger des meilleurs sites pour que les départs varient avec la graine.
  const top = Math.min(pool.length, Math.max(count * 8, 24));
  for (let i = top - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const usedGroups = new Set<number>();
  const tryPick = (needNewGroup: boolean, dist: number) => {
    for (const c of pool) {
      if (chosen.length >= count) return;
      if (chosen.some((o) => o.q === c.q && o.r === c.r)) continue;
      if (chosen.some((o) => hexDist(o.q, o.r, c.q, c.r) < dist)) continue;
      if (needNewGroup && usedGroups.has(c.group)) continue;
      chosen.push(c);
      usedGroups.add(c.group);
    }
  };
  if (preferGroups) {
    tryPick(true, minDist);
    tryPick(true, Math.max(4, minDist - 2));
  }
  for (const dist of [minDist, minDist - 1, minDist - 2, 4, 3]) {
    if (chosen.length >= count) break;
    tryPick(false, Math.max(3, dist));
  }
  // Partage des îles autorisé, sans jamais placer un départ dans le premier anneau d'un autre.
  tryPick(false, 2);
  return chosen.slice(0, count).map((c) => [c.q, c.r] as Pt);
}

function buildPangaea(rng: () => number, seed: number): { tiles: Tile[]; land: Uint8Array } {
  const tiles: Tile[] = [];
  const land = new Uint8Array(MAP_W * MAP_H);
  const cx = (MAP_W - 1) / 2, cy = (MAP_H - 1) / 2;
  const rx = MAP_W * 0.40, ry = MAP_H * 0.40;
  for (let r = 0; r < MAP_H; r++) {
    for (let q = 0; q < MAP_W; q++) {
      const nx = (q - cx) / rx, ny = (r - cy) / ry;
      const wobble = (fbm((q / MAP_W) * 8, r / 7, seed, 8) - 0.5) * 0.55;
      const d = Math.hypot(nx, ny) + wobble;
      const edge = q < 2 || r < 2 || q > MAP_W - 3 || r > MAP_H - 3;
      const isLand = !edge && d < 1;
      land[idx(q, r)] = isLand ? 1 : 0;
      tiles.push({ q, r, terrain: isLand ? "plains" : "ocean" });
    }
  }
  // Mers intérieures
  const seas = 2 + Math.floor(rng() * 2);
  for (let s = 0; s < seas; s++) {
    const sx = cx + (rng() - 0.5) * rx * 0.7;
    const sy = cy + (rng() - 0.5) * ry * 0.6;
    const srx = 2.2 + rng() * 2.4;
    const sry = 1.6 + rng() * 1.8;
    for (const t of tiles) {
      if (land[idx(t.q, t.r)] && inEllipse(t.q, t.r, sx, sy, srx, sry, rng() * 0.4)) {
        land[idx(t.q, t.r)] = 0;
        t.terrain = "ocean";
      }
    }
  }
  // Garder un seul continent principal
  const comps = landComponents(tiles, new Set());
  if (comps.length) {
    const keep = new Set(comps[0]);
    for (const t of tiles) {
      const i = idx(t.q, t.r);
      if (land[i] && !keep.has(i)) { land[i] = 0; t.terrain = "ocean"; }
    }
  }
  return { tiles, land };
}

function buildEarth(): { tiles: Tile[]; land: Uint8Array } {
  const tiles: Tile[] = [];
  const land = new Uint8Array(MAP_W * MAP_H);
  for (let r = 0; r < MAP_H; r++) {
    for (let q = 0; q < MAP_W; q++) {
      const [lon, lat] = tileLonLat(q, r);
      const isLand = earthLand(lon, lat) && r > 0 && r < MAP_H - 1;
      land[idx(q, r)] = isLand ? 1 : 0;
      tiles.push({ q, r, terrain: isLand ? "plains" : "ocean" });
    }
  }
  return { tiles, land };
}

function buildArchipelago(rng: () => number, seed: number): { tiles: Tile[]; land: Uint8Array } {
  const tiles: Tile[] = [];
  const land = new Uint8Array(MAP_W * MAP_H);
  for (let r = 0; r < MAP_H; r++) for (let q = 0; q < MAP_W; q++) tiles.push({ q, r, terrain: "ocean" });

  const centers: { q: number; r: number; rx: number; ry: number; big: boolean }[] = [];
  const bigCount = MAP_W <= 40 ? 6 : MAP_W < 80 ? 7 : 8;
  const cols = 4, rows = 2;
  for (let i = 0; i < bigCount; i++) {
    const col = i % cols, row = Math.floor(i / cols) % rows;
    const q = Math.round((col + 0.55 + (rng() - 0.5) * 0.25) * (MAP_W / cols));
    const r = Math.round((row + 0.55 + (rng() - 0.5) * 0.25) * (MAP_H / rows));
    centers.push({ q, r, rx: MAP_W * (0.055 + rng() * 0.02), ry: MAP_H * (0.09 + rng() * 0.03), big: true });
  }
  const smallCount = MAP_W <= 40 ? 8 : MAP_W < 80 ? 12 : 16;
  for (let i = 0; i < smallCount; i++) {
    centers.push({
      q: Math.floor(rng() * MAP_W),
      r: 3 + Math.floor(rng() * (MAP_H - 6)),
      rx: 1.3 + rng() * 1.6,
      ry: 1.1 + rng() * 1.4,
      big: false,
    });
  }
  for (const c of centers) {
    const ang = rng() * Math.PI;
    for (const t of tiles) {
      const wobble = (fbm((t.q / MAP_W) * 16, t.r / 3, seed + 3, 16) - 0.5) * 0.45;
      if (inEllipse(t.q, t.r, c.q, c.r, c.rx, c.ry, ang, true) || (c.big && inEllipse(t.q, t.r, wrapQ(c.q + Math.round(c.rx * 0.4)), c.r, c.rx * 0.7, c.ry * 0.7, ang, true))) {
        if (t.r > 0 && t.r < MAP_H - 1 && wobble > -0.35) {
          land[idx(t.q, t.r)] = 1;
          t.terrain = "plains";
        }
      }
    }
  }
  return { tiles, land };
}

function connectShallowSeas(tiles: Tile[], atl: Set<number>): void {
  // Relie les masses terrestres par des couloirs de mer côtière, sans toucher au halo de l'Atlantide.
  const comps = landComponents(tiles, atl).filter((c) => c.length >= 4);
  if (comps.length < 2) return;
  const centers = comps.map((c) => {
    let q = 0, r = 0;
    for (const i of c) { q += i % MAP_W; r += Math.floor(i / MAP_W); }
    return [Math.round(q / c.length), Math.round(r / c.length)] as Pt;
  });
  const linked = new Set<number>([0]);
  while (linked.size < centers.length) {
    let best: { a: number; b: number; d: number } | undefined;
    for (const a of linked) {
      for (let b = 0; b < centers.length; b++) {
        if (linked.has(b)) continue;
        const d = hexDist(centers[a][0], centers[a][1], centers[b][0], centers[b][1]);
        if (!best || d < best.d) best = { a, b, d };
      }
    }
    if (!best) break;
    linked.add(best.b);
    let [x, y] = centers[best.a];
    const [bx, by] = centers[best.b];
    for (let guard = 0; guard < 160; guard++) {
      if (inBounds(x, y)) {
        const i = idx(x, y);
        if (tiles[i].terrain === "ocean" && ![...atl].some((ai) => hexDist(x, y, ai % MAP_W, Math.floor(ai / MAP_W)) <= 2)) tiles[i].terrain = "coast";
        for (const [nq, nr] of neighbors(x, y)) {
          const ni = idx(nq, nr);
          if (tiles[ni].terrain === "ocean" && ![...atl].some((ai) => hexDist(nq, nr, ai % MAP_W, Math.floor(ai / MAP_W)) <= 2)) {
            tiles[ni].terrain = "coast";
            break;
          }
        }
      }
      if (x === bx && y === by) break;
      const next = neighbors(x, y).sort((a, b) => hexDist(a[0], a[1], bx, by) - hexDist(b[0], b[1], bx, by))[0];
      if (!next) break;
      [x, y] = next;
    }
  }
}

function paintTerrain(kind: WorldMapKind, tiles: Tile[], land: Uint8Array, rng: () => number, seed: number): void {
  for (const t of tiles) {
    const i = idx(t.q, t.r);
    if (!land[i]) continue;
    const n = rng();
    const elev = fbm((t.q / MAP_W) * 12, t.r / 5, seed + 80, 12);
    if (kind === "earth") {
      const [lon, lat] = tileLonLat(t.q, t.r);
      if ((nearChain(lon, lat, EARTH_RANGES, 3.4) || inAny(lon, lat, EARTH_MOUNTAINS)) && n < 0.82) t.terrain = "mountains";
      else if (nearChain(lon, lat, EARTH_RANGES, 5.2) && n < 0.55) t.terrain = "hills";
      else if (inAny(lon, lat, EARTH_DESERT)) t.terrain = n < 0.72 ? "desert" : n < 0.9 ? "hills" : "plains";
      else if (inAny(lon, lat, EARTH_FOREST)) t.terrain = n < 0.7 ? "forest" : n < 0.88 ? "plains" : "hills";
      else if (lat > 66) t.terrain = n < 0.45 ? "hills" : "plains";
      else if (n < 0.07) t.terrain = "marsh";
      else if (n < 0.24) t.terrain = "hills";
      else if (n < 0.42) t.terrain = "forest";
      else t.terrain = "plains";
    } else if (kind === "pangaea") {
      if (elev > 0.72 && n < 0.7) t.terrain = "mountains";
      else if (elev > 0.62) t.terrain = "hills";
      else if (elev < 0.32 && n < 0.55) t.terrain = "desert";
      else if (n < 0.08) t.terrain = "marsh";
      else if (n < 0.28) t.terrain = "forest";
      else if (n < 0.42) t.terrain = "hills";
      else t.terrain = "plains";
    } else {
      if (elev > 0.70 && n < 0.62) t.terrain = "mountains";
      else if (elev < 0.30 && n < 0.45) t.terrain = "desert";
      else if (n < 0.08) t.terrain = "marsh";
      else if (n < 0.26) t.terrain = "hills";
      else if (n < 0.48) t.terrain = "forest";
      else t.terrain = "plains";
    }
  }
}

function riverPaths(kind: WorldMapKind, rng: () => number, land?: Uint8Array): Pt[][] {
  if (kind === "earth") {
    return EARTH_RIVERS.map((path) => path.map(([lon, lat]) => lonLatToTile(lon, lat)));
  }
  const landCoords: Pt[] = [];
  if (land) {
    for (let r = 2; r < MAP_H - 2; r++) {
      for (let q = 0; q < MAP_W; q++) {
        if (land[idx(q, r)]) landCoords.push([q, r]);
      }
    }
  }
  const paths: Pt[][] = [];
  const n = kind === "pangaea" ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const start: Pt = landCoords.length
      ? landCoords[Math.floor(rng() * landCoords.length)]
      : [6 + rng() * (MAP_W - 12), 5 + rng() * (MAP_H - 10)];
    const [q, r] = start;
    const mid: Pt = [wrapQ(Math.round(q + (rng() - 0.5) * 8)), Math.max(1, Math.min(MAP_H - 2, Math.round(r + (rng() - 0.5) * 6)))];
    const end: Pt = [wrapQ(Math.round(mid[0] + (rng() - 0.5) * 8)), Math.max(1, Math.min(MAP_H - 2, Math.round(mid[1] + (rng() - 0.5) * 6)))];
    paths.push([start, mid, end]);
  }
  return paths;
}

function chooseStarts(kind: WorldMapKind, tiles: Tile[], atl: Set<number>, rng: () => number, count = 6): Pt[] {
  const comps = landComponents(tiles, atl);
  const groupOf = new Int16Array(tiles.length).fill(-1);
  comps.forEach((comp, gi) => { for (const i of comp) groupOf[i] = gi; });
  const minLand = MAP_W <= 40 ? 16 : MAP_W < 80 ? 22 : 28;
  const cands: { q: number; r: number; score: number; group: number }[] = [];
  for (const t of tiles) {
    if (!passableLand(t, atl)) continue;
    if (t.r < 2 || t.r >= MAP_H - 2) continue;
    const near = nearbyLand(tiles, t.q, t.r, 4, atl);
    if (near < minLand) continue;
    const group = groupOf[idx(t.q, t.r)];
    if (kind === "earth") {
      const [lon, lat] = tileLonLat(t.q, t.r);
      if (lat >= 67) continue;
      if (lon > -75 && lon < -12 && lat > 58) continue;
    }
    const minComp = MAP_W <= 40 ? 18 : MAP_W < 80 ? 28 : 40;
    if (kind !== "pangaea" && (comps[group]?.length ?? 0) < minComp) continue;
    cands.push({ q: t.q, r: t.r, score: near + (t.terrain === "river_valley" ? 4 : 0) + (t.terrain === "plains" ? 2 : 0), group });
  }
  const baseMinDist = kind === "pangaea" ? (MAP_W <= 40 ? 6 : MAP_W < 80 ? 8 : 11) : (MAP_W <= 40 ? 5 : MAP_W < 80 ? 7 : 9);
  const minDist = count > 6 ? Math.max(5, baseMinDist - 2) : baseMinDist;
  let points = pickSpaced(cands, count, minDist, rng, kind !== "pangaea");
  if (points.length < count) {
    const minComp = MAP_W <= 40 ? 12 : 18;
    const fallback = tiles.filter((t) => passableLand(t, atl) && (kind === "pangaea" || (comps[groupOf[idx(t.q, t.r)]]?.length ?? 0) >= minComp))
      .map((t) => ({ q: t.q, r: t.r, score: nearbyLand(tiles, t.q, t.r, 3, atl), group: groupOf[idx(t.q, t.r)] }));
    points = pickSpaced(fallback.length >= count ? fallback : tiles.filter((t) => passableLand(t, atl)).map((t) => ({ q: t.q, r: t.r, score: nearbyLand(tiles, t.q, t.r, 3, atl), group: groupOf[idx(t.q, t.r)] })), count, 4, rng, false);
  }
  return points;
}

export function generateWorldMap(kind: WorldMapKind, inputSeed?: number, activeCivs?: CivId[]): WorldMapResult {
  setMapWrapX(true);
  const seed = inputSeed ?? (1000 + Math.floor(Math.random() * 900000));
  const rng = seededRand((seed ^ (kind === "pangaea" ? 0x51a9 : kind === "earth" ? 0xe471 : 0xa4c1)) >>> 0);
  const built = kind === "pangaea" ? buildPangaea(rng, seed) : kind === "earth" ? buildEarth() : buildArchipelago(rng, seed);
  const { tiles, land } = built;
  paintTerrain(kind, tiles, land, rng, seed);
  addRivers(tiles, riverPaths(kind, rng, land), new Set());

  const prefer: Pt[] = kind === "earth"
    ? [lonLatToTile(-30, -20), lonLatToTile(-150, 0), lonLatToTile(160, -30)]
    : [[3, Math.round(MAP_H * 0.72)], [MAP_W - 5, Math.round(MAP_H * 0.2)], [3, 3]];
  // Atlantide avant les côtes, pour qu'elle reste en océan profond.
  const atlantisTiles = placeAtlantis(tiles, rng, prefer);
  const atl = new Set(atlantisTiles.map(([q, r]) => idx(q, r)));
  paintCoast(tiles, atl);
  if (kind === "archipelago" || kind === "earth") connectShallowSeas(tiles, atl);
  // L'Atlantide ne doit pas devenir une côte, et son anneau reste de l'océan profond.
  for (const [q, r] of atlantisTiles) {
    const t = tiles[idx(q, r)];
    t.terrain = "plains";
  }
  for (const t of tiles) {
    if (t.terrain !== "coast") continue;
    if (atlantisTiles.some(([q, r]) => hexDist(q, r, t.q, t.r) <= 1)) t.terrain = "ocean";
  }

  const active: CivId[] = activeCivs && activeCivs.length >= 2 ? [...activeCivs] : CIV_IDS.slice(0, 6);
  const points = chooseStarts(kind, tiles, atl, rng, active.length);
  let starts = assignStarts(points, rng, active);
  starts = ensureViableStarts(tiles, starts, active, atlantisTiles);
  polishStarts(tiles, starts, active);
  resources(tiles, rng);
  pois(tiles, starts, atl, rng, active);
  return { tiles, atlantisTiles, starts, seed, nameFr: NAMES[kind][0], nameEn: NAMES[kind][1] };
}
