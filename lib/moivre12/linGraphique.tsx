"use client";

import { useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { Tex, Valeur } from "@/components/labo-moivre/ui";
import { composantes, COULEURS_LIN, etapesLin, texExpr, texRegroupementColore, texRat, coefficient, texteAbsences } from "./lin";
import { linearise, evaluerInitial, evaluerLineaire } from "@/lib/moivreEulerSymbolique";
import { texLineaire } from "@/lib/moivreEulerAffichage";
import { texNombre } from "@/lib/complexesTex";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { net } from "./outils";

export interface CourbeLin {
  id: string;
  f: (x: number) => number;
  couleur: string;
  epaisseur: number;
  pointille?: boolean;
  /** Légende en TeX. */
  tex: string;
}

const W = 640;
const H = 300;
const ML = 46;
const MR = 10;
const MT = 12;
const MB = 32;
const N = 240;

function pgcd(a: number, b: number): number {
  return b ? pgcd(b, a % b) : Math.abs(a);
}
/** Étiquette « kπ/d » réduite. */
function etiquettePi(i: number, d: number): string {
  if (i === 0) return "0";
  const g = pgcd(i, d);
  const k = i / g;
  const q = d / g;
  const num = Math.abs(k) === 1 ? "π" : `${Math.abs(k)}π`;
  return `${k < 0 ? "−" : ""}${num}${q === 1 ? "" : `/${q}`}`;
}

/**
 * Graphe de courbes y = f(x) sur [xmin, xmax] avec curseur de lecture : cliquer-glisser (ou flèches gauche/droite) déplace le
 * curseur, des points marquent les valeurs des courbes. `touch-action: pan-y` : le défilement vertical de la page reste possible.
 */
export function GrapheLin({ courbes, xmin, xmax, x, onX, etiquette }: { courbes: CourbeLin[]; xmin: number; xmax: number; x: number; onX?: (x: number) => void; etiquette: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const donnees = useMemo(
    () =>
      courbes.map((c) => {
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= N; i++) {
          const t = xmin + ((xmax - xmin) * i) / N;
          const y = c.f(t);
          pts.push([t, Number.isFinite(y) ? net(y, 1e-12) : 0]);
        }
        return pts;
      }),
    [courbes, xmin, xmax],
  );
  let amp = 0.5;
  for (const pts of donnees) for (const [, y] of pts) amp = Math.max(amp, Math.abs(y));
  const ymax = Math.ceil(amp * 4) / 4 + 0.05;
  const X = (t: number) => ML + ((t - xmin) / (xmax - xmin)) * (W - ML - MR);
  const Y = (y: number) => MT + ((ymax - y) / (2 * ymax)) * (H - MT - MB);
  const larg = (xmax - xmin) / Math.PI;
  const d = larg > 3.5 ? 2 : larg > 1.7 ? 4 : larg > 0.8 ? 8 : larg > 0.4 ? 16 : larg > 0.2 ? 32 : 64;
  const pas = Math.PI / d;
  const ticks: number[] = [];
  for (let i = Math.ceil(xmin / pas - 1e-9); i * pas <= xmax + 1e-9; i++) ticks.push(i);
  const saut = Math.max(1, Math.ceil(ticks.length / 9));
  const pasY = ymax > 2.5 ? 1 : 0.5;
  const ticksY: number[] = [];
  for (let y = -Math.floor(ymax / pasY) * pasY; y <= ymax + 1e-9; y += pasY) ticksY.push(Number(y.toFixed(3)));

  const placer = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !onX || r.width === 0) return;
    const px = ((ev.clientX - r.left) * W) / r.width;
    const t = xmin + ((px - ML) / (W - ML - MR)) * (xmax - xmin);
    onX(Math.min(xmax, Math.max(xmin, t)));
  };
  const clavier = (ev: KeyboardEvent<SVGSVGElement>) => {
    if (!onX) return;
    const dx = (xmax - xmin) / 60;
    if (ev.key === "ArrowLeft") onX(Math.max(xmin, x - dx));
    else if (ev.key === "ArrowRight") onX(Math.min(xmax, x + dx));
    else return;
    ev.preventDefault();
  };
  const dedans = x >= xmin && x <= xmax;
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      role="group"
      aria-label={etiquette}
      tabIndex={onX ? 0 : undefined}
      onKeyDown={clavier}
      onPointerDown={(ev) => {
        if (!onX) return;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        placer(ev);
      }}
      onPointerMove={(ev) => {
        if (onX && ev.buttons > 0) placer(ev);
      }}
      style={{ touchAction: "pan-y" }}
      className="block h-auto w-full select-none rounded-xl border border-fh-sable bg-white outline-none focus-visible:ring-2 focus-visible:ring-fh-bleu-vif"
    >
      {ticks.map((i, j) => (
        <g key={i}>
          <line x1={X(i * pas)} y1={MT} x2={X(i * pas)} y2={H - MB} stroke="#e8edf5" strokeWidth={1} />
          {j % saut === 0 && (
            <text x={X(i * pas)} y={H - 10} textAnchor="middle" fontSize={15} fill="#64748b">
              {etiquettePi(i, d)}
            </text>
          )}
        </g>
      ))}
      {ticksY.map((y) => (
        <g key={y}>
          <line x1={ML} y1={Y(y)} x2={W - MR} y2={Y(y)} stroke="#e8edf5" strokeWidth={1} />
          <text x={ML - 5} y={Y(y) + 5} textAnchor="end" fontSize={15} fill="#64748b">
            {String(y).replace(".", ",").replace("-", "−")}
          </text>
        </g>
      ))}
      <line x1={ML} y1={Y(0)} x2={W - MR} y2={Y(0)} stroke="#334155" strokeWidth={1.4} />
      {courbes.map((c, i) => (
        <polyline
          key={c.id}
          points={donnees[i].map(([t, y]) => `${X(t).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}
          fill="none"
          stroke={c.couleur}
          strokeWidth={c.epaisseur}
          strokeDasharray={c.pointille ? "7 5" : undefined}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {dedans && (
        <g>
          <line x1={X(x)} y1={MT} x2={X(x)} y2={H - MB} stroke="#0f172a" strokeWidth={1.3} strokeDasharray="3 3" />
          {courbes.map((c) => {
            const y = c.f(x);
            return Number.isFinite(y) ? <circle key={c.id} cx={X(x)} cy={Y(net(y, 1e-12))} r={4} fill={c.couleur} stroke="#fff" strokeWidth={1.5} /> : null;
          })}
        </g>
      )}
    </svg>
  );
}

export function LegendeTex({ courbes }: { courbes: CourbeLin[] }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-fh-ardoise">
      {courbes.map((c) => (
        <li key={c.id} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-1 w-5 rounded-full" style={{ background: c.couleur }} />
          <Tex expr={c.tex} />
        </li>
      ))}
    </ul>
  );
}

/** Courbes d'une linéarisation sin^s cos^c : « courbes » (initiale + linéarisée) ou « composantes » (termes séparés + somme). */
export function courbesPour(s: number, c: number, mode: "courbes" | "composantes", etape: number | null): CourbeLin[] {
  const l = linearise(s, c);
  const e = etape ?? 99;
  const out: CourbeLin[] = [];
  if (e >= 1) out.push({ id: "init", f: (x) => evaluerInitial(s, c, x), couleur: "#1f2ca2", epaisseur: 3, pointille: mode === "composantes" || e >= 6, tex: texExpr(s, c) });
  if (mode === "composantes" && e >= 4) {
    composantes(l).forEach((k, i) => out.push({ id: k.id, f: k.f, couleur: COULEURS_LIN[i % COULEURS_LIN.length], epaisseur: 1.6, tex: k.tex }));
  }
  if (e >= 6) out.push({ id: "lin", f: (x) => evaluerLineaire(l, x), couleur: "#d14205", epaisseur: mode === "composantes" ? 2.4 : 2.2, tex: mode === "composantes" ? "\\text{somme des termes}" : "\\text{forme linéarisée}" });
  return out;
}

/** Valeur lue au curseur : expression initiale, forme linéarisée et écart. */
export function LectureCurseur({ s, c, x }: { s: number; c: number; x: number }) {
  const l = linearise(s, c);
  const a = net(evaluerInitial(s, c, x));
  const b = net(evaluerLineaire(l, x));
  return (
    <section aria-label="Lecture au curseur" className="grid min-w-0 gap-2 sm:grid-cols-3">
      <Valeur etiquette="Expression initiale"><Tex expr={`${texNombre(a, 4)}`} /></Valeur>
      <Valeur etiquette="Forme linéarisée"><Tex expr={`${texNombre(b, 4)}`} /></Valeur>
      <Valeur etiquette="Écart (≈ 0)"><Tex expr={`${texNombre(net(a - b, 1e-12), 4)}`} /></Valeur>
    </section>
  );
}

/** Développement dynamique complet de la linéarisation + tableau des coefficients + fréquences absentes. */
export function DeveloppementLin({ s, c, surligne }: { s: number; c: number; surligne: number | null }) {
  const l = linearise(s, c);
  const et = useMemo(() => etapesLin(s, c), [s, c]);
  const sections: Array<{ t: string; f: Array<string | undefined> }> = [
    { t: "Substitution d'Euler", f: [et[0].tex?.[0]] },
    { t: "Développement des binômes", f: et[1].tex ?? [] },
    { t: "Produit et simplification", f: [et[2].tex?.[0]] },
    { t: surligne === null ? "Regroupement des exponentielles opposées" : `Regroupement (fréquence ${surligne} en couleur)`, f: [surligne === null ? et[3].tex?.[0] : texRegroupementColore(l, surligne)] },
    { t: "Terme constant et facteur commun", f: [et[4].tex?.[0]] },
    { t: "Forme linéarisée", f: [et[5].tex?.[0]] },
  ];
  const lignesTable = Array.from({ length: l.degreMax + 1 }, (_, k) => k);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {sections.map((sec) => (
        <div key={sec.t} className="min-w-0 rounded-xl border border-fh-sable bg-white p-3">
          <p className="m-0 mb-1 text-xs font-bold text-fh-ardoise/60">{sec.t}</p>
          {sec.f.map((f, i) => (f ? <Tex key={i} expr={f} bloc /> : null))}
        </div>
      ))}
      <div className="min-w-0 overflow-x-auto rounded-xl border border-fh-sable bg-white p-3">
        <p className="m-0 mb-1 text-xs font-bold text-fh-ardoise/60">Tableau des coefficients</p>
        <table className="w-full border-collapse text-center text-sm">
          <thead>
            <tr className="text-xs text-fh-ardoise/70">
              <th scope="col" className="p-1">Fréquence</th>
              <th scope="col" className="p-1">cos</th>
              <th scope="col" className="p-1">sin</th>
            </tr>
          </thead>
          <tbody>
            {lignesTable.map((k) => (
              <tr key={k} className={k === surligne ? "bg-sky-50" : undefined}>
                <th scope="row" className="p-1 text-fh-bleu">{k === 0 ? "constante" : <Tex expr={`${k}x`} />}</th>
                <td className="p-1"><Tex expr={texRat(coefficient(l, "cos", k))} /></td>
                <td className="p-1">{k === 0 ? "—" : <Tex expr={texRat(coefficient(l, "sin", k))} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-amber-100 bg-amber-50/60 p-3 text-sm text-fh-ardoise">
        <p className="m-0 text-xs font-bold text-fh-bleu">Pourquoi certaines fréquences disparaissent</p>
        <Mixte t={texteAbsences(s, c)} />
      </div>
      <p className="m-0 min-w-0 text-sm text-fh-ardoise"><span className="font-semibold">Résultat : </span><Tex expr={`${texExpr(s, c)} = ${texLineaire(l)}`} /></p>
    </div>
  );
}

/** Choix unique par boutons (cibles de 44 px) : fonction, mode de représentation… */
export function ChoixBoutons<T extends string>({ etiquette, valeur, options, onChange }: { etiquette: string; valeur: T; options: Array<{ id: T; libelle: string }>; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={etiquette} className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={valeur === o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
            valeur === o.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
          }`}
        >
          {o.libelle}
        </button>
      ))}
    </div>
  );
}
