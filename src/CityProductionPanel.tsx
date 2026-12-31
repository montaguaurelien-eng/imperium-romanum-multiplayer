import React, { useState } from "react";
import {
  BUILDINGS,
  CITY_PROJECTS,
  CULTURE_BUILDINGS,
  NATURAL_WONDERS,
  TECH_MAP,
  UNITS,
  buildingRequirementIssue,
  buildingUpkeep,
  canBuildVictoryWonder,
  cityProduction,
  effectiveProdCost,
  fmtGold,
  getCivEra,
  isCityCoastal,
  projectCost,
  projectReward,
  type BldgDef,
  type City,
  type GameState,
} from "./engine";
import { tBldg, tBldgDesc, tProject, tTech, tUnit, type Lang } from "./i18n";

export type CityMenuCat = "units" | "buildings" | "national" | "wonders" | "natural";

interface Props {
  game: GameState;
  selCity: City;
  yProd: number;
  lang: Lang;
  theme: any;
  btnStyle: (primary?: boolean) => React.CSSProperties;
  compactBtn: React.CSSProperties;
  setCityProd: (kind: "unit" | "bldg" | "project", id: string, buy: boolean) => void;
  mode: "production" | "built";
}

function bldgCategory(b: BldgDef): "buildings" | "national" | "wonders" {
  if (b.wonder === "world" || b.wonder === "victory") return "wonders";
  if (b.wonder === "national" || b.civ) return "national";
  return "buildings";
}

