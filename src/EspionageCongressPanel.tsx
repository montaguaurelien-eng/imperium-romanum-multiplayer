import React, { useState } from "react";
import {
  CIVS,
  RESOLUTION_MAP,
  SPY_UNLOCK_TECH,
  assignSpy,
  buyCongressFavour,
  castCongressVote,
  congressVoteWeight,
  maxSpiesForCiv,
  recallSpy,
  spySuccessChance,
  type GameState,
  type SpyMissionKind,
} from "./engine";
import { tCiv, tTech, type Lang } from "./i18n";

interface Props {
  game: GameState;
  setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  lang: Lang;
  theme: any;
  btnStyle: (primary?: boolean) => React.CSSProperties;
  mpLocked: boolean;
  mode: "espionage" | "congress";
}

export const EspionageCongressPanel: React.FC<Props> = ({
  game,
  setGame,
  lang,
  theme,
  btnStyle,
  mpLocked,
  mode,
}) => {
  const pId = game.playerCiv;
  const pCiv = game.civs[pId];
  const smallBtn: React.CSSProperties = { ...btnStyle(), padding: "5px 8px", fontSize: 11, minHeight: 32 };

  const [selectedSpyId, setSelectedSpyId] = useState<string | null>(null);
  const [missionKind, setMissionKind] = useState<Exclude<SpyMissionKind, "idle">>("steal_tech");
  const [targetCityId, setTargetCityId] = useState<string>("");

  if (mode === "espionage") {
    const unlocked = pCiv.techs.includes(SPY_UNLOCK_TECH);
    const maxSpies = maxSpiesForCiv(game, pId);
    const mySpies = (game.espionage?.spies ?? []).filter((s) => s.owner === pId);
    const myReports = (game.espionage?.reports ?? []).filter((r) => r.forCiv === pId).slice(0, 8);
    const myCities = game.cities.filter((c) => c.owner === pId);
    const foreignCities = game.cities.filter(
      (c) => c.owner !== pId && c.owner !== "vandals" && pCiv.diplo[c.owner]?.met && game.civs[c.owner]?.alive
    );
    const candidateCities = missionKind === "counter_spy" ? myCities : foreignCities;
    const effectiveTarget = candidateCities.find((c) => c.id === targetCityId) ?? candidateCities[0] ?? null;
    const chancePreview =
      effectiveTarget && missionKind !== "counter_spy"
        ? spySuccessChance(game, pId, effectiveTarget, missionKind)
        : null;

    return (
      <div data-testid="espionage-panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {!unlocked ? (
          <div style={{ padding: 12, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
            🔒{" "}
            {lang === "en"
              ? `Research ${tTech(lang, SPY_UNLOCK_TECH)} (Era 2) to unlock Espionage (1 spy in Era 2, 2 in Era 3, 3 in Era 4).`
              : `Découvrez ${tTech(lang, SPY_UNLOCK_TECH)} (Ère 2) pour débloquer l'Espionnage (1 espion en Ère 2, 2 en Ère 3, 3 en Ère 4).`}
          </div>
        ) : (
          <>
            <div style={{ fontSize: 12, color: theme.text.secondary }}>
              🕵 {lang === "en" ? "Active agents:" : "Agents disponibles :"}{" "}
              <strong>{mySpies.length}/{maxSpies}</strong>{" "}
              ({lang === "en" ? "unlocked via Writing, +1 per era" : "débloqués via Écriture, +1 par ère"})
            </div>

            {mySpies.map((spy) => {
              const captured = Boolean(spy.capturedUntil && spy.capturedUntil > game.turn);
              const targetCity = game.cities.find((c) => c.id === spy.targetCityId);
              const missionLabel =
                spy.mission === "idle" ? (lang === "en" ? "Idle" : "Disponible") :
                spy.mission === "counter_spy" ? (lang === "en" ? "Counter-espionage" : "Contre-espionnage") :
                spy.mission === "steal_tech" ? (lang === "en" ? "Steal Technology" : "Vol de technologie") :
                spy.mission === "sabotage" ? (lang === "en" ? "Sabotage Production" : "Sabotage") :
                (lang === "en" ? "Incite Revolt" : "Incitation à la révolte");

              return (
                <div key={spy.id} style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, border: "1px solid " + theme.border.default, fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                    <div>
                      <strong>🕵 {spy.name}</strong> ·{" "}
                      {captured ? (
                        <span style={{ color: theme.text.danger, fontWeight: 700 }}>
                          {lang === "en" ? `Captured (back turn ${spy.capturedUntil})` : `Capturé (retour tour ${spy.capturedUntil})`}
                        </span>
                      ) : (
                        <span>
                          {missionLabel}
                          {targetCity ? ` — ${targetCity.name} (${tCiv(lang, targetCity.owner)})` : ""}
                          {spy.turnsLeft > 0 ? ` · ${spy.turnsLeft} ${lang === "en" ? "t." : "t."}` : ""}
                        </span>
                      )}
                    </div>
                    {!captured && (
                      <div style={{ display: "flex", gap: 4 }}>
                        {spy.mission !== "idle" && (
                          <button type="button" disabled={mpLocked} onClick={() => setGame((p) => (p ? recallSpy(p, pId, spy.id) : p))} style={smallBtn}>
                            ↩ {lang === "en" ? "Recall" : "Rappeler"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={mpLocked}
                          onClick={() => setSelectedSpyId(selectedSpyId === spy.id ? null : spy.id)}
                          style={{ ...smallBtn, borderColor: theme.text.accent }}
                        >
                          🎯 {lang === "en" ? "Assign" : "Assigner"}
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedSpyId === spy.id && !captured && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid " + theme.border.default, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {([
                          ["steal_tech", lang === "en" ? "📚 Steal Tech" : "📚 Voler tech"],
                          ["sabotage", lang === "en" ? "💣 Sabotage" : "💣 Sabotage"],
                          ["incite_revolt", lang === "en" ? "🔥 Revolt" : "🔥 Révolte"],
                          ["counter_spy", lang === "en" ? "🛡 Defend City" : "🛡 Défendre"],
                        ] as const).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => { setMissionKind(k); setTargetCityId(""); }}
                            style={{ ...smallBtn, background: missionKind === k ? theme.fill.accentSubtle : undefined, borderColor: missionKind === k ? theme.text.accent : undefined }}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>

                      {candidateCities.length === 0 ? (
                        <div style={{ fontSize: 11, color: theme.text.secondary }}>
                          {lang === "en" ? "No eligible target city known yet." : "Aucune ville cible connue disponible."}
                        </div>
                      ) : (
                        <>
                          <select
                            aria-label={lang === "en" ? "Target city" : "Ville cible"}
                            value={effectiveTarget?.id ?? ""}
                            onChange={(e) => setTargetCityId(e.target.value)}
                            style={{ padding: "6px 8px", borderRadius: 6, background: theme.bg.elevated, color: theme.text.primary, border: "1px solid " + theme.border.default, fontSize: 12 }}
                          >
                            {candidateCities.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({tCiv(lang, c.owner)} · Pop {c.pop})
                              </option>
                            ))}
                          </select>
                          {chancePreview && (
                            <div style={{ fontSize: 11, color: theme.text.secondary }}>
                              {lang === "en" ? "Estimated success:" : "Chance de réussite :"}{" "}
                              <strong>{Math.round(chancePreview.chance * 100)} %</strong>
                              {chancePreview.banned ? (lang === "en" ? " (Spy Ban active!)" : " (Interdiction du Sénat !)") : ""}
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={mpLocked || !effectiveTarget}
                            onClick={() => {
                              if (!effectiveTarget) return;
                              setGame((p) => (p ? assignSpy(p, pId, spy.id, effectiveTarget.id, missionKind) : p));
                              setSelectedSpyId(null);
                            }}
                            style={{ ...btnStyle(true), padding: "7px 10px", fontSize: 12 }}
                          >
                            ✅ {lang === "en" ? "Launch Mission" : "Lancer la mission"}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Spy Reports */}
            {myReports.length > 0 && (
              <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                  📋 {lang === "en" ? "Intelligence Reports" : "Rapports d'espionnage"}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {myReports.map((r) => (
                    <div key={r.id} style={{ fontSize: 11, padding: "4px 6px", borderRadius: 4, background: theme.bg.elevated }}>
                      <span style={{ color: theme.text.tertiary }}>T{r.turn} · </span>
                      {lang === "en" ? r.textEn : r.textFr}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // CONGRESS OF NATIONS VIEW
  const cg = game.congress;
  const sess = cg?.currentSession ?? null;
  const myWeight = congressVoteWeight(game, pId);
  const myBought = sess?.favoursBought[pId] ?? 0;

  return (
    <div data-testid="congress-panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {!cg?.founded ? (
        <div style={{ padding: 12, borderRadius: 8, background: theme.bg.subtle, fontSize: 13 }}>
          🏛{" "}
          {lang === "en"
            ? "The Congress of Nations will convene once at least 3 civilizations have met in Era 2 or later."
            : "Le Sénat des nations sera fondé dès qu'au moins 3 civilisations se seront rencontrées à partir de l'Ère 2."}
        </div>
      ) : (
        <>
          <div style={{ padding: 10, borderRadius: 8, background: theme.fill.accentSubtle, fontSize: 12 }}>
            <strong>🏛 {lang === "en" ? "Congress of Nations" : "Sénat des nations"}</strong> ·{" "}
            {lang === "en" ? "Your vote weight:" : "Votre poids de vote :"} <strong>{myWeight}</strong>{" "}
            ({lang === "en" ? "cities + pop + wonders" : "villes + pop + merveilles"})
            {!sess && (
              <div style={{ marginTop: 4, color: theme.text.secondary }}>
                {lang === "en"
                  ? `Next session in ${Math.max(1, cg.nextSessionTurn - game.turn)} turns.`
                  : `Prochaine session dans ${Math.max(1, cg.nextSessionTurn - game.turn)} tours.`}
              </div>
            )}
          </div>

          {sess && (
            <div data-testid="congress-vote-box" style={{ padding: 10, borderRadius: 8, background: theme.fill.warningSubtle, border: "1px solid " + theme.text.warning, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                <strong style={{ fontSize: 13 }}>
                  🗳 {lang === "en" ? `Session #${sess.number} — Cast Your Votes` : `Session n°${sess.number} — Votez !`}
                </strong>
                <button
                  type="button"
                  disabled={mpLocked || myBought >= 3 || pCiv.gold < 30}
                  onClick={() => setGame((p) => (p ? buyCongressFavour(p, pId) : p))}
                  style={smallBtn}
                >
                  🪙 {lang === "en" ? `Buy Favour (+2 votes, 30g · ${myBought}/3)` : `Acheter faveurs (+2 voix, 30 Or · ${myBought}/3)`}
                </button>
              </div>

              {sess.proposals.map((prop, idx) => {
                const def = RESOLUTION_MAP[prop.id];
                const myVote = prop.votes[pId]?.choice;
                return (
                  <div key={prop.id + idx} style={{ padding: 8, borderRadius: 6, background: theme.bg.elevated, fontSize: 12 }}>
                    <div style={{ fontWeight: 700 }}>
                      {def.icon} {lang === "en" ? def.nameEn : def.nameFr}
                      {prop.targetCiv ? ` — ${tCiv(lang, prop.targetCiv)}` : ""}
                    </div>
                    <div style={{ fontSize: 11, color: theme.text.secondary, margin: "3px 0 6px" }}>
                      {lang === "en" ? def.descEn : def.descFr}
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        disabled={mpLocked}
                        onClick={() => setGame((p) => (p ? castCongressVote(p, pId, idx, "yea") : p))}
                        style={{ ...smallBtn, background: myVote === "yea" ? "#157347" : undefined, color: myVote === "yea" ? "#fff" : undefined }}
                      >
                        ✅ {lang === "en" ? "Vote Yea" : "Pour"} ({myWeight})
                      </button>
                      <button
                        type="button"
                        disabled={mpLocked}
                        onClick={() => setGame((p) => (p ? castCongressVote(p, pId, idx, "nay") : p))}
                        style={{ ...smallBtn, background: myVote === "nay" ? theme.text.danger : undefined, color: myVote === "nay" ? "#fff" : undefined }}
                      >
                        ❌ {lang === "en" ? "Vote Nay" : "Contre"} ({myWeight})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Active Resolutions */}
          <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              📜 {lang === "en" ? "Active Global Resolutions" : "Résolutions mondiales en vigueur"} ({cg.activeResolutions.length})
            </div>
            {cg.activeResolutions.length === 0 ? (
              <div style={{ color: theme.text.secondary, fontSize: 11 }}>
                {lang === "en" ? "No active resolution right now." : "Aucune résolution active pour le moment."}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {cg.activeResolutions.map((r) => {
                  const def = RESOLUTION_MAP[r.id];
                  return (
                    <div key={r.id} style={{ padding: "5px 7px", borderRadius: 6, background: theme.bg.elevated }}>
                      <strong>{def.icon} {lang === "en" ? def.nameEn : def.nameFr}</strong>
                      {r.targetCiv ? ` (${tCiv(lang, r.targetCiv)})` : ""} ·{" "}
                      <span style={{ color: theme.text.secondary }}>{Math.max(0, r.expiresTurn - game.turn)} {lang === "en" ? "turns left" : "tours restants"}</span>
                      <div style={{ fontSize: 11, color: theme.text.secondary }}>{lang === "en" ? def.descEn : def.descFr}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Last Session Results */}
          {cg.lastResult && (
            <div style={{ padding: 10, borderRadius: 8, background: theme.bg.subtle, fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                📊 {lang === "en" ? `Last Session (#${cg.lastResult.sessionNumber}, turn ${cg.lastResult.turn})` : `Dernière session (n°${cg.lastResult.sessionNumber}, tour ${cg.lastResult.turn})`}
              </div>
              {cg.lastResult.items.map((it, i) => {
                const def = RESOLUTION_MAP[it.id];
                return (
                  <div key={i} style={{ fontSize: 11, marginTop: 3 }}>
                    {it.passed ? "✅" : "❌"} <strong>{lang === "en" ? def.nameEn : def.nameFr}</strong>
                    {it.targetCiv ? ` (${tCiv(lang, it.targetCiv)})` : ""} —{" "}
                    {it.yea} {lang === "en" ? "Yea" : "Pour"} / {it.nay} {lang === "en" ? "Nay" : "Contre"}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
