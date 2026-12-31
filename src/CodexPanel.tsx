import React, { useState } from "react";
import { CIVS, CIV_IDS, COMMON_BUILDINGS_V1218, CIV_UNIQUE_BUILDINGS_V1218, UNITS, type CivId } from "./engine";
import { tBldg, tBldgDesc, tCiv, tTech, tUnit, tUnitSpecial, type Lang } from "./i18n";

interface Props {
  lang: Lang;
  playerCiv: CivId;
  accentColor: string;
}

const CAT_LABELS: Record<string, [string, string]> = {
  science: ["🔬 Science", "🔬 Science"],
  culture: ["🎭 Culture", "🎭 Culture"],
  gold: ["🪙 Or", "🪙 Gold"],
  prod: ["⚒ Production", "⚒ Production"],
  food: ["🌾 Nourriture", "🌾 Food"],
  military: ["⚔ Militaire", "⚔ Military"],
  hygiene: ["💧 Hygiène", "💧 Hygiene"],
};

export default function CodexPanel({ lang, playerCiv, accentColor }: Props) {
  const [sec, setSec] = useState<"common" | "unique" | "units">("common");
  const [civ, setCiv] = useState<CivId>(playerCiv);
  const eras = [1, 2, 3, 4] as const;

  const commonList = Object.values(COMMON_BUILDINGS_V1218);
  const uniqBldgs = Object.values(CIV_UNIQUE_BUILDINGS_V1218).filter((b) => b.civ === civ);
  const stdUnits = Object.values(UNITS).filter((u) => !u.civ && !u.barbarianOnly && u.id !== "great_person");
  const barbarianUnits = Object.values(UNITS).filter((u) => u.barbarianOnly);
  const uniqUnits = Object.values(UNITS).filter((u) => u.civ === civ);

  const tabBtn = (active: boolean): React.CSSProperties => ({
    padding: "6px 8px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: active ? 700 : 500,
    cursor: "pointer",
    background: active ? accentColor + "22" : "rgba(128,128,128,0.1)",
    border: active ? "2px solid " + accentColor : "1px solid rgba(128,128,128,0.25)",
    color: "inherit",
  });

  return (
    <div data-testid="codex-panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <button type="button" onClick={() => setSec("common")} style={tabBtn(sec === "common")}>
          {lang === "en" ? "🏛 Common Buildings (28)" : "🏛 Bâtiments communs (28)"}
        </button>
        <button type="button" onClick={() => setSec("unique")} style={tabBtn(sec === "unique")}>
          {lang === "en" ? "★ Civ Buildings (16/civ)" : "★ Bâtiments uniques (16/civ)"}
        </button>
        <button type="button" onClick={() => setSec("units")} style={tabBtn(sec === "units")}>
          {lang === "en" ? "⚔ Units & Upgrades" : "⚔ Unités & Améliorations"}
        </button>
      </div>

      {(sec === "unique" || sec === "units") && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {CIV_IDS.map((cid) => (
            <button key={cid} type="button" onClick={() => setCiv(cid)} style={{
              padding: "4px 7px", borderRadius: 99, fontSize: 11, fontWeight: civ === cid ? 700 : 500, cursor: "pointer",
              background: civ === cid ? CIVS[cid].color + "28" : "rgba(128,128,128,0.1)",
              border: civ === cid ? "1.5px solid " + CIVS[cid].color : "1px solid rgba(128,128,128,0.2)",
              color: "inherit",
            }}>
              {tCiv(lang, cid)}
            </button>
          ))}
        </div>
      )}

      {sec === "common" && eras.map((era) => (
        <div key={era} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>
            {lang === "en" ? `Era ${era} — 7 Common Buildings` : `Ère ${era} — 7 bâtiments communs`}
          </div>
          {commonList.filter((b) => b.era === era).map((b) => (
            <div key={b.id} style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(128,128,128,0.08)", fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                <strong>{b.icon} {tBldg(lang, b.id)}</strong>
                <span style={{ opacity: 0.75, fontSize: 11 }}>
                  {CAT_LABELS[b.category]?.[lang === "en" ? 1 : 0] ?? b.category} · ⚒ {b.cost}
                  {b.tech ? ` · ${tTech(lang, b.tech)}` : ""}
                </span>
              </div>
              <div style={{ opacity: 0.85, fontSize: 11, marginTop: 2 }}>{tBldgDesc(lang, b.id)}</div>
            </div>
          ))}
        </div>
      ))}

      {sec === "unique" && eras.map((era) => (
        <div key={era} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>
            {tCiv(lang, civ)} — {lang === "en" ? `Era ${era} (4 Unique Buildings)` : `Ère ${era} (4 bâtiments uniques)`}
          </div>
          {uniqBldgs.filter((b) => b.era === era).map((b) => (
            <div key={b.id} style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(128,128,128,0.08)", fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                <strong>{b.icon} {tBldg(lang, b.id)}</strong>
                <span style={{ opacity: 0.75, fontSize: 11 }}>⚒ {b.cost}{b.tech ? ` · ${tTech(lang, b.tech)}` : ""}</span>
              </div>
              <div style={{ opacity: 0.85, fontSize: 11, marginTop: 2 }}>{tBldgDesc(lang, b.id)}</div>
            </div>
          ))}
        </div>
      ))}

      {sec === "units" && (
        <>
          <div style={{ fontWeight: 700, fontSize: 13 }}>
            ★ {tCiv(lang, civ)} — {lang === "en" ? "4 Unique Military Units (1 per Era)" : "4 unités militaires uniques (1 par ère)"}
          </div>
          {eras.map((era) => uniqUnits.filter((u) => u.era === era).map((u) => (
            <div key={u.id} style={{ padding: "6px 8px", borderRadius: 8, background: CIVS[civ].color + "18", border: "1px solid " + CIVS[civ].color + "44", fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                <strong>{u.icon} {tUnit(lang, u.id)} ({lang === "en" ? "Era" : "Ère"} {era})</strong>
                <span style={{ fontSize: 11 }}>⚔{u.atk} 🛡{u.def} 👣{u.mov} ❤{u.hp} · ⚒{u.cost}</span>
              </div>
              {tUnitSpecial(lang, u.id) && <div style={{ opacity: 0.85, fontSize: 11, marginTop: 2 }}>{tUnitSpecial(lang, u.id)}</div>}
            </div>
          )))}
          {eras.map((era) => (
            <div key={era} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>
                {lang === "en" ? `Era ${era} — Standard Units` : `Ère ${era} — Unités communes`}
              </div>
              {stdUnits.filter((u) => (u.era ?? 1) === era).map((u) => (
                <div key={u.id} style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(128,128,128,0.08)", fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                    <strong>{u.icon} {tUnit(lang, u.id)}</strong>
                    <span style={{ fontSize: 11 }}>⚔{u.atk} 🛡{u.def} 👣{u.mov} ❤{u.hp} · ⚒{u.cost}</span>
                  </div>
                  {(u.upgradeTo || u.tech) && (
                    <div style={{ opacity: 0.78, fontSize: 11, marginTop: 2 }}>
                      {u.tech ? `${tTech(lang, u.tech)}` : (lang === "en" ? "Starting unit" : "Unité de départ")}
                      {u.upgradeTo ? ` · ⬆ ${tUnit(lang, u.upgradeTo)}` : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
          <div data-testid="codex-barbarians" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>{lang === "en" ? "Barbarians" : "Barbares"}</div>
            <div style={{ opacity: 0.78, fontSize: 11 }}>{lang === "en" ? "Barbarian-only units: civilizations cannot build, buy or upgrade to these units." : "Unités réservées aux Barbares : aucune civilisation ne peut les construire, les acheter ni améliorer une unité vers celles-ci."}</div>
            {barbarianUnits.map((u) => (
              <div key={u.id} style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(128,128,128,0.08)", fontSize: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                  <strong>{u.icon} {tUnit(lang, u.id)} ({lang === "en" ? "Era" : "Ère"} {u.era})</strong>
                  <span style={{ fontSize: 11 }}>⚔{u.atk} 🛡{u.def} 👣{u.mov} ❤{u.hp}</span>
                </div>
                <div style={{ opacity: 0.78, fontSize: 11, marginTop: 2 }}>{tUnitSpecial(lang, u.id)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
