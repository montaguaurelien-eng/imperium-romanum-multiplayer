import type { MqttClient } from "mqtt";
import type { ChatMessage, ClientMessage, ServerMessage } from "./mp-types";
import {
  BrowserMqttHost,
  createNewHostRoom,
  loadHostRoomFromStorage,
  type HostRoom,
  type RetainedLobbyMeta,
} from "./p2p-host";
import {
  connectMqttWithFallback,
  decodeMqttPayload,
  encodeMqttPayload,
  normalizeRoomCode,
  topicChat,
  topicLobby,
  topicPlayerState,
  topicToClient,
  topicToHost,
} from "./mqtt-transport";
import type { CivId, FounderProfile } from "./engine";

export { normalizeRoomCode };

const TOKEN_PREFIX = "imperium_mp_token_";
const LAST_ROOM_KEY = "imperium_mp_last_room";
const ACTIVE_SESSION_KEY = "imperium_active_mp_session";

export interface ActiveMpSession {
  roomCode: string;
  role: "host" | "guest";
  playerToken: string;
  playerName: string;
}

export function saveActiveMpSession(session: ActiveMpSession): void {
  try {
    window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify({
      ...session,
      roomCode: normalizeRoomCode(session.roomCode),
    }));
  } catch {
    // ignore storage errors
  }
}

