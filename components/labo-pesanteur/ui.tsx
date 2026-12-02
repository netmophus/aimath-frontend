"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode, type RefObject } from "react";
import { IconBookmarkPlus, IconChevronDown, IconDownload, IconPlayerPause, IconPlayerPlay, IconPlayerSkipBack, IconPlayerSkipForward, IconRefresh, IconTrash } from "@tabler/icons-react";

import { fr } from "@/lib/cinematique";
import { Bouton, Curseur, Panneau, ticksNets, type Horloge } from "@/components/labo-cinematique/ui";

export * from "@/components/labo-cinematique/ui";

/** Charte scientifique FAHIMTA : rouge = forces, vert = vitesses, violet = accélérations, bleu = trajectoires et positions,
 * orange = angles, hauteurs et distances, gris = axes et repères. */
export const PZ = {
  force: "#DC2626",
  vitesse: "#16A34A",
  acceleration: "#7C3AED",
  trajectoire: "#2563EB",
  geometrie: "#EA580C",
  axe: "#64748B",
  profond: "#102A66",
} as const;

// --- Nombres ---------------------------------------------------------------------------------------------------------------

/** Nombre à la française, à `d` décimales maximum (zéros inutiles supprimés). */
export function n2(x: number, d = 2): string {
  if (!Number.isFinite(x)) return "—";
  const [entier, dec] = fr(x, d).split(",");
  const groupe = entier.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return Math.abs(x) >= 10000 ? (dec === undefined ? groupe : `${groupe},${dec}`) : fr(x, d);
}

// --- Section repliable (paramètres sur smartphone) -----------------------------------------------------------------------

/** Vrai sur smartphone (< 768 px) ; faux au rendu serveur. */
function useSmartphone(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(max-width: 767px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false,
  );
}

