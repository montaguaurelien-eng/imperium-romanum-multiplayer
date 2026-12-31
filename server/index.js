import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import {
  CIV_IDS,
  CIVS,
  initMultiplayerGame,
  projectStateForCiv,
  mergePlayerTurn,
  runEndTurn,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  applyHumanDiploAction,
} from "./engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "../dist");
const DATA_DIR = process.env.DATA_DIR || "/tmp/imperium-rooms";
const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const ROOM_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const STARTED_AT = Date.now();

fs.mkdirSync(DATA_DIR, { recursive: true });

// ─── MIME TYPES ─────────────────────────────────────────────────────────────
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// ─── ROOM STORAGE ───────────────────────────────────────────────────────────
/** @type {Map<string, any>} */
const rooms = new Map();
/** @type {Map<string, Set<import("ws").WebSocket>>} */
const roomSockets = new Map();

const CODE_PREFIXES = ["ROMA", "SPQR", "MARE", "CAES", "PAX", "LEG", "AURE", "CONS"];
function generateRoomCode() {
  for (let i = 0; i < 40; i++) {
    const pre = CODE_PREFIXES[Math.floor(Math.random() * CODE_PREFIXES.length)];
    const num = String(1000 + Math.floor(Math.random() * 9000));
    const code = `${pre}-${num}`;
    if (!rooms.has(code)) return code;
  }
  return "ROMA-" + crypto.randomBytes(2).toString("hex").toUpperCase();
}

function roomFilePath(code) {
  const safe = code.replace(/[^A-Z0-9-]/g, "");
  return path.join(DATA_DIR, `${safe}.json`);
}

function saveRoomToDisk(room) {
  try {
    room.updatedAt = Date.now();
    const file = roomFilePath(room.code);
    const tmp = file + ".tmp";
    const serializable = {
      ...room,
      players: room.players.map((p) => ({ ...p, connected: false })),
      activeVisibleUnitIds: Array.from(room.activeVisibleUnitIds || []),
      activeVisibleCityIds: Array.from(room.activeVisibleCityIds || []),
    };
    fs.writeFileSync(tmp, JSON.stringify(serializable));
    fs.renameSync(tmp, file);
  } catch (err) {
    console.error("[saveRoomToDisk]", room.code, err?.message || err);
  }
}

function loadRoomsFromDisk() {
  const now = Date.now();
  let loaded = 0;
  let cleaned = 0;
  try {
    for (const name of fs.readdirSync(DATA_DIR)) {
      if (!name.endsWith(".json")) continue;
      const full = path.join(DATA_DIR, name);
      try {
        const raw = JSON.parse(fs.readFileSync(full, "utf8"));
        if (!raw || !raw.code || now - (raw.updatedAt || 0) > ROOM_TTL_MS) {
          fs.unlinkSync(full);
          cleaned++;
          continue;
        }
        raw.activeVisibleUnitIds = new Set(raw.activeVisibleUnitIds || []);
        raw.activeVisibleCityIds = new Set(raw.activeVisibleCityIds || []);
        for (const p of raw.players || []) p.connected = false;
        rooms.set(raw.code, raw);
        loaded++;
      } catch {
        try { fs.unlinkSync(full); } catch {}
      }
    }
  } catch (err) {
    console.error("[loadRoomsFromDisk]", err?.message || err);
  }
  console.log(`[rooms] loaded ${loaded}, cleaned ${cleaned} expired`);
}

function cleanupExpiredRooms() {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const sockets = roomSockets.get(code);
    const hasConnected = sockets && sockets.size > 0;
    if (!hasConnected && now - (room.updatedAt || 0) > ROOM_TTL_MS) {
      rooms.delete(code);
      roomSockets.delete(code);
      try { fs.unlinkSync(roomFilePath(code)); } catch {}
    }
  }
}

loadRoomsFromDisk();
setInterval(cleanupExpiredRooms, 60 * 60 * 1000).unref();

