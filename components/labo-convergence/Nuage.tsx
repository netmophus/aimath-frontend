"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { fr, pasGraduation } from "@/lib/convergence";

export type Forme = "cercle" | "carre" | "losange";

export interface PointN {
  n: number;
  y: number;
  couleur?: string;
  forme?: Forme;
}

export interface Serie {
  pts: PointN[];
  couleur: string;
  forme?: Forme;
  /** Mise en valeur du dernier point (plus grand). */
  dernier?: boolean;
}

export interface Ligne {
  y: number;
  couleur: string;
  libelle: string;
  pointille?: boolean;
}

export const COUL = {
  suite: "#1f2ca2",
  suite2: "#d14205",
  limite: "#e11d48",
  bande: "#10b981",
  dedans: "#059669",
  dehors: "#be123c",
  enveloppe: "#64748b",
} as const;

/** Largeur réelle d'un conteneur (1 unité SVG = 1 px : texte lisible sur smartphone). */
export function useLargeur(ref: React.RefObject<HTMLDivElement | null>, min = 280, max = 900): number {
  const [L, setL] = useState(700);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesure = () => setL(Math.max(min, Math.min(max, Math.round(el.getBoundingClientRect().width))));
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, min, max]);
  return L;
}

function Marque({ x, y, forme, couleur, r }: { x: number; y: number; forme: Forme; couleur: string; r: number }) {
  if (forme === "carre") return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={couleur} stroke="#fff" strokeWidth="1" />;
  if (forme === "losange") return <polygon points={`${x},${y - r * 1.3} ${x + r * 1.3},${y} ${x},${y + r * 1.3} ${x - r * 1.3},${y}`} fill={couleur} stroke="#fff" strokeWidth="1" />;
  return <circle cx={x} cy={y} r={r} fill={couleur} stroke="#fff" strokeWidth="1" />;
}

/**
 * Repère (n ; u_n) : points isolés (jamais reliés), droites horizontales (limite, majorant…), bande ]lo ; hi[, enveloppes
 * (courbes pointillées de repère, pas la suite). Les points hors de la fenêtre verticale ne sont pas dessinés.
 */
