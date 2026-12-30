import React, { useMemo, useState } from "react";
import {
  ALL_CIVS,
  CIVS,
  RESOURCES,
  TECH_MAP,
  breakTreaty,
  civOwnedResources,
  demandText,
  evaluateTradeOffer,
  getActiveTreaties,
  isTraitor,
  proposeTrade,
  proposeTreaty,
  respondDemand,
  respondTradeOffer,
  respondTreatyProposal,
  transferableBorderTiles,
  turnSpan,
  type CivId,
  type GameState,
  type ResId,
  type TradeBundle,
  type TradeOffer,
  type TreatyKind,
} from "./engine";
import { EspionageCongressPanel } from "./EspionageCongressPanel";
import { tCiv, tTech, type Lang } from "./i18n";
import type { RoomStatePayload, ClientMessage } from "./mp-types";

interface Props {
  game: GameState;
  setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  lang: Lang;
  theme: any;
  btnStyle: (primary?: boolean) => React.CSSProperties;
  mpLocked: boolean;
  isMpPlaying: boolean;
  mpRoom: RoomStatePayload | null;
  mpClient: { send: (msg: ClientMessage) => void } | null;
  diploAction: (target: CivId, act: "tribute" | "peace" | "war" | "road_pact") => void;
}

const TREATY_META: Record<TreatyKind, { icon: string; fr: string; en: string; descFr: string; descEn: string }> = {
  defensive_alliance: {
    icon: "🛡",
    fr: "Alliance défensive",
    en: "Defensive Alliance",
    descFr: "Vos alliés déclarent automatiquement la guerre à tout agresseur.",
    descEn: "Allies automatically declare war on any aggressor.",
  },
  open_borders: {
    icon: "🚪",
    fr: "Ouverture des frontières",
    en: "Open Borders",
    descFr: "Passage pacifique sur les terres et +15 % de revenus sur les routes commerciales.",
    descEn: "Peaceful transit through territory and +15% trade route income.",
  },
  non_aggression: {
    icon: "🕊",
    fr: "Pacte de non-agression",
    en: "Non-Aggression Pact",
    descFr: "Interdit l'attaque pendant la durée du pacte et apaise la tension.",
    descEn: "Forbids attack for its duration and lowers tension.",
  },
};

function fmtBundle(b: TradeBundle, lang: Lang): string {
  const parts: string[] = [];
  if (b.gold) parts.push(`${b.gold} ${lang === "en" ? "Gold" : "Or"}`);
  if (b.goldPerTurn) parts.push(`${b.goldPerTurn} ${lang === "en" ? "Gold/t" : "Or/t"}`);
  if (b.resources?.length) parts.push(b.resources.map((r) => RESOURCES[r]?.name ?? r).join(", "));
  if (b.techs?.length) parts.push(b.techs.map((t) => tTech(lang, t)).join(", "));
  if (b.tiles?.length) parts.push(`${b.tiles.length} ${lang === "en" ? "border tile(s)" : "case(s) frontalière(s)"}`);
  return parts.length ? parts.join(" + ") : (lang === "en" ? "nothing" : "rien");
}

