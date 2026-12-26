"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { Bouton } from "@/components/labo-moivre/ui";
import { cadrer, visible, type BornesPlan } from "@/lib/barycentre29/outils";
import { depuisPas, num, q, type Q } from "@/lib/barycentre29/rationnel";
import type { Pt } from "@/lib/barycentre29/moteur";
import { FORMES_POINTS_B29 } from "@/lib/barycentre29/registre";

export type Forme29 = (typeof FORMES_POINTS_B29)[number];

export interface PointPlan29 {
  id: string;
  p: Pt;
  couleur: string;
  /** Nom (et coefficient) affiché près du point : la couleur n'est jamais seule. */
  etiquette: string;
  forme?: Forme29;
  deplacable?: boolean;
  /** Taille du marqueur (le barycentre est plus visible). */
  gros?: boolean;
}

export interface Outils29 {
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Pixels (x, y) d'un point exact. */
  px: (p: Pt) => { x: number; y: number };
  /** « x,y » en pixels, pour les attributs SVG. */
  P: (p: Pt) => string;
  /** Pixels par unité. */
  u: number;
  L: (v: number) => number;
}

const U = 34;
const arrondi = (v: number) => Math.round(v * 100) / 100;

function Marqueur({ forme, x, y, r, couleur }: { forme: Forme29; x: number; y: number; r: number; couleur: string }) {
  const c = { fill: couleur, stroke: "#fff", strokeWidth: 2 } as const;
  switch (forme) {
    case "carre":
      return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} {...c} />;
    case "triangle":
      return <polygon points={`${x},${y - r * 1.25} ${x - r * 1.15},${y + r} ${x + r * 1.15},${y + r}`} {...c} />;
    case "losange":
      return <polygon points={`${x},${y - r * 1.3} ${x + r * 1.3},${y} ${x},${y + r * 1.3} ${x - r * 1.3},${y}`} {...c} />;
    case "croix":
      return <path d={`M${x - r},${y - r} L${x + r},${y + r} M${x - r},${y + r} L${x + r},${y - r}`} stroke={couleur} strokeWidth={4} strokeLinecap="round" fill="none" />;
    case "etoile": {
      const pts = Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 === 0 ? r * 1.5 : r * 0.65;
        return `${arrondi(x + rr * Math.cos(a))},${arrondi(y + rr * Math.sin(a))}`;
      }).join(" ");
      return <polygon points={pts} {...c} />;
    }
    default:
      return <circle cx={x} cy={y} r={r} {...c} />;
  }
}

/**
 * Repère orthonormé SVG du laboratoire : quadrillage, points déplaçables à la souris, au doigt et au clavier (flèches ; Maj = pas × 4).
 * Les déplacements sont ramenés exactement sur la grille `pas` (rationnels exacts). Le cadre se recentre sur demande (bouton affiché
 * automatiquement lorsqu'un point suivi sort de la zone visible). `touch-action: none` n'est posé que sur les poignées : la page défile.
 */