// ─── ROOM HELPERS ───────────────────────────────────────────────────────────
function activeCivOf(room) {
  if (room.status !== "playing" || !room.turnOrder?.length) return null;
  return room.turnOrder[room.activeTurnIndex] ?? null;
}

function buildRoomPayload(room, forPlayer) {
  return {
    code: room.code,
    status: room.status,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      civ: p.civ,
      isHost: p.id === room.hostId,
      ready: !!p.ready,
      connected: !!p.connected,
      hasFounder: !!p.founder,
      founderName: p.founder?.name,
      founderTitle: p.founder?.title,
    })),
    turnOrder: room.turnOrder || [],
    activeCiv: activeCivOf(room),
    turn: room.masterState?.turn ?? 0,
    myPlayerId: forPlayer.id,
    myCiv: forPlayer.civ,
    isHost: forPlayer.id === room.hostId,
    proposals: room.proposals || [],
    chat: (room.chat || []).slice(-60),
    updatedAt: room.updatedAt,
  };
}

function sendJson(ws, payload) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function prepareActiveTurnProjection(room) {
  if (room.status !== "playing" || !room.masterState) return;
  const activeCiv = activeCivOf(room);
  if (!activeCiv) return;
  const proj = projectStateForCiv(room.masterState, activeCiv, room.fogByCiv[activeCiv], true);
  room.fogByCiv[activeCiv] = proj.fog;
  room.activeVisibleUnitIds = new Set(proj.visibleUnitIds);
  room.activeVisibleCityIds = new Set(proj.visibleCityIds);
}

function projectForPlayer(room, player) {
  if (room.status !== "playing" || !room.masterState) return undefined;
  const isMyTurn = activeCivOf(room) === player.civ;
  const proj = projectStateForCiv(room.masterState, player.civ, room.fogByCiv[player.civ], isMyTurn);
  room.fogByCiv[player.civ] = proj.fog;
  if (isMyTurn) {
    room.activeVisibleUnitIds = new Set(proj.visibleUnitIds);
    room.activeVisibleCityIds = new Set(proj.visibleCityIds);
  }
  return proj.view;
}

function broadcastRoom(room, opts = {}) {
  const sockets = roomSockets.get(room.code);
  if (!sockets) return;
  for (const ws of sockets) {
    const player = room.players.find((p) => p.id === ws._playerId);
    if (!player) continue;
    const msg = {
      type: "room_update",
      room: buildRoomPayload(room, player),
      ...(opts.includeGame ? { game: projectForPlayer(room, player) } : {}),
      ...(opts.turnChanged ? { turnChanged: true } : {}),
      ...(opts.notice ? { notice: opts.notice } : {}),
    };
    sendJson(ws, msg);
  }
}

function broadcastChat(room, message) {
  const sockets = roomSockets.get(room.code);
  if (!sockets) return;
  for (const ws of sockets) {
    sendJson(ws, { type: "chat_message", message });
  }
}

function broadcastDiplo(room, opts = {}) {
  const sockets = roomSockets.get(room.code);
  if (!sockets) return;
  for (const ws of sockets) {
    const player = room.players.find((p) => p.id === ws._playerId);
    if (!player) continue;
    sendJson(ws, {
      type: "diplo_update",
      proposals: room.proposals || [],
      ...(opts.notice ? { notice: opts.notice } : {}),
      ...(opts.includeGame ? { game: projectForPlayer(room, player) } : {}),
    });
  }
}

function attachSocket(room, ws, player) {
  // Detach from any previous room
  if (ws._roomCode && ws._roomCode !== room.code) {
    const prevSet = roomSockets.get(ws._roomCode);
    if (prevSet) prevSet.delete(ws);
  }
  ws._roomCode = room.code;
  ws._playerId = player.id;
  player.connected = true;
  if (!roomSockets.has(room.code)) roomSockets.set(room.code, new Set());
  roomSockets.get(room.code).add(ws);
}

