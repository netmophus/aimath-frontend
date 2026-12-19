"use client";

/**
 * Briques de dessin et de saisie partagées par les expériences « Division euclidienne », « Congruences : a, b et n »
 * et « Classes sur le cercle » : paramètre entier (curseur + saisie + boutons ±1), droite graduée à points colorés
 * (jetons animés, arcs, marqueurs) et cercle des classes colorées.
 */

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { LectureEntier } from "@/lib/arithmetique";
import { lireEntierBorne, txt } from "@/lib/laboArith/division";
import { ChampEntier, Palette, useValeurAnimee } from "./commun";

export type FormeMarque = "rond" | "carre" | "losange";

// --- Paramètre entier --------------------------------------------------------------------------------------

/** Entier relatif réglable par curseur, par saisie (« − » ou « - ») ou par les boutons −1 / +1. Usage : `<ParametreEntier etiquette="Nombre a" valeur={a} min={-60} max={60} couleur={Palette.bleu} onChange={setA} />`. */
export function ParametreEntier({ etiquette, valeur, min, max, couleur, onChange }: { etiquette: string; valeur: number; min: number; max: number; couleur: string; onChange: (v: number) => void }) {
  const [tampon, setTampon] = useState<string | null>(null);
  const texte = tampon ?? String(valeur);
  const l = lireEntierBorne(texte, min, max);
  const lecture: LectureEntier = l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l;
  const bouton =
    "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-white text-lg font-bold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif disabled:opacity-40";
  return (
    <div className="min-w-[11rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: couleur }} onBlur={() => setTampon(null)}>
      <ChampEntier
        etiquette={`${etiquette} (de ${txt(min)} à ${txt(max)})`}
        valeur={texte}
        onChange={(t) => {
          setTampon(t);
          const r = lireEntierBorne(t, min, max);
          if (r.ok) onChange(r.valeur);
        }}
        lecture={lecture}
      />
      <div className="flex items-center gap-1.5">
        <button type="button" className={bouton} aria-label={`${etiquette} : retirer 1`} disabled={valeur <= min} onClick={() => { setTampon(null); onChange(Math.max(min, valeur - 1)); }}>
          −
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={Math.min(max, Math.max(min, valeur))}
          aria-label={etiquette}
          onChange={(e) => {
            setTampon(null);
            onChange(Number(e.target.value));
          }}
          className="h-11 min-w-0 flex-1"
          style={{ accentColor: couleur }}
        />
        <button type="button" className={bouton} aria-label={`${etiquette} : ajouter 1`} disabled={valeur >= max} onClick={() => { setTampon(null); onChange(Math.min(max, valeur + 1)); }}>
          +
        </button>
      </div>
    </div>
  );
}

// --- Formes ------------------------------------------------------------------------------------------------

function Forme({ forme, x, y, taille, couleur, creux = false, trait = 3.5 }: { forme: FormeMarque; x: number; y: number; taille: number; couleur: string; creux?: boolean; trait?: number }) {
  const remplissage = creux ? "#ffffff" : couleur;
  if (forme === "carre") return <rect x={x - taille} y={y - taille} width={2 * taille} height={2 * taille} rx={3} fill={remplissage} stroke={couleur} strokeWidth={trait} />;
  if (forme === "losange") return <rect x={x - taille * 0.85} y={y - taille * 0.85} width={taille * 1.7} height={taille * 1.7} rx={2} fill={remplissage} stroke={couleur} strokeWidth={trait} transform={`rotate(45 ${x} ${y})`} />;
  return <circle cx={x} cy={y} r={taille} fill={remplissage} stroke={couleur} strokeWidth={trait} />;
}

// --- Droite graduée à points colorés -----------------------------------------------------------------------

export interface PointDroite {
  couleur: string;
  forme: FormeMarque;
  /** Étiquette de l'entier écrite en couleur et en gras sous la droite. */
  etiquette?: boolean;
  /** Point agrandi (classe mise en avant). */
  grand?: boolean;
}

export interface JetonDroite {
  id: string;
  pos: number;
  couleur: string;
  forme: FormeMarque;
  etiquette: string;
  rang: number;
}

export interface MarqueDroite {
  valeur: number;
  couleur: string;
  forme: FormeMarque;
  etiquette: string;
  rang: number;
}

