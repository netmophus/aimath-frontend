"use client";

import { useRef, type ReactNode } from "react";

import { fmtAxe, graduations } from "@/lib/logarithme";
import { lireNombre } from "@/lib/recurrence";
import { Tex, type Resultat } from "@/components/labo-complexes/ui";
import { useLargeur } from "@/components/labo-convergence/Nuage";

export const COUL = {
  courbe: "#1f2ca2",
  courbe2: "#d14205",
  courbe3: "#0f766e",
  point: "#e11d48",
  tangente: "#7c3aed",
  remarquable: "#b45309",
  asymptote: "#be123c",
  positif: "#059669",
  negatif: "#be123c",
  projection: "#64748b",
} as const;

export interface CourbeDef {
  f: (x: number) => number;
  /** Bornes (ouvertes) du domaine de définition. */
  lo?: number;
  hi?: number;
  couleur: string;
  epaisseur?: number;
  pointille?: boolean;
  /** Étiquette près du bord droit de la fenêtre. */
  libelle?: string;
}

export interface PointDef {
  x: number;
  y: number;
  couleur: string;
  libelle?: string;
  forme?: "cercle" | "carre";
  /** Décalage de l'étiquette en pixels. */
  dx?: number;
  dy?: number;
  taille?: number;
}

export interface DroiteDef {
  type: "h" | "v";
  v: number;
  couleur: string;
  libelle?: string;
  pointille?: boolean;
}

export interface SegmentDef {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  couleur: string;
  pointille?: boolean;
  libelle?: string;
}

export interface ZoneDef {
  /** Intervalle de l'axe des abscisses (peut être non borné : valeurs infinies). */
  a: number;
  b: number;
  couleur: string;
  libelle?: string;
}

/** Ensemble des abscisses d'échantillonnage : uniformes, plus resserrées près d'une borne ouverte du domaine. */
function echantillon(lo: number, hi: number, borneBasse: boolean, borneHaute: boolean): number[] {
  const xs: number[] = [];
  const n = 480;
  const span = hi - lo;
  for (let i = borneBasse ? 1 : 0; i <= (borneHaute ? n - 1 : n); i++) xs.push(lo + (span * i) / n);
  if (borneBasse) for (let k = 1; k <= 70; k++) xs.push(lo + span * 10 ** (-k / 6));
  if (borneHaute) for (let k = 1; k <= 70; k++) xs.push(hi - span * 10 ** (-k / 6));
  return xs.sort((a, b) => a - b);
}

/**
 * Repère orthogonal pour des courbes de fonctions : courbes, points, droites, segments, tangente, zones de l'axe des x.
 * 1 unité SVG = 1 px (texte lisible sur smartphone). Un glissement horizontal déplace le point via `onDeplacer`.
 */
