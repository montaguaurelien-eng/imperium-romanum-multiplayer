import Peer, { type DataConnection } from "peerjs";
import type { ClientMessage, ServerMessage } from "./mp-types";
import {
  BrowserP2PHost,
  ICE_SERVERS,
  createNewHostRoom,
  loadHostRoomFromStorage,
  peerIdForRoom,
  type HostRoom,
} from "./p2p-host";
import type { CivId, FounderProfile } from "./engine";

const TOKEN_PREFIX = "imperium_mp_token_";
const LAST_ROOM_KEY = "imperium_mp_last_room";

export function getSavedToken(code: string): string | null {
  try {
    return window.localStorage.getItem(TOKEN_PREFIX + code.trim().toUpperCase());
  } catch {
    return null;
  }
}

export function saveRoomToken(code: string, token: string): void {
  try {
    const c = code.trim().toUpperCase();
    window.localStorage.setItem(TOKEN_PREFIX + c, token);
    window.localStorage.setItem(LAST_ROOM_KEY, c);
  } catch {
    // ignore storage errors
  }
}

export function clearRoomToken(code: string): void {
  try {
    const c = code.trim().toUpperCase();
    window.localStorage.removeItem(TOKEN_PREFIX + c);
    if (window.localStorage.getItem(LAST_ROOM_KEY) === c) {
      window.localStorage.removeItem(LAST_ROOM_KEY);
    }
  } catch {
    // ignore
  }
}

export function getLastRoomCode(): string | null {
  try {
    return window.localStorage.getItem(LAST_ROOM_KEY);
  } catch {
    return null;
  }
}

export function isHostAliveInOtherTab(code: string): Promise<boolean> {
  if (typeof BroadcastChannel === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      const bc = new BroadcastChannel(peerIdForRoom(code));
      const probeId = Math.random().toString(36).slice(2);
      const timer = window.setTimeout(() => {
        try { bc.close(); } catch {}
        resolve(false);
      }, 180);
      bc.onmessage = (ev: MessageEvent) => {
        const d = ev.data as { probe?: string; to?: string } | null;
        if (d?.probe === "host_pong" && d.to === probeId) {
          window.clearTimeout(timer);
          try { bc.close(); } catch {}
          resolve(true);
        }
      };
      bc.postMessage({ from: probeId, probe: "host_ping" });
    } catch {
      resolve(false);
    }
  });
}

export function getUrlRoomCode(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("room");
    return code ? code.trim().toUpperCase() : null;
  } catch {
    return null;
  }
}

export function setUrlRoomCode(code: string | null): void {
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set("room", code.trim().toUpperCase());
    else url.searchParams.delete("room");
    window.history.replaceState({}, "", url.toString());
  } catch {
    // ignore
  }
}

export class MultiplayerClient {
  private host: BrowserP2PHost | null = null;
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private bc: BroadcastChannel | null = null;
  private bcClientId = Math.random().toString(36).slice(2);
  private bcActive = false;
  private bcFallbackTimer: number | null = null;
  private queue: ClientMessage[] = [];
  private pingTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private closedManually = false;
  private reconnectAttempt = 0;
  private targetRoomCode: string | null = null;
  private lastJoinPayload: Extract<ClientMessage, { type: "join_room" }> | null = null;

  private onMessage: (msg: ServerMessage) => void;
  private onStatus: (status: "connecting" | "connected" | "disconnected") => void;

  constructor(opts: {
    onMessage: (msg: ServerMessage) => void;
    onStatus: (status: "connecting" | "connected" | "disconnected") => void;
    onReconnect?: () => void;
  }) {
    this.onMessage = opts.onMessage;
    this.onStatus = opts.onStatus;
  }

  public getHostRoom(): HostRoom | null {
    return this.host?.room ?? null;
  }

  public hostCreateRoom(name: string, civ: CivId, founder?: FounderProfile): void {
    this.cleanupTransport();
    this.closedManually = false;
    const room = createNewHostRoom(name, civ, founder);
    this.host = new BrowserP2PHost({
      room,
      onHostMessage: this.onMessage,
      onStatus: this.onStatus,
    });
    this.host.start();
  }

  public hostResumeRoom(code: string): boolean {
    const saved = loadHostRoomFromStorage(code);
    if (!saved) return false;
    this.cleanupTransport();
    this.closedManually = false;
    this.host = new BrowserP2PHost({
      room: saved,
      onHostMessage: this.onMessage,
      onStatus: this.onStatus,
    });
    this.host.start();
    return true;
  }

  public joinRoom(payload: Extract<ClientMessage, { type: "join_room" }>): void {
    const code = payload.code.trim().toUpperCase();
    // Only resume hosting if this is an auto-reconnect (no explicit guest name) AND no other tab is already hosting!
    if (loadHostRoomFromStorage(code) && !payload.name) {
      this.hostResumeRoom(code);
      return;
    }

    this.cleanupTransport();
    this.closedManually = false;
    this.targetRoomCode = code;
    this.lastJoinPayload = { ...payload, code };
    this.reconnectAttempt = 0;
    this.connectAsGuest();
  }