export const DiplomacyPanel: React.FC<Props> = ({
  game,
  setGame,
  lang,
  theme,
  btnStyle,
  mpLocked,
  isMpPlaying,
  mpRoom,
  mpClient,
  diploAction,
}) => {
  const pId = game.playerCiv;
  const pCiv = game.civs[pId];
  const d = game.diplomacy;

  const [tab, setTab] = useState<"diplo" | "espionage" | "congress">("diplo");
  const [tradeTarget, setTradeTarget] = useState<CivId | null>(null);
  const [giveGold, setGiveGold] = useState(0);
  const [giveGpt, setGiveGpt] = useState(0);
  const [giveRes, setGiveRes] = useState<ResId[]>([]);
  const [giveTechs, setGiveTechs] = useState<string[]>([]);
  const [giveTiles, setGiveTiles] = useState<number[]>([]);

  const [wantGold, setWantGold] = useState(0);
  const [wantGpt, setWantGpt] = useState(0);
  const [wantRes, setWantRes] = useState<ResId[]>([]);
  const [wantTechs, setWantTechs] = useState<string[]>([]);
  const [wantTiles, setWantTiles] = useState<number[]>([]);
  const [tradeFeedback, setTradeFeedback] = useState<{ text: string; counter?: TradeOffer } | null>(null);

  const resetTrade = (cid: CivId | null) => {
    setTradeTarget(cid);
    setGiveGold(0); setGiveGpt(0); setGiveRes([]); setGiveTechs([]); setGiveTiles([]);
    setWantGold(0); setWantGpt(0); setWantRes([]); setWantTechs([]); setWantTiles([]);
    setTradeFeedback(null);
  };

  const pendingDemands = (d?.pendingDemands ?? []).filter((x) => x.to === pId);
  const pendingTreaties = (d?.pendingTreaties ?? []).filter((x) => x.to === pId);
  const pendingTrades = (d?.pendingTrades ?? []).filter((x) => x.to === pId);
  const activeTrades = (d?.activeTrades ?? []).filter((x) => x.expiresTurn > game.turn && (x.from === pId || x.to === pId));

  const myRes = useMemo(() => civOwnedResources(game, pId), [game, pId]);
  const targetRes = useMemo(() => (tradeTarget ? civOwnedResources(game, tradeTarget) : []), [game, tradeTarget]);
  const myGiveableTiles = useMemo(() => (tradeTarget ? transferableBorderTiles(game, pId, tradeTarget) : []), [game, pId, tradeTarget]);
  const targetGiveableTiles = useMemo(() => (tradeTarget ? transferableBorderTiles(game, tradeTarget, pId) : []), [game, pId, tradeTarget]);

  const toggleItem = <T,>(arr: T[], item: T, set: (v: T[]) => void) => {
    set(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const currentOffer: TradeOffer | null = tradeTarget
    ? {
        id: "draft",
        from: pId,
        to: tradeTarget,
        give: {
          gold: giveGold || undefined,
          goldPerTurn: giveGpt || undefined,
          resources: giveRes.length ? giveRes : undefined,
          techs: giveTechs.length ? giveTechs : undefined,
          tiles: giveTiles.length ? giveTiles : undefined,
        },
        receive: {
          gold: wantGold || undefined,
          goldPerTurn: wantGpt || undefined,
          resources: wantRes.length ? wantRes : undefined,
          techs: wantTechs.length ? wantTechs : undefined,
          tiles: wantTiles.length ? wantTiles : undefined,
        },
        turn: game.turn,
      }
    : null;

  const evalPreview = useMemo(() => {
    if (!currentOffer || !tradeTarget) return null;
    return evaluateTradeOffer(game, currentOffer);
  }, [game, currentOffer, tradeTarget]);

  const sendTrade = (offer: TradeOffer) => {
    if (mpLocked) return;
    const humanTarget = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === offer.to) : undefined;
    if (humanTarget && mpClient) {
      mpClient.send({ type: "diplo_propose", toCiv: offer.to, kind: "trade", tradeOffer: offer });
      setTradeFeedback({ text: lang === "en" ? "Trade offer sent to the other player." : "Offre d'échange envoyée à l'autre joueur." });
      return;
    }
    const res = proposeTrade(game, offer);
    setGame(res.game);
    if (res.decision === "accept") {
      setTradeFeedback({ text: lang === "en" ? "✅ Deal accepted!" : "✅ Accord accepté !" });
      setTimeout(() => resetTrade(null), 600);
    } else if (res.decision === "counter" && res.counter) {
      setTradeFeedback({
        text: lang === "en" ? "💬 Counter-offer proposed by AI:" : "💬 Contre-offre proposée par l'IA :",
        counter: res.counter,
      });
    } else if (res.decision === "pending") {
      setTradeFeedback({ text: lang === "en" ? "Offer sent." : "Offre envoyée." });
    } else {
      setTradeFeedback({ text: lang === "en" ? "❌ Offer refused — add more value." : "❌ Offre refusée — ajoutez davantage de valeur." });
    }
  };

  const handleProposeTreaty = (cid: CivId, kind: TreatyKind) => {
    if (mpLocked) return;
    const humanTarget = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === cid) : undefined;
    if (humanTarget && mpClient) {
      mpClient.send({ type: "diplo_propose", toCiv: cid, kind: "treaty", treatyKind: kind });
      return;
    }
    setGame((prev) => {
      if (!prev) return prev;
      return proposeTreaty(prev, prev.playerCiv, cid, kind).game;
    });
  };

  const handleBreakTreaty = (cid: CivId, kind: TreatyKind) => {
    if (mpLocked) return;
    const humanTarget = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === cid) : undefined;
    if (humanTarget && mpClient) {
      mpClient.send({ type: "diplo_propose", toCiv: cid, kind: "break_treaty", treatyKind: kind });
      return;
    }
    setGame((prev) => (prev ? breakTreaty(prev, prev.playerCiv, cid, kind) : prev));
  };

  const smallBtn: React.CSSProperties = { ...btnStyle(), padding: "5px 8px", fontSize: 11, minHeight: 32 };

  const congressOpen = Boolean(game.congress?.currentSession);
  const spyAlerts = (game.espionage?.reports ?? []).filter((r) => r.forCiv === pId && r.turn >= game.turn - 2).length;
  return (
    <div data-testid="diplomacy-panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div role="tablist" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
        {([
          ["diplo", lang === "en" ? "🤝 Diplomacy" : "🤝 Diplomatie"],
          ["espionage", (lang === "en" ? "🕵 Spying" : "🕵 Espionnage") + (spyAlerts > 0 ? ` (${spyAlerts})` : "")],
          ["congress", (lang === "en" ? "🏛 Congress" : "🏛 Sénat") + (congressOpen ? " 🗳" : "")],
        ] as const).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            style={{
              ...btnStyle(tab === k),
              padding: "7px 4px",
              fontSize: 11,
              fontWeight: tab === k ? 700 : 500,
              minHeight: 36,
            }}
          >
            {lbl}
          </button>
        ))}
      </div>
      {tab !== "diplo" ? (
        <EspionageCongressPanel game={game} setGame={setGame} lang={lang} theme={theme} btnStyle={btnStyle} mpLocked={mpLocked} mode={tab} />
      ) : <>
      {/* Traitor status banner for player */}
      {isTraitor(game, pId) && (
        <div style={{ padding: 8, borderRadius: 8, background: theme.fill.dangerSubtle ?? "rgba(220,53,69,0.14)", border: "1px solid " + theme.text.danger, fontSize: 12 }}>
          ⚠ <strong>{lang === "en" ? "Traitor Reputation" : "Réputation de Traître"}</strong> —{" "}
          {lang === "en"
            ? `Until turn ${d?.traitorUntil[pId]}: other civilizations distrust your treaties.`
            : `Jusqu'au tour ${d?.traitorUntil[pId]} : les autres civilisations se méfient de vos traités.`}
        </div>
      )}

      {/* Online MP incoming proposals */}
      {isMpPlaying && mpRoom && mpRoom.proposals.filter((p) => p.status === "pending" && (p.toCiv === mpRoom.myCiv || p.fromCiv === mpRoom.myCiv)).length > 0 && (
        <div data-testid="mp-diplo-inbox" style={{ padding: 10, borderRadius: 8, background: theme.fill.warningSubtle, border: "1px solid " + theme.text.warning }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{lang === "en" ? "📜 Multiplayer Diplomatic Inbox" : "📜 Boîte de réception multijoueur"}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {mpRoom.proposals.filter((p) => p.status === "pending" && (p.toCiv === mpRoom.myCiv || p.fromCiv === mpRoom.myCiv)).map((prop) => {
              const incoming = prop.toCiv === mpRoom.myCiv;
              const label =
                prop.kind === "peace" ? (lang === "en" ? "🕊 Peace Treaty" : "🕊 Pacte de paix") :
                prop.kind === "road_pact" ? (lang === "en" ? "🛣 Trade Road" : "🛣 Route commerciale") :
                prop.kind === "treaty" && prop.treatyKind ? `${TREATY_META[prop.treatyKind].icon} ${lang === "en" ? TREATY_META[prop.treatyKind].en : TREATY_META[prop.treatyKind].fr}` :
                prop.kind === "trade" && prop.tradeOffer ? `⚖ ${fmtBundle(prop.tradeOffer.give, lang)} ⇄ ${fmtBundle(prop.tradeOffer.receive, lang)}` :
                `🎁 ${prop.amount ?? 30} ${lang === "en" ? "Gold" : "Or"}`;
              return (
                <div key={prop.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, padding: "6px 8px", borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                  <span>
                    {incoming
                      ? <><strong>{prop.fromName}</strong> ({tCiv(lang, prop.fromCiv)}) : <strong>{label}</strong></>
                      : <>{lang === "en" ? "Waiting for" : "En attente de"} <strong>{prop.toName}</strong> ({tCiv(lang, prop.toCiv)}) : <strong>{label}</strong></>}
                  </span>
                  {incoming && (
                    <div style={{ display: "flex", gap: 5 }}>
                      <button type="button" onClick={() => mpClient?.send({ type: "diplo_respond", proposalId: prop.id, accept: true })} style={{ ...smallBtn, background: "#157347", color: "#fff", border: "none" }}>✅ {lang === "en" ? "Accept" : "Accepter"}</button>
                      <button type="button" onClick={() => mpClient?.send({ type: "diplo_respond", proposalId: prop.id, accept: false })} style={smallBtn}>❌ {lang === "en" ? "Refuse" : "Refuser"}</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pending AI/Hotseat Demands */}
      {pendingDemands.length > 0 && (
        <div data-testid="diplo-demands" style={{ padding: 10, borderRadius: 8, background: theme.fill.warningSubtle, border: "1px solid " + theme.text.warning }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            📢 {lang === "en" ? "Diplomatic Demands" : "Exigences diplomatiques"} ({pendingDemands.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pendingDemands.map((dm) => (
              <div key={dm.id} style={{ padding: 8, borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                <div style={{ marginBottom: 6 }}>{demandText(game, dm, lang === "en")}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondDemand(p, dm.id, true) : p))} style={{ ...smallBtn, background: "#157347", color: "#fff", border: "none" }}>
                    ✅ {lang === "en" ? "Accept" : "Accepter"}
                  </button>
                  <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondDemand(p, dm.id, false) : p))} style={smallBtn}>
                    ❌ {lang === "en" ? "Refuse (+grievance)" : "Refuser (+grief)"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Treaty Proposals */}
      {pendingTreaties.length > 0 && (
        <div data-testid="diplo-treaty-proposals" style={{ padding: 10, borderRadius: 8, background: theme.fill.accentSubtle, border: "1px solid " + theme.text.accent }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            📜 {lang === "en" ? "Treaty Proposals" : "Propositions de traités"} ({pendingTreaties.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pendingTreaties.map((pr) => {
              const meta = TREATY_META[pr.kind];
              return (
                <div key={pr.id} style={{ padding: 8, borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                  <div style={{ marginBottom: 4 }}>
                    <strong>{tCiv(lang, pr.from)}</strong> {lang === "en" ? "proposes:" : "propose :"} <strong>{meta.icon} {lang === "en" ? meta.en : meta.fr}</strong> ({turnSpan(game, 30)} {lang === "en" ? "turns" : "tours"})
                  </div>
                  <div style={{ fontSize: 11, color: theme.text.secondary, marginBottom: 6 }}>{lang === "en" ? meta.descEn : meta.descFr}</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondTreatyProposal(p, pr.id, true) : p))} style={{ ...smallBtn, background: "#157347", color: "#fff", border: "none" }}>✅ {lang === "en" ? "Sign" : "Signer"}</button>
                    <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondTreatyProposal(p, pr.id, false) : p))} style={smallBtn}>❌ {lang === "en" ? "Decline" : "Refuser"}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pending Trade Offers */}
      {pendingTrades.length > 0 && (
        <div data-testid="diplo-trade-offers" style={{ padding: 10, borderRadius: 8, background: theme.fill.successSubtle, border: "1px solid " + theme.text.success }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            ⚖ {lang === "en" ? "Trade Offers" : "Offres d'échange"} ({pendingTrades.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pendingTrades.map((of) => (
              <div key={of.id} style={{ padding: 8, borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                <div style={{ marginBottom: 6 }}>
                  <strong>{tCiv(lang, of.from)}</strong> {lang === "en" ? "offers" : "offre"} <strong>{fmtBundle(of.give, lang)}</strong> {lang === "en" ? "for" : "contre"} <strong>{fmtBundle(of.receive, lang)}</strong> 
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondTradeOffer(p, of.id, true) : p))} style={{ ...smallBtn, background: "#157347", color: "#fff", border: "none" }}>✅ {lang === "en" ? "Accept" : "Accepter"}</button>
                  <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? respondTradeOffer(p, of.id, false) : p))} style={smallBtn}>❌ {lang === "en" ? "Refuse" : "Refuser"}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Ongoing Trades */}
      {activeTrades.length > 0 && (
        <div style={{ padding: 8, borderRadius: 8, background: theme.bg.subtle, fontSize: 11 }}>
          <strong>🔄 {lang === "en" ? "Active Trade Agreements" : "Accords commerciaux en cours"}</strong>
          {activeTrades.map((tr) => (
            <div key={tr.id} style={{ marginTop: 3, color: theme.text.secondary }}>
              {tCiv(lang, tr.from)} → {tCiv(lang, tr.to)} : {tr.goldPerTurn > 0 ? `${tr.goldPerTurn} ${lang === "en" ? "Gold/t" : "Or/t"}` : ""} {tr.resources.map((r) => RESOURCES[r]?.name ?? r).join(", ")} ({tr.expiresTurn - game.turn} {lang === "en" ? "t. left" : "t. restants"})
            </div>
          ))}
        </div>
      )}

      {/* Trade Negotiation Sub-Panel */}
      {tradeTarget && (
        <div data-testid="trade-negotiation-panel" style={{ padding: 12, borderRadius: 10, background: theme.bg.elevated, border: "2px solid " + theme.text.accent }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>⚖ {lang === "en" ? "Negotiate with" : "Négocier avec"} {tCiv(lang, tradeTarget)}</strong>
            <button type="button" onClick={() => resetTrade(null)} style={smallBtn}>✕</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10, fontSize: 12 }}>
            {/* What player gives */}
            <div style={{ padding: 8, borderRadius: 8, background: theme.bg.subtle }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "You offer:" : "Vous offrez :"}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                <span>🪙 {lang === "en" ? "Gold" : "Or"}: <strong>{giveGold}</strong></span>
                {[0, 20, 50, 100].map((v) => (
                  <button key={v} type="button" disabled={pCiv.gold < v} onClick={() => setGiveGold(v)} style={{ ...smallBtn, opacity: giveGold === v ? 1 : 0.7, borderColor: giveGold === v ? theme.text.accent : undefined }}>{v}</button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                <span>📈 {lang === "en" ? "Gold/turn" : "Or/tour"}: <strong>{giveGpt}</strong></span>
                {[0, 2, 5, 10].map((v) => (
                  <button key={v} type="button" onClick={() => setGiveGpt(v)} style={{ ...smallBtn, opacity: giveGpt === v ? 1 : 0.7, borderColor: giveGpt === v ? theme.text.accent : undefined }}>{v}/t</button>
                ))}
              </div>
              {myRes.length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
                  {myRes.map((r) => (
                    <button key={r} type="button" onClick={() => toggleItem(giveRes, r, setGiveRes)} style={{ ...smallBtn, background: giveRes.includes(r) ? theme.fill.accentSubtle : undefined }}>
                      {giveRes.includes(r) ? "✓ " : ""}{RESOURCES[r]?.name ?? r}
                    </button>
                  ))}
                </div>
              )}
              {pCiv.techs.filter((t) => !game.civs[tradeTarget].techs.includes(t)).length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
                  {pCiv.techs.filter((t) => !game.civs[tradeTarget].techs.includes(t)).slice(0, 6).map((t) => (
                    <button key={t} type="button" onClick={() => toggleItem(giveTechs, t, setGiveTechs)} style={{ ...smallBtn, background: giveTechs.includes(t) ? theme.fill.accentSubtle : undefined }}>
                      {giveTechs.includes(t) ? "✓ " : ""}📚 {tTech(lang, t)}
                    </button>
                  ))}
                </div>
              )}
              {myGiveableTiles.length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {myGiveableTiles.slice(0, 3).map((ti) => (
                    <button key={ti} type="button" onClick={() => toggleItem(giveTiles, ti, setGiveTiles)} style={{ ...smallBtn, background: giveTiles.includes(ti) ? theme.fill.accentSubtle : undefined }}>
                      {giveTiles.includes(ti) ? "✓ " : ""}🗺 ({game.tiles[ti].q},{game.tiles[ti].r})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* What player asks for */}
            <div style={{ padding: 8, borderRadius: 8, background: theme.bg.subtle }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{lang === "en" ? "You ask for:" : "Vous demandez :"}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                <span>🪙 {lang === "en" ? "Gold" : "Or"}: <strong>{wantGold}</strong></span>
                {[0, 20, 50, 100].map((v) => (
                  <button key={v} type="button" disabled={game.civs[tradeTarget].gold < v} onClick={() => setWantGold(v)} style={{ ...smallBtn, opacity: wantGold === v ? 1 : 0.7, borderColor: wantGold === v ? theme.text.accent : undefined }}>{v}</button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                <span>📈 {lang === "en" ? "Gold/turn" : "Or/tour"}: <strong>{wantGpt}</strong></span>
                {[0, 2, 5, 10].map((v) => (
                  <button key={v} type="button" onClick={() => setWantGpt(v)} style={{ ...smallBtn, opacity: wantGpt === v ? 1 : 0.7, borderColor: wantGpt === v ? theme.text.accent : undefined }}>{v}/t</button>
                ))}
              </div>
              {targetRes.length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
                  {targetRes.map((r) => (
                    <button key={r} type="button" onClick={() => toggleItem(wantRes, r, setWantRes)} style={{ ...smallBtn, background: wantRes.includes(r) ? theme.fill.accentSubtle : undefined }}>
                      {wantRes.includes(r) ? "✓ " : ""}{RESOURCES[r]?.name ?? r}
                    </button>
                  ))}
                </div>
              )}
              {game.civs[tradeTarget].techs.filter((t) => !pCiv.techs.includes(t)).length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
                  {game.civs[tradeTarget].techs.filter((t) => !pCiv.techs.includes(t)).slice(0, 6).map((t) => (
                    <button key={t} type="button" onClick={() => toggleItem(wantTechs, t, setWantTechs)} style={{ ...smallBtn, background: wantTechs.includes(t) ? theme.fill.accentSubtle : undefined }}>
                      {wantTechs.includes(t) ? "✓ " : ""}📚 {tTech(lang, t)}
                    </button>
                  ))}
                </div>
              )}
              {targetGiveableTiles.length > 0 && (
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {targetGiveableTiles.slice(0, 3).map((ti) => (
                    <button key={ti} type="button" onClick={() => toggleItem(wantTiles, ti, setWantTiles)} style={{ ...smallBtn, background: wantTiles.includes(ti) ? theme.fill.accentSubtle : undefined }}>
                      {wantTiles.includes(ti) ? "✓ " : ""}🗺 ({game.tiles[ti].q},{game.tiles[ti].r})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {evalPreview && (
              <div style={{ fontSize: 11, color: theme.text.secondary }}>
                {lang === "en" ? "Estimate:" : "Estimation :"}{" "}
                <strong>
                  {evalPreview.decision === "accept"
                    ? (lang === "en" ? "Likely accepted" : "Probablement accepté")
                    : evalPreview.decision === "counter"
                      ? (lang === "en" ? "Counter-offer possible" : "Contre-offre possible")
                      : (lang === "en" ? "Unlikely (unbalanced)" : "Peu probable (déséquilibré)")}
                </strong>
              </div>
            )}

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={mpLocked || !currentOffer || (!giveGold && !giveGpt && !giveRes.length && !giveTechs.length && !giveTiles.length && !wantGold && !wantGpt && !wantRes.length && !wantTechs.length && !wantTiles.length)}
                onClick={() => currentOffer && sendTrade(currentOffer)}
                style={{ ...btnStyle(true), padding: "8px 12px", fontSize: 12 }}
              >
                ⚖ {lang === "en" ? "Propose Deal" : "Proposer l'échange"}
              </button>
              <button type="button" onClick={() => resetTrade(null)} style={smallBtn}>{lang === "en" ? "Cancel" : "Annuler"}</button>
            </div>

            {tradeFeedback && (
              <div style={{ padding: 8, borderRadius: 6, background: theme.fill.accentSubtle, fontSize: 12 }}>
                <div>{tradeFeedback.text}</div>
                {tradeFeedback.counter && (
                  <div style={{ marginTop: 6 }}>
                    <div>
                      {lang === "en" ? "You give:" : "Vous donnez :"} <strong>{fmtBundle(tradeFeedback.counter.give, lang)}</strong> · {lang === "en" ? "You get:" : "Vous recevez :"} <strong>{fmtBundle(tradeFeedback.counter.receive, lang)}</strong>
                    </div>
                    <button
                      type="button"
                      disabled={mpLocked}
                      onClick={() => sendTrade(tradeFeedback.counter!)}
                      style={{ ...smallBtn, marginTop: 6, background: "#157347", color: "#fff", border: "none" }}
                    >
                      ✅ {lang === "en" ? "Accept Counter-Offer" : "Accepter la contre-offre"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Civilization Cards */}
      {ALL_CIVS.filter((id) => id !== pId && (id !== "vandals" || game.civs.vandals.alive || pCiv.diplo.vandals.met)).map((cid) => {
        const rel = pCiv.diplo[cid];
        const cDef = CIVS[cid];
        const cState = game.civs[cid];
        const leader = cDef.leaders.find((l) => l.id === cState.leaderId);
        if (!rel.met) {
          return (
            <div key={cid} style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 13, color: theme.text.tertiary }}>
              {lang === "en" ? "❓ Unknown civilization — explore the map to meet them." : "❓ Civilisation inconnue — explorez la carte pour la rencontrer."}
            </div>
          );
        }
        const persLabel = lang === "en"
          ? (cDef.personality === "aggressive" ? "Aggressive" : cDef.personality === "expansionist" ? "Expansionist" : "Peaceful")
          : (cDef.personality === "aggressive" ? "Agressive" : cDef.personality === "expansionist" ? "Expansionniste" : "Pacifique");
        const activeTreaties = getActiveTreaties(game, pId, cid);
        const humanTarget = isMpPlaying ? mpRoom?.players.find((pl) => pl.civ === cid) : undefined;
        const civIsTraitor = isTraitor(game, cid);

        return (
          <div key={cid} data-testid={"diplo-civ-" + cid} style={{ padding: 12, borderRadius: 8, background: theme.bg.subtle, border: `1px solid ${rel.status === "war" ? theme.text.danger : theme.border.default}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 6 }}>
              <div>
                <strong style={{ color: cDef.color }}>{tCiv(lang, cid)}</strong>{" "}
                <span style={{ fontSize: 12, color: theme.text.secondary }}>({leader?.name ?? ""} · {persLabel})</span>
                {civIsTraitor && (
                  <span style={{ marginLeft: 6, fontSize: 10, padding: "2px 6px", borderRadius: 4, background: theme.text.danger, color: "#fff", fontWeight: 700 }}>
                    {lang === "en" ? "TRAITOR" : "TRAÎTRE"}
                  </span>
                )}
                {humanTarget && (
                  <span style={{ marginLeft: 6, fontSize: 10, padding: "2px 6px", borderRadius: 4, background: theme.fill.accentSubtle, color: theme.text.accent, fontWeight: 700 }}>
                    👤 {humanTarget.name}
                  </span>
                )}
                <div style={{ fontSize: 12, marginTop: 2 }}>
                  {lang === "en" ? "Status:" : "Statut :"}{" "}
                  <strong style={{ color: rel.status === "war" ? theme.text.danger : rel.status === "tense" ? theme.text.warning : theme.text.success }}>
                    {rel.status === "war" ? (lang === "en" ? "AT WAR" : "EN GUERRE") : rel.status === "tense" ? (lang === "en" ? "Tense" : "Tension") : (lang === "en" ? "Peace" : "Paix")}
                  </strong>{" "}
                  · Tension {rel.tension}/100
                </div>
                {rel.grievances.length > 0 && (
                  <div style={{ fontSize: 11, color: theme.text.warning, marginTop: 2 }}>
                    {lang === "en" ? "Grievances:" : "Griefs :"} {rel.grievances.join(" · ")}
                  </div>
                )}
              </div>

              {/* Base actions */}
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                {rel.status !== "war" && !rel.roadAccess && (
                  <button
                    type="button"
                    disabled={mpLocked || (!humanTarget && pCiv.gold < 15)}
                    onClick={() => humanTarget ? mpClient?.send({ type: "diplo_propose", toCiv: cid, kind: "road_pact" }) : diploAction(cid, "road_pact")}
                    style={smallBtn}
                  >
                    🛣 {lang === "en" ? (humanTarget ? "Propose Road" : "Road (15g)") : (humanTarget ? "Route comm." : "Route (15 Or)")}
                  </button>
                )}
                {rel.roadAccess && rel.status !== "war" && (
                  <span style={{ fontSize: 11, padding: "4px 8px", borderRadius: 6, background: theme.fill.successSubtle, color: theme.text.success, fontWeight: 600 }}>🛣 ✓</span>
                )}
                {rel.status !== "war" && (
                  <button
                    type="button"
                    disabled={mpLocked || pCiv.gold < 30}
                    onClick={() => humanTarget ? mpClient?.send({ type: "diplo_propose", toCiv: cid, kind: "tribute", amount: 30 }) : diploAction(cid, "tribute")}
                    style={smallBtn}
                  >
                    🎁 {lang === "en" ? "Gift (30g)" : "Tribut (30 Or)"}
                  </button>
                )}
                {rel.status !== "war" && cid !== "vandals" && (
                  <button type="button" disabled={mpLocked} onClick={() => resetTrade(cid)} style={{ ...smallBtn, borderColor: theme.text.accent }}>
                    ⚖ {lang === "en" ? "Trade" : "Échanger"}
                  </button>
                )}
                {rel.status === "war" && (
                  <button
                    type="button"
                    disabled={mpLocked || (!humanTarget && pCiv.gold < 40)}
                    onClick={() => humanTarget ? mpClient?.send({ type: "diplo_propose", toCiv: cid, kind: "peace" }) : diploAction(cid, "peace")}
                    style={smallBtn}
                  >
                    🕊 {lang === "en" ? (humanTarget ? "Propose Peace" : "Peace (40g)") : (humanTarget ? "Proposer paix" : "Paix (40 Or)")}
                  </button>
                )}
                {rel.status !== "war" && (
                  <button
                    type="button"
                    disabled={mpLocked}
                    onClick={() => humanTarget ? mpClient?.send({ type: "diplo_propose", toCiv: cid, kind: "war" }) : diploAction(cid, "war")}
                    style={smallBtn}
                  >
                    ⚔ {lang === "en" ? "War" : "Guerre"}
                  </button>
                )}
              </div>
            </div>

            {/* Active treaties & Treaty proposals */}
            {rel.status !== "war" && cid !== "vandals" && (
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid " + theme.border.default }}>
                {activeTreaties.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 6 }}>
                    {activeTreaties.map((tr) => {
                      const meta = TREATY_META[tr.kind];
                      const rem = Math.max(0, tr.expiresTurn - game.turn);
                      return (
                        <div key={tr.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 4, fontSize: 11, padding: "4px 6px", borderRadius: 6, background: theme.fill.successSubtle }}>
                          <span>
                            <strong>{meta.icon} {lang === "en" ? meta.en : meta.fr}</strong> · {rem} {lang === "en" ? "turns left" : "tours restants"}
                          </span>
                          <div style={{ display: "flex", gap: 4 }}>
                            {rem <= 8 && (
                              <button type="button" disabled={mpLocked} onClick={() => handleProposeTreaty(cid, tr.kind)} style={{ ...smallBtn, padding: "2px 6px", minHeight: 24 }}>
                                ↻ {lang === "en" ? "Renew" : "Renouveler"}
                              </button>
                            )}
                            <button type="button" disabled={mpLocked} onClick={() => handleBreakTreaty(cid, tr.kind)} style={{ ...smallBtn, padding: "2px 6px", minHeight: 24, color: theme.text.danger }}>
                              ✕ {lang === "en" ? "Break" : "Rompre"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {(["open_borders", "non_aggression", "defensive_alliance"] as TreatyKind[])
                    .filter((k) => !activeTreaties.some((t) => t.kind === k))
                    .map((k) => {
                      const meta = TREATY_META[k];
                      return (
                        <button key={k} type="button" disabled={mpLocked} onClick={() => handleProposeTreaty(cid, k)} style={smallBtn}>
                          {meta.icon} {lang === "en" ? meta.en : meta.fr}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        );
      })}
      </>}
    </div>
  );
};
