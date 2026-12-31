import type { MqttClient } from "mqtt";
import {
  CIV_IDS,
  CIVS,
  clampCivCount,
  initMultiplayerGame,
  projectStateForCiv,
  mergePlayerTurn,
  runEndTurn,
  recomputeFogForCiv,
  checkMeetingsForCiv,
  applyHumanDiploAction,
  removeHumanPlayerFromGame,
  type CivId,
  type FogState,
  type FounderProfile,
  type GameState,
  type MapType,
  type MapSize,
  type Difficulty, type GameSpeed,
} from "./engine";
import type {
  ChatMessage,
  ClientMessage,
  DiploProposal,
  RoomStatePayload,
  ServerMessage,
} from "./mp-types";
import {
  connectMqttWithFallback,
  decodeMqttPayload,
  encodeMqttPayload,
  topicChat,
  topicLobby,
  topicPlayerState,
  topicToClient,
  topicToHost,
} from "./mqtt-transport";

const HOST_ROOM_PREFIX = "imperium_host_room_";
const CODE_PREFIXES = ["ROMA", "SPQR", "MARE", "CAES", "PAX", "LEG", "AURE", "CONS"];

export function generateRoomCode(): string {
  const pre = CODE_PREFIXES[Math.floor(Math.random() * CODE_PREFIXES.length)];
  const num = String(1000 + Math.floor(Math.random() * 9000));
  return `${pre}-${num}`;
}

function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export interface HostPlayer {
  id: string;
  token: string;
  name: string;
  civ: CivId;
  ready: boolean;
  connected: boolean;
  founder?: FounderProfile;
}

export interface SerializedHostRoom {
  code: string;
  hostId: string;
  status: "lobby" | "playing" | "finished";
  players: HostPlayer[];
  turnOrder: CivId[];
  activeTurnIndex: number;
  masterState: GameState | null;
  fogByCiv: Partial<Record<CivId, FogState[]>>;
  activeVisibleUnitIds: string[];
  activeVisibleCityIds: string[];
  proposals: DiploProposal[];
  chat: ChatMessage[];
  mapType?: MapType;
  mapSize?: MapSize;
  speed?: GameSpeed;
  difficulty?: Difficulty;
  civCount?: number;
  turnLimitSec?: number;
  turnDeadline?: number | null;
  activeLastActionAt?: number | null;
  updatedAt: number;
}

export interface HostRoom extends Omit<SerializedHostRoom, "activeVisibleUnitIds" | "activeVisibleCityIds"> {
  activeVisibleUnitIds: Set<string>;
  activeVisibleCityIds: Set<string>;
}

export interface RetainedLobbyMeta {
  code: string;
  status: "lobby" | "playing" | "finished";
  hostOnline: boolean;
  playerCount: number;
  turn: number;
  updatedAt: number;
}

export function saveHostRoomToStorage(room: HostRoom): void {
  try {
    room.updatedAt = Date.now();
    const serializable: SerializedHostRoom = {
      ...room,
      players: room.players.map((p) => ({ ...p, connected: p.id === room.hostId })),
      activeVisibleUnitIds: Array.from(room.activeVisibleUnitIds),
      activeVisibleCityIds: Array.from(room.activeVisibleCityIds),
    };
    window.localStorage.setItem(HOST_ROOM_PREFIX + room.code, JSON.stringify(serializable));
  } catch {
    // ignore quota errors
  }
}

export function loadHostRoomFromStorage(code: string): HostRoom | null {
  try {
    const raw = window.localStorage.getItem(HOST_ROOM_PREFIX + code.trim().toUpperCase());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SerializedHostRoom;
    if (!parsed || !parsed.code || !Array.isArray(parsed.players)) return null;
    return {
      ...parsed,
      players: parsed.players.map((p) => ({ ...p, connected: p.id === parsed.hostId })),
      activeVisibleUnitIds: new Set(parsed.activeVisibleUnitIds || []),
      activeVisibleCityIds: new Set(parsed.activeVisibleCityIds || []),
    };
  } catch {
    return null;
  }
}

export function clearHostRoomStorage(code: string): void {
  try {
    window.localStorage.removeItem(HOST_ROOM_PREFIX + code.trim().toUpperCase());
  } catch {
    // ignore
  }
}

export function activeCivOf(room: HostRoom): CivId | null {
  if (room.status !== "playing" || !room.turnOrder.length) return null;
  return room.turnOrder[room.activeTurnIndex] ?? null;
}