/** Section repliable : ouverte sur ordinateur, repliée par défaut sur smartphone (< 768 px) ; le choix de l'élève prime ensuite. */
export function Repliable({ titre, children }: { titre: string; children: ReactNode }) {
  const smartphone = useSmartphone();
  const [choix, setChoix] = useState<boolean | null>(null);
  const ouvert = choix ?? !smartphone;
  const id = useId();
  return (
    <section aria-label={titre} className="flex min-w-0 flex-col rounded-xl border border-[#dbe7ff] bg-white">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setChoix(!ouvert)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-bold text-[#102A66] sm:px-4"
      >
        {titre}
        <IconChevronDown size={18} aria-hidden="true" className={`transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      <div id={id} hidden={!ouvert} className="flex min-w-0 flex-col gap-3 px-3 pb-3 sm:px-4 sm:pb-4">
        {children}
      </div>
    </section>
  );
}

/** Largeur réelle (px) d'un conteneur, pour dessiner une scène SVG à l'échelle 1:1 (textes de taille constante, y compris sur smartphone). */
export function useLargeur(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setW(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Interrupteur à grande zone tactile. */
export function Case({ etiquette, coche, onChange }: { etiquette: string; coche: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-[#102A66]">
      <input id={id} type="checkbox" checked={coche} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#2563EB]" />
      {etiquette}
    </label>
  );
}

/** Pastille de choix (valeur prédéfinie). */
export function Choix({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`min-h-11 rounded-full border px-3 text-sm font-semibold transition ${actif ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}
    >
      {children}
    </button>
  );
}

// --- Commandes d'animation --------------------------------------------------------------------------------------------------

const VITESSES: Array<{ v: number; libelle: string }> = [
  { v: 0.1, libelle: "Ralenti ×0,1" },
  { v: 0.25, libelle: "Ralenti ×0,25" },
  { v: 0.5, libelle: "Ralenti ×0,5" },
  { v: 1, libelle: "Normal ×1" },
  { v: 2, libelle: "Accéléré ×2" },
  { v: 4, libelle: "Accéléré ×4" },
];

/**
 * Commandes communes aux animations : Lecture / Pause / Reprendre, Pas à pas (arrière et avant), Réinitialiser, vitesse
 * (ralenti, accéléré) et curseur temporel. Le temps vient de `useHorloge` (horloge physique indépendante de la fréquence
 * d'affichage). `pas` : durée d'un pas (s de la grandeur animée).
 */
export function Commandes({
  h,
  duree,
  pas,
  onReinitialiser,
  libelleTemps = "Temps",
  unite = "s",
  decimales = 2,
  vitesses = VITESSES,
}: {
  h: Horloge;
  duree: number;
  pas: number;
  onReinitialiser: () => void;
  libelleTemps?: string;
  unite?: string;
  decimales?: number;
  vitesses?: typeof VITESSES;
}) {
  const idV = useId();
  const fini = h.t >= duree - 1e-9;
  const commence = h.t > 1e-9;
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div role="group" aria-label="Commandes de l'animation" className="flex flex-wrap items-center gap-2">
        {h.enLecture ? (
          <Bouton onClick={h.pause} variante="plein">
            <IconPlayerPause size={18} aria-hidden="true" />
            Pause
          </Bouton>
        ) : (
          <Bouton onClick={h.lecture} variante="plein">
            <IconPlayerPlay size={18} aria-hidden="true" />
            {fini ? "Rejouer" : commence ? "Reprendre" : "Lecture"}
          </Bouton>
        )}
        <Bouton
          onClick={() => {
            h.pause();
            h.setT(Math.max(0, h.t - pas));
          }}
          disabled={!commence}
        >
          <IconPlayerSkipBack size={18} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Pas</span>
          <span className="sr-only">en arrière</span>
        </Bouton>
        <Bouton
          onClick={() => {
            h.pause();
            h.setT(Math.min(duree, h.t + pas));
          }}
          disabled={fini}
        >
          <IconPlayerSkipForward size={18} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Pas</span>
          <span className="sr-only">en avant</span>
        </Bouton>
        <Bouton onClick={onReinitialiser}>
          <IconRefresh size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
        <label htmlFor={idV} className="ml-auto flex items-center gap-2 text-xs font-semibold text-fh-ardoise/80">
          Vitesse
          <select id={idV} value={h.vitesse} onChange={(e) => h.setVitesse(Number(e.target.value))} className="min-h-11 max-w-[11rem] rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
            {vitesses.map((v) => (
              <option key={v.v} value={v.v}>
                {v.libelle}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Curseur
        etiquette={libelleTemps}
        valeur={h.t}
        min={0}
        max={duree}
        pas={Math.max(duree / 1000, 1e-6)}
        onChange={(v) => {
          h.pause();
          h.setT(v);
        }}
        decimales={decimales}
        unite={unite}
      />
      {h.reduit && <p className="text-xs text-fh-ardoise/70">Animations réduites sur cet appareil : la lecture avance par paliers ; utilise le curseur de temps ou le pas à pas.</p>}
    </div>
  );
}

// --- Graphique y = f(x) --------------------------------------------------------------------------------------------------------

export interface SerieXY {
  pts: Array<[number, number]>;
  couleur: string;
  libelle: string;
  pointille?: boolean;
}

export interface MarqueurXY {
  x: number;
  y: number;
  couleur: string;
  libelle?: string;
}

/**
 * Graphique générique y(x) : plusieurs séries, marqueurs mobiles (point de l'expérience en cours), axes gradués, tracé
 * adapté à la largeur disponible (graduations de 13 px réels). `onX` rend le graphique interactif (clic / glissement
 * horizontal choisit l'abscisse). Abscisses et ordonnées toujours finies.
 */
export function GraphiqueXY({
  titre,
  xLabel,
  yLabel,
  series,
  marqueurs = [],
  xmin,
  xmax,
  ymin,
  ymax,
  onX,
  etiquetteAria,
  zeroY = true,
}: {
  titre: string;
  xLabel: string;
  yLabel: string;
  series: SerieXY[];
  marqueurs?: MarqueurXY[];
  xmin?: number;
  xmax?: number;
  ymin?: number;
  ymax?: number;
  onX?: (x: number) => void;
  etiquetteAria?: string;
  zeroY?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [mesure, setMesure] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const maj = (w: number) => setMesure(Math.round(w));
    maj(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => maj(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = mesure > 0 ? Math.min(720, Math.max(236, mesure)) : 520;
  const H = W < 420 ? 220 : 250;
  const FS = 13;
  const ML = 52;
  const MR = 14;
  const MT = 16;
  const MB = 34;
  const tous: Array<[number, number]> = [...series.flatMap((s) => s.pts), ...marqueurs.map((m): [number, number] => [m.x, m.y])].filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
  const x0 = xmin ?? Math.min(0, ...tous.map((p) => p[0]));
  let x1 = xmax ?? Math.max(...tous.map((p) => p[0]), x0 + 1e-9);
  let y0 = ymin ?? (zeroY ? Math.min(0, ...tous.map((p) => p[1])) : Math.min(...tous.map((p) => p[1])));
  let y1 = ymax ?? Math.max(...tous.map((p) => p[1]), y0 + 1e-9);
  if (!(x1 - x0 > 1e-12)) x1 = x0 + 1;
  if (!(y1 - y0 > 1e-12)) y1 = y0 + 1;
  if (ymax === undefined) y1 += (y1 - y0) * 0.08;
  if (ymin === undefined && !zeroY) y0 -= (y1 - y0) * 0.08;
  const X = (x: number) => ML + ((x - x0) / (x1 - x0)) * (W - ML - MR);
  const Y = (y: number) => MT + ((y1 - y) / (y1 - y0)) * (H - MT - MB);
  const tx = ticksNets(x0, x1, W < 420 ? 4 : 6);
  const ty = ticksNets(y0, y1, 4);
  const dec = (t: number[]) => (t.length < 2 ? 1 : Math.abs(t[1] - t[0]) >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(Math.abs(t[1] - t[0])) - 1e-9)));
  const [actif, setActif] = useState(false);
  const depuis = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    if (r.width === 0 || !onX) return;
    const px = ((ev.clientX - r.left) * W) / r.width;
    onX(Math.min(x1, Math.max(x0, x0 + ((px - ML) / (W - ML - MR)) * (x1 - x0))));
  };
  return (
    <figure ref={ref} className="m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="flex flex-wrap items-center gap-x-3 text-xs font-bold text-[#102A66]">
        <span>{titre}</span>
        {series.map((s) => (
          <span key={s.libelle} className="inline-flex items-center gap-1 font-medium" style={{ color: s.couleur }}>
            <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: s.couleur }} />
            {s.libelle}
          </span>
        ))}
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={etiquetteAria ?? `${titre} : ${yLabel} en fonction de ${xLabel}`}
        className="block h-auto w-full select-none rounded-xl border border-[#dbe7ff] bg-white"
        style={{ touchAction: onX ? "pan-y" : undefined, cursor: onX ? "ew-resize" : undefined }}
        onPointerDown={(ev) => {
          if (!onX) return;
          ev.currentTarget.setPointerCapture(ev.pointerId);
          setActif(true);
          depuis(ev);
        }}
        onPointerMove={(ev) => actif && depuis(ev)}
        onPointerUp={() => setActif(false)}
        onPointerCancel={() => setActif(false)}
      >
        {tx.map((x) => (
          <g key={`x${x}`}>
            <line x1={X(x)} y1={MT} x2={X(x)} y2={H - MB} stroke="#e8edf5" />
            <text x={X(x)} y={H - 15} textAnchor="middle" fontSize={FS} fill="#64748b">
              {fr(x, dec(tx))}
            </text>
          </g>
        ))}
        {ty.map((y) => (
          <g key={`y${y}`}>
            <line x1={ML} y1={Y(y)} x2={W - MR} y2={Y(y)} stroke="#e8edf5" />
            <text x={ML - 5} y={Y(y) + 4} textAnchor="end" fontSize={FS} fill="#64748b">
              {fr(y, dec(ty))}
            </text>
          </g>
        ))}
        <line x1={ML} y1={Y(Math.max(y0, Math.min(0, y1)))} x2={W - MR} y2={Y(Math.max(y0, Math.min(0, y1)))} stroke="#334155" strokeWidth={1.4} />
        <line x1={X(Math.max(x0, Math.min(0, x1)))} y1={MT} x2={X(Math.max(x0, Math.min(0, x1)))} y2={H - MB} stroke="#334155" strokeWidth={1.4} />
        <text x={W - MR} y={H - 2} textAnchor="end" fontSize={FS} fontWeight={700} fill="#334155">
          {xLabel}
        </text>
        <text x={ML + 6} y={MT + 2} fontSize={FS} fontWeight={700} fill="#334155">
          {yLabel}
        </text>
        {series.map((s) => (
          <polyline
            key={s.libelle}
            points={s.pts.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)).map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(" ")}
            fill="none"
            stroke={s.couleur}
            strokeWidth={2.6}
            strokeDasharray={s.pointille ? "7 5" : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {marqueurs.map((m, i) => (
          <g key={i}>
            <line x1={X(m.x)} y1={Y(m.y)} x2={X(m.x)} y2={Y(0 < y0 ? y0 : 0)} stroke={m.couleur} strokeWidth={1} strokeDasharray="4 3" opacity={0.6} />
            <circle cx={X(m.x)} cy={Y(m.y)} r={5.5} fill={m.couleur} stroke="#fff" strokeWidth={2} />
            {m.libelle && (
              <text x={Math.min(W - 40, X(m.x) + 8)} y={Math.max(MT + 12, Y(m.y) - 8)} fontSize={FS} fontWeight={700} fill={m.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                {m.libelle}
              </text>
            )}
          </g>
        ))}
      </svg>
    </figure>
  );
}

// --- Tableau de mesures et export CSV -------------------------------------------------------------------------------------

/** Échappement CSV (séparateur « ; » et virgule décimale : s'ouvre directement dans un tableur français). */
export function versCsv(colonnes: string[], lignes: Array<Array<string | number>>): string {
  const cel = (v: string | number) => {
    const s = typeof v === "number" ? String(v).replace(".", ",") : v;
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [colonnes, ...lignes].map((l) => l.map(cel).join(";")).join("\r\n") + "\r\n";
}

type Lignes = Array<Array<string | number>>;
/** Mémoire des mesures partagée par les six expériences (une liste par expérience, clé = nom du fichier CSV). */
export const MemoireMesures = createContext<{ valeurs: Record<string, Lignes>; maj: (f: (v: Record<string, Lignes>) => Record<string, Lignes>) => void } | null>(null);

/** Mesures mémorisées : l'élève relève les grandeurs de l'expérience en cours, les compare, les efface ou les exporte. */
export function Mesures({
  colonnes,
  releve,
  nomFichier,
  aide = "Mémorise la situation affichée pour la comparer à d'autres expériences.",
}: {
  colonnes: string[];
  releve: () => Array<string | number>;
  nomFichier: string;
  aide?: string;
}) {
  const memoire = useContext(MemoireMesures);
  const [locales, setLocales] = useState<Lignes>([]);
  // Dans le laboratoire complet, les mesures survivent au changement d'expérience (mémoire partagée, une liste par expérience).
  const lignes = memoire ? (memoire.valeurs[nomFichier] ?? []) : locales;
  const setLignes = (f: Lignes | ((l: Lignes) => Lignes)) => {
    const calc = (l: Lignes) => (typeof f === "function" ? f(l) : f);
    if (memoire) memoire.maj((v) => ({ ...v, [nomFichier]: calc(v[nomFichier] ?? []) }));
    else setLocales(calc);
  };
  const exporter = () => {
    const blob = new Blob([versCsv(colonnes, lignes)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nomFichier;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  const aff = (v: string | number) => (typeof v === "number" ? n2(v, 4) : v);
  return (
    <Panneau titre="Mesures mémorisées" icone={<IconBookmarkPlus size={16} aria-hidden="true" />}>
      <p className="text-xs text-fh-ardoise/70">{aide}</p>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setLignes((l) => [...l, releve()].slice(-12))}>
          <IconBookmarkPlus size={18} aria-hidden="true" />
          Mémoriser la mesure
        </Bouton>
        <Bouton onClick={() => setLignes([])} disabled={lignes.length === 0}>
          <IconTrash size={18} aria-hidden="true" />
          Effacer
        </Bouton>
        <Bouton onClick={exporter} disabled={lignes.length === 0}>
          <IconDownload size={18} aria-hidden="true" />
          Exporter en CSV
        </Bouton>
      </div>
      {lignes.length === 0 ? (
        <p className="text-sm text-fh-ardoise/70">Aucune mesure mémorisée.</p>
      ) : (
        <div className="max-w-full overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white">
          <table className="w-full min-w-max border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-sky-50 text-left text-[#102A66]">
                <th className="px-2 py-1.5 !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">N°</th>
                {colonnes.map((c) => (
                  <th key={c} className="px-2 py-1.5 font-semibold !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lignes.map((l, i) => (
                <tr key={i} className="border-t border-[#e8edf5]">
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{i + 1}</td>
                  {l.map((v, j) => (
                    <td key={j} className="px-2 py-1 !bg-white !border-[#e8edf5]">
                      {aff(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panneau>
  );
}

// --- Activités pédagogiques ----------------------------------------------------------------------------------------------------

export interface ActiviteDef {
  consigne: ReactNode;
  /** Indice ou réponse attendue, masqué tant que l'élève n'a pas formulé son hypothèse. */
  reponse?: ReactNode;
  /** Bouton « Appliquer » : place les paramètres de l'expérience dans la situation décrite par la consigne. */
  action?: { libelle: string; onClick: () => void };
}

/** Activités : l'élève lit la consigne, formule son hypothèse, manipule, puis affiche la réponse attendue. */
export function Activites({ liste }: { liste: ActiviteDef[] }) {
  return (
    <Panneau titre="Activités" ton="explication">
      <ol className="!m-0 flex !list-none flex-col gap-2 !p-0">
        {liste.map((a, i) => (
          <li key={i} className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-sm text-fh-ardoise">
            <div className="flex gap-2">
              <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-800">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">{a.consigne}</div>
            </div>
            {a.action && (
              <div className="mt-1.5 pl-8">
                <Bouton onClick={a.action.onClick}>{a.action.libelle}</Bouton>
              </div>
            )}
            {a.reponse && (
              <details className="mt-1.5 pl-8">
                <summary className="min-h-8 cursor-pointer text-xs font-semibold text-[#2563EB]">Vérifier ma réponse</summary>
                <div className="mt-1 text-sm text-fh-ardoise">{a.reponse}</div>
              </details>
            )}
          </li>
        ))}
      </ol>
    </Panneau>
  );
}

/** Rappel d'objectif et d'hypothèse à formuler avant de manipuler. */
export function Objectif({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">
      <span className="font-bold text-[#102A66]">Objectif. </span>
      {children}
    </p>
  );
}

/** Mise en page commune d'une expérience : simulation et commandes en pleine largeur (d'abord sur smartphone), puis paramètres et résultats côte à côte dès 768 px ; graphiques et activités en pleine largeur. */
export function MiseEnPage({ simulation, commandes, parametres, resultats, graphiques, bas }: { simulation: ReactNode; commandes?: ReactNode; parametres: ReactNode; resultats: ReactNode; graphiques?: ReactNode; bas?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {simulation}
      {commandes}
      <div className="grid min-w-0 gap-4 md:grid-cols-2 md:items-start">
        {parametres}
        {resultats}
      </div>
      {graphiques}
      {bas}
    </div>
  );
}
