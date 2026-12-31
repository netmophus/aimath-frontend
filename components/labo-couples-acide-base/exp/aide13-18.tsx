"use client";

/** Aides partagées des expériences 13 et 15 à 18 : graphe compact (lisible sur téléphone), nombres et QCM tirés. */
import { entier, type Rng } from "@/lib/solutionsChimie/rng";

/** Nombre à virgule pour KaTeX (sans les $) et pour le texte simple. */
export const tx = (x: number, d = 2) => x.toFixed(d).replace(".", "{,}");
export const fr = (x: number, d = 2) => x.toFixed(d).replace(".", ",");

/** Place la bonne réponse à une position tirée au hasard. */
export function melange(r: Rng, juste: string, fausses: string[]): { options: string[]; bonne: number } {
  const bonne = entier(r, 0, fausses.length);
  return { options: [...fausses.slice(0, bonne), juste, ...fausses.slice(bonne)], bonne };
}

export interface Courbe {
  nom: string;
  points: Array<[number, number]>;
  couleur: string;
  tirets?: boolean;
}

/** Graphe SVG (un seul chemin par courbe), viewBox de 360 de large. */
export function Courbes({ titre, series, x, y, xTicks, yTicks, formatX, formatY, xNom, marques = [], repere }: {
  titre: string;
  series: Courbe[];
  x: [number, number];
  y: [number, number];
  xTicks: number[];
  yTicks: number[];
  formatX: (v: number) => string;
  formatY: (v: number) => string;
  xNom: string;
  marques?: Array<{ x: number; y: number; couleur: string }>;
  /** Abscisse repérée par un trait vertical. */
  repere?: number;
}) {
  const X = (v: number) => 48 + ((v - x[0]) / (x[1] - x[0])) * 300;
  const Y = (v: number) => 176 - ((v - y[0]) / (y[1] - y[0])) * 160;
  return (
    <figure className="!m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="text-sm font-bold text-[#102A66]">{titre}</figcaption>
      <svg viewBox="0 0 360 214" role="img" aria-label={titre} className="h-auto w-full max-w-[520px] rounded-lg border border-[#dbe7ff] bg-white">
        {xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={X(t)} y1="16" x2={X(t)} y2="176" stroke="#e5edff" />
            <text x={X(t)} y="190" textAnchor="middle" fontSize="11" fill="#102A66">{formatX(t)}</text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1="48" y1={Y(t)} x2="348" y2={Y(t)} stroke="#e5edff" />
            <text x="44" y={Y(t) + 4} textAnchor="end" fontSize="11" fill="#102A66">{formatY(t)}</text>
          </g>
        ))}
        <path d="M48 16 V176 H348" fill="none" stroke="#102A66" strokeWidth="1.5" />
        <text x="198" y="208" textAnchor="middle" fontSize="12" fontWeight="700" fill="#102A66">{xNom}</text>
        {repere !== undefined && <line x1={X(repere)} y1="16" x2={X(repere)} y2="176" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="4 3" />}
        {series.map((s) => (
          <path key={s.nom} d={s.points.map(([a, b], i) => `${i ? "L" : "M"}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(" ")} fill="none" stroke={s.couleur} strokeWidth="2.5" strokeDasharray={s.tirets ? "8 5" : undefined} />
        ))}
        {marques.map((m, i) => <circle key={i} cx={X(m.x)} cy={Y(m.y)} r="5" fill={m.couleur} stroke="#fff" strokeWidth="1.5" />)}
      </svg>
      <ul aria-label="Légende" className="!m-0 flex !list-none flex-wrap gap-x-3 gap-y-1 !p-0 text-sm">
        {series.map((s) => (
          <li key={s.nom} className="!mb-0 flex items-center gap-1.5">
            <svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" stroke={s.couleur} strokeWidth="2.5" strokeDasharray={s.tirets ? "8 5" : undefined} /></svg>
            <span>{s.nom}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export const points = (min: number, max: number, f: (v: number) => number, n = 100): Array<[number, number]> =>
  Array.from({ length: n + 1 }, (_, i) => {
    const v = min + ((max - min) * i) / n;
    return [v, f(v)];
  });