export const CityProductionPanel: React.FC<Props> = ({
  game,
  selCity,
  yProd,
  lang,
  theme,
  btnStyle,
  compactBtn,
  setCityProd,
  mode,
}) => {
  const pId = game.playerCiv;
  const pCiv = game.civs[pId];
  const curEra = getCivEra(pCiv);
  const coastal = isCityCoastal(selCity, game.tiles);

  const [cat, setCat] = useState<CityMenuCat>(mode === "built" ? "buildings" : "units");
  const [showLocked, setShowLocked] = useState(false);

  // Natural wonders controlled by this city
  const cityNaturalWonders = selCity.ownedTiles
    .map((ti) => game.tiles[ti])
    .filter((t) => !!t?.naturalWonder)
    .map((t) => ({
      tile: t,
      def: NATURAL_WONDERS[t.naturalWonder!],
      workedCount: selCity.workedTiles.filter((wi) => wi === t.r * game.w + t.q).length,
    }))
    .filter((x) => !!x.def);

  // All units for this civ (hide standard units replaced by an unlocked civ unique unit)
  const replacedIds = new Set(
    Object.values(UNITS)
      .filter((u) => u.civ === pId && u.replaces && (!u.tech || pCiv.techs.includes(u.tech)))
      .map((u) => u.replaces as string)
  );
  const allUnits = Object.values(UNITS).filter(
    (u) => (!u.civ || u.civ === pId) && !(u as any).barb && u.id !== "barb_warrior" && u.id !== "barb_warlord" && u.id !== "steppe_raider" && u.id !== "great_person" && !replacedIds.has(u.id)
  );
  const availUnits = allUnits.filter(
    (u) => (!u.tech || pCiv.techs.includes(u.tech)) && (!u.naval || coastal) && !(u.obsoleteBy?.some((ot) => pCiv.techs.includes(ot)))
  );
  const lockedUnits = allUnits.filter((u) => !availUnits.includes(u));

  // Classify buildings for this civ
  const civBldgs = Object.values(BUILDINGS).filter((b) => !b.civ || b.civ === pId);
  const checkBldgAvail = (b: BldgDef): { ok: boolean; reason: string; built: boolean } => {
    const built = selCity.buildings.includes(b.id);
    if (built) return { ok: false, reason: lang === "en" ? "Built" : "Construit", built: true };
    if (b.wonder === "victory") {
      const ok = canBuildVictoryWonder(game, pId, b.id, selCity.id);
      return { ok, reason: ok ? "" : (lang === "en" ? "Victory conditions not yet met" : "Conditions de victoire non réunies"), built: false };
    }
    if (b.wonder === "world" && game.worldWondersBuilt[b.id]) {
      return { ok: false, reason: lang === "en" ? "Built elsewhere" : "Déjà construite", built: false };
    }
    if (b.wonder === "national" && game.cities.some((c) => c.owner === pId && c.buildings.includes(b.id))) {
      return { ok: false, reason: lang === "en" ? "Built in another city" : "Construite ailleurs", built: false };
    }
    if (b.era && b.era > curEra) {
      return { ok: false, reason: (lang === "en" ? "Era " : "Ère ") + b.era, built: false };
    }
    if (b.tech && !pCiv.techs.includes(b.tech)) {
      return { ok: false, reason: (lang === "en" ? "Tech: " : "Tech : ") + tTech(lang, b.tech), built: false };
    }
    if (b.coastal && !coastal) {
      return { ok: false, reason: lang === "en" ? "Coastal city required" : "Ville côtière requise", built: false };
    }
    const issue = buildingRequirementIssue(selCity, b, game.tiles, pCiv);
    if (issue) return { ok: false, reason: issue, built: false };
    return { ok: true, reason: "", built: false };
  };

  const commonAll = civBldgs.filter((b) => bldgCategory(b) === "buildings");
  const nationalAll = civBldgs.filter((b) => bldgCategory(b) === "national");
  const wondersAll = civBldgs.filter((b) => bldgCategory(b) === "wonders");

  const commonAvail = commonAll.filter((b) => checkBldgAvail(b).ok);
  const nationalAvail = nationalAll.filter((b) => checkBldgAvail(b).ok);
  const wondersAvail = wondersAll.filter((b) => checkBldgAvail(b).ok);

  const builtCommon = selCity.buildings.map((id) => BUILDINGS[id]).filter((b): b is BldgDef => !!b && bldgCategory(b) === "buildings");
  const builtNational = selCity.buildings.map((id) => BUILDINGS[id]).filter((b): b is BldgDef => !!b && bldgCategory(b) === "national");
  const builtWonders = selCity.buildings.map((id) => BUILDINGS[id]).filter((b): b is BldgDef => !!b && bldgCategory(b) === "wonders");

  const renderNaturalWonders = () => (
    <div data-testid="city-natural-wonders" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {cityNaturalWonders.length === 0 ? (
        <div style={{ fontSize: 12, color: theme.text.secondary, padding: 8, borderRadius: 6, background: theme.bg.subtle }}>
          {lang === "en"
            ? "This city does not control any Natural Wonder yet. Expand borders via Culture or found a city nearby."
            : "Cette ville ne contrôle aucune Merveille naturelle. Étendez ses frontières par la Culture ou fondez une ville à proximité."}
        </div>
      ) : (
        cityNaturalWonders.map(({ tile, def, workedCount }) => (
          <div key={def.id} style={{ padding: "8px 10px", borderRadius: 8, background: theme.fill.accentSubtle, border: "1px solid " + theme.text.accent, fontSize: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <strong>✨ {(lang === "en" ? def.nameEn : def.nameFr)}</strong>
              <span style={{ fontSize: 11, color: theme.text.secondary }}>
                ({tile.q},{tile.r}) · {workedCount}/2 {lang === "en" ? "citizens" : "citoyens"}
              </span>
            </div>
            <div style={{ fontSize: 11, marginTop: 3 }}>
              🌾 +{def.yields[0]} · ⚙ +{def.yields[1]} · 🪙 +{def.yields[2]} · 🔬 +{def.yields[3]} · 🎭 +1 {lang === "en" ? "Culture (if worked)" : "Culture (si exploitée)"}
            </div>
            <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 2 }}>{(lang === "en" ? def.bonusEn : def.bonusFr)}</div>
          </div>
        ))
      )}
    </div>
  );

  // BUILT MODE: grouped cleanly into 4 sections
  if (mode === "built") {
    const sections: { id: string; title: string; items: BldgDef[] }[] = [
      { id: "built-common", title: lang === "en" ? `🏛 Buildings (${builtCommon.length})` : `🏛 Bâtiments (${builtCommon.length})`, items: builtCommon },
      { id: "built-national", title: lang === "en" ? `⭐ National Buildings (${builtNational.length})` : `⭐ Bâtiments nationaux (${builtNational.length})`, items: builtNational },
      { id: "built-wonders", title: lang === "en" ? `🏺 World Wonders (${builtWonders.length})` : `🏺 Merveilles (${builtWonders.length})`, items: builtWonders },
    ];
    return (
      <div data-testid="city-built-grouped" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sections.map((sec) => (
          <div key={sec.id}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{sec.title}</div>
            {sec.items.length === 0 ? (
              <div style={{ fontSize: 11, color: theme.text.tertiary, padding: "4px 6px" }}>
                {lang === "en" ? "None built yet." : "Aucun construit."}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {sec.items.map((b) => {
                  const cult = CULTURE_BUILDINGS[b.id] ?? 0;
                  return (
                    <div key={b.id} style={{ padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, fontSize: 12 }}>
                      <strong>{b.icon} {tBldg(lang, b.id)}</strong>
                      {cult > 0 && <span style={{ marginLeft: 6, fontSize: 11, color: theme.text.accent }}>🎭 +{cult}</span>}
                      <span style={{ marginLeft: 6, fontSize: 11, color: theme.text.tertiary }}>
                        {buildingUpkeep(b) > 0 ? `(-${buildingUpkeep(b)} Or/t)` : (lang === "en" ? "(0 upkeep)" : "(0 entretien)")}
                      </span>
                      <div style={{ fontSize: 11, color: theme.text.secondary }}>{tBldgDesc(lang, b.id)}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
            {lang === "en" ? `✨ Natural Wonders (${cityNaturalWonders.length})` : `✨ Merveilles naturelles (${cityNaturalWonders.length})`}
          </div>
          {renderNaturalWonders()}
        </div>
      </div>
    );
  }

  // PRODUCTION MODE: 5 phone-friendly category tabs with counts
  const tabs: { id: CityMenuCat; label: string; count: number }[] = [
    { id: "units", label: lang === "en" ? "⚔ Units" : "⚔ Unités", count: availUnits.length },
    { id: "buildings", label: lang === "en" ? "🏛 Bldgs" : "🏛 Bâtiments", count: commonAvail.length },
    { id: "national", label: lang === "en" ? "⭐ Nat." : "⭐ Nat.", count: nationalAvail.length },
    { id: "wonders", label: lang === "en" ? "🏺 Wonders" : "🏺 Merv.", count: wondersAvail.length },
    { id: "natural", label: lang === "en" ? "✨ Natural" : "✨ M. Nat.", count: cityNaturalWonders.length },
  ];

  const renderBldgList = (list: BldgDef[]) => {
    const avail = list.filter((b) => checkBldgAvail(b).ok);
    const locked = list.filter((b) => { const st = checkBldgAvail(b); return !st.ok && !st.built; });
    const built = list.filter((b) => selCity.buildings.includes(b.id));
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {avail.length === 0 && (
          <div style={{ fontSize: 12, color: theme.text.secondary, padding: 6 }}>
            {lang === "en" ? "No available building in this category right now." : "Aucun bâtiment disponible dans cette catégorie pour le moment."}
          </div>
        )}
        {avail.map((b) => {
          const cost = effectiveProdCost("bldg", b.id, pCiv, selCity);
          const turns = Math.max(1, Math.ceil(cost / Math.max(1, cityProduction(selCity, yProd))));
          const cult = CULTURE_BUILDINGS[b.id] ?? 0;
          const upk = buildingUpkeep(b);
          return (
            <div key={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "6px 8px", borderRadius: 6, background: theme.bg.subtle, fontSize: 12 }}>
              <div style={{ minWidth: 0 }}>
                <strong>{b.icon} {tBldg(lang, b.id)}</strong>
                {b.era && <span style={{ fontSize: 10, color: theme.text.tertiary }}> · {lang === "en" ? "Era" : "Ère"} {b.era}</span>}
                {cult > 0 && <span style={{ marginLeft: 5, fontSize: 11, color: theme.text.accent, fontWeight: 600 }}>🎭 +{cult}</span>}
                <div style={{ fontSize: 11, color: theme.text.secondary }}>
                  {tBldgDesc(lang, b.id)} {upk > 0 ? `· -${upk} Or/t` : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                <button type="button" onClick={() => setCityProd("bldg", b.id, false)} style={compactBtn}>⚙ {cost} · {turns}t</button>
                {!b.wonder && (
                  <button type="button" disabled={pCiv.gold < cost * 3} onClick={() => setCityProd("bldg", b.id, true)} style={btnStyle()}>🪙 {cost * 3}</button>
                )}
              </div>
            </div>
          );
        })}

        {(locked.length > 0 || built.length > 0) && (
          <button
            type="button"
            onClick={() => setShowLocked((v) => !v)}
            style={{ ...btnStyle(), fontSize: 11, padding: "4px 8px", alignSelf: "flex-start" }}
          >
            {showLocked ? "▾" : "▸"}{" "}
            {lang === "en"
              ? `Locked (${locked.length}) & Built (${built.length})`
              : `Verrouillés (${locked.length}) & Construits (${built.length})`}
          </button>
        )}

        {showLocked && (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {locked.map((b) => {
              const st = checkBldgAvail(b);
              return (
                <div key={b.id} style={{ padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, opacity: 0.62, fontSize: 11 }}>
                  <strong>🔒 {b.icon} {tBldg(lang, b.id)}</strong> · <span style={{ color: theme.text.warning }}>{st.reason}</span>
                  <div style={{ color: theme.text.secondary }}>{tBldgDesc(lang, b.id)}</div>
                </div>
              );
            })}
            {built.map((b) => (
              <div key={b.id} style={{ padding: "5px 8px", borderRadius: 6, background: theme.fill.successSubtle, fontSize: 11 }}>
                <strong>✓ {b.icon} {tBldg(lang, b.id)}</strong> · {lang === "en" ? "Built" : "Construit"}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div data-testid="city-production-menu" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div role="tablist" aria-label={lang === "en" ? "Production categories" : "Catégories de production"} style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 4 }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            data-testid={"city-cat-" + t.id}
            aria-selected={cat === t.id}
            onClick={() => { setCat(t.id); setShowLocked(false); }}
            style={{
              ...btnStyle(cat === t.id),
              padding: "5px 2px",
              fontSize: 10,
              fontWeight: cat === t.id ? 700 : 500,
              minHeight: 36,
              lineHeight: 1.2,
              textAlign: "center",
            }}
          >
            <div>{t.label}</div>
            <div style={{ fontSize: 9, opacity: 0.8 }}>({t.count})</div>
          </button>
        ))}
      </div>

      {cat === "units" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {availUnits.map((u) => {
            const cost = effectiveProdCost("unit", u.id, pCiv);
            const turns = Math.max(1, Math.ceil(cost / Math.max(1, cityProduction(selCity, yProd))));
            const blockedSettler = u.id === "settler" && selCity.pop < 2;
            return (
              <div key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, fontSize: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <strong>{u.icon} {tUnit(lang, u.id)}</strong>{" "}
                  <span style={{ color: theme.text.secondary, fontSize: 11 }}>
                    ATT {u.atk} DÉF {u.def} PV {u.hp} M {u.mov}{u.range > 1 ? ` P ${u.range}` : ""}
                  </span>
                  <div style={{ fontSize: 11, color: theme.text.tertiary }}>{u.special}</div>
                </div>
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button type="button" disabled={blockedSettler} onClick={() => setCityProd("unit", u.id, false)} style={compactBtn}>⚙ {cost} · {turns}t</button>
                  <button type="button" disabled={blockedSettler || pCiv.gold < cost * 3} onClick={() => setCityProd("unit", u.id, true)} style={btnStyle()}>🪙 {cost * 3}</button>
                </div>
              </div>
            );
          })}
          {lockedUnits.length > 0 && (
            <button type="button" onClick={() => setShowLocked((v) => !v)} style={{ ...btnStyle(), fontSize: 11, padding: "4px 8px", alignSelf: "flex-start" }}>
              {showLocked ? "▾" : "▸"} {lang === "en" ? `Locked / Obsolete (${lockedUnits.length})` : `Verrouillées / Obsolètes (${lockedUnits.length})`}
            </button>
          )}
          {showLocked && lockedUnits.map((u) => (
            <div key={u.id} style={{ padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, opacity: 0.6, fontSize: 11 }}>
              <strong>🔒 {u.icon} {tUnit(lang, u.id)}</strong> · ATT {u.atk} DÉF {u.def} ·{" "}
              {u.tech && !pCiv.techs.includes(u.tech) ? ((lang === "en" ? "Tech: " : "Tech : ") + tTech(lang, u.tech)) : u.naval && !coastal ? (lang === "en" ? "Coastal" : "Côtière") : (lang === "en" ? "Obsolete" : "Obsolète")}
            </div>
          ))}
        </div>
      )}

      {cat === "buildings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {renderBldgList(commonAll)}
          <div style={{ paddingTop: 6, borderTop: "1px solid " + theme.border.default }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
              🔄 {lang === "en" ? "City Projects (repeatable)" : "Projets de ville (répétables)"}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {Object.values(CITY_PROJECTS).map((pr) => {
                const cost = projectCost(pr.id, pCiv);
                const turns = Math.max(1, Math.ceil(cost / Math.max(1, cityProduction(selCity, yProd))));
                return (
                  <div key={pr.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "5px 8px", borderRadius: 6, background: theme.bg.subtle, fontSize: 12 }}>
                    <div>
                      <strong>{pr.icon} {tProject(lang, pr.id)}</strong>
                      <div style={{ fontSize: 11, color: theme.text.secondary }}>{projectReward(pr.id, selCity, pCiv).text}</div>
                    </div>
                    <button type="button" onClick={() => setCityProd("project", pr.id, false)} style={compactBtn}>⚙ {cost} · {turns}t</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {cat === "national" && renderBldgList(nationalAll)}
      {cat === "wonders" && renderBldgList(wondersAll)}
      {cat === "natural" && renderNaturalWonders()}
    </div>
  );
};
