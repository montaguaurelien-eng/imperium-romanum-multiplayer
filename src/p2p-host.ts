import Peer, { type DataConnection } from "peerjs";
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
  type CivId,
  type FogState,
  type FounderProfile,
  type GameState,
} from "./engine";
import type {
  ChatMessage,
  ClientMessage,
  DiploProposal,
  RoomStatePayload,
  ServerMessage,
} from "./mp-types";

export const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:global.stun.twilio.com:3478" },
];

const HOST_ROOM_PREFIX = "imperium_host_room_";
const CODE_PREFIXES = ["ROMA", "SPQR", "MARE", "CAES", "PAX", "LEG", "AURE", "CONS"];

export function peerIdForRoom(code: string): string {
  return "imperium-4x-" + code.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
}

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
  updatedAt: number;
}

export interface HostRoom extends Omit<SerializedHostRoom, "activeVisibleUnitIds" | "activeVisibleCityIds"> {
  activeVisibleUnitIds: Set<string>;
  activeVisibleCityIds: Set<string>;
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
export function createHotseatRoom(players: { name: string; civ: CivId; founder?: FounderProfile }[]): HostRoom {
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
    hostPlayers.map((p) => ({ civ: p.civ, name: p.name, founder: p.founder }))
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
    updatedAt: Date.now(),
  };
  prepareActiveTurnProjection(room);
  return room;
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

// ─── BROWSER PEERJS HOST ────────────────────────────────────────────────────
export class BrowserP2PHost {
  public room: HostRoom;
  private peer: Peer | null = null;
  private guestConns = new Map<string, DataConnection>(); // playerId -> DataConnection
  private bc: BroadcastChannel | null = null;
  private bcGuests = new Map<string, string>(); // playerId -> bcClientId
  private onHostMessage: (msg: ServerMessage) => void;
  private onStatus: (status: "connecting" | "connected" | "disconnected") => void;
  private destroyed = false;
  private retryTimer: number | null = null;

  constructor(opts: {
    room: HostRoom;
    onHostMessage: (msg: ServerMessage) => void;
    onStatus: (status: "connecting" | "connected" | "disconnected") => void;
  }) {
    this.room = opts.room;
    this.onHostMessage = opts.onHostMessage;
    this.onStatus = opts.onStatus;
  }

  start(): void {
    this.destroyed = false;
    this.openBroadcastChannel();
    this.openPeer(0);
    window.addEventListener("beforeunload", this.handleBeforeUnload);
  }

  private openBroadcastChannel(): void {
    if (typeof BroadcastChannel === "undefined") return;
    try {
      const bc = new BroadcastChannel(peerIdForRoom(this.room.code));
      this.bc = bc;
      bc.onmessage = (ev: MessageEvent) => {
        const raw = ev.data as { from?: string; to?: string; probe?: string; msg?: ClientMessage } | null;
        if (raw?.probe === "host_ping" && raw.from) {
          bc.postMessage({ from: "host", to: raw.from, probe: "host_pong" });
          return;
        }
        const data = raw;
        if (!data || data.to !== "host" || !data.from || !data.msg) return;
        const clientId = data.from;
        const msg = data.msg;
        if (msg.type === "ping") {
          bc.postMessage({ from: "host", to: clientId, msg: { type: "pong" } });
          return;
        }
        if (msg.type === "join_room") {
          const fakeConn = {
            open: true,
            send: (m: ServerMessage) => bc.postMessage({ from: "host", to: clientId, msg: m }),
          } as unknown as DataConnection;
          const pid = this.handleGuestJoin(fakeConn, msg);
          if (pid) {
            this.bcGuests.set(pid, clientId);
            this.guestConns.set(pid, fakeConn);
          }
          return;
        }
        const pid = Array.from(this.bcGuests.entries()).find(([, cid]) => cid === clientId)?.[0];
        if (pid) this.handleMessage(pid, msg);
      };
    } catch {
      // ignore if BroadcastChannel unavailable
    }
  }

  private handleBeforeUnload = () => {
    try { this.peer?.destroy(); } catch {}
  };

  private openPeer(attempt: number): void {
    if (this.destroyed) return;
    this.onStatus("connecting");
    const peerId = peerIdForRoom(this.room.code);
    const peer = new Peer(peerId, {
      config: { iceServers: ICE_SERVERS },
    });
    this.peer = peer;

    peer.on("open", () => {
      if (this.destroyed) return;
      this.onStatus("connected");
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
    });

    peer.on("connection", (conn) => {
      this.attachGuestConnection(conn);
    });

    peer.on("disconnected", () => {
      if (this.destroyed) return;
      this.onStatus("connecting");
      try { peer.reconnect(); } catch {}
    });

    peer.on("error", (err: { type?: string; message?: string }) => {
      if (this.destroyed) return;
      if (err?.type === "unavailable-id" && attempt < 3) {
        try { peer.destroy(); } catch {}
        this.retryTimer = window.setTimeout(() => this.openPeer(attempt + 1), 1500);
        return;
      }
      this.onStatus("disconnected");
      this.onHostMessage({
        type: "error",
        message: "Erreur réseau P2P hôte (" + (err?.type || err?.message || "inconnue") + "). Réessayez.",
      });
    });
  }