// ─── HTTP SERVER ────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/healthz") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        ok: true,
        rooms: rooms.size,
        uptimeSec: Math.floor((Date.now() - STARTED_AT) / 1000),
      })
    );
    return;
  }

  // Static files from dist/
  let rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  let filePath = path.resolve(DIST_DIR, rel);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Client not built yet. Run npm run build.");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const isAsset = filePath.includes(path.sep + "assets" + path.sep);
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": isAsset ? "public, max-age=31536000, immutable" : "no-cache",
  });
  fs.createReadStream(filePath).pipe(res);
});

// ─── WEBSOCKET SERVER (/ws) ─────────────────────────────────────────────────
const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 * 1024 });

server.on("upgrade", (req, socket, head) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath !== "/ws") {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit("connection", ws, req);
  });
});

wss.on("connection", (ws) => {
  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString("utf8"));
    } catch {
      sendJson(ws, { type: "error", message: "Message JSON invalide." });
      return;
    }

    if (msg.type === "ping") {
      sendJson(ws, { type: "pong" });
      return;
    }

    if (msg.type === "create_room") {
      const name = String(msg.name || "Empereur").trim().slice(0, 24) || "Empereur";
      const civ = CIV_IDS.includes(msg.civ) ? msg.civ : "rome";
      const code = generateRoomCode();
      const playerId = crypto.randomUUID();
      const token = crypto.randomBytes(16).toString("hex");
      const player = {
        id: playerId,
        token,
        name,
        civ,
        ready: true,
        connected: true,
        founder: msg.founder || undefined,
      };
      const room = {
        code,
        hostId: playerId,
        status: "lobby",
        players: [player],
        turnOrder: [],
        activeTurnIndex: 0,
        masterState: null,
        fogByCiv: {},
        activeVisibleUnitIds: new Set(),
        activeVisibleCityIds: new Set(),
        proposals: [],
        chat: [
          {
            id: crypto.randomUUID(),
            senderName: "Système",
            senderCiv: null,
            text: `Salon ${code} créé par ${name} (${CIVS[civ].name}). Partagez le lien d'invitation !`,
            ts: Date.now(),
            system: true,
          },
        ],
        updatedAt: Date.now(),
      };
      rooms.set(code, room);
      attachSocket(room, ws, player);
      saveRoomToDisk(room);
      sendJson(ws, {
        type: "room_joined",
        token,
        room: buildRoomPayload(room, player),
      });
      return;
    }

    if (msg.type === "join_room") {
      const code = String(msg.code || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        sendJson(ws, { type: "error", code: "ROOM_NOT_FOUND", message: `Salon "${code}" introuvable.` });
        return;
      }

      // Transparent reconnect with token
      if (msg.token) {
        const existing = room.players.find((p) => p.token === msg.token);
        if (existing) {
          attachSocket(room, ws, existing);
          const game = projectForPlayer(room, existing);
          sendJson(ws, {
            type: "room_joined",
            token: existing.token,
            room: buildRoomPayload(room, existing),
            ...(game ? { game } : {}),
          });
          broadcastRoom(room, { includeGame: false });
          return;
        }
      }

      if (room.status !== "lobby") {
        sendJson(ws, { type: "error", code: "ALREADY_STARTED", message: "Cette partie a déjà commencé." });
        return;
      }
      if (room.players.length >= CIV_IDS.length) {
        sendJson(ws, { type: "error", code: "ROOM_FULL", message: "Ce salon est complet (5 joueurs max)." });
        return;
      }

      const taken = new Set(room.players.map((p) => p.civ));
      const requestedCiv = CIV_IDS.includes(msg.civ) && !taken.has(msg.civ) ? msg.civ : CIV_IDS.find((c) => !taken.has(c));
      if (!requestedCiv) {
        sendJson(ws, { type: "error", message: "Aucune civilisation disponible." });
        return;
      }

      const name = String(msg.name || `Joueur ${room.players.length + 1}`).trim().slice(0, 24) || `Joueur ${room.players.length + 1}`;
      const playerId = crypto.randomUUID();
      const token = crypto.randomBytes(16).toString("hex");
      const player = {
        id: playerId,
        token,
        name,
        civ: requestedCiv,
        ready: true,
        connected: true,
        founder: undefined,
      };
      room.players.push(player);
      const joinChat = {
        id: crypto.randomUUID(),
        senderName: "Système",
        senderCiv: null,
        text: `${name} rejoint le salon avec ${CIVS[requestedCiv].name}.`,
        ts: Date.now(),
        system: true,
      };
      room.chat.push(joinChat);
      attachSocket(room, ws, player);
      saveRoomToDisk(room);

      sendJson(ws, {
        type: "room_joined",
        token,
        room: buildRoomPayload(room, player),
      });
      broadcastRoom(room, { includeGame: false });
      return;
    }

    // All following messages require an active room & player
    const room = ws._roomCode ? rooms.get(ws._roomCode) : null;
    const player = room ? room.players.find((p) => p.id === ws._playerId) : null;
    if (!room || !player) {
      sendJson(ws, { type: "error", message: "Vous n'êtes connecté à aucun salon." });
      return;
    }

    if (msg.type === "update_player") {
      if (room.status !== "lobby") return;
      if (typeof msg.name === "string") {
        const trimmed = msg.name.trim().slice(0, 24);
        if (trimmed) player.name = trimmed;
      }
      if (typeof msg.civ === "string" && CIV_IDS.includes(msg.civ)) {
        const takenByOther = room.players.some((p) => p.id !== player.id && p.civ === msg.civ);
        if (takenByOther) {
          sendJson(ws, { type: "error", message: `${CIVS[msg.civ].name} est déjà choisie par un autre joueur.` });
          return;
        }
        if (player.civ !== msg.civ) {
          player.civ = msg.civ;
          player.founder = undefined; // reset founder if civ changed
        }
      }
      if (typeof msg.ready === "boolean") player.ready = msg.ready;
      if (msg.founder !== undefined) player.founder = msg.founder || undefined;
      saveRoomToDisk(room);
      broadcastRoom(room, { includeGame: false });
      return;
    }

    if (msg.type === "start_game") {
      if (player.id !== room.hostId) {
        sendJson(ws, { type: "error", message: "Seul l'hôte peut lancer la partie." });
        return;
      }
      if (room.status !== "lobby") return;
      if (room.players.length < 2) {
        sendJson(ws, { type: "error", message: "Il faut au moins 2 joueurs humains pour lancer la partie." });
        return;
      }

      const { game, fogByCiv } = initMultiplayerGame(
        room.players.map((p) => ({ civ: p.civ, name: p.name, founder: p.founder })),
        { mapType: msg.mapType ?? room.mapType, speed: msg.speed ?? room.speed, mapSize: msg.mapSize ?? room.mapSize, difficulty: msg.difficulty ?? room.difficulty, civCount: msg.civCount ?? room.civCount }
      );
      room.masterState = game;
      room.fogByCiv = fogByCiv;
      room.turnOrder = [...game.humanCivs];
      room.activeTurnIndex = 0;
      room.status = "playing";
      room.proposals = [];
      room.chat.push({
        id: crypto.randomUUID(),
        senderName: "Système",
        senderCiv: null,
        text: `⚔ La partie commence ! Tour 1 — Au tour de ${room.players.find((p) => p.civ === room.turnOrder[0])?.name || CIVS[room.turnOrder[0]].name}.`,
        ts: Date.now(),
        system: true,
      });
      prepareActiveTurnProjection(room);
      saveRoomToDisk(room);
      broadcastRoom(room, { includeGame: true, turnChanged: true });
      return;
    }

    if (msg.type === "sync_state") {
      if (room.status !== "playing" || !room.masterState || !msg.game) return;
      if (activeCivOf(room) !== player.civ) return;
      room.masterState = mergePlayerTurn(
        room.masterState,
        msg.game,
        player.civ,
        room.activeVisibleUnitIds,
        room.activeVisibleCityIds,
        room.fogByCiv
      );
      saveRoomToDisk(room);
      return;
    }

    if (msg.type === "end_turn") {
      if (room.status !== "playing" || !room.masterState || !msg.game) return;
      if (activeCivOf(room) !== player.civ) {
        sendJson(ws, { type: "error", message: "Ce n'est pas votre tour." });
        return;
      }

      // 1. Merge active player's turn into masterState
      room.masterState = mergePlayerTurn(
        room.masterState,
        msg.game,
        player.civ,
        room.activeVisibleUnitIds,
        room.activeVisibleCityIds,
        room.fogByCiv
      );

      // 2. Find next alive human player in turnOrder
      let nextIdx = room.activeTurnIndex + 1;
      while (nextIdx < room.turnOrder.length && !room.masterState.civs[room.turnOrder[nextIdx]]?.alive) {
        nextIdx++;
      }

      let notice = "";
      if (nextIdx >= room.turnOrder.length) {
        // Last human finished -> execute full world turn (AI, barbarians, economy, tech, dark age, invasions, catastrophes) ONCE!
        room.masterState = runEndTurn(room.masterState);
        for (const hcid of room.turnOrder) {
          room.fogByCiv[hcid] = recomputeFogForCiv(room.masterState, hcid, room.fogByCiv[hcid]);
          checkMeetingsForCiv(room.masterState, hcid, room.fogByCiv[hcid]);
        }
        // Reset to first alive human
        let firstAlive = room.turnOrder.findIndex((c) => room.masterState.civs[c]?.alive);
        if (firstAlive < 0) firstAlive = 0;
        room.activeTurnIndex = firstAlive;
        const nextPlayer = room.players.find((p) => p.civ === room.turnOrder[firstAlive]);
        notice = `Tour ${room.masterState.turn} — À ${nextPlayer?.name || CIVS[room.turnOrder[firstAlive]].name} de jouer !`;
      } else {
        room.activeTurnIndex = nextIdx;
        const nextPlayer = room.players.find((p) => p.civ === room.turnOrder[nextIdx]);
        notice = `À ${nextPlayer?.name || CIVS[room.turnOrder[nextIdx]].name} (${CIVS[room.turnOrder[nextIdx]].name}) de jouer !`;
      }

      prepareActiveTurnProjection(room);
      saveRoomToDisk(room);
      broadcastRoom(room, { includeGame: true, turnChanged: true, notice });
      return;
    }

    if (msg.type === "chat_send") {
      const text = String(msg.text || "").trim().slice(0, 400);
      if (!text) return;
      const chatMsg = {
        id: crypto.randomUUID(),
        senderName: player.name,
        senderCiv: player.civ,
        text,
        ts: Date.now(),
      };
      room.chat.push(chatMsg);
      if (room.chat.length > 100) room.chat = room.chat.slice(-100);
      saveRoomToDisk(room);
      broadcastChat(room, chatMsg);
      return;
    }

    if (msg.type === "diplo_propose") {
      if (room.status !== "playing" || !room.masterState) return;
      const targetPlayer = room.players.find((p) => p.civ === msg.toCiv);
      if (!targetPlayer || targetPlayer.civ === player.civ) {
        sendJson(ws, { type: "error", message: "Destinataire humain invalide." });
        return;
      }
      const kind = msg.kind;
      if (!["peace", "road_pact", "tribute", "war"].includes(kind)) return;

      if (kind === "war") {
        const res = applyHumanDiploAction(room.masterState, player.civ, targetPlayer.civ, "war");
        if (!res.ok) {
          sendJson(ws, { type: "error", message: res.error || "Action impossible." });
          return;
        }
        const sysMsg = {
          id: crypto.randomUUID(),
          senderName: "Diplomatie",
          senderCiv: null,
          text: res.message,
          ts: Date.now(),
          system: true,
        };
        room.chat.push(sysMsg);
        saveRoomToDisk(room);
        broadcastChat(room, sysMsg);
        broadcastDiplo(room, { notice: res.message, includeGame: true });
        return;
      }

      const amount = kind === "tribute" ? Math.max(10, Math.min(200, Number(msg.amount) || 30)) : undefined;
      if (kind === "tribute" && room.masterState.civs[player.civ].gold < amount) {
        sendJson(ws, { type: "error", message: `Or insuffisant (${amount} Or requis).` });
        return;
      }

      const proposal = {
        id: crypto.randomUUID(),
        fromCiv: player.civ,
        fromName: player.name,
        toCiv: targetPlayer.civ,
        toName: targetPlayer.name,
        kind,
        amount,
        status: "pending",
        turn: room.masterState.turn,
        createdAt: Date.now(),
      };
      room.proposals.unshift(proposal);
      if (room.proposals.length > 30) room.proposals = room.proposals.slice(0, 30);
      saveRoomToDisk(room);
      const label =
        kind === "peace"
          ? "un Pacte de paix"
          : kind === "road_pact"
          ? "un Accord de route commerciale"
          : `un Don de ${amount} Or`;
      broadcastDiplo(room, {
        notice: `📜 ${player.name} (${CIVS[player.civ].name}) propose ${label} à ${targetPlayer.name}.`,
        includeGame: false,
      });
      return;
    }

    if (msg.type === "diplo_respond") {
      if (room.status !== "playing" || !room.masterState) return;
      const prop = room.proposals.find((p) => p.id === msg.proposalId && p.status === "pending");
      if (!prop || prop.toCiv !== player.civ) {
        sendJson(ws, { type: "error", message: "Proposition introuvable ou déjà traitée." });
        return;
      }

      if (!msg.accept) {
        prop.status = "rejected";
        saveRoomToDisk(room);
        broadcastDiplo(room, {
          notice: `❌ ${player.name} (${CIVS[player.civ].name}) a refusé la proposition de ${prop.fromName}.`,
          includeGame: false,
        });
        return;
      }

      const res = applyHumanDiploAction(room.masterState, prop.fromCiv, prop.toCiv, prop.kind, prop.amount);
      if (!res.ok) {
        sendJson(ws, { type: "error", message: res.error || "Impossible d'appliquer l'accord." });
        return;
      }
      prop.status = "accepted";
      const sysMsg = {
        id: crypto.randomUUID(),
        senderName: "Diplomatie",
        senderCiv: null,
        text: res.message,
        ts: Date.now(),
        system: true,
      };
      room.chat.push(sysMsg);
      saveRoomToDisk(room);
      broadcastChat(room, sysMsg);
      broadcastDiplo(room, { notice: res.message, includeGame: true });
      return;
    }
  });

  ws.on("close", () => {
    const code = ws._roomCode;
    if (!code) return;
    const set = roomSockets.get(code);
    if (set) {
      set.delete(ws);
      if (set.size === 0) roomSockets.delete(code);
    }
    const room = rooms.get(code);
    if (!room) return;
    const player = room.players.find((p) => p.id === ws._playerId);
    if (player) {
      // Only mark disconnected if no other open socket for this player
      const stillOpen = set && Array.from(set).some((s) => s._playerId === player.id && s.readyState === 1);
      if (!stillOpen) {
        player.connected = false;
        broadcastRoom(room, { includeGame: false });
      }
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`[imperium-multiplayer] listening on http://${HOST}:${PORT} (DATA_DIR=${DATA_DIR})`);
});
