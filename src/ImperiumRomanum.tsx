import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useGrokTheme,
  type MouseEvent,
  type PointerEvent,
  type ChangeEvent,
  type KeyboardEvent,
} from "grok/canvas";
import {
  MAP_W,
  MAP_TYPES,
  CITY_TILE_LIMIT,
  NATURAL_WONDERS,
  naturalWonderYieldText,
  citizensOnTile,
  cityWorkLimit,
  tileCitizenCapacity,
  toggleCityCitizen,
  refreshNaturalWonderState,
  setMapDimensions,
  MAP_H,
  ATLANTIS,
  isAtlantis,
  HEX_R,
  TERRAINS,
  RESOURCES,
  IMPROVEMENTS,
  CIVS,
  UNITS,
  BUILDINGS,
  TECHS,
  GREAT_PEOPLE,
  SPECS,
  TECH_MAP,
  CIV_IDS,
  ALL_CIVS,
  ERA_NAMES,
  idx,
  inBounds,
  hexToPixel,
  hexDist,
  neighbors,
  seededRand,
  generateMap,
  nextId,
  factionColor,
  factionName,
  eraTechCount,
  getCivEra,
  canResearch, techRequirements, effectiveTechCost, growthNeed, appointMayor, dismissMayor, setMayorBuildings, startExploration, cancelExploration, gameSpeed,
  nextResearch,
  greatPersonText,
  grantGreatPerson,
  syncEraRace,
  syncEras,
  recordFreeTech,
  raceLabel,
  canEnterTile,
  unitXpBonus,
  isDiscoverer,
  awardKillXp,
  getUpgradeTarget,
  cityWealth,
  computeTradeRoutes,
  cityScienceBreakdown,
  formatYear,
  tileYields,
  isCityCoastal,
  cityYields,
  V11_BUILDINGS,
  effectiveProdCost,
  unitStats,
  createUnit,
  RESEARCH_PACE,
  TECH_EXPECTED_SCI,
  researchRate,
  syncFounderHygiene,
  syncEconomy,
  buildingCostFactor,
  cityHygiene,
  hygienePenalty,
  hygieneLabel,
  cityGrowth,
  expandCityTerritory,
  cityCultureBreakdown,
  cultureTileCost,
  tilePurchaseCost,
  cityClaimableTiles,
  buyCityTile,
  isMilitary,
  roundGold,
  fmtGold,
  militaryUpkeep,
  rebelAttack,
  payMilitaryUpkeep,
  armyBonusText,
  buildingEffects,
  cloneForFusion,
  fuseGreatPerson,
  syncGreatPeople,
  applyLogistics,
  recomputeFog,
  checkMeetings,
  foundCity,
  initGame,
  healAmount,
  triggerPoi,
  FOUNDING,
  FOUNDER_LABELS,
  fb,
  founderBonusText,
  initialSetup,
  setupSelectCiv,
  setupBegin,
  setupAnswer,
  setupConfirmName,
  setupBack,
  makeFounder,
  startFounderGame,
  unitRange,
  founderMoveBonus,
  canFoundAt,
  CLASSIC_WORLD_WONDERS,
  ownedWorldWonders,
  worldTradeShare,
  knownTechCount,
  ownsBuilding,
  victoryWonderUnlocked,
  canBuildVictoryWonder,
  hasDiscoveredAtlantis,
  pctText,
  victoryProgress,
  checkVictory,
  DARK_AGE_RULE,
  RULE_TABS,
  ruleParagraphs,
  safeCamera,
  fmtMove,
  buildingUpkeep,
  initBuildingUpkeep,
  cityBuildingUpkeep,
  civBuildingUpkeep,
  upkeepLabel,
  goldBreakdown,
  goldBreakdownText,
  PALACE_GOLD,
  cityTerritoryTiles,
  buildingCondition,
  cityMeetsBuildingCondition,
  buildingRequirementIssue,
  romanLevel,
  buildingLevelInfo,
  cityLoyaltyLoss,
  cityLoyaltyGain,
  applyBuildingCompletion,
  CITY_PROJECTS,
  projectCost,
  projectReward,
  completeCityProject,
  productionName,
  cityProduction,
  hasFortifiedGarrison,
  cityLoyalty,
  cityLoyaltyText,
  syncCapitals,
  findFreeSpot,
  manageAIGarrisons,
  rebelCity,
  updateCityLoyalty,
  tileMoveCost,
  stepMoveCost,
  fmtMovePair,
  stackAllows,
  canPassUnits,
  canStopWithUnits,
  movementMap,
  reachableThisTurn,
  findUnitPath,
  findLongPath,
  isHostileTo,
  nearbyThreats,
  clearPlannedPath,
  cancelPlannedPath,
  stepUnit,
  checkPathThreats,
  advancePlannedPath,
  plannedTurns,
  EVENT_FAMILIES,
  CHOICE_EVENTS,
  CHOICE_EVENT_MAP,
  randInt,
  initialChoiceEvents,
  cloneChoiceEvents,
  eventCity,
  availableEventGreatPerson,
  resolvedEventEffect,
  eventEffectText,
  eventEligible,
  pickEventCity,
  updateChoiceEvents,
  revealEventArea,
  resolveChoiceEvent,
  DARK_AGE_DURATION,
  DARK_AGE_BARB_CAP,
  NORMAL_BARB_CAP,
  initialDarkAge,
  isDarkAge,
  worldCityGrowth,
  spawnDarkAgeHorde,
  spawnDarkAgeInvasion,
  updateDarkAge,
  INVASION_DURATION,
  INVASION_BARB_CAP,
  INVASION_RULE,
  isInvasion,
  isEliteBarbarian,
  initialInvasions,
  spawnInvasionElites,
  updateInvasions,
  disperseInvasions,
  SAVE_SLOTS,
  SAVE_PREFIX,
  memorySaves,
  saveSlotName,
  saveDate,
  saveMeta,
  encodeSave,
  isRecord,
  decodeSave,
  restoreSaveIds,
  readSaveText,
  listSaves,
  writeSaveText,
  deleteSave,
  latestSave,
  CATASTROPHE_DATA,
  CATASTROPHES,
  CATASTROPHE_MAP,
  cloneCatastrophes,
  catastropheCity,
  catastropheRemovableBuilding,
  catastropheEffect,
  catastropheEffectText,
  applyCatastrophe,
  aiCatastropheChoice,
  triggerCatastrophe,
  updateCatastrophes,
  resolveCatastrophe,
  migrateCatastrophes,
  migrateV10,
  transferCity,
  runEndTurn,
  previewCombat,
  resolvePlayerAttack,
  scoreboard,
  computeScore,
  migrateHistory,
  type CombatPreview,
  isCityTile,
  canWorkerBuildImp,
  buildWorkerImp,
  isHumanCiv,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  initMultiplayerGame,
  projectStateForCiv,
  mergePlayerTurn,
  applyHumanDiploAction,
  type CivId,
  type SpecId,
  type FactionId,
  type TerrainId,
  type ResId,
  type ImpId,
  type FogState,
  type Personality,
  type DiploStatus,
  type LeaderDef,
  type CivDef,
  type TerrainDef,
  type ResDef,
  type ImpDef,
  type UnitDef,
  type BldgDef,
  type TechDef,
  type GreatPerson,
  type FusionRecord,
  type Tile,
  type Unit,
  type City,
  type DiploRel,
  type CivState,
  type WarAlert,
  type AttackAlert,
  type DarkAgeState,
  type InvasionState,
  type GameState,
  type MapType,
  type TradeRouteInfo,
  type FounderEffect,
  type FounderAnswer,
  type FoundingDef,
  type FounderProfile,
  type VictoryId,
  type SetupFlow,
  type VictoryProgress,
  type RuleTab,
  type CityProject,
  type EventFamily,
  type EventEffect,
  type EventChoice,
  type ChoiceEvent,
  type ChoiceEventState,
  type SaveSlot,
  type SaveCamera,
  type SaveMeta,
  type SaveData,
  type SaveEntry,
  type SaveList,
  type CatastropheKind,
  type CatastropheDef,
  type CatastrophePending,
  type CatastropheCivState,
  type CatastropheState,
  type CatastropheDebuff,
  type CatastropheEffect,
} from "./engine";
import { loadSavedLang, saveLang, t, tCiv, tTerrain, tRes, tImp, tUnit, tUnitSpecial, tBldg, tBldgDesc, tProject, tTech, tTechDesc, tSpec, tEra, tGreatPerson, tFounding, tCatastrophe, tMapTypeLabel, tMapTypeDesc, tMapPresetName, tUnitTitle, tEventFamily, tRuleTabLabel, tRuleParagraphs, tText, type Lang } from "./i18n";
import {
  MultiplayerClient,
  getSavedToken,
  saveRoomToken,
  clearRoomToken,
  getUrlRoomCode,
  normalizeRoomCode,
  saveActiveMpSession,
  loadActiveMpSession,
  clearActiveMpSession,
  setUrlRoomCode,
} from "./mp-client";
import type {
  RoomStatePayload,
  ChatMessage,
  DiploProposalKind,
  ServerMessage,
} from "./mp-types";
import {
  createHotseatRoom,
  advanceRoomEndTurn,
  projectForPlayer,
  activeCivOf,
  encodeTurnShare,
  decodeTurnShare,
  loadHostRoomFromStorage,
  clearHostRoomStorage,
  type HostRoom,
} from "./p2p-host";

function playTurnChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.29);
    setTimeout(() => { try { ctx.close(); } catch {} }, 400);
  } catch {
    // ignore audio restrictions
  }
}

function formatYieldTuple(y: [number, number, number, number], stratAtk?: number): string {
  const parts: string[] = [];
  if (y[0] > 0) parts.push(`+${y[0]} Nourr`);
  if (y[1] > 0) parts.push(`+${y[1]} Prod`);
  if (y[2] > 0) parts.push(`+${y[2]} Or`);
  if (y[3] > 0) parts.push(`+${y[3]} Sci`);
  if (stratAtk) parts.push(`+${stratAtk} ATT recrues`);
  return parts.join(", ");
}

function previewImpGain(tile: Tile, impId: ImpId, civ?: CivState): string {
  const before = tileYields(tile, civ);
  const after = tileYields({ ...tile, imp: impId }, civ);
  const diff: [number, number, number, number] = [after[0] - before[0], after[1] - before[1], after[2] - before[2], after[3] - before[3]];
  const resDef = tile.res ? RESOURCES[tile.res] : null;
  const stratAtk = resDef && resDef.imp === impId ? resDef.stratAtk : undefined;
  const parts: string[] = [];
  const txt = formatYieldTuple(diff, stratAtk);
  if (txt) parts.push(txt);
  if (impId === "road") parts.push("mouv. ×2 · relie les villes (sans Or seul)");
  return parts.join(", ");
}

function drawImprovement(ctx: CanvasRenderingContext2D, imp: ImpId, sx: number, sy: number, hr: number): void {
  ctx.save();
  ctx.translate(sx - hr * 0.04, sy + hr * 0.12);
  ctx.scale(hr, hr);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const poly = (pts: number[][], fill: string, stroke = "#3E3020", width = 0.045) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, width = 0.06) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, stroke?: string) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.04; ctx.stroke(); }
  };
  const rect = (x: number, y: number, w: number, h: number, fill: string, stroke = "#3E3020") =>
    poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], fill, stroke);

  switch (imp) {
    case "farm": {
      poly([[-0.66,0.02],[0.30,-0.10],[0.66,0.48],[-0.48,0.62]], "#E8BE45", "#8A6420");
      for (let i = 0; i < 5; i++) {
        const a = i / 4;
        line(-0.58 + a * 0.83, 0.02 - a * 0.08, -0.40 + a * 0.96, 0.55 - a * 0.12, "#A97820", 0.065);
      }
      rect(0.02,-0.40,0.36,0.32,"#A94432","#4D2B1C");
      poly([[-0.05,-0.38],[0.20,-0.61],[0.45,-0.38]], "#6E3D24", "#3E281B");
      rect(0.13,-0.27,0.14,0.19,"#F3D9A4");
      ellipse(-0.43,-0.18,0.17,0.15,"#F4D46B","#80601E");
      line(-0.50,-0.22,-0.47,-0.10,"#B58B2A",0.035);
      line(-0.39,-0.25,-0.36,-0.10,"#B58B2A",0.035);
      break;
    }
    case "mine": {
      poly([[-0.66,0.43],[-0.46,-0.12],[-0.18,-0.48],[0.16,-0.40],[0.48,-0.08],[0.61,0.43]], "#8D8172", "#4E463C");
      ctx.beginPath();
      ctx.moveTo(-0.32,0.40); ctx.lineTo(-0.32,-0.02);
      ctx.quadraticCurveTo(-0.30,-0.27,-0.03,-0.28);
      ctx.quadraticCurveTo(0.25,-0.27,0.26,-0.02);
      ctx.lineTo(0.26,0.40); ctx.closePath();
      ctx.fillStyle="#211D1A";ctx.fill();
      line(-0.36,0.43,-0.36,-0.25,"#C58B4D",0.11);
      line(0.30,0.43,0.30,-0.25,"#C58B4D",0.11);
      line(-0.46,-0.27,0.40,-0.27,"#D9A35F",0.12);
      line(-0.20,0.40,-0.34,0.65,"#4B4038",0.055);
      line(0.08,0.40,0.02,0.67,"#4B4038",0.055);
      line(-0.34,0.51,0.08,0.51,"#8B6844",0.05);
      line(-0.39,0.62,0.07,0.62,"#8B6844",0.05);
      poly([[0.32,0.57],[0.36,0.34],[0.52,0.25],[0.68,0.43],[0.65,0.59]], "#555B60", "#292C2E");
      poly([[0.43,0.36],[0.52,0.28],[0.58,0.39],[0.47,0.43]], "#E0C36A", "#6C5A2D",0.025);
      poly([[0.15,0.64],[0.24,0.46],[0.39,0.49],[0.43,0.65]], "#777D80", "#292C2E");
      break;
    }
    case "pasture": {
      poly([[-0.48,-0.30],[0.43,-0.34],[0.67,0.43],[-0.65,0.48]], "#B5CF79", "#6D8150",0.035);
      // Sheep inside the enclosure
      ellipse(-0.12,0.04,0.20,0.13,"#FFF9E8","#6B604E");
      ellipse(0.10,0.00,0.09,0.09,"#4A4038");
      line(-0.23,0.14,-0.23,0.25,"#4A4038",0.05);
      line(-0.02,0.14,-0.02,0.25,"#4A4038",0.05);
      ellipse(0.31,0.17,0.15,0.11,"#A96F43","#5B3D28");
      ellipse(0.45,0.12,0.07,0.07,"#E8D5B5","#5B3D28");
      const fence = (pts: number[][]) => {
        for (let i=0;i<pts.length-1;i++) {
          line(pts[i][0],pts[i][1]-0.10,pts[i+1][0],pts[i+1][1]-0.10,"#6E4C2B",0.10);
          line(pts[i][0],pts[i][1]-0.10,pts[i+1][0],pts[i+1][1]-0.10,"#F0D5A0",0.055);
          line(pts[i][0],pts[i][1]+0.03,pts[i+1][0],pts[i+1][1]+0.03,"#F0D5A0",0.055);
        }
        for (const p of pts) {
          line(p[0],p[1]-0.22,p[0],p[1]+0.13,"#5D4026",0.11);
          line(p[0],p[1]-0.22,p[0],p[1]+0.11,"#F5DFB3",0.06);
        }
      };
      fence([[-0.48,-0.22],[0,-0.25],[0.43,-0.27]]);
      fence([[-0.48,-0.22],[-0.65,0.43]]);
      fence([[0.43,-0.27],[0.67,0.39]]);
      fence([[-0.65,0.43],[-0.22,0.42],[0.23,0.41],[0.67,0.39]]);
      break;
    }
    case "plantation": {
      poly([[-0.48,-0.40],[0.40,-0.43],[0.68,0.48],[-0.66,0.53]], "#B99A62", "#80643C",0.035);
      for (let row=0;row<3;row++) {
        const y=-0.25+row*0.31;
        line(-0.50-row*0.04,y+0.10,0.43+row*0.08,y+0.05,"#6B4B2B",0.06);
        for(let col=0;col<4;col++){
          const x=-0.43-row*0.04+col*(0.28+row*0.035);
          const yy=y-col*0.015;
          line(x,yy-0.15,x,yy+0.14,"#F0DDB0",0.035);
          ellipse(x-0.055,yy,0.11,0.10,"#2F7D32","#1E5125");
          ellipse(x+0.055,yy-0.02,0.11,0.10,"#4E9A38","#1E5125");
          ellipse(x,yy+0.055,0.035,0.045,"#713D70");
        }
      }
      break;
    }
    case "quarry": {
      poly([[-0.68,0.48],[-0.52,-0.05],[-0.20,-0.43],[0.28,-0.45],[0.62,-0.08],[0.68,0.48]], "#A59E90", "#625C51");
      poly([[-0.48,0.05],[-0.18,-0.32],[0.25,-0.33],[0.46,-0.04],[0.10,0.10]], "#F0EBDD", "#777064");
      poly([[-0.48,0.05],[0.10,0.10],[0.46,-0.04],[0.46,0.12],[0.10,0.27],[-0.48,0.21]], "#C5BDAA", "#777064");
      poly([[-0.61,0.27],[0.10,0.32],[0.59,0.16],[0.59,0.33],[0.10,0.51],[-0.61,0.44]], "#DDD5C2", "#777064");
      const block=(x:number,y:number,w:number,h:number)=>{
        poly([[x,y],[x+w*0.25,y-h*0.45],[x+w*1.15,y-h*0.45],[x+w,y]],"#FFFDF3","#6E675B",0.035);
        rect(x,y,w,h,"#E6DFCC","#6E675B");
        poly([[x+w,y],[x+w*1.15,y-h*0.45],[x+w*1.15,y+h*0.55],[x+w,y+h]],"#B8AF9C","#6E675B",0.035);
      };
      block(-0.43,0.39,0.30,0.22);
      block(0.02,0.43,0.30,0.21);
      block(0.34,0.25,0.25,0.22);
      break;
    }
    case "lumber": {
      poly([[-0.65,0.30],[-0.35,-0.05],[0.55,-0.02],[0.67,0.48],[-0.55,0.57]], "#C4A77A", "#80613D",0.035);
      // Standing pine
      rect(-0.43,-0.12,0.12,0.39,"#79502E");
      poly([[-0.37,-0.65],[-0.65,-0.20],[-0.51,-0.20],[-0.69,0.06],[-0.06,0.06],[-0.23,-0.20],[-0.10,-0.20]],"#245E35","#173D25");
      // Sawhorse and stacked logs
      for(const [x,y] of [[-0.05,0.37],[0.30,0.37],[0.12,0.13]]){
        rect(x-0.18,y-0.12,0.48,0.23,"#9A6235","#4D321F");
        ellipse(x-0.18,y,0.11,0.12,"#EBD0A0","#4D321F");
        ellipse(x-0.18,y,0.045,0.05,"#B88B55");
      }
      // Saw blade
      poly([[0.18,-0.13],[0.57,-0.30],[0.62,-0.17],[0.53,-0.10],[0.49,-0.15],[0.43,-0.05],[0.38,-0.11],[0.31,-0.01],[0.26,-0.07]],"#E1E5E5","#454B4D",0.035);
      line(0.05,-0.06,0.20,-0.15,"#6E3D24",0.12);
      break;
    }
    case "fishery": {
      ellipse(0,0.20,0.67,0.40,"rgba(20,70,100,0.28)");
      // Fishing net
      poly([[-0.62,0.05],[-0.05,-0.05],[0.10,0.48],[-0.48,0.57]],"rgba(235,225,190,0.35)","#F4E8C8",0.045);
      for(let i=1;i<4;i++){
        const a=i/4;
        line(-0.62+a*0.57,0.05-a*0.10,-0.48+a*0.58,0.57-a*0.09,"#F4E8C8",0.03);
        line(-0.62+a*0.14,0.05+a*0.52,-0.05+a*0.15,-0.05+a*0.53,"#F4E8C8",0.03);
      }
      // Wooden pier
      poly([[0.02,-0.43],[0.30,-0.46],[0.57,0.40],[0.20,0.48]],"#B7834D","#5D3D24");
      for(let i=0;i<5;i++){
        const y=-0.34+i*0.17;
        line(0.03+i*0.035,y,0.34+i*0.045,y-0.02,"#6D492B",0.04);
      }
      for(const [x,y] of [[0.02,-0.40],[0.30,-0.43],[0.20,0.48],[0.57,0.40]]) line(x,y-0.12,x,y+0.16,"#5D3D24",0.09);
      // Fish
      ellipse(-0.22,-0.30,0.20,0.10,"#F3E6C4","#3E5360");
      poly([[-0.40,-0.30],[-0.56,-0.42],[-0.56,-0.18]],"#F3E6C4","#3E5360",0.035);
      ellipse(-0.10,-0.32,0.025,0.025,"#222222");
      break;
    }
    case "road": {
      poly([[-0.20,-0.60],[0.20,-0.60],[0.40,0.58],[-0.40,0.58]],"#DDB892","#6B4D35");
      for(let row=0;row<4;row++){
        const y=-0.43+row*0.27;
        line(-0.23-row*0.04,y,0.23+row*0.04,y,"#A9845D",0.04);
      }
      break;
    }
    default: {
      rect(-0.35,-0.10,0.70,0.48,"#D8C29A");
      poly([[-0.45,-0.08],[0,-0.48],[0.45,-0.08]],"#8D5A35");
    }
  }
  ctx.restore();
}

function drawUnitSymbol(ctx: CanvasRenderingContext2D, type: string, sx: number, sy: number, rad: number): void {
  const s = rad * 0.56;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.strokeStyle = "#FFFFFF";
  ctx.fillStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(1.5, rad * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (type === "great_person") {
    // Étoile dorée entourée de lauriers
    ctx.fillStyle = "#5A3D00";
    ctx.strokeStyle = "#5A3D00";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const rr = k % 2 === 0 ? s * 0.95 : s * 0.4;
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, s * 1.35, Math.PI * 0.65, Math.PI * 1.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 1.35, -Math.PI * 0.35, Math.PI * 0.35); ctx.stroke();
  } else if (type === "settler") {
    // Tente / drapeau de fondation
    ctx.moveTo(0, -s); ctx.lineTo(-s * 0.9, s * 0.75); ctx.lineTo(s * 0.9, s * 0.75); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s * 0.75); ctx.stroke();
  } else if (type === "worker") {
    // Marteau / pioche
    ctx.moveTo(-s * 0.7, s * 0.7); ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.moveTo(-s * 0.2, -s * 0.75); ctx.lineTo(s * 0.75, s * 0.2); ctx.stroke();
  } else if (type === "warrior") {
    // Épée croisée
    ctx.moveTo(-s * 0.65, s * 0.65); ctx.lineTo(s * 0.65, -s * 0.65);
    ctx.moveTo(-s * 0.35, s * 0.05); ctx.lineTo(s * 0.05, s * 0.45); ctx.stroke();
  } else if (type === "archer") {
    // Arc + flèche
    ctx.arc(-s * 0.15, 0, s * 0.75, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.65, 0); ctx.lineTo(s * 0.85, 0);
    ctx.moveTo(s * 0.45, -s * 0.32); ctx.lineTo(s * 0.85, 0); ctx.lineTo(s * 0.45, s * 0.32); ctx.stroke();
  } else if (type === "spearman") {
    // Lance verticale + pointe losange
    ctx.moveTo(0, s * 0.85); ctx.lineTo(0, -s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.95); ctx.lineTo(s * 0.35, -s * 0.35); ctx.lineTo(0, -s * 0.15); ctx.lineTo(-s * 0.35, -s * 0.35); ctx.closePath(); ctx.fill();
  } else if (type === "cavalry") {
    // Double chevron de charge
    ctx.moveTo(-s * 0.65, -s * 0.55); ctx.lineTo(-s * 0.05, 0); ctx.lineTo(-s * 0.65, s * 0.55);
    ctx.moveTo(s * 0.05, -s * 0.55); ctx.lineTo(s * 0.65, 0); ctx.lineTo(s * 0.05, s * 0.55); ctx.stroke();
  } else if (type === "catapult") {
    // Bras de siège + roue
    ctx.moveTo(-s * 0.75, s * 0.55); ctx.lineTo(s * 0.75, s * 0.55);
    ctx.moveTo(-s * 0.3, s * 0.55); ctx.lineTo(s * 0.55, -s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.55, s * 0.24, 0, Math.PI * 2); ctx.fill();
  } else if (type === "galley") {
    // Coque + voile gonflée
    ctx.moveTo(-s * 0.8, s * 0.35); ctx.lineTo(s * 0.8, s * 0.35); ctx.lineTo(s * 0.5, s * 0.75); ctx.lineTo(-s * 0.5, s * 0.75); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, s * 0.3); ctx.lineTo(0, -s * 0.8); ctx.quadraticCurveTo(s * 0.7, -s * 0.3, 0, s * 0.2); ctx.stroke();
  } else if (type === "legion") {
    // Scutum romain rectangulaire + pilum
    ctx.strokeRect(-s * 0.55, -s * 0.65, s * 1.1, s * 1.3);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.9); ctx.lineTo(0, s * 0.9); ctx.stroke();
  } else if (type === "elephant") {
    // Défenses courbées + front
    ctx.arc(0, -s * 0.15, s * 0.52, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.45, 0); ctx.quadraticCurveTo(-s * 0.8, s * 0.7, -s * 0.2, s * 0.8);
    ctx.moveTo(s * 0.45, 0); ctx.quadraticCurveTo(s * 0.8, s * 0.7, s * 0.2, s * 0.8); ctx.stroke();
  } else if (type === "gallic_warrior") {
    // Hache de guerre gauloise
    ctx.moveTo(0, s * 0.85); ctx.lineTo(0, -s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.1, -s * 0.25, s * 0.58, -Math.PI * 0.45, Math.PI * 0.45); ctx.fill();
  } else if (type === "hoplite") {
    // Bouclier rond hoplon + lance
    ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.75, s * 0.75); ctx.lineTo(s * 0.75, -s * 0.75); ctx.stroke();
  } else if (type === "barb_warlord") {
    // Casque à cornes du chef de guerre
    ctx.moveTo(-s * 0.55, s * 0.65); ctx.lineTo(-s * 0.55, -s * 0.05);
    ctx.quadraticCurveTo(0, -s * 0.85, s * 0.55, -s * 0.05);
    ctx.lineTo(s * 0.55, s * 0.65); ctx.lineTo(0, s * 0.9); ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, 0); ctx.quadraticCurveTo(-s * 1.05, -s * 0.15, -s * 0.9, -s * 0.9);
    ctx.moveTo(s * 0.5, 0); ctx.quadraticCurveTo(s * 1.05, -s * 0.15, s * 0.9, -s * 0.9);
    ctx.moveTo(-s * 0.3, s * 0.15); ctx.lineTo(s * 0.3, s * 0.15);
    ctx.moveTo(0, s * 0.15); ctx.lineTo(0, s * 0.6); ctx.stroke();
  } else if (type === "barb_raider") {
    // Tête de cheval du cavalier des steppes
    ctx.moveTo(-s * 0.65, s * 0.85); ctx.lineTo(-s * 0.5, -s * 0.1);
    ctx.lineTo(-s * 0.15, -s * 0.55); ctx.lineTo(-s * 0.05, -s * 0.95);
    ctx.lineTo(s * 0.25, -s * 0.55); ctx.lineTo(s * 0.9, -s * 0.05);
    ctx.lineTo(s * 0.7, s * 0.3); ctx.lineTo(s * 0.1, s * 0.05);
    ctx.lineTo(s * 0.25, s * 0.85); ctx.closePath(); ctx.fill();
  } else {
    // Char de guerre : roue à rayons
    ctx.arc(0, 0, s * 0.65, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.65, 0); ctx.lineTo(s * 0.65, 0); ctx.moveTo(0, -s * 0.65); ctx.lineTo(0, s * 0.65); ctx.stroke();
  }
  ctx.restore();
}

// ─── COMPONENT ──────────────────────────────────────────────────────────────
function formatCombatModifier(lang: "fr" | "en", m: { fr: string; en: string; terrain?: string; building?: string; greatPerson?: string; value?: number }): string {
  if (lang !== "en") return m.fr;
  if (m.terrain) return `Terrain (${tTerrain(lang, m.terrain)}): +${m.value ?? 0} DEF`;
  if (m.building) return `${tBldg(lang, m.building)}: +${m.value ?? 0} city defense`;
  if (m.greatPerson) return `${tGreatPerson(lang, m.greatPerson)}: +${m.value ?? 0} defense`;
  return m.en;
}

function formatHistoryMoment(lang: "fr" | "en", m: { kind: string; fr: string; en: string; civ?: string; other?: string; ref?: string; name?: string; era?: number }): string {
  if (lang !== "en") return m.fr;
  const civ = (id?: string) => id ? tCiv(lang, id as never) : "";
  switch (m.kind) {
    case "found": return `🏛 ${civ(m.civ)} founds ${m.name ?? ""}.`;
    case "capture": return `🏰 ${civ(m.civ)} takes ${m.name ?? ""} from ${civ(m.other)}.`;
    case "razed": return `🔥 A city of ${civ(m.civ)} is lost.`;
    case "wonder": return `🏺 ${civ(m.civ)}: ${m.ref ? tBldg(lang, m.ref) : ""}.`;
    case "war": return `⚔ War between ${civ(m.civ)} and ${civ(m.other)}.`;
    case "peace": return `🕊 Peace between ${civ(m.civ)} and ${civ(m.other)}.`;
    case "era": return `📜 ${civ(m.civ)} enters ${tEra(lang, m.era ?? 1)}.`;
    case "catastrophe": return `⚠ Catastrophe: ${m.ref ? tCatastrophe(lang, m.ref).title : ""} (${civ(m.civ)}).`;
    default: return m.en;
  }
}

export default function ImperiumRomanum() {
  const theme = useGrokTheme();
  const [setup, setSetup] = useState<SetupFlow>(initialSetup);
  const [lang, setLangState] = useState<Lang>(() => loadSavedLang());
  const setLang = useCallback((next: Lang) => { setLangState(next); saveLang(next); }, []);
  const [mapType, setMapType] = useState<MapType>("continents");
  const [mapSizeChoice, setMapSizeChoice] = useState<"normal" | "small" | "tiny">("normal");
  const [gameSpeedChoice, setGameSpeedChoice] = useState<"normal" | "fast">("normal");
  const [mayorDraft, setMayorDraft] = useState<string[]>([]);
  const setupCiv = setup.civ;
  const [introStep, setIntroStep] = useState<number>(0);
  const [ruleTab, setRuleTab] = useState<"victory" | "cities" | "army" | "tech" | "trade" | "wonders" | "barbarians" | "atlantis" | "scores">("victory");
  const [game, setGame] = useState<GameState | null>(null);
  if (game?.w && game?.h && (game.w !== MAP_W || game.h !== MAP_H)) setMapDimensions(game.w, game.h);
  const [selUnitId, setSelUnitId] = useState<string | null>(null);
  const [selCityId, setSelCityId] = useState<string | null>(null);
  const [citizenMode, setCitizenMode] = useState<boolean>(false);
  const [modal, setModal] = useState<"none" | "menu" | "cities" | "wonders" | "illustres" | "army" | "tech" | "science" | "trade" | "diplo" | "map" | "log" | "rules" | "leader" | "save" | "scores" | "charts">("none");
  const [combatPreview, setCombatPreview] = useState<{ attackerId: string; q: number; r: number } | null>(null);
  const [chartMetric, setChartMetric] = useState<"score" | "pop" | "science" | "army" | "cities">("score");
  const [notifyOptIn, setNotifyOptIn] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [docHidden, setDocHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityTab, setCityTab] = useState<"production" | "built" | "citizens">("production");
  const [unitDetails, setUnitDetails] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [moveHint, setMoveHint] = useState(false);
  const [selTilePos, setSelTilePos] = useState<[number, number] | null>(null);
  const [endTurnConfirm, setEndTurnConfirm] = useState<boolean>(false);
  const [cam, setCam] = useState<{ x: number; y: number; zoom: number }>({ x: 0, y: 0, zoom: 1 });
  const [saves, setSaves] = useState<SaveList>(() => listSaves());
  const [saveMessage, setSaveMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [saveConfirm, setSaveConfirm] = useState<{ slot: SaveSlot; action: "save" | "delete" | "load" } | null>(null);
  const [homeSavesOpen, setHomeSavesOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferText, setTransferText] = useState("");
  // ─── MULTIPLAYER STATE ────────────────────────────────────────────────────
  const [mpMode, setMpMode] = useState<"solo" | "menu" | "lobby" | "playing" | "hotseat">("solo");
  const [mpSubTab, setMpSubTab] = useState<"online" | "hotseat" | "share">("online");
  const [hsPlayers, setHsPlayers] = useState<{ name: string; civ: CivId }[]>([
    { name: "Joueur 1", civ: "rome" },
    { name: "Joueur 2", civ: "carthage" },
  ]);
  const [hsRoom, setHsRoom] = useState<HostRoom | null>(null);
  const [hsPrivacyOpen, setHsPrivacyOpen] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [shareExportCode, setShareExportCode] = useState<string>("");
  const [shareImportText, setShareImportText] = useState<string>("");
  const [shareError, setShareError] = useState<string | null>(null);
  const [mpRoom, setMpRoom] = useState<RoomStatePayload | null>(null);
  const [mpStatus, setMpStatus] = useState<"connecting" | "connected" | "disconnected">("disconnected");
  const [mpError, setMpError] = useState<string | null>(null);
  const [mpNotice, setMpNotice] = useState<string | null>(null);
  const [mpPlayerName, setMpPlayerName] = useState<string>(() => {
    try { return window.localStorage.getItem("imperium_mp_name") || "Empereur"; } catch { return "Empereur"; }
  });
  const [mpCreateCiv, setMpCreateCiv] = useState<CivId>("rome");
  const [mpJoinCode, setMpJoinCode] = useState<string>(() => getUrlRoomCode() || "");
  const [mpChatOpen, setMpChatOpen] = useState<boolean>(false);
  const [mpChatInput, setMpChatInput] = useState<string>("");
  const [mpUnreadChat, setMpUnreadChat] = useState<number>(0);
  const [mpSageOpen, setMpSageOpen] = useState<boolean>(false);
  const [mpCopied, setMpCopied] = useState<boolean>(false);
  const mpClientRef = useRef<MultiplayerClient | null>(null);
  const mpRoomRef = useRef<RoomStatePayload | null>(null);
  mpRoomRef.current = mpRoom;
  const mpChatOpenRef = useRef<boolean>(false);
  mpChatOpenRef.current = mpChatOpen;
  const mpCenteredRef = useRef<boolean>(false);
  const mpSyncTimerRef = useRef<number | null>(null);
  const mpLastSyncedRef = useRef<string>("");

  const isMpPlaying = mpMode === "playing" && !!mpRoom && !!game;
  const isMyTurn = !isMpPlaying || mpRoom?.activeCiv === mpRoom?.myCiv;
  const mpLocked = isMpPlaying && !isMyTurn;
  const activeHumanPlayer = isMpPlaying ? mpRoom?.players.find((p) => p.civ === mpRoom.activeCiv) ?? null : null;
  const pendingIncomingDiplo = isMpPlaying
    ? (mpRoom?.proposals ?? []).filter((p) => p.status === "pending" && p.toCiv === mpRoom?.myCiv)
    : [];

  const showMpNotice = useCallback((msg: string) => {
    setMpNotice(msg);
  }, []);

  useEffect(() => {
    if (!mpNotice) return;
    const t = window.setTimeout(() => setMpNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [mpNotice]);

  useEffect(() => {
    try { window.localStorage.setItem("imperium_mp_name", mpPlayerName); } catch {}
  }, [mpPlayerName]);

  const ensureMpClient = useCallback(() => {
    if (mpClientRef.current) return mpClientRef.current;
    const client = new MultiplayerClient({
      onStatus: (st) => setMpStatus(st),
      onReconnect: () => {
        const cur = mpRoomRef.current;
        if (cur) {
          const tok = getSavedToken(cur.code);
          if (tok) client.send({ type: "join_room", code: cur.code, token: tok });
        }
      },
      onMessage: (msg: ServerMessage) => {
        if (msg.type === "error") {
          setMpError(msg.message);
          return;
        }
        if (msg.type === "room_joined") {
          setMpError(null);
          saveRoomToken(msg.room.code, msg.token);
          const mePlayer = msg.room.players.find((p) => p.id === msg.room.myPlayerId);
          saveActiveMpSession({
            roomCode: msg.room.code,
            role: msg.room.isHost ? "host" : "guest",
            playerToken: msg.token,
            playerName: mePlayer?.name || "Empereur",
          });
          setUrlRoomCode(msg.room.code);
          setMpRoom(msg.room);
          if (msg.room.status === "playing" && msg.game) {
            setMpMode("playing");
            setGame(msg.game);
            setIntroStep(0);
            setEndTurnConfirm(false);
            if (!mpCenteredRef.current) {
              mpCenteredRef.current = true;
              const anchor = msg.game.cities.find((c) => c.owner === msg.room.myCiv) ?? msg.game.units.find((u) => u.owner === msg.room.myCiv);
              if (anchor) {
                const [px, py] = hexToPixel(anchor.q, anchor.r);
                setCam(safeCamera({ x: px, y: py, zoom: 1.05 }));
              }
              const settler = msg.game.units.find((u) => u.owner === msg.room.myCiv && u.type === "settler");
              if (settler) setSelUnitId(settler.id);
            }
          } else {
            setMpMode("lobby");
          }
          return;
        }
        if (msg.type === "room_update") {
          setMpError(null);
          const prevActive = mpRoomRef.current?.activeCiv;
          const prevTurn = mpRoomRef.current?.turn ?? 0;
          setMpRoom(msg.room);
          if (msg.room.status === "playing" && msg.game) {
            setMpMode("playing");
            setGame(msg.game);
            setIntroStep(0);
            setEndTurnConfirm(false);
            if (!mpCenteredRef.current) {
              mpCenteredRef.current = true;
              const anchor = msg.game.cities.find((c) => c.owner === msg.room.myCiv) ?? msg.game.units.find((u) => u.owner === msg.room.myCiv);
              if (anchor) {
                const [px, py] = hexToPixel(anchor.q, anchor.r);
                setCam(safeCamera({ x: px, y: py, zoom: 1.05 }));
              }
              const settler = msg.game.units.find((u) => u.owner === msg.room.myCiv && u.type === "settler");
              if (settler) setSelUnitId(settler.id);
            }
            if (msg.turnChanged && msg.room.activeCiv === msg.room.myCiv && (prevActive !== msg.room.myCiv || prevTurn !== msg.room.turn)) {
              playTurnChime();
              setMpNotice(`🟢 C'est à votre tour ! (Tour ${msg.room.turn})`);
            } else if (msg.notice) {
              setMpNotice(msg.notice);
            }
          } else if (msg.room.status === "lobby") {
            setMpMode("lobby");
          }
          return;
        }
        if (msg.type === "chat_message") {
          setMpRoom((prev) => prev ? { ...prev, chat: [...prev.chat, msg.message].slice(-100) } : prev);
          if (!mpChatOpenRef.current && !msg.message.system) {
            setMpUnreadChat((n) => n + 1);
          }
          return;
        }
        if (msg.type === "diplo_update") {
          setMpRoom((prev) => prev ? { ...prev, proposals: msg.proposals } : prev);
          if (msg.game) setGame(msg.game);
          if (msg.notice) setMpNotice(msg.notice);
          return;
        }
      },
    });
    mpClientRef.current = client;
    return client;
  }, []);

  // Auto-reconnect on reload/tab switch from localStorage active session OR ?room=CODE
  useEffect(() => {
    const urlCode = getUrlRoomCode();
    const active = loadActiveMpSession();

    if (active && (!urlCode || urlCode === active.roomCode)) {
      setMpJoinCode(active.roomCode);
      setMpMode("menu");
      setMpNotice(`🔄 Reconnexion au salon ${active.roomCode}…`);
      const client = ensureMpClient();
      if (active.role === "host" && loadHostRoomFromStorage(active.roomCode)) {
        client.hostResumeRoom(active.roomCode);
      } else {
        client.send({ type: "join_room", code: active.roomCode, token: active.playerToken });
      }
      return;
    }

    if (!urlCode) return;
    setMpJoinCode(urlCode);
    setMpMode("menu");
    const savedTok = getSavedToken(urlCode);
    const savedHost = loadHostRoomFromStorage(urlCode);
    if (savedHost || savedTok) {
      const client = ensureMpClient();
      client.send({ type: "join_room", code: urlCode, token: savedTok || undefined });
    }
  }, [ensureMpClient]);

  useEffect(() => {
    return () => {
      mpClientRef.current?.disconnect();
    };
  }, []);

  // Mid-turn checkpoint sync so reloading phone during your turn preserves your actions
  useEffect(() => {
    if (!isMpPlaying || !isMyTurn || !game || !mpRoom) return;
    const sig = `${game.turn}:${game.cities.length}:${game.units.map((u) => `${u.id}@${u.q},${u.r},${u.moves},${u.hp}`).join(";")}`;
    if (sig === mpLastSyncedRef.current) return;
    if (mpSyncTimerRef.current) window.clearTimeout(mpSyncTimerRef.current);
    mpSyncTimerRef.current = window.setTimeout(() => {
      mpLastSyncedRef.current = sig;
      mpClientRef.current?.send({ type: "sync_state", game });
    }, 1200);
    return () => {
      if (mpSyncTimerRef.current) window.clearTimeout(mpSyncTimerRef.current);
    };
  }, [isMpPlaying, isMyTurn, game, mpRoom]);

  const mpCreateRoom = () => {
    setMpError(null);
    mpCenteredRef.current = false;
    const client = ensureMpClient();
    client.send({ type: "create_room", name: mpPlayerName.trim() || "Empereur", civ: mpCreateCiv });
  };

  const mpJoinRoom = () => {
    const code = normalizeRoomCode(mpJoinCode);
    if (!code) { setMpError("Entrez un code de salon (ex. ROMA-4821) ou collez le lien d'invitation."); return; }
    setMpJoinCode(code);
    setMpError(null);
    mpCenteredRef.current = false;
    const client = ensureMpClient();
    const savedHost = loadHostRoomFromStorage(code);
    const token = savedHost ? undefined : (getSavedToken(code) || undefined);
    client.send({ type: "join_room", code, name: mpPlayerName.trim() || "Joueur", token });
  };

  const mpLeaveRoom = () => {
    const client = mpClientRef.current;
    if (client && mpRoom) {
      try { client.send({ type: "leave_room" }); } catch { /* ignore */ }
    }
    clearActiveMpSession();
    if (mpRoom) {
      clearRoomToken(mpRoom.code);
      if (mpRoom.isHost) clearHostRoomStorage(mpRoom.code);
    }
    mpClientRef.current = null;
    if (client) {
      setTimeout(() => { try { client.disconnect(); } catch { /* ignore */ } }, 150);
    }
    setMpRoom(null);
    setHsRoom(null);
    setHsPrivacyOpen(false);
    setMpMode("solo");
    setGame(null);
    setMpChatOpen(false);
    setMpSageOpen(false);
    setUrlRoomCode(null);
    mpCenteredRef.current = false;
  };

  useEffect(() => {
    const onHide = () => {
      if (mpClientRef.current && mpRoom && mpRoom.status === "playing" && !mpRoom.isHost) {
        try { mpClientRef.current.send({ type: "leave_room" }); } catch { /* ignore */ }
      }
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [mpRoom]);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!isMpPlaying || !mpRoom) {
      document.title = "Imperium Romanum";
      return;
    }
    const mine = mpRoom.status === "playing" && mpRoom.activeCiv === mpRoom.myCiv;
    const hidden = docHidden;
    if (mine && hidden) {
      document.title = lang === "en" ? "🔔 Your turn! — Imperium" : "🔔 À toi ! — Imperium";
      try { navigator.vibrate?.(180); } catch { /* ignore */ }
      if (notifyOptIn && typeof Notification !== "undefined" && Notification.permission === "granted") {
        try { new Notification(lang === "en" ? "Your turn!" : "C'est ton tour !", { body: "Imperium Romanum" }); } catch { /* ignore */ }
      }
    } else {
      document.title = "Imperium Romanum";
    }
  }, [isMpPlaying, mpRoom, lang, notifyOptIn, docHidden]);

  useEffect(() => {
    if (!isMpPlaying || !mpRoom?.turnDeadline || !(mpRoom.turnLimitSec ?? 0)) return;
    if (nowTick < mpRoom.turnDeadline) return;
    mpClientRef.current?.send({ type: "turn_timeout" });
  }, [isMpPlaying, mpRoom, nowTick]);

  const quitSoloToMenu = () => {
    try {
      const data = currentSaveData();
      if (data) {
        writeSaveText("autosave", encodeSave(data));
        setSaves(listSaves());
      }
    } catch {
      // ignore autosave errors
    }
    setModal("none");
    setSelUnitId(null);
    setSelCityId(null);
    setCityOpen(false);
    setCitizenMode(false);
    setEndTurnConfirm(false);
    setIntroStep(0);
    setSetup(initialSetup);
    setMpMode("solo");
    setGame(null);
  };

  const mpInviteUrl = (code: string) =>
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}?room=${code}` : "";

  const mpCopyInviteLink = () => {
    if (!mpRoom) return;
    const link = mpInviteUrl(mpRoom.code);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        setMpCopied(true);
        showMpNotice("📋 Lien d'invitation copié !");
        setTimeout(() => setMpCopied(false), 2500);
      }).catch(() => {
        showMpNotice("Lien : " + link);
      });
    } else {
      showMpNotice("Lien : " + link);
    }
  };

  const mpSendChat = () => {
    const text = mpChatInput.trim();
    if (!text) return;
    mpClientRef.current?.send({ type: "chat_send", text });
    setMpChatInput("");
  };

  const isHotseatPlaying = mpMode === "hotseat" && !!hsRoom && !!game;
  const hsActiveCiv = hsRoom ? activeCivOf(hsRoom) : null;
  const hsActivePlayer = hsRoom && hsActiveCiv ? hsRoom.players.find((p) => p.civ === hsActiveCiv) ?? null : null;

  const startHotseatGame = () => {
    const civSet = new Set(hsPlayers.map((p) => p.civ));
    if (hsPlayers.length < 2 || civSet.size !== hsPlayers.length) {
      setMpError("Choisissez au moins 2 joueurs avec des civilisations différentes.");
      return;
    }
    setMpError(null);
    const room = createHotseatRoom(hsPlayers, mapType, gameSpeedChoice, mapSizeChoice);
    const firstCiv = activeCivOf(room)!;
    const firstPlayer = room.players.find((p) => p.civ === firstCiv)!;
    const view = projectForPlayer(room, firstPlayer)!;
    setHsRoom(room);
    setMpMode("hotseat");
    setGame(view);
    setIntroStep(0);
    setEndTurnConfirm(false);
    setHsPrivacyOpen(true);
    const anchor = view.cities.find((c) => c.owner === firstCiv) ?? view.units.find((u) => u.owner === firstCiv);
    if (anchor) centerOn(anchor.q, anchor.r, 1.05);
    const settler = view.units.find((u) => u.owner === firstCiv && u.type === "settler");
    setSelUnitId(settler?.id ?? null);
    setSelCityId(null);
  };

  const openTurnShareExport = async () => {
    const room = hsRoom ?? mpClientRef.current?.getHostRoom() ?? null;
    if (!room) {
      showMpNotice("L'export de tour est disponible pour l'hôte ou en mode Hotseat.");
      return;
    }
    try {
      const code = await encodeTurnShare(room);
      setShareExportCode(code);
      setShareModalOpen(true);
    } catch {
      showMpNotice("Impossible d'exporter le tour.");
    }
  };

  const copyTurnShareCode = () => {
    if (!shareExportCode) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareExportCode).then(() => {
        showMpNotice("📨 Code de tour copié ! Envoyez-le sur WhatsApp ou SMS.");
      }).catch(() => showMpNotice("Sélectionnez et copiez le code ci-dessous."));
    }
  };

  const downloadTurnShareFile = () => {
    if (!shareExportCode) return;
    const room = hsRoom ?? mpClientRef.current?.getHostRoom();
    const blob = new Blob([shareExportCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imperium-${room?.code || "partie"}-T${room?.masterState?.turn || 1}.imperium-turn.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importTurnShare = async (rawText?: string) => {
    const srcText = (rawText ?? shareImportText).trim();
    if (!srcText) { setShareError("Collez un code de tour partagé (IMPMPZ:...) ou choisissez un fichier."); return; }
    try {
      setShareError(null);
      const room = await decodeTurnShare(srcText);
      const nextCiv = activeCivOf(room)!;
      const nextPlayer = room.players.find((p) => p.civ === nextCiv) ?? room.players[0];
      const view = projectForPlayer(room, nextPlayer)!;
      setHsRoom(room);
      setMpMode("hotseat");
      setGame(view);
      setIntroStep(0);
      setEndTurnConfirm(false);
      setHsPrivacyOpen(true);
      setShareImportText("");
      const anchor = view.cities.find((c) => c.owner === nextCiv) ?? view.units.find((u) => u.owner === nextCiv);
      if (anchor) centerOn(anchor.q, anchor.r, 1.05);
      const settler = view.units.find((u) => u.owner === nextCiv && u.type === "settler");
      setSelUnitId(settler?.id ?? null);
      setSelCityId(null);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : "Code de tour invalide.");
    }
  };
  const autoSavePending = useRef(false);
  const autoSaveWarned = useRef(false);
  const saveTextRef = useRef<HTMLTextAreaElement | null>(null);
  const saveFileRef = useRef<HTMLInputElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const miniRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; cx: number; cy: number; moved: boolean; pointerId?: number; multi?: boolean }>({ active: false, sx: 0, sy: 0, cx: 0, cy: 0, moved: false });
  const resetDrag = useCallback(() => {
    const d = dragRef.current;
    d.active = false;
    d.moved = false;
    d.multi = false;
    const id = d.pointerId;
    d.pointerId = undefined;
    const c = canvasRef.current;
    if (c && id !== undefined) {
      try { if (c.hasPointerCapture(id)) c.releasePointerCapture(id); } catch { /* ignore */ }
    }
  }, []);
  const [viewSize, setViewSize] = useState<{ w: number; h: number }>({ w: 900, h: 560 });
  const viewRef = useRef<{ w: number; h: number }>({ w: 900, h: 560 });
  const camRef = useRef(cam);
  camRef.current = cam;
  const gameRef = useRef(game);
  gameRef.current = game;
  const selUnitIdRef = useRef(selUnitId);
  selUnitIdRef.current = selUnitId;
  const selCityIdRef = useRef(selCityId);
  selCityIdRef.current = selCityId;
  const citizenModeRef = useRef(citizenMode);
  citizenModeRef.current = citizenMode;

  const centerOn = useCallback((q: number, r: number, zoom = 1) => {
    const [px, py] = hexToPixel(q, r);
    setCam(safeCamera({ x: px, y: py, zoom }));
  }, []);

  const startGame = useCallback(() => {
    const g = startFounderGame(setup, { mapType, speed: gameSpeedChoice, mapSize: mapSizeChoice });
    if (!g) return;
    setGame(g);
    setIntroStep(1);
    setRuleTab("victory");
    setSelCityId(null);
    setCitizenMode(false);
    setCityOpen(false);
    setEndTurnConfirm(false);
    setQuickOpen(false);
    setMoveHint(false);
    resetDrag();
    setModal("none");
    const firstSettler = g.units.find((u) => u.owner === setupCiv && u.type === "settler");
    setSelUnitId(firstSettler?.id ?? null);
    const [sq, sr] = CIVS[setupCiv].start;
    centerOn(sq, sr, 1.05);
  }, [setup, setupCiv, centerOn, resetDrag]);

  const currentSaveData = (): SaveData | null => {
    const g = gameRef.current;
    if (!g) return null;
    return { game: g, cam: safeCamera(camRef.current), selUnitId: selUnitIdRef.current, selCityId: selCityIdRef.current, cityOpen, introStep };
  };

  const saveToSlot = (slot: SaveSlot) => {
    setSaveConfirm(null);
    try {
      const data = currentSaveData();
      if (!data) return;
      const result = writeSaveText(slot, encodeSave(data));
      setSaveMessage({ text: result.message, error: !result.ok });
      setSaves(listSaves());
    } catch {
      setSaveMessage({ text: "Impossible d'enregistrer la partie.", error: true });
    }
  };

  const applySaveText = (text: string) => {
    try {
      const data = decodeSave(text);
      restoreSaveIds(text, data.game);
      autoSavePending.current = false;
      resetDrag();
      setGame(data.game);
      setCam(data.cam);
      camRef.current = data.cam;
      setSelUnitId(data.selUnitId);
      setSelCityId(data.selCityId);
      setSelTilePos(null);
      setCityOpen(data.cityOpen && !!data.selCityId);
      setCitizenMode(false);
      setEndTurnConfirm(false);
      setQuickOpen(false);
      setMoveHint(false);
      setUnitDetails(false);
      setIntroStep(data.introStep);
      setModal("none");
      setHomeSavesOpen(false);
      setTransferOpen(false);
      setTransferText("");
      setSaveConfirm(null);
      setSaveMessage(null);
    } catch (e) {
      setSaveConfirm(null);
      setSaveMessage({ text: e instanceof Error ? e.message : "Impossible de charger cette sauvegarde.", error: true });
    }
  };

  const loadSlot = (slot: SaveSlot) => {
    setSaveConfirm(null);
    const text = readSaveText(slot);
    if (text === null) {
      setSaveMessage({ text: "Cette sauvegarde est introuvable.", error: true });
      setSaves(listSaves());
      return;
    }
    applySaveText(text);
  };

  const removeSlot = (slot: SaveSlot) => {
    setSaveConfirm(null);
    const result = deleteSave(slot);
    setSaveMessage({ text: result.message, error: !result.ok });
    setSaves(listSaves());
  };

  const openSaves = () => {
    setSaves(listSaves());
    setSaveConfirm(null);
    if (game) setModal("save"); else setHomeSavesOpen(true);
  };

  const endTurnAndSave = () => {
    if (isMpPlaying) {
      if (!isMyTurn || !game) return;
      setEndTurnConfirm(false);
      mpClientRef.current?.send({ type: "end_turn", game });
      showMpNotice("⏳ Fin de tour envoyée…");
      return;
    }
    if (isHotseatPlaying && hsRoom && game) {
      setEndTurnConfirm(false);
      const curCiv = activeCivOf(hsRoom);
      if (!curCiv) return;
      advanceRoomEndTurn(hsRoom, game, curCiv);
      const nextCiv = activeCivOf(hsRoom)!;
      const nextPlayer = hsRoom.players.find((p) => p.civ === nextCiv) ?? hsRoom.players[0];
      const nextView = projectForPlayer(hsRoom, nextPlayer)!;
      setHsRoom({ ...hsRoom });
      setGame(nextView);
      setModal("none");
      setCityOpen(false);
      setSelCityId(null);
      const settler = nextView.units.find((u) => u.owner === nextCiv && u.type === "settler") ?? nextView.units.find((u) => u.owner === nextCiv);
      setSelUnitId(settler?.id ?? null);
      const anchor = nextView.cities.find((c) => c.owner === nextCiv) ?? settler;
      if (anchor) centerOn(anchor.q, anchor.r, 1.05);
      setHsPrivacyOpen(true);
      return;
    }
    autoSavePending.current = true;
    setGame((prev) => (prev ? runEndTurn(prev) : prev));
  };

  useEffect(() => {
    if (!game || !autoSavePending.current) return;
    autoSavePending.current = false;
    try {
      const result = writeSaveText("autosave", encodeSave({ game, cam: safeCamera(camRef.current), selUnitId: selUnitIdRef.current, selCityId: selCityIdRef.current, cityOpen, introStep }));
      if (!result.ok) {
        if (!autoSaveWarned.current) setSaveMessage({ text: result.message, error: true });
        autoSaveWarned.current = true;
      }
      else setSaveMessage((m) => m && m.error && m.text.includes("pendant cette session") ? null : m);
      setSaves(listSaves());
    } catch {
      setSaveMessage({ text: "La sauvegarde automatique a échoué. Utilisez Exporter / Importer pour conserver la partie.", error: true });
    }
  }, [game]);

  useEffect(() => {
    if (!game || !game.naturalWonders || mpLocked || game.victory) return;
    setGame((prev) => prev ? refreshNaturalWonderState(prev) : prev);
  }, [game, mpLocked]);

  useEffect(() => {
    const sync = () => setSaves(listSaves());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const exportCurrent = () => {
    try {
      const data = currentSaveData();
      if (!data) return;
      setTransferText(encodeSave(data));
      setSaveMessage({ text: "Sauvegarde exportée ci-dessous. Copiez ce texte pour le transférer.", error: false });
    } catch {
      setSaveMessage({ text: "Impossible d'exporter la partie.", error: true });
    }
  };

  const copyTransfer = () => {
    const fallback = () => {
      try {
        saveTextRef.current?.focus();
        saveTextRef.current?.select();
        if (document.execCommand("copy")) {
          setSaveMessage({ text: "Sauvegarde copiée.", error: false });
          return;
        }
      } catch { /* sélection manuelle */ }
      setSaveMessage({ text: "Sélectionnez le texte et copiez-le manuellement.", error: true });
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(transferText).then(() => setSaveMessage({ text: "Sauvegarde copiée.", error: false }), fallback);
      } else fallback();
    } catch { fallback(); }
  };

  const downloadTransfer = () => {
    try {
      const data = currentSaveData();
      const text = transferText.trim() ? transferText : data ? encodeSave(data) : "";
      if (!text) return;
      const decoded = decodeSave(text);
      const blob = new Blob([text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "imperium-romanum-tour-" + decoded.game.turn + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setSaveMessage({ text: "Téléchargement impossible. Copiez le texte de la sauvegarde.", error: true });
    }
  };

  const importFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSaveMessage({ text: "Fichier trop volumineux pour une sauvegarde.", error: true });
      return;
    }
    file.text().then((text: string) => {
      setTransferText(text);
      setSaveMessage({ text: "Fichier lu. Appuyez sur « Importer et jouer » pour reprendre cette partie.", error: false });
    }).catch(() => setSaveMessage({ text: "Impossible de lire ce fichier.", error: true }));
  };

  const renderSavePanel = () => {
    const b = { padding: "7px 10px", borderRadius: theme.radius.md, cursor: "pointer", fontSize: 13, fontWeight: 600, background: theme.fill.secondary, color: theme.text.primary, border: "1px solid " + theme.border.default, minHeight: 38 };
    const primaryB = { ...b, background: theme.fill.primary, color: theme.text.onPrimary };
    return (
      <div data-testid="save-panel" style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
        <div style={{ color: theme.text.secondary }}>La partie est enregistrée automatiquement à chaque fin de tour, sur cet appareil.</div>
        {saveMessage && <div role="status" style={{ position: "sticky", top: 0, zIndex: 2, padding: 8, borderRadius: theme.radius.md, background: saveMessage.error ? theme.fill.dangerSubtle : theme.fill.accentSubtle, color: saveMessage.error ? theme.text.danger : theme.text.primary }}>{saveMessage.text}</div>}
        {SAVE_SLOTS.map((slot) => {
          const entry = saves[slot];
          const confirming = saveConfirm?.slot === slot ? saveConfirm.action : null;
          return (
            <div key={slot} data-testid={"save-" + slot} style={{ padding: 10, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.subtle }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{slot === "autosave" ? "🔄 " : "💾 "}{saveSlotName(slot)}</div>
              {entry ? (
                entry.corrupt ? <div style={{ color: theme.text.danger, marginBottom: 8 }}>Sauvegarde endommagée.</div> :
                <div style={{ marginBottom: 8, lineHeight: 1.5 }}>
                  <strong>{CIVS[entry.meta.civ].name}</strong> · {entry.meta.leader} · {ERA_NAMES[entry.meta.era] ?? ("Ère " + entry.meta.era)} · Tour {entry.meta.turn}
                  <div style={{ color: theme.text.secondary, fontSize: 12 }}>{saveDate(entry.meta.savedAt)}{entry.temporary ? " · temporaire (cette session uniquement)" : ""}</div>
                </div>
              ) : <div style={{ color: theme.text.secondary, marginBottom: 8 }}>Emplacement vide</div>}
              {confirming ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                  <span>{confirming === "delete" ? "Supprimer cette sauvegarde ?" : confirming === "save" ? "Remplacer cette sauvegarde ?" : "Charger cette sauvegarde ? Les actions non enregistrées seront perdues."}</span>
                  <button type="button" style={primaryB} onClick={() => { if (confirming === "delete") removeSlot(slot); else if (confirming === "save") saveToSlot(slot); else loadSlot(slot); }}>Confirmer</button>
                  <button type="button" style={b} onClick={() => setSaveConfirm(null)}>Annuler</button>
                </div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {game && slot !== "autosave" && <button type="button" style={primaryB} onClick={() => entry ? setSaveConfirm({ slot, action: "save" }) : saveToSlot(slot)}>Sauvegarder</button>}
                  {entry && !entry.corrupt && <button type="button" style={b} onClick={() => game ? setSaveConfirm({ slot, action: "load" }) : loadSlot(slot)}>Charger</button>}
                  {entry && <button type="button" style={b} onClick={() => setSaveConfirm({ slot, action: "delete" })}>Supprimer</button>}
                  {entry && !entry.corrupt && <button type="button" style={b} onClick={() => { const text = readSaveText(slot); if (text !== null) { setTransferOpen(true); setTransferText(text); setSaveMessage({ text: saveSlotName(slot) + " : sauvegarde prête à être copiée.", error: false }); } }}>Exporter</button>}
                </div>
              )}
            </div>
          );
        })}
        <button type="button" aria-expanded={transferOpen} style={b} onClick={() => setTransferOpen((v) => !v)}>📤 Exporter / Importer {transferOpen ? "▴" : "▾"}</button>
        {transferOpen && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10, border: "1px solid " + theme.border.default, borderRadius: theme.radius.md }}>
            <div style={{ color: theme.text.secondary }}>Pour jouer sur un autre appareil, exportez la partie puis collez le texte ou ouvrez le fichier sur cet appareil.</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {game && <button type="button" style={b} onClick={exportCurrent}>Exporter la partie en cours</button>}
              {transferText && <button type="button" style={b} onClick={copyTransfer}>Copier</button>}
              {(transferText || game) && <button type="button" style={b} onClick={downloadTransfer}>Télécharger le fichier</button>}
              <button type="button" style={b} onClick={() => saveFileRef.current?.click()}>Ouvrir un fichier</button>
              <input ref={saveFileRef} type="file" accept=".json,application/json,text/plain" aria-label="Fichier de sauvegarde" onChange={importFile} style={{ display: "none" }} />
            </div>
            <textarea ref={saveTextRef} aria-label="Sauvegarde JSON" value={transferText} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setTransferText(e.currentTarget.value)} placeholder="Collez ici une sauvegarde JSON" spellCheck={false}
              style={{ width: "100%", minHeight: 110, boxSizing: "border-box", resize: "vertical", padding: 8, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.mono, fontSize: 12 }} />
            {transferText && <button type="button" style={primaryB} onClick={() => applySaveText(transferText)}>Importer et jouer</button>}
          </div>
        )}
      </div>
    );
  };

  // Suit la taille réelle de la zone carte (le panneau du bas l'ouvre/la réduit)
  useEffect(() => {
    const c = canvasRef.current;
    const parent = c?.parentElement;
    if (!parent) return;
    const measure = () => {
      const rect = parent.getBoundingClientRect();
      if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height) || rect.width < 1 || rect.height < 1) return;
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (viewRef.current.w === w && viewRef.current.h === h) return;
      viewRef.current = { w, h };
      setViewSize({ w, h });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => measure()) : null;
    ro?.observe(parent);
    window.addEventListener("resize", measure);
    return () => { ro?.disconnect(); window.removeEventListener("resize", measure); };
  }, [game !== null, selUnitId, selCityId]);

  const selUnit = useMemo(() => (game && selUnitId ? game.units.find((u) => u.id === selUnitId) ?? null : null), [game, selUnitId]);
  const selCity = useMemo(() => (game && selCityId ? game.cities.find((c) => c.id === selCityId) ?? null : null), [game, selCityId]);

  // Nettoie les gestes interrompus et les sélections devenues obsolètes.
  useEffect(() => {
    const cancel = () => resetDrag();
    const outsideUp = (e: globalThis.PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      if (d.pointerId === e.pointerId || d.multi) resetDrag();
    };
    window.addEventListener("blur", cancel);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("pointerup", outsideUp);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("pointerup", outsideUp);
      resetDrag();
    };
  }, [resetDrag]);

  useEffect(() => {
    if (!game) return;
    if (selUnitId && !game.units.some((u) => u.id === selUnitId)) {
      setSelUnitId(null);
      setMoveHint(false);
    }
    if (selCityId && !game.cities.some((c) => c.id === selCityId)) {
      setSelCityId(null);
      setCityOpen(false);
      setCitizenMode(false);
    }
    if (citizenMode && (!selCityId || !game.cities.some((c) => c.id === selCityId && c.owner === game.playerCiv))) {
      setCitizenMode(false);
    }
  }, [game, selUnitId, selCityId, citizenMode]);

  useEffect(() => {
    const safe = safeCamera(cam);
    if (safe.x !== cam.x || safe.y !== cam.y || safe.zoom !== cam.zoom) setCam(safe);
  }, [cam]);

  useEffect(() => {
    if (!game) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      resetDrag();
      if (game.victory) return;
      if (game.darkAge?.notice) { setGame((p) => p && p.darkAge ? { ...p, darkAge: { ...p.darkAge, notice: null } } : p); return; }
      if (game.invasions?.notice) { setGame((p) => p && p.invasions ? { ...p, invasions: { ...p.invasions, notice: null } } : p); return; }
      if (game.warAlert) { setGame((p) => p ? { ...p, warAlert: null } : p); return; }
      if (endTurnConfirm) { setEndTurnConfirm(false); return; }
      if (game.attackAlerts.length > 0) { setGame((p) => p ? { ...p, attackAlerts: [] } : p); return; }
      if (modal !== "none") { setModal("none"); return; }
      if (game.cityRebellionAlerts?.length) { setGame((p) => p ? { ...p, cityRebellionAlerts: [] } : p); return; }
      if (game.catastrophes?.pending.length) return;
      if (game.choiceEvents?.pending || game.catastrophes?.pending.length) return;
      setCitizenMode(false);
      setCityOpen(false);
      setQuickOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, modal, endTurnConfirm, resetDrag]);

  const playerTrade = useMemo(() => (game ? computeTradeRoutes(game, game.playerCiv) : { routes: [], totalGold: 0 }), [game]);

  const empireRates = useMemo(() => {
    if (!game) return { gold: 0, sci: 0 };
    const civ = game.civs[game.playerCiv];
    const base = game.cities.filter((c) => c.owner === game.playerCiv).reduce(
      (acc, c) => { const y = cityYields(c, game.tiles, civ); return { gold: acc.gold + y.gold, sci: acc.sci + y.sci }; },
      { gold: 0, sci: 0 },
    );
    return { gold: roundGold(base.gold + playerTrade.totalGold - civBuildingUpkeep(game, game.playerCiv) - militaryUpkeep(game, game.playerCiv).total), sci: base.sci };
  }, [game, playerTrade]);

  // ─── CANVAS RENDERER WITH STRICT VIEWPORT CULLING ─────────────────────────
  useEffect(() => {
    if (!game) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const vw = Math.max(1, rect.width || viewSize.w);
    const vh = Math.max(1, rect.height || viewSize.h);
    const bw = Math.round(vw * dpr), bh = Math.round(vh * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Parchment / ocean backdrop
    ctx.fillStyle = theme.kind === "dark" ? "#132230" : "#183B56";
    ctx.fillRect(0, 0, vw, vh);

    const z = cam.zoom;
    const ox = vw / 2 - cam.x * z;
    const oy = vh / 2 - cam.y * z;
    const hr = HEX_R * z;
    const corners = (cx: number, cy: number, rad: number): [number, number][] =>
      Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i - 30);
        return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
      });

    // Strict viewport culling
    const pad = hr * 2.2;
    const rMin = Math.max(0, Math.floor((-pad - oy) / z / (HEX_R * 1.5)) - 1);
    const rMax = Math.min(MAP_H - 1, Math.ceil((vh + pad - oy) / z / (HEX_R * 1.5)) + 1);
    const qMin = Math.max(0, Math.floor((-pad - ox) / z / (HEX_R * Math.sqrt(3))) - 2);
    const qMax = Math.min(MAP_W - 1, Math.ceil((vw + pad - ox) / z / (HEX_R * Math.sqrt(3))) + 1);
    for (let r = rMin; r <= rMax; r++) {
      for (let q = qMin; q <= qMax; q++) {
        const [wx, wy] = hexToPixel(q, r);
        const sx = wx * z + ox, sy = wy * z + oy;
        if (sx < -pad || sx > vw + pad || sy < -pad || sy > vh + pad) continue;
        const ti = idx(q, r);
        const fog = game.fog[ti];
        const tile = game.tiles[ti];
        const pts = corners(sx, sy, hr + 0.4);

        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < 6; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.closePath();

        if (fog === 0) {
          ctx.fillStyle = theme.kind === "dark" ? "#2A241B" : "#D6C5A3";
          ctx.fill();
          ctx.strokeStyle = theme.kind === "dark" ? "#3A3125" : "#C4B18C";
          ctx.lineWidth = 0.6;
          ctx.stroke();
          continue;
        }

        const td = TERRAINS[tile.terrain];
        ctx.fillStyle = td.color;
        ctx.fill();

        // Subtle relief texture
        if (tile.terrain === "mountains") {
          ctx.fillStyle = "#CFD8DC";
          ctx.beginPath();
          ctx.moveTo(sx, sy - hr * 0.48);
          ctx.lineTo(sx - hr * 0.42, sy + hr * 0.25);
          ctx.lineTo(sx + hr * 0.42, sy + hr * 0.25);
          ctx.closePath();
          ctx.fill();
        } else if (tile.terrain === "forest") {
          ctx.fillStyle = "#2E5E28";
          ctx.beginPath();
          ctx.arc(sx - hr * 0.22, sy - hr * 0.1, hr * 0.2, 0, Math.PI * 2);
          ctx.arc(sx + hr * 0.2, sy + hr * 0.08, hr * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (tile.terrain === "hills") {
          ctx.fillStyle = "rgba(80,65,30,0.28)";
          ctx.beginPath();
          ctx.arc(sx, sy + hr * 0.18, hr * 0.42, Math.PI, 0);
          ctx.fill();
        }
        if (tile.river) {
          ctx.strokeStyle = "#3498DB";
          ctx.lineWidth = Math.max(2, 3 * z);
          ctx.beginPath();
          ctx.moveTo(sx - hr * 0.45, sy - hr * 0.35);
          ctx.quadraticCurveTo(sx + hr * 0.15, sy, sx + hr * 0.35, sy + hr * 0.48);
          ctx.stroke();
        }

        // Grid hairline
        ctx.strokeStyle = "rgba(0,0,0,0.16)";
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Cultural borders
        if (tile.owner) {
          ctx.strokeStyle = CIVS[tile.owner].color;
          ctx.lineWidth = Math.max(2, 2.8 * z);
          const nbs = neighbors(q, r);
          // Draw soft border ring on owned edge
          const isEdge = nbs.length < 6 || nbs.some(([nq, nr]) => game.tiles[idx(nq, nr)].owner !== tile.owner);
          if (isEdge) {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let k = 1; k < 6; k++) ctx.lineTo(pts[k][0], pts[k][1]);
            ctx.closePath();
            ctx.stroke();
          }
          ctx.fillStyle = CIVS[tile.owner].color + "22";
          ctx.fill();
        }

        // Citizen management overlay : affiche directement les rendements N/P/O/S sur chaque case
        if (citizenMode && selCity && selCity.ownedTiles.includes(ti)) {
          const worked = selCity.workedTiles.includes(ti);
          const [tf, tp, tg, ts] = tileYields(tile, game.civs[game.playerCiv]);
          ctx.strokeStyle = worked ? "#2ECC71" : "#F39C12";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(sx, sy, hr * 0.72, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = worked ? "rgba(46,204,113,0.28)" : "rgba(243,156,18,0.18)";
          ctx.fill();
          // Pastille lisible des rendements
          const items: [string, string][] = [];
          if (tf > 0) items.push([`${tf}N`, "#2ECC71"]);
          if (tp > 0) items.push([`${tp}P`, "#E67E22"]);
          if (tg > 0) items.push([`${tg}O`, "#F1C40F"]);
          if (ts > 0) items.push([`${ts}S`, "#5DADE2"]);
          const fs = Math.max(9, Math.round(10 * z));
          const pillW = Math.max(26, items.length * (fs * 1.65) + 8);
          ctx.fillStyle = "rgba(12,16,22,0.86)";
          ctx.fillRect(sx - pillW / 2, sy - fs * 0.75, pillW, fs * 1.5);
          ctx.font = `bold ${fs}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          items.forEach(([txt, col], k) => {
            const lx = sx - pillW / 2 + 4 + (k + 0.5) * ((pillW - 8) / items.length);
            ctx.fillStyle = col;
            ctx.fillText(txt, lx, sy);
          });
          ctx.fillStyle = worked ? "#2ECC71" : "#F39C12";
          ctx.font = `bold ${Math.max(9, Math.round(10 * z))}px sans-serif`;
          if (tileCitizenCapacity(tile) !== 2) ctx.fillText(worked ? "👤" : "+", sx, sy - hr * 0.45);
        }

        // Visible paved roads connecting adjacent road/city tiles
        if (tile.road || tile.cityId) {
          for (const [nq, nr] of neighbors(q, r)) {
            const ni = idx(nq, nr);
            if (game.fog[ni] === 0) continue;
            const nt = game.tiles[ni];
            if (!nt.road && !nt.cityId) continue;
            const [nwx, nwy] = hexToPixel(nq, nr);
            const nsx = nwx * z + ox, nsy = nwy * z + oy;
            ctx.strokeStyle = "#5C4033";
            ctx.lineWidth = Math.max(3, 5.2 * z);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo((sx + nsx) / 2, (sy + nsy) / 2);
            ctx.stroke();
            ctx.strokeStyle = "#DDB892";
            ctx.lineWidth = Math.max(1.6, 2.8 * z);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo((sx + nsx) / 2, (sy + nsy) / 2);
            ctx.stroke();
          }
          if (tile.road) {
            ctx.fillStyle = "#DDB892";
            ctx.strokeStyle = "#5C4033";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(2.6, 3.6 * z), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Aménagements d'Ouvrier : dessins vectoriels distincts
        if (tile.imp && IMPROVEMENTS[tile.imp] && !(tile.imp === "road" && tile.road)) {
          drawImprovement(ctx, tile.imp, sx, sy, hr);
        }
        if (tile.res) {
          const rx = sx + hr * 0.43, ry = sy - hr * 0.43;
          const radius = Math.max(7, 9.5 * z);
          ctx.fillStyle = "rgba(20,20,20,0.82)";
          ctx.beginPath(); ctx.arc(rx, ry, radius, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1; ctx.stroke();
          ctx.font = Math.max(10, Math.round(12 * z)) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(RESOURCES[tile.res].icon, rx, ry);
          if (tile.imp) {
            const cx = rx + radius * 0.85, cy = ry + radius * 0.65;
            const cr = Math.max(3.8, 4.8 * z);
            ctx.fillStyle = "#218C45";
            ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = Math.max(1, 1.3 * z);
            ctx.beginPath();
            ctx.moveTo(cx - cr * 0.5, cy);
            ctx.lineTo(cx - cr * 0.1, cy + cr * 0.4);
            ctx.lineTo(cx + cr * 0.55, cy - cr * 0.4);
            ctx.stroke();
          }
        }

        // Merveilles naturelles : visibles uniquement sur les cases explorées
        if (tile.naturalWonder && NATURAL_WONDERS[tile.naturalWonder]) {
          ctx.save();
          const nw = NATURAL_WONDERS[tile.naturalWonder];
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < 6; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.closePath();
          ctx.fillStyle = "rgba(255,215,80,0.20)";
          ctx.fill();
          ctx.strokeStyle = "#FFD700";
          ctx.lineWidth = Math.max(2, 3 * z);
          ctx.stroke();
          const radius = Math.max(9, Math.min(hr * 0.72, 19 * z));
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(48,35,20,0.90)";
          ctx.fill();
          ctx.strokeStyle = "#FFE58A";
          ctx.lineWidth = Math.max(1.5, 2 * z);
          ctx.stroke();
          ctx.font = Math.round(radius * 1.35) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(nw.icon, sx, sy + 1);
          ctx.restore();
        }

        // Ruins, Wrecks & Barbarian Camps
        if (tile.poi) {
          ctx.fillStyle = tile.poi === "atlantis" ? "#00BCD4" : tile.poi === "ruin" ? "#B7950B" : tile.poi === "wreck" ? "#1F618D" : "#7B241C";
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(8, 10 * z), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = tile.poi === "atlantis" ? "#FFD700" : tile.poi === "barb_camp" ? "#E74C3C" : "#F9E79F";
          ctx.lineWidth = tile.poi === "atlantis" ? 3.5 : 1.5;
          ctx.stroke();
          ctx.font = `${Math.max(10, Math.round(12 * z))}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tile.poi === "atlantis" ? "🔱" : tile.poi === "ruin" ? "🏛" : tile.poi === "wreck" ? "⚓" : "⛺", sx, sy);
        }

        // Explored dim
        if (fog === 1) {
          ctx.fillStyle = "rgba(18, 15, 10, 0.38)";
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < 6; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.closePath();
          ctx.fill();
        }
      }
    }


    // Nombre de citoyens sur les merveilles naturelles, dessiné au-dessus de leur icône
    if (citizenMode && selCity) {
      for (const ti of selCity.ownedTiles) {
        const t = game.tiles[ti];
        if (tileCitizenCapacity(t) !== 2 || game.fog[ti] === 0) continue;
        const [wx, wy] = hexToPixel(t.q, t.r);
        const sx = wx * z + ox, sy = wy * z + oy;
        if (sx < -100 || sy < -100 || sx > vw + 100 || sy > vh + 100) continue;
        const n = citizensOnTile(selCity, ti);
        const fs = Math.max(10, Math.min(14, Math.round(11 * z)));
        const label = n + "/2";
        ctx.save();
        ctx.font = "bold " + fs + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const bw = ctx.measureText(label).width + 10;
        const by = sy - Math.max(10, hr * 0.52);
        ctx.fillStyle = n > 0 ? "rgba(20,110,60,0.95)" : "rgba(90,60,10,0.95)";
        ctx.fillRect(sx - bw / 2, by - fs * 0.7, bw, fs * 1.4);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(label, sx, by);
        ctx.strokeStyle = n > 0 ? "#2ECC71" : "#F39C12";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(sx, sy, hr * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Cases achetables en mode citoyens : prix en or
    if (citizenMode && selCity && selCity.owner === game.playerCiv) {
      for (const ti of cityClaimableTiles(game, selCity)) {
        if (game.fog[ti] === 0) continue;
        const t = game.tiles[ti];
        const [wx, wy] = hexToPixel(t.q, t.r);
        const sx = wx * z + ox, sy = wy * z + oy;
        if (sx < -100 || sy < -100 || sx > vw + 100 || sy > vh + 100) continue;
        const cost = tilePurchaseCost(game, selCity, ti);
        const afford = game.civs[selCity.owner].gold + 0.000001 >= cost;
        const fs = Math.max(9, Math.min(13, Math.round(10 * z)));
        const label = "🪙" + cost;
        ctx.save();
        ctx.font = "bold " + fs + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const bw = ctx.measureText(label).width + 8;
        ctx.fillStyle = afford ? "rgba(120,80,10,0.92)" : "rgba(70,70,70,0.85)";
        ctx.fillRect(sx - bw / 2, sy - fs * 0.7, bw, fs * 1.4);
        ctx.fillStyle = afford ? "#FFE08A" : "#CCCCCC";
        ctx.fillText(label, sx, sy);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = afford ? "#F1C40F" : "#95A5A6";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, hr * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Noms des merveilles naturelles dessinés après le terrain pour rester lisibles
    if (hr >= 22) {
      for (const site of game.naturalWonders ?? []) {
        const ti = idx(site.q, site.r);
        if (game.fog[ti] === 0 || !game.tiles[ti]?.naturalWonder) continue;
        const nw = NATURAL_WONDERS[site.id];
        const [wx, wy] = hexToPixel(site.q, site.r);
        const sx = wx * z + ox, sy = wy * z + oy;
        if (sx < -100 || sy < -100 || sx > vw + 100 || sy > vh + 100) continue;
        const label = lang === "en" ? nw.nameEn : nw.nameFr;
        const radius = Math.max(9, Math.min(hr * 0.72, 19 * z));
        const fs = Math.max(9, Math.min(13, Math.round(11 * z)));
        ctx.save();
        ctx.font = "bold " + fs + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(25,18,10,0.95)";
        ctx.strokeText(label, sx, sy + radius + fs * 0.65);
        ctx.fillStyle = "#FFF4C2";
        ctx.fillText(label, sx, sy + radius + fs * 0.65);
        ctx.restore();
      }
    }

    // Highlight reachable / attackable tiles for selected unit
    if (selUnit && selUnit.owner === game.playerCiv && selUnit.moves > 0 && !citizenMode) {
      const ud = UNITS[selUnit.type];
      const reachable = reachableThisTurn(game, selUnit);
      const candidates = new Map<number, [number, number]>();
      for (const k of reachable.keys()) candidates.set(k, [game.tiles[k].q, game.tiles[k].r]);
      for (const [nq, nr] of neighbors(selUnit.q, selUnit.r)) {
        const t = game.tiles[idx(nq, nr)];
        const enemy = game.units.find((u) => u.q === nq && u.r === nr && u.owner !== game.playerCiv);
        if (enemy || (!!ud.naval && isAtlantis(nq, nr, game) && !!t.poi)) candidates.set(idx(nq, nr), [nq, nr]);
      }
      for (const [nq, nr] of candidates.values()) {
        const enemy = game.units.find((u) => u.q === nq && u.r === nr && u.owner !== game.playerCiv);
        const [wx, wy] = hexToPixel(nq, nr);
        const sx = wx * z + ox, sy = wy * z + oy;
        if (sx < -60 || sx > vw + 60 || sy < -60 || sy > vh + 60) continue;
        ctx.beginPath();
        ctx.arc(sx, sy, hr * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = enemy ? "rgba(231,76,60,0.28)" : "rgba(241,196,15,0.32)";
        ctx.fill();
        ctx.strokeStyle = enemy ? "#E74C3C" : "#F1C40F";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    // Contour discret de la case sélectionnée
    if (selTilePos && game.fog[idx(selTilePos[0], selTilePos[1])] !== 0) {
      const [wx, wy] = hexToPixel(selTilePos[0], selTilePos[1]);
      const pts = corners(wx * z + ox, wy * z + oy, hr - 1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < 6; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.closePath();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Draw cities + Civilization-style banners
    for (const c of game.cities) {
      if (game.fog[idx(c.q, c.r)] === 0) continue;
      const [wx, wy] = hexToPixel(c.q, c.r);
      const sx = wx * z + ox, sy = wy * z + oy;
      if (sx < -120 || sx > vw + 120 || sy < -80 || sy > vh + 80) continue;
      const col = CIVS[c.owner].color;
      // City icon
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, hr * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c.id === selCityId ? "#F1C40F" : "#FFFFFF";
      ctx.lineWidth = c.id === selCityId ? 3 : 1.8;
      ctx.stroke();
      if (c.mayor?.goals?.length) {
        ctx.font = Math.max(10, hr * 0.7) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🎩", sx + hr * 0.55, sy - hr * 0.45);
      }
      ctx.font = `${Math.max(11, Math.round(14 * z))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c.isCapital ? "🏛" : "🏘", sx, sy);

      // Banner above city
      const prodStr = c.prod && c.owner === game.playerCiv
        ? ` · ⚙${Math.max(1, Math.ceil((c.prod.cost - c.prod.progress) / Math.max(1, cityProduction(c, cityYields(c, game.tiles, game.civs[c.owner]).prod))))}t`
        : "";
      const label = `${c.isCapital ? "★ " : ""}${c.name}${prodStr}${cityLoyalty(c) < 100 ? " · ⚠ " + cityLoyalty(c) + " %" : ""}`;
      ctx.font = `bold ${Math.max(10, Math.round(11 * z))}px sans-serif`;
      const tw = ctx.measureText(label).width + 28;
      const bx = sx - tw / 2, by = sy - hr * 1.15;
      ctx.fillStyle = "rgba(15, 20, 28, 0.88)";
      ctx.fillRect(bx, by, tw, 18);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, tw, 18);
      // Pop pill
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, 18, 18);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(String(c.pop), bx + 9, by + 9.5);
      ctx.textAlign = "left";
      ctx.fillText(label, bx + 22, by + 9.5);
      // City HP bar if damaged
      if (c.hp < c.maxHp) {
        ctx.fillStyle = "#333"; ctx.fillRect(bx, by + 19, tw, 3);
        ctx.fillStyle = "#2ECC71"; ctx.fillRect(bx, by + 19, tw * (c.hp / c.maxHp), 3);
      }
    }

    // Draw units as medallions
    const drawOrder = selUnitId ? [...game.units.filter((u) => u.id !== selUnitId), ...game.units.filter((u) => u.id === selUnitId)] : game.units;
    for (const u of drawOrder) {
      if (game.fog[idx(u.q, u.r)] !== 2) continue;
      const [wx, wy] = hexToPixel(u.q, u.r);
      const sx = wx * z + ox, sy = wy * z + oy + hr * 0.16;
      if (sx < -60 || sx > vw + 60 || sy < -60 || sy > vh + 60) continue;
      const col = factionColor(u.owner);
      const rad = Math.max(10, hr * 0.44);
      ctx.fillStyle = u.type === "great_person" ? "#F4C430" : col;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = u.id === selUnitId ? "#F1C40F" : u.moves > 0 && u.owner === game.playerCiv ? "#FFFFFF" : "#888888";
      ctx.lineWidth = u.id === selUnitId ? 3 : 1.6;
      ctx.stroke();
      drawUnitSymbol(ctx, u.type, sx, sy, rad);
      if (isEliteBarbarian(u) && u.id !== selUnitId) {
        ctx.strokeStyle = "#FFB347";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(sx, sy, rad + 1.5, 0, Math.PI * 2); ctx.stroke();
      }
      if (u.type === "great_person") {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, rad + 2, 0, Math.PI * 2); ctx.stroke();
      }
      if ((u.mergedGreatPeople ?? []).length > 0) {
        ctx.fillStyle = "#FFD700";
        ctx.strokeStyle = "#3D2B00";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sx - rad * 0.75, sy + rad * 0.55, Math.max(5, rad * 0.38), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3D2B00";
        ctx.font = "bold " + Math.max(8, Math.round(9 * z)) + "px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("★", sx - rad * 0.75, sy + rad * 0.55);
      }
      if (u.owner !== "barbarian" && isMilitary(u) && (u.loyalty ?? 100) < 100) {
        const loy = u.loyalty ?? 100;
        ctx.fillStyle = loy <= 50 ? "#C0392B" : "#D68910";
        ctx.fillRect(sx - rad, sy - rad - 15, rad * 2, 11);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(loy + "%", sx, sy - rad - 9.5);
      }
      if (UNITS[u.type].civ) {
        ctx.fillStyle = "#F1C40F";
        ctx.font = `bold ${Math.max(9, Math.round(10 * z))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("★", sx + rad * 0.72, sy - rad * 0.72);
      }
      if (u.fortified) {
        ctx.fillStyle = "#3498DB";
        ctx.beginPath();
        ctx.arc(sx - rad * 0.72, sy - rad * 0.68, Math.max(5.5, rad * 0.42), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `bold ${Math.max(8, Math.round(9 * z))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🛡", sx - rad * 0.72, sy - rad * 0.68);
      }
      // Combat XP stars (Élite / Vétéran / Héros) & Découvreur badge
      const xpRank = unitXpBonus(u);
      if (xpRank.stars > 0) {
        ctx.fillStyle = "#F1C40F";
        ctx.font = `bold ${Math.max(8, Math.round(9 * z))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("★".repeat(xpRank.stars), sx, sy - rad - 5);
      }
      if (isDiscoverer(u)) {
        ctx.fillStyle = "#00E5FF";
        ctx.font = `bold ${Math.max(9, Math.round(10 * z))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✦", sx + rad * 0.75, sy + rad * 0.55);
      }
      // HP bar
      const bw = rad * 1.8;
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(sx - bw / 2, sy + rad + 2, bw, 4);
      ctx.fillStyle = u.hp / u.maxHp > 0.5 ? "#2ECC71" : u.hp / u.maxHp > 0.25 ? "#F39C12" : "#E74C3C";
      ctx.fillRect(sx - bw / 2, sy + rad + 2, bw * Math.max(0, u.hp / u.maxHp), 4);
      const stackCount = game.units.reduce((n, o) => n + (o.q === u.q && o.r === u.r && o.owner === u.owner ? 1 : 0), 0);
      if (stackCount > 1) {
        ctx.fillStyle = "#17202A";
        ctx.beginPath(); ctx.arc(sx + rad * 0.8, sy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(stackCount), sx + rad * 0.8, sy);
      }
    }

    // Trajets programmés
    {
      const routed = game.units.filter((u) => u.owner === game.playerCiv && u.plannedPath && u.plannedPath.length > 0)
        .sort((a, b) => Number(a.id === selUnitId) - Number(b.id === selUnitId));
      for (const u of routed) {
        const selected = u.id === selUnitId;
        const path = u.plannedPath!;
        ctx.save();
        ctx.beginPath();
        const [x0, y0] = hexToPixel(u.q, u.r);
        ctx.moveTo(x0 * z + ox, y0 * z + oy);
        for (const [q, r] of path) {
          const [x, y] = hexToPixel(q, r);
          ctx.lineTo(x * z + ox, y * z + oy);
        }
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        if (selected) {
          ctx.setLineDash([]);
          ctx.strokeStyle = "rgba(15,20,28,0.75)";
          ctx.lineWidth = 6;
          ctx.stroke();
        }
        ctx.setLineDash(selected ? [9, 6] : [5, 6]);
        ctx.strokeStyle = selected ? "#FFF4B0" : "rgba(255,255,255,0.48)";
        ctx.lineWidth = selected ? 3 : 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
        const dest = path[path.length - 1];
        const [dx, dy] = hexToPixel(dest[0], dest[1]);
        const bx = dx * z + ox, by = dy * z + oy;
        const turns = plannedTurns(game, u);
        const text = turns + (turns > 1 ? " tours" : " tour");
        ctx.font = selected ? "bold 12px sans-serif" : "bold 10px sans-serif";
        const width = ctx.measureText(text).width + 12;
        const height = selected ? 22 : 17;
        ctx.globalAlpha = selected ? 1 : 0.72;
        ctx.fillStyle = selected ? "#F1C40F" : "#34495E";
        ctx.fillRect(bx - width / 2, by - height / 2, width, height);
        ctx.strokeStyle = "#17202A"; ctx.lineWidth = 1;
        ctx.strokeRect(bx - width / 2, by - height / 2, width, height);
        ctx.fillStyle = selected ? "#17202A" : "#FFFFFF";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(text, bx, by);
        ctx.restore();
      }
    }
  }, [game, cam, viewSize, selUnit, selCity, selUnitId, selCityId, selTilePos, citizenMode, theme.kind]);

  // ─── WORLD MAP RENDERER (uniquement quand l'onglet Carte est ouvert) ──────
  useEffect(() => {
    if (!game || modal !== "map") return;
    const mc = miniRef.current;
    if (!mc) return;
    const ctx = mc.getContext("2d");
    if (!ctx) return;
    const mw = mc.width, mh = mc.height;
    const cw = mw / MAP_W, ch = mh / MAP_H;
    ctx.fillStyle = "#1B2631";
    ctx.fillRect(0, 0, mw, mh);
    for (let r = 0; r < MAP_H; r++) {
      for (let q = 0; q < MAP_W; q++) {
        const ti = idx(q, r);
        if (game.fog[ti] === 0) { ctx.fillStyle = "#5D4E37"; }
        else {
          const t = game.tiles[ti];
          ctx.fillStyle = t.owner ? CIVS[t.owner].color : TERRAINS[t.terrain].color;
        }
        ctx.fillRect(q * cw, r * ch, cw + 0.5, ch + 0.5);
      }
    }
    // Viewport indicator
    const [maxX, maxY] = hexToPixel(MAP_W - 1, MAP_H - 1);
    const vx = (cam.x / maxX) * mw, vy = (cam.y / maxY) * mh;
    const vw = ((viewSize.w / cam.zoom) / maxX) * mw, vh = ((viewSize.h / cam.zoom) / maxY) * mh;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(vx - vw / 2, vy - vh / 2, vw, vh);
  }, [game, cam, viewSize, modal]);

  // ─── MAP INTERACTIONS ─────────────────────────────────────────────────────
  const pickHexAt = (clientX: number, clientY: number): [number, number] | null => {
    const c = canvasRef.current;
    if (!c) return null;
    const rect = c.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const current = safeCamera(camRef.current);
    const zoom = current.zoom;
    const wx = (clientX - rect.left - rect.width / 2) / zoom + current.x;
    const wy = (clientY - rect.top - rect.height / 2) / zoom + current.y;
    if (!Number.isFinite(wx) || !Number.isFinite(wy)) return null;
    let best: [number, number] | null = null;
    let bestD = (HEX_R * 1.15) ** 2;
    const approxR = Math.round(wy / (HEX_R * 1.5));
    const approxQ = Math.round(wx / (HEX_R * Math.sqrt(3)));
    for (let r = Math.max(0, approxR - 2); r <= Math.min(MAP_H - 1, approxR + 2); r++) {
      for (let q = Math.max(0, approxQ - 2); q <= Math.min(MAP_W - 1, approxQ + 2); q++) {
        const [hx, hy] = hexToPixel(q, r);
        const d = (hx - wx) ** 2 + (hy - wy) ** 2;
        if (d < bestD) { bestD = d; best = [q, r]; }
      }
    }
    return best;
  };

  const handleHexClick = (q: number, r: number) => {
    if (!game || game.victory || !inBounds(q, r)) return;
    setSelTilePos(game.fog[idx(q, r)] !== 0 ? [q, r] : null);
    handleHexAction(q, r);
  };

  const handleHexAction = (q: number, r: number) => {
    if (!game || game.victory) return;
    const ti = idx(q, r);

    // Citizen toggle mode
    if (!mpLocked && citizenMode && selCity && selCity.owner === game.playerCiv && cityClaimableTiles(game, selCity).includes(ti)) {
      setGame((prev) => prev ? buyCityTile(prev, selCity.id, ti) : prev);
      return;
    }
    if (!mpLocked && citizenMode && selCity && selCity.owner === game.playerCiv && selCity.ownedTiles.includes(ti)) {
      setGame((prev) => {
        if (!prev) return prev;
        const cities = prev.cities.map((c) => {
          if (c.id !== selCity.id) return c;
          return toggleCityCitizen(prev, c, ti);
        });
        return { ...prev, cities };
      });
      return;
    }


    // En mode Déplacer, une ville alliée occupée peut devenir la destination.
    const ownStack = game.units.filter((u) => u.q === q && u.r === r && u.owner === game.playerCiv);
    const movingIntoAlly = moveHint && !!selUnit && selUnit.owner === game.playerCiv && !selUnit.fortified
      && !(selUnit.q === q && selUnit.r === r) && !citizenMode
      && (ownStack.length > 0 || game.cities.some((c) => c.q === q && c.r === r && c.owner === game.playerCiv));
    // Tapping a tile with your own unit(s) selects the unit first, cycles through any stack,
    // and if an allied city sits on the same tile, tapping again after the last unit opens the city!
    if (ownStack.length > 0 && !citizenMode && !movingIntoAlly) {
      const ordered = ownStack.map((u, i) => ({ u, i })).sort((a, b) =>
        Number(!!a.u.fortified) - Number(!!b.u.fortified)
        || Number(b.u.moves > 0) - Number(a.u.moves > 0)
        || a.i - b.i).map((x) => x.u);
      const ownCityHere = game.cities.find((c) => c.q === q && c.r === r && c.owner === game.playerCiv);
      const current = ordered.findIndex((u) => u.id === selUnitId);
      if (ownCityHere && current === ordered.length - 1) {
        setSelCityId(ownCityHere.id);
        setSelUnitId(null);
        setCityOpen(true);
        setCityTab("production");
        setCitizenMode(false);
        setMoveHint(false);
        return;
      }
      const ownOnTile = current >= 0 ? ordered[(current + 1) % ordered.length] : ordered[0];
      setSelUnitId(ownOnTile.id);
      setSelCityId(null);
      setCityOpen(false);
      setCitizenMode(false);
      setMoveHint(false);
      return;
    }

    // Move or attack with selected player unit
    if (!mpLocked && selUnit && selUnit.owner === game.playerCiv && selUnit.moves > 0) {
      const ud = UNITS[selUnit.type];
      const dist = hexDist(selUnit.q, selUnit.r, q, r);
      const enemyUnit = game.units.find((u) => u.q === q && u.r === r && u.owner !== game.playerCiv);
      const enemyCity = game.cities.find((c) => c.q === q && c.r === r && c.owner !== game.playerCiv);

      if ((enemyUnit || enemyCity) && !ud.civil && dist <= unitRange(selUnit, game)) {
        setCombatPreview({ attackerId: selUnit.id, q, r });
        return;
      }
      if (false && (enemyUnit || enemyCity) && !ud.civil && dist <= unitRange(selUnit, game)) {
        setGame((prev) => {
          if (!prev) return prev;
          const g: GameState = {
            ...prev,
            units: prev.units.map((u) => ({ ...u })),
            cities: prev.cities.map((c) => ({ ...c })),
            tiles: prev.tiles.map((t) => ({ ...t })),
            civs: { ...prev.civs },
            log: [...prev.log],
          };
          const attacker = g.units.find((u) => u.id === selUnit.id);
          if (!attacker) return prev;
          clearPlannedPath(attacker);
          const targetOwner = enemyUnit ? enemyUnit.owner : enemyCity!.owner;
          // Auto declare war on attack (sauf contre les barbares déjà hostiles)
          if (targetOwner !== "barbarian" && g.civs[g.playerCiv].diplo[targetOwner].status !== "war") {
            g.civs[g.playerCiv] = {
              ...g.civs[g.playerCiv],
              diplo: { ...g.civs[g.playerCiv].diplo, [targetOwner]: { ...g.civs[g.playerCiv].diplo[targetOwner], met: true, status: "war", tension: 100 } },
            };
            g.log.unshift(`⚔ Vous attaquez ${CIVS[targetOwner].name} — la guerre est déclarée !`);
          }
          const aStat = unitStats(attacker, g).atk + (g.civs[g.playerCiv].leaderId === "brennus" ? 1 : 0);
          attacker.moves = 0;

          if (enemyUnit) {
            const defU = g.units.find((u) => u.id === enemyUnit.id)!;
            const dStat = unitStats(defU, g).def;
            const dmg = Math.max(2, Math.round(aStat * 1.7 - dStat * 0.55));
            defU.hp -= dmg;
            if (ud.range === 1 && defU.hp > 0) {
              const ret = Math.max(1, Math.round(unitStats(defU, g).atk * 1.1 - unitStats(attacker, g).def * 0.5));
              attacker.hp -= ret;
            }
            if (defU.hp <= 0) {
              g.units = g.units.filter((u) => u.id !== defU.id);
              awardKillXp(attacker, g);
              g.log.unshift(`⚔ ${ud.name} élimine ${UNITS[defU.type].name} (${factionName(defU.owner)}) !`);
              if (ud.range === 1 && !enemyCity) {
                attacker.q = q; attacker.r = r;
                if (g.tiles[idx(q, r)].poi === "barb_camp") triggerPoi(g, attacker, g.tiles[idx(q, r)]);
              }
            }
            if (attacker.hp <= 0) g.units = g.units.filter((u) => u.id !== attacker.id);
          } else if (enemyCity) {
            const tgtC = g.cities.find((c) => c.id === enemyCity.id)!;
            const cDef = cityYields(tgtC, g.tiles, g.civs[tgtC.owner]).def;
            const siegeBonus = attacker.type === "catapult" ? 3 : 0;
            const dmg = Math.max(2, Math.round((aStat + siegeBonus) * 1.6 - cDef * 0.45));
            tgtC.hp -= dmg;
            if (ud.range === 1) attacker.hp -= Math.max(1, Math.round(cDef * 0.55));
            if (tgtC.hp <= 0) {
              tgtC.owner = g.playerCiv; tgtC.hp = 10; tgtC.founderHygiene = fb(g.civs[g.playerCiv], "hygiene");
              if (fb(g.civs[g.playerCiv], "captureGold")) {
                const loot = fb(g.civs[g.playerCiv], "captureGold");
                g.civs[g.playerCiv] = { ...g.civs[g.playerCiv], gold: g.civs[g.playerCiv].gold + loot };
                g.log.unshift("🪙 Butin de " + tgtC.name + " : +" + loot + " Or.");
              }
              for (const oti of tgtC.ownedTiles) g.tiles[oti].owner = g.playerCiv;
              g.tiles[idx(tgtC.q, tgtC.r)].owner = g.playerCiv;
              if (g.civs[g.playerCiv].leaderId === "caesar") g.civs[g.playerCiv].gold += 25;
              if (ud.range === 1) { attacker.q = q; attacker.r = r; }
              g.log.unshift(`🏆 Vous capturez ${tgtC.name} !${g.civs[g.playerCiv].leaderId === "caesar" ? " (+25 Or Jules César)" : ""}`);
            }
            if (attacker.hp <= 0) g.units = g.units.filter((u) => u.id !== attacker.id);
          }
          syncCapitals(g);
          g.fog = recomputeFog(g);
          checkMeetings(g);
          return g;
        });
        return;
      }

      // Les Galères peuvent explorer les rivages adjacents de l'Atlantide
      if (dist === 1 && ud.naval && isAtlantis(q, r, game) && game.tiles[ti].poi && !enemyUnit && !enemyCity) {
        setGame((prev) => {
          if (!prev) return prev;
          const g: GameState = { ...prev, tiles: prev.tiles.map((t) => ({ ...t })), units: prev.units.map((u) => ({ ...u })), cities: prev.cities.map((c) => ({ ...c })), civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv] } }, fog: [...prev.fog], log: [...prev.log] };
          const u = g.units.find((x) => x.id === selUnit.id);
          if (!u || !g.tiles[ti].poi) return prev;
          u.moves = 0; u.acted = true; clearPlannedPath(u);
          triggerPoi(g, u, g.tiles[ti]);
          g.fog = recomputeFog(g);
          checkMeetings(g);
          return g;
        });
        return;
      }


    }

    // Déplacement immédiat ou trajet programmé sur plusieurs tours.
    if (selUnit && selUnit.owner === game.playerCiv && !selUnit.fortified && !(selUnit.q === q && selUnit.r === r)) {
      const enemyHere = game.units.some((u) => u.q === q && u.r === r && u.owner !== game.playerCiv)
        || game.cities.some((c) => c.q === q && c.r === r && c.owner !== game.playerCiv);
      const ownCity = game.cities.some((c) => c.q === q && c.r === r && c.owner === game.playerCiv);
      const canTarget = !enemyHere && (!ownCity || movingIntoAlly || hexDist(selUnit.q, selUnit.r, q, r) === 1);
      if (canTarget) {
        const direct = selUnit.moves > 0 ? findUnitPath(game, selUnit, q, r) : null;
        const long = direct ? null : findLongPath(game, selUnit, q, r);
        if (direct || long) {
          setGame((prev) => {
            if (!prev) return prev;
            const g: GameState = { ...prev, cities: prev.cities.map((c) => ({ ...c })), tiles: prev.tiles.map((t) => ({ ...t })), units: prev.units.map((u) => ({ ...u })), civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv] } }, fog: [...prev.fog], log: [...prev.log] };
            const u = g.units.find((x) => x.id === selUnit.id);
            if (!u) return prev;
            clearPlannedPath(u);
            if (direct) {
              const path = findUnitPath(g, u, q, r);
              if (!path) return prev;
              for (const [nq, nr] of path) {
                if (u.moves <= 0) break;
                if (stepUnit(g, u, nq, nr)) break;
              }
            } else {
              const path = findLongPath(g, u, q, r);
              if (!path) return prev;
              u.plannedPath = path;
              u.pathKnownThreats = nearbyThreats(g, u).map((o) => o.id);
              advancePlannedPath(g, u);
            }
            g.fog = recomputeFog(g);
            checkMeetings(g);
            // Vérifier aussi les autres unités en trajet si ce déplacement révèle un ennemi.
            for (const other of g.units) if (other.id !== u.id && other.owner === g.playerCiv && other.plannedPath?.length) checkPathThreats(g, other);
            return g;
          });
          setMoveHint(false);
          return;
        }
      }
      if (selUnit.plannedPath?.length && !ownCity) {
        setGame((prev) => {
          if (!prev) return prev;
          return { ...prev, units: prev.units.map((u) => {
            if (u.id !== selUnit.id) return u;
            const copy = { ...u }; clearPlannedPath(copy); return copy;
          }) };
        });
      }
    }

    // Un clic sur une case voisine inaccessible conserve l'unité sélectionnée.
    if (selUnit && selUnit.owner === game.playerCiv && hexDist(selUnit.q, selUnit.r, q, r) === 1
        && !game.cities.some((c) => c.q === q && c.r === r)) {
      setMoveHint(true);
      return;
    }

    // Otherwise select unit or city on that hex. Re-tapping the selected unit keeps it selected.
    const uHere = game.units.find((u) => u.q === q && u.r === r && u.owner === game.playerCiv);
    const cHere = game.cities.find((c) => c.q === q && c.r === r && c.owner === game.playerCiv);
    if (uHere) { setSelUnitId(uHere.id); setSelCityId(null); setCitizenMode(false); }
    else if (cHere) { setSelCityId(cHere.id); setSelUnitId(null); setCityOpen(false); setCitizenMode(false); }
    else { setSelUnitId(null); setSelCityId(null); setCitizenMode(false); }
  };

  // ─── UNIT & CITY ACTIONS ──────────────────────────────────────────────────
  const doFoundCity = () => {
    if (mpLocked || !game || !selUnit || selUnit.type !== "settler") return;
    if (!canFoundAt(game, selUnit.q, selUnit.r)) return;
    setGame((prev) => {
      if (!prev) return prev;
      const g: GameState = { ...prev, tiles: prev.tiles.map((t) => ({ ...t })), units: prev.units.map((u) => ({ ...u })), cities: prev.cities.map((c) => ({ ...c, ownedTiles: [...c.ownedTiles], workedTiles: [...c.workedTiles] })), civs: { ...Object.fromEntries(ALL_CIVS.map((id) => [id, prev.civs[id].naturalBonuses ? { ...prev.civs[id] } : prev.civs[id]])) as GameState["civs"], [prev.playerCiv]: { ...prev.civs[prev.playerCiv] } }, log: [...prev.log] };
      const founderUnit = g.units.find((u) => u.id === selUnit.id);
      const foundTile = g.tiles[idx(selUnit.q, selUnit.r)];
      if (founderUnit && (foundTile.poi === "ruin" || foundTile.poi === "atlantis")) {
        g.units = g.units.map((u) => u.id === founderUnit.id ? { ...u } : u);
        triggerPoi(g, g.units.find((u) => u.id === selUnit.id)!, foundTile);
      }
      const c = foundCity(g, g.playerCiv, selUnit.q, selUnit.r, selUnit.id);
      g.log.unshift(`🏛 ${c.name} est fondée en ${formatYear(g.turn)} !`);
      g.fog = recomputeFog(g);
      setSelUnitId(null);
      setSelCityId(c.id);
      return g;
    });
  };

  const doHealUnit = () => {
    if (mpLocked || !game || !selUnit || selUnit.hp >= selUnit.maxHp || selUnit.moves <= 0) return;
    const amt = healAmount(selUnit, game);
    setGame((prev) => {
      if (!prev) return prev;
      const units = prev.units.map((u) => u.id === selUnit.id ? { ...u, hp: Math.min(u.maxHp, u.hp + amt), moves: 0, acted: true, plannedPath: undefined, pathKnownThreats: undefined, pathTurn: undefined } : u);
      return { ...prev, units, log: [`💚 ${UNITS[selUnit.type].name} se soigne (+${amt} PV).`, ...prev.log] };
    });
  };

  const doFortifyUnit = () => {
    if (mpLocked || !game || !selUnit || UNITS[selUnit.type].civil || selUnit.fortified) return;
    setGame((prev) => {
      if (!prev) return prev;
      const units = prev.units.map((u) => u.id === selUnit.id ? { ...u, fortified: true, moves: 0, skipped: false, plannedPath: undefined, pathKnownThreats: undefined, pathTurn: undefined } : u);
      return { ...prev, units, log: [`🛡 ${UNITS[selUnit.type].name} se fortifie (+2 DÉF).`, ...prev.log] };
    });
  };

  const doReactivateUnit = () => {
    if (mpLocked || !game || !selUnit || !selUnit.fortified) return;
    setGame((prev) => {
      if (!prev) return prev;
      const units = prev.units.map((u) => u.id === selUnit.id ? { ...u, fortified: false, skipped: false, moves: u.acted ? 0 : u.maxMoves } : u);
      return { ...prev, units, log: [`▶ ${UNITS[selUnit.type].name} est réactivée.`, ...prev.log] };
    });
  };

  const doSkipUnit = () => {
    if (mpLocked || !game || !selUnit) return;
    setGame((prev) => {
      if (!prev) return prev;
      const units = prev.units.map((u) => u.id === selUnit.id ? { ...u, skipped: true, moves: 0, plannedPath: undefined, pathKnownThreats: undefined, pathTurn: undefined } : u);
      return { ...prev, units };
    });
  };

  const getPendingActions = (g: GameState) => {
    const civ = g.civs[g.playerCiv];
    const idleUnits = g.units.filter((u) => u.owner === g.playerCiv && !u.fortified && !u.skipped && !u.exploring && u.moves > 0 && !(u.plannedPath?.length && (u.pathTurn === g.turn || u.moves < u.maxMoves)));
    const idleCities = g.cities.filter((c) => c.owner === g.playerCiv && !c.prod);
    const needTech = !civ.currentTech && !!nextResearch(civ);
    return { idleUnits, idleCities, needTech };
  };

  const requestEndTurn = () => {
    if (mpLocked || !game) return;
    if (game.choiceEvents?.pending || game.catastrophes?.pending.length) return;
    const { idleUnits, idleCities, needTech } = getPendingActions(game);
    if (idleUnits.length > 0 || idleCities.length > 0 || needTech) {
      setEndTurnConfirm(true);
    } else {
      endTurnAndSave();
    }
  };

  const goToPendingAction = () => {
    if (!game) return;
    const { idleUnits, idleCities, needTech } = getPendingActions(game);
    setEndTurnConfirm(false);
    if (idleUnits.length > 0) {
      const u = idleUnits[0];
      setSelUnitId(u.id); setSelCityId(null); setCitizenMode(false); setModal("none");
      centerOn(u.q, u.r, cam.zoom);
    } else if (idleCities.length > 0) {
      const c = idleCities[0];
      setSelCityId(c.id); setSelUnitId(null); setCitizenMode(false); setModal("none");
      centerOn(c.q, c.r, cam.zoom);
    } else if (needTech) {
      setModal("tech");
    }
  };

  const doBuildImp = (impId: ImpId) => {
    if (mpLocked || !game || !selUnit || !canWorkerBuildImp(game, selUnit, impId)) return;
    const rem = (selUnit.charges ?? 1) - 1;
    setGame((prev) => {
      if (!prev) return prev;
      return buildWorkerImp(prev, selUnit.id, impId);
    });
    if (rem <= 0) setSelUnitId(null);
  };

  const doUpgradeUnit = () => {
    if (!game || !selUnit || selUnit.owner !== game.playerCiv || selUnit.moves <= 0) return;
    const civ = game.civs[game.playerCiv];
    const targetId = getUpgradeTarget(selUnit, civ);
    if (!targetId) return;
    const goldCost = Math.max(20, (UNITS[targetId].cost - UNITS[selUnit.type].cost) * 3 + 15);
    if (civ.gold < goldCost) return;
    setGame((prev) => {
      if (!prev) return prev;
      const td = UNITS[targetId];
      const xp = unitXpBonus(selUnit);
      const newMaxHp = td.hp + xp.hp + (selUnit.mergedGreatPeople ?? []).reduce((a, id) => a + (GREAT_PEOPLE[id]?.army?.hp ?? 0), 0);
      const newMaxMov = td.mov + founderMoveBonus(targetId, civ) + (isDiscoverer(selUnit) ? 1 : 0) + (!td.naval && !td.civil && civ.leaderId === "hannibal" ? 1 : 0) + (selUnit.armyMov ?? 0);
      const units = prev.units.map((u) => u.id === selUnit.id
        ? { ...u, type: targetId, maxHp: newMaxHp, hp: Math.min(newMaxHp, u.hp + Math.max(0, newMaxHp - u.maxHp)), maxMoves: newMaxMov, moves: 0, acted: true }
        : u);
      return {
        ...prev,
        units,
        civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv], gold: prev.civs[prev.playerCiv].gold - goldCost } },
        log: [`⬆ ${UNITS[selUnit.type].name} amélioré en ${td.name} (-${goldCost} Or, XP & titres conservés) !`, ...prev.log],
      };
    });
  };

  const setCityProd = (kind: "unit" | "bldg" | "project", id: string, buyGold = false) => {
    if (mpLocked || !game || !selCity) return;
    if (selCity.owner !== game.playerCiv) return;
    if (kind === "project" && (!CITY_PROJECTS[id] || buyGold)) return;
    if (buyGold && kind === "bldg" && BUILDINGS[id]?.wonder) return;
    const civ = game.civs[game.playerCiv];
    if (kind === "unit" && (id === "great_person" || id === "barb_warrior" || id === "barb_warlord" || id === "barb_raider")) return;
    if (kind === "unit" && id === "settler" && selCity.pop < 2) return;
    if (kind === "bldg") {
      const b = BUILDINGS[id];
      if (!b || selCity.buildings.includes(id) || buildingRequirementIssue(selCity, b, game.tiles, civ)) return;
      if (b.wonder === "victory" && !canBuildVictoryWonder(game, game.playerCiv, id, selCity.id)) return;
      if (b.wonder === "world" && ((b.era ?? 1) > getCivEra(civ) || game.worldWondersBuilt[id])) return;
      if (b.wonder === "national" && (b.era !== getCivEra(civ) || b.civ !== game.playerCiv || game.cities.some((c) => c.owner === game.playerCiv && c.buildings.includes(id)))) return;
    }
    const cost = effectiveProdCost(kind, id, civ, selCity);
    const goldCost = cost * 3;
    if (buyGold && civ.gold < goldCost) return;

    setGame((prev) => {
      if (!prev) return prev;
      const g: GameState = {
        ...prev,
        cities: prev.cities.map((c) => ({ ...c, buildings: [...c.buildings], workedTiles: [...c.workedTiles] })),
        units: [...prev.units],
        civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv] } },
        log: [...prev.log],
      };
      const city = g.cities.find((c) => c.id === selCity.id)!;
      if (kind === "bldg" && BUILDINGS[id]?.wonder === "victory" && !canBuildVictoryWonder(g, g.playerCiv, id, city.id)) return prev;
      if (kind === "bldg" && (city.buildings.includes(id) || buildingRequirementIssue(city, BUILDINGS[id], g.tiles, g.civs[g.playerCiv]))) return prev;
      if (!buyGold) {
        if (kind === "project" && city.prod?.kind === "project" && city.prod.id === id) return prev;
        city.prod = { kind, id, progress: 0, cost };
        return g;
      }
      g.civs[g.playerCiv].gold -= goldCost;
      if (kind === "bldg") {
        const bDef = BUILDINGS[id];
        if (bDef?.wonder === "world" && g.worldWondersBuilt[id]) return prev;
        city.buildings.push(id);
        if (bDef?.greatPersonId) grantGreatPerson(g, g.playerCiv, bDef.greatPersonId, city);
        if (id === "walls") { city.maxHp += 8; city.hp += 8; }
        applyBuildingCompletion(city, bDef);
        if (bDef?.wonder === "world") {
          g.worldWondersBuilt = { ...g.worldWondersBuilt, [id]: g.playerCiv };
          for (const other of g.cities) {
            if (other.id !== city.id && other.prod?.kind === "bldg" && other.prod.id === id) {
              const ref = Math.round(other.prod.progress * 1.5);
              g.civs[other.owner] = { ...g.civs[other.owner], gold: g.civs[other.owner].gold + ref };
              if (other.owner === g.playerCiv) g.log.unshift(`⚠ Chantier ${bDef.name} à ${other.name} annulé (+${ref} Or remboursés).`);
              other.prod = null;
            }
          }
          if (id === "w_alexandria") {
            const pc = g.civs[g.playerCiv];
            const freeT = nextResearch(pc);
            if (freeT) {
              g.civs[g.playerCiv] = { ...pc, techs: [...pc.techs, freeT.id] };
              recordFreeTech(g, g.playerCiv, freeT);
              const updated = g.civs[g.playerCiv];
              if (updated.currentTech && !canResearch(updated, TECH_MAP[updated.currentTech])) updated.currentTech = nextResearch(updated)?.id ?? null;
            }
          }
        }
        if (g.civs[g.playerCiv].firstTechDiscounts.includes(id)) {
          g.civs[g.playerCiv] = {
            ...g.civs[g.playerCiv],
            firstTechDiscounts: g.civs[g.playerCiv].firstTechDiscounts.filter((x) => x !== id),
          };
        }
        g.log.unshift(`🪙 Achat rapide : ${BUILDINGS[id].name} à ${city.name}.`);
        if (BUILDINGS[id]?.wonder === "victory") checkVictory(g);
      } else {
        if (id === "settler") {
          city.pop -= 1;
          if (city.workedTiles.length > city.pop) city.workedTiles = city.workedTiles.slice(0, city.pop);
        }
        const ud = UNITS[id];
        let sq = city.q, sr = city.r;
        if (ud.naval) {
          const sea = neighbors(city.q, city.r).find(([nq, nr]) => TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !g.units.some((u) => u.q === nq && u.r === nr));
          if (sea) { sq = sea[0]; sr = sea[1]; }
        } else if (g.units.some((u) => u.q === sq && u.r === sr)) {
          const free = neighbors(city.q, city.r).find(([nq, nr]) => !TERRAINS[g.tiles[idx(nq, nr)].terrain].water && !TERRAINS[g.tiles[idx(nq, nr)].terrain].impassable && !g.units.some((u) => u.q === nq && u.r === nr));
          if (free) { sq = free[0]; sr = free[1]; }
        }
        g.units.push(createUnit(id, g.playerCiv, sq, sr, g.civs[g.playerCiv], city));
        g.log.unshift(`🪙 Achat rapide : ${ud.name} à ${city.name}.`);
      }
      return g;
    });
  };

  const diploAction = (target: CivId, act: "tribute" | "peace" | "war" | "road_pact") => {
    if (mpLocked) return;
    setGame((prev) => {
      if (!prev) return prev;
      const p = { ...prev.civs[prev.playerCiv], diplo: { ...prev.civs[prev.playerCiv].diplo } };
      const rel = { ...p.diplo[target], grievances: [...p.diplo[target].grievances] };
      const log = [...prev.log];
      if (act === "tribute" && p.gold >= 30) {
        p.gold -= 30; rel.tension = Math.max(0, rel.tension - 25);
        if (rel.status === "tense" && rel.tension < 40) rel.status = "peace";
        log.unshift(`🎁 Tribut de 30 Or envoyé à ${CIVS[target].name} (-25 tension).`);
      } else if (act === "peace" && p.gold >= 40) {
        p.gold -= 40; rel.status = "peace"; rel.tension = 20; rel.grievances = [];
        log.unshift(`🕊 Traité de paix signé avec ${CIVS[target].name} (40 Or).`);
      } else if (act === "road_pact" && rel.status !== "war" && p.gold >= 15) {
        p.gold -= 15; rel.roadAccess = true; rel.tension = Math.max(0, rel.tension - 8);
        log.unshift(`🛣 Accord de route commerciale conclu avec ${CIVS[target].name} (15 Or) ! Reliez une de vos villes aux leurs.`);
      } else if (act === "war") {
        rel.status = "war"; rel.tension = 100; rel.roadAccess = false;
        log.unshift(`⚔ Vous déclarez la guerre à ${CIVS[target].name} !`);
      }
      p.diplo[target] = rel;
      return { ...prev, civs: { ...prev.civs, [prev.playerCiv]: p }, log };
    });
  };

  // ─── SETUP SCREEN ─────────────────────────────────────────────────────────
  if (!game) {
    const activeCiv = CIVS[setupCiv];
    const uUnit = UNITS[activeCiv.uniqueUnit];
    const uBldg = BUILDINGS[activeCiv.uniqueBldg];
    const f = tFounding(lang, setupCiv);
    const revealed = setup.step === 4 ? makeFounder(setup) : null;
    const card = { background: theme.bg.subtle, border: "1px solid " + theme.border.default, borderRadius: theme.radius.lg, padding: 14, marginBottom: 12, boxSizing: "border-box" as const };
    const choice = { width: "100%", textAlign: "left" as const, padding: "13px 14px", minHeight: 48, borderRadius: theme.radius.md, cursor: "pointer", background: theme.bg.elevated, color: theme.text.primary, border: "1px solid " + theme.border.default, fontSize: 15, lineHeight: 1.4, fontFamily: theme.font.family };
    const primary = { width: "100%", padding: "14px 16px", minHeight: 50, borderRadius: theme.radius.lg, border: "none", cursor: "pointer", background: activeCiv.color, color: "#FFFFFF", fontSize: 16, fontWeight: 700, fontFamily: theme.font.family };
    const back = { marginTop: 10, width: "100%", padding: 10, minHeight: 42, borderRadius: theme.radius.md, cursor: "pointer", background: theme.bg.base, color: theme.text.secondary, border: "1px solid " + theme.border.default, fontSize: 14 };
    const stepNames = lang === "en" ? ["Civilization", "The Sage", "Name", "Revelation"] : ["Civilisation", "Le Sage", "Nom", "Révélation"];
    const qi = Math.min(setup.answers.length, 2);
    return (
      <div data-testid="setup-scroll-container" style={{ height: "100dvh", overflowY: "auto", overflowX: "hidden", WebkitOverflowScrolling: "touch", background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.family, padding: "14px 12px 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ marginBottom: 14, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div style={{ minWidth: 0 }}>
              <div data-testid="version-badge" style={{ fontSize: 12, color: theme.text.secondary, letterSpacing: 1.1, textTransform: "uppercase" }}>
                {lang === "en" ? "753 BC · Ancient 4X · v12.13" : "753 av. J.-C. · 4X Antique · v12.13"}
              </div>
              <h1 style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 700 }}>Imperium Romanum</h1>
            </div>
            <div data-testid="lang-toggle-home" style={{ display: "inline-flex", borderRadius: 99, border: "1px solid " + theme.border.default, background: theme.bg.subtle, padding: 2, gap: 2, flex: "0 0 auto" }}>
              <button type="button" data-testid="lang-fr-btn" onClick={() => setLang("fr")} style={{ border: "none", borderRadius: 99, padding: "5px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer", background: lang === "fr" ? theme.fill.primary : "transparent", color: lang === "fr" ? theme.text.onPrimary : theme.text.secondary }}>🇫🇷 FR</button>
              <button type="button" data-testid="lang-en-btn" onClick={() => setLang("en")} style={{ border: "none", borderRadius: 99, padding: "5px 9px", fontSize: 12, fontWeight: 700, cursor: "pointer", background: lang === "en" ? theme.fill.primary : "transparent", color: lang === "en" ? theme.text.onPrimary : theme.text.secondary }}>🇬🇧 EN</button>
            </div>
          </div>
          {/* MODE SWITCHER: SOLO / MULTIJOUEUR EN LIGNE */}
          {mpMode !== "lobby" && (
            <div data-testid="mode-switcher" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
              <button
                type="button"
                data-testid="mode-solo-btn"
                onClick={() => { setMpMode("solo"); setMpError(null); }}
                style={{
                  padding: "11px 12px", borderRadius: theme.radius.lg, cursor: "pointer", fontWeight: 700, fontSize: 14,
                  background: mpMode === "solo" ? theme.fill.primary : theme.bg.subtle,
                  color: mpMode === "solo" ? theme.text.onPrimary : theme.text.primary,
                  border: "2px solid " + (mpMode === "solo" ? theme.fill.primary : theme.border.default),
                  fontFamily: theme.font.family,
                }}
              >
                🎮 Solo
              </button>
              <button
                type="button"
                data-testid="mode-mp-btn"
                onClick={() => { setMpMode("menu"); setMpError(null); }}
                style={{
                  padding: "11px 12px", borderRadius: theme.radius.lg, cursor: "pointer", fontWeight: 700, fontSize: 14,
                  background: mpMode === "menu" ? "#1d5f8a" : theme.bg.subtle,
                  color: mpMode === "menu" ? "#ffffff" : theme.text.primary,
                  border: "2px solid " + (mpMode === "menu" ? "#1d5f8a" : theme.border.default),
                  fontFamily: theme.font.family,
                }}
              >
                {t(lang, "mode_online")}
              </button>
            </div>
          )}

          {mpError && (
            <div role="alert" style={{ ...card, background: theme.fill.dangerSubtle, border: "1px solid " + theme.text.danger, color: theme.text.danger, fontSize: 13, fontWeight: 600 }}>
              ⚠ {mpError}
            </div>
          )}

          {/* MULTIPLAYER MENU: ONLINE P2P / HOTSEAT / TURN SHARE */}
          {mpMode === "menu" && (
            <div data-testid="mp-menu">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 12 }}>
                {([
                  ["online", "🌐 En ligne"],
                  ["hotseat", "👥 Hotseat local"],
                  ["share", lang === "en" ? "📨 Turn Share" : "📨 Tour partagé"],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={"mp-tab-" + id}
                    onClick={() => { setMpSubTab(id); setMpError(null); setShareError(null); }}
                    style={{
                      padding: "9px 6px", borderRadius: theme.radius.md, cursor: "pointer", fontWeight: 700, fontSize: 12,
                      background: mpSubTab === id ? "#1d5f8a" : theme.bg.subtle,
                      color: mpSubTab === id ? "#fff" : theme.text.primary,
                      border: "1px solid " + (mpSubTab === id ? "#1d5f8a" : theme.border.default),
                      fontFamily: theme.font.family,
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mpSubTab === "hotseat" && (
                <div data-testid="mp-hotseat-setup">
                  <div style={card}>
                    <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{lang === "en" ? "👥 Local Hotseat (Same Device)" : "👥 Hotseat local (même appareil)"}</h2>
                    <p style={{ margin: "0 0 12px", fontSize: 13, color: theme.text.secondary }}>
                      {lang === "en" ? "2 to 5 human players pass the phone or computer. A privacy screen hides each empire between turns." : "2 à 5 joueurs humains se passent le téléphone ou l'ordinateur. Un écran de confidentialité masque chaque empire entre les tours."}
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                      {hsPlayers.map((pl, idx) => (
                        <div key={idx} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", padding: 8, borderRadius: theme.radius.md, background: theme.bg.elevated, border: "1px solid " + CIVS[pl.civ].color }}>
                          <input
                            data-testid={"hs-name-" + idx}
                            type="text"
                            value={pl.name}
                            maxLength={20}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              const v = e.currentTarget.value;
                              setHsPlayers((arr) => arr.map((x, i) => i === idx ? { ...x, name: v } : x));
                            }}
                            style={{ flex: "1 1 110px", padding: "7px 9px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontSize: 13 }}
                          />
                          <select
                            data-testid={"hs-civ-" + idx}
                            value={pl.civ}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                              const c = e.currentTarget.value as CivId;
                              setHsPlayers((arr) => arr.map((x, i) => i === idx ? { ...x, civ: c } : x));
                            }}
                            style={{ padding: "7px 9px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontSize: 13, fontWeight: 600 }}
                          >
                            {CIV_IDS.map((cid) => (
                              <option key={cid} value={cid}>{tCiv(lang, cid)}</option>
                            ))}
                          </select>
                          {hsPlayers.length > 2 && (
                            <button type="button" onClick={() => setHsPlayers((arr) => arr.filter((_, i) => i !== idx))} style={{ padding: "6px 9px", borderRadius: 6, border: "1px solid " + theme.border.default, background: theme.bg.subtle, color: theme.text.danger, cursor: "pointer", fontWeight: 700 }}>✕</button>
                          )}
                        </div>
                      ))}
                    </div>
                    {hsPlayers.length < CIV_IDS.length && (
                      <button
                        type="button"
                        onClick={() => {
                          const taken = new Set(hsPlayers.map((p) => p.civ));
                          const nextCiv = CIV_IDS.find((c) => !taken.has(c)) ?? "greece";
                          setHsPlayers((arr) => [...arr, { name: `Joueur ${arr.length + 1}`, civ: nextCiv }]);
                        }}
                        style={{ ...back, marginTop: 0, marginBottom: 10, minHeight: 38, fontSize: 13 }}
                      >
                        + Ajouter un joueur ({hsPlayers.length}/5)
                      </button>
                    )}
                    
                    <div style={{ marginBottom: 10 }} data-testid="hotseat-map-type">
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>🗺 {t(lang, "choose_map")}</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        {MAP_TYPES.map((mt) => {
                          const sel = mapType === mt;
                          return (
                            <button key={mt} type="button" data-testid={"hotseat-map-" + mt} onClick={() => setMapType(mt)}
                              style={{ textAlign: "left", padding: "9px 10px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                              <div style={{ fontWeight: 700 }}>{tMapTypeLabel(lang, mt)}</div>
                              <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>{tMapTypeDesc(lang, mt)}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }} data-testid="hotseat-map-size">
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "🗺 Map size" : "🗺 Taille de carte"}</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                        {([["normal", "Normale", "Normal", "80×52"], ["small", "Petite", "Small", "57×37"], ["tiny", "Très petite", "Tiny", "40×26"]] as const).map(([id, fr, en, dim]) => {
                          const sel = mapSizeChoice === id;
                          return (
                            <button key={id} type="button" data-testid={"hotseat-map-size-" + id} onClick={() => setMapSizeChoice(id)}
                              style={{ textAlign: "left", padding: "8px 6px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                              <div style={{ fontWeight: 700 }}>{lang === "en" ? en : fr}</div>
                              <div style={{ fontSize: 11, color: theme.text.secondary }}>{dim}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }} data-testid="hotseat-speed">
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "⏳ Game speed" : "⏳ Vitesse de partie"}</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        {(["normal", "fast"] as const).map((sp) => {
                          const sel = gameSpeedChoice === sp;
                          return (
                            <button key={sp} type="button" data-testid={"hotseat-speed-" + sp} onClick={() => setGameSpeedChoice(sp)}
                              style={{ textAlign: "left", padding: "9px 10px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                              <div style={{ fontWeight: 700 }}>{sp === "normal" ? (lang === "en" ? "Normal (~400 turns)" : "Normal (~400 tours)") : (lang === "en" ? "Fast (~200 turns)" : "Rapide (~200 tours)")}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <button type="button" data-testid="hs-start-btn" onClick={startHotseatGame} style={{ ...primary, background: "#157347" }}>
                      ⚔ Lancer la partie Hotseat ({hsPlayers.length} joueurs)
                    </button>
                  </div>
                </div>
              )}

              {mpSubTab === "share" && (
                <div data-testid="mp-share-import">
                  <div style={card}>
                    <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{lang === "en" ? "📨 Resume a Shared Turn" : "📨 Reprendre un tour partagé"}</h2>
                    <p style={{ margin: "0 0 10px", fontSize: 13, color: theme.text.secondary }}>
                      {lang === "en" ? "Play asynchronously via WhatsApp, SMS, or file even if the host closed their phone: paste the turn code or import the file." : "Jouez en décalé par WhatsApp, SMS ou fichier même si l'hôte a fermé son téléphone : collez le code de tour reçu ou importez le fichier."}
                    </p>
                    {shareError && <div style={{ marginBottom: 8, padding: 8, borderRadius: 6, background: theme.fill.dangerSubtle, color: theme.text.danger, fontSize: 12, fontWeight: 600 }}>⚠ {shareError}</div>}
                    <textarea
                      data-testid="mp-share-textarea"
                      rows={4}
                      value={shareImportText}
                      placeholder="Collez ici le code IMPMPZ:..."
                      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setShareImportText(e.currentTarget.value)}
                      style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.mono, fontSize: 11, marginBottom: 8 }}
                    />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" data-testid="mp-share-import-btn" onClick={() => importTurnShare()} style={{ ...primary, flex: "1 1 180px", minHeight: 42, fontSize: 14, background: "#1d5f8a" }}>
                        ▶ Charger ce tour
                      </button>
                      <label style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 14px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.elevated, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                        📁 Fichier
                        <input
                          type="file"
                          accept=".txt,.json"
                          style={{ display: "none" }}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const f = e.currentTarget.files?.[0];
                            if (!f) return;
                            f.text().then((txt) => importTurnShare(txt));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {mpSubTab === "online" && <>
              <div style={card}>
                <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>👤 {t(lang, "your_name")}</h2>
                <input
                  data-testid="mp-name-input"
                  type="text"
                  value={mpPlayerName}
                  maxLength={24}
                  placeholder={lang === "en" ? "e.g. Marcus" : "Ex. Aurélien"}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setMpPlayerName(e.currentTarget.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", minHeight: 44, fontSize: 15, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.family }}
                />
              </div>

              <div style={card}>
                <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>{lang === "en" ? "🏛 Create an Online Game" : "🏛 Créer une partie en ligne"}</h2>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: theme.text.secondary }}>{lang === "en" ? "2 to 6 human players in synchronized turn-based play (rest AI)." : "2 à 6 joueurs humains au tour par tour synchronisé (le reste est géré par l'IA)."}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: 6, marginBottom: 12 }}>
                  {CIV_IDS.map((cid) => {
                    const c = CIVS[cid];
                    const sel = cid === mpCreateCiv;
                    return (
                      <button key={cid} type="button" onClick={() => setMpCreateCiv(cid)}
                        style={{ padding: "8px", borderRadius: theme.radius.md, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? c.color : theme.border.default), color: theme.text.primary, fontWeight: sel ? 700 : 500, fontSize: 13, fontFamily: theme.font.family }}>
                        <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 99, background: c.color, marginRight: 5 }} />
                        {tCiv(lang, cid)}
                      </button>
                    );
                  })}
                </div>
                <button type="button" data-testid="mp-create-btn" onClick={mpCreateRoom} style={{ ...primary, background: CIVS[mpCreateCiv].color }}>
                  {lang === "en" ? "🏛 Create Multiplayer Room" : "🏛 Créer un salon multijoueur"}
                </button>
              </div>

              <div style={card}>
                <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>{lang === "en" ? "🚪 Join a Game" : "🚪 Rejoindre une partie"}</h2>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: theme.text.secondary }}>{lang === "en" ? "Enter the room code sent by your friend (e.g. ROMA-4821) or open their invite link directly." : "Saisissez le code envoyé par votre ami (ex. ROMA-4821) ou ouvrez directement son lien d'invitation."}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    data-testid="mp-code-input"
                    type="text"
                    value={mpJoinCode}
                    maxLength={160}
                    placeholder="ROMA-4821 ou lien"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setMpJoinCode(e.currentTarget.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") mpJoinRoom(); }}
                    style={{ flex: "1 1 160px", minHeight: 44, padding: "10px 12px", fontSize: 16, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.mono }}
                  />
                  <button type="button" data-testid="mp-join-btn" onClick={mpJoinRoom} style={{ padding: "10px 18px", minHeight: 44, borderRadius: theme.radius.md, border: "none", background: "#1d5f8a", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: theme.font.family }}>
                    {lang === "en" ? "Join →" : "Rejoindre →"}
                  </button>
                </div>
              </div>
              </>}
            </div>
          )}

          {/* MULTIPLAYER LOBBY */}
          {mpMode === "lobby" && mpRoom && (
            <div data-testid="mp-lobby">
              <div style={{ ...card, border: "2px solid #1d5f8a", background: theme.bg.elevated }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, color: theme.text.secondary, fontWeight: 600 }}>CODE DU SALON</div>
                    <div data-testid="mp-room-code" style={{ fontSize: 26, fontWeight: 800, letterSpacing: 2, fontFamily: theme.font.mono, color: "#1d5f8a" }}>{mpRoom.code}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" data-testid="mp-copy-link-btn" onClick={mpCopyInviteLink} style={{ padding: "10px 14px", borderRadius: theme.radius.md, border: "none", background: mpCopied ? "#157347" : "#1d5f8a", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                      {mpCopied ? (lang === "en" ? "✓ Link copied!" : "✓ Lien copié !") : (lang === "en" ? "📋 Copy invite link" : "📋 Copier le lien d'invitation")}
                    </button>
                  </div>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: theme.text.secondary, wordBreak: "break-all" }}>
                  Lien : <code>{mpInviteUrl(mpRoom.code)}</code>
                  <span style={{ marginLeft: 8, fontWeight: 700, color: mpStatus === "connected" ? "#157347" : mpStatus === "connecting" ? "#b45309" : "#b91c1c" }}>
                    {mpStatus === "connected" ? (lang === "en" ? "🟢 Connected" : "🟢 Connecté") : mpStatus === "connecting" ? (lang === "en" ? "🟡 Reconnecting…" : "🟡 Reconnexion…") : (lang === "en" ? "🔴 Offline" : "🔴 Hors ligne")}
                  </span>
                </div>
              </div>

              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <h2 style={{ margin: 0, fontSize: 16 }}>👥 {t(lang, "players_count")} ({mpRoom.players.length}/{CIV_IDS.length} {lang === "en" ? "humans · rest AI" : "humains · le reste en IA"})</h2>
                  <div data-testid="lang-toggle-lobby" style={{ display: "inline-flex", borderRadius: 99, border: "1px solid " + theme.border.default, background: theme.bg.base, padding: 2, gap: 2 }}>
                    <button type="button" data-testid="lobby-lang-fr-btn" onClick={() => setLang("fr")} style={{ border: "none", borderRadius: 99, padding: "3px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer", background: lang === "fr" ? theme.fill.primary : "transparent", color: lang === "fr" ? theme.text.onPrimary : theme.text.secondary }}>🇫🇷 FR</button>
                    <button type="button" data-testid="lobby-lang-en-btn" onClick={() => setLang("en")} style={{ border: "none", borderRadius: 99, padding: "3px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer", background: lang === "en" ? theme.fill.primary : "transparent", color: lang === "en" ? theme.text.onPrimary : theme.text.secondary }}>🇬🇧 EN</button>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {mpRoom.players.map((pl) => {
                    const c = CIVS[pl.civ];
                    const isMe = pl.id === mpRoom.myPlayerId;
                    return (
                      <div key={pl.id} data-testid={"lobby-player-" + pl.civ} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 12px", borderRadius: theme.radius.md, background: theme.bg.elevated, border: "1px solid " + (isMe ? c.color : theme.border.default) }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 99, background: pl.connected ? "#16a34a" : "#94a3b8", flex: "0 0 auto" }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>
                              {pl.name} {pl.isHost ? "👑" : ""} {isMe ? "(vous)" : ""}
                            </div>
                            <div style={{ fontSize: 12, color: c.color, fontWeight: 600 }}>
                              {tCiv(lang, pl.civ)}{pl.hasFounder ? ` · ${pl.founderName}` : ""}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: 12, padding: "3px 8px", borderRadius: 99, background: theme.fill.successSubtle, color: theme.text.success, fontWeight: 600 }}>{t(lang, "ready_badge")} ✓</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={card}>
                <h2 style={{ margin: "0 0 8px", fontSize: 16 }}>🏛 {lang === "en" ? "Your civilization & leader" : "Votre civilisation & dirigeant"}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: 6, marginBottom: 10 }}>
                  {CIV_IDS.map((cid) => {
                    const c = CIVS[cid];
                    const isMine = mpRoom.myCiv === cid;
                    const takenByOther = mpRoom.players.some((p) => p.id !== mpRoom.myPlayerId && p.civ === cid);
                    return (
                      <button key={cid} type="button" disabled={takenByOther} data-testid={"lobby-civ-" + cid}
                        onClick={() => {
                          mpClientRef.current?.send({ type: "update_player", civ: cid });
                          setSetup((st) => setupSelectCiv(st, cid));
                        }}
                        style={{ padding: "8px", borderRadius: theme.radius.md, cursor: takenByOther ? "not-allowed" : "pointer", opacity: takenByOther ? 0.45 : 1, background: isMine ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (isMine ? c.color : theme.border.default), color: theme.text.primary, fontWeight: isMine ? 700 : 500, fontSize: 13 }}>
                        <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 99, background: c.color, marginRight: 5 }} />
                        {tCiv(lang, cid)}{takenByOther ? " 🔒" : ""}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const myPl = mpRoom.players.find((p) => p.id === mpRoom.myPlayerId);
                  return (
                    <button
                      type="button"
                      data-testid="mp-sage-btn"
                      onClick={() => { setSetup((st) => ({ ...setupSelectCiv(st, mpRoom.myCiv), step: 2, answers: [] })); setMpSageOpen((v) => !v); }}
                      style={{
                        width: "100%", padding: "11px 12px", minHeight: 44, borderRadius: theme.radius.md, cursor: "pointer",
                        background: mpSageOpen ? theme.bg.base : CIVS[mpRoom.myCiv].color,
                        color: mpSageOpen ? theme.text.primary : "#ffffff",
                        border: "1px solid " + (mpSageOpen ? theme.border.strong : CIVS[mpRoom.myCiv].color),
                        fontWeight: 700, fontSize: 13, fontFamily: theme.font.family,
                      }}
                    >
                      {mpSageOpen
                        ? lang === "en" ? "✕ Close Founding Story" : "✕ Fermer le récit de fondation"
                        : myPl?.hasFounder
                          ? lang === "en" ? `👑 Leader: ${myPl.founderName} (Redo Founding Story)` : `👑 Dirigeant : ${myPl.founderName} (Refaire le récit de fondation)`
                          : lang === "en" ? "📜 Founding Story & Create Leader" : "📜 Récit de fondation & Créer mon dirigeant"}
                    </button>
                  );
                })()}

                {mpSageOpen && (() => {
                  const sf = tFounding(lang, mpRoom.myCiv);
                  const sqi = Math.min(setup.answers.length, 2);
                  const mpFounder = setup.step === 4 ? makeFounder({ ...setup, civ: mpRoom.myCiv }) : null;
                  return (
                    <div data-testid="mp-sage-panel" style={{ marginTop: 10, padding: 12, borderRadius: theme.radius.md, background: theme.bg.elevated, border: "2px solid " + CIVS[mpRoom.myCiv].color, boxSizing: "border-box" }}>
                      {setup.step === 2 && (
                        <>
                          <div data-testid="mp-sage-story" style={{ padding: "10px 12px", marginBottom: 10, borderRadius: theme.radius.md, background: theme.bg.subtle, borderLeft: "4px solid " + CIVS[mpRoom.myCiv].color, fontSize: 13, lineHeight: 1.55, fontStyle: "italic" }}>
                            {sf.story}
                          </div>
                          <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 4 }}>📜 {sf.sage} · Question {sqi + 1} sur 3</div>
                          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, lineHeight: 1.35 }}>{sf.q[sqi].q}</div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                            {sf.q[sqi].a.map((a, i) => (
                              <button key={sqi + "-" + i} type="button" data-testid={"mp-sage-choice-" + i} style={{ ...choice, padding: "10px 12px", fontSize: 13, minHeight: 42 }} onClick={() => setSetup((st) => setupAnswer({ ...st, civ: mpRoom.myCiv }, i))}>{a.text}</button>
                            ))}
                          </div>
                        </>
                      )}
                      {setup.step === 3 && (
                        <>
                          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>👑 Nommez votre dirigeant</div>
                          <input
                            data-testid="mp-founder-name-input"
                            type="text"
                            value={setup.name}
                            placeholder={sf.defaultName}
                            maxLength={32}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = e.currentTarget.value; setSetup((st) => ({ ...st, name: v })); }}
                            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter" && setup.name.trim()) setSetup((st) => setupConfirmName({ ...st, civ: mpRoom.myCiv })); }}
                            style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", minHeight: 44, fontSize: 15, marginBottom: 10, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary }}
                          />
                          <button type="button" data-testid="mp-founder-name-confirm" disabled={!setup.name.trim()} onClick={() => setSetup((st) => setupConfirmName({ ...st, civ: mpRoom.myCiv }))} style={{ ...primary, minHeight: 44, fontSize: 14, opacity: setup.name.trim() ? 1 : 0.5 }}>Valider ce nom →</button>
                        </>
                      )}
                      {setup.step === 4 && mpFounder && (
                        <>
                          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>👑 {mpFounder.name}</div>
                          <div style={{ fontSize: 13, color: theme.text.secondary, marginBottom: 10, lineHeight: 1.4 }}>{mpFounder.title}</div>
                          <button type="button" data-testid="mp-founder-apply-btn" onClick={() => {
                            mpClientRef.current?.send({ type: "update_player", founder: mpFounder });
                            setMpSageOpen(false);
                            showMpNotice("👑 Dirigeant personnalisé enregistré !");
                          }} style={{ ...primary, minHeight: 44, fontSize: 14, background: "#157347" }}>
                            ✓ Utiliser ce dirigeant dans la partie
                          </button>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div style={card}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>💬 Chat du salon</div>
                <div style={{ maxHeight: 130, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4, marginBottom: 8, fontSize: 12 }}>
                  {mpRoom.chat.map((m) => (
                    <div key={m.id} style={{ color: m.system ? theme.text.tertiary : theme.text.primary, fontStyle: m.system ? "italic" : "normal" }}>
                      {!m.system && <strong style={{ color: m.senderCiv ? CIVS[m.senderCiv].color : theme.text.primary }}>{m.senderName} : </strong>}
                      {m.text}
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <input type="text" value={mpChatInput} placeholder={lang === "en" ? "Write a message…" : "Écrire un message…"} maxLength={400}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setMpChatInput(e.currentTarget.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") mpSendChat(); }}
                    style={{ flex: 1, padding: "8px 10px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontSize: 13 }} />
                  <button type="button" onClick={mpSendChat} style={{ padding: "8px 12px", borderRadius: theme.radius.md, border: "none", background: "#1d5f8a", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Envoyer</button>
                </div>
              </div>

              <div style={card}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>🗺 {t(lang, "choose_map")}</div>
                {mpRoom.isHost ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {MAP_TYPES.map((mt) => {
                      const sel = (mpRoom.mapType ?? mapType) === mt;
                      return (
                        <button key={mt} type="button" data-testid={"lobby-map-" + mt}
                          onClick={() => { setMapType(mt); mpClientRef.current?.send({ type: "set_map_type", mapType: mt }); }}
                          style={{ textAlign: "left", padding: "9px 10px", borderRadius: theme.radius.md, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                          <div style={{ fontWeight: 700 }}>{tMapTypeLabel(lang, mt)}</div>
                          <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>{tMapTypeDesc(lang, mt)}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div data-testid="lobby-map-readonly" style={{ fontSize: 13, color: theme.text.secondary }}>
                    <strong>{tMapTypeLabel(lang, mpRoom.mapType ?? "continents")}</strong> — {tMapTypeDesc(lang, mpRoom.mapType ?? "continents")}
                  </div>
                )}
              </div>
              <div style={card} data-testid="lobby-map-size">
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "🗺 Map size" : "🗺 Taille de carte"}</div>
                {mpRoom.isHost ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                    {([["normal", "Normale", "Normal", "80×52"], ["small", "Petite", "Small", "57×37"], ["tiny", "Très petite", "Tiny", "40×26"]] as const).map(([id, fr, en, dim]) => {
                      const sel = (mpRoom.mapSize ?? "normal") === id;
                      return (
                        <button key={id} type="button" data-testid={"lobby-map-size-" + id} onClick={() => { setMapSizeChoice(id); mpClientRef.current?.send({ type: "set_map_size", mapSize: id }); }}
                          style={{ textAlign: "left", padding: "8px 6px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                          <div style={{ fontWeight: 700 }}>{lang === "en" ? en : fr}</div>
                          <div style={{ fontSize: 11, color: theme.text.secondary }}>{dim}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div data-testid="lobby-map-size-readonly" style={{ fontSize: 13 }}>{(mpRoom.mapSize ?? "normal") === "tiny" ? (lang === "en" ? "Tiny" : "Très petite") : (mpRoom.mapSize ?? "normal") === "small" ? (lang === "en" ? "Small" : "Petite") : (lang === "en" ? "Normal" : "Normale")}</div>
                )}
              </div>

              
              <div style={{ ...card }} data-testid="lobby-speed">
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "⏳ Game speed" : "⏳ Vitesse de partie"}</div>
                {mpRoom.isHost ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {(["normal", "fast"] as const).map((sp) => {
                      const sel = (mpRoom.speed ?? "normal") === sp;
                      return (
                        <button key={sp} type="button" data-testid={"lobby-speed-" + sp} onClick={() => { setGameSpeedChoice(sp); mpClientRef.current?.send({ type: "set_speed", speed: sp }); }}
                          style={{ textAlign: "left", padding: "9px 10px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                          <div style={{ fontWeight: 700 }}>{sp === "normal" ? (lang === "en" ? "Normal (~400 turns)" : "Normal (~400 tours)") : (lang === "en" ? "Fast (~200 turns)" : "Rapide (~200 tours)")}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: theme.text.secondary }}>{(mpRoom.speed ?? "normal") === "fast" ? (lang === "en" ? "Fast (~200 turns)" : "Rapide (~200 tours)") : (lang === "en" ? "Normal (~400 turns)" : "Normal (~400 tours)")}</div>
                )}
              </div>
              <div style={{ ...card }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "⏱ Turn timer" : "⏱ Minuteur de tour"}</div>
                {mpRoom.isHost ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
                    {([0, 60, 120, 300] as const).map((sec) => {
                      const sel = (mpRoom.turnLimitSec ?? 0) === sec;
                      const label = sec === 0 ? (lang === "en" ? "None" : "Aucun") : (sec / 60) + " min";
                      return (
                        <button key={sec} type="button" data-testid={"turn-timer-" + sec} onClick={() => mpClientRef.current?.send({ type: "set_turn_timer", seconds: sec })}
                          style={{ minHeight: 40, borderRadius: 8, cursor: "pointer", fontWeight: sel ? 700 : 500, border: sel ? "2px solid #1d5f8a" : "1px solid " + theme.border.default, background: sel ? theme.bg.elevated : theme.bg.base, color: theme.text.primary }}>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: theme.text.secondary }}>
                    {(mpRoom.turnLimitSec ?? 0) === 0 ? (lang === "en" ? "No turn timer" : "Aucun minuteur") : ((mpRoom.turnLimitSec ?? 0) / 60) + " min"}
                  </div>
                )}
                <button type="button" data-testid="notify-opt-in" onClick={() => {
                  setNotifyOptIn(true);
                  if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
                }} style={{ marginTop: 8, minHeight: 40, borderRadius: 8, padding: "6px 10px", cursor: "pointer", border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary }}>
                  {notifyOptIn ? (lang === "en" ? "🔔 Turn alerts enabled" : "🔔 Alertes de tour activées") : (lang === "en" ? "🔔 Enable turn alerts" : "🔔 Activer les alertes de tour")}
                </button>
              </div>

              {mpRoom.isHost ? (
                <button
                  type="button"
                  data-testid="mp-start-btn"
                  disabled={mpRoom.players.length < 2}
                  onClick={() => mpClientRef.current?.send({ type: "start_game", mapType: mpRoom.mapType ?? mapType, speed: mpRoom.speed ?? gameSpeedChoice, mapSize: mpRoom.mapSize ?? mapSizeChoice })}
                  style={{ ...primary, background: mpRoom.players.length >= 2 ? "#157347" : theme.border.strong, opacity: mpRoom.players.length >= 2 ? 1 : 0.6, cursor: mpRoom.players.length >= 2 ? "pointer" : "not-allowed" }}
                >
                  {mpRoom.players.length >= 2
                    ? (lang === "en" ? `⚔ Launch Game (${mpRoom.players.length} players)` : `⚔ Lancer la partie (${mpRoom.players.length} joueurs)`)
                    : (lang === "en" ? "⏳ Waiting for at least 1 other player…" : "⏳ En attente d'au moins 1 autre joueur…")}
                </button>
              ) : (
                <div style={{ ...card, textAlign: "center", fontWeight: 600, color: theme.text.secondary }}>
                  {lang === "en" ? "⏳ Waiting for the host to start the game…" : "⏳ En attente que l'hôte lance la partie…"}
                </div>
              )}

              <button type="button" onClick={mpLeaveRoom} style={back}>{lang === "en" ? "← Leave Room" : "← Quitter le salon"}</button>
            </div>
          )}

          {mpMode === "solo" && <>
          {setup.step === 1 && (() => {
            const latest = latestSave(saves);
            const entry = latest ? saves[latest] : undefined;
            const hasAny = SAVE_SLOTS.some((slot) => !!saves[slot]);
            if (!hasAny && !homeSavesOpen) {
              return (
                <div style={{ marginBottom: 12, textAlign: "right" }}>
                  <button type="button" onClick={openSaves} style={{ padding: "6px 10px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.elevated, color: theme.text.secondary, cursor: "pointer", fontSize: 12 }}>💾 Sauvegardes / Importer</button>
                </div>
              );
            }
            return (
              <div data-testid="home-saves" style={{ ...card, border: "2px solid " + theme.border.strong }}>
                {latest && entry && (
                  <button type="button" onClick={() => loadSlot(latest)} style={{ ...primary, background: theme.fill.primary, color: theme.text.onPrimary, marginBottom: 8 }}>
                    <div>▶ Reprendre la partie</div>
                    <div style={{ fontSize: 13, fontWeight: 400, marginTop: 4 }}>{tCiv(lang, entry.meta.civ)} · {entry.meta.leader} · Tour {entry.meta.turn} · {saveDate(entry.meta.savedAt)}</div>
                  </button>
                )}
                <button type="button" aria-expanded={homeSavesOpen} onClick={() => { if (homeSavesOpen) { setHomeSavesOpen(false); setSaveConfirm(null); } else openSaves(); }} style={{ ...back, marginTop: 0 }}>
                  💾 {homeSavesOpen ? "Masquer les sauvegardes" : "Autres sauvegardes / Importer"}
                </button>
                {homeSavesOpen ? <div style={{ marginTop: 12 }}>{renderSavePanel()}</div> : saveMessage && <div role="status" style={{ marginTop: 8, color: theme.text.danger }}>{saveMessage.text}</div>}
              </div>
            );
          })()}
          <div aria-label={"Étape " + setup.step + " sur 4"} style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 5, marginBottom: 16 }}>
            {stepNames.map((n, i) => (
              <div key={n} style={{ textAlign: "center", fontSize: 11, color: i + 1 === setup.step ? theme.text.primary : theme.text.secondary, fontWeight: i + 1 === setup.step ? 700 : 400 }}>
                <div style={{ height: 4, borderRadius: 4, marginBottom: 4, background: i + 1 <= setup.step ? activeCiv.color : theme.border.default }} />
                {i + 1}. {n}
              </div>
            ))}
          </div>

          {setup.step === 1 && (
            <div>
              <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>Choisissez votre civilisation</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 8, marginBottom: 12 }}>
                {CIV_IDS.map((cid) => {
                  const c = CIVS[cid];
                  const sel = cid === setupCiv;
                  return (
                    <button key={cid} type="button" aria-pressed={sel} onClick={() => setSetup((s) => setupSelectCiv(s, cid))}
                      style={{ textAlign: "left", padding: "10px", minHeight: 64, borderRadius: theme.radius.lg, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.subtle, border: "2px solid " + (sel ? c.color : theme.border.default), color: theme.text.primary, fontFamily: theme.font.family }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 99, background: c.color, display: "inline-block", flex: "0 0 auto" }} />
                        <strong style={{ fontSize: 14 }}>{tCiv(lang, cid)}</strong>
                      </div>
                      <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 4 }}>{UNITS[c.uniqueUnit].icon} {BUILDINGS[c.uniqueBldg].icon}</div>
                    </button>
                  );
                })}
              </div>
              <div style={{ ...card, border: "1px solid " + activeCiv.color }}>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 5 }}>{tCiv(lang, setupCiv)}</div>
                <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.5 }}>{f.identity}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 8, fontSize: 13 }}>
                  <div style={{ background: theme.bg.elevated, padding: 10, borderRadius: theme.radius.md }}>
                    <div style={{ fontSize: 11, color: theme.text.secondary }}>{t(lang, "unique_unit_label")}</div>
                    <strong>{uUnit.icon} {tUnit(lang, uUnit.id)}</strong>
                    <div style={{ color: theme.text.secondary, marginTop: 3 }}>{t(lang, "atk_label")} {uUnit.atk} · {t(lang, "def_label")} {uUnit.def} · {t(lang, "hp_label")} {uUnit.hp} · {t(lang, "mov_label")} {uUnit.mov}</div>
                    {uUnit.special && <div style={{ color: theme.text.secondary, fontSize: 12 }}>{tUnitSpecial(lang, uUnit.id)}</div>}
                  </div>
                  <div style={{ background: theme.bg.elevated, padding: 10, borderRadius: theme.radius.md }}>
                    <div style={{ fontSize: 11, color: theme.text.secondary }}>{t(lang, "unique_bldg_label")}</div>
                    <strong>{uBldg.icon} {tBldg(lang, uBldg.id)}</strong>
                    <div style={{ color: theme.text.secondary, marginTop: 3 }}>{tBldgDesc(lang, uBldg.id)}</div>
                  </div>
                </div>
              </div>
              <div style={card}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>🗺 {t(lang, "choose_map")}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {MAP_TYPES.map((mt) => {
                    const sel = mapType === mt;
                    return (
                      <button key={mt} type="button" data-testid={"solo-map-" + mt} onClick={() => setMapType(mt)}
                        style={{ textAlign: "left", padding: "9px 10px", borderRadius: theme.radius.md, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? activeCiv.color : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                        <div style={{ fontWeight: 700 }}>{tMapTypeLabel(lang, mt)}</div>
                        <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>{tMapTypeDesc(lang, mt)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div style={card} data-testid="map-size-selector">
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "🗺 Map size" : "🗺 Taille de carte"}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                  {([["normal", "Normale", "Normal", "80×52"], ["small", "Petite", "Small", "57×37"], ["tiny", "Très petite", "Tiny", "40×26"]] as const).map(([id, fr, en, dim]) => {
                    const sel = mapSizeChoice === id;
                    return (
                      <button key={id} type="button" data-testid={"map-size-" + id} onClick={() => setMapSizeChoice(id)}
                        style={{ textAlign: "left", padding: "8px 6px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                        <div style={{ fontWeight: 700 }}>{lang === "en" ? en : fr}</div>
                        <div style={{ fontSize: 11, color: theme.text.secondary }}>{dim}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <div style={{ ...card }} data-testid="solo-speed">
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "⏳ Game speed" : "⏳ Vitesse de partie"}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {(["normal", "fast"] as const).map((sp) => {
                    const sel = gameSpeedChoice === sp;
                    return (
                      <button key={sp} type="button" data-testid={"speed-" + sp} onClick={() => setGameSpeedChoice(sp)}
                        style={{ textAlign: "left", padding: "9px 10px", borderRadius: 8, cursor: "pointer", background: sel ? theme.bg.elevated : theme.bg.base, border: "2px solid " + (sel ? "#1d5f8a" : theme.border.default), color: theme.text.primary, fontSize: 12 }}>
                        <div style={{ fontWeight: 700 }}>{sp === "normal" ? (lang === "en" ? "Normal (~400 turns)" : "Normal (~400 tours)") : (lang === "en" ? "Fast (~200 turns)" : "Rapide (~200 tours)")}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" data-testid="solo-founding-btn" style={primary} onClick={() => setSetup((s) => setupBegin(s))}>{lang === "en" ? "Listen to the Founding Story →" : "Écouter le récit de fondation →"}</button>
            </div>
          )}

          {setup.step === 2 && (
            <div>
              <div style={{ ...card, borderLeft: "4px solid " + activeCiv.color, fontSize: 15, lineHeight: 1.6, fontStyle: "italic" }}>
                {f.story}
              </div>
              <div style={card}>
                <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 6 }}>📜 {f.sage} · {t(lang, "founding_question")} {qi + 1} / 3</div>
                <h2 style={{ margin: "0 0 14px", fontSize: 19, lineHeight: 1.35 }}>{f.q[qi].q}</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {f.q[qi].a.map((a, i) => (
                    <button key={qi + "-" + i} type="button" style={choice} onClick={() => setSetup((s) => setupAnswer(s, i))}>{a.text}</button>
                  ))}
                </div>
              </div>
              <button type="button" style={back} onClick={() => setSetup((s) => setupBack(s))}>← Retour</button>
            </div>
          )}

          {setup.step === 3 && (
            <div>
              <div style={card}>
                <div style={{ fontSize: 32, marginBottom: 6 }}>👑</div>
                <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>{lang === "en" ? "Name Your Leader" : "Nommez votre dirigeant"}</h2>
                <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.5, color: theme.text.secondary }}>{lang === "en" ? `The people have heard your words. Under what name will they recognize you as founder of ${tCiv(lang, setup.civ)}?` : `Le peuple a entendu vos paroles. Sous quel nom vous reconnaîtra-t-il comme fondateur de ${activeCiv.name} ?`}</p>
                <label htmlFor="founder-name" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Nom du dirigeant</label>
                <input id="founder-name" type="text" value={setup.name} placeholder={f.defaultName} maxLength={32} autoComplete="off"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => { const value = e.currentTarget.value; setSetup((s) => ({ ...s, name: value })); }}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") setSetup((s) => setupConfirmName(s)); }}
                  style={{ width: "100%", boxSizing: "border-box", padding: "12px", minHeight: 48, fontSize: 16, borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.family }} />
              </div>
              <button type="button" disabled={!setup.name.trim()} onClick={() => setSetup((s) => setupConfirmName(s))} style={{ ...primary, opacity: setup.name.trim() ? 1 : 0.5 }}>{lang === "en" ? "Confirm Name →" : "Valider ce nom →"}</button>
              <button type="button" style={back} onClick={() => setSetup((s) => setupBack(s))}>← Retour</button>
            </div>
          )}

          {setup.step === 4 && revealed && (
            <div>
              <div style={{ ...card, border: "2px solid " + activeCiv.color, padding: 18 }}>
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                  <div style={{ fontSize: 40 }}>👑</div>
                  <div style={{ fontSize: 12, color: theme.text.secondary, textTransform: "uppercase", letterSpacing: 1 }}>Fondation · {activeCiv.name}</div>
                  <h2 style={{ margin: "6px 0 4px", fontSize: 26, overflowWrap: "anywhere" }}>{revealed.name}</h2>
                  <div style={{ fontSize: 14, color: theme.text.secondary }}>{revealed.title}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{lang === "en" ? "Your 3 Sage Bonuses" : "Les 3 bonus acquis auprès du Sage"}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {revealed.answers.map((a, i) => (
                    <div key={i} style={{ background: theme.bg.elevated, borderRadius: theme.radius.md, padding: 11 }}>
                      <div style={{ fontSize: 12, color: theme.text.secondary, fontStyle: "italic", marginBottom: 4 }}>« {f.q[i].a[a].text} »</div>
                      <strong style={{ fontSize: 14 }}>✦ {founderBonusText(f.q[i].a[a])}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <button type="button" data-testid="solo-launch-btn" onClick={startGame} style={primary}>{lang === "en" ? "🚀 Found My Civilization" : "🚀 Fonder ma civilisation"}</button>
              <button type="button" style={back} onClick={() => setSetup((s) => setupBack(s))}>← Modifier le nom</button>
            </div>
          )}
          </>}
        </div>
      </div>
    );
  }

  // ─── MAIN GAME HUD & MAP ──────────────────────────────────────────────────
  const pCiv = game.civs[game.playerCiv];
  const pDef = CIVS[game.playerCiv];
  const curTech = pCiv.currentTech ? TECH_MAP[pCiv.currentTech] : null;
  const selTile = selUnit ? game.tiles[idx(selUnit.q, selUnit.r)] : null;
  const selCityYields = selCity ? cityYields(selCity, game.tiles, pCiv) : null;
  const armyInfo = militaryUpkeep(game, game.playerCiv);
  const armyColor = armyInfo.count > armyInfo.cap * 1.5 ? theme.text.danger : armyInfo.count > armyInfo.cap ? theme.text.warning : theme.text.success;
  const openCity = (city: City, tab: "production" | "built" | "citizens" = "production") => {
    setSelCityId(city.id); setSelUnitId(null); setCitizenMode(false); setCityTab(tab); setCityOpen(true); setModal("none");
    centerOn(city.q, city.r, cam.zoom);
  };
  const focusUnit = (unit: Unit) => {
    setSelUnitId(unit.id); setSelCityId(null); setCitizenMode(false); setCityOpen(false); setModal("none");
    centerOn(unit.q, unit.r, cam.zoom);
  };
  const doFusion = (unitId: string, kind: "city" | "army", targetId: string) => {
    if (mpLocked) return;
    setGame((prev) => {
      if (!prev) return prev;
      const g = cloneForFusion(prev);
      if (!fuseGreatPerson(g, unitId, kind, targetId)) return prev;
      g.fog = recomputeFog(g);
      return g;
    });
    if (kind === "city") {
      setSelUnitId(null); setSelCityId(targetId);
    } else {
      setSelCityId(null); setSelUnitId(targetId);
    }
  };
  const compactBtn = { ...{ padding: "4px 7px", borderRadius: theme.radius.md, cursor: "pointer", fontSize: 11, fontWeight: 600, background: theme.fill.secondary, color: theme.text.primary, border: `1px solid ${theme.border.default}`, whiteSpace: "nowrap" as const, flex: "0 0 auto", minHeight: 30 } };
  const btnStyle = (active = false) => ({
    padding: "6px 10px", borderRadius: theme.radius.md, cursor: "pointer", fontSize: 12, fontWeight: 600,
    background: active ? theme.fill.primary : theme.fill.secondary,
    color: active ? theme.text.onPrimary : theme.text.primary,
    border: `1px solid ${theme.border.default}`,
  });

  return (
    <div style={{ height: "100dvh", minHeight: 0, position: "relative", display: "flex", flexDirection: "column", background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.family, overflow: "hidden" }}>
      {/* TOP BAR */}
{/* TOP BAR */}
      <div data-testid="compact-topbar" style={{ height: 38, flex: "0 0 38px", boxSizing: "border-box", display: "flex", flexWrap: "nowrap", alignItems: "center", justifyContent: "space-between", gap: 3, padding: "2px 5px", background: theme.bg.elevated, borderBottom: `1px solid ${theme.border.default}`, fontSize: "clamp(9px, 2.6vw, 13px)", whiteSpace: "nowrap", overflowX: "auto", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "clamp(4px, 1.3vw, 14px)", flexWrap: "nowrap", minWidth: 0 }}>
          <span title={"Or et revenu net par tour : " + goldBreakdownText(game)} onClick={() => setModal("trade")} style={{ cursor: "pointer" }}>🪙<strong>{fmtGold(pCiv.gold)}</strong> <span style={{ color: empireRates.gold < 0 ? theme.text.danger : theme.text.secondary }}>({empireRates.gold >= 0 ? "+" : ""}{fmtGold(empireRates.gold)})</span></span>
          <span title={curTech ? `Recherche : ${curTech.name} (${Math.floor(pCiv.techProgress)}/${effectiveTechCost(game, curTech)})` : "Recherche terminée"}>🔬<strong>{empireRates.sci}</strong></span>
          <button type="button" onClick={() => setModal("army")} title={`Armée / capacité · entretien ${fmtGold(armyInfo.total)} Or/tour · réduction casernes -${Math.round(armyInfo.reduction * 100)} %`} style={{ border: "none", background: "transparent", padding: 0, color: armyColor, font: "inherit", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>⚔{armyInfo.count}/{armyInfo.cap}</button>
          {isInvasion(game) && <span data-testid="invasion-indicator" title={lang === "en" ? "Barbarian Invasions: elite hordes across the map" : "Les Invasions Barbares : hordes d'élite sur toute la carte"} style={{ color: theme.text.danger, fontWeight: 700, whiteSpace: "nowrap" }}>🔥 {lang === "en" ? "Invasions" : "Invasions"} ({game.invasions!.remaining}t)</span>}
          <span title={`${tEra(lang, getCivEra(pCiv))} · ${tText(lang, formatYear(game.turn))}`}>{lang === "en" ? "E" : "É"}{getCivEra(pCiv)} · T{game.turn}{pCiv.raceMod !== 0 ? (pCiv.raceMod > 0 ? " 👑" : " ⚠") : ""}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 3, flex: "0 0 auto" }}>
          {isMpPlaying && pendingIncomingDiplo.length > 0 && (
            <button type="button" data-testid="mp-diplo-badge" onClick={() => setModal("diplo")} style={{ ...compactBtn, fontSize: "clamp(10px, 2.6vw, 12px)", padding: "2px 6px", background: "#b45309", color: "#fff", border: "none" }}>
              📜 {pendingIncomingDiplo.length}
            </button>
          )}
          {isMpPlaying && (
            <button type="button" data-testid="mp-chat-btn" aria-label="Chat du salon" onClick={() => { setMpChatOpen((v) => !v); setMpUnreadChat(0); }} style={{ ...compactBtn, fontSize: "clamp(10px, 2.7vw, 13px)", padding: "2px 6px", position: "relative" }}>
              💬{mpUnreadChat > 0 ? ` ${mpUnreadChat}` : ""}
            </button>
          )}
          <button type="button" aria-label="Menu" onClick={() => setModal(modal === "menu" ? "none" : "menu")} style={{ ...compactBtn, fontSize: "clamp(10px, 2.7vw, 13px)", padding: "2px 5px" }}>☰ Menu</button>
          <button type="button" data-testid="end-turn-btn" aria-label="Terminer le tour" disabled={mpLocked} onClick={requestEndTurn} style={{ ...compactBtn, fontSize: "clamp(10px, 2.7vw, 13px)", padding: "2px 6px", background: mpLocked ? theme.border.strong : pDef.color, color: "#FFFFFF", border: "none", opacity: mpLocked ? 0.6 : 1, cursor: mpLocked ? "not-allowed" : "pointer" }}>
            {mpLocked ? (lang === "en" ? "⏳ Wait" : "⏳ Attente") : (lang === "en" ? "⏭ Turn" : "⏭ Tour")}
          </button>
        </div>
      </div>

      {/* MULTIPLAYER TURN BANNER */}
      {isMpPlaying && mpRoom && (
        <div
          data-testid="mp-turn-banner"
          style={{
            flex: "0 0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            padding: "4px 8px",
            fontSize: "clamp(10px, 2.8vw, 13px)",
            fontWeight: 700,
            background: isMyTurn ? "#157347" : "#334155",
            color: "#ffffff",
            zIndex: 10,
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {isMyTurn
              ? (lang === "en" ? `🟢 Your turn! (${tCiv(lang, mpRoom.myCiv)})` : `🟢 À toi de jouer ! (${tCiv(lang, mpRoom.myCiv)})`)
              : (lang === "en" ? `⏳ ${activeHumanPlayer?.name ?? "..."}'s turn (${mpRoom.activeCiv ? tCiv(lang, mpRoom.activeCiv) : ""})…` : `⏳ Tour de ${activeHumanPlayer?.name ?? "..."} (${mpRoom.activeCiv ? CIVS[mpRoom.activeCiv].name : ""})…`)}
            {!isMyTurn && mpRoom.activeLastActionAt && nowTick - mpRoom.activeLastActionAt >= 3 * 60 * 1000 && (
              <span data-testid="inactive-player" style={{ marginLeft: 6 }}>{lang === "en" ? `⏳ ${activeHumanPlayer?.name ?? ""} is inactive` : `⏳ ${activeHumanPlayer?.name ?? ""} est inactif`}</span>
            )}
            {mpRoom.turnDeadline && (mpRoom.turnLimitSec ?? 0) > 0 && (
              <span data-testid="turn-countdown" style={{ marginLeft: 6 }}>⏱ {Math.max(0, Math.ceil((mpRoom.turnDeadline - nowTick) / 1000))}s</span>
            )}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "0 0 auto" }}>
            {mpRoom.isHost && (
              <button type="button" onClick={openTurnShareExport} style={{ padding: "2px 6px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>
                📨 Partager
              </button>
            )}
            <span style={{ fontSize: 11, opacity: 0.95, fontFamily: theme.font.mono }}>
              {mpRoom.code} · {mpStatus === "connected" ? "🟢" : mpStatus === "connecting" ? "🟡 Reconnexion…" : "🔴"}
            </span>
          </div>
        </div>
      )}

      {/* HOTSEAT TURN BANNER */}
      {isHotseatPlaying && hsRoom && hsActivePlayer && (
        <div
          data-testid="hotseat-turn-banner"
          style={{
            flex: "0 0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            padding: "4px 8px",
            fontSize: "clamp(10px, 2.8vw, 13px)",
            fontWeight: 700,
            background: CIVS[hsActivePlayer.civ].color,
            color: "#ffffff",
            zIndex: 10,
          }}
        >
          <span>👥 Hotseat — {hsActivePlayer.name} ({tCiv(lang, hsActivePlayer.civ)}) · Tour {game.turn}</span>
          <button type="button" data-testid="hs-share-btn" onClick={openTurnShareExport} style={{ padding: "2px 7px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.45)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
            📨 Partager le tour
          </button>
        </div>
      )}

      {/* HOTSEAT PRIVACY SCREEN BETWEEN TURNS */}
      {isHotseatPlaying && hsPrivacyOpen && hsRoom && hsActivePlayer && (
        <div
          data-testid="hotseat-privacy-screen"
          role="dialog"
          aria-modal="true"
          style={{ position: "fixed", inset: 0, zIndex: 70, background: "#0f172a", color: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, textAlign: "center" }}
        >
          <div style={{ width: "100%", maxWidth: 420, padding: 24, borderRadius: 16, background: "#1e293b", border: "2px solid " + CIVS[hsActivePlayer.civ].color, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
            <div style={{ fontSize: 38, marginBottom: 8 }}>🔒</div>
            <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5, color: "#94a3b8", fontWeight: 700, marginBottom: 6 }}>
              Écran de confidentialité · Tour {game.turn}
            </div>
            <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>
              Au tour de <span style={{ color: CIVS[hsActivePlayer.civ].color }}>{hsActivePlayer.name}</span>
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#cbd5e1", lineHeight: 1.5 }}>
              Civilisation : <strong>{tCiv(lang, hsActivePlayer.civ)}</strong>.<br />
              Passez l'appareil à {hsActivePlayer.name} avant de révéler la carte et le brouillard de guerre.
            </p>
            <button
              type="button"
              data-testid="hotseat-reveal-btn"
              onClick={() => setHsPrivacyOpen(false)}
              style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "none", background: CIVS[hsActivePlayer.civ].color, color: "#fff", fontSize: 16, fontWeight: 800, cursor: "pointer", marginBottom: 10 }}
            >
              👁 Appuyer pour révéler votre empire
            </button>
            <button
              type="button"
              onClick={openTurnShareExport}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #475569", background: "transparent", color: "#cbd5e1", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
            >
              📨 Envoyer ce tour à distance (WhatsApp / fichier)
            </button>
          </div>
        </div>
      )}

      {/* TURN SHARE EXPORT MODAL */}
      {shareModalOpen && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, zIndex: 75, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 14 }}>
          <div style={{ width: "100%", maxWidth: 460, background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: "1px solid " + theme.border.strong, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ fontSize: 16 }}>📨 Partager le tour (jeu en décalé)</strong>
              <button type="button" onClick={() => setShareModalOpen(false)} style={compactBtn}>✕</button>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: 12, color: theme.text.secondary }}>
              Envoyez ce code compressé par WhatsApp/SMS ou téléchargez le fichier pour que votre ami reprenne son tour même si vous fermez votre téléphone.
            </p>
            <textarea
              readOnly
              rows={4}
              value={shareExportCode}
              style={{ width: "100%", boxSizing: "border-box", padding: 8, borderRadius: 8, border: "1px solid " + theme.border.default, background: theme.bg.base, color: theme.text.primary, fontFamily: theme.font.mono, fontSize: 10, marginBottom: 10 }}
            />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={copyTurnShareCode} style={{ ...btnStyle(true), flex: 1, background: "#1d5f8a", color: "#fff", border: "none", padding: "9px 12px" }}>📋 Copier le code</button>
              <button type="button" onClick={downloadTurnShareFile} style={{ ...btnStyle(), flex: 1, padding: "9px 12px" }}>⬇ Télécharger (.txt)</button>
            </div>
          </div>
        </div>
      )}

      {/* MULTIPLAYER TOAST NOTICE */}
      {mpNotice && (
        <div data-testid="mp-notice" style={{ position: "absolute", top: isMpPlaying ? 74 : 44, left: "50%", transform: "translateX(-50%)", zIndex: 25, padding: "6px 12px", borderRadius: 99, background: "#0f172a", color: "#fff", fontSize: 12, fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", maxWidth: "90vw", textAlign: "center" }}>
          {mpNotice}
        </div>
      )}

      {/* MULTIPLAYER CHAT OVERLAY */}
      {isMpPlaying && mpRoom && mpChatOpen && (
        <div data-testid="mp-chat-drawer" style={{ position: "absolute", top: 72, right: 8, width: "min(340px, calc(100vw - 16px))", maxHeight: "65vh", zIndex: 30, display: "flex", flexDirection: "column", borderRadius: theme.radius.lg, background: theme.bg.elevated, border: "1px solid " + theme.border.strong, boxShadow: "0 10px 28px rgba(0,0,0,0.28)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", background: theme.bg.subtle, borderBottom: "1px solid " + theme.border.default }}>
            <strong style={{ fontSize: 13 }}>💬 Chat — {mpRoom.code}</strong>
            <button type="button" onClick={() => setMpChatOpen(false)} style={{ ...compactBtn, minHeight: 26, padding: "2px 7px" }}>✕</button>
          </div>
          <div data-testid="mp-chat-messages" style={{ flex: 1, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 6, fontSize: 12, minHeight: 140 }}>
            {mpRoom.chat.map((m) => (
              <div key={m.id} style={{ padding: m.system ? "2px 0" : "5px 8px", borderRadius: 8, background: m.system ? "transparent" : theme.bg.subtle, color: m.system ? theme.text.tertiary : theme.text.primary, fontStyle: m.system ? "italic" : "normal" }}>
                {!m.system && (
                  <strong style={{ color: m.senderCiv ? CIVS[m.senderCiv].color : theme.text.primary }}>{m.senderName} : </strong>
                )}
                {m.text}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, padding: 8, borderTop: "1px solid " + theme.border.default, background: theme.bg.base }}>
            <input
              data-testid="mp-chat-input"
              type="text"
              value={mpChatInput}
              maxLength={400}
              placeholder="Message au salon…"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setMpChatInput(e.currentTarget.value)}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") mpSendChat(); }}
              style={{ flex: 1, padding: "7px 9px", borderRadius: theme.radius.md, border: "1px solid " + theme.border.default, background: theme.bg.elevated, color: theme.text.primary, fontSize: 13 }}
            />
            <button type="button" data-testid="mp-chat-send-btn" onClick={mpSendChat} style={{ padding: "7px 11px", borderRadius: theme.radius.md, border: "none", background: "#1d5f8a", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
              Envoyer
            </button>
          </div>
        </div>
      )}

      {/* DISCOVERY BANNER */}
      {(game.discovery || game.loyaltyAlert || game.borderNotice || !!game.catastrophes?.notices.length) && (
        <div style={{ position: "absolute", top: 42, left: 6, right: 48, zIndex: 12, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6, padding: "5px 8px", borderRadius: theme.radius.md, background: game.loyaltyAlert ? theme.fill.dangerSubtle : theme.bg.elevated, border: `1px solid ${game.loyaltyAlert ? theme.text.danger : theme.border.default}`, fontSize: 11, maxHeight: "22vh", overflowY: "auto" }}>
          <div>
            {game.loyaltyAlert && <div style={{ color: theme.text.danger, fontWeight: 700 }}>{game.loyaltyAlert}</div>}
            {game.borderNotice && <div data-testid="border-notice" style={{ fontWeight: 700 }}>{lang === "en" ? (game.borderNoticeEn ?? game.borderNotice) : game.borderNotice}</div>}
            {game.discovery && <div><strong>{lang === "en" ? (game.discovery.titleEn ?? game.discovery.title) : game.discovery.title}</strong> — {lang === "en" ? (game.discovery.bodyEn ?? game.discovery.body) : game.discovery.body}</div>}
            {(game.catastrophes?.notices ?? []).map((msg, i) => <div key={i} data-testid="catastrophe-notice" style={{ fontWeight: 600 }}>{msg}</div>)}
          </div>
          <button type="button" onClick={() => setGame((p) => p ? { ...p, discovery: null, loyaltyAlert: null, borderNotice: null, borderNoticeEn: null, catastrophes: p.catastrophes ? { ...p.catastrophes, notices: [] } : undefined } : p)} style={compactBtn}>OK</button>
        </div>
      )}

      {/* MAIN MAP VIEWPORT */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", touchAction: "none" }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", display: "block", touchAction: "none", cursor: citizenMode ? "cell" : "grab" }}
          onPointerDown={(e: PointerEvent<HTMLCanvasElement>) => {
            const d = dragRef.current;
            if (d.active && d.pointerId !== e.pointerId && e.pointerType === "touch" && !e.isPrimary) {
              d.moved = true;
              d.multi = true;
              return;
            }
            resetDrag();
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, cx: camRef.current.x, cy: camRef.current.y, moved: false, pointerId: e.pointerId, multi: false };
          }}
          onPointerMove={(e: PointerEvent<HTMLCanvasElement>) => {
            const d = dragRef.current;
            if (!d.active || d.pointerId !== e.pointerId || d.multi) return;
            if (e.pointerType === "mouse" && e.buttons === 0) { resetDrag(); return; }
            const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
            // Un doigt bouge facilement de 6 à 14 px pendant un tap : seuil généreux.
            if (!d.moved && Math.hypot(dx, dy) < 16) return;
            d.moved = true;
            setCam((c) => safeCamera({ ...c, x: d.cx - dx / c.zoom, y: d.cy - dy / c.zoom }));
          }}
          onPointerUp={(e: PointerEvent<HTMLCanvasElement>) => {
            const d = dragRef.current;
            if (!d.active) return;
            if (d.multi) { resetDrag(); return; }
            if (d.pointerId !== e.pointerId) return;
            const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
            const wasMoved = d.moved || Math.hypot(dx, dy) >= 16;
            resetDrag();
            if (!wasMoved) {
              const hex = pickHexAt(e.clientX, e.clientY);
              if (hex) handleHexClick(hex[0], hex[1]);
            }
          }}
          onPointerCancel={() => { resetDrag(); }}
          onWheel={(e: { deltaY: number }) => {
            const factor = e.deltaY < 0 ? 1.12 : 0.89;
            setCam((c) => ({ ...c, zoom: Math.max(0.45, Math.min(2.0, c.zoom * factor)) }));
          }}
        />

        {/* DARK AGE INDICATOR */}
        {isDarkAge(game) && (
          <div data-testid="dark-age-indicator" title="Âge sombre : hordes de barbares plus fréquentes et croissance de toutes les villes divisée par 2" style={{ position: "absolute", top: 124, right: 10, zIndex: 13, pointerEvents: "none", padding: "4px 9px", borderRadius: 99, background: "#29243D", color: "#FFF", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 1px 4px rgba(0,0,0,0.25)" }}>
            🌑 {lang === "en" ? "Dark Age" : "Âge sombre"} ({game.darkAge!.remaining}t)
          </div>
        )}

        {saveMessage?.error && modal === "none" && (
          <div role="alert" style={{ position: "absolute", top: 150, left: 6, right: 6, zIndex: 14, display: "flex", gap: 6, alignItems: "center", padding: "6px 8px", borderRadius: theme.radius.md, background: theme.bg.elevated, color: theme.text.danger, border: "1px solid " + theme.border.strong, fontSize: 12 }}>
            <span style={{ flex: 1 }}>{saveMessage.text}</span>
            <button type="button" onClick={openSaves} style={compactBtn}>💾 Sauvegarde</button>
            <button type="button" aria-label="Masquer l'avertissement de sauvegarde" onClick={() => setSaveMessage(null)} style={compactBtn}>✕</button>
          </div>
        )}

        {/* ZOOM & CENTER CONTROLS */}
        <div style={{ position: "absolute", top: 10, right: 10, display: "flex", flexDirection: "column", gap: 6, pointerEvents: "none" }}>
          <button type="button" onClick={() => setCam((c) => safeCamera({ ...c, zoom: Math.min(2, c.zoom * 1.2) }))} style={{ ...btnStyle(), pointerEvents: "auto" }}>+</button>
          <button type="button" onClick={() => setCam((c) => safeCamera({ ...c, zoom: Math.max(0.45, c.zoom * 0.82) }))} style={{ ...btnStyle(), pointerEvents: "auto" }}>−</button>
          <button type="button" onClick={() => {
            const anchor = game.cities.find((c) => c.owner === game.playerCiv) ?? game.units.find((u) => u.owner === game.playerCiv);
            if (anchor) centerOn(anchor.q, anchor.r, 1.05);
          }} style={{ ...btnStyle(), pointerEvents: "auto" }}>🎯</button>
        </div>

      </div>

      {/* QUICK UNIT SELECTOR — fiable au doigt même si le tap carte est imprécis */}
      <button type="button" aria-label="Liste des unités" onClick={() => setQuickOpen((v) => !v)} style={{ ...compactBtn, position: "absolute", left: 6, top: 44, zIndex: 8, opacity: 0.92, display: game.discovery || game.loyaltyAlert || game.catastrophes?.notices.length ? "none" : "block" }}>
        ⚔ {quickOpen ? "Fermer" : "Unités"}
      </button>
      {quickOpen && <div style={{ position: "absolute", left: 6, right: 6, top: 78, zIndex: 9, display: "flex", alignItems: "center", gap: 6, overflowX: "auto", padding: "6px 10px", borderRadius: theme.radius.md, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, WebkitOverflowScrolling: "touch" }}>
        <button
          type="button"
          onClick={() => {
            const mine = game.units.filter((u) => u.owner === game.playerCiv);
            if (mine.length === 0) return;
            const ready = mine.filter((u) => u.moves > 0);
            const pool = ready.length > 0 ? ready : mine;
            const cur = pool.findIndex((u) => u.id === selUnitId);
            const next = pool[(cur + 1) % pool.length];
            setSelUnitId(next.id);
            setSelCityId(null);
            setCitizenMode(false);
            centerOn(next.q, next.r, cam.zoom);
          }}
          style={{ ...btnStyle(false), flex: "0 0 auto", minHeight: 40, padding: "8px 12px" }}
        >
          ⏭ Unité suivante
        </button>
        {game.units.filter((u) => u.owner === game.playerCiv).map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => {
              setSelUnitId(u.id);
              setSelCityId(null);
              setCitizenMode(false);
              centerOn(u.q, u.r, cam.zoom);
            }}
            style={{ ...btnStyle(u.id === selUnitId), flex: "0 0 auto", minHeight: 40, padding: "8px 10px", opacity: u.moves > 0 ? 1 : 0.65 }}
          >
            {UNITS[u.type].icon} {UNITS[u.type].name.replace(" ★", "")}{u.fortified ? " 🛡" : u.moves > 0 ? "" : " ✓"}
          </button>
        ))}
        {game.cities.filter((c) => c.owner === game.playerCiv).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelCityId(c.id);
              setSelUnitId(null);
              centerOn(c.q, c.r, cam.zoom);
            }}
            style={{ ...btnStyle(c.id === selCityId), flex: "0 0 auto", minHeight: 40, padding: "8px 10px" }}
          >
            {c.isCapital ? "★ " : "🏘 "}{c.name}
          </button>
        ))}
        {selUnit && selUnit.type === "settler" && (
          <button
            type="button"
            onClick={doFoundCity}
            disabled={mpLocked || !canFoundAt(game, selUnit.q, selUnit.r)}
            style={{ ...btnStyle(true), flex: "0 0 auto", minHeight: 40, background: pDef.color, color: "#FFF", border: "none", padding: "8px 12px" }}
          >
            🏛 Fonder une ville
          </button>
        )}
      </div>}

      {/* BOTTOM CONTEXT PANEL (UNIT OR CITY) */}
      {(selUnit || selCity || selTilePos) && (
        <div data-testid="context-bar" style={{ position: "absolute", left: 6, right: 6, bottom: 6, zIndex: 11, maxWidth: selCity && cityOpen && !citizenMode ? 820 : 680, margin: "0 auto", boxSizing: "border-box", maxHeight: selCity && cityOpen && !citizenMode ? "72vh" : unitDetails ? "40vh" : "25vh", overflowY: "auto", padding: selCity && cityOpen && !citizenMode ? 10 : "5px 7px", borderRadius: theme.radius.lg, background: theme.bg.elevated, border: `1px solid ${theme.border.default}`, fontSize: 12 }}>
          {selUnit && selTile && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                <strong style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {UNITS[selUnit.type].icon} {selUnit.type === "great_person" && selUnit.greatPersonId ? GREAT_PEOPLE[selUnit.greatPersonId].name : UNITS[selUnit.type].name}
                  {(selUnit.mergedGreatPeople ?? []).length > 0 ? " 🌟 " + (selUnit.mergedGreatPeople ?? []).map((id) => GREAT_PEOPLE[id].name).join(", ") : ""}
                  <span style={{ fontWeight: 400, color: theme.text.secondary }}> · {selUnit.owner !== game.playerCiv ? factionName(selUnit.owner) + " · " : ""}PV {selUnit.hp}/{selUnit.maxHp} · M {fmtMovePair(selUnit)}</span>
                </strong>
                <button type="button" onClick={() => setUnitDetails((v) => !v)} style={compactBtn}>{unitDetails ? "Réduire" : "Détails"}</button>
                <button type="button" aria-label="Désélectionner" onClick={() => { setSelUnitId(null); setUnitDetails(false); }} style={compactBtn}>✕</button>
              </div>

              {selUnit.owner === game.playerCiv && (
                <div style={{ display: "flex", gap: 4, overflowX: "auto", alignItems: "center", paddingBottom: 1 }}>
                  {selUnit.type === "settler" && (
                    <button type="button" onClick={doFoundCity} disabled={mpLocked || !canFoundAt(game, selUnit.q, selUnit.r)} style={{ ...compactBtn, background: pDef.color, color: "#FFF", border: "none" }}>🏛 Fonder une ville</button>
                  )}
                  {!selUnit.fortified && (
                    <button type="button" aria-pressed={moveHint} onClick={() => { setUnitDetails(false); setMoveHint((v) => !v); }} style={{ ...compactBtn, ...(moveHint ? { background: theme.fill.primary, color: theme.text.onPrimary } : {}) }}>{lang === "en" ? "➜ Move" : "➜ Déplacer"}</button>
                  )}
                  {!!selUnit.plannedPath?.length && (
                    <button type="button" onClick={() => setGame((prev) => prev ? { ...prev, units: prev.units.map((u) => {
                      if (u.id !== selUnit.id) return u;
                      const copy = { ...u }; clearPlannedPath(copy); return copy;
                    }) } : prev)} style={compactBtn}>{lang === "en" ? "✖ Cancel Path" : "✖ Annuler trajet"}</button>
                  )}
                  {selUnit.type === "great_person" && selUnit.greatPersonId && (
                    <>
                      {game.cities.filter((c) => c.owner === game.playerCiv && hexDist(c.q, c.r, selUnit.q, selUnit.r) <= 1).map((c) => (
                        <button key={c.id} type="button" onClick={() => doFusion(selUnit.id, "city", c.id)} style={{ ...compactBtn, background: theme.fill.primary, color: theme.text.onPrimary }}>{lang === "en" ? `✨ Merge with ${c.name}` : `✨ Fusionner avec ${c.name}`}</button>
                      ))}
                      {GREAT_PEOPLE[selUnit.greatPersonId].canMergeArmy && game.units.filter((a) => a.owner === game.playerCiv && isMilitary(a) && hexDist(a.q, a.r, selUnit.q, selUnit.r) <= 1).map((a) => (
                        <button key={a.id} type="button" onClick={() => doFusion(selUnit.id, "army", a.id)} style={{ ...compactBtn, background: theme.fill.primary, color: theme.text.onPrimary }}>⚔ Fusionner avec {tUnit(lang, a.type)}</button>
                      ))}
                    </>
                  )}
                  {isMilitary(selUnit) && game.units.filter((gp) => gp.owner === game.playerCiv && gp.type === "great_person" && gp.greatPersonId && GREAT_PEOPLE[gp.greatPersonId].canMergeArmy && hexDist(gp.q, gp.r, selUnit.q, selUnit.r) <= 1).map((gp) => (
                    <button key={gp.id} type="button" onClick={() => doFusion(gp.id, "army", selUnit.id)} style={compactBtn}>⚔ Fusionner {tGreatPerson(lang, gp.greatPersonId!)}</button>
                  ))}
                  {game.cities.filter((c) => c.owner === game.playerCiv && c.q === selUnit.q && c.r === selUnit.r).map((c) => (
                    <button key={c.id} type="button" data-testid="unit-open-city-btn" onClick={() => openCity(c)} style={{ ...compactBtn, background: theme.fill.accentSubtle, fontWeight: 700 }}>{lang === "en" ? `🏛 Open ${c.name}` : `🏛 Ouvrir ${c.name}`}</button>
                  ))}
                  {!UNITS[selUnit.type].civil && !selUnit.fortified && selUnit.moves > 0 && (
                    <button type="button" onClick={doFortifyUnit} style={compactBtn}>{t(lang, "fortify")}</button>
                  )}
                  {selUnit.fortified && <button type="button" onClick={doReactivateUnit} style={compactBtn}>▶ Réactiver</button>}
                  {!selUnit.exploring && (
                    <button type="button" data-testid="explore-btn" onClick={() => setGame((prev) => prev && selUnit ? startExploration(prev, selUnit.id) : prev)} style={compactBtn}>{lang === "en" ? "🧭 Explore" : "🧭 Explorer"}</button>
                  )}
                  {selUnit.exploring && (
                    <button type="button" data-testid="stop-explore-btn" onClick={() => setGame((prev) => prev && selUnit ? cancelExploration(prev, selUnit.id) : prev)} style={compactBtn}>{lang === "en" ? "Stop exploring" : "Arrêter l'exploration"}</button>
                  )}
                  {!selUnit.fortified && selUnit.moves > 0 && !selUnit.skipped && (
                    <button type="button" onClick={doSkipUnit} style={compactBtn}>{lang === "en" ? "⏭ Skip" : "⏭ Passer"}</button>
                  )}
                  {(() => {
                    const upgId = getUpgradeTarget(selUnit, pCiv);
                    if (!upgId || selUnit.moves <= 0 || selTile.owner !== game.playerCiv) return null;
                    const gCost = Math.max(20, (UNITS[upgId].cost - UNITS[selUnit.type].cost) * 3 + 15);
                    return <button type="button" disabled={pCiv.gold < gCost} onClick={doUpgradeUnit} style={compactBtn}>{lang === "en" ? `⬆ Upgrade to ${tUnit(lang, upgId)} (${gCost} Gold)` : `⬆ Améliorer en ${tUnit(lang, upgId)} (${gCost} Or)`}</button>;
                  })()}
                  {selUnit.hp < selUnit.maxHp && selUnit.moves > 0 && !selUnit.fortified && (
                    <button type="button" onClick={doHealUnit} style={compactBtn}>{lang === "en" ? `💚 Heal (+${healAmount(selUnit, game)} HP)` : `💚 Soigner (+${healAmount(selUnit, game)} PV)`}</button>
                  )}
                  {selUnit.type === "worker" && selUnit.moves > 0 && isCityTile(game, selUnit.q, selUnit.r) && (
                    <span data-testid="worker-city-blocked" style={{ fontSize: 11, color: theme.text.secondary, padding: "4px 6px" }}>
                      {lang === "en" ? "🏙 Cannot build improvements on a city tile." : "🏙 Construction d'aménagement impossible sur une ville."}
                    </span>
                  )}
                  {(selUnit.type === "worker" || selUnit.type === "settler") && selUnit.owner === game.playerCiv && game.tiles[idx(selUnit.q, selUnit.r)]?.naturalWonder && (
                    <span data-testid="natural-wonder-blocked" style={{ fontSize: 11, color: theme.text.secondary, padding: "4px 6px" }}>
                      {lang === "en" ? "✨ Natural wonder: cannot build improvements or found a city here." : "✨ Merveille naturelle : impossible d'y construire un aménagement ou d'y fonder une ville."}
                    </span>
                  )}
                  {selUnit.type === "worker" && selUnit.moves > 0 && !isCityTile(game, selUnit.q, selUnit.r) && (
                    Object.values(IMPROVEMENTS)
                      .filter((im) => canWorkerBuildImp(game, selUnit, im.id))
                      .map((im) => {
                        const resMatch = im.id !== "road" && selTile.res && RESOURCES[selTile.res].imp === im.id
                          ? (lang === "en" ? ` on ${tRes(lang, selTile.res)}` : ` sur ${tRes(lang, selTile.res)}`)
                          : "";
                        const gain = tText(lang, previewImpGain(selTile, im.id, pCiv));
                        return (
                          <button key={im.id} type="button" onClick={() => doBuildImp(im.id)} style={btnStyle()}>
                            {im.icon} {tImp(lang, im.id)}{resMatch} ({gain})
                          </button>
                        );
                      })
                  )}
                </div>
              )}

              {!!selUnit.plannedPath?.length && selUnit.owner === game.playerCiv && (
                <div data-testid="planned-path-info" style={{ marginTop: 3, fontSize: 11, color: theme.text.secondary }}>
                  ➜ Trajet programmé : {selUnit.plannedPath.length} case{selUnit.plannedPath.length > 1 ? "s" : ""} · environ {plannedTurns(game, selUnit)} tour{plannedTurns(game, selUnit) > 1 ? "s" : ""}
                </div>
              )}
              {moveHint && selUnit.owner === game.playerCiv && (
                <div onClick={() => setMoveHint(false)} style={{ marginTop: 3, fontSize: 11, color: theme.text.accent }}>Touchez une case surlignée en jaune, une case connue plus lointaine pour programmer un trajet, ou une ville alliée pour y entrer{isMilitary(selUnit) ? ", ou une cible en rouge pour attaquer" : ""}.</div>
              )}
              {selUnit.type === "great_person" && selUnit.greatPersonId && (
                <div style={{ marginTop: 3, fontSize: 11, color: theme.text.secondary }}>
                  Ville : {greatPersonText(selUnit.greatPersonId)}
                  {GREAT_PEOPLE[selUnit.greatPersonId].canMergeArmy ? " · Armée : " + armyBonusText(selUnit.greatPersonId) : ""}
                  {" · Approchez-vous d'une ville alliée" + (GREAT_PEOPLE[selUnit.greatPersonId].canMergeArmy ? " ou d'une armée alliée" : "") + " pour fusionner."}
                </div>
              )}
              {selUnit.owner === game.playerCiv && (
                <div data-testid="unit-upkeep" style={{ fontSize: 11, color: theme.text.secondary, marginBottom: 3 }}>
                  🪙 Entretien : {fmtGold((isMilitary(selUnit) ? armyInfo.units : armyInfo.civilians).find((x) => x.unit.id === selUnit.id)?.cost ?? 0)} Or/tour
                  {isMilitary(selUnit) ? " · base 1 Or" + (armyInfo.units.findIndex((x) => x.unit.id === selUnit.id) >= armyInfo.cap ? " · ×" + armyInfo.multiplier + " hors cap" : " · dans le cap") + (armyInfo.reduction > 0 ? " · casernes -" + Math.round(armyInfo.reduction * 100) + " %" : "") : " · civil hors cap militaire"}
                </div>
              )}
              {isMilitary(selUnit) && selUnit.owner === game.playerCiv && (selUnit.loyalty ?? 100) < 100 && (
                <div style={{ marginTop: 3, fontSize: 11, color: theme.text.danger, fontWeight: 700 }}>⚠ Loyauté {selUnit.loyalty ?? 100} % — risque de rébellion à 0 %</div>
              )}

              {unitDetails && (
                <div style={{ marginTop: 5, fontSize: 11, color: theme.text.secondary, lineHeight: 1.5 }}>
                  <div>ATT {unitStats(selUnit, game).atk} · DÉF {unitStats(selUnit, game).def} · Portée {unitRange(selUnit, game)}{selUnit.charges !== undefined ? " · Charges " + selUnit.charges : ""}{selUnit.fortified ? " · 🛡 Fortifiée (+2 DÉF)" : ""}</div>
                  {isMilitary(selUnit) && selUnit.owner === game.playerCiv && <div>Loyauté {selUnit.loyalty ?? 100} % · Entretien {fmtGold(armyInfo.units.find((x) => x.unit.id === selUnit.id)?.cost ?? 0)} Or/tour (base 1 Or/tour)</div>}
                  {!isMilitary(selUnit) && selUnit.owner === game.playerCiv && <div>Entretien {fmtGold(armyInfo.civilians.find((x) => x.unit.id === selUnit.id)?.cost ?? 0)} Or/tour (base 1 Or/tour)</div>}
                  {(selUnit.mergedGreatPeople ?? []).map((id) => <div key={id}>🌟 {tGreatPerson(lang, id)} : {armyBonusText(id)}</div>)}
                  <div>
                    Case : {tTerrain(lang, selTile.terrain)}
                    {TERRAINS[selTile.terrain].water && !UNITS[selUnit.type].naval ? " · ⛵ Unité embarquée" : ""}
                    {UNITS[selUnit.type].naval && neighbors(selUnit.q, selUnit.r).some(([nq, nr]) => isAtlantis(nq, nr, game) && !!game.tiles[idx(nq, nr)].poi) ? (lang === "en" ? " · ✨ Tap an adjacent Atlantis tile to explore it" : " · ✨ Touchez une case voisine de l'Atlantide pour l'explorer") : ""}
                    {selTile.res && (() => {
                      const rd = RESOURCES[selTile.res!];
                      const ok = selTile.imp === rd.imp;
                      return ` · ${rd.icon} ${rd.name} (${ok ? `${tImp(lang, rd.imp)} ✓ : ${formatYieldTuple(rd.full, rd.stratAtk)}` : `brut ${formatYieldTuple(rd.raw)}, ${tImp(lang, rd.imp)} → ${formatYieldTuple(rd.full, rd.stratAtk)}`})`;
                    })()}
                    {selTile.imp ? ` · [${tImp(lang, selTile.imp)}]` : ""}
                    {selTile.road ? " · [🛣 Route]" : ""}
                  </div>
                  {(() => {
                    const xp = unitXpBonus(selUnit);
                    const nextStr = xp.nextXp !== null ? `/${xp.nextXp}` : (lang === "en" ? " (MAX)" : " (MAX)");
                  const atkStr = xp.atk > 0 ? (lang === "en" ? ` · +${xp.atk} ATK` : ` · +${xp.atk} ATT`) : "";
                  const rankStr = xp.stars > 0 ? ` · ${"★".repeat(xp.stars)} ${tUnitTitle(lang, xp.title)} (+${xp.atk} ${lang === "en" ? "ATK" : "ATT"}, +${xp.def} ${lang === "en" ? "DEF" : "DÉF"}, +${xp.hp} ${lang === "en" ? "HP" : "PV"})` : "";
                  const discStr = isDiscoverer(selUnit) ? (lang === "en" ? " · 🧭 Discoverer (+1 MOV, +1 vision)" : " · 🧭 Découvreur (+1 MOUV, +1 vision)") : "";
                  return <div>XP : <strong>{xp.xp}{nextStr}</strong>{xp.stars === 0 ? atkStr : ""}{rankStr} · {selUnit.kills ?? 0} {lang === "en" ? "win(s)" : "victoire(s)"} · {selUnit.ruinsFound ?? 0} {lang === "en" ? "ruin(s)" : "ruine(s)"}{discStr}</div>;
                  })()}
                </div>
              )}
            </div>
          )}

          {selCity && (() => {
            const ownerCiv = game.civs[selCity.owner];
            const y = cityYields(selCity, game.tiles, ownerCiv);
            const mine = selCity.owner === game.playerCiv;
            const hygiene = cityHygiene(selCity);
            const penalty = hygienePenalty(selCity);
            const normalGrowth = cityGrowth(selCity, y.food, pCiv);
            const growth = worldCityGrowth(game, selCity, y.food, pCiv);
            const needFood = growthNeed(game, selCity.pop);
            let turnsToGrow: number | null = growth > 0 ? Math.max(1, Math.ceil((needFood - selCity.food) / growth)) : null;
            if (isDarkAge(game) && normalGrowth > 0) {
              const darkTurns = game.darkAge!.remaining;
              const missing = needFood - selCity.food;
              if (missing > growth * darkTurns) {
                turnsToGrow = darkTurns + Math.max(1, Math.ceil((missing - growth * darkTurns) / normalGrowth));
              }
            }
            const cityResTiles = selCity.ownedTiles.map((ti) => game.tiles[ti]).filter((t) => t.res);
            const nearby = game.units.filter((gp) => mine && gp.owner === game.playerCiv && gp.type === "great_person" && hexDist(gp.q, gp.r, selCity.q, selCity.r) <= 1);
            const close = () => { setSelCityId(null); setCityOpen(false); setCitizenMode(false); };
            if (!cityOpen || citizenMode) {
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 5, overflowX: "auto", whiteSpace: "nowrap" }}>
                  <strong style={{ flex: "0 0 auto" }}>{selCity.isCapital ? "★ " : "🏛 "}{selCity.name} <span style={{ fontWeight: 400, color: theme.text.secondary }}>· Pop {selCity.pop}</span></strong>
                  <span data-testid="city-loyalty" style={{ flex: "0 0 auto", fontWeight: 600, color: !selCity.isCapital && !hasFortifiedGarrison(game, selCity) ? theme.text.warning : theme.text.success }}>{cityLoyaltyText(game, selCity)}</span>
                  {isDarkAge(game) && <span style={{ flex: "0 0 auto", color: theme.text.warning, fontWeight: 700 }}>🌑 Croissance ÷2</span>}
                  <span style={{ color: penalty > 0 ? theme.text.warning : theme.text.secondary }}>🧼{hygiene}/{selCity.pop}{penalty >= 1 ? " · Bloquée (-100 %)" : penalty > 0 ? " · -" + Math.round(penalty * 100) + " %" : ""}</span>
                  {citizenMode ? (
                    <button type="button" onClick={() => { setCitizenMode(false); setCityOpen(true); setCityTab("citizens"); }} style={compactBtn}>{lang === "en" ? "✓ Done Citizens" : "✓ Terminer citoyens"}</button>
                  ) : (
                    <button type="button" data-testid="open-city-btn" onClick={() => { setCityOpen(true); setCityTab("production"); }} style={{ ...compactBtn, background: theme.fill.primary, color: theme.text.onPrimary }}>{lang === "en" ? "🏛 Open City" : "🏛 Ouvrir ville"}</button>
                  )}
                  {mine && game.units.filter((u) => u.owner === game.playerCiv && u.q === selCity.q && u.r === selCity.r).map((gu) => (
                    <button key={gu.id} type="button" data-testid={"select-garrison-" + gu.type} onClick={() => { setSelUnitId(gu.id); setSelCityId(null); setCityOpen(false); setCitizenMode(false); }} style={compactBtn}>
                      {UNITS[gu.type].icon} {lang === "en" ? `Select ${tUnit(lang, gu.type)}` : `Sélectionner ${UNITS[gu.type].name}`}
                    </button>
                  ))}
                  {nearby.map((gp) => <button key={gp.id} type="button" onClick={() => doFusion(gp.id, "city", selCity.id)} style={compactBtn}>✨ Fusionner {tGreatPerson(lang, gp.greatPersonId!)}</button>)}
                  <button type="button" aria-label="Désélectionner la ville" onClick={close} style={{ ...compactBtn, marginLeft: "auto" }}>✕</button>
                </div>
              );
            }
            return (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 5 }}>
                  <strong style={{ fontSize: 15 }}>{selCity.isCapital ? "★ " : ""}{selCity.name} <span style={{ fontSize: 12, fontWeight: 400, color: theme.text.secondary }}>· {tCiv(lang, selCity.owner)} · Pop {selCity.pop} · PV {selCity.hp}/{selCity.maxHp}</span></strong>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {mine && game.units.filter((u) => u.owner === game.playerCiv && u.q === selCity.q && u.r === selCity.r).map((gu) => (
                      <button key={gu.id} type="button" data-testid={"select-garrison-open-" + gu.type} onClick={() => { setSelUnitId(gu.id); setSelCityId(null); setCityOpen(false); setCitizenMode(false); }} style={{ ...compactBtn, background: theme.fill.accentSubtle, fontWeight: 700 }}>
                        {UNITS[gu.type].icon} {lang === "en" ? `Select ${tUnit(lang, gu.type)}` : `Sélectionner ${UNITS[gu.type].name}`}
                      </button>
                    ))}
                    <button type="button" onClick={() => setCityOpen(false)} style={compactBtn}>{lang === "en" ? "Minimize" : "Réduire"}</button>
                    <button type="button" aria-label={lang === "en" ? "Close city" : "Fermer la ville"} onClick={close} style={compactBtn}>✕</button>
                  </div>
                </div>
                                {mine && (
                  <div data-testid="mayor-panel" style={{ margin: "8px 0", padding: 8, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
                    {!selCity.mayor?.goals?.length ? (
                      <>
                        <button type="button" data-testid="appoint-mayor-btn" onClick={() => setMayorDraft([])} style={{ ...compactBtn, fontWeight: 700 }}>
                          {lang === "en" ? "🎩 Appoint a Mayor" : "🎩 Nommer un maire"}
                        </button>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                          {([
                            ["growth", lang === "en" ? "Growth" : "Croissance"],
                            ["production", "Production"],
                            ["science", "Science"],
                            ["gold", lang === "en" ? "Gold" : "Or"],
                            ["defense", lang === "en" ? "Defense" : "Défense"],
                            ["hygiene", lang === "en" ? "Hygiene & loyalty" : "Hygiène & loyauté"],
                          ] as const).map(([id, label]) => {
                            const on = mayorDraft.includes(id);
                            return (
                              <button key={id} type="button" data-testid={"mayor-goal-" + id} onClick={() => setMayorDraft((prev) => on ? prev.filter((x) => x !== id) : prev.length >= 2 ? prev : [...prev, id])}
                                style={{ ...compactBtn, fontWeight: on ? 700 : 500, borderColor: on ? theme.text.accent : theme.border.default }}>
                                {on ? "✓ " : ""}{label}
                              </button>
                            );
                          })}
                        </div>
                        <button type="button" data-testid="confirm-mayor-btn" disabled={mayorDraft.length < 1} onClick={() => setGame((prev) => prev ? appointMayor(prev, selCity.id, mayorDraft as never) : prev)}
                          style={{ ...compactBtn, marginTop: 6, opacity: mayorDraft.length < 1 ? 0.5 : 1 }}>
                          {lang === "en" ? "Confirm mayor" : "Confirmer le maire"}
                        </button>
                      </>
                    ) : (
                      <div>
                        <div data-testid="mayor-active">🎩 {lang === "en" ? "Mayor" : "Maire"} : {selCity.mayor.goals.map((goal) => (lang === "en" ? { growth: "Growth", production: "Production", science: "Science", gold: "Gold", defense: "Defense", hygiene: "Hygiene & loyalty" } : { growth: "Croissance", production: "Production", science: "Science", gold: "Or", defense: "Défense", hygiene: "Hygiène & loyauté" })[goal]).join(", ")}</div>
                        <label data-testid="mayor-manage-buildings" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontWeight: 600 }}>
                          <input type="checkbox" checked={selCity.mayor.manageBuildings !== false} onChange={(e) => setGame((prev) => prev ? setMayorBuildings(prev, selCity.id, e.target.checked) : prev)} />
                          {lang === "en" ? "🏗 The mayor manages construction" : "🏗 Le maire gère les constructions"}
                        </label>
                        <div data-testid="mayor-building" style={{ marginTop: 4 }}>
                          {selCity.prod
                            ? (lang === "en" ? "Building: " : "En construction : ") + (selCity.prod.kind === "bldg" ? (BUILDINGS[selCity.prod.id]?.name ?? selCity.prod.id) : selCity.prod.kind === "unit" ? (UNITS[selCity.prod.id]?.name ?? selCity.prod.id) : selCity.prod.id)
                            : (lang === "en" ? "No construction" : "Aucune construction")}
                        </div>
                        <button type="button" data-testid="dismiss-mayor-btn" onClick={() => { setMayorDraft([]); setGame((prev) => prev ? dismissMayor(prev, selCity.id) : prev); }} style={{ ...compactBtn, marginTop: 6, fontWeight: 700 }}>
                          {lang === "en" ? "Take back control" : "Reprendre la main"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div style={{ fontSize: 12, marginBottom: 4 }}>🌾+{y.food} · ⚒+{y.prod} · 🪙+{y.gold} · 🔬+{y.sci} · 🛡{y.def}{selCity.isCapital ? " · 🏛 Palais : +" + PALACE_GOLD + " Or inclus" : ""}</div>
                <div data-testid="city-loyalty" style={{ fontSize: 12, marginBottom: 5, fontWeight: 600, color: !selCity.isCapital && !hasFortifiedGarrison(game, selCity) ? theme.text.warning : theme.text.success }}>
                  {selCity.catastrophe && <div data-testid="city-catastrophe" style={{ color: theme.text.danger }}>⚠ {CATASTROPHE_MAP[selCity.catastrophe.id]?.title ?? "Catastrophe"} : {[selCity.catastrophe.food ? "-" + selCity.catastrophe.food + " Nourr" : "", selCity.catastrophe.prod ? "-" + selCity.catastrophe.prod + " Prod" : "", selCity.catastrophe.gold ? "-" + selCity.catastrophe.gold + " Or" : ""].filter(Boolean).join(", ")} · encore {selCity.catastrophe.remaining} tour(s)</div>}
                  {cityLoyaltyText(game, selCity)}
                  <span style={{ fontWeight: 400, color: theme.text.secondary }}> · Entretien des bâtiments : -{cityBuildingUpkeep(selCity, game)} Or/t</span>
                </div>
                <div style={{ fontSize: 12, marginBottom: 6, color: penalty > 0 ? theme.text.danger : theme.text.primary }}>
                  <strong>🧼 Hygiène : {hygiene} / Pop {selCity.pop}</strong>
                  {" · "}🌱 {fmtGold(selCity.food)}/{needFood} Nourr (+{fmtGold(growth)}/t){penalty >= 1 ? " · Pop suivante : ∞ (Bloquée)" : turnsToGrow ? ` · Pop suivante : ${turnsToGrow} tour${turnsToGrow > 1 ? "s" : ""}` : " · Stagnation"}
                  {isDarkAge(game) && <div data-testid="dark-age-city" style={{ fontWeight: 700, color: theme.text.warning, marginTop: 3 }}>🌑 Âge sombre : croissance divisée par 2 ({fmtGold(normalGrowth)} → {fmtGold(growth)} Nourr/t), encore {game.darkAge!.remaining} tour{game.darkAge!.remaining > 1 ? "s" : ""}.</div>}
                  <div data-testid="city-hygiene" style={{ fontWeight: penalty > 0 ? 700 : 400 }}>{hygieneLabel(selCity)}{penalty > 0 ? " — construisez un bâtiment d'hygiène ou fusionnez un Illustre qui en apporte." : ""}</div>
                </div>
                {nearby.map((gp) => (
                  <div key={gp.id} style={{ display: "flex", flexWrap: "wrap", gap: 5, alignItems: "center", marginBottom: 5, fontSize: 11 }}>
                    <span>🌟 {tGreatPerson(lang, gp.greatPersonId!)} ({greatPersonText(gp.greatPersonId!)})</span>
                    <button type="button" onClick={() => doFusion(gp.id, "city", selCity.id)} style={compactBtn}>✨ Fusionner avec {selCity.name}</button>
                  </div>
                ))}
                <div role="tablist" style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                  {([["production", "⚒ Production"], ["built", "🏗 Construits"], ["citizens", "👥 Citoyens"]] as const).map(([id, label]) => (
                    <button key={id} type="button" role="tab" aria-selected={cityTab === id} onClick={() => setCityTab(id)} style={{ ...btnStyle(cityTab === id), flex: 1, padding: "5px 3px" }}>{lang === "en" ? (id === "citizens" ? "👥 Citizens" : id === "built" ? "🏗 Built" : label) : label}</button>
                  ))}
                </div>

                {cityTab === "production" && (
                  <div>
                    <div style={{ fontSize: 12, marginBottom: 6, color: selCity.prod ? theme.text.accent : theme.text.warning }}>
                      {selCity.prod ? `En cours : ${productionName(selCity.prod)} (${fmtGold(selCity.prod.progress)}/${selCity.prod.cost} · ${Math.max(1, Math.ceil((selCity.prod.cost - selCity.prod.progress) / Math.max(1, cityProduction(selCity, y.prod))))} tours)${selCity.prod.kind === "project" ? " · se répète automatiquement" : ""}` : "Production : Aucune"}
                    </div>
                    {mine &&               <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Recruter des unités</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {Object.values(UNITS)
                      .filter((u) => u.id !== "barb_warrior" && u.id !== "barb_warlord" && u.id !== "barb_raider" && u.id !== "great_person" && (!u.civ || u.civ === game.playerCiv) && (!u.tech || pCiv.techs.includes(u.tech)) && (!u.naval || isCityCoastal(selCity, game.tiles)))
                      .map((u) => {
                        const cost = effectiveProdCost("unit", u.id, pCiv);
                        const turns = Math.max(1, Math.ceil(cost / Math.max(1, y.prod)));
                        const blockedSettler = u.id === "settler" && selCity.pop < 2;
                        return (
                          <div key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, fontSize: 12 }}>
                            <div>
                              <strong>{u.icon} {u.name}</strong> <span style={{ color: theme.text.secondary }}>ATT {u.atk} DÉF {u.def} PV {u.hp} M {u.mov}{u.range > 1 ? ` P ${u.range}` : ""}</span>
                              <div style={{ fontSize: 11, color: theme.text.tertiary }}>{u.special} · Entretien : {u.civil ? "1 Or/tour (hors cap militaire)" : "1 Or/tour de base · ×2 hors cap · ×5 si armée > cap +50 %"}</div>
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              <button type="button" disabled={blockedSettler} onClick={() => setCityProd("unit", u.id, false)} style={compactBtn}>⚙ {cost} · {turns}t</button>
                              <button type="button" disabled={blockedSettler || pCiv.gold < cost * 3} onClick={() => setCityProd("unit", u.id, true)} style={btnStyle()}>🪙 {cost * 3}</button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Bâtiments & Merveilles (Ère {getCivEra(pCiv)}) · coûts +{Math.round((buildingCostFactor(pCiv) - 1) * 100)} % selon l'ère, le temps et le nombre de villes</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {Object.values(BUILDINGS)
                      .filter((b) => {
                        if (selCity.buildings.includes(b.id)) return false;
                        if (b.civ && b.civ !== game.playerCiv) return false;
                        if (b.tech && !pCiv.techs.includes(b.tech)) return false;
                        if (b.coastal && b.wonder && !isCityCoastal(selCity, game.tiles)) return false;
                        if (b.v11 && (b.era ?? 1) > getCivEra(pCiv)) return false;
                        if (b.level === 3 && b.requiresBldg && !selCity.buildings.includes(b.requiresBldg)) return false;
                        if (b.wonder === "victory") return canBuildVictoryWonder(game, game.playerCiv, b.id, selCity.id);
                        if (b.wonder === "world" && (game.worldWondersBuilt[b.id] || (b.era ?? 1) > getCivEra(pCiv))) return false;
                        if (b.wonder === "national") {
                          const alreadyBuilt = game.cities.some((c) => c.owner === game.playerCiv && c.buildings.includes(b.id));
                          if (alreadyBuilt) return false;
                          return b.era === getCivEra(pCiv);
                        }
                        return true;
                      })
                      .sort((a, b) => Number(!!buildingRequirementIssue(selCity, a, game.tiles, pCiv)) - Number(!!buildingRequirementIssue(selCity, b, game.tiles, pCiv)))
                      .map((b) => {
                        const cost = effectiveProdCost("bldg", b.id, pCiv, selCity);
                        const marble = selCity.buildings.includes("marble_workshop") ? 1.25 : 1;
                        const turns = Math.max(1, Math.ceil(cost / Math.max(1, y.prod * marble)));
                        const discounted = pCiv.firstTechDiscounts.includes(b.id);
                        const issue = buildingRequirementIssue(selCity, b, game.tiles, pCiv);
                        const condition = buildingCondition(b);
                        const levelInfo = buildingLevelInfo(selCity, b);
                        return (
                          <div key={b.id} data-building={b.id} data-locked={issue ? "true" : "false"} style={{ flexWrap: "wrap", opacity: issue ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "5px 8px", borderRadius: 6, background: b.wonder ? theme.fill.accentSubtle : theme.bg.subtle, fontSize: 12 }}>
                            <div>
                              <strong>{b.icon} {b.name}</strong>{" "}
                              {discounted && <span style={{ fontSize: 10, padding: "1px 5px", borderRadius: 99, background: theme.fill.successSubtle, color: theme.text.success, fontWeight: 700 }}>-50% (1er !)</span>}
                              {b.wonder === "national" && <span style={{ fontSize: 10, padding: "1px 5px", borderRadius: 99, background: theme.fill.warningSubtle, color: theme.text.warning, fontWeight: 700 }}>Ère {b.era} uniquement</span>}
                              {b.wonder === "world" && <span style={{ fontSize: 10, padding: "1px 5px", borderRadius: 99, background: theme.fill.secondary, color: theme.text.primary, fontWeight: 700 }}>Unique mondial</span>}
                              <div data-testid="building-upkeep" style={{ fontSize: 11, fontWeight: 600, color: buildingUpkeep(b) > 0 ? theme.text.warning : theme.text.secondary }}>🪙 {upkeepLabel(b)}</div>
                              {condition && <div data-testid="building-condition" style={{ fontSize: 11, color: cityMeetsBuildingCondition(selCity, b, game.tiles) ? theme.text.success : theme.text.warning }}>{cityMeetsBuildingCondition(selCity, b, game.tiles) ? "✓" : "🔒"} Condition : {condition}</div>}
                              {b.requiresBldg && <div data-testid="building-prerequisite" style={{ fontSize: 11, color: issue ? theme.text.warning : theme.text.secondary }}>{issue ? "🔒 " : "✓ "}Prérequis : {b.id === "scriptorium" ? "École ou Bibliothèque" : BUILDINGS[b.requiresBldg].name}</div>}
                              {levelInfo && <div data-testid="building-level" style={{ fontSize: 11, fontWeight: 600 }}>{levelInfo} → amélioration au niveau {romanLevel(b.level ?? 1)}</div>}
                              <div style={{ fontSize: 11, color: theme.text.secondary }}>{b.desc}{b.hygiene && !b.desc.includes("Hygiène") ? ` · 🧼 +${b.hygiene} Hygiène` : ""}{b.id === "barracks" ? " · -10 % entretien militaire (max -80 %)" : ""}</div>
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              <button type="button" disabled={!!issue} onClick={() => setCityProd("bldg", b.id, false)} style={compactBtn}>⚙ {cost} Prod · {turns}t (+{Math.round((buildingCostFactor(pCiv) - 1) * 100)} %)</button>
                              {b.wonder ? <button type="button" data-testid="wonder-buy-disabled" disabled title={lang === "en" ? "Wonders cannot be bought with gold" : "Les merveilles ne peuvent pas être achetées avec de l'or"} style={{ ...btnStyle(), opacity: 0.55 }}>🪙 —</button> : <button type="button" disabled={!!issue || pCiv.gold < cost * 3} onClick={() => setCityProd("bldg", b.id, true)} style={btnStyle()}>🪙 {cost * 3}</button>}
                            </div>
                          </div>
                        );
                      })}
                    {Object.values(BUILDINGS)
                      .filter((b) => b.wonder === "national" && b.civ === game.playerCiv && (b.era ?? 1) < getCivEra(pCiv) && !game.cities.some((c) => c.owner === game.playerCiv && c.buildings.includes(b.id)))
                      .map((b) => (
                        <div key={b.id} style={{ padding: "4px 8px", borderRadius: 6, background: theme.bg.subtle, opacity: 0.6, fontSize: 11 }}>
                          ⏳ {b.name} — Expirée (Ère {b.era} dépassée)
                        </div>
                      ))}
                  </div>
                </div>
              </div>}
                  {mine && (
                    <div data-testid="city-projects" style={{ marginTop: 12, padding: 8, borderRadius: 8, border: "1px solid " + theme.border.default }}>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>🎭 Projets de ville (répétables)</div>
                      <div style={{ fontSize: 11, color: theme.text.secondary, marginBottom: 6 }}>Toujours disponibles, sans entretien. Le projet choisi se répète automatiquement jusqu'à ce que vous changiez de production.</div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 6 }}>
                        {Object.values(CITY_PROJECTS).map((p) => {
                          const cost = projectCost(p.id, pCiv);
                          const active = selCity.prod?.kind === "project" && selCity.prod.id === p.id;
                          const turns = Math.max(1, Math.ceil(cost / Math.max(1, y.prod)));
                          return (
                            <div key={p.id} data-project={p.id} style={{ padding: "6px 8px", borderRadius: 6, background: active ? theme.fill.accentSubtle : theme.bg.subtle, fontSize: 12 }}>
                              <strong>{p.icon} {p.name}</strong>
                              <div style={{ fontSize: 11, color: theme.text.secondary, margin: "3px 0 5px" }}>{projectReward(p.id, selCity, pCiv).text}</div>
                              <button type="button" disabled={active} onClick={() => setCityProd("project", p.id, false)} style={compactBtn}>{active ? "En cours" : "⚙ " + cost + " Prod · " + turns + "t"}</button>
                              <span style={{ fontSize: 10, color: theme.text.secondary, marginLeft: 6 }}>Terminés : {selCity.projectsDone?.[p.id] ?? 0}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  </div>
                )}

                {cityTab === "built" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {selCity.buildings.length === 0 && (selCity.greatPeople ?? []).length === 0 && <div style={{ color: theme.text.secondary }}>Aucun bâtiment construit dans cette ville.</div>}
                    {selCity.buildings.map((id, i) => {
                      const b = BUILDINGS[id];
                      if (!b) return null;
                      return (
                        <div key={id + "-" + i} style={{ padding: "5px 8px", borderRadius: 6, background: b.wonder ? theme.fill.accentSubtle : theme.bg.subtle }}>
                          <strong>{b.icon} {b.name}</strong>{" "}
                          <span style={{ fontSize: 10, color: theme.text.secondary }}>{b.wonder === "world" ? "Merveille mondiale" : b.wonder === "national" ? "Merveille nationale" : b.wonder === "victory" ? "Merveille de victoire" : b.civ ? "Bâtiment unique" : "Bâtiment"}</span>
                          <div style={{ fontSize: 11 }}>{buildingEffects(b)}</div>
                          {buildingLevelInfo(selCity, b) && <div data-testid="building-level" style={{ fontSize: 11, fontWeight: 600 }}>{buildingLevelInfo(selCity, b)}</div>}
                          <div data-testid="building-upkeep" style={{ fontSize: 11, fontWeight: 600, color: buildingUpkeep(b) > 0 ? theme.text.warning : theme.text.secondary }}>🪙 {upkeepLabel(b)}</div>
                          {(b.v11 || b.wonder || b.id === "monument" || b.id === "walls" || b.id === "barracks" || b.id === "aqueduct" || b.id === "forge" || b.id === "oppidum" || b.id === "cothon") && <div style={{ fontSize: 11, color: theme.text.secondary }}>{b.desc}{b.id === "barracks" ? " · -10 % entretien militaire (cumulable, max -80 %)" : ""}</div>}
                        </div>
                      );
                    })}
                    {(selCity.greatPeople ?? []).map((id) => (
                      <div key={id} style={{ padding: "5px 8px", borderRadius: 6, background: theme.fill.accentSubtle }}>
                        <strong>🌟 {tGreatPerson(lang, id)}</strong> <span style={{ fontSize: 10, color: theme.text.secondary }}>Personnage illustre fusionné</span>
                        <div style={{ fontSize: 11 }}>{greatPersonText(id)}</div>
                      </div>
                    ))}
                  </div>
                )}

                {cityTab === "citizens" && (
                  <div data-testid="city-citizens">
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <span>{lang === "en"
                        ? selCity.workedTiles.length + "/" + cityWorkLimit(selCity, game.tiles) + " citizens assigned · " + selCity.ownedTiles.length + "/36 tiles controlled · " + y.specialists + " specialist(s) (+1 Gold, +1 Science each)"
                        : selCity.workedTiles.length + "/" + cityWorkLimit(selCity, game.tiles) + " citoyens assignés · " + selCity.ownedTiles.length + "/36 cases contrôlées · " + y.specialists + " spécialiste(s) (+1 Or, +1 Sci chacun)"}</span>
                      {mine && <button type="button" onClick={() => setCitizenMode(true)} style={compactBtn}>{lang === "en" ? "🗺 Choose on map" : "🗺 Choisir sur la carte"}</button>}
                    </div>
                    {[1, 2, 3, 0].map((ring) => {
                      const ringTiles = selCity.ownedTiles.filter((ti) => {
                        const t = game.tiles[ti];
                        const d = hexDist(selCity.q, selCity.r, t.q, t.r);
                        return ring === 0 ? d < 1 || d > 3 : d === ring;
                      });
                      if (!ringTiles.length) return null;
                      return (
                        <section key={ring} data-testid={"citizen-ring-" + ring} style={{ marginTop: 10 }}>
                          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 5 }}>
                            {ring ? (lang === "en" ? "Ring " + ring : "Anneau " + ring) : (lang === "en" ? "Other tiles" : "Autres cases")}
                            {" · "}{ringTiles.length} {lang === "en" ? "tiles" : "cases"}
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 5 }}>
                            {ringTiles.map((ti) => {
                              const t = game.tiles[ti];
                              const worked = selCity.workedTiles.includes(ti);
                              const ty = tileYields(t, ownerCiv);
                              const nw = t.naturalWonder && game.fog[ti] !== 0 ? NATURAL_WONDERS[t.naturalWonder] : undefined;
                              const citizenCount = citizensOnTile(selCity, ti);
                              const nwTip = nw
                                ? (lang === "en" ? nw.nameEn : nw.nameFr) + " — " + naturalWonderYieldText(nw.id, lang === "en")
                                  + (lang === "en" ? " per citizen. Max 2 citizens (" : " par citoyen. 2 citoyens max (") + citizenCount + "/2). "
                                  + (lang === "en"
                                    ? "Only the owning city can work this tile. Tap to assign 1, then 2, then remove citizens. Extra bonus: " + nw.bonusEn
                                    : "Seule la ville propriétaire peut exploiter cette case. Touchez pour assigner 1 citoyen, puis 2, puis les retirer. Bonus supplémentaire : " + nw.bonusFr)
                                : undefined;
                              return (
                                <button key={ti} type="button" data-tile={ti} data-ring={ring} data-natural-wonder={nw?.id} data-citizens={nw ? citizenCount : undefined} title={nwTip} aria-label={nwTip} disabled={!mine} aria-pressed={worked} onClick={() => setGame((prev) => {
                                  if (!prev) return prev;
                                  return { ...prev, cities: prev.cities.map((c) => {
                                    if (c.id !== selCity.id) return c;
                                    return toggleCityCitizen(prev, c, ti);
                                  }) };
                                })} style={{ ...btnStyle(worked), textAlign: "left", padding: 7, minHeight: 48, minWidth: 0, fontSize: 12, fontWeight: 400, overflowWrap: "anywhere", ...(nw ? { border: "2px solid #D4AC0D", gridColumn: "1 / -1" } : {}) }}>
                                  <div style={{ fontWeight: 700 }}>{worked ? "✓ " : ""}{nw ? nw.icon + " " + (lang === "en" ? nw.nameEn : nw.nameFr) : tTerrain(lang, t.terrain)}{t.res ? " " + RESOURCES[t.res].icon : ""}</div>
                                  <div style={{ marginTop: 2 }}>{nw ? (lang === "en" ? "Per citizen: " : "Par citoyen : ") : ""}🌾{ty[0]} ⚒{ty[1]} 🪙{ty[2]} 🔬{ty[3]}</div>
                                  {nw && (
                                    <div data-testid={"natural-citizens-" + ti} style={{ marginTop: 3, fontWeight: 700 }}>
                                      👥 {citizenCount}/2 · {lang === "en" ? "Max 2 citizens" : "2 citoyens max"}
                                      {citizenCount > 0 && (
                                        <div style={{ fontWeight: 600, marginTop: 2 }}>
                                          {lang === "en" ? "Total: " : "Total : "}🌾{ty[0] * citizenCount} ⚒{ty[1] * citizenCount} 🪙{ty[2] * citizenCount} 🔬{ty[3] * citizenCount}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                  {nw && <div style={{ marginTop: 2, fontSize: 11 }}>{lang === "en" ? "Extra bonus: " : "Bonus supplémentaire : "}{lang === "en" ? nw.bonusEn : nw.bonusFr}</div>}
                                  {(t.imp || t.road) && <div>{t.imp ? tImp(lang, t.imp) : ""}{t.road ? " 🛣" : ""}</div>}
                                </button>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                    {cityResTiles.length > 0 && <div style={{ marginTop: 6, fontSize: 11, color: theme.text.secondary }}>Ressources : {cityResTiles.map((t) => RESOURCES[t.res!].icon + " " + RESOURCES[t.res!].name).join(" · ")}</div>}
                    {(() => {
                      const cb = cityCultureBreakdown(selCity, game.tiles);
                      const need = cultureTileCost(game, selCity);
                      const have = Math.floor(selCity.culture ?? 0);
                      const buyable = mine ? cityClaimableTiles(game, selCity) : [];
                      const gold = game.civs[selCity.owner].gold;
                      return (
                        <div data-testid="city-culture" style={{ marginTop: 10, padding: 8, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
                          <div style={{ fontWeight: 700 }}>
                            🎭 {lang === "en" ? "Culture" : "Culture"} : {cb.total}/{lang === "en" ? "turn" : "tour"}
                            {" · "}{have}/{need} {lang === "en" ? "toward next tile" : "vers la prochaine case"}
                          </div>
                          <div style={{ height: 6, borderRadius: 3, background: theme.border.default, marginTop: 4, overflow: "hidden" }}>
                            <div style={{ width: Math.min(100, Math.round(100 * have / Math.max(1, need))) + "%", height: "100%", background: "#8E44AD" }} />
                          </div>
                          <div style={{ marginTop: 4, color: theme.text.secondary }}>
                            {lang === "en"
                              ? "Base " + cb.base + (cb.capital ? " · Capital +" + cb.capital : "") + (cb.buildings ? " · Buildings +" + cb.buildings : "") + (cb.wonders ? " · Wonders +" + cb.wonders : "") + (cb.natural ? " · Natural wonders +" + cb.natural : "") + ". A new city controls only its center and the first ring; culture and gold purchases extend the borders up to radius 3."
                              : "Base " + cb.base + (cb.capital ? " · Capitale +" + cb.capital : "") + (cb.buildings ? " · Bâtiments +" + cb.buildings : "") + (cb.wonders ? " · Merveilles +" + cb.wonders : "") + (cb.natural ? " · Merveilles naturelles +" + cb.natural : "") + ". Une nouvelle ville ne contrôle que son centre et le premier anneau ; la culture et l'achat contre de l'or étendent les frontières jusqu'au rayon 3."}
                          </div>
                          {buyable.length > 0 && (
                            <div style={{ marginTop: 8 }}>
                              <div style={{ fontWeight: 700, marginBottom: 4 }}>{lang === "en" ? "🪙 Buy a tile (" + fmtGold(gold) + " Gold)" : "🪙 Acheter une case (" + fmtGold(gold) + " Or)"}</div>
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 5 }}>
                                {buyable.map((ti) => {
                                  const t = game.tiles[ti];
                                  const cost = tilePurchaseCost(game, selCity, ti);
                                  const afford = gold + 0.000001 >= cost && !mpLocked;
                                  const ty = tileYields(t, game.civs[selCity.owner]);
                                  const ring = hexDist(selCity.q, selCity.r, t.q, t.r);
                                  const nw = t.naturalWonder ? NATURAL_WONDERS[t.naturalWonder] : undefined;
                                  return (
                                    <button key={ti} type="button" data-testid={"buy-tile-" + ti} data-cost={cost} disabled={!afford} onClick={() => setGame((prev) => prev ? buyCityTile(prev, selCity.id, ti) : prev)} style={{ ...compactBtn, textAlign: "left", padding: 7, minHeight: 48, opacity: afford ? 1 : 0.55, border: "1px dashed #D4AC0D" }}>
                                      <div style={{ fontWeight: 700 }}>{nw ? nw.icon + " " + (lang === "en" ? nw.nameEn : nw.nameFr) : tTerrain(lang, t.terrain)}{t.res ? " " + RESOURCES[t.res].icon : ""}</div>
                                      <div>🌾{ty[0]} ⚒{ty[1]} 🪙{ty[2]} 🔬{ty[3]} · {lang === "en" ? "ring " : "anneau "}{ring}</div>
                                      <div style={{ fontWeight: 700 }}>🪙 {cost} {lang === "en" ? "Gold" : "Or"}{afford ? "" : (lang === "en" ? " · not enough" : " · insuffisant")}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })()}
          {selTilePos && game.fog[idx(selTilePos[0], selTilePos[1])] !== 0 && (() => {
            const t = game.tiles[idx(selTilePos[0], selTilePos[1])];
            const yields = tileYields(t, t.owner ? game.civs[t.owner] : pCiv);
            const hasRoad = !!t.road || t.imp === "road";
            const improvement = t.imp && t.imp !== "road" ? "✓ " + IMPROVEMENTS[t.imp].name : hasRoad ? "" : "(non aménagée)";
            return (
              <div data-testid="tile-info" style={{ display: "flex", alignItems: "center", gap: 5, marginTop: selUnit || selCity ? 4 : 0, paddingTop: selUnit || selCity ? 4 : 0, borderTop: selUnit || selCity ? "1px solid " + theme.border.default : "none", fontSize: 11, lineHeight: 1.4 }}>
                <div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
                  <strong>{tTerrain(lang, t.terrain)}</strong>
                  {t.river ? " · 🌊 Rivière" : ""}
                  {t.res ? " · " + RESOURCES[t.res].icon + " " + RESOURCES[t.res].name : ""}
                  {!t.naturalWonder && improvement ? " · " + (lang === "en" && !t.imp ? "(not improved)" : lang === "en" && t.imp ? "✓ " + tImp(lang, t.imp) : improvement) : ""}
                  {hasRoad ? " · 🛣 Route" : ""}
                  {" · "}🌾{fmtGold(yields[0])} ⚒{fmtGold(yields[1])} 🪙{fmtGold(yields[2])} 🔬{fmtGold(yields[3])}
                  {t.owner ? " · " + CIVS[t.owner].name : ""}
                  {t.naturalWonder && NATURAL_WONDERS[t.naturalWonder] && (() => {
                    const nw = NATURAL_WONDERS[t.naturalWonder];
                    const tileIndex = idx(t.q, t.r);
                    const controller = game.cities.find((c) => c.ownedTiles.includes(tileIndex));
                    const site = game.naturalWonders?.find((n) => n.q === t.q && n.r === t.r);
                    const en = lang === "en";
                    return (
                      <div data-testid="natural-wonder-info" style={{ marginTop: 5, padding: 8, borderRadius: 7, border: "1px solid #D4AC0D", background: theme.fill.accentSubtle, lineHeight: 1.45 }}>
                        <strong style={{ fontSize: 13 }}>{nw.icon} {en ? nw.nameEn : nw.nameFr}</strong>
                        <div>{en ? "Natural wonder" : "Merveille naturelle"}</div>
                        <div>{en ? "Tile yields per citizen: " : "Rendements de la case par citoyen : "}{naturalWonderYieldText(nw.id, en)}</div>
                        <div data-testid="natural-wonder-capacity">{controller
                          ? "👥 " + citizensOnTile(controller, tileIndex) + "/2 · "
                          : ""}{en ? "Max 2 citizens from the same owning city, each receiving the full yield." : "2 citoyens max de la même ville propriétaire, chacun recevant le rendement complet."}</div>
                        {controller && citizensOnTile(controller, tileIndex) > 0 && (
                          <div>{en ? "Current total: " : "Total actuel : "}🌾{nw.yields[0] * citizensOnTile(controller, tileIndex)} ⚒{nw.yields[1] * citizensOnTile(controller, tileIndex)} 🪙{nw.yields[2] * citizensOnTile(controller, tileIndex)} 🔬{nw.yields[3] * citizensOnTile(controller, tileIndex)}</div>
                        )}
                        <div><strong>{en ? "Extra bonus: " : "Bonus supplémentaire : "}</strong> {en ? nw.bonusEn : nw.bonusFr}</div>
                        <div>{controller
                          ? (en ? "Controlled by " : "Contrôlée par ") + controller.name + " (" + CIVS[controller.owner].name + ")"
                          : (en ? "Uncontrolled: the bonus applies while a city controls this tile." : "Non contrôlée : le bonus s'applique tant qu'une ville possède cette case.")}</div>
                        {site?.discoveredBy && <div>{en ? "Discovered by " : "Découverte par "}{CIVS[site.discoveredBy].name}</div>}
                        <div style={{ color: theme.text.secondary }}>{en ? "No improvements or cities can be built here." : "Impossible d'y construire un aménagement ou d'y fonder une ville."}</div>
                      </div>
                    );
                  })()}
                </div>
                <button type="button" aria-label="Fermer les informations de la case" onClick={() => setSelTilePos(null)} style={{ ...compactBtn, minHeight: 28, minWidth: 28 }}>✕</button>
              </div>
            );
          })()}
        </div>
      )}


      {/* MODALS: TECH TREE / DIPLOMACY / LOG */}
      {modal !== "none" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 40 }}>
          <div style={{ width: "100%", maxWidth: 760, maxHeight: "84vh", overflowY: "auto", background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `1px solid ${theme.border.default}`, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <strong style={{ fontSize: 17 }}>
                {modal === "save" ? (lang === "en" ? "💾 Save" : "💾 Sauvegarde") : modal === "rules" ? (lang === "en" ? "📖 Rules" : "📖 Règles") : modal === "leader" ? (lang === "en" ? "👑 My Leader" : "👑 Mon dirigeant") : modal === "menu" ? "☰ Menu" : modal === "cities" ? (lang === "en" ? "🏛 Cities" : "🏛 Villes") : modal === "wonders" ? (lang === "en" ? "🏺 Wonders" : "🏺 Merveilles") : modal === "illustres" ? (lang === "en" ? "🌟 Great People" : "🌟 Illustres") : modal === "army" ? (lang === "en" ? "⚔ Army & Upkeep" : "⚔ Armée et entretien") : modal === "tech" ? (lang === "en" ? `📚 Tree of ${TECHS.length} Technologies` : `📚 Arbre des ${TECHS.length} technologies`) : modal === "science" ? (lang === "en" ? "🔬 Science & City Productivity" : "🔬 Science & productivité par ville") : modal === "trade" ? (lang === "en" ? "🪙 Trade & Trade Routes" : "🪙 Commerce & routes commerciales") : modal === "diplo" ? (lang === "en" ? "🤝 Diplomacy" : "🤝 Diplomatie") : modal === "map" ? (lang === "en" ? "🗺 World Map (click to center)" : "🗺 Carte du monde (cliquez pour recentrer)") : (lang === "en" ? "📜 Campaign Log" : "📜 Journal de campagne")}
              </strong>
              <button type="button" onClick={() => setModal("none")} style={btnStyle()}>{lang === "en" ? "Close ✕" : "Fermer ✕"}</button>
            </div>

            {modal === "tech" && (
              <div style={{ padding: 10, marginBottom: 12, borderRadius: 8, background: theme.fill.accentSubtle, fontSize: 13 }}>
                <strong>{eraTechCount(pCiv, getCivEra(pCiv))} / 12 {lang === "en" ? "techs of Era" : "techs de l'Ère"} {getCivEra(pCiv)}</strong>
                <div>{lang === "en" ? "You must discover all 12 technologies of the current era to advance to the next." : "Il faut découvrir les 12 technologies de l'ère en cours pour passer à la suivante."} {lang === "en" ? "Research pace depends on science output and game speed." : RESEARCH_PACE}</div>
                {curTech && <div>{lang === "en" ? "Current research" : "Recherche actuelle"} : <strong>{tTech(lang, curTech.id)}</strong> · {fmtGold(researchRate(empireRates.sci, curTech))} {lang === "en" ? "points/turn" : "points/tour"} · {Math.max(1, Math.ceil((effectiveTechCost(game, curTech) - pCiv.techProgress) / Math.max(0.01, researchRate(empireRates.sci, curTech))))} {lang === "en" ? "turns left" : "tours restants"}</div>}
                {pCiv.spec && <div>{lang === "en" ? "Specialization" : "Spécialisation"} : <strong>{tSpec(lang, pCiv.spec).name}</strong> — {tSpec(lang, pCiv.spec).desc}</div>}
                {pCiv.raceMod !== 0 && <div><strong>{raceLabel(pCiv)}</strong></div>}
                {[2, 3, 4].filter((e) => (game.eraRace[e] ?? []).length > 0).map((e) => (
                  <div key={e} style={{ fontSize: 12 }}>{tEra(lang, e)} : {(game.eraRace[e] ?? []).map((id) => CIVS[id].name).join(", ")}</div>
                ))}
              </div>
            )}
            {modal === "tech" && ([1, 2, 3, 4] as const).map((era) => (
              <div key={era} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.secondary, marginBottom: 6 }}>{tEra(lang, era)} — {eraTechCount(pCiv, era)} / 12 {lang === "en" ? "techs of Era" : "techs de l'Ère"} {era}{era > getCivEra(pCiv) ? (lang === "en" ? " · 🔒 Locked" : " · 🔒 Verrouillée") : ""}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 8 }}>
                  {TECHS.filter((t) => t.era === era).map((t) => {
                    const done = pCiv.techs.includes(t.id);
                    const cur = pCiv.currentTech === t.id;
                    const avail = canResearch(pCiv, t);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={!avail}
                        onClick={() => setGame((prev) => prev && canResearch(prev.civs[prev.playerCiv], t) ? { ...prev, civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv], currentTech: t.id } } } : prev)}
                        style={{
                          textAlign: "left", padding: 8, borderRadius: theme.radius.md, cursor: avail ? "pointer" : "default",
                          background: done ? theme.fill.successSubtle : cur ? theme.fill.accentSubtle : theme.bg.subtle,
                          border: `1px solid ${cur ? theme.text.accent : theme.border.default}`,
                          opacity: done || avail || cur ? 1 : 0.55, color: theme.text.primary,
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{done ? "✓ " : ""}{tTech(lang, t.id)} <span style={{ fontSize: 11, color: theme.text.secondary }}>({effectiveTechCost(game, t)} Sci{!done && avail ? " · ~" + Math.max(1, Math.ceil((t.cost - (cur ? pCiv.techProgress : 0)) / Math.max(0.01, researchRate(empireRates.sci, t)))) + (lang === "en" ? " turns" : " tours") : ""})</span></div>
                        <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>{tTechDesc(lang, t.id)}</div>
                        {!done && !avail && techRequirements(t).length > 0 && t.era <= getCivEra(pCiv) && (
                          <div data-testid={"tech-requires-" + t.id} style={{ fontSize: 11, marginTop: 3, fontWeight: 700, color: theme.text.warning }}>
                            {lang === "en" ? "Requires: " : "Requiert : "}{techRequirements(t).map((id) => tTech(lang, id)).join(", ")}
                          </div>
                        )}
                        {t.greatPersonId && (
                          <div style={{ fontSize: 11, marginTop: 3, color: theme.text.accent, fontWeight: 600 }}>
                            ⭐ {tGreatPerson(lang, t.greatPersonId)} ({greatPersonText(t.greatPersonId)}) — {game.claimedGreatPeople.includes(t.greatPersonId) ? (lang === "en" ? "already recruited" : "déjà recruté") : (lang === "en" ? "for the first civilization" : "pour la 1re civilisation")}
                          </div>
                        )}
                        <div style={{ fontSize: 10, marginTop: 3, color: !game.firstDiscovererByTech[t.id] ? theme.text.success : game.firstDiscovererByTech[t.id] === game.playerCiv ? theme.text.accent : theme.text.tertiary }}>
                          {!game.firstDiscovererByTech[t.id]
                            ? (lang === "en" ? "🏆 First discoverer bonus available (-50% first building or +40 Gold)" : "🏆 Bonus 1er découvreur dispo (-50% 1er bât. ou +40 Or)")
                            : game.firstDiscovererByTech[t.id] === game.playerCiv
                              ? (lang === "en" ? "🏆 First discoverer: You!" : "🏆 1er découvreur : Vous !")
                              : (lang === "en" ? `First discovered by ${tCiv(lang, game.firstDiscovererByTech[t.id])}` : `Découvert en 1er par ${CIVS[game.firstDiscovererByTech[t.id]].name}`)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {modal === "diplo" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {isMpPlaying && mpRoom && mpRoom.proposals.filter((p) => p.status === "pending" && (p.toCiv === mpRoom.myCiv || p.fromCiv === mpRoom.myCiv)).length > 0 && (
                  <div data-testid="mp-diplo-inbox" style={{ padding: 10, borderRadius: 8, background: theme.fill.warningSubtle, border: "1px solid " + theme.text.warning }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{lang === "en" ? "📜 Diplomatic Inbox" : "📜 Boîte de réception diplomatique"}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {mpRoom.proposals.filter((p) => p.status === "pending" && (p.toCiv === mpRoom.myCiv || p.fromCiv === mpRoom.myCiv)).map((prop) => {
                        const incoming = prop.toCiv === mpRoom.myCiv;
                        const label = prop.kind === "peace" ? "🕊 Pacte de paix" : prop.kind === "road_pact" ? "🛣 Route commerciale" : `🎁 Don de ${prop.amount ?? 30} Or`;
                        return (
                          <div key={prop.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, padding: "6px 8px", borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                            <span>
                              {incoming
                                ? <><strong>{prop.fromName}</strong> ({tCiv(lang, prop.fromCiv)}) vous propose : <strong>{label}</strong></>
                                : <>En attente de <strong>{prop.toName}</strong> ({tCiv(lang, prop.toCiv)}) : <strong>{label}</strong></>}
                            </span>
                            {incoming && (
                              <div style={{ display: "flex", gap: 5 }}>
                                <button type="button" onClick={() => mpClientRef.current?.send({ type: "diplo_respond", proposalId: prop.id, accept: true })} style={{ ...btnStyle(true), background: "#157347", color: "#fff", border: "none", padding: "4px 8px", fontSize: 11 }}>✅ Accepter</button>
                                <button type="button" onClick={() => mpClientRef.current?.send({ type: "diplo_respond", proposalId: prop.id, accept: false })} style={{ ...btnStyle(), padding: "4px 8px", fontSize: 11 }}>❌ Refuser</button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {ALL_CIVS.filter((id) => id !== game.playerCiv && (id !== "vandals" || game.civs.vandals.alive || pCiv.diplo.vandals.met)).map((cid) => {
                  const rel = pCiv.diplo[cid];
                  const cDef = CIVS[cid];
                  const cState = game.civs[cid];
                  const leader = cDef.leaders.find((l) => l.id === cState.leaderId);
                  if (!rel.met) {
                    return (
                      <div key={cid} style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13, color: theme.text.tertiary }}>
                        {lang === "en" ? "❓ Unknown civilization — explore the map to meet them." : "❓ Civilisation inconnue — explorez la Méditerranée pour la rencontrer."}
                      </div>
                    );
                  }
                  const persLabel = cDef.personality === "aggressive" ? "Agressive" : cDef.personality === "expansionist" ? "Expansionniste" : "Pacifique";
                  return (
                    <div key={cid} style={{ padding: 12, borderRadius: 8, background: theme.bg.subtle, border: `1px solid ${rel.status === "war" ? theme.text.danger : theme.border.default}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                        <div>
                          <strong style={{ color: cDef.color }}>{cDef.name}</strong> · {leader?.name} {(() => {
                            const hp = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === cid) : undefined;
                            return hp
                              ? <span style={{ fontSize: 11, padding: "2px 6px", borderRadius: 99, background: "#1d5f8a", color: "#fff", fontWeight: 700 }}>👤 {hp.name}</span>
                              : <span style={{ fontSize: 12, color: theme.text.secondary }}>({persLabel})</span>;
                          })()}
                          <div style={{ fontSize: 12, color: theme.text.secondary }}>
                            Statut : <strong style={{ color: rel.status === "war" ? theme.text.danger : rel.status === "tense" ? theme.text.warning : theme.text.success }}>
                              {rel.status === "war" ? "EN GUERRE" : rel.status === "tense" ? "Tension" : "Paix"}
                            </strong> · Tension {rel.tension}/100
                          </div>
                          {rel.grievances.length > 0 && <div style={{ fontSize: 11, color: theme.text.warning }}>Griefs : {rel.grievances.join(" · ")}</div>}
                        </div>
                        {(() => {
                          const humanTarget = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === cid) : undefined;
                          if (humanTarget) {
                            return (
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                {rel.status !== "war" && !rel.roadAccess && (
                                  <button type="button" onClick={() => mpClientRef.current?.send({ type: "diplo_propose", toCiv: cid, kind: "road_pact" })} style={btnStyle()}>🛣 Proposer route comm.</button>
                                )}
                                {rel.roadAccess && rel.status !== "war" && (
                                  <span style={{ fontSize: 11, padding: "4px 8px", borderRadius: 6, background: theme.fill.successSubtle, color: theme.text.success, fontWeight: 600 }}>🛣 Route comm. ✓</span>
                                )}
                                {rel.status !== "war" && (
                                  <button type="button" disabled={pCiv.gold < 30} onClick={() => mpClientRef.current?.send({ type: "diplo_propose", toCiv: cid, kind: "tribute", amount: 30 })} style={btnStyle()}>🎁 Don (30 Or)</button>
                                )}
                                {rel.status === "war" && (
                                  <button type="button" onClick={() => mpClientRef.current?.send({ type: "diplo_propose", toCiv: cid, kind: "peace" })} style={btnStyle()}>🕊 Proposer la paix</button>
                                )}
                                {rel.status !== "war" && (
                                  <button type="button" onClick={() => mpClientRef.current?.send({ type: "diplo_propose", toCiv: cid, kind: "war" })} style={btnStyle()}>⚔ Guerre</button>
                                )}
                              </div>
                            );
                          }
                          return (
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {rel.status !== "war" && !rel.roadAccess && (
                                <button type="button" disabled={mpLocked || pCiv.gold < 15} onClick={() => diploAction(cid, "road_pact")} style={btnStyle()}>🛣 Demander route comm. (15 Or)</button>
                              )}
                              {rel.roadAccess && rel.status !== "war" && (
                                <span style={{ fontSize: 11, padding: "4px 8px", borderRadius: 6, background: theme.fill.successSubtle, color: theme.text.success, fontWeight: 600 }}>🛣 Route comm. ✓</span>
                              )}
                              {rel.status !== "war" && <button type="button" disabled={mpLocked || pCiv.gold < 30} onClick={() => diploAction(cid, "tribute")} style={btnStyle()}>🎁 Tribut (30 Or)</button>}
                              {rel.status === "war" && <button type="button" disabled={mpLocked || pCiv.gold < 40} onClick={() => diploAction(cid, "peace")} style={btnStyle()}>🕊 Paix (40 Or)</button>}
                              {rel.status !== "war" && <button type="button" disabled={mpLocked} onClick={() => diploAction(cid, "war")} style={btnStyle()}>⚔ Guerre</button>}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {modal === "map" && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <canvas
                  ref={miniRef}
                  width={560}
                  height={360}
                  style={{ width: "100%", maxWidth: 560, height: "auto", borderRadius: 10, border: `2px solid ${theme.border.strong}`, cursor: "pointer", display: "block" }}
                  onClick={(e: MouseEvent<HTMLCanvasElement>) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const mq = Math.floor(((e.clientX - rect.left) / rect.width) * MAP_W);
                    const mr = Math.floor(((e.clientY - rect.top) / rect.height) * MAP_H);
                    centerOn(mq, mr, cam.zoom);
                    setModal("none");
                  }}
                />
                <div style={{ fontSize: 12, color: theme.text.secondary }}>{lang === "en" ? "Tap any region to move the camera there." : "Touchez n'importe quelle région pour y déplacer la caméra."}</div>
              </div>
            )}

            {modal === "science" && (() => {
              const myCities = game.cities.filter((c) => c.owner === game.playerCiv);
              const turnsLeft = curTech ? Math.max(1, Math.ceil((effectiveTechCost(game, curTech) - pCiv.techProgress) / Math.max(0.01, researchRate(empireRates.sci, curTech)))) : 0;
              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ padding: 12, borderRadius: 10, background: theme.fill.accentSubtle, fontSize: 13 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Comment maximiser votre Science ?</div>
                    <ul style={{ margin: 0, paddingLeft: 18, color: theme.text.secondary, lineHeight: 1.5 }}>
                      <li><strong>Ressources & aménagements</strong> : exploitez le <strong>Marbre</strong> avec une Carrière (<code>+1 Sci</code>) et assignez vos citoyens sur vos meilleures cases.</li>
                      <li>{lang === "en"
  ? <><strong>Specialists</strong>: citizens without a worked tile become Specialists (<code>+1 Science, +1 Gold</code> each). A newly founded city controls only its center and the first ring; Culture and Gold purchases extend its borders. A city can work up to 36 tiles within a radius of 3. Each natural wonder can be worked by at most 2 citizens of the same city, and each receives the full yield.</>
  : <><strong>Spécialistes</strong> : les citoyens qui ne travaillent aucune case deviennent Spécialistes (<code>+1 Sci, +1 Or</code> chacun). Une ville nouvellement fondée ne contrôle que son centre et le premier anneau ; la Culture et l'achat contre de l'Or étendent ses frontières. Une ville peut exploiter jusqu'à 36 cases dans un rayon de 3. Chaque merveille naturelle peut être exploitée par 2 citoyens max de la même ville, et chacun reçoit le rendement complet.</>}</li>
                      <li><strong>Bâtiments clés</strong> : Bibliothèque (<code>+3</code>), Temple (<code>+2</code>), Forum (<code>+3</code>), Académie (<code>+5</code>), Acropole ★ (<code>+5</code>), Aqueduc ★ (<code>+2</code>).</li>
                      <li><strong>Merveilles & Techs</strong> : Bibliothèque d'Alexandrie (<code>+6</code> + 1 tech), Panthéon (<code>+4</code>), Philosophie (<code>+2/ville</code>), Impérialisme (<code>+20%</code>).</li>
                    </ul>
                  </div>
                  <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
                    <strong>Recherche en cours :</strong> {curTech ? `${curTech.name} (${pCiv.techProgress}/${effectiveTechCost(game, curTech)} Sci · ${turnsLeft} tour${turnsLeft > 1 ? "s" : ""})` : "Toutes les technologies découvertes !"} · <strong>Total empire : +{empireRates.sci} Sci/tour</strong>
                    <div style={{ marginTop: 4, color: theme.text.secondary }}>{RESEARCH_PACE}{curTech && <> Recherche actuelle : {fmtGold(researchRate(empireRates.sci, curTech))} points/tour.</>}</div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>Productivité scientifique par ville ({myCities.length})</div>
                  {myCities.length === 0 ? (
                    <div style={{ fontSize: 13, color: theme.text.secondary }}>Fondez votre première ville pour produire de la Science.</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {myCities.map((c) => {
                        const bd = cityScienceBreakdown(c, game.tiles, pCiv);
                        return (
                          <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, padding: "8px 10px", borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
                            <div>
                              <strong>{c.isCapital ? "★ " : ""}{c.name}</strong> (Pop {c.pop})
                              <div style={{ fontSize: 11, color: theme.text.secondary }}>
                                Base +{bd.base} · Cases +{bd.tiles} · Bâtiments/Merveilles +{bd.buildings} · Spécialistes +{bd.specialists} · Bonus +{bd.bonuses}
                              </div>
                            </div>
                            <strong style={{ fontSize: 14, color: theme.text.accent }}>🔬 +{bd.total}/tour</strong>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {modal === "trade" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div data-testid="gold-breakdown" style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
                  <strong>🪙 Bilan de l'Or par tour</strong>
                  <div style={{ marginTop: 4 }}>{goldBreakdownText(game)}</div>
                </div>
                {!pCiv.techs.includes("trade_routes") && (
                  <div style={{ padding: 10, borderRadius: 8, background: theme.fill.warningSubtle, fontSize: 13 }}>
                    ⚠ Recherchez d'abord la technologie <strong>Routes commerciales</strong> (Ère 2, après <em>Routes</em>) pour activer les revenus d'Or des routes reliant 2 villes.
                  </div>
                )}
                <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
                  <strong>Revenus commerciaux totaux :</strong> 🪙 <strong>+{playerTrade.totalGold} Or/tour</strong> ({playerTrade.routes.length} route{playerTrade.routes.length > 1 ? "s" : ""} active{playerTrade.routes.length > 1 ? "s" : ""})
                  <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>
                    Formule : <code>2 + richesse(Ville A) + richesse(Ville B)</code> (×1,5 pour une route internationale via accord diplomatique). Les routes seules accélèrent le mouvement sans rapporter d'Or.
                  </div>
                </div>
                {playerTrade.routes.length === 0 ? (
                  <div style={{ fontSize: 13, color: theme.text.secondary }}>
                    Aucune route commerciale active. Construisez une chaîne continue de <strong>Routes</strong> avec un Ouvrier entre deux de vos villes (ou vers une ville étrangère après accord en Diplomatie).
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {playerTrade.routes.map((rt, k) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
                        <div>
                          <strong>{rt.a.name} ↔ {rt.b.name}</strong>{" "}
                          <span style={{ fontSize: 11, color: rt.international ? theme.text.accent : theme.text.secondary }}>
                            ({rt.international ? `Internationale · ${tCiv(lang, rt.b.owner)} ×1,5` : "Interne"})
                          </span>
                          <div style={{ fontSize: 11, color: theme.text.secondary }}>Richesse : {rt.wealthA} + {rt.wealthB}</div>
                        </div>
                        <strong style={{ color: theme.text.success }}>🪙 +{rt.gold}/tour</strong>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 12, color: theme.text.secondary }}>
                  <strong>Accords routiers diplomatiques :</strong>{" "}
                  {CIV_IDS.filter((id) => id !== game.playerCiv && pCiv.diplo[id].roadAccess).map((id) => CIVS[id].name).join(", ") || "Aucun (demandez un accord dans l'onglet Diplomatie)."}
                </div>
              </div>
            )}

            {modal === "menu" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10, padding: "8px 10px", borderRadius: theme.radius.md, background: theme.bg.subtle, border: "1px solid " + theme.border.default }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>🌐 {t(lang, "menu_language")}</span>
                  <div data-testid="lang-toggle-menu" style={{ display: "inline-flex", borderRadius: 99, border: "1px solid " + theme.border.default, background: theme.bg.base, padding: 2, gap: 2 }}>
                    <button type="button" data-testid="menu-lang-fr-btn" onClick={() => setLang("fr")} style={{ border: "none", borderRadius: 99, padding: "4px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", background: lang === "fr" ? theme.fill.primary : "transparent", color: lang === "fr" ? theme.text.onPrimary : theme.text.secondary }}>🇫🇷 FR</button>
                    <button type="button" data-testid="menu-lang-en-btn" onClick={() => setLang("en")} style={{ border: "none", borderRadius: 99, padding: "4px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", background: lang === "en" ? theme.fill.primary : "transparent", color: lang === "en" ? theme.text.onPrimary : theme.text.secondary }}>🇬🇧 EN</button>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 10 }}>
                  <strong style={{ color: pDef.color }}>{tCiv(lang, game.playerCiv)}</strong> · {tEra(lang, getCivEra(pCiv))} · {t(lang, "turn_label")} {game.turn} · {formatYear(game.turn)}
                  {game.mapType && <div>{tMapTypeLabel(lang, game.mapType)}{game.mapPresetId ? ` — ${tMapPresetName(lang, game.mapPresetId)}` : ""}</div>}
                  <div data-testid="game-speed-info">{lang === "en" ? "Game speed" : "Vitesse de partie"} : {gameSpeed(game) === "fast" ? (lang === "en" ? "Fast (~200 turns)" : "Rapide (~200 tours)") : (lang === "en" ? "Normal (~400 turns)" : "Normal (~400 tours)")}</div>
                  {pCiv.spec && <div>{lang === "en" ? "Specialization" : "Spécialisation"} : {tSpec(lang, pCiv.spec).name} — {tSpec(lang, pCiv.spec).desc}</div>}
                  {pCiv.raceMod !== 0 && <div>{raceLabel(pCiv)}</div>}
                  {curTech && <div>{lang === "en" ? "Research" : "Recherche"} : {tTech(lang, curTech.id)} ({Math.floor(pCiv.techProgress)}/{effectiveTechCost(game, curTech)})</div>}
                </div>
                {isMpPlaying && mpRoom ? (
                  <div style={{ marginBottom: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                    {mpRoom.isHost && mpRoom.players.filter((pl) => pl.id !== mpRoom.myPlayerId).length > 0 && (
                      <div style={{ padding: "8px 10px", borderRadius: theme.radius.md, background: theme.bg.subtle, border: "1px solid " + theme.border.default }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: theme.text.secondary, marginBottom: 6 }}>
                          {lang === "en" ? "👥 Human Players (Host Controls)" : "👥 Joueurs humains (Contrôle de l'hôte)"}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          {mpRoom.players.filter((pl) => pl.id !== mpRoom.myPlayerId).map((pl) => (
                            <div key={pl.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, fontSize: 12 }}>
                              <span><strong>{pl.name}</strong> ({tCiv(lang, pl.civ)}){mpRoom.activeCiv === pl.civ && mpRoom.activeLastActionAt && nowTick - mpRoom.activeLastActionAt >= 3 * 60 * 1000 ? (lang === "en" ? " · ⏳ inactive" : " · ⏳ inactif") : ""}</span>
                              <button
                                type="button"
                                data-testid={"switch-ai-" + pl.civ}
                                onClick={() => mpClientRef.current?.send({ type: "switch_to_ai", targetCiv: pl.civ })}
                                style={{ ...compactBtn, color: theme.text.warning, borderColor: theme.text.warning, fontWeight: 700 }}
                              >
                                {lang === "en" ? "🤖 Switch to AI" : "🤖 Passer en IA"}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <button type="button" data-testid="mp-leave-menu-btn" onClick={() => { setModal("none"); mpLeaveRoom(); }} style={{ ...btnStyle(), width: "100%", color: theme.text.danger, borderColor: theme.text.danger, fontWeight: 700 }}>
                      {lang === "en" ? "🚪 Leave Room (AI takes over)" : "🚪 Quitter le salon (l'IA reprend)"}
                    </button>
                  </div>
                ) : (
                  <div style={{ marginBottom: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" data-testid="solo-quit-menu-btn" onClick={quitSoloToMenu} style={{ ...btnStyle(), width: "100%", color: theme.text.danger, borderColor: theme.text.danger, fontWeight: 700 }}>
                      {t(lang, "quit_to_menu")}
                    </button>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                  {([
                    ["cities", lang === "en" ? "🏛 Cities" : "🏛 Villes"],
                    ["tech", lang === "en" ? "🔬 Techs" : "🔬 Techs"],
                    ["trade", lang === "en" ? "🪙 Trade" : "🪙 Commerce"],
                    ["science", lang === "en" ? "📊 Science" : "📊 Science"],
                    ["diplo", lang === "en" ? "🤝 Diplomacy" : "🤝 Diplomatie"],
                    ["wonders", lang === "en" ? "🏺 Wonders" : "🏺 Merveilles"],
                    ["illustres", lang === "en" ? "🌟 Great People" : "🌟 Illustres"],
                    ["map", lang === "en" ? "🗺 Map" : "🗺 Carte"],
                    ["log", lang === "en" ? "📜 Log" : "📜 Journal"],
                  ] as const).map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setModal(id)} style={{ ...btnStyle(), minHeight: 54, fontSize: 13, padding: 4 }}>
                      {label}{id === "illustres" && pCiv.greatPeople.length > 0 ? " (" + pCiv.greatPeople.length + ")" : ""}
                    </button>
                  ))}
                </div>
                
                <button type="button" data-testid="notify-opt-in-menu" onClick={() => {
                  setNotifyOptIn(true);
                  if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
                }} style={{ ...btnStyle(), width: "100%", marginTop: 8, minHeight: 40 }}>
                  {notifyOptIn ? (lang === "en" ? "🔔 Turn alerts enabled" : "🔔 Alertes de tour activées") : (lang === "en" ? "🔔 Enable turn alerts" : "🔔 Activer les alertes de tour")}
                </button>
                <button type="button" data-testid="menu-scores-btn" onClick={() => setModal("scores")} style={{ ...btnStyle(), width: "100%", marginTop: 8, minHeight: 44, fontWeight: 700 }}>
                  {lang === "en" ? "🏆 Scores" : "🏆 Scores"}
                </button>
                <button type="button" onClick={() => setModal("army")} style={{ ...btnStyle(), width: "100%", marginTop: 8, minHeight: 40 }}>
                  {lang === "en" ? `⚔ Army & Upkeep (${armyInfo.count}/${armyInfo.cap})` : `⚔ Armée et entretien (${armyInfo.count}/${armyInfo.cap})`}
                </button>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 8 }}>
                  <button type="button" onClick={() => setModal("leader")} style={{ ...btnStyle(), minHeight: 44 }}>{lang === "en" ? "👑 My Leader" : "👑 Mon dirigeant"}</button>
                  <button type="button" onClick={() => setModal("rules")} style={{ ...btnStyle(), minHeight: 44 }}>{lang === "en" ? "📖 Rules" : "📖 Règles"}</button>
                </div>
                <button type="button" onClick={openSaves} style={{ ...btnStyle(true), width: "100%", marginTop: 8, minHeight: 44 }}>💾 Sauvegarde</button>
              </div>
            )}

            {modal === "save" && renderSavePanel()}

            {modal === "cities" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div data-testid="gold-breakdown" style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
                  <strong>🪙 Bilan de l'Or par tour</strong>
                  <div style={{ marginTop: 4 }}>{goldBreakdownText(game)}</div>
                </div>
                {game.cities.filter((c) => c.owner === game.playerCiv).length === 0 && <div style={{ fontSize: 13 }}>Fondez votre première ville avec un Colon.</div>}
                {game.cities.filter((c) => c.owner === game.playerCiv).map((c) => {
                  const y = cityYields(c, game.tiles, pCiv);
                  const penalty = hygienePenalty(c);
                  const pct = c.prod ? Math.min(100, Math.round(c.prod.progress / Math.max(1, c.prod.cost) * 100)) : 0;
                  return (
                    <div key={c.id} style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 14 }}>{c.mayor?.goals?.length ? "🎩 " : ""}{c.isCapital ? "★ " : ""}{c.name} <span style={{ fontWeight: 400 }}>· Pop {c.pop}</span></strong>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button type="button" onClick={() => openCity(c)} style={compactBtn}>Ouvrir</button>
                          <button type="button" onClick={() => { centerOn(c.q, c.r, cam.zoom); setModal("none"); }} style={compactBtn}>Centrer</button>
                        </div>
                      </div>
                      <div data-testid="city-list-loyalty" style={{ marginTop: 4, fontWeight: 600, color: !c.isCapital && !hasFortifiedGarrison(game, c) ? theme.text.warning : theme.text.success }}>{cityLoyaltyText(game, c)}</div>
                      <div style={{ marginTop: 4, color: penalty > 0 ? theme.text.danger : theme.text.primary }}>
                        🧼 Hygiène : {cityHygiene(c)} / Pop {c.pop}
                        {" · " + hygieneLabel(c) + (penalty >= 1 ? " · Pop suivante : ∞ (Bloquée)" : "") + (penalty > 0 ? " — construisez un bâtiment d'hygiène" : "")}
                        {isDarkAge(game) && <div style={{ fontWeight: 700, color: theme.text.warning }}>🌑 Âge sombre : croissance ÷2 (+{fmtGold(worldCityGrowth(game, c, y.food, pCiv))} Nourr/t)</div>}
                      </div>
                      <div style={{ marginTop: 5 }}>
                        {c.prod ? (
                          <>
                            <div>Production : {productionName(c.prod)} · {fmtGold(c.prod.progress)}/{c.prod.cost} · {Math.max(1, Math.ceil((c.prod.cost - c.prod.progress) / Math.max(1, cityProduction(c, y.prod))))} tour(s)</div>
                            <div style={{ height: 6, borderRadius: 99, background: theme.fill.secondary, marginTop: 3 }}><div style={{ width: pct + "%", height: "100%", borderRadius: 99, background: pDef.color }} /></div>
                          </>
                        ) : <strong style={{ color: theme.text.warning }}>Production : Aucune</strong>}
                      </div>
                      <div style={{ marginTop: 5 }}>🌾 +{y.food} · ⚒ +{y.prod} · 🪙 +{y.gold} · 🔬 +{y.sci}</div>
                      <div style={{ marginTop: 3, color: theme.text.secondary }}>Entretien des bâtiments : -{cityBuildingUpkeep(c, game)} Or/t</div>
                    </div>
                  );
                })}
              </div>
            )}

            {modal === "wonders" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                {(game.naturalWonders ?? []).some((n) => game.fog[n.r * game.w + n.q] > 0) && (
                  <div data-testid="natural-wonders-list" style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <strong style={{ fontSize: 14 }}>✨ {lang === "en" ? "Discovered natural wonders" : "Merveilles naturelles découvertes"}</strong>
                    {(game.naturalWonders ?? []).filter((n) => game.fog[n.r * game.w + n.q] > 0).map((n) => {
                      const nw = NATURAL_WONDERS[n.id];
                      const owner = game.tiles[n.r * game.w + n.q]?.owner;
                      return <div key={n.id} style={{ padding: "6px 8px", borderRadius: 6, background: theme.bg.subtle }}>
                        <strong>{nw.icon} {lang === "en" ? nw.nameEn : nw.nameFr}</strong>
                        <div title={naturalWonderYieldText(n.id, lang === "en") + (lang === "en" ? " per citizen · Max 2 citizens" : " par citoyen · 2 citoyens max")}>
                          {naturalWonderYieldText(n.id, lang === "en")} {lang === "en" ? "per citizen" : "par citoyen"}
                          {" · "}{(() => {
                            const ti = n.r * game.w + n.q;
                            const controller = game.cities.find((c) => c.ownedTiles.includes(ti));
                            return (controller ? "👥 " + citizensOnTile(controller, ti) + "/2 · " : "") + (lang === "en" ? "Max 2 citizens" : "2 citoyens max");
                          })()}
                        </div>
                        <div>{lang === "en" ? "Extra bonus: " + nw.bonusEn : "Bonus supplémentaire : " + nw.bonusFr}</div>
                        <div style={{ color: theme.text.secondary }}>{owner ? (lang === "en" ? "Controlled by " : "Contrôlée par ") + CIVS[owner].name : (lang === "en" ? "Uncontrolled" : "Non contrôlée")}</div>
                      </div>;
                    })}
                  </div>
                )}
                <strong style={{ fontSize: 14 }}>🏆 Merveilles de victoire</strong>
                {["w_victory_science", "w_victory_trade"].map((id) => {
                  const b = BUILDINGS[id];
                  const owned = ownsBuilding(game, game.playerCiv, id);
                  const unlocked = victoryWonderUnlocked(game, game.playerCiv, id);
                  return (
                    <div key={id} style={{ padding: "6px 8px", borderRadius: 6, background: theme.fill.accentSubtle }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                        <strong>{b.icon} {b.name}</strong>
                        <span>{owned ? "✓ Achevée" : unlocked ? "Disponible · " + effectiveProdCost("bldg", id, pCiv) + " Prod" : "Verrouillée"}</span>
                      </div>
                      <div style={{ color: theme.text.secondary, marginTop: 2 }}>{b.desc}</div>
                    </div>
                  );
                })}
                {(["world", "national"] as const).map((kind) => (
                  <div key={kind} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <strong style={{ fontSize: 14, marginTop: 4 }}>{kind === "world" ? "🏺 Merveilles mondiales" : "🏛 Merveilles nationales"}</strong>
                    {Object.values(BUILDINGS).filter((b) => b.wonder === kind && (kind === "world" || b.civ === game.playerCiv)).map((b) => {
                      const built = game.cities.find((c) => c.buildings.includes(b.id));
                      const worldOwner = kind === "world" ? game.worldWondersBuilt[b.id] : undefined;
                      const building = game.cities.find((c) => c.owner === game.playerCiv && c.prod?.kind === "bldg" && c.prod.id === b.id);
                      const era = getCivEra(pCiv);
                      const expired = kind === "national" && (b.era ?? 1) < era;
                      const locked = (b.era ?? 1) > era || (!!b.tech && !pCiv.techs.includes(b.tech));
                      const status = built || worldOwner
                        ? "✓ " + (built ? built.name + " — " + CIVS[built.owner].name : CIVS[worldOwner!].name)
                        : building ? "En construction à " + building.name + " (" + building.prod!.progress + "/" + building.prod!.cost + ")"
                        : expired ? "Expirée" : locked ? "Verrouillée" + (b.tech && !pCiv.techs.includes(b.tech) ? " · " + TECH_MAP[b.tech].name : "") : "Disponible · " + effectiveProdCost("bldg", b.id, pCiv) + " Prod";
                      return (
                        <div key={b.id} style={{ padding: "6px 8px", borderRadius: 6, background: theme.bg.subtle, opacity: expired && !built ? 0.6 : 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                            <strong>{b.icon} {b.name} <span style={{ fontWeight: 400, color: theme.text.secondary }}>· Ère {b.era}</span></strong>
                            <span>{status}</span>
                          </div>
                          <div style={{ color: theme.text.secondary, marginTop: 2 }}>{b.desc}</div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {modal === "illustres" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
                <strong style={{ fontSize: 14 }}>🌟 Sur la carte ({game.units.filter((x) => x.owner === game.playerCiv && x.type === "great_person").length})</strong>
                {game.units.filter((x) => x.owner === game.playerCiv && x.type === "great_person").length === 0 && (
                  <div style={{ color: theme.text.secondary }}>Aucun Personnage illustre sur la carte. Soyez le premier à découvrir certaines technologies, construisez une Merveille nationale Illustre ou explorez l'Atlantide.</div>
                )}
                {game.units.filter((x) => x.owner === game.playerCiv && x.type === "great_person").map((x) => {
                  const id = x.greatPersonId!;
                  return (
                    <div key={x.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 8, borderRadius: 8, background: theme.bg.subtle }}>
                      <div>
                        <strong>🌟 {tGreatPerson(lang, id)}</strong>
                        <div>Ville : {greatPersonText(id)}</div>
                        {GREAT_PEOPLE[id].canMergeArmy && <div>⚔ Armée : {armyBonusText(id)}</div>}
                      </div>
                      <button type="button" onClick={() => focusUnit(x)} style={compactBtn}>Centrer</button>
                    </div>
                  );
                })}
                {(game.fusions ?? []).some((x) => x.owner === game.playerCiv) && <strong style={{ fontSize: 14, marginTop: 6 }}>Historique des fusions</strong>}
                {(game.fusions ?? []).filter((x) => x.owner === game.playerCiv).map((x) => (
                  <div key={x.id} style={{ padding: 8, borderRadius: 8, background: theme.bg.subtle }}>
                    <strong>✨ {tGreatPerson(lang, x.id)}</strong> → {x.kind === "city" ? "🏛 " : "⚔ "}{x.targetName} <span style={{ color: theme.text.secondary }}>· Tour {x.turn}</span>
                    <div>{x.bonus}</div>
                  </div>
                ))}
              </div>
            )}

            {modal === "army" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
                <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, lineHeight: 1.6 }}>
                  <div><strong style={{ color: armyColor }}>⚔ Armée : {armyInfo.count} / {armyInfo.cap}</strong> (1 unité militaire pour 2 habitants)</div>
                  <div>Entretien total : <strong>{fmtGold(armyInfo.total)} Or/tour</strong></div>
                  <div>Casernes : {armyInfo.barracks} → réduction de <strong>-{Math.round(armyInfo.reduction * 100)} %</strong> (-10 % par Caserne, maximum -80 %)</div>
                  <div data-testid="army-upkeep-rule">Chaque unité coûte 1 Or/tour de base, y compris les Guerriers. Unités militaires au-delà de la limite : ×2, ou ×5 si l'armée dépasse la limite de plus de 50 %. Les civils coûtent 1 Or/tour et ne comptent pas dans la limite militaire. Aucun entretien avant la fondation de la première ville.</div>
                  <div>Civils : {armyInfo.civilians.length} · {fmtGold(armyInfo.civilians.reduce((a, x) => a + x.cost, 0))} Or/tour. Caserne II et III : -5 % supplémentaires chacune.</div>
                  {armyInfo.multiplier > 1 && <div style={{ color: armyColor, fontWeight: 700 }}>Limite dépassée : entretien des unités excédentaires ×{armyInfo.multiplier}.</div>}
                  <div>Une unité non entretenue perd 25 % de loyauté par tour et se rebelle à 0 %.</div>
                </div>
                {game.units.filter((x) => x.owner === game.playerCiv).map((x) => (
                  <div key={x.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle }}>
                    <span>{UNITS[x.type].icon} {x.type === "great_person" && x.greatPersonId ? GREAT_PEOPLE[x.greatPersonId].name : UNITS[x.type].name}
                      {(x.mergedGreatPeople ?? []).length > 0 ? " 🌟 " + (x.mergedGreatPeople ?? []).map((id) => GREAT_PEOPLE[id].name).join(", ") : ""}
                      {isMilitary(x) ? <span style={{ color: (x.loyalty ?? 100) < 100 ? theme.text.danger : theme.text.secondary }}> · Loyauté {x.loyalty ?? 100} % · {fmtGold(armyInfo.units.find((a) => a.unit.id === x.id)?.cost ?? 0)} Or/t</span>
                      : <span style={{ color: theme.text.secondary }}> · {fmtGold(armyInfo.civilians.find((a) => a.unit.id === x.id)?.cost ?? 0)} Or/t</span>}
                    </span>
                    <button type="button" onClick={() => focusUnit(x)} style={compactBtn}>Centrer</button>
                  </div>
                ))}
              </div>
            )}

            {(modal === "rules" || modal === "leader") && (
              <button type="button" onClick={() => setModal("menu")} style={{ ...compactBtn, marginBottom: 10 }}>← ☰ Menu</button>
            )}
            {modal === "leader" && pCiv.founder && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
                <div style={{ textAlign: "center", padding: 12, borderRadius: theme.radius.lg, background: theme.bg.subtle, border: "2px solid " + pDef.color }}>
                  <div style={{ fontSize: 30 }}>👑</div>
                  <div style={{ fontSize: 22, fontWeight: 700, overflowWrap: "anywhere" }}>{pCiv.founder.name}</div>
                  <div style={{ color: theme.text.secondary }}>{pCiv.founder.title}</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>{pDef.name}</div>
                </div>
                <strong>Bonus acquis lors de la fondation</strong>
                {pCiv.founder.answers.map((a, i) => (
                  <div key={i} style={{ padding: 10, borderRadius: theme.radius.md, background: theme.bg.subtle }}>
                    <strong>✦ {founderBonusText(FOUNDING[game.playerCiv].q[i].a[a])}</strong>
                    <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 3, fontStyle: "italic" }}>« {FOUNDING[game.playerCiv].q[i].a[a].text} »</div>
                  </div>
                ))}
                <div style={{ color: theme.text.secondary, fontSize: 13 }}>{FOUNDING[game.playerCiv].identity}</div>
              </div>
            )}

            {modal === "rules" && (
              <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                <div role="tablist" aria-label="Sections des règles" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 6, marginBottom: 12 }}>
                  {RULE_TABS.map(([id, label]) => (
                    <button key={id} type="button" role="tab" aria-selected={ruleTab === id} onClick={() => setRuleTab(id)}
                      style={{ minHeight: 42, padding: "6px 7px", borderRadius: theme.radius.md, cursor: "pointer", fontSize: 12, fontWeight: ruleTab === id ? 700 : 500, textAlign: "left", background: ruleTab === id ? theme.fill.accentSubtle : theme.bg.subtle, color: theme.text.primary, border: (ruleTab === id ? "2px solid " + pDef.color : "1px solid " + theme.border.default) }}>
                      {tRuleTabLabel(lang, id, label)}
                    </button>
                  ))}
                </div>
                <div role="tabpanel">
                  <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>{tRuleTabLabel(lang, ruleTab, RULE_TABS.find(([id]) => id === ruleTab)?.[1] ?? "")}</h3>
                  {tRuleParagraphs(lang, ruleTab, ruleParagraphs(ruleTab)).map((p, i) => <p key={i} style={{ margin: "0 0 9px" }}>{p}</p>)}
                  {ruleTab === "victory" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {victoryProgress(game).map((v) => (
                        <div key={v.id} style={{ padding: 10, borderRadius: theme.radius.md, background: theme.bg.subtle }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                            <strong>{tText(lang, v.name)}</strong>
                            <span style={{ fontSize: 12, color: v.won ? theme.text.success : theme.text.secondary }}>{v.won ? (lang === "en" ? "Completed" : "Accomplie") : Math.floor(Math.min(1, v.pct) * 100) + " %"}</span>
                          </div>
                          <div style={{ color: theme.text.secondary, margin: "4px 0 7px" }}>{tText(lang, v.desc)}</div>
                          <div role="progressbar" aria-label={v.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, v.pct) * 100)} style={{ height: 7, borderRadius: 99, background: theme.fill.secondary, overflow: "hidden" }}>
                            <div style={{ width: Math.round(Math.min(1, v.pct) * 100) + "%", height: "100%", background: pDef.color }} />
                          </div>
                          <div style={{ fontSize: 12, marginTop: 5 }}>{v.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {modal === "log" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                {game.log.map((entry, i) => <div key={i} style={{ padding: "6px 8px", borderRadius: 6, background: theme.bg.subtle }}>{tText(lang, entry)}</div>)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMBAT ATTACK ALERT MODAL */}
      {game.attackAlerts.length > 0 && (
        <div role="dialog" aria-modal="true" aria-label="Vos forces sont attaquées" onClick={(e: MouseEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) setGame((p) => p ? { ...p, attackAlerts: [] } : p); }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.62)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 48, boxSizing: "border-box" }}>
          <div style={{ width: "100%", maxWidth: 460, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `2px solid ${theme.text.danger}`, padding: 18 }}>
            <h3 style={{ margin: "0 0 10px", color: theme.text.danger, flex: "0 0 auto" }}>🚨 Vos forces sont attaquées !</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14, minHeight: 0, overflowY: "auto" }}>
              {game.attackAlerts.map((a, k) => (
                <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "8px 10px", borderRadius: 8, background: theme.fill.dangerSubtle, fontSize: 13 }}>
                  <div>
                    <strong>{factionName(a.attackerCiv)}</strong> ({a.attackerName}) attaque {a.targetKind === "city" ? "votre ville" : "votre"} <strong>{a.targetName}</strong> : <strong>-{a.dmg} PV</strong>{a.destroyed ? (a.targetKind === "city" ? " · CAPTURÉE !" : " · DÉTRUITE !") : ""}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      centerOn(a.q, a.r, Math.max(1.05, cam.zoom));
                      setGame((p) => p ? { ...p, attackAlerts: [] } : p);
                    }}
                    style={btnStyle()}
                  >
                    📍 Voir
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setGame((p) => p ? { ...p, attackAlerts: [] } : p)} style={{ width: "100%", flex: "0 0 auto", padding: "10px", borderRadius: 8, border: "none", background: theme.text.danger, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>
              OK
            </button>
          </div>
        </div>
      )}

      {/* END TURN CONFIRMATION MODAL */}
      {endTurnConfirm && (() => {
        const { idleUnits, idleCities, needTech } = getPendingActions(game);
        const items: string[] = [];
        if (idleUnits.length > 0) items.push(`${idleUnits.length} unité${idleUnits.length > 1 ? "s n'ont" : " n'a"} pas encore joué`);
        if (idleCities.length > 0) items.push(`${idleCities.map((c) => c.name).join(", ")} : aucune construction en cours`);
        if (needTech) items.push("Aucune technologie en cours de recherche");
        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.58)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 49 }}>
            <div style={{ width: "100%", maxWidth: 420, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `1px solid ${theme.border.strong}`, padding: 18 }}>
              <h3 style={{ margin: "0 0 8px" }}>⚠ Actions restantes avant la fin du tour</h3>
              <ul style={{ margin: "0 0 14px", paddingLeft: 18, fontSize: 13, color: theme.text.secondary }}>
                {items.map((txt, k) => <li key={k} style={{ marginBottom: 4 }}>{txt}</li>)}
              </ul>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                <button type="button" onClick={() => setEndTurnConfirm(false)} style={btnStyle()}>{t(lang, "cancel")}</button>
                <button type="button" onClick={goToPendingAction} style={btnStyle(true)}>🎯 Aller à l'action</button>
                <button
                  type="button"
                  onClick={() => { setEndTurnConfirm(false); endTurnAndSave(); }}
                  style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: pDef.color, color: "#FFF", fontWeight: 700, cursor: "pointer", fontSize: 12 }}
                >
                  Terminer quand même ▶
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* WAR DECLARATION ALERT MODAL */}
      {game.warAlert && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ width: "100%", maxWidth: 440, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `2px solid ${theme.text.danger}`, padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 6 }}>🔥⚔🔥</div>
            <h2 style={{ margin: "0 0 6px", color: theme.text.danger }}>Déclaration de guerre !</h2>
            <p style={{ margin: "0 0 10px", fontSize: 14 }}>
              <strong>{tCiv(lang, game.warAlert.civId)}</strong> ({game.warAlert.leaderName}) vous déclare la guerre !
            </p>
            <div style={{ padding: 10, borderRadius: 8, background: theme.fill.dangerSubtle, fontSize: 13, marginBottom: 16 }}>
              Motif : {game.warAlert.reason}
            </div>
            <button type="button" onClick={() => setGame((p) => p ? { ...p, warAlert: null } : p)} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: theme.text.danger, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>
              Aux armes !
            </button>
          </div>
        </div>
      )}

      {/* BARBARIAN INVASIONS START / END */}
      {game.invasions?.notice && !game.darkAge?.notice && !game.victory && (
        <div role="dialog" aria-modal="true" aria-label={game.invasions.notice.kind === "start" ? "Début des Invasions Barbares" : "Fin des Invasions Barbares"} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 57, boxSizing: "border-box" }}>
          <div style={{ width: "100%", maxWidth: 440, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: "2px solid " + theme.text.danger, padding: 20 }}>
            {game.invasions.notice.kind === "start" ? (
              <>
                <h2 style={{ margin: "0 0 10px", color: theme.text.danger }}>🔥 Les Invasions Barbares !</h2>
                <p style={{ margin: "0 0 10px", lineHeight: 1.5 }}>Les frontières cèdent. Des peuples entiers marchent sur les cités, et le ciel s'emplit de fumée. Pendant <strong>20 tours</strong>, le monde subit les Invasions Barbares.</p>
                <ul style={{ margin: "0 0 16px", paddingLeft: 20, lineHeight: 1.5 }}>
                  <li>⚔ <strong>{game.invasions.notice.count} unités barbares d'élite</strong> sont apparues partout sur la carte : Chefs de guerre barbares et Cavaliers des steppes.</li>
                  <li>🐎 Des renforts arriveront tous les 2 tours, dans la limite de 120 Barbares.</li>
                  <li>🏛 Toute ville prise rejoint le Royaume Vandale. Fortifiez vos cités et rassemblez vos armées !</li>
                </ul>
              </>
            ) : (
              <>
                <h2 style={{ margin: "0 0 10px" }}>☀ Fin des Invasions Barbares</h2>
                <p style={{ margin: "0 0 16px", lineHeight: 1.5 }}>Après <strong>20 tours</strong>, les Invasions Barbares prennent fin. Les renforts ont cessé et les hordes excédentaires se dispersent progressivement. Les villes conquises restent au Royaume Vandale tant que vous ne les reprenez pas.</p>
              </>
            )}
            <button type="button" onClick={() => setGame((p) => p && p.invasions ? { ...p, invasions: { ...p.invasions, notice: null } } : p)} style={{ ...btnStyle(true), width: "100%", minHeight: 42 }}>{lang === "en" ? "Continue" : "Continuer"}</button>
          </div>
        </div>
      )}

      {/* DARK AGE START / END */}
      {game.darkAge?.notice && !game.victory && (
        <div role="dialog" aria-modal="true" aria-label={game.darkAge.notice.kind === "start" ? "Début de l'Âge sombre" : "Fin de l'Âge sombre"} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 57, boxSizing: "border-box" }}>
          <div style={{ width: "100%", maxWidth: 440, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: `2px solid ${theme.border.strong}`, padding: 20 }}>
            {game.darkAge.notice.kind === "start" ? (
              <>
                <h2 style={{ margin: "0 0 10px" }}>{lang === "en" ? "🌑 Dark Age Begins" : "🌑 Début de l'Âge sombre"}</h2>
                <p style={{ margin: "0 0 10px" }}>Un Âge sombre s'abat sur le monde entier pendant <strong>10 tours</strong> ({tEra(lang, game.darkAge.notice.era)}).</p>
                <ul style={{ margin: "0 0 16px", paddingLeft: 20, lineHeight: 1.5 }}>
                  <li>⚔ <strong>Une cinquantaine de guerriers barbares</strong> viennent d'apparaître partout sur la carte, et d'autres hordes arriveront fréquemment. Fortifiez vos unités et défendez vos villes.</li>
                  <li>🌾 La <strong>croissance de toutes les villes est divisée par 2</strong>.</li>
                </ul>
              </>
            ) : (
              <>
                <h2 style={{ margin: "0 0 10px" }}>☀ Fin de l'Âge sombre</h2>
                <p style={{ margin: "0 0 16px", lineHeight: 1.5 }}>Les 10 tours d'Âge sombre sont terminés. Le monde revient à la normale : toutes les villes retrouvent leur <strong>croissance habituelle</strong> et les Barbares apparaissent de nouveau à leur rythme habituel. Les Barbares déjà présents restent sur la carte.</p>
              </>
            )}
            <button type="button" onClick={() => setGame((p) => p && p.darkAge ? { ...p, darkAge: { ...p.darkAge, notice: null } } : p)} style={{ ...btnStyle(true), width: "100%", minHeight: 42 }}>{lang === "en" ? "Continue" : "Continuer"}</button>
          </div>
        </div>
      )}

      {/* INTRODUCTION TOUR 1 */}
      {introStep > 0 && !game.victory && (
        <div role="dialog" aria-modal="true" aria-label="Introduction à la partie" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, zIndex: 58, boxSizing: "border-box" }}>
          <div style={{ width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: "2px solid " + pDef.color, padding: 16, fontSize: 14, lineHeight: 1.45 }}>
            <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 4 }}>Tour {game.turn} · {introStep} / 2</div>
            {introStep === 1 ? (
              <div>
                <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>Premiers pas</h2>
                {pCiv.founder && <p style={{ margin: "0 0 10px" }}>Bienvenue, <strong>{pCiv.founder.name}</strong>. Le destin de votre civilisation ({pDef.name}) est entre vos mains.</p>}
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  <div>⛺ <strong>Fondez votre première ville</strong> avec votre Colon : sélectionnez-le puis touchez « Fonder une ville ».</div>
                  <div>{lang === "en"
  ? <>🌾 A new city starts with <strong>its center and the first ring</strong>. 🎭 Culture and 🪙 Gold purchases extend its borders, up to <strong>36 tiles</strong> within a radius of 3. Natural wonders provide very high yields and unique bonuses. <strong>Max 2 citizens</strong> from the same city can work each one, and each gets the full yield.</>
  : <>🌾 Une nouvelle ville commence avec <strong>son centre et le premier anneau</strong>. La 🎭 Culture et l'achat 🪙 contre de l'Or étendent ses frontières, jusqu'à <strong>36 cases</strong> dans un rayon de 3. Les merveilles naturelles offrent de très hauts rendements et des bonus uniques. <strong>2 citoyens max</strong> de la même ville peuvent exploiter chacune d'elles, et chacun reçoit le rendement complet.</>}</div>
                  <div>🧼 Surveillez l'<strong>Hygiène dès 6 de population</strong> : sans amélioration, la croissance baisse de 25 % par habitant supplémentaire et se bloque à 9 habitants.</div>
                  <div>⚔ Respectez le <strong>cap militaire</strong> : 2 habitants permettent d'entretenir 1 unité. Au-delà, l'entretien augmente fortement.</div>
                </div>
              </div>
            ) : (
              <div>
                <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>Les 5 Conditions de Victoire</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {victoryProgress(game).map((v) => (
                    <div key={v.id}><strong>{v.name}</strong><div style={{ color: theme.text.secondary }}>{v.short}</div></div>
                  ))}
                </div>
                <p style={{ margin: "12px 0 0" }}>L'onglet <strong>📖 Règles</strong> reste disponible à tout moment dans <strong>☰ Menu</strong>.</p>
              </div>
            )}
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              {introStep === 1 ? (
                <>
                  <button type="button" onClick={() => setIntroStep(0)} style={{ ...btnStyle(), flex: 1, minHeight: 44 }}>Passer</button>
                  <button type="button" onClick={() => setIntroStep(2)} style={{ flex: 1, minHeight: 44, borderRadius: theme.radius.md, border: "none", background: pDef.color, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>Suivant</button>
                </>
              ) : (
                <button type="button" onClick={() => setIntroStep(0)} style={{ flex: 1, minHeight: 44, borderRadius: theme.radius.md, border: "none", background: pDef.color, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>Commencer</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ERA SPECIALIZATION */}
      {!pCiv.spec && !game.victory && introStep === 0 && !mpLocked && !hsPrivacyOpen && (
        <div role="dialog" aria-modal="true" aria-label="Choisir une spécialisation d'ère" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, zIndex: 55 }}>
          <div style={{ width: "100%", maxWidth: 620, maxHeight: "90vh", overflowY: "auto", background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `2px solid ${pDef.color}`, padding: 16 }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 20 }}>Spécialisation — {tEra(lang, getCivEra(pCiv))}</h2>
            <p style={{ margin: "0 0 12px", fontSize: 13, color: theme.text.secondary }}>Choisissez un bonus, actif jusqu'à la fin de cette ère. Vous ferez un nouveau choix à chaque changement d'ère.</p>
            {game.discovery && <div style={{ padding: 8, marginBottom: 12, borderRadius: 8, background: theme.fill.accentSubtle, fontSize: 12 }}><strong>{game.discovery.title}</strong> — {game.discovery.body}</div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
              {(Object.keys(SPECS) as SpecId[]).map((id) => (
                <button key={id} type="button" onClick={() => setGame((prev) => {
                  if (!prev || prev.civs[prev.playerCiv].spec) return prev;
                  const g: GameState = { ...prev, civs: { ...prev.civs, [prev.playerCiv]: { ...prev.civs[prev.playerCiv], spec: id } }, units: prev.units.map((u) => ({ ...u })), log: [`✦ Spécialisation choisie : ${SPECS[id].name} (${SPECS[id].desc}).`, ...prev.log] };
                  for (const u of g.units) if (u.owner === g.playerCiv) applyLogistics(g, u);
                  g.fog = recomputeFog(g);
                  return g;
                })} style={{ textAlign: "left", padding: 12, minHeight: 64, borderRadius: theme.radius.md, cursor: "pointer", background: theme.bg.subtle, color: theme.text.primary, border: `1px solid ${theme.border.default}` }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{SPECS[id].name}</div>
                  <div style={{ fontSize: 13, color: theme.text.secondary, marginTop: 3 }}>{SPECS[id].desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}


      {/* V10 : RÉBELLION URBAINE ET ÉVÉNEMENTS À CHOIX */}
      {(() => {
        const blocked = game.victory || introStep > 0 || !pCiv.spec || modal !== "none" || endTurnConfirm
          || game.attackAlerts.length > 0 || !!game.warAlert || !!game.darkAge?.notice || !!game.invasions?.notice;
        if (blocked) return null;
        if (game.cityRebellionAlerts?.length) {
          return (
            <div role="dialog" aria-modal="true" aria-label="Rébellion urbaine" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, zIndex: 59, boxSizing: "border-box" }}>
              <div style={{ width: "100%", maxWidth: 460, maxHeight: "100%", overflowY: "auto", boxSizing: "border-box", background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: "2px solid " + theme.text.danger, padding: 18 }}>
                <h2 style={{ margin: "0 0 12px", color: theme.text.danger }}>🔥 Rébellion urbaine !</h2>
                {game.cityRebellionAlerts.map((msg, i) => <p key={i} style={{ lineHeight: 1.5 }}>{msg}</p>)}
                <p style={{ lineHeight: 1.5, color: theme.text.secondary }}>Fortifiez une unité militaire dans chacune de vos autres villes pour maintenir leur loyauté.</p>
                <button type="button" onClick={() => setGame((p) => p ? { ...p, cityRebellionAlerts: [] } : p)} style={{ ...btnStyle(true), width: "100%", minHeight: 44 }}>{lang === "en" ? "Continue" : "Continuer"}</button>
              </div>
            </div>
          );
        }
        const catastrophe = game.catastrophes?.pending[0];
        if (catastrophe) {
          const def = CATASTROPHE_MAP[catastrophe.id];
          const city = catastropheCity(game, catastrophe, game.playerCiv);
          if (def) return (
            <div role="dialog" aria-modal="true" aria-label={"Catastrophe : " + def.title} data-testid="catastrophe-modal" style={{ position: "fixed", inset: 0, background: "rgba(30,5,0,0.78)", display: "flex", alignItems: "center", justifyContent: "center", padding: 10, zIndex: 59, boxSizing: "border-box" }}>
              <div style={{ width: "100%", maxWidth: 520, maxHeight: "calc(100dvh - 20px)", overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", touchAction: "pan-y", boxSizing: "border-box", background: "linear-gradient(160deg, #641b12 0%, #3d160f 55%, #512b0b 100%)", color: "#FFF4DC", borderRadius: theme.radius.xl, border: "2px solid #F0A33A", boxShadow: "0 0 32px rgba(220,80,20,0.55)", padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#FFD27A", marginBottom: 6 }}>⚠ CATASTROPHE · {tCiv(lang, def.civ)} · {lang === "en" ? "Era" : "Ère"} {catastrophe.era}{city ? " · " + city.name : ""}</div>
                <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#FFF4DC" }}>{def.icon} {tCatastrophe(lang, catastrophe.id).title}</h2>
                <p style={{ margin: "0 0 8px", lineHeight: 1.5, fontSize: 14 }}>{tCatastrophe(lang, catastrophe.id).text.replaceAll("{city}", city?.name ?? (lang === "en" ? "your empire" : "votre empire"))}</p>
                <div style={{ fontSize: 12, color: "#FFE2AE", marginBottom: 12 }}>{lang === "en" ? "Available Treasury:" : "Trésor disponible :"} 🪙 {fmtGold(pCiv.gold)} {lang === "en" ? "Gold" : "Or"}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {city ? def.labels.map((label, i) => {
                    const effect = catastropheEffect(game, catastrophe, i, game.playerCiv);
                    const cost = Math.max(0, -effect.gold);
                    const disabled = i === 0 && pCiv.gold < cost;
                    return (
                      <button key={i} type="button" data-catastrophe-choice={i} disabled={disabled} onClick={() => setGame((p) => p ? resolveCatastrophe(p, i) : p)}
                        style={{ width: "100%", minHeight: 48, padding: "10px 12px", textAlign: "left", whiteSpace: "normal", overflowWrap: "anywhere", borderRadius: 8, border: "1px solid #D99A45", background: "#FFF4DC", color: "#3D160F", font: "inherit", opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>{label}</div>
                        <div style={{ fontSize: 12, marginTop: 4, lineHeight: 1.4 }}>{catastropheEffectText(game, catastrophe, i, game.playerCiv)}</div>
                        {disabled && <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4, color: "#A32012" }}>Or insuffisant : il manque {fmtGold(cost - pCiv.gold)} Or.</div>}
                      </button>
                    );
                  }) : <button type="button" onClick={() => setGame((p) => p ? resolveCatastrophe(p, 1) : p)} style={btnStyle(true)}>{lang === "en" ? "Continue" : "Continuer"}</button>}
                </div>
              </div>
            </div>
          );
        }
        const pending = game.choiceEvents?.pending;
        if (!pending) return null;
        const ev = CHOICE_EVENT_MAP[pending.id];
        const city = eventCity(game, pending.cityId);
        if (!ev || !city) return null;
        return (
          <div role="dialog" aria-modal="true" aria-label={ev.title} data-testid="choice-event" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 10, zIndex: 59, boxSizing: "border-box" }}>
            <div data-testid="choice-event-panel" style={{ width: "100%", maxWidth: 520, maxHeight: "calc(100dvh - 20px)", overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", touchAction: "pan-y", boxSizing: "border-box", background: theme.bg.elevated, color: theme.text.primary, borderRadius: theme.radius.xl, border: "2px solid " + pDef.color, padding: 16 }}>
              <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 6 }}>{tEventFamily(lang, EVENT_FAMILIES[ev.family])} · {lang === "en" ? "Era" : "Ère"} {pending.era} · {city.name}</div>
              <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>{ev.icon} {ev.title}</h2>
              <p style={{ margin: "0 0 8px", lineHeight: 1.5, fontSize: 14 }}>{ev.text.replaceAll("{city}", city.name)}</p>
              <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 12 }}>Trésor disponible : 🪙 {fmtGold(pCiv.gold)} Or</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {ev.choices.map((choice, i) => {
                  const effect = resolvedEventEffect(game, choice.effect, city, pending.era);
                  const cost = Math.max(0, -(effect.gold ?? 0));
                  const disabled = pCiv.gold < cost;
                  return (
                    <button key={i} type="button" disabled={disabled} onClick={() => setGame((p) => p ? resolveChoiceEvent(p, i) : p)}
                      style={{ ...btnStyle(), width: "100%", minHeight: 48, padding: "10px 12px", textAlign: "left", whiteSpace: "normal", overflowWrap: "anywhere", opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{choice.label}</div>
                      <div style={{ fontSize: 12, fontWeight: 400, marginTop: 4, lineHeight: 1.4 }}>{eventEffectText(game, effect, city)}</div>
                      {disabled && <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4, color: theme.text.danger }}>Or insuffisant : il manque {fmtGold(cost - pCiv.gold)} Or.</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}



      {(modal === "scores" || modal === "charts") && game && (
        <div role="dialog" aria-modal="true" aria-label={lang === "en" ? "Scores" : "Scores"} data-testid="scores-modal" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.62)", zIndex: 70, display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 8, boxSizing: "border-box" }}>
          <div style={{ width: "100%", maxWidth: 720, maxHeight: "92dvh", overflowY: "auto", background: theme.bg.elevated, color: theme.text.primary, borderRadius: 16, padding: 12, boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <strong style={{ fontSize: 16 }}>{modal === "charts" ? (lang === "en" ? "📈 Charts & timeline" : "📈 Graphiques & chronologie") : (lang === "en" ? "🏆 Live scores" : "🏆 Scores en temps réel")}</strong>
              <button type="button" data-testid="scores-close" onClick={() => setModal("none")} style={compactBtn}>✕</button>
            </div>
            {modal === "scores" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {scoreboard(game).map((s, i) => {
                  const known = s.known || s.civ === game.playerCiv;
                  return (
                    <div key={s.civ} data-testid={"score-row-" + s.civ} style={{ padding: 8, borderRadius: 10, background: theme.bg.subtle, border: "1px solid " + (s.civ === game.playerCiv ? CIVS[s.civ].color : theme.border.default) }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontWeight: 700 }}>
                        <span>{i + 1}. {known ? tCiv(lang, s.civ) : (lang === "en" ? "Unknown civilization" : "Civilisation inconnue")}</span>
                        <span>{s.total}</span>
                      </div>
                      <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 3, lineHeight: 1.45 }}>
                        {lang === "en"
                          ? `Pop ${s.pop} (+${s.population}) · Cities ${s.cities / 10} (+${s.cities}) · Techs ${s.techCount} (+${s.science}) · Army ${s.armyCount} (+${s.army}) · Wonders ${s.wonderCount} (+${s.wonders}) · Gold/trade +${s.economy}`
                          : `Pop ${s.pop} (+${s.population}) · Villes ${s.cities / 10} (+${s.cities}) · Techs ${s.techCount} (+${s.science}) · Armée ${s.armyCount} (+${s.army}) · Merveilles ${s.wonderCount} (+${s.wonders}) · Or/commerce +${s.economy}`}
                      </div>
                    </div>
                  );
                })}
                <p style={{ fontSize: 11, color: theme.text.secondary, margin: "4px 0" }}>
                  {lang === "en"
                    ? "Score = population × 2 + cities × 10 + technologies × 3 + military units × 3 + wonders × 12 + gold ÷ 5 + trade income × 2. Unmet civilizations are shown as “Unknown civilization”."
                    : "Score = population × 2 + villes × 10 + technologies × 3 + unités militaires × 3 + Merveilles × 12 + Or ÷ 5 + revenu commercial × 2. Les civilisations non rencontrées apparaissent comme « Civilisation inconnue »."}
                </p>
                <button type="button" data-testid="open-charts-btn" onClick={() => setModal("charts")} style={btnStyle(true)}>{lang === "en" ? "📈 View charts" : "📈 Voir les graphiques"}</button>
              </div>
            )}
            {modal === "charts" && (() => {
              const hist = game.history;
              const turns = hist?.turns ?? [];
              const metrics = [
                ["score", lang === "en" ? "Score" : "Score"],
                ["pop", lang === "en" ? "Population" : "Population"],
                ["science", lang === "en" ? "Science" : "Science"],
                ["army", lang === "en" ? "Army" : "Armée"],
                ["cities", lang === "en" ? "Cities" : "Villes"],
              ] as const;
              const series = ALL_CIVS.map((cid) => ({ cid, pts: hist?.civs?.[cid] ?? [] })).filter((s) => s.pts.length > 0);
              const values = series.flatMap((s) => s.pts.map((p) => p[chartMetric]));
              const maxV = Math.max(1, ...values);
              const W = 340, H = 180, pad = 22;
              const xAt = (i: number) => pad + (turns.length <= 1 ? 0 : (i / (turns.length - 1)) * (W - pad * 2));
              const yAt = (v: number) => H - pad - (v / maxV) * (H - pad * 2);
              return (
                <div>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
                    {metrics.map(([id, label]) => (
                      <button key={id} type="button" data-testid={"chart-metric-" + id} onClick={() => setChartMetric(id)} style={{ ...compactBtn, fontWeight: chartMetric === id ? 700 : 500 }}>{label}</button>
                    ))}
                  </div>
                  {turns.length === 0 ? (
                    <p style={{ fontSize: 13 }}>{lang === "en" ? "No history recorded yet." : "Aucun historique enregistré pour l'instant."}</p>
                  ) : (
                    <svg data-testid="history-chart" viewBox={`0 0 ${W} ${H}`} width="100%" height="180" role="img" aria-label={lang === "en" ? "History chart" : "Graphique d'historique"}>
                      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#888" strokeWidth="1" />
                      <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke="#888" strokeWidth="1" />
                      {series.map((s) => (
                        <polyline key={s.cid} fill="none" stroke={CIVS[s.cid].color} strokeWidth="2"
                          points={s.pts.map((p, i) => `${xAt(i)},${yAt(p[chartMetric])}`).join(" ")} />
                      ))}
                    </svg>
                  )}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: 11, margin: "6px 0" }}>
                    {series.map((s) => <span key={s.cid} style={{ color: CIVS[s.cid].color, fontWeight: 700 }}>{s.cid === game.playerCiv || game.civs[s.cid]?.diplo?.[game.playerCiv]?.met ? tCiv(lang, s.cid) : (lang === "en" ? "Unknown" : "Inconnue")}</span>)}
                  </div>
                  <strong style={{ fontSize: 13 }}>{lang === "en" ? "Timeline" : "Chronologie"}</strong>
                  <div data-testid="history-timeline" style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                    {(hist?.moments ?? []).length === 0 && <span style={{ color: theme.text.secondary }}>{lang === "en" ? "No major events yet." : "Aucun grand moment pour l'instant."}</span>}
                    {(hist?.moments ?? []).slice().reverse().slice(0, 80).map((m, i) => (
                      <div key={i}>{lang === "en" ? "Turn" : "Tour"} {m.turn} — {formatHistoryMoment(lang, m)}</div>
                    ))}
                  </div>
                  <button type="button" onClick={() => setModal("scores")} style={{ ...btnStyle(), marginTop: 8 }}>{lang === "en" ? "← Scores" : "← Scores"}</button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {combatPreview && game && (() => {
        const pv = previewCombat(game, combatPreview.attackerId, combatPreview.q, combatPreview.r);
        if (!pv) return null;
        return (
          <div role="dialog" aria-modal="true" data-testid="combat-preview" aria-label={lang === "en" ? "Combat preview" : "Aperçu du combat"} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.62)", zIndex: 75, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, boxSizing: "border-box" }}>
            <div style={{ width: "100%", maxWidth: 420, maxHeight: "90dvh", overflowY: "auto", background: theme.bg.elevated, color: theme.text.primary, borderRadius: 16, padding: 14, boxSizing: "border-box" }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>{lang === "en" ? "⚔ Combat preview" : "⚔ Aperçu du combat"}</h2>
              <p style={{ margin: "0 0 6px", fontSize: 13 }}>{tUnit(lang, pv.attackerType)} → {pv.kind === "unit" && pv.targetType ? tUnit(lang, pv.targetType) : pv.targetName}</p>
              <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                <div>{lang === "en" ? "Victory chance" : "Chance de victoire"} : <strong>{pv.winChance} %</strong></div>
                <div>{lang === "en" ? "Damage dealt" : "Dégâts infligés"} : <strong>{pv.damageDealt}</strong> {lang === "en" ? "HP" : "PV"} ({pv.targetHp}/{pv.targetMaxHp})</div>
                <div>{lang === "en" ? "Damage taken" : "Dégâts subis"} : <strong>{pv.damageTaken}</strong> {lang === "en" ? "HP" : "PV"} ({pv.attackerHp}/{pv.attackerMaxHp})</div>
                <div>{lang === "en" ? "Attack" : "Attaque"} {pv.attack} · {lang === "en" ? "Defense" : "Défense"} {pv.defense}</div>
                <div>{lang === "en" ? "If attacks repeat" : "Si les attaques se répètent"} : {pv.duelWin ? (lang === "en" ? "victory" : "victoire") : (lang === "en" ? "defeat" : "défaite")} ({pv.attacksToDestroy} {lang === "en" ? "attacks" : "attaques"})</div>
                {pv.declaresWar && <div style={{ color: theme.text.danger, fontWeight: 700 }}>{lang === "en" ? "This attack declares war." : "Cette attaque déclare la guerre."}</div>}
              </div>
              {pv.modifiers.length > 0 && (
                <ul style={{ margin: "8px 0", paddingLeft: 18, fontSize: 12 }}>
                  {pv.modifiers.map((m, i) => <li key={i}>{formatCombatModifier(lang, m)}</li>)}
                </ul>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
                <button type="button" data-testid="combat-cancel" onClick={() => setCombatPreview(null)} style={btnStyle()}>{lang === "en" ? "Cancel" : "Annuler"}</button>
                <button type="button" data-testid="combat-attack" onClick={() => {
                  const target = combatPreview;
                  setCombatPreview(null);
                  setGame((prev) => prev ? resolvePlayerAttack(prev, target.attackerId, target.q, target.r) : prev);
                }} style={btnStyle(true)}>{lang === "en" ? "⚔ Attack" : "⚔ Attaquer"}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* VICTORY / DEFEAT OVERLAY */}
      {game.victory && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 60 }}>
          <div style={{ width: "100%", maxWidth: 440, background: theme.bg.elevated, borderRadius: theme.radius.xl, border: `2px solid ${pDef.color}`, padding: 22, textAlign: "center" }}>
            <div style={{ fontSize: 36 }}>{game.victory === "win" ? "🏆" : "💀"}</div>
            <h2 style={{ margin: "8px 0" }}>{game.victory === "win" ? (lang === "en" ? "Imperial Victory!" : "Victoire impériale !") : (lang === "en" ? "Defeat" : "Défaite")}</h2>
            <p style={{ fontSize: 14, color: theme.text.secondary, marginBottom: 16 }}>{tText(lang, game.victoryMsg ?? "")}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button type="button" data-testid="endgame-charts-btn" onClick={() => setModal("charts")} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: theme.fill.primary, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>
                {lang === "en" ? "📈 Charts & timeline" : "📈 Graphiques & chronologie"}
              </button>
              <button type="button" onClick={() => { setGame(null); setSetup(initialSetup()); setIntroStep(0); }} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: pDef.color, color: "#FFF", fontWeight: 700, cursor: "pointer" }}>
                {lang === "en" ? "New Game" : "Nouvelle partie"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