  private connQueues = new WeakMap<DataConnection, ServerMessage[]>();

  private attachGuestConnection(conn: DataConnection): void {
    let boundPlayerId: string | null = null;
    this.connQueues.set(conn, []);

    conn.on("open", () => {
      const q = this.connQueues.get(conn);
      if (q && q.length) {
        while (q.length > 0 && conn.open) {
          try { conn.send(q.shift()); } catch {}
        }
      }
    });

    conn.on("data", (raw: unknown) => {
      const msg = (typeof raw === "string" ? JSON.parse(raw) : raw) as ClientMessage;
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ping") {
        this.sendToConn(conn, { type: "pong" });
        return;
      }
      if (msg.type === "join_room") {
        const res = this.handleGuestJoin(conn, msg);
        if (res) boundPlayerId = res;
        return;
      }
      if (!boundPlayerId) {
        this.sendToConn(conn, { type: "error", message: "Non authentifié dans ce salon." });
        return;
      }
      this.handleMessage(boundPlayerId, msg);
    });

    conn.on("close", () => {
      if (!boundPlayerId) return;
      if (this.guestConns.get(boundPlayerId) === conn) {
        this.guestConns.delete(boundPlayerId);
        const pl = this.room.players.find((p) => p.id === boundPlayerId);
        if (pl) {
          pl.connected = false;
          this.broadcastRoom({ includeGame: false });
        }
      }
    });
  }

  private sendToConn(conn: DataConnection, msg: ServerMessage): void {
    if (conn.open) {
      try { conn.send(msg); } catch {}
    } else {
      const q = this.connQueues.get(conn);
      if (q) q.push(msg);
      else try { conn.send(msg); } catch {}
    }
  }

  private sendToPlayer(playerId: string, msg: ServerMessage): void {
    if (playerId === this.room.hostId) {
      this.onHostMessage(msg);
      return;
    }
    const conn = this.guestConns.get(playerId);
    if (conn) this.sendToConn(conn, msg);
  }