export interface ArcDroite {
  de: number;
  vers: number;
  couleur: string;
  etiquette?: string;
  rang: number;
}

const M = 28;
const AXE = 150;
const HAUTEUR = 236;
const LARGEUR_MIN = 440;

function Jeton({ j, X }: { j: JetonDroite; X: (v: number) => number }) {
  const p = useValeurAnimee(j.pos, 600);
  const x = X(p);
  const yl = AXE - 52 - j.rang * 20;
  return (
    <g>
      <line x1={x} y1={AXE - 12} x2={x} y2={yl + 6} stroke={j.couleur} strokeWidth={1.5} strokeDasharray="3 3" />
      <Forme forme={j.forme} x={x} y={AXE} taille={j.forme === "carre" ? 11 : 10.5} couleur={j.couleur} creux />
      <text x={x} y={yl} textAnchor="middle" fontSize={14} fontWeight={800} fill={j.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
        {j.etiquette}
      </text>
    </g>
  );
}

export interface PropsDroiteClasses {
  lo: number;
  hi: number;
  n: number;
  point: (v: number) => PointDroite;
  marques?: readonly MarqueDroite[];
  jetons?: readonly JetonDroite[];
  arcs?: readonly ArcDroite[];
  /** Zone des restes [0, n−1] ombrée. */
  bande?: boolean;
  /** Valeur à garder visible (la droite défile dans son conteneur). */
  focus: number;
  /** Écartement minimal entre deux entiers, en unités de dessin. */
  uMin?: number;
  titre: string;
  onClic?: (v: number) => void;
}

/** Droite graduée d'entiers de lo à hi : points colorés par classe, jetons animés, arcs de saut, marqueurs étiquetés. */
export function DroiteClasses({ lo, hi, n, point, marques = [], jetons = [], arcs = [], bande = true, focus, uMin = 20, titre, onClic }: PropsDroiteClasses) {
  const span = Math.max(1, hi - lo);
  const u = Math.max(uMin, (LARGEUR_MIN - 2 * M) / span);
  const W = 2 * M + span * u;
  const X = (v: number) => M + (v - lo) * u;
  const conteneur = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pasEtiq = u >= 24 ? 1 : u >= 12 ? 2 : u >= 6 ? 5 : 10;
  const x0 = X(focus);
  // Sans jetons, arcs ni bande, le haut de la figure est vide : on le rogne.
  const haut0 = jetons.length === 0 && arcs.length === 0 && !bande ? 84 : 0;

  useEffect(() => {
    const c = conteneur.current;
    if (!c || c.scrollWidth <= c.clientWidth) return;
    c.scrollLeft = (x0 / W) * c.scrollWidth - c.clientWidth / 2;
  }, [x0, W]);

  const entiers: number[] = [];
  for (let v = lo; v <= hi; v++) entiers.push(v);
  // Étiquettes obligatoires (entiers colorés) ; les autres graduations s'effacent près d'elles pour ne pas se chevaucher.
  const etiquetes = entiers.filter((v) => point(v).etiquette);
  const ecart = Math.ceil(26 / u);
  const proche = (v: number) => etiquetes.some((w) => w !== v && Math.abs(w - v) < ecart);

  const clic = (ev: MouseEvent<SVGSVGElement>) => {
    if (!onClic) return;
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const xvb = ((ev.clientX - r.left) / r.width) * W;
    onClic(Math.max(lo, Math.min(hi, Math.round(lo + (xvb - M) / u))));
  };

  return (
    <div ref={conteneur} className="max-w-full [contain:inline-size] overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg ref={svg} viewBox={`0 ${haut0} ${W} ${HAUTEUR - haut0}`} style={{ width: `${W}px`, minWidth: "100%", height: "auto", display: "block", cursor: onClic ? "pointer" : undefined }} role="group" aria-label={titre} onClick={clic}>
        {bande && lo <= n - 1 && hi >= 0 && (
          <g>
            <rect x={X(Math.max(lo, 0)) - u / 2} y={22} width={(Math.min(hi, n - 1) - Math.max(lo, 0)) * u + u} height={AXE + 38 - 22} rx={6} fill="#ecfdf5" stroke="#a7f3d0" strokeDasharray="4 3" />
            <text x={X(Math.max(lo, 0)) - u / 2 + 6} y={38} fontSize={12} fontWeight={700} fill={Palette.vert}>
              {`zone des restes [0, ${n - 1}]`}
            </text>
          </g>
        )}
        <line x1={M - 12} y1={AXE} x2={W - M + 12} y2={AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        {entiers.map((v) => {
          const p = point(v);
          const multiple = (((v % n) + n) % n) === 0;
          const montre = p.etiquette || ((v % pasEtiq === 0 || v === lo || v === hi) && !proche(v));
          const rayon = p.grand ? 6.5 : p.couleur === "#cbd5e1" ? 3 : 5;
          return (
            <g key={v}>
              <line x1={X(v)} y1={AXE - (multiple ? 10 : 5)} x2={X(v)} y2={AXE + (multiple ? 10 : 5)} stroke="#475569" strokeWidth={multiple ? 2 : 1} />
              <Forme forme={p.forme} x={X(v)} y={AXE} taille={p.forme === "rond" ? rayon : rayon * 0.9} couleur={p.couleur} trait={1.2} />
              {montre && (
                <text x={X(v)} y={AXE + 27} textAnchor="middle" fontSize={p.etiquette ? 14 : 12} fontWeight={p.etiquette ? 800 : 500} fill={p.etiquette ? p.couleur : "#475569"}>
                  {txt(v)}
                </text>
              )}
            </g>
          );
        })}
        {arcs.map((a, i) => {
          if (a.de === a.vers) return null;
          const x1 = X(a.de);
          const x2 = X(a.vers);
          const y0 = AXE - 14;
          const h = 20 + a.rang * 20;
          const xc = (x1 + x2) / 2;
          const sens = Math.atan2(y0 - (y0 - 2 * h), x2 - xc) * (180 / Math.PI);
          return (
            <g key={i} opacity={0.9}>
              <path d={`M ${x1} ${y0} Q ${xc} ${y0 - 2 * h} ${x2} ${y0}`} fill="none" stroke={a.couleur} strokeWidth={2.4} strokeLinecap="round" />
              <polygon points="0,0 -8,-4 -8,4" fill={a.couleur} transform={`translate(${x2} ${y0}) rotate(${sens})`} />
              {a.etiquette && Math.abs(x2 - x1) >= 26 && (
                <text x={xc} y={y0 - h - 3} textAnchor="middle" fontSize={12} fontWeight={800} fill={a.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {a.etiquette}
                </text>
              )}
            </g>
          );
        })}
        {marques.map((m) => {
          const y = AXE + 52 + m.rang * 20;
          return (
            <g key={m.etiquette}>
              <line x1={X(m.valeur)} y1={AXE + 32} x2={X(m.valeur)} y2={y - 14} stroke={m.couleur} strokeWidth={1.5} strokeDasharray="3 3" />
              <text x={X(m.valeur)} y={y} textAnchor="middle" fontSize={13} fontWeight={800} fill={m.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                {m.etiquette}
              </text>
            </g>
          );
        })}
        {jetons.map((j) => (
          <Jeton key={j.id} j={j} X={X} />
        ))}
      </svg>
    </div>
  );
}

// --- Cercle des classes colorées ---------------------------------------------------------------------------

export interface JetonCercle {
  id: string;
  /** Position non réduite : le jeton tourne vraiment (un tour = n). */
  pos: number;
  couleur: string;
  forme: FormeMarque;
  etiquette: string;
}

export interface ArcCercle {
  de: number;
  delta: number;
  couleur: string;
}

const CX = 180;
const CY = 180;
const R = 104;

const angle = (pos: number, n: number) => -Math.PI / 2 + (2 * Math.PI * pos) / n;

function JetonSurCercle({ j, n }: { j: JetonCercle; n: number }) {
  const p = useValeurAnimee(j.pos, 700);
  const a = angle(p, n);
  const r = R - 34;
  const x = CX + r * Math.cos(a);
  const y = CY + r * Math.sin(a);
  return (
    <g>
      <Forme forme={j.forme} x={x} y={y} taille={11} couleur={j.couleur} creux />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={12} fontWeight={800} fill={j.couleur}>
        {j.etiquette}
      </text>
    </g>
  );
}

export interface PropsCercleColore {
  n: number;
  couleurs: (r: number) => string;
  selection: number | null;
  onChoisir?: (r: number) => void;
  jetons?: readonly JetonCercle[];
  arcs?: readonly ArcCercle[];
  /** Texte placé à l'extérieur de la classe (par exemple les entiers saisis). */
  annotations?: Readonly<Record<number, string>>;
  titre: string;
}

/** Cercle de n classes, chacune de sa couleur et de son numéro ; la classe choisie est cerclée ; des jetons y tournent. */
export function CercleCouleur({ n, couleurs, selection, onChoisir, jetons = [], arcs = [], annotations = {}, titre }: PropsCercleColore) {
  const rp = n > 18 ? 11 : n > 12 ? 13 : 15;
  const noeuds = Array.from({ length: n }, (_, r) => {
    const a = angle(r, n);
    return { r, x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), cos: Math.cos(a), sin: Math.sin(a) };
  });
  return (
    <svg viewBox="0 0 360 360" role="group" aria-label={titre} className="mx-auto block h-auto w-full max-w-[380px]">
      <circle cx={CX} cy={CY} r={R} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={2} />
      <text x={CX} y={CY - 2} textAnchor="middle" fontSize={16} fontWeight={800} fill="#1e2b6a">
        {`modulo ${n}`}
      </text>
      <text x={CX} y={CY + 18} textAnchor="middle" fontSize={12} fill="#64748b">
        {`${n} classes`}
      </text>
      {arcs.map((a, i) => {
        if (a.delta <= 0) return null;
        const rr = R - 18;
        const d = Math.min(a.delta, n - 0.001);
        const a0 = angle(a.de, n);
        const a1 = angle(a.de + d, n);
        const grand = d / n > 0.5 ? 1 : 0;
        const x0 = CX + rr * Math.cos(a0);
        const y0 = CY + rr * Math.sin(a0);
        const x1 = CX + rr * Math.cos(a1);
        const y1 = CY + rr * Math.sin(a1);
        const tangent = (a1 * 180) / Math.PI + 90;
        return (
          <g key={i}>
            <path d={`M ${x0} ${y0} A ${rr} ${rr} 0 ${grand} 1 ${x1} ${y1}`} fill="none" stroke={a.couleur} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
            <polygon points="0,0 -9,-5 -9,5" fill={a.couleur} transform={`translate(${x1} ${y1}) rotate(${tangent})`} />
          </g>
        );
      })}
      {noeuds.map((c) => {
        const actif = selection === c.r;
        const interactif = Boolean(onChoisir);
        const note = annotations[c.r];
        return (
          <g
            key={c.r}
            className="outline-none"
            onClick={interactif ? () => onChoisir?.(c.r) : undefined}
            style={interactif ? { cursor: "pointer" } : undefined}
            role={interactif ? "button" : undefined}
            aria-label={interactif ? `Classe de ${c.r}${actif ? " (sélectionnée)" : ""}` : undefined}
            aria-pressed={interactif ? actif : undefined}
            tabIndex={interactif ? 0 : undefined}
            onKeyDown={
              interactif
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onChoisir?.(c.r);
                    }
                  }
                : undefined
            }
          >
            <circle cx={c.x} cy={c.y} r={Math.max(rp, 18)} fill="transparent" />
            {actif && <circle cx={c.x} cy={c.y} r={rp + 5} fill="none" stroke="#1e2b6a" strokeWidth={3} />}
            <circle cx={c.x} cy={c.y} r={rp} fill={couleurs(c.r)} stroke="#fff" strokeWidth={2} />
            <text x={c.x} y={c.y + 4.5} textAnchor="middle" fontSize={n > 18 ? 11 : 13} fontWeight={800} fill="#fff">
              {c.r}
            </text>
            {note && (
              <text
                x={CX + (R + rp + 12) * c.cos}
                y={CY + (R + rp + 12) * c.sin + 4}
                textAnchor={c.cos > 0.3 ? "start" : c.cos < -0.3 ? "end" : "middle"}
                fontSize={12}
                fontWeight={700}
                fill={couleurs(c.r)}
                stroke="#fff"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {note}
              </text>
            )}
          </g>
        );
      })}
      {jetons.map((j) => (
        <JetonSurCercle key={j.id} j={j} n={n} />
      ))}
    </svg>
  );
}