export function buildRoomPayload(room: HostRoom, forPlayer: HostPlayer): RoomStatePayload {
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
    turnOrder: room.turnOrder,
    activeCiv: activeCivOf(room),
    turn: room.masterState?.turn ?? 0,
    myPlayerId: forPlayer.id,
    myCiv: forPlayer.civ,
    isHost: forPlayer.id === room.hostId,
    proposals: room.proposals,
    chat: room.chat.slice(-60),
    mapType: room.mapType ?? "continents",
    mapSize: room.mapSize ?? "normal",
    speed: room.speed ?? "normal",
    difficulty: room.difficulty ?? "normal",
    civCount: clampCivCount(room.civCount ?? 6, room.mapSize ?? "normal", room.players.length),
    turnLimitSec: room.turnLimitSec ?? 0,
    turnDeadline: room.turnDeadline ?? null,
    activeLastActionAt: room.activeLastActionAt ?? null,
    updatedAt: room.updatedAt,
  };
}

export function prepareActiveTurnProjection(room: HostRoom): void {
  if (room.status !== "playing" || !room.masterState) return;
  const activeCiv = activeCivOf(room);
  if (!activeCiv) return;
  const proj = projectStateForCiv(room.masterState, activeCiv, room.fogByCiv[activeCiv], true);
  room.fogByCiv[activeCiv] = proj.fog;
  room.activeVisibleUnitIds = new Set(proj.visibleUnitIds);
  room.activeVisibleCityIds = new Set(proj.visibleCityIds);
}

