"use client";

/** Graphe pH = f(V) : courbes, points, droites, zones de virage, repères. Textes SVG simples, description textuelle. */
import { useId, type MouseEvent } from "react";

export interface Serie {
  pts: { v: number; pH: number }[];
  couleur?: string;
  /** Motif de trait SVG (ex. "6 4") : distingue les courbes sans la couleur. */
  tirets?: string;
  epaisseur?: number;
  /** Étiquette écrite au bout de la courbe. */
  nom?: string;
}
export interface GrapheProps {
  vMax: number;
  /** Description lue par les lecteurs d'écran. */
  description: string;
  courbes?: Serie[];
  points?: { v: number; pH: number; couleur?: string; nom?: string; vide?: boolean }[];
  droites?: { a: { v: number; pH: number }; b: { v: number; pH: number }; couleur?: string; tirets?: string; nom?: string }[];
  bandes?: { bas: number; haut: number; couleur: string; nom: string }[];
  verticales?: { v: number; couleur?: string; nom?: string }[];
  horizontales?: { pH: number; couleur?: string; nom?: string }[];
  /** Clic ou toucher dans le repère (toujours doublé d'une saisie au clavier dans l'expérience). */
  onPointer?: (p: { v: number; pH: number }) => void;
}

const W = 360, H = 270, G = 34, D = 10, HT = 12, B = 34;

export function Graphe({ vMax, description, courbes = [], points = [], droites = [], bandes = [], verticales = [], horizontales = [], onPointer }: GrapheProps) {
  const id = useId();
  const X = (v: number) => G + (v / vMax) * (W - G - D);
  const Y = (p: number) => HT + ((14 - p) / 14) * (H - HT - B);
  const pas = vMax <= 12 ? 2 : vMax <= 30 ? 5 : 10;
  const grad = Array.from({ length: Math.floor(vMax / pas) + 1 }, (_, k) => k * pas);
  const clic = (ev: MouseEvent<SVGSVGElement>) => {
    if (!onPointer) return;
    const r = ev.currentTarget.getBoundingClientRect();
    const v = ((((ev.clientX - r.left) / r.width) * W - G) / (W - G - D)) * vMax;
    const p = 14 - (((((ev.clientY - r.top) / r.height) * H - HT) / (H - HT - B)) * 14);
    if (v >= 0 && v <= vMax && p >= 0 && p <= 14) onPointer({ v: Math.round(v * 10) / 10, pH: Math.round(p * 10) / 10 });
  };
  return (
    <figure className="!m-0 min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={description} onClick={clic} data-graphe className={`h-auto w-full max-w-[640px] rounded-lg border border-[#dbe7ff] bg-white ${onPointer ? "cursor-crosshair" : ""}`}>
        <clipPath id={id}><rect x={G} y={HT} width={W - G - D} height={H - HT - B} /></clipPath>
        {Array.from({ length: 15 }, (_, k) => (
          <g key={k}>
            <line x1={G} x2={W - D} y1={Y(k)} y2={Y(k)} stroke={k % 2 ? "#F1F5F9" : "#E2E8F0"} />
            {k % 2 === 0 && <text x={G - 5} y={Y(k) + 4} textAnchor="end" fontSize="11" fill="#334155">{k}</text>}
          </g>
        ))}
        {grad.map((v) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1={HT} y2={H - B} stroke="#E2E8F0" />
            <text x={X(v)} y={H - B + 14} textAnchor="middle" fontSize="11" fill="#334155">{v}</text>
          </g>
        ))}
        <line x1={G} x2={W - D} y1={H - B} y2={H - B} stroke="#102A66" strokeWidth="1.5" />
        <line x1={G} x2={G} y1={HT} y2={H - B} stroke="#102A66" strokeWidth="1.5" />
        <text x={(G + W - D) / 2} y={H - 4} textAnchor="middle" fontSize="12" fill="#102A66">Volume versé V (mL)</text>
        <text x={4} y={HT + 2} fontSize="12" fontWeight="700" fill="#102A66">pH</text>
        <g clipPath={`url(#${id})`}>
          {bandes.map((z) => (
            <g key={z.nom}>
              <rect x={G} width={W - G - D} y={Y(z.haut)} height={Y(z.bas) - Y(z.haut)} fill={z.couleur} opacity="0.22" />
              <text x={G + 4} y={Y(z.haut) + 11} fontSize="10" fill="#334155">{z.nom}</text>
            </g>
          ))}
          {verticales.map((l, k) => (
            <g key={k}>
              <line x1={X(l.v)} x2={X(l.v)} y1={HT} y2={H - B} stroke={l.couleur ?? "#0F766E"} strokeDasharray="4 3" />
              {l.nom && <text x={X(l.v) + 3} y={H - B - 5 - (k % 2) * 13} fontSize="10" fill={l.couleur ?? "#0F766E"}>{l.nom}</text>}
            </g>
          ))}
          {horizontales.map((l, k) => (
            <g key={k}>
              <line x1={G} x2={W - D} y1={Y(l.pH)} y2={Y(l.pH)} stroke={l.couleur ?? "#0F766E"} strokeDasharray="4 3" />
              {l.nom && <text x={W - D - 3} y={Y(l.pH) - 3} textAnchor="end" fontSize="10" fill={l.couleur ?? "#0F766E"}>{l.nom}</text>}
            </g>
          ))}
          {courbes.map((c, k) => (
            <path key={k} d={c.pts.map((p, i) => `${i ? "L" : "M"}${X(p.v).toFixed(2)} ${Y(p.pH).toFixed(2)}`).join("")} fill="none" stroke={c.couleur ?? "#102A66"} strokeWidth={c.epaisseur ?? 2.2} strokeDasharray={c.tirets} />
          ))}
          {droites.map((l, k) => (
            <g key={k}>
              <line x1={X(l.a.v)} y1={Y(l.a.pH)} x2={X(l.b.v)} y2={Y(l.b.pH)} stroke={l.couleur ?? "#B45309"} strokeWidth="1.6" strokeDasharray={l.tirets} />
              {l.nom && <text x={X(l.b.v) - 2} y={Y(l.b.pH) - 3} textAnchor="end" fontSize="10" fill={l.couleur ?? "#B45309"}>{l.nom}</text>}
            </g>
          ))}
        </g>
        {courbes.map((c, k) => {
          const p = c.nom ? c.pts[c.pts.length - 1] : null;
          return p ? <text key={k} x={X(Math.min(p.v, vMax)) - 3} y={Math.min(H - B - 4, Math.max(HT + 11, Y(p.pH) - 6))} textAnchor="end" fontSize="12" fontWeight="700" fill={c.couleur ?? "#102A66"}>{c.nom}</text> : null;
        })}
        {points.map((p, k) => (
          <g key={k}>
            <circle cx={X(p.v)} cy={Y(p.pH)} r="4" fill={p.vide ? "#fff" : p.couleur ?? "#2563EB"} stroke={p.couleur ?? "#2563EB"} strokeWidth="2" />
            {p.nom && <text x={X(p.v) + 6} y={Y(p.pH) - 5} fontSize="11" fontWeight="700" fill={p.couleur ?? "#2563EB"}>{p.nom}</text>}
          </g>
        ))}
      </svg>
    </figure>
  );
}
