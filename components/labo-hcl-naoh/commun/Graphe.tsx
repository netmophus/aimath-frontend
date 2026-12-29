"use client";

import type { ReactNode } from "react";

/** Une série de points. La forme du marqueur et le style du trait distinguent les séries sans dépendre de la seule couleur. */
export interface SerieGraphe {
  id: string;
  nom: string;
  points: Array<{ x: number; y: number }>;
  couleur: string;
  /** Relie les points par un trait (vrai par défaut). */
  relie?: boolean;
  trait?: "plein" | "tirets" | "pointille";
  marqueur?: "rond" | "carre" | "triangle" | "aucun";
}
export interface MarqueGraphe { x: number; y: number; etiquette?: string; couleur?: string }
export interface BandeGraphe { x1: number; x2: number; etiquette?: string; couleur?: string }

const L = 600;
const H = 330;
const MG = { g: 56, d: 14, h: 14, b: 50 };

/**
 * Graphe SVG réellement lié aux valeurs : axes gradués, échelle logarithmique facultative en abscisse (xLog : `x` est alors
 * un exposant, par exemple log C), légende textuelle, description accessible. Les valeurs non finies sont ignorées.
 */
export function Graphe({
  titre, description, xMin, xMax, yMin, yMax, xTicks, yTicks, formatX, formatY, xEtiquette, yEtiquette, series, marques = [], bandes = [], pied,
}: {
  titre: string;
  description: string;
  xMin: number; xMax: number; yMin: number; yMax: number;
  xTicks: number[]; yTicks: number[];
  formatX: (x: number) => string; formatY: (y: number) => string;
  xEtiquette: string; yEtiquette: string;
  series: SerieGraphe[];
  marques?: MarqueGraphe[];
  bandes?: BandeGraphe[];
  pied?: ReactNode;
}) {
  const px = (x: number) => MG.g + ((x - xMin) / (xMax - xMin)) * (L - MG.g - MG.d);
  const py = (y: number) => H - MG.b - ((y - yMin) / (yMax - yMin)) * (H - MG.b - MG.h);
  const ok = (p: { x: number; y: number }) => Number.isFinite(p.x) && Number.isFinite(p.y);
  const dash = (t?: string) => (t === "tirets" ? "9 5" : t === "pointille" ? "2 5" : undefined);
  const marq = (s: SerieGraphe, p: { x: number; y: number }, k: number) => {
    const x = px(p.x), y = py(p.y);
    const f = s.couleur;
    if (s.marqueur === "aucun") return null;
    if (s.marqueur === "carre") return <rect key={k} x={x - 4} y={y - 4} width={8} height={8} fill={f} stroke="#fff" strokeWidth={1} />;
    if (s.marqueur === "triangle") return <path key={k} d={`M${x} ${y - 6} L${x + 6} ${y + 5} L${x - 6} ${y + 5} Z`} fill={f} stroke="#fff" strokeWidth={1} />;
    return <circle key={k} cx={x} cy={y} r={4.5} fill={f} stroke="#fff" strokeWidth={1} />;
  };
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <svg viewBox={`0 0 ${L} ${H}`} width="100%" role="img" style={{ height: "auto", background: "#fff", borderRadius: 12, border: "1px solid #dbe7ff" }}>
        <title>{titre}</title>
        <desc>{description}</desc>
        {bandes.map((b, k) => (
          <g key={k}>
            <rect x={px(b.x1)} y={MG.h} width={Math.max(0, px(b.x2) - px(b.x1))} height={H - MG.b - MG.h} fill={b.couleur ?? "#e0f2fe"} fillOpacity={0.55} />
            {b.etiquette && <text x={(px(b.x1) + px(b.x2)) / 2} y={MG.h + 14} textAnchor="middle" fontSize={11} fill="#102A66">{b.etiquette}</text>}
          </g>
        ))}
        {xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={px(t)} y1={MG.h} x2={px(t)} y2={H - MG.b} stroke="#e5edff" />
            <text x={px(t)} y={H - MG.b + 16} textAnchor="middle" fontSize={12} fill="#102A66">{formatX(t)}</text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={MG.g} y1={py(t)} x2={L - MG.d} y2={py(t)} stroke="#e5edff" />
            <text x={MG.g - 6} y={py(t) + 4} textAnchor="end" fontSize={12} fill="#102A66">{formatY(t)}</text>
          </g>
        ))}
        <line x1={MG.g} y1={H - MG.b} x2={L - MG.d} y2={H - MG.b} stroke="#102A66" strokeWidth={1.5} />
        <line x1={MG.g} y1={MG.h} x2={MG.g} y2={H - MG.b} stroke="#102A66" strokeWidth={1.5} />
        <text x={(MG.g + L - MG.d) / 2} y={H - 8} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">{xEtiquette}</text>
        <text x={14} y={(MG.h + H - MG.b) / 2} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66" transform={`rotate(-90 14 ${(MG.h + H - MG.b) / 2})`}>{yEtiquette}</text>
        {series.map((s) => {
          const pts = s.points.filter(ok);
          return (
            <g key={s.id}>
              {s.relie !== false && pts.length > 1 && <polyline points={pts.map((p) => `${px(p.x)},${py(p.y)}`).join(" ")} fill="none" stroke={s.couleur} strokeWidth={2.5} strokeDasharray={dash(s.trait)} />}
              {pts.map((p, k) => marq(s, p, k))}
            </g>
          );
        })}
        {marques.filter(ok).map((m, k) => (
          <g key={`m${k}`}>
            <line x1={px(m.x)} y1={py(m.y)} x2={px(m.x)} y2={H - MG.b} stroke={m.couleur ?? "#EA580C"} strokeDasharray="4 4" />
            <line x1={MG.g} y1={py(m.y)} x2={px(m.x)} y2={py(m.y)} stroke={m.couleur ?? "#EA580C"} strokeDasharray="4 4" />
            <circle cx={px(m.x)} cy={py(m.y)} r={6} fill="none" stroke={m.couleur ?? "#EA580C"} strokeWidth={3} />
            {m.etiquette && <text x={Math.min(px(m.x) + 9, L - 90)} y={Math.max(py(m.y) - 9, MG.h + 12)} fontSize={12} fontWeight={700} fill="#102A66">{m.etiquette}</text>}
          </g>
        ))}
      </svg>
      <ul aria-label="Légende du graphe" className="!m-0 flex !list-none flex-wrap gap-x-4 gap-y-1 !p-0 text-sm text-fh-ardoise">
        {series.map((s) => (
          <li key={s.id} className="!mb-0 flex items-center gap-1.5">
            <svg width={34} height={14} aria-hidden="true"><line x1={1} y1={7} x2={33} y2={7} stroke={s.couleur} strokeWidth={2.5} strokeDasharray={dash(s.trait)} /></svg>
            <span>{s.nom}</span>
          </li>
        ))}
      </ul>
      {pied}
    </figure>
  );
}

/** Graduations régulières de `min` à `max` avec le pas donné (valeurs arrondies, sans erreur d'accumulation). */
export const graduations = (min: number, max: number, pas: number): number[] => {
  const n = Math.round((max - min) / pas);
  return Array.from({ length: n + 1 }, (_, i) => Number((min + i * pas).toFixed(10)));
};
