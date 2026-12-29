"use client";

import { SOLUTES_INFO, compositionReference, pKe } from "@/lib/hclNaoh/moteur";
import { f2, phTheorie, type Analyse18, type Vue18 } from "./donnees";

const L = 600;
const H = 340;
const MG = { g: 56, d: 16, h: 16, b: 52 };
const LOG_MIN = -7;
const LOG_MAX = -1;
const C_MAX = 0.1;

const sup = (n: number) => `10${String(n).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])}`;

/** Graphe des mesures simulées : courbe du programme, courbe du modèle de référence, points avec barres d'erreur, droite de régression. */
export function Graphique({ a, vue }: { a: Analyse18; vue: Vue18 }) {
  const e = a.e;
  const logMode = vue === "logC";
  const xMin = logMode ? LOG_MIN : 0;
  const xMax = logMode ? LOG_MAX : C_MAX;
  const px = (x: number) => MG.g + ((x - xMin) / (xMax - xMin)) * (L - MG.g - MG.d);
  const py = (y: number) => H - MG.b - (Math.min(14, Math.max(0, y)) / 14) * (H - MG.b - MG.h);
  const X = (C: number) => (logMode ? Math.log10(C) : C);
  const bornesX = (C: number) => Number.isFinite(C) && X(C) >= xMin - 1e-12 && X(C) <= xMax + 1e-12;
  const echant = Array.from({ length: 121 }, (_, k) => (logMode ? 10 ** (LOG_MIN + (k / 120) * (LOG_MAX - LOG_MIN)) : 10 ** (-7 + (k / 120) * 6)));
  const chemin = (f: (C: number) => number) => echant.filter(bornesX).map((C, k) => `${k === 0 ? "M" : "L"}${px(X(C)).toFixed(1)} ${py(f(C)).toFixed(1)}`).join(" ");
  const xTicks = logMode ? [-7, -6, -5, -4, -3, -2, -1] : [0, 0.02, 0.04, 0.06, 0.08, 0.1];
  const fmtX = (x: number) => (logMode ? `−${Math.abs(x)}` : String(x).replace(".", ","));
  const pts = a.lignes.filter((l) => bornesX(l.C));
  const sel = a.lignes[a.selValide];
  const reg = a.regression;
  const domC = a.lignes.filter((l) => !l.horsDomaine).map((l) => l.C);
  const cMin = domC.length ? Math.min(...domC) : undefined;
  const cMax = domC.length ? Math.max(...domC) : undefined;
  const desc = `Graphe du pH en fonction de ${logMode ? "log C" : "C"} pour ${SOLUTES_INFO[e.s].nom}. ${a.lignes.length} mesure${a.lignes.length > 1 ? "s" : ""} simulée${a.lignes.length > 1 ? "s" : ""}. ${logMode ? "Les points suivent une droite." : "Les points sont serrés près de l'axe vertical : la courbe n'est pas une droite."}${reg ? ` Pente mesurée ${f2(reg.pente)}.` : ""}`;
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <svg viewBox={`0 0 ${L} ${H}`} width="100%" role="img" style={{ height: "auto", background: "#fff", borderRadius: 12, border: "1px solid #dbe7ff" }}>
        <title>{logMode ? "pH en fonction de log C" : "pH en fonction de C"}</title>
        <desc>{desc}</desc>
        {xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={px(t)} y1={MG.h} x2={px(t)} y2={H - MG.b} stroke="#e5edff" />
            <text x={px(t)} y={H - MG.b + 17} textAnchor="middle" fontSize={12} fill="#102A66">{fmtX(t)}</text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10, 12, 14].map((t) => (
          <g key={`y${t}`}>
            <line x1={MG.g} y1={py(t)} x2={L - MG.d} y2={py(t)} stroke="#e5edff" />
            <text x={MG.g - 6} y={py(t) + 4} textAnchor="end" fontSize={12} fill="#102A66">{t}</text>
          </g>
        ))}
        <line x1={MG.g} y1={H - MG.b} x2={L - MG.d} y2={H - MG.b} stroke="#102A66" strokeWidth={1.5} />
        <line x1={MG.g} y1={MG.h} x2={MG.g} y2={H - MG.b} stroke="#102A66" strokeWidth={1.5} />
        <text x={(MG.g + L - MG.d) / 2} y={H - 8} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">{logMode ? "log C (C en mol·L⁻¹)" : "C (mol·L⁻¹)"}</text>
        <text x={14} y={(MG.h + H - MG.b) / 2} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66" transform={`rotate(-90 14 ${(MG.h + H - MG.b) / 2})`}>pH</text>
        {logMode && <line x1={px(-6)} y1={MG.h} x2={px(-6)} y2={H - MG.b} stroke="#15803d" strokeDasharray="5 4" />}
        {logMode && <text x={px(-6) + 4} y={MG.h + 12} fontSize={11} fill="#15803d">domaine du programme →</text>}
        <path d={chemin((C) => compositionReference(e.s, C, e.T).pH)} fill="none" stroke="#B45309" strokeWidth={2.5} strokeDasharray="9 5" />
        <path d={chemin((C) => phTheorie(e.s, C, e.T))} fill="none" stroke="#1D4ED8" strokeWidth={2.5} />
        {logMode && reg && cMin !== undefined && cMax !== undefined && (
          <line x1={px(Math.log10(cMin))} x2={px(Math.log10(cMax))} y1={py(reg.pente * Math.log10(cMin) + reg.ordonnee)} y2={py(reg.pente * Math.log10(cMax) + reg.ordonnee)} stroke="#7C3AED" strokeWidth={2.5} strokeDasharray="2 5" strokeLinecap="round" />
        )}
        {pts.map((l) => {
          const x = px(X(l.C));
          const estSel = l.rang === a.selValide;
          return (
            <g key={l.rang}>
              <line x1={x} y1={py(l.lu - e.dpH)} x2={x} y2={py(l.lu + e.dpH)} stroke="#0F766E" strokeWidth={2} />
              <line x1={x - 5} y1={py(l.lu - e.dpH)} x2={x + 5} y2={py(l.lu - e.dpH)} stroke="#0F766E" strokeWidth={2} />
              <line x1={x - 5} y1={py(l.lu + e.dpH)} x2={x + 5} y2={py(l.lu + e.dpH)} stroke="#0F766E" strokeWidth={2} />
              <circle cx={x} cy={py(l.lu)} r={estSel ? 6.5 : 4.5} fill={l.compatible ? "#0F766E" : "#fff"} stroke="#0F766E" strokeWidth={estSel ? 3 : 2} />
            </g>
          );
        })}
        {sel && bornesX(sel.C) && <text x={Math.min(px(X(sel.C)) + 9, L - 120)} y={Math.max(py(sel.lu) - 12, MG.h + 24)} fontSize={12} fontWeight={700} fill="#102A66">{`solution ${sel.rang + 1}`}</text>}
      </svg>
      <ul aria-label="Légende du graphe" className="!m-0 flex !list-none flex-wrap gap-x-4 gap-y-1 !p-0 text-sm text-fh-ardoise">
        <li className="!mb-0">Trait plein : relation du programme</li>
        <li className="!mb-0">Tirets : modèle de référence (idéal)</li>
        <li className="!mb-0">Point plein avec barres : mesure simulée compatible (± {f2(e.dpH)})</li>
        <li className="!mb-0">Point creux avec barres : mesure non compatible</li>
        {logMode && reg && <li className="!mb-0">Pointillés : droite de régression</li>}
      </ul>
      <p className="m-0 text-xs text-fh-ardoise/70">Abscisses de {sup(LOG_MIN)} à {sup(LOG_MAX)} mol·L⁻¹ en échelle logarithmique ; pKe = {pKe(e.T)} à {e.T} °C.</p>
    </figure>
  );
}