export function Nuage({
  series,
  xmin = 0,
  xmax,
  ymin,
  ymax,
  lignes = [],
  verticales = [],
  bande,
  enveloppes = [],
  etiquette,
  hauteur = 320,
  axeY = "u_n",
  extra,
}: {
  series: Serie[];
  xmin?: number;
  xmax: number;
  ymin: number;
  ymax: number;
  lignes?: Ligne[];
  /** Repères verticaux (ex. rang N). */
  verticales?: Array<{ n: number; couleur: string; libelle: string }>;
  bande?: { lo: number; hi: number; libelle: string };
  enveloppes?: Array<{ f: (x: number) => number; couleur: string }>;
  etiquette: string;
  hauteur?: number;
  axeY?: string;
  extra?: ReactNode;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const L = useLargeur(boite);
  const gauche = 58;
  const droite = 16;
  const haut = 16;
  const bas = 30;
  const px = (n: number) => gauche + ((L - gauche - droite) * (n - xmin)) / (xmax - xmin);
  const py = (y: number) => haut + ((hauteur - haut - bas) * (ymax - y)) / (ymax - ymin);
  const rayon = L < 420 ? 4 : 4.8;
  const pasX = pasGraduation(xmax - xmin, L < 420 ? 4 : 8);
  const pasY = pasGraduation(ymax - ymin, 5);
  const xs: number[] = [];
  for (let x = Math.ceil(xmin / pasX) * pasX; x <= xmax + 1e-9; x += pasX) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(ymin / pasY - 1e-9) * pasY; y <= ymax + 1e-9; y += pasY) ys.push(Number(y.toFixed(10)));
  const clip = `clip-${etiquette.length}-${Math.round(L)}`;

  return (
    <div ref={boite} className="min-w-0">
      <svg viewBox={`0 0 ${L} ${hauteur}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={etiquette} className="block rounded-xl border border-fh-sable bg-white">
        <defs>
          <clipPath id={clip}>
            <rect x={gauche} y={haut - 2} width={L - gauche - droite} height={hauteur - haut - bas + 4} />
          </clipPath>
        </defs>
        {ys.map((y) => (
          <g key={`gy${y}`}>
            <line x1={gauche} y1={py(y)} x2={L - droite} y2={py(y)} stroke="#e2e8f0" />
            <text x={gauche - 7} y={py(y) + 4} textAnchor="end" fontSize="12" fill="#334155">{fr(y)}</text>
          </g>
        ))}
        {xs.map((x) => (
          <g key={`gx${x}`}>
            <line x1={px(x)} y1={hauteur - bas} x2={px(x)} y2={hauteur - bas + 5} stroke="#475569" />
            <text x={px(x)} y={hauteur - bas + 19} textAnchor="middle" fontSize="12" fill="#334155">{fr(x)}</text>
          </g>
        ))}
        <line x1={gauche} y1={hauteur - bas} x2={L - droite} y2={hauteur - bas} stroke="#475569" strokeWidth="1.5" />
        <line x1={gauche} y1={haut - 4} x2={gauche} y2={hauteur - bas} stroke="#475569" strokeWidth="1.5" />
        <text x={L - droite} y={hauteur - bas - 6} textAnchor="end" fontSize="12" fontWeight="700" fill="#334155">n</text>
        <text x={gauche + 6} y={haut + 8} fontSize="12" fontWeight="700" fill="#334155">{axeY === "u_n" ? "uₙ" : axeY}</text>
        <g clipPath={`url(#${clip})`}>
          {bande && (
            <g>
              <rect x={gauche} y={py(bande.hi)} width={L - gauche - droite} height={Math.max(1, py(bande.lo) - py(bande.hi))} fill={COUL.bande} fillOpacity="0.2" stroke={COUL.bande} strokeOpacity="0.8" strokeDasharray="5 3" />
            </g>
          )}
          {enveloppes.map((e, i) => {
            const pas = (xmax - xmin) / 120;
            const d = Array.from({ length: 121 }, (_, k) => {
              const x = Math.max(xmin, 1) + k * pas;
              return `${k === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(e.f(x)).toFixed(1)}`;
            }).join(" ");
            return <path key={i} d={d} fill="none" stroke={e.couleur} strokeWidth="1.6" strokeDasharray="6 4" strokeOpacity="0.9" />;
          })}
          {lignes.map((l, i) => (
            <line key={i} x1={gauche} y1={py(l.y)} x2={L - droite} y2={py(l.y)} stroke={l.couleur} strokeWidth="2.4" strokeDasharray={l.pointille === false ? undefined : "8 5"} />
          ))}
          {verticales.map((v, i) => (
            <line key={`v${i}`} x1={px(v.n)} y1={haut - 2} x2={px(v.n)} y2={hauteur - bas} stroke={v.couleur} strokeWidth="2" strokeDasharray="3 4" />
          ))}
          {series.map((s, i) =>
            s.pts.map((p) => (
              <Marque key={`${i}-${p.n}`} x={px(p.n)} y={py(p.y)} forme={p.forme ?? s.forme ?? "cercle"} couleur={p.couleur ?? s.couleur} r={s.dernier && p === s.pts[s.pts.length - 1] ? rayon + 2.5 : rayon} />
            )),
          )}
        </g>
        {lignes.map((l, i) => (
          <text key={`t${i}`} x={L - droite - 4} y={Math.min(hauteur - bas - 4, Math.max(haut + 12, py(l.y) - 6))} textAnchor="end" fontSize="13" fontWeight="700" fill={l.couleur} stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {l.libelle}
          </text>
        ))}
        {verticales.map((v, i) => (
          <text key={`tv${i}`} x={Math.min(L - droite - 2, px(v.n) + 5)} y={haut + 14 + i * 14} fontSize="13" fontWeight="700" fill={v.couleur} stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {v.libelle}
          </text>
        ))}
        {bande && (
          <text x={gauche + 8} y={Math.max(haut + 12, py(bande.hi) - 5)} fontSize="12" fontWeight="700" fill="#047857" stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {bande.libelle}
          </text>
        )}
        {extra}
      </svg>
    </div>
  );
}