export function loadActiveMpSession(): ActiveMpSession | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveMpSession;
    if (!parsed || !parsed.roomCode || !parsed.playerToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveMpSession(): void {
  try {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getSavedToken(code: string): string | null {
  try {
    return window.localStorage.getItem(TOKEN_PREFIX + normalizeRoomCode(code));
  } catch {
    return null;
  }
}

export function saveRoomToken(code: string, token: string): void {
  try {
    const c = normalizeRoomCode(code);
    window.localStorage.setItem(TOKEN_PREFIX + c, token);
    window.localStorage.setItem(LAST_ROOM_KEY, c);
  } catch {
    // ignore storage errors
  }
}

export function clearRoomToken(code: string): void {
  try {
    const c = normalizeRoomCode(code);
    window.localStorage.removeItem(TOKEN_PREFIX + c);
    if (window.localStorage.getItem(LAST_ROOM_KEY) === c) {
      window.localStorage.removeItem(LAST_ROOM_KEY);
    }
  } catch {
    // ignore
  }
}

export function getUrlRoomCode(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("room");
    return code ? normalizeRoomCode(code) : null;
  } catch {
    return null;
  }
}

export function setUrlRoomCode(code: string | null): void {
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set("room", normalizeRoomCode(code));
    else url.searchParams.delete("room");
    window.history.replaceState({}, "", url.toString());
  } catch {
    // ignore
  }
}

export class MultiplayerClient {
  private host: BrowserMqttHost | null = null;
  private client: MqttClient | null = null;
  private guestClientId = "g_" + Math.random().toString(36).slice(2, 10);
  private targetRoomCode: string | null = null;
  private myToken: string | null = null;
  private joinTimeout: number | null = null;
  private closedManually = false;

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
    this.host = new BrowserMqttHost({
      room,
      onHostMessage: this.onMessage,
      onStatus: this.onStatus,
    });
    this.host.start();
  }

  public hostResumeRoom(code: string): boolean {
    const c = normalizeRoomCode(code);
    const saved = loadHostRoomFromStorage(c);
    if (!saved) return false;
    this.cleanupTransport();
    this.closedManually = false;
    this.host = new BrowserMqttHost({
      room: saved,
      onHostMessage: this.onMessage,
      onStatus: this.onStatus,
    });
    this.host.start();
    return true;
  }

  public joinRoom(payload: Extract<ClientMessage, { type: "join_room" }>): void {
    const code = normalizeRoomCode(payload.code);
    if (!code) {
      this.onMessage({ type: "error", message: "Code de salon invalide." });
      return;
    }

    // Resume hosting seamlessly if this browser is the saved host and no explicit guest name was passed (reload)
    if (loadHostRoomFromStorage(code) && !payload.name) {
      this.hostResumeRoom(code);
      return;
    }

    this.cleanupTransport();
    this.closedManually = false;
    this.targetRoomCode = code;
    this.myToken = payload.token || null;

    let joined = false;
    let sawLobbyMeta = false;
    let hostWasOffline = false;

    connectMqttWithFallback(`imp_guest_${code}`, this.onStatus)
      .then(({ client }) => {
        if (this.closedManually) {
          try { client.end(true); } catch {}
          return;
        }
        this.client = client;

        const lobbyT = topicLobby(code);
        const directT = topicToClient(code, this.guestClientId);
        const chatT = topicChat(code);
        const subs = [lobbyT, directT, chatT];
        if (this.myToken) subs.push(topicPlayerState(code, this.myToken));

        client.subscribe(subs, { qos: 1 }, () => {
          if (this.closedManually) return;
          // Send join_room to host right away
          this.publishToHost({ ...payload, code });
        });

        client.on("connect", () => {
          if (this.closedManually) return;
          const resub = [lobbyT, directT, chatT];
          if (this.myToken) resub.push(topicPlayerState(code, this.myToken));
          client.subscribe(resub, { qos: 1 });
        });

        client.on("message", async (topic, raw) => {
          if (this.closedManually) return;

          if (topic === lobbyT) {
            const meta = await decodeMqttPayload<RetainedLobbyMeta>(raw);
            if (meta) {
              sawLobbyMeta = true;
              hostWasOffline = !meta.hostOnline;
              if (hostWasOffline && !joined && this.myToken) {
                // Still wait briefly for retained state/<token> so guest can inspect their state
              }
            }
            return;
          }

          if (topic === chatT) {
            const chatMsg = await decodeMqttPayload<ChatMessage>(raw);
            if (chatMsg) this.onMessage({ type: "chat_message", message: chatMsg });
            return;
          }

          if (topic === directT) {
            const msg = await decodeMqttPayload<ServerMessage>(raw);
            if (!msg) return;
            if (msg.type === "room_joined") {
              joined = true;
              this.clearJoinTimeout();
              this.myToken = msg.token;
              client.subscribe(topicPlayerState(code, msg.token), { qos: 1 });
            } else if (msg.type === "error") {
              this.clearJoinTimeout();
            }
            this.onMessage(msg);
            return;
          }

          if (this.myToken && topic === topicPlayerState(code, this.myToken)) {
            const msg = await decodeMqttPayload<ServerMessage>(raw);
            if (!msg) return;
            if (!joined) {
              joined = true;
              this.clearJoinTimeout();
            }
            this.onMessage(msg);
          }
        });

        this.clearJoinTimeout();
        this.joinTimeout = window.setTimeout(() => {
          if (joined || this.closedManually) return;
          if (sawLobbyMeta && hostWasOffline) {
            this.onMessage({
              type: "error",
              code: "HOST_OFFLINE",
              message: `L'hôte du salon "${code}" a fermé sa page. Demandez-lui de rouvrir le salon, puis réessayez.`,
            });
          } else if (sawLobbyMeta) {
            this.onMessage({
              type: "error",
              code: "HOST_UNREACHABLE",
              message: `L'hôte du salon "${code}" ne répond pas (téléphone en veille ou page fermée). Demandez-lui de rafraîchir le salon.`,
            });
          } else {
            this.onMessage({
              type: "error",
              code: "ROOM_NOT_FOUND",
              message: `Salon "${code}" introuvable. Vérifiez le code ou demandez à l'hôte de créer le salon.`,
            });
          }
        }, 6500);
      })
      .catch((err) => {
        if (this.closedManually) return;
        this.onStatus("disconnected");
        this.onMessage({
          type: "error",
          message: err instanceof Error ? err.message : "Connexion au serveur relais impossible.",
        });
      });
  }

  private clearJoinTimeout(): void {
    if (this.joinTimeout) {
      window.clearTimeout(this.joinTimeout);
      this.joinTimeout = null;
    }
  }

  private publishToHost(msg: ClientMessage): void {
    if (!this.client || !this.targetRoomCode) return;
    const envelope = {
      from: this.guestClientId,
      token: this.myToken || undefined,
      msg,
    };
    encodeMqttPayload(envelope).then((encoded) => {
      if (this.client && this.client.connected && this.targetRoomCode) {
        this.client.publish(topicToHost(this.targetRoomCode), encoded, { qos: 1, retain: false });
      }
    });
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
    this.publishToHost(msg);
  }

  private cleanupTransport(): void {
    this.clearJoinTimeout();
    if (this.host) {
      this.host.destroy();
      this.host = null;
    }
    if (this.client) {
      try { this.client.end(true); } catch {}
      this.client = null;
    }
  }

  public disconnect(): void {
    this.closedManually = true;
    this.cleanupTransport();
    this.onStatus("disconnected");
  }
}
