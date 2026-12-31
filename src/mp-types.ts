import type { CivId, FounderProfile, Difficulty, GameSpeed, GameState, MapType, MapSize } from "./engine";
import type { TreatyKind, TradeOffer } from "./engine";

export type DiploProposalKind = "peace" | "road_pact" | "tribute" | "war" | "treaty" | "trade" | "break_treaty";

export interface DiploProposal {
  id: string;
  fromCiv: CivId;
  fromName: string;
  toCiv: CivId;
  toName: string;
  kind: DiploProposalKind;
  amount?: number;
  treatyKind?: TreatyKind;
  tradeOffer?: TradeOffer;
  status: "pending" | "accepted" | "rejected";
  turn: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderCiv: CivId | null;
  text: string;
  ts: number;
  system?: boolean;
}

export interface RoomPlayerInfo {
  id: string;
  name: string;
  civ: CivId;
  isHost: boolean;
  ready: boolean;
  connected: boolean;
  hasFounder: boolean;
  founderName?: string;
  founderTitle?: string;
}

export interface RoomStatePayload {
  code: string;
  status: "lobby" | "playing" | "finished";
  players: RoomPlayerInfo[];
  turnOrder: CivId[];
  activeCiv: CivId | null;
  turn: number;
  myPlayerId: string;
  myCiv: CivId;
  isHost: boolean;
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

export type ClientMessage =
  | { type: "create_room"; name: string; civ: CivId; founder?: FounderProfile }
  | { type: "join_room"; code: string; name?: string; civ?: CivId; token?: string }
  | { type: "update_player"; name?: string; civ?: CivId; ready?: boolean; founder?: FounderProfile | null }
  | { type: "set_map_type"; mapType: MapType }
  | { type: "set_map_size"; mapSize: MapSize }
  | { type: "set_speed"; speed: GameSpeed }
  | { type: "set_difficulty"; difficulty: Difficulty }
  | { type: "set_civ_count"; civCount: number }
  | { type: "set_turn_timer"; seconds: number }
  | { type: "turn_timeout" }
  | { type: "start_game"; mapType?: MapType; speed?: GameSpeed; mapSize?: MapSize; difficulty?: Difficulty; civCount?: number }
  | { type: "end_turn"; game: GameState }
  | { type: "sync_state"; game: GameState }
  | { type: "chat_send"; text: string }
  | { type: "diplo_propose"; toCiv: CivId; kind: DiploProposalKind; amount?: number; treatyKind?: TreatyKind; tradeOffer?: TradeOffer }
  | { type: "diplo_respond"; proposalId: string; accept: boolean }
  | { type: "leave_room" }
  | { type: "switch_to_ai"; targetCiv: CivId }
  | { type: "ping" };

export type ServerMessage =
  | { type: "room_joined"; token: string; room: RoomStatePayload; game?: GameState }
  | { type: "room_update"; room: RoomStatePayload; game?: GameState; turnChanged?: boolean; notice?: string }
  | { type: "chat_message"; message: ChatMessage }
  | { type: "diplo_update"; proposals: DiploProposal[]; notice?: string; game?: GameState }
  | { type: "error"; message: string; code?: string }
  | { type: "pong" };
