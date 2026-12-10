"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { CONSTANTES_ECOLE, CONSTANTES_EXACTES, type Constantes, type DomaineVitesse, type ModeConstantes } from "@/lib/champElectrique";
import { Case, Panneau } from "../labo-pesanteur/ui";

/** Charte : bleu = champ, violet = trajectoire dans le champ, orange = force/accélération, vert = trajectoire extérieure valide,
 * rouge = collision/impossible, gris = plaques et axes. La couleur n'est jamais le seul porteur d'information (étiquettes, styles de trait). */
export const COL = {
  champ: "#2563EB",
  dedans: "#7C3AED",
  force: "#EA580C",
  dehors: "#15803D",
  rouge: "#DC2626",
  gris: "#64748B",
  profond: "#102A66",
} as const;

// --- Constantes : source unique, mode explicite -------------------------------------------------------------------------

export const ContexteConstantes = createContext<{ mode: ModeConstantes; k: Constantes }>({ mode: "exactes", k: CONSTANTES_EXACTES });
export const useConstantes = () => useContext(ContexteConstantes);
export const constantesDuMode = (m: ModeConstantes) => (m === "ecole" ? CONSTANTES_ECOLE : CONSTANTES_EXACTES);

// --- Nombres ---------------------------------------------------------------------------------------------------------------

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };

/** Nombre à la française : décimal ordinaire entre 10⁻³ et 10⁵, sinon notation scientifique (1,87×10⁷). `d` chiffres significatifs. */
export function fmt(x: number, d = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e5) {
    const dec = Math.max(0, d - 1 - Math.floor(Math.log10(a)));
    const [ent, frac] = Number(x.toFixed(Math.min(dec, 8))).toString().split(".");
    const g = ent.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return frac ? `${g},${frac}` : g;
  }
  const exp = Math.floor(Math.log10(a));
  let mant = x / Math.pow(10, exp);
  let e = exp;
  if (Math.abs(Number(mant.toFixed(d - 1))) >= 10) {
    mant /= 10;
    e += 1;
  }
  return `${Number(mant.toFixed(d - 1)).toString().replace(".", ",")}×10${String(e).split("").map((c) => SUP[c] ?? c).join("")}`;
}

/** Même nombre que `fmt`, écrit en LaTeX (espace fine `\,`, virgule décimale `{,}`, puissance de dix) pour une formule KaTeX. */
export function fmtTex(x: number, d = 3): string {
  const INV: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
  return fmt(x, d)
    .replace(",", "{,}")
    .replace(/\u202f/g, "\\,")
    .replace(/×10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/, (_m, sup: string) => "\\times10^{" + sup.split("").map((c) => INV[c]).join("") + "}");
}

/** Préfixe SI adapté à l'ordre de grandeur de `maxAbs` : { k, u } avec valeur affichée = valeur SI × k, unité u. */
export function prefixe(maxAbs: number, unite: string): { k: number; u: string } {
  const a = Math.abs(maxAbs);
  const table: Array<[number, number, string]> = [[1e9, 1e-9, "G"], [1e6, 1e-6, "M"], [1e3, 1e-3, "k"], [1, 1, ""], [1e-3, 1e3, "m"], [1e-6, 1e6, "µ"], [1e-9, 1e9, "n"], [1e-12, 1e12, "p"]];
  if (!(a > 0) || !Number.isFinite(a)) return { k: 1, u: unite };
  for (const [seuil, k, p] of table) if (a >= seuil * 0.999) return { k, u: p + unite };
  return { k: 1e12, u: "p" + unite };
}

// --- Bascules d'affichage -----------------------------------------------------------------------------------------------

export interface Affichage {
  champ: boolean;
  force: boolean;
  vitesse: boolean;
  acceleration: boolean;
  positions: boolean;
  trajectoire: boolean;
  coordonnees: boolean;
  graphiques: boolean;
}

export const AFFICHAGE_DEFAUT: Affichage = { champ: true, force: true, vitesse: true, acceleration: false, positions: true, trajectoire: true, coordonnees: true, graphiques: true };

export function useAffichage(): [Affichage, (cle: keyof Affichage, v: boolean) => void] {
  const [a, setA] = useState<Affichage>(AFFICHAGE_DEFAUT);
  return [a, (cle, v) => setA((o) => ({ ...o, [cle]: v }))];
}

const ETIQ: Array<[keyof Affichage, string]> = [
  ["champ", "Champ E"],
  ["force", "Force"],
  ["vitesse", "Vitesse"],
  ["acceleration", "Accélération"],
  ["positions", "Positions"],
  ["trajectoire", "Trajectoire"],
  ["coordonnees", "Coordonnées"],
  ["graphiques", "Graphiques"],
];

/** Afficher / masquer : seules les bascules pertinentes pour le module sont montrées (toutes celles affichées fonctionnent). */
export function Basculeurs({ a, set, cles }: { a: Affichage; set: (c: keyof Affichage, v: boolean) => void; cles: Array<keyof Affichage> }) {
  return (
    <div role="group" aria-label="Éléments affichés" className="flex flex-wrap gap-x-4">
      {ETIQ.filter(([c]) => cles.includes(c)).map(([c, l]) => (
        <Case key={c} etiquette={l} coche={a[c]} onChange={(v) => set(c, v)} />
      ))}
    </div>
  );
}

// --- Messages ----------------------------------------------------------------------------------------------------------------