  private connectAsGuest(): void {
    if (this.closedManually || !this.targetRoomCode || !this.lastJoinPayload) return;
    this.onStatus("connecting");

    const peer = new Peer({
      config: { iceServers: ICE_SERVERS },
    });
    this.peer = peer;
    const hostPeerId = peerIdForRoom(this.targetRoomCode);

    // Also prepare local BroadcastChannel fallback after 1.8s in case both tabs are on the same device & UDP is blocked
    if (typeof BroadcastChannel !== "undefined") {
      if (this.bcFallbackTimer) window.clearTimeout(this.bcFallbackTimer);
      this.bcFallbackTimer = window.setTimeout(() => {
        if (this.closedManually || (this.conn && this.conn.open) || !this.targetRoomCode || !this.lastJoinPayload) return;
        try {
          const bc = new BroadcastChannel(hostPeerId);
          this.bc = bc;
          bc.onmessage = (ev: MessageEvent) => {
            const data = ev.data as { from?: string; to?: string; msg?: ServerMessage } | null;
            if (!data || data.from !== "host" || data.to !== this.bcClientId || !data.msg) return;
            if (!this.bcActive) {
              this.bcActive = true;
              this.onStatus("connected");
              while (this.queue.length > 0) bc.postMessage({ from: this.bcClientId, to: "host", msg: this.queue.shift() });
            }
            this.onMessage(data.msg);
          };
          const savedTok = this.lastJoinPayload.name ? undefined : getSavedToken(this.targetRoomCode);
          bc.postMessage({
            from: this.bcClientId,
            to: "host",
            msg: { ...this.lastJoinPayload, token: this.lastJoinPayload.token || savedTok || undefined },
          });
        } catch {}
      }, 1800);
    }

    peer.on("open", () => {
      if (this.closedManually) return;
      const conn = peer.connect(hostPeerId, { reliable: true, serialization: "json" });
      this.conn = conn;

      conn.on("open", () => {
        if (this.closedManually || this.bcActive) return;
        if (this.bcFallbackTimer) { window.clearTimeout(this.bcFallbackTimer); this.bcFallbackTimer = null; }
        this.reconnectAttempt = 0;
        this.onStatus("connected");
        // Send join_room with latest saved token if available
        const savedTok = this.lastJoinPayload!.name ? undefined : getSavedToken(this.targetRoomCode!);
        const joinMsg: ClientMessage = {
          ...this.lastJoinPayload!,
          token: this.lastJoinPayload!.token || savedTok || undefined,
        };
        conn.send(joinMsg);
        while (this.queue.length > 0 && conn.open) {
          conn.send(this.queue.shift());
        }
        if (this.pingTimer) window.clearInterval(this.pingTimer);
        this.pingTimer = window.setInterval(() => {
          if (conn.open) conn.send({ type: "ping" });
        }, 20000);
      });

      conn.on("data", (raw: unknown) => {
        try {
          const msg = (typeof raw === "string" ? JSON.parse(raw) : raw) as ServerMessage;
          this.onMessage(msg);
        } catch {
          // ignore malformed
        }
      });

      conn.on("close", () => {
        if (this.pingTimer) {
          window.clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        this.conn = null;
        if (this.closedManually) {
          this.onStatus("disconnected");
          return;
        }
        this.scheduleGuestReconnect();
      });

      conn.on("error", () => {
        if (!this.closedManually) this.scheduleGuestReconnect();
      });
    });

    peer.on("error", (err: { type?: string; message?: string }) => {
      if (this.closedManually) return;
      if (err?.type === "peer-unavailable") {
        this.onStatus("disconnected");
        this.onMessage({
          type: "error",
          code: "HOST_OFFLINE",
          message: `L'hôte du salon "${this.targetRoomCode}" n'est pas encore en ligne. Demandez-lui d'ouvrir le salon sur son appareil, puis réessayez.`,
        });
        return;
      }
      this.scheduleGuestReconnect();
    });
  }

  private scheduleGuestReconnect(): void {
    if (this.closedManually) return;
    this.onStatus("connecting");
    try { this.peer?.destroy(); } catch {}
    this.peer = null;
    this.conn = null;
    const delay = Math.min(8000, 1200 * Math.pow(1.5, this.reconnectAttempt));
    this.reconnectAttempt++;
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = window.setTimeout(() => this.connectAsGuest(), delay);
  }

  public send(msg: ClientMessage): void {
    if (msg.type === "create_room") {
      this.hostCreateRoom(msg.name, msg.civ, msg.founder);
      return;
    }
    if (msg.type === "join_room") {
      this.joinRoom(msg);
      return;
    }
    if (this.host) {
      this.host.handleHostLocalMessage(msg);
      return;
    }
    if (this.bcActive && this.bc) {
      this.bc.postMessage({ from: this.bcClientId, to: "host", msg });
    } else if (this.conn && this.conn.open) {
      this.conn.send(msg);
    } else {
      this.queue.push(msg);
    }
  }

  private cleanupTransport(): void {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.host) {
      this.host.destroy();
      this.host = null;
    }
    if (this.conn) {
      try { this.conn.close(); } catch {}
      this.conn = null;
    }
    if (this.bcFallbackTimer) {
      window.clearTimeout(this.bcFallbackTimer);
      this.bcFallbackTimer = null;
    }
    if (this.bc) {
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    this.bcActive = false;
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    this.queue = [];
  }

  public disconnect(): void {
    this.closedManually = true;
    this.cleanupTransport();
    this.onStatus("disconnected");
  }
}