export function Courbe({
  xmin,
  xmax,
  ymin,
  ymax,
  courbes = [],
  points = [],
  droites = [],
  segments = [],
  zones = [],
  tangente,
  etiquette,
  hauteur = 360,
  onDeplacer,
}: {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  courbes?: CourbeDef[];
  points?: PointDef[];
  droites?: DroiteDef[];
  segments?: SegmentDef[];
  zones?: ZoneDef[];
  /** Droite y = pente·(x − x0) + y0 tracée sur toute la fenêtre. */
  tangente?: { x0: number; y0: number; pente: number; couleur: string };
  etiquette: string;
  hauteur?: number;
  onDeplacer?: (x: number) => void;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const L = useLargeur(boite);
  const gauche = 62;
  const droite = 16;
  const haut = 14;
  const bas = 30;
  const W = L - gauche - droite;
  const H = hauteur - haut - bas;
  const px = (x: number) => gauche + (W * (x - xmin)) / (xmax - xmin);
  const py = (y: number) => haut + (H * (ymax - y)) / (ymax - ymin);
  const R = ymax - ymin;
  const bornePx = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const xs = graduations(xmin, xmax, L < 420 ? 4 : 8);
  const ys = graduations(ymin, ymax, 6);
  const clip = `clip-courbe-${Math.round(L)}-${Math.round(hauteur)}-${etiquette.length}`;
  const axeX = ymin <= 0 && ymax >= 0 ? py(0) : hauteur - bas;
  const axeY = xmin <= 0 && xmax >= 0 ? px(0) : gauche;

  function chemin(c: CourbeDef): string {
    const lo = Math.max(c.lo ?? -Infinity, xmin);
    const hi = Math.min(c.hi ?? Infinity, xmax);
    if (!(lo < hi)) return "";
    const bBasse = (c.lo ?? -Infinity) >= xmin && Number.isFinite(c.lo ?? -Infinity);
    const bHaute = (c.hi ?? Infinity) <= xmax && Number.isFinite(c.hi ?? Infinity);
    let d = "";
    let enCours = false;
    for (const x of echantillon(lo, hi, bBasse, bHaute)) {
      const y = c.f(x);
      if (!Number.isFinite(y)) {
        enCours = false;
        continue;
      }
      const yy = Math.max(ymin - 20 * R, Math.min(ymax + 20 * R, y));
      d += `${enCours ? "L" : "M"}${px(x).toFixed(1)} ${py(yy).toFixed(1)} `;
      enCours = true;
    }
    return d;
  }

  function surPointeur(e: React.PointerEvent<SVGSVGElement>) {
    if (!onDeplacer) return;
    if (e.type === "pointermove" && e.buttons === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = xmin + ((e.clientX - r.left - gauche * (r.width / L)) / (W * (r.width / L))) * (xmax - xmin);
    onDeplacer(x);
  }

  return (
    <div ref={boite} className="min-w-0">
      <svg
        viewBox={`0 0 ${L} ${hauteur}`}
        style={{ width: "100%", height: "auto", touchAction: onDeplacer ? "pan-y" : undefined, cursor: onDeplacer ? "ew-resize" : undefined }}
        role="img"
        aria-label={etiquette}
        className="block select-none rounded-xl border border-fh-sable bg-white"
        onPointerDown={(e) => {
          if (onDeplacer) e.currentTarget.setPointerCapture?.(e.pointerId);
          surPointeur(e);
        }}
        onPointerMove={surPointeur}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={gauche} y={haut} width={W} height={H} />
          </clipPath>
        </defs>
        {ys.map((y) => (
          <g key={`gy${y}`}>
            <line x1={gauche} y1={py(y)} x2={L - droite} y2={py(y)} stroke="#e2e8f0" />
            <text x={gauche - 7} y={py(y) + 4} textAnchor="end" fontSize="12" fill="#334155">{fmtAxe(y)}</text>
          </g>
        ))}
        {xs.map((x) => (
          <g key={`gx${x}`}>
            <line x1={px(x)} y1={haut} x2={px(x)} y2={hauteur - bas} stroke="#eef2f7" />
            <text x={px(x)} y={hauteur - bas + 18} textAnchor="middle" fontSize="12" fill="#334155">{fmtAxe(x)}</text>
          </g>
        ))}
        <rect x={gauche} y={haut} width={W} height={H} fill="none" stroke="#cbd5e1" />
        <g clipPath={`url(#${clip})`}>
          {zones.map((z, i) => {
            const a = bornePx(px(Math.max(z.a, xmin)), gauche, gauche + W);
            const b = bornePx(px(Math.min(z.b, xmax)), gauche, gauche + W);
            return b > a ? (
              <g key={`z${i}`}>
                <rect x={a} y={haut} width={b - a} height={H} fill={z.couleur} fillOpacity="0.07" />
                <rect x={a} y={axeX - 3} width={b - a} height={6} fill={z.couleur} fillOpacity="0.85" rx="2" />
              </g>
            ) : null;
          })}
          <line x1={gauche} y1={axeX} x2={gauche + W} y2={axeX} stroke="#334155" strokeWidth="1.6" />
          <line x1={axeY} y1={haut} x2={axeY} y2={haut + H} stroke="#334155" strokeWidth="1.6" />
          {droites.map((d, i) =>
            d.type === "h" ? (
              <line key={`d${i}`} x1={gauche} y1={py(d.v)} x2={gauche + W} y2={py(d.v)} stroke={d.couleur} strokeWidth="2" strokeDasharray={d.pointille === false ? undefined : "7 5"} />
            ) : (
              <line key={`d${i}`} x1={px(d.v)} y1={haut} x2={px(d.v)} y2={haut + H} stroke={d.couleur} strokeWidth="2.2" strokeDasharray={d.pointille === false ? undefined : "7 5"} />
            ),
          )}
          {tangente && (
            <line
              x1={px(xmin)}
              y1={py(tangente.pente * (xmin - tangente.x0) + tangente.y0)}
              x2={px(xmax)}
              y2={py(tangente.pente * (xmax - tangente.x0) + tangente.y0)}
              stroke={tangente.couleur}
              strokeWidth="2.4"
            />
          )}
          {courbes.map((c, i) => (
            <path key={`c${i}`} d={chemin(c)} fill="none" stroke={c.couleur} strokeWidth={c.epaisseur ?? 3} strokeDasharray={c.pointille ? "6 4" : undefined} strokeLinejoin="round" />
          ))}
          {segments.map((s, i) => (
            <line key={`s${i}`} x1={px(s.x1)} y1={py(s.y1)} x2={px(s.x2)} y2={py(s.y2)} stroke={s.couleur} strokeWidth="1.8" strokeDasharray={s.pointille === false ? undefined : "4 4"} />
          ))}
          {points.map((p, i) =>
            p.forme === "carre" ? (
              <rect key={`p${i}`} x={px(p.x) - (p.taille ?? 5.5)} y={py(p.y) - (p.taille ?? 5.5)} width={2 * (p.taille ?? 5.5)} height={2 * (p.taille ?? 5.5)} fill={p.couleur} stroke="#fff" strokeWidth="1.5" />
            ) : (
              <circle key={`p${i}`} cx={px(p.x)} cy={py(p.y)} r={p.taille ?? 6} fill={p.couleur} stroke="#fff" strokeWidth="1.5" />
            ),
          )}
        </g>
        {droites.filter((d) => d.libelle).map((d, i) => (
          <text
            key={`td${i}`}
            x={d.type === "v" ? Math.min(gauche + W - 4, px(d.v) + 6) : gauche + W - 4}
            y={d.type === "v" ? haut + 16 : Math.max(haut + 12, Math.min(haut + H - 4, py(d.v) - 6))}
            textAnchor={d.type === "v" ? "start" : "end"}
            fontSize="13"
            fontWeight="700"
            fill={d.couleur}
            stroke="#fff"
            strokeWidth="3"
            paintOrder="stroke"
          >
            {d.libelle}
          </text>
        ))}
        {segments.filter((s) => s.libelle).map((s, i) => (
          <text key={`ts${i}`} x={bornePx(px((s.x1 + s.x2) / 2), gauche + 4, gauche + W - 4)} y={bornePx(py((s.y1 + s.y2) / 2) - 5, haut + 12, haut + H - 4)} textAnchor="middle" fontSize="12" fontWeight="700" fill={s.couleur} stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {s.libelle}
          </text>
        ))}
        {points.filter((p) => p.libelle).map((p, i) => {
          const x = px(p.x) + (p.dx ?? 9);
          const y = py(p.y) + (p.dy ?? -9);
          if (x < gauche || x > gauche + W + 8 || y < haut - 4 || y > haut + H + 4) return null;
          return (
            <text key={`tp${i}`} x={bornePx(x, gauche + 2, gauche + W - 2)} y={bornePx(y, haut + 12, haut + H - 3)} fontSize="13" fontWeight="700" fill={p.couleur} stroke="#fff" strokeWidth="3" paintOrder="stroke" textAnchor={x > gauche + W - 70 ? "end" : "start"}>
              {p.libelle}
            </text>
          );
        })}
        {courbes.filter((c) => c.libelle).map((c, i) => (
          <text key={`tc${i}`} x={gauche + W - 6} y={haut + 16 + i * 16} textAnchor="end" fontSize="13" fontWeight="700" fill={c.couleur} stroke="#fff" strokeWidth="3" paintOrder="stroke">
            {c.libelle}
          </text>
        ))}
        <text x={gauche + W} y={Math.min(hauteur - bas - 5, Math.max(haut + 12, axeX - 6))} textAnchor="end" fontSize="12" fontWeight="700" fill="#334155" stroke="#fff" strokeWidth="3" paintOrder="stroke">x</text>
        <text x={Math.min(gauche + W - 10, Math.max(gauche + 8, axeY + 8))} y={haut + 26} fontSize="12" fontWeight="700" fill="#334155" stroke="#fff" strokeWidth="3" paintOrder="stroke">y</text>
      </svg>
    </div>
  );
}

// --- Tableaux de variations / de signes -------------------------------------------------------------------------

export function TableauVariations({
  points,
  signes,
  valeurs,
  etiquetteSigne = "f'(x)",
  etiquetteValeurs = "f(x)",
  actif,
  legende,
}: {
  /** Points du tableau (TeX), bornes comprises. */
  points: string[];
  /** Signe de la ligne de signes sur chaque intervalle. */
  signes: Array<"+" | "-">;
  /** Valeurs de f (TeX) aux points ; absent : tableau de signes seul. */
  valeurs?: string[];
  etiquetteSigne?: string;
  etiquetteValeurs?: string;
  /** Intervalle mis en évidence (indice). */
  actif?: number;
  legende: string;
}) {
  const k = points.length;
  const cellule = (i: number) => `px-2 py-1.5 text-center align-middle ${actif === i ? "bg-amber-50" : ""}`;
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
      <table className="w-full min-w-[18rem] border-collapse text-sm">
        <caption className="sr-only">{legende}</caption>
        <tbody>
          <tr className="border-b border-fh-sable bg-fh-accent text-fh-bleu">
            <th scope="row" className="border-r border-fh-sable px-3 py-2 text-left"><Tex expr="x" /></th>
            {points.map((p, i) => (
              <Fragment2 key={i}>
                <td className="px-2 py-2 text-center"><Tex expr={p} /></td>
                {i < k - 1 && <td className="px-2 py-2" />}
              </Fragment2>
            ))}
          </tr>
          <tr className="border-b border-fh-sable/60">
            <th scope="row" className="border-r border-fh-sable px-3 py-2 text-left"><Tex expr={etiquetteSigne} /></th>
            {points.map((_, i) => (
              <Fragment2 key={i}>
                <td className="px-2 py-1.5 text-center font-semibold">{i > 0 && i < k - 1 && signes[i - 1] !== signes[i] ? "0" : ""}</td>
                {i < k - 1 && (
                  <td className={cellule(i)}>
                    <span className={`text-lg font-bold ${signes[i] === "+" ? "text-emerald-700" : "text-rose-700"}`} aria-label={signes[i] === "+" ? "positif" : "négatif"}>{signes[i] === "+" ? "+" : "−"}</span>
                  </td>
                )}
              </Fragment2>
            ))}
          </tr>
          {valeurs && (
            <tr>
              <th scope="row" className="border-r border-fh-sable px-3 py-3 text-left"><Tex expr={etiquetteValeurs} /></th>
              {points.map((_, i) => (
                <Fragment2 key={i}>
                  <td className="px-2 py-3 text-center"><Tex expr={valeurs[i]} /></td>
                  {i < k - 1 && (
                    <td className={cellule(i) + " text-xl"}>
                      <span className={signes[i] === "+" ? "text-emerald-700" : "text-rose-700"} aria-label={signes[i] === "+" ? "croissante" : "décroissante"}>{signes[i] === "+" ? "↗" : "↘"}</span>
                    </td>
                  )}
                </Fragment2>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Fragment2({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

// --- Observation / démontré ---------------------------------------------------------------------------------------

/** Distingue ce que l'on observe sur un graphique ou un tableau de ce qui est démontré. */
export function ObsDemo({ observation, demontre }: { observation: ReactNode; demontre: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2">
      <div className="min-w-0 rounded-xl border border-amber-300 bg-amber-50 p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-amber-900">Ce qu&apos;on observe (graphique, tableau)</p>
        <div className="mt-1 text-sm text-fh-ardoise">{observation}</div>
        <p className="mt-1 text-xs italic text-amber-800">Une observation suggère ; elle ne démontre rien.</p>
      </div>
      <div className="min-w-0 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-900">Ce qui est démontré</p>
        <div className="mt-1 text-sm text-fh-ardoise">{demontre}</div>
      </div>
    </div>
  );
}

/**
 * Conteneur défilant pour formules en bloc : `w-0 min-w-full` empêche une formule longue d'élargir toute la page (un conteneur
 * overflow-x-auto seul garde la largeur minimale de son contenu).
 */
export function Defile({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`w-0 min-w-full overflow-x-auto ${className}`}>{children}</div>;
}

/** Carte d'information (étiquette + contenu). */
export function Carte({ titre, children, ton = "border-fh-sable bg-white" }: { titre: ReactNode; children: ReactNode; ton?: string }) {
  return (
    <div className={`min-w-0 rounded-xl border p-3 ${ton}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">{titre}</p>
      <Defile className="mt-1 text-sm text-fh-ardoise">{children}</Defile>
    </div>
  );
}

/** Vérificateur numérique (tolérance 1e-6 en relatif, arrondi à 3 décimales accepté si `arrondi`). */
export function verifNb(attendu: number, ok: ReactNode, aide: ReactNode, arrondi = false): (texte: string) => Resultat {
  return (texte) => {
    const x = lireNombre(texte);
    if (x === null) return { ok: false, message: "Réponse illisible : écris un nombre, une fraction (1/4) ou un décimal (0,25)." };
    const tol = arrondi ? 0.0051 : 1e-9 * Math.max(1, Math.abs(attendu));
    return Math.abs(x - attendu) <= tol ? { ok: true, message: ok } : { ok: false, message: aide };
  };
}