export function projectForPlayer(room: HostRoom, player: HostPlayer): GameState | undefined {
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

// ─── HOTSEAT & TURN SHARE HELPERS ───────────────────────────────────────────
export function createHotseatRoom(players: { name: string; civ: CivId; founder?: FounderProfile }[], mapType: MapType = "continents", speed: GameSpeed = "normal", mapSize: MapSize = "normal", difficulty: Difficulty = "normal", civCount: number = 6): HostRoom {
  const code = generateRoomCode();
  const hostPlayers: HostPlayer[] = players.map((p, idx) => ({
    id: randomId(),
    token: randomId(),
    name: p.name.trim() || `Joueur ${idx + 1}`,
    civ: p.civ,
    ready: true,
    connected: true,
    founder: p.founder,
  }));
  const { game, fogByCiv } = initMultiplayerGame(
    hostPlayers.map((p) => ({ civ: p.civ, name: p.name, founder: p.founder })),
    { mapType, speed, mapSize, difficulty, civCount }
  );
  const room: HostRoom = {
    code,
    hostId: hostPlayers[0].id,
    status: "playing",
    players: hostPlayers,
    turnOrder: [...(game.humanCivs ?? hostPlayers.map((p) => p.civ))],
    activeTurnIndex: 0,
    masterState: game,
    fogByCiv,
    activeVisibleUnitIds: new Set(),
    activeVisibleCityIds: new Set(),
    proposals: [],
    chat: [],
    mapType,
    updatedAt: Date.now(),
  };
  prepareActiveTurnProjection(room);
  return room;
}


export const INACTIVITY_MS = 3 * 60 * 1000;

export function markTurnClock(room: HostRoom, now = Date.now()): void {
  room.activeLastActionAt = now;
  const limit = room.turnLimitSec ?? 0;
  room.turnDeadline = room.status === "playing" && limit > 0 ? now + limit * 1000 : null;
}

export function touchTurnActivity(room: HostRoom, now = Date.now()): void {
  room.activeLastActionAt = now;
}

/** Termine automatiquement le tour du joueur actif si le minuteur est écoulé. Les actions déjà synchronisées sont conservées. */
export function expireTurnTimer(room: HostRoom, now = Date.now()): { expired: boolean; notice: string } {
  if (room.status !== "playing" || !room.masterState) return { expired: false, notice: "" };
  const limit = room.turnLimitSec ?? 0;
  if (limit <= 0 || !room.turnDeadline || now < room.turnDeadline) return { expired: false, notice: "" };
  const civ = activeCivOf(room);
  if (!civ) return { expired: false, notice: "" };
  const view = projectForPlayer(room, room.players.find((p) => p.civ === civ) ?? room.players[0]);
  if (!view) return { expired: false, notice: "" };
  const { notice } = advanceRoomEndTurn(room, view, civ);
  markTurnClock(room, now);
  const name = room.players.find((p) => p.civ === civ)?.name ?? civ;
  const msg = `⏱ Temps écoulé pour ${name} — tour terminé automatiquement. / Time is up for ${name} — turn ended automatically.`;
  room.chat.push({ id: randomId(), senderName: "Système", senderCiv: null, text: msg, ts: now, system: true });
  return { expired: true, notice: notice || msg };
}

export function advanceRoomEndTurn(room: HostRoom, submittedGame: GameState, civ: CivId): { notice: string; cycleCompleted: boolean } {
  if (!room.masterState) return { notice: "", cycleCompleted: false };
  room.masterState = mergePlayerTurn(
    room.masterState,
    submittedGame,
    civ,
    room.activeVisibleUnitIds,
    room.activeVisibleCityIds,
    room.fogByCiv
  );

  let nextIdx = room.activeTurnIndex + 1;
  while (nextIdx < room.turnOrder.length && !room.masterState.civs[room.turnOrder[nextIdx]]?.alive) {
    nextIdx++;
  }

  let notice = "";
  let cycleCompleted = false;
  if (nextIdx >= room.turnOrder.length) {
    cycleCompleted = true;
    room.masterState = runEndTurn(room.masterState);
    for (const hcid of room.turnOrder) {
      room.fogByCiv[hcid] = recomputeFogForCiv(room.masterState, hcid, room.fogByCiv[hcid]);
      checkMeetingsForCiv(room.masterState, hcid, room.fogByCiv[hcid]!);
    }
    let firstAlive = room.turnOrder.findIndex((c) => room.masterState!.civs[c]?.alive);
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
  return { notice, cycleCompleted };
}

export function removePlayerToAi(
  room: HostRoom,
  targetCiv: CivId,
  reason: "left" | "host_switch" = "left"
): { notice: string; removedName: string; cycleCompleted: boolean } {
  const player = room.players.find((p) => p.civ === targetCiv);
  const removedName = player?.name || CIVS[targetCiv]?.name || targetCiv;
  room.players = room.players.filter((p) => p.civ !== targetCiv);

  if (room.status !== "playing" || !room.masterState) {
    const notice = `${removedName} a quitté le salon. / ${removedName} left the room.`;
    room.chat.push({
      id: randomId(),
      senderName: "Système",
      senderCiv: null,
      text: notice,
      ts: Date.now(),
      system: true,
    });
    return { notice, removedName, cycleCompleted: false };
  }

  removeHumanPlayerFromGame(room.masterState, targetCiv);
  const removedIdx = room.turnOrder.indexOf(targetCiv);
  const wasActive = removedIdx >= 0 && removedIdx === room.activeTurnIndex;
  if (removedIdx >= 0) {
    room.turnOrder = room.turnOrder.filter((c) => c !== targetCiv);
    if (removedIdx < room.activeTurnIndex) {
      room.activeTurnIndex = Math.max(0, room.activeTurnIndex - 1);
    }
  }

  const civName = CIVS[targetCiv]?.name ?? targetCiv;
  const aiMsg = reason === "host_switch"
    ? `🤖 ${removedName} (${civName}) a été confié à l'IA par l'hôte. / ${removedName} (${civName}) was switched to AI by the host.`
    : `🤖 ${removedName} a quitté la partie — l'IA reprend ${civName}. / ${removedName} left the game — AI takes over ${civName}.`;

  room.masterState.log.unshift(aiMsg);
  room.chat.push({
    id: randomId(),
    senderName: "Système",
    senderCiv: null,
    text: aiMsg,
    ts: Date.now(),
    system: true,
  });
  if (room.chat.length > 100) room.chat = room.chat.slice(-100);

  let cycleCompleted = false;
  if (room.turnOrder.length === 0) {
    room.status = "finished";
    return { notice: aiMsg, removedName, cycleCompleted: false };
  }

  if (wasActive || room.activeTurnIndex >= room.turnOrder.length) {
    let nextIdx = room.activeTurnIndex;
    while (nextIdx < room.turnOrder.length && !room.masterState.civs[room.turnOrder[nextIdx]]?.alive) {
      nextIdx++;
    }
    if (nextIdx >= room.turnOrder.length) {
      cycleCompleted = true;
      room.masterState = runEndTurn(room.masterState);
      for (const hcid of room.turnOrder) {
        room.fogByCiv[hcid] = recomputeFogForCiv(room.masterState, hcid, room.fogByCiv[hcid]);
        checkMeetingsForCiv(room.masterState, hcid, room.fogByCiv[hcid]!);
      }
      let firstAlive = room.turnOrder.findIndex((c) => room.masterState!.civs[c]?.alive);
      if (firstAlive < 0) firstAlive = 0;
      room.activeTurnIndex = firstAlive;
    } else {
      room.activeTurnIndex = nextIdx;
    }
  }

  prepareActiveTurnProjection(room);
  return { notice: aiMsg, removedName, cycleCompleted };
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function encodeTurnShare(room: HostRoom): Promise<string> {
  const payload: SerializedHostRoom = {
    ...room,
    players: room.players.map((p) => ({ ...p, connected: true })),
    activeVisibleUnitIds: Array.from(room.activeVisibleUnitIds),
    activeVisibleCityIds: Array.from(room.activeVisibleCityIds),
  };
  const json = JSON.stringify(payload);
  const raw = new TextEncoder().encode(json);
  try {
    if (typeof CompressionStream !== "undefined") {
      const cs = new CompressionStream("gzip");
      const writer = cs.writable.getWriter();
      writer.write(raw);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return "IMPMPZ:" + bytesToBase64(compressed);
    }
  } catch {
    // fallback to plain base64
  }
  return "IMPMP1:" + bytesToBase64(raw);
}

export async function decodeTurnShare(input: string): Promise<HostRoom> {
  const text = input.trim();
  let json = "";
  if (text.startsWith("IMPMPZ:")) {
    const bytes = base64ToBytes(text.slice(7).replace(/\s+/g, ""));
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Ce navigateur ne supporte pas la décompression gzip.");
    }
    const ds = new DecompressionStream("gzip");
    const writer = ds.writable.getWriter();
    writer.write(bytes as unknown as BufferSource);
    writer.close();
    const out = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    json = new TextDecoder().decode(out);
  } else if (text.startsWith("IMPMP1:")) {
    const bytes = base64ToBytes(text.slice(7).replace(/\s+/g, ""));
    json = new TextDecoder().decode(bytes);
  } else if (text.startsWith("{")) {
    json = text;
  } else {
    throw new Error("Format de tour partagé invalide (attendu IMPMPZ:... ou fichier JSON).");
  }
  const parsed = JSON.parse(json) as SerializedHostRoom;
  if (!parsed || !parsed.code || !parsed.masterState || !Array.isArray(parsed.players)) {
    throw new Error("Contenu de tour partagé incomplet ou corrompu.");
  }
  const room: HostRoom = {
    ...parsed,
    activeVisibleUnitIds: new Set(parsed.activeVisibleUnitIds || []),
    activeVisibleCityIds: new Set(parsed.activeVisibleCityIds || []),
  };
  prepareActiveTurnProjection(room);
  return room;
}

// ─── BROWSER MQTT-OVER-WSS HOST ─────────────────────────────────────────────
interface GuestEnvelope {
  from: string;
  token?: string;
  msg: ClientMessage;
}

export class BrowserMqttHost {
  public room: HostRoom;
  private client: MqttClient | null = null;
  private onHostMessage: (msg: ServerMessage) => void;
  private onStatus: (status: "connecting" | "connected" | "disconnected") => void;
  private destroyed = false;
  private heartbeatTimer: number | null = null;

  constructor(opts: {
    room: HostRoom;
    onHostMessage: (msg: ServerMessage) => void;
    onStatus: (status: "connecting" | "connected" | "disconnected") => void;
  }) {
    this.room = opts.room;
    this.onHostMessage = opts.onHostMessage;
    this.onStatus = opts.onStatus;
    this.turnTimer = window.setInterval(() => {
      const res = expireTurnTimer(this.room, Date.now());
      if (res.expired) {
        saveHostRoomToStorage(this.room);
        this.publishAllPlayerStates({ includeGame: true, turnChanged: true, notice: res.notice });
      }
    }, 1000);
  }

  private turnTimer: number | null = null;

  public start(): void {
    this.destroyed = false;
    window.addEventListener("beforeunload", this.handleBeforeUnload);

    connectMqttWithFallback(`imp_host_${this.room.code}`, this.onStatus)
      .then(({ client }) => {
        if (this.destroyed) {
          try { client.end(true); } catch {}
          return;
        }
        this.client = client;
        const toHostTopic = topicToHost(this.room.code);
        client.subscribe(toHostTopic, { qos: 1 });

        client.on("message", async (topic, payload) => {
          if (this.destroyed || topic !== toHostTopic) return;
          const env = await decodeMqttPayload<GuestEnvelope>(payload);
          if (!env || !env.from || !env.msg) return;
          this.handleGuestEnvelope(env);
        });

        client.on("connect", () => {
          if (!this.destroyed) {
            client.subscribe(toHostTopic, { qos: 1 });
            this.publishLobbyMeta(true);
          }
        });

        const hostPlayer = this.room.players.find((p) => p.id === this.room.hostId);
        if (hostPlayer) {
          hostPlayer.connected = true;
          saveHostRoomToStorage(this.room);
          const game = projectForPlayer(this.room, hostPlayer);
          this.onHostMessage({
            type: "room_joined",
            token: hostPlayer.token,
            room: buildRoomPayload(this.room, hostPlayer),
            ...(game ? { game } : {}),
          });
        }

        this.publishLobbyMeta(true);
        this.publishAllPlayerStates({ includeGame: this.room.status === "playing" });

        // Periodic heartbeat so guests know the host is still alive
        this.heartbeatTimer = window.setInterval(() => {
          if (!this.destroyed) this.publishLobbyMeta(true);
        }, 15000);
      })
      .catch((err) => {
        if (this.destroyed) return;
        this.onStatus("disconnected");
        this.onHostMessage({
          type: "error",
          message: err instanceof Error ? err.message : "Connexion au serveur relais impossible.",
        });
      });
  }

  private handleBeforeUnload = () => {
    this.publishLobbyMeta(false);
    try { this.client?.end(true); } catch {}
  };

  private publishLobbyMeta(hostOnline: boolean): void {
    if (!this.client || !this.client.connected) return;
    const meta: RetainedLobbyMeta = {
      code: this.room.code,
      status: this.room.status,
      hostOnline,
      playerCount: this.room.players.length,
      turn: this.room.masterState?.turn ?? 0,
      updatedAt: Date.now(),
    };
    this.client.publish(topicLobby(this.room.code), JSON.stringify(meta), { qos: 1, retain: true });
  }

  private sendDirectToClient(clientId: string, msg: ServerMessage): void {
    if (!this.client || !this.client.connected) return;
    encodeMqttPayload(msg).then((encoded) => {
      if (this.client && this.client.connected) {
        this.client.publish(topicToClient(this.room.code, clientId), encoded, { qos: 1, retain: false });
      }
    });
  }

  private publishPlayerState(player: HostPlayer, opts: { includeGame?: boolean; turnChanged?: boolean; notice?: string }): void {
    const msg: ServerMessage = {
      type: "room_update",
      room: buildRoomPayload(this.room, player),
      ...(opts.includeGame ? { game: projectForPlayer(this.room, player) } : {}),
      ...(opts.turnChanged ? { turnChanged: true } : {}),
      ...(opts.notice ? { notice: opts.notice } : {}),
    };

    if (player.id === this.room.hostId) {
      this.onHostMessage(msg);
      return;
    }

    if (!this.client || !this.client.connected) return;
    encodeMqttPayload(msg).then((encoded) => {
      if (this.client && this.client.connected) {
        this.client.publish(topicPlayerState(this.room.code, player.token), encoded, { qos: 1, retain: true });
      }
    });
  }

  private publishAllPlayerStates(opts: { includeGame?: boolean; turnChanged?: boolean; notice?: string }): void {
    this.publishLobbyMeta(true);
    for (const p of this.room.players) {
      this.publishPlayerState(p, opts);
    }
  }

  private publishChat(chatMsg: ChatMessage): void {
    this.onHostMessage({ type: "chat_message", message: chatMsg });
    if (!this.client || !this.client.connected) return;
    this.client.publish(topicChat(this.room.code), JSON.stringify(chatMsg), { qos: 1, retain: false });
  }

  private handleGuestEnvelope(env: GuestEnvelope): void {
    const { from, token, msg } = env;
    if (msg.type === "ping") {
      this.sendDirectToClient(from, { type: "pong" });
      return;
    }
    if (msg.type === "join_room") {
      this.handleGuestJoin(from, msg);
      return;
    }
    const player = token ? this.room.players.find((p) => p.token === token) : undefined;
    if (!player) {
      this.sendDirectToClient(from, { type: "error", message: "Session expirée ou non reconnue. Rejoignez le salon." });
      return;
    }
    player.connected = true;
    this.handleMessage(player.id, msg, from);
  }

  private handleGuestJoin(clientId: string, msg: Extract<ClientMessage, { type: "join_room" }>): void {
    if (msg.token) {
      const existing = this.room.players.find((p) => p.token === msg.token);
      if (existing) {
        existing.connected = true;
        saveHostRoomToStorage(this.room);
        const game = projectForPlayer(this.room, existing);
        this.sendDirectToClient(clientId, {
          type: "room_joined",
          token: existing.token,
          room: buildRoomPayload(this.room, existing),
          ...(game ? { game } : {}),
        });
        this.publishAllPlayerStates({ includeGame: false });
        return;
      }
    }

    if (this.room.status !== "lobby") {
      this.sendDirectToClient(clientId, { type: "error", code: "ALREADY_STARTED", message: "Cette partie a déjà commencé." });
      return;
    }
    if (this.room.players.length >= CIV_IDS.length) {
      this.sendDirectToClient(clientId, { type: "error", code: "ROOM_FULL", message: "Ce salon est complet (5 joueurs max)." });
      return;
    }

    const taken = new Set(this.room.players.map((p) => p.civ));
    const requestedCiv = msg.civ && CIV_IDS.includes(msg.civ) && !taken.has(msg.civ)
      ? msg.civ
      : CIV_IDS.find((c) => !taken.has(c));
    if (!requestedCiv) {
      this.sendDirectToClient(clientId, { type: "error", message: "Aucune civilisation disponible." });
      return;
    }

    const name = String(msg.name || `Joueur ${this.room.players.length + 1}`).trim().slice(0, 24) || `Joueur ${this.room.players.length + 1}`;
    const player: HostPlayer = {
      id: randomId(),
      token: randomId(),
      name,
      civ: requestedCiv,
      ready: true,
      connected: true,
    };
    this.room.players.push(player);
    const joinChat: ChatMessage = {
      id: randomId(),
      senderName: "Système",
      senderCiv: null,
      text: `${name} rejoint le salon avec ${CIVS[requestedCiv].name}.`,
      ts: Date.now(),
      system: true,
    };
    this.room.chat.push(joinChat);
    saveHostRoomToStorage(this.room);

    this.sendDirectToClient(clientId, {
      type: "room_joined",
      token: player.token,
      room: buildRoomPayload(this.room, player),
    });
    this.publishAllPlayerStates({ includeGame: false });
  }

  public handleHostLocalMessage(msg: ClientMessage): void {
    this.handleMessage(this.room.hostId, msg);
  }

  private sendErrorToPlayer(player: HostPlayer, message: string, directClientId?: string): void {
    if (player.id === this.room.hostId) {
      this.onHostMessage({ type: "error", message });
    } else if (directClientId) {
      this.sendDirectToClient(directClientId, { type: "error", message });
    }
  }

  private handleMessage(playerId: string, msg: ClientMessage, directClientId?: string): void {
    const player = this.room.players.find((p) => p.id === playerId);
    if (!player) return;

    if (msg.type === "update_player") {
      if (this.room.status !== "lobby") return;
      if (typeof msg.name === "string") {
        const t = msg.name.trim().slice(0, 24);
        if (t) player.name = t;
      }
      if (msg.civ && CIV_IDS.includes(msg.civ)) {
        const takenByOther = this.room.players.some((p) => p.id !== player.id && p.civ === msg.civ);
        if (takenByOther) {
          this.sendErrorToPlayer(player, `${CIVS[msg.civ].name} est déjà choisie.`, directClientId);
          return;
        }
        if (player.civ !== msg.civ) {
          player.civ = msg.civ;
          player.founder = undefined;
        }
      }
      if (typeof msg.ready === "boolean") player.ready = msg.ready;
      if (msg.founder !== undefined) player.founder = msg.founder || undefined;
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "set_turn_timer") {
      if (player.id !== this.room.hostId || this.room.status !== "lobby") return;
      const allowed = [0, 60, 120, 300];
      this.room.turnLimitSec = allowed.includes(msg.seconds) ? msg.seconds : 0;
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "turn_timeout") {
      const res = expireTurnTimer(this.room, Date.now());
      if (res.expired) {
        saveHostRoomToStorage(this.room);
        this.publishAllPlayerStates({ includeGame: true, turnChanged: true, notice: res.notice });
      }
      return;
    }

    if (msg.type === "set_difficulty") {
      if (this.room.status !== "lobby" || player.id !== this.room.hostId) return;
      this.room.difficulty = msg.difficulty;
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }
    if (msg.type === "set_speed") {
      if (player.id !== this.room.hostId || this.room.status !== "lobby") return;
      this.room.speed = msg.speed === "fast" ? "fast" : "normal";
      this.room.updatedAt = Date.now();
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "set_civ_count") {
      if (player.id !== this.room.hostId || this.room.status !== "lobby") return;
      this.room.civCount = clampCivCount(msg.civCount, this.room.mapSize ?? "normal", this.room.players.length);
      this.room.updatedAt = Date.now();
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "set_map_size") {
      if (player.id !== this.room.hostId || this.room.status !== "lobby") return;
      this.room.mapSize = msg.mapSize === "small" || msg.mapSize === "tiny" ? msg.mapSize : "normal";
      this.room.civCount = clampCivCount(this.room.civCount ?? 6, this.room.mapSize, this.room.players.length);
      this.room.updatedAt = Date.now();
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "set_map_type") {
      if (player.id !== this.room.hostId || this.room.status !== "lobby") return;
      this.room.mapType = msg.mapType;
      this.room.updatedAt = Date.now();
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: false });
      return;
    }

    if (msg.type === "start_game") {
      if (player.id !== this.room.hostId) {
        this.sendErrorToPlayer(player, "Seul l'hôte peut lancer la partie.", directClientId);
        return;
      }
      if (this.room.status !== "lobby") return;
      if (this.room.players.length < 2) {
        this.sendErrorToPlayer(player, "Il faut au moins 2 joueurs humains pour lancer la partie.", directClientId);
        return;
      }
      const chosenMapType: MapType = msg.mapType ?? this.room.mapType ?? "continents";
      this.room.mapType = chosenMapType;
      const finalMapSize = msg.mapSize ?? this.room.mapSize ?? "normal";
      const finalCivCount = clampCivCount(msg.civCount ?? this.room.civCount ?? 6, finalMapSize, this.room.players.length);
      const { game, fogByCiv } = initMultiplayerGame(
        this.room.players.map((p) => ({ civ: p.civ, name: p.name, founder: p.founder })),
        { mapType: chosenMapType, speed: msg.speed ?? this.room.speed ?? "normal", mapSize: finalMapSize, difficulty: msg.difficulty ?? this.room.difficulty ?? "normal", civCount: finalCivCount }
      );
      this.room.masterState = game;
      this.room.fogByCiv = fogByCiv;
      this.room.turnOrder = [...(game.humanCivs ?? this.room.players.map((p) => p.civ))];
      this.room.activeTurnIndex = 0;
      this.room.status = "playing";
      markTurnClock(this.room);
      this.room.proposals = [];
      this.room.chat.push({
        id: randomId(),
        senderName: "Système",
        senderCiv: null,
        text: `⚔ La partie commence ! Tour 1 — Au tour de ${this.room.players.find((p) => p.civ === this.room.turnOrder[0])?.name || CIVS[this.room.turnOrder[0]].name}.`,
        ts: Date.now(),
        system: true,
      });
      prepareActiveTurnProjection(this.room);
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: true, turnChanged: true });
      return;
    }

    if (msg.type === "sync_state") {
      if (this.room.status !== "playing" || !this.room.masterState || !msg.game) return;
      if (activeCivOf(this.room) !== player.civ) return;
      this.room.masterState = mergePlayerTurn(
        this.room.masterState,
        msg.game,
        player.civ,
        this.room.activeVisibleUnitIds,
        this.room.activeVisibleCityIds,
        this.room.fogByCiv
      );
      touchTurnActivity(this.room);
      saveHostRoomToStorage(this.room);
      return;
    }

    if (msg.type === "leave_room") {
      if (player.id === this.room.hostId && this.room.players.length > 1) {
        const notice = `⚠ L'hôte ${player.name} a quitté le salon. / Host ${player.name} left the room.`;
        this.room.chat.push({ id: randomId(), senderName: "Système", senderCiv: null, text: notice, ts: Date.now(), system: true });
        this.publishAllPlayerStates({ includeGame: false, notice });
        return;
      }
      const { notice } = removePlayerToAi(this.room, player.civ, "left");
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: this.room.status === "playing", turnChanged: true, notice });
      return;
    }

    if (msg.type === "switch_to_ai") {
      if (player.id !== this.room.hostId) {
        this.sendErrorToPlayer(player, "Seul l'hôte peut confier un joueur à l'IA.", directClientId);
        return;
      }
      if (msg.targetCiv === player.civ) return;
      if (!this.room.players.some((p) => p.civ === msg.targetCiv)) return;
      const { notice } = removePlayerToAi(this.room, msg.targetCiv, "host_switch");
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: this.room.status === "playing", turnChanged: true, notice });
      return;
    }

    if (msg.type === "end_turn") {
      if (this.room.status !== "playing" || !this.room.masterState || !msg.game) return;
      if (activeCivOf(this.room) !== player.civ) {
        this.sendErrorToPlayer(player, "Ce n'est pas votre tour.", directClientId);
        return;
      }
      const { notice } = advanceRoomEndTurn(this.room, msg.game, player.civ);
      markTurnClock(this.room);
      saveHostRoomToStorage(this.room);
      this.publishAllPlayerStates({ includeGame: true, turnChanged: true, notice });
      return;
    }

    if (msg.type === "chat_send") {
      const text = String(msg.text || "").trim().slice(0, 400);
      if (!text) return;
      const chatMsg: ChatMessage = {
        id: randomId(),
        senderName: player.name,
        senderCiv: player.civ,
        text,
        ts: Date.now(),
      };
      this.room.chat.push(chatMsg);
      if (this.room.chat.length > 100) this.room.chat = this.room.chat.slice(-100);
      saveHostRoomToStorage(this.room);
      this.publishChat(chatMsg);
      return;
    }

    if (msg.type === "diplo_propose") {
      if (this.room.status !== "playing" || !this.room.masterState) return;
      const targetPlayer = this.room.players.find((p) => p.civ === msg.toCiv);
      if (!targetPlayer || targetPlayer.civ === player.civ) return;

      if (msg.kind === "war" || msg.kind === "break_treaty") {
        const res = applyHumanDiploAction(this.room.masterState, player.civ, targetPlayer.civ, msg.kind, undefined, { treatyKind: msg.treatyKind });
        if (!res.ok) {
          this.sendErrorToPlayer(player, res.error || "Action impossible.", directClientId);
          return;
        }
        const sysMsg: ChatMessage = {
          id: randomId(),
          senderName: "Diplomatie",
          senderCiv: null,
          text: res.message || "",
          ts: Date.now(),
          system: true,
        };
        this.room.chat.push(sysMsg);
        saveHostRoomToStorage(this.room);
        this.publishChat(sysMsg);
        this.publishAllPlayerStates({ includeGame: true, notice: res.message });
        return;
      }

      const amount = msg.kind === "tribute" ? Math.max(10, Math.min(200, Number(msg.amount) || 30)) : undefined;
      if (msg.kind === "tribute" && this.room.masterState.civs[player.civ].gold < (amount ?? 30)) {
        this.sendErrorToPlayer(player, `Or insuffisant (${amount} Or requis).`, directClientId);
        return;
      }
      const proposal: DiploProposal = {
        id: randomId(),
        fromCiv: player.civ,
        fromName: player.name,
        toCiv: targetPlayer.civ,
        toName: targetPlayer.name,
        kind: msg.kind,
        amount,
        status: "pending",
        turn: this.room.masterState.turn,
        createdAt: Date.now(),
      };
      this.room.proposals.unshift(proposal);
      saveHostRoomToStorage(this.room);
      const label =
        msg.kind === "peace"
          ? "un Pacte de paix"
          : msg.kind === "road_pact"
          ? "un Accord de route commerciale"
          : `un Don de ${amount} Or`;
      const notice = `📜 ${player.name} (${CIVS[player.civ].name}) propose ${label} à ${targetPlayer.name}.`;
      this.publishAllPlayerStates({ includeGame: false, notice });
      return;
    }

    if (msg.type === "diplo_respond") {
      if (this.room.status !== "playing" || !this.room.masterState) return;
      const prop = this.room.proposals.find((p) => p.id === msg.proposalId && p.status === "pending");
      if (!prop || prop.toCiv !== player.civ) return;

      if (!msg.accept) {
        prop.status = "rejected";
        saveHostRoomToStorage(this.room);
        const notice = `❌ ${player.name} (${CIVS[player.civ].name}) a refusé la proposition de ${prop.fromName}.`;
        this.publishAllPlayerStates({ includeGame: false, notice });
        return;
      }

      const res = applyHumanDiploAction(this.room.masterState, prop.fromCiv, prop.toCiv, prop.kind, prop.amount, { treatyKind: prop.treatyKind, tradeOffer: prop.tradeOffer });
      if (!res.ok) {
        this.sendErrorToPlayer(player, res.error || "Impossible d'appliquer l'accord.", directClientId);
        return;
      }
      prop.status = "accepted";
      const sysMsg: ChatMessage = {
        id: randomId(),
        senderName: "Diplomatie",
        senderCiv: null,
        text: res.message || "",
        ts: Date.now(),
        system: true,
      };
      this.room.chat.push(sysMsg);
      saveHostRoomToStorage(this.room);
      this.publishChat(sysMsg);
      this.publishAllPlayerStates({ includeGame: true, notice: res.message });
    }
  }

  public destroy(): void {
    this.destroyed = true;
    window.removeEventListener("beforeunload", this.handleBeforeUnload);
    if (this.turnTimer) {
      window.clearInterval(this.turnTimer);
      this.turnTimer = null;
    }
    if (this.heartbeatTimer) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    this.publishLobbyMeta(false);
    try { this.client?.end(true); } catch {}
    this.client = null;
  }
}

export function createNewHostRoom(name: string, civ: CivId, founder?: FounderProfile): HostRoom {
  const code = generateRoomCode();
  const hostId = randomId();
  const token = randomId();
  const cleanName = String(name || "Empereur").trim().slice(0, 24) || "Empereur";
  const room: HostRoom = {
    code,
    hostId,
    status: "lobby",
    players: [
      {
        id: hostId,
        token,
        name: cleanName,
        civ,
        ready: true,
        connected: true,
        founder,
      },
    ],
    turnOrder: [],
    activeTurnIndex: 0,
    masterState: null,
    fogByCiv: {},
    activeVisibleUnitIds: new Set(),
    activeVisibleCityIds: new Set(),
    proposals: [],
    chat: [
      {
        id: randomId(),
        senderName: "Système",
        senderCiv: null,
        text: `Salon ${code} créé par ${cleanName} (${CIVS[civ].name}). Partagez le code ou le lien d'invitation !`,
        ts: Date.now(),
        system: true,
      },
    ],
    updatedAt: Date.now(),
  };
  saveHostRoomToStorage(room);
  return room;
}