export function Alerte({ ton = "info", children }: { ton?: "info" | "avert" | "erreur"; children: ReactNode }) {
  const s = ton === "erreur" ? "border-red-300 bg-red-50 text-red-800" : ton === "avert" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-sky-200 bg-sky-50 text-sky-900";
  return (
    <p role={ton === "erreur" ? "alert" : "status"} className={`m-0 rounded-lg border px-3 py-2 text-sm ${s}`}>
      <span className="font-bold">{ton === "erreur" ? "Impossible · " : ton === "avert" ? "Attention · " : "Info · "}</span>
      {children}
    </p>
  );
}

export function AlerteDomaine({ domaine }: { domaine: DomaineVitesse }) {
  if (domaine === "classique") return null;
  if (domaine === "bloque") return <Alerte ton="erreur">la vitesse atteint ou dépasse celle de la lumière : le modèle de Newton est inapplicable, la simulation est bloquée.</Alerte>;
  return <Alerte ton="avert">v dépasse 0,1 c : le modèle classique devient approximatif (effets relativistes non négligeables).</Alerte>;
}

/** Cadre d'un module : panneau de contrôles / résultats. */
export function Bloc({ titre, children, ton }: { titre: string; children: ReactNode; ton?: "neutre" | "resultat" | "explication" | "alerte" }) {
  return <Panneau titre={titre} ton={ton}>{children}</Panneau>;
}

/** Paramètres d'un scénario chargé par une expérience guidée (clé de remontage incluse). */
export type Preset = Record<string, number | string | boolean | undefined>;
export const num = (p: Preset | undefined, cle: string, defaut: number): number => (typeof p?.[cle] === "number" ? (p[cle] as number) : defaut);
export const str = <T extends string>(p: Preset | undefined, cle: string, defaut: T): T => (typeof p?.[cle] === "string" ? (p[cle] as T) : defaut);

// --- Choix de particule (catalogue + particule personnalisée) -----------------------------------------------------------------

import { catalogue, particule, ChampElectriqueErreur, type IdParticule, type Particule } from "@/lib/champElectrique";
import { Choix, Curseur } from "../labo-pesanteur/ui";

export interface EtatParticule {
  id: IdParticule;
  /** Charge personnalisée en unités de e (signée), masse personnalisée en 10⁻²⁷ kg. */
  qe: number;
  m27: number;
}

export function resoudreParticule(s: EtatParticule, mode: ModeConstantes): { p: Particule | null; erreur: string | null } {
  try {
    const k = constantesDuMode(mode);
    return { p: particule(s.id, mode, s.id === "perso" ? { q: s.qe * k.e, m: s.m27 * 1e-27 } : undefined), erreur: null };
  } catch (e) {
    return { p: null, erreur: e instanceof ChampElectriqueErreur ? e.message : "Particule invalide." };
  }
}

export function SelecteurParticule({ etat, onChange, inclureNeutre = true }: { etat: EtatParticule; onChange: (e: EtatParticule) => void; inclureNeutre?: boolean }) {
  const { mode } = useConstantes();
  const liste = catalogue(mode).filter((p) => inclureNeutre || p.id !== "neutron");
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div role="group" aria-label="Particule" className="flex flex-wrap gap-2">
        {liste.map((p) => (
          <Choix key={p.id} actif={etat.id === p.id} onClick={() => onChange({ ...etat, id: p.id })}>{p.symbole}</Choix>
        ))}
        <Choix actif={etat.id === "perso"} onClick={() => onChange({ ...etat, id: "perso" })}>Autre…</Choix>
      </div>
      {etat.id === "perso" && (
        <div className="flex flex-wrap gap-3">
          <Curseur etiquette="Charge q (en unités de e)" valeur={etat.qe} min={-5} max={5} pas={0.5} decimales={1} onChange={(v) => onChange({ ...etat, qe: v })} />
          <Curseur etiquette="Masse m" valeur={etat.m27} min={0.0001} max={200} pas={0.0001} decimales={4} unite="×10⁻²⁷ kg" onChange={(v) => onChange({ ...etat, m27: v })} />
        </div>
      )}
      {etat.id !== "perso" && catalogue(mode).find((p) => p.id === etat.id)?.approchee && <p className="m-0 text-xs text-fh-ardoise/70">{"Masse d'ion approchée (masse atomique × u, électrons échangés négligés)."}</p>}
    </div>
  );
}

export const etatParticuleInitial = (init: Preset | undefined, defaut: IdParticule = "electron"): EtatParticule => ({
  id: str(init, "part", defaut),
  qe: num(init, "qe", 1),
  m27: num(init, "m27", 1.67262192),
});

/** Curseur logarithmique : la valeur est 10^s, affichée dans l'étiquette. */
export function CurseurLog({ etiquette, valeur, minExp, maxExp, unite, onChange }: { etiquette: string; valeur: number; minExp: number; maxExp: number; unite: string; onChange: (v: number) => void }) {
  const s = Math.log10(Math.max(valeur, 10 ** minExp));
  return <Curseur etiquette={`${etiquette} = ${fmt(valeur)} ${unite}`} valeur={s} min={minExp} max={maxExp} pas={0.01} decimales={2} unite="log₁₀" onChange={(v) => onChange(Math.round(10 ** v / 10 ** Math.floor(v - 2)) * 10 ** Math.floor(v - 2))} />;
}