export default function Plan29({
  points,
  suivis,
  onDeplacer,
  pas = q(1, 2),
  etiquette,
  dessous,
  dessus,
  axes = ["x", "y"],
  reinit,
  min = 8,
  largeurMax = "max-w-[34rem]",
  enfant,
}: {
  points: PointPlan29[];
  /** Points qui doivent rester visibles (par défaut : les points affichés). */
  suivis?: Pt[];
  onDeplacer?: (id: string, p: Pt) => void;
  pas?: Q;
  etiquette: string;
  dessous?: (o: Outils29) => ReactNode;
  dessus?: (o: Outils29) => ReactNode;
  axes?: [string, string];
  /** Quand cette valeur change, le cadre est recalculé (changement d'exemple, de réglage de départ). */
  reinit?: string | number;
  min?: number;
  largeurMax?: string;
  enfant?: ReactNode;
}) {
  const suivre = suivis ?? points.map((p) => p.p);
  const [bornes, setBornes] = useState<BornesPlan>(() => cadrer(suivre, 1, min));
  const [actif, setActif] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  // Recalcul du cadre quand `reinit` change : ajustement d'état pendant le rendu (modèle recommandé par React).
  const [reinitPrec, setReinitPrec] = useState(reinit);
  if (reinitPrec !== reinit) {
    setReinitPrec(reinit);
    setBornes(cadrer(suivre, 1, min));
  }

  const { xmin, xmax, ymin, ymax } = bornes;
  const W = (xmax - xmin) * U;
  const H = (ymax - ymin) * U;
  const X = (x: number) => arrondi((x - xmin) * U);
  const Y = (y: number) => arrondi((ymax - y) * U);
  const o: Outils29 = { X, Y, px: (p) => ({ x: X(num(p.x)), y: Y(num(p.y)) }), P: (p) => `${X(num(p.x))},${Y(num(p.y))}`, u: U, L: (v) => arrondi(v * U) };
  const hors = suivre.filter((s) => !visible(s, bornes));

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const bloquer = (ev: TouchEvent) => {
      if ((ev.target as Element | null)?.getAttribute?.("data-poignee") === "1" && ev.cancelable) ev.preventDefault();
    };
    svg.addEventListener("touchstart", bloquer, { passive: false });
    return () => svg.removeEventListener("touchstart", bloquer);
  }, []);

  const g = Math.max(xmax - xmin, ymax - ymin) <= 14 ? 1 : Math.max(xmax - xmin, ymax - ymin) <= 30 ? 2 : 5;
  const xs: number[] = [];
  for (let x = Math.ceil(xmin / g) * g; x <= xmax; x += g) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(ymin / g) * g; y <= ymax; y += g) ys.push(y);
  const axeX = Math.min(Math.max(0, xmin), xmax);
  const axeY = Math.min(Math.max(0, ymin), ymax);

  const borner = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  function depuisEcran(ev: PointerEvent<SVGElement>): Pt | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (r.width === 0) return null;
    const x = xmin + (((ev.clientX - r.left) * W) / r.width) / U;
    const y = ymax - (((ev.clientY - r.top) * H) / r.height) / U;
    return { x: depuisPas(borner(x, xmin, xmax), pas), y: depuisPas(borner(y, ymin, ymax), pas) };
  }
  function clavier(ev: KeyboardEvent<SVGGElement>, pl: PointPlan29) {
    const k = ev.shiftKey ? 4 : 1;
    const d = num(pas) * k;
    const dep: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
    const v = dep[ev.key];
    if (!v) return;
    ev.preventDefault();
    onDeplacer?.(pl.id, { x: depuisPas(borner(num(pl.p.x) + v[0], xmin, xmax), pas), y: depuisPas(borner(num(pl.p.y) + v[1], ymin, ymax), pas) });
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={etiquette} className={`mx-auto block h-auto w-full ${largeurMax} select-none rounded-xl border border-fh-sable bg-white`}>
        {xs.map((x) => <line key={`gx${x}`} x1={X(x)} y1={0} x2={X(x)} y2={H} stroke="#e8edf5" strokeWidth={1} />)}
        {ys.map((y) => <line key={`gy${y}`} x1={0} y1={Y(y)} x2={W} y2={Y(y)} stroke="#e8edf5" strokeWidth={1} />)}
        <line x1={0} y1={Y(axeY)} x2={W} y2={Y(axeY)} stroke="#334155" strokeWidth={1.5} />
        <line x1={X(axeX)} y1={0} x2={X(axeX)} y2={H} stroke="#334155" strokeWidth={1.5} />
        {xs.filter((x) => x !== 0).map((x) => <text key={`tx${x}`} x={X(x)} y={Math.min(H - 3, Y(axeY) + 13)} textAnchor="middle" fontSize={11} fill="#64748b">{x}</text>)}
        {ys.filter((y) => y !== 0).map((y) => <text key={`ty${y}`} x={Math.max(10, X(axeX) - 5)} y={Y(y) + 3.5} textAnchor="end" fontSize={11} fill="#64748b">{y}</text>)}
        <text x={Math.max(10, X(axeX) - 5)} y={Math.min(H - 3, Y(axeY) + 13)} textAnchor="end" fontSize={11} fontWeight={700} fill="#334155">O</text>
        <text x={W - 4} y={Math.max(12, Y(axeY) - 6)} textAnchor="end" fontSize={11} fontWeight={700} fill="#334155">{axes[0]}</text>
        <text x={Math.min(W - 4, X(axeX) + 6)} y={12} fontSize={11} fontWeight={700} fill="#334155">{axes[1]}</text>
        {dessous?.(o)}
        {points.map((pl) => {
          const { x, y } = o.px(pl.p);
          const mobile = !!pl.deplacable && !!onDeplacer;
          const dedans = x >= 0 && x <= W && y >= 0 && y <= H;
          if (!dedans) return null;
          const droite = x > W * 0.62;
          const haut = y < 24;
          return (
            <g
              key={pl.id}
              tabIndex={mobile ? 0 : undefined}
              role={mobile ? "button" : undefined}
              aria-label={mobile ? `${pl.etiquette} : déplacer avec la souris, le doigt ou les flèches du clavier` : undefined}
              onKeyDown={mobile ? (ev) => clavier(ev, pl) : undefined}
              className="outline-none focus-visible:[&>.anneau]:stroke-fh-bleu-vif"
            >
              {mobile && <circle className="anneau" cx={x} cy={y} r={actif === pl.id ? 18 : 15} fill={pl.couleur} fillOpacity={0.12} stroke={pl.couleur} strokeOpacity={0.55} strokeWidth={actif === pl.id ? 2.5 : 1.5} strokeDasharray="3 3" />}
              <Marqueur forme={pl.forme ?? "rond"} x={x} y={y} r={pl.gros ? 8 : 6.5} couleur={pl.couleur} />
              <text x={droite ? x - 11 : x + 11} y={haut ? y + 22 : y - 10} textAnchor={droite ? "end" : undefined} fontSize={13} fontWeight={700} fill={pl.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{pl.etiquette}</text>
              {mobile && (
                <circle
                  cx={x}
                  cy={y}
                  r={24}
                  fill="transparent"
                  data-poignee="1"
                  style={{ touchAction: "none", cursor: actif === pl.id ? "grabbing" : "grab" }}
                  onPointerDown={(ev) => {
                    ev.currentTarget.setPointerCapture(ev.pointerId);
                    setActif(pl.id);
                  }}
                  onPointerMove={(ev) => {
                    if (actif !== pl.id) return;
                    const p = depuisEcran(ev);
                    if (p) onDeplacer?.(pl.id, p);
                  }}
                  onPointerUp={() => setActif(null)}
                  onPointerCancel={() => setActif(null)}
                />
              )}
            </g>
          );
        })}
        {dessus?.(o)}
      </svg>
      {hors.length > 0 && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <span>Un point suivi est hors de la zone visible.</span>
          <Bouton onClick={() => setBornes(cadrer(suivre, 1, min))}>Recentrer la figure</Bouton>
        </div>
      )}
      {enfant}
    </div>
  );
}
