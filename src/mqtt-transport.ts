import mqtt from "mqtt";
import type { MqttClient } from "mqtt";

export const MQTT_BROKERS = [
  "wss://broker.hivemq.com:8884/mqtt",
  "wss://broker.emqx.io:8084/mqtt",
  "wss://test.mosquitto.org:8081",
] as const;

export const TOPIC_PREFIX = "imperium-romanum-v11";

export function topicLobby(code: string): string {
  return `${TOPIC_PREFIX}/${code}/lobby`;
}
export function topicToHost(code: string): string {
  return `${TOPIC_PREFIX}/${code}/to-host`;
}
export function topicToClient(code: string, clientId: string): string {
  return `${TOPIC_PREFIX}/${code}/to-client/${clientId}`;
}
export function topicPlayerState(code: string, token: string): string {
  return `${TOPIC_PREFIX}/${code}/state/${token}`;
}
export function topicChat(code: string): string {
  return `${TOPIC_PREFIX}/${code}/chat`;
}

/**
 * Normalizes any user input into a canonical room code like "ROMA-4821".
 * Accepts: "ROMA-4821", "roma-4821", "roma4821", or a full invite URL "?room=ROMA-4821".
 */
export function normalizeRoomCode(raw: string): string {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  // Extract ?room=... if user pasted a full URL
  const urlMatch = trimmed.match(/[?&]room=([A-Za-z0-9-]+)/i);
  const candidate = (urlMatch ? urlMatch[1] : trimmed).trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (candidate.includes("-")) return candidate;
  // Auto-insert hyphen for e.g. "ROMA4821" -> "ROMA-4821"
  const m = candidate.match(/^([A-Z]{3,5})(\d{4})$/);
  if (m) return `${m[1]}-${m[2]}`;
  return candidate;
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

export async function encodeMqttPayload(obj: unknown): Promise<string> {
  const json = JSON.stringify(obj);
  if (json.length < 4096 || typeof CompressionStream === "undefined") {
    return json;
  }
  try {
    const raw = new TextEncoder().encode(json);
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    writer.write(raw);
    writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return "GZ:" + bytesToBase64(compressed);
  } catch {
    return json;
  }
}

export async function decodeMqttPayload<T = unknown>(raw: string | Uint8Array): Promise<T | null> {
  try {
    const text = typeof raw === "string" ? raw : new TextDecoder().decode(raw);
    if (!text) return null;
    if (text.startsWith("GZ:")) {
      if (typeof DecompressionStream === "undefined") return null;
      const bytes = base64ToBytes(text.slice(3));
      const ds = new DecompressionStream("gzip");
      const writer = ds.writable.getWriter();
      writer.write(bytes as unknown as BufferSource);
      writer.close();
      const out = new Uint8Array(await new Response(ds.readable).arrayBuffer());
      return JSON.parse(new TextDecoder().decode(out)) as T;
    }
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export interface ConnectedMqtt {
  client: MqttClient;
  brokerUrl: string;
}

/**
 * Connects to the first reachable WSS MQTT broker in MQTT_BROKERS.
 * Once connected, keeps automatic reconnection enabled for mobile Wi-Fi/4G switches.
 */
export function connectMqttWithFallback(
  clientIdPrefix: string,
  onStatus?: (status: "connecting" | "connected" | "disconnected") => void
): Promise<ConnectedMqtt> {
  return new Promise((resolve, reject) => {
    let idx = 0;
    let settled = false;

    const tryNext = () => {
      if (idx >= MQTT_BROKERS.length) {
        if (!settled) {
          settled = true;
          onStatus?.("disconnected");
          reject(new Error("Impossible de joindre le serveur relais multijoueur (vérifiez votre connexion internet)."));
        }
        return;
      }
      const url = MQTT_BROKERS[idx++];
      onStatus?.("connecting");
      const clientId = `${clientIdPrefix}_${Math.random().toString(36).slice(2, 10)}`;
      const client: MqttClient = mqtt.connect(url, {
        clientId,
        clean: true,
        connectTimeout: 5500,
        reconnectPeriod: 0, // disable reconnect during initial broker probe
        keepalive: 25,
      });

      let opened = false;
      const failTimer = window.setTimeout(() => {
        if (!opened) {
          try { client.end(true); } catch {}
          tryNext();
        }
      }, 5800);

      client.once("connect", () => {
        opened = true;
        window.clearTimeout(failTimer);
        // Enable automatic reconnect now that we have a working broker!
        client.options.reconnectPeriod = 2000;
        client.on("reconnect", () => onStatus?.("connecting"));
        client.on("connect", () => onStatus?.("connected"));
        client.on("offline", () => onStatus?.("connecting"));
        client.on("close", () => {
          if (client.disconnecting) onStatus?.("disconnected");
        });
        onStatus?.("connected");
        if (!settled) {
          settled = true;
          resolve({ client, brokerUrl: url });
        }
      });

      client.once("error", () => {
        if (!opened) {
          window.clearTimeout(failTimer);
          try { client.end(true); } catch {}
          tryNext();
        }
      });
    };

    tryNext();
  });
}
