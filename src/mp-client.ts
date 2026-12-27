import type { ClientMessage, ServerMessage } from "./mp-types";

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
  private ws: WebSocket | null = null;
  private queue: ClientMessage[] = [];
  private pingTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private closedManually = false;
  private reconnectAttempt = 0;
  private onMessage: (msg: ServerMessage) => void;
  private onStatus: (status: "connecting" | "connected" | "disconnected") => void;
  private onReconnect?: () => void;

  constructor(opts: {
    onMessage: (msg: ServerMessage) => void;
    onStatus: (status: "connecting" | "connected" | "disconnected") => void;
    onReconnect?: () => void;
  }) {
    this.onMessage = opts.onMessage;
    this.onStatus = opts.onStatus;
    this.onReconnect = opts.onReconnect;
  }

  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
    this.closedManually = false;
    this.onStatus("connecting");
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      const wasReconnect = this.reconnectAttempt > 0;
      this.reconnectAttempt = 0;
      this.onStatus("connected");
      while (this.queue.length > 0 && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(this.queue.shift()));
      }
      if (wasReconnect && this.onReconnect) this.onReconnect();
      if (this.pingTimer) window.clearInterval(this.pingTimer);
      this.pingTimer = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }));
      }, 25000);
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as ServerMessage;
        this.onMessage(msg);
      } catch {
        // ignore malformed frame
      }
    };

    ws.onclose = () => {
      if (this.pingTimer) {
        window.clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
      this.ws = null;
      this.onStatus("disconnected");
      if (!this.closedManually) {
        const delay = Math.min(8000, 800 * Math.pow(1.6, this.reconnectAttempt));
        this.reconnectAttempt++;
        this.reconnectTimer = window.setTimeout(() => this.connect(), delay);
      }
    };

    ws.onerror = () => {
      // onclose will fire
    };
  }

  send(msg: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    } else {
      this.queue.push(msg);
      this.connect();
    }
  }

  disconnect(): void {
    this.closedManually = true;
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.queue = [];
    this.onStatus("disconnected");
  }
}