  private handleGuestJoin(conn: DataConnection, msg: Extract<ClientMessage, { type: "join_room" }>): string | null {
    // Reconnect by token
    if (msg.token) {
      const existing = this.room.players.find((p) => p.token === msg.token);
      if (existing) {
        existing.connected = true;
        this.guestConns.set(existing.id, conn);
        const game = projectForPlayer(this.room, existing);
        this.sendToConn(conn, {
          type: "room_joined",
          token: existing.token,
          room: buildRoomPayload(this.room, existing),
          ...(game ? { game } : {}),
        });
        this.broadcastRoom({ includeGame: false });
        return existing.id;
      }
    }

    if (this.room.status !== "lobby") {
      this.sendToConn(conn, { type: "error", code: "ALREADY_STARTED", message: "Cette partie a déjà commencé." });
      return null;
    }
    if (this.room.players.length >= CIV_IDS.length) {
      this.sendToConn(conn, { type: "error", code: "ROOM_FULL", message: "Ce salon est complet (5 joueurs max)." });
      return null;
    }

    const taken = new Set(this.room.players.map((p) => p.civ));
    const requestedCiv = msg.civ && CIV_IDS.includes(msg.civ) && !taken.has(msg.civ)
      ? msg.civ
      : CIV_IDS.find((c) => !taken.has(c));
    if (!requestedCiv) {
      this.sendToConn(conn, { type: "error", message: "Aucune civilisation disponible." });
      return null;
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
    this.room.chat.push({
      id: randomId(),
      senderName: "Système",
      senderCiv: null,
      text: `${name} rejoint le salon avec ${CIVS[requestedCiv].name}.`,
      ts: Date.now(),
      system: true,
    });
    this.guestConns.set(player.id, conn);
    saveHostRoomToStorage(this.room);

    this.sendToConn(conn, {
      type: "room_joined",
      token: player.token,
      room: buildRoomPayload(this.room, player),
    });
    this.broadcastRoom({ includeGame: false });
    return player.id;
  }

  public handleHostLocalMessage(msg: ClientMessage): void {
    this.handleMessage(this.room.hostId, msg);
  }

  private handleMessage(playerId: string, msg: ClientMessage): void {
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
          this.sendToPlayer(player.id, { type: "error", message: `${CIVS[msg.civ].name} est déjà choisie.` });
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
      this.broadcastRoom({ includeGame: false });
      return;
    }

    if (msg.type === "start_game") {
      if (player.id !== this.room.hostId) {
        this.sendToPlayer(player.id, { type: "error", message: "Seul l'hôte peut lancer la partie." });
        return;
      }
      if (this.room.status !== "lobby") return;
      if (this.room.players.length < 2) {
        this.sendToPlayer(player.id, { type: "error", message: "Il faut au moins 2 joueurs humains pour lancer la partie." });
        return;
      }
      const { game, fogByCiv } = initMultiplayerGame(
        this.room.players.map((p) => ({ civ: p.civ, name: p.name, founder: p.founder }))
      );
      this.room.masterState = game;
      this.room.fogByCiv = fogByCiv;
      this.room.turnOrder = [...(game.humanCivs ?? this.room.players.map((p) => p.civ))];
      this.room.activeTurnIndex = 0;
      this.room.status = "playing";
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
      this.broadcastRoom({ includeGame: true, turnChanged: true });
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
      prepareActiveTurnProjection(this.room);
      saveHostRoomToStorage(this.room);
      return;
    }

    if (msg.type === "end_turn") {
      if (this.room.status !== "playing" || !this.room.masterState || !msg.game) return;
      if (activeCivOf(this.room) !== player.civ) {
        this.sendToPlayer(player.id, { type: "error", message: "Ce n'est pas votre tour." });
        return;
      }
      const { notice } = advanceRoomEndTurn(this.room, msg.game, player.civ);
      saveHostRoomToStorage(this.room);
      this.broadcastRoom({ includeGame: true, turnChanged: true, notice });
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
      for (const p of this.room.players) {
        this.sendToPlayer(p.id, { type: "chat_message", message: chatMsg });
      }
      return;
    }

    if (msg.type === "diplo_propose") {
      if (this.room.status !== "playing" || !this.room.masterState) return;
      const targetPlayer = this.room.players.find((p) => p.civ === msg.toCiv);
      if (!targetPlayer || targetPlayer.civ === player.civ) return;

      if (msg.kind === "war") {
        const res = applyHumanDiploAction(this.room.masterState, player.civ, targetPlayer.civ, "war");
        if (!res.ok) {
          this.sendToPlayer(player.id, { type: "error", message: res.error || "Action impossible." });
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
        for (const p of this.room.players) {
          this.sendToPlayer(p.id, { type: "chat_message", message: sysMsg });
          this.sendToPlayer(p.id, {
            type: "diplo_update",
            proposals: this.room.proposals,
            notice: res.message,
            game: projectForPlayer(this.room, p),
          });
        }
        return;
      }

      const amount = msg.kind === "tribute" ? Math.max(10, Math.min(200, Number(msg.amount) || 30)) : undefined;
      if (msg.kind === "tribute" && this.room.masterState.civs[player.civ].gold < (amount ?? 30)) {
        this.sendToPlayer(player.id, { type: "error", message: `Or insuffisant (${amount} Or requis).` });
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
      for (const p of this.room.players) {
        this.sendToPlayer(p.id, { type: "diplo_update", proposals: this.room.proposals, notice });
      }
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
        for (const p of this.room.players) {
          this.sendToPlayer(p.id, { type: "diplo_update", proposals: this.room.proposals, notice });
        }
        return;
      }

      const res = applyHumanDiploAction(this.room.masterState, prop.fromCiv, prop.toCiv, prop.kind, prop.amount);
      if (!res.ok) {
        this.sendToPlayer(player.id, { type: "error", message: res.error || "Impossible d'appliquer l'accord." });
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
      for (const p of this.room.players) {
        this.sendToPlayer(p.id, { type: "chat_message", message: sysMsg });
        this.sendToPlayer(p.id, {
          type: "diplo_update",
          proposals: this.room.proposals,
          notice: res.message,
          game: projectForPlayer(this.room, p),
        });
      }
    }
  }

  private broadcastRoom(opts: { includeGame?: boolean; turnChanged?: boolean; notice?: string }): void {
    for (const p of this.room.players) {
      this.sendToPlayer(p.id, {
        type: "room_update",
        room: buildRoomPayload(this.room, p),
        ...(opts.includeGame ? { game: projectForPlayer(this.room, p) } : {}),
        ...(opts.turnChanged ? { turnChanged: true } : {}),
        ...(opts.notice ? { notice: opts.notice } : {}),
      });
    }
  }

  public destroy(): void {
    this.destroyed = true;
    window.removeEventListener("beforeunload", this.handleBeforeUnload);
    if (this.retryTimer) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    for (const conn of this.guestConns.values()) {
      try { conn.close(); } catch {}
    }
    this.guestConns.clear();
    this.bcGuests.clear();
    try { this.bc?.close(); } catch {}
    this.bc = null;
    try { this.peer?.destroy(); } catch {}
    this.peer = null;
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
        text: `Salon ${code} créé par ${cleanName} (${CIVS[civ].name}). Partagez le lien d'invitation !`,
        ts: Date.now(),
        system: true,
      },
    ],
    updatedAt: Date.now(),
  };
  saveHostRoomToStorage(room);
  return room;
}
