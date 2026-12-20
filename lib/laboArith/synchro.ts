/**
 * Logique pure de l'expérience « Synchronisation et PPCM » (aucun React).
 * Événement 1 : instants 0, p, 2p, … Événement 2 : instants t0, t0 + q, t0 + 2q, … (t0 ≥ 0). Périodes de 1 à 60.
 */

import { creerAlea } from "./alea";
import { lireEntier } from "@/lib/arithmetique";

export const P_MIN = 1;
export const P_MAX = 60;
export const T0_MAX = 59;
export const H_MIN = 12;
export const H_MAX = 360;

export function pgcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : pgcd(b, a % b);
}

export const ppcm = (a: number, b: number): number => (a / pgcd(a, b)) * b;

/** Instants de l'événement 1 dans [0, H]. */
export function instantsP(p: number, H: number): number[] {
  const r: number[] = [];
  for (let t = 0; t <= H; t += p) r.push(t);
  return r;
}

/** Instants de l'événement 2 (départ à t0) dans [0, H]. */
export function instantsQ(q: number, t0: number, H: number): number[] {
  const r: number[] = [];
  for (let t = t0; t <= H; t += q) r.push(t);
  return r;
}

/** La congruence t ≡ 0 (mod p), t ≡ t0 (mod q) a des solutions si et seulement si PGCD(p, q) divise t0. */
export const coincidenceExiste = (p: number, q: number, t0: number): boolean => t0 % pgcd(p, q) === 0;

/** Coïncidences strictement positives dans [0, H], dans l'ordre croissant (l'instant 0 est le départ commun, non compté). */
export function coincidences(p: number, q: number, t0: number, H: number): number[] {
  const r: number[] = [];
  for (let t = p; t <= H; t += p) if (t >= t0 && (t - t0) % q === 0) r.push(t);
  return r;
}

/** Première coïncidence strictement positive, ou null (aucune si PGCD ne divise pas t0). Pour t0 = 0 : PPCM(p, q). */
export function premiereCoincidence(p: number, q: number, t0: number): number | null {
  if (!coincidenceExiste(p, q, t0)) return null;
  for (let t = p; t <= ppcm(p, q) + t0 + p; t += p) if (t >= t0 && (t - t0) % q === 0) return t;
  return null;
}

/** Nombre de coïncidences positives dans [0, H] pour t0 = 0 : ⌊H / PPCM⌋. */
export const nombreCoincidences = (p: number, q: number, H: number): number => Math.floor(H / ppcm(p, q));

export interface Cycle {
  ppcm: number;
  pgcd: number;
  /** Tours de l'événement 1 dans un cycle : PPCM / p = q / PGCD. */
  toursP: number;
  toursQ: number;
}

export function cycle(p: number, q: number): Cycle {
  const d = pgcd(p, q);
  const m = ppcm(p, q);
  return { ppcm: m, pgcd: d, toursP: m / p, toursQ: m / q };
}

/** Instants successifs de lecture : 0, chaque coïncidence, puis la fin de l'horizon si elle n'est pas une coïncidence. */
export function instantsLecture(p: number, q: number, t0: number, H: number): number[] {
  const c = coincidences(p, q, t0, H);
  const r = [0, ...c];
  if (r[r.length - 1] !== H) r.push(H);
  return r;
}

/** Horizon proposé : deux cycles, entre 12 et 360. */
export const horizonConseille = (p: number, q: number): number => Math.min(H_MAX, Math.max(H_MIN, 2 * ppcm(p, q)));

export type Contexte = "bus" | "marches" | "lampes" | "machines";

export const CONTEXTES: Record<Contexte, { libelle: string; unite: string; uniteLongue: string; ev1: string; ev2: string; phrase: (p: number, q: number) => string }> = {
  bus: {
    libelle: "Deux bus",
    unite: "min",
    uniteLongue: "minutes",
    ev1: "Bus de Niamey",
    ev2: "Bus de Dosso",
    phrase: (p, q) => `Un bus part de Niamey toutes les ${p} minutes et un bus part de Dosso toutes les ${q} minutes ; ils partent ensemble à l'instant 0.`,
  },
  marches: {
    libelle: "Deux marchés",
    unite: "j",
    uniteLongue: "jours",
    ev1: "Marché A",
    ev2: "Marché B",
    phrase: (p, q) => `Le marché A a lieu tous les ${p} jours et le marché B tous les ${q} jours ; ils ont lieu ensemble le jour 0.`,
  },
  lampes: {
    libelle: "Deux lampes",
    unite: "s",
    uniteLongue: "secondes",
    ev1: "Lampe 1",
    ev2: "Lampe 2",
    phrase: (p, q) => `Une lampe s'allume toutes les ${p} secondes et une autre toutes les ${q} secondes ; elles s'allument ensemble à l'instant 0.`,
  },
  machines: {
    libelle: "Deux machines",
    unite: "min",
    uniteLongue: "minutes",
    ev1: "Machine A",
    ev2: "Machine B",
    phrase: (p, q) => `Une machine de l'atelier revient à sa position de départ toutes les ${p} minutes et une autre toutes les ${q} minutes ; elles sont à leur position de départ ensemble à l'instant 0.`,
  },
};

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetSynchro {
  id: string;
  libelle: string;
  p: number;
  q: number;
  t0: number;
  contexte: Contexte;
}

export const EXEMPLES_SYNCHRO: readonly PresetSynchro[] = [
  { id: "s46", libelle: "4 et 6", p: 4, q: 6, t0: 0, contexte: "bus" },
  { id: "s57", libelle: "5 et 7 (premiers entre eux)", p: 5, q: 7, t0: 0, contexte: "marches" },
  { id: "s1218", libelle: "12 et 18", p: 12, q: 18, t0: 0, contexte: "lampes" },
  { id: "s824", libelle: "8 et 24", p: 8, q: 24, t0: 0, contexte: "bus" },
  { id: "s610", libelle: "Machines : 6 et 10", p: 6, q: 10, t0: 0, contexte: "machines" },
];

export function presetSynchro(id: string | undefined): PresetSynchro {
  return EXEMPLES_SYNCHRO.find((e) => e.id === id) ?? EXEMPLES_SYNCHRO[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreSynchro = "ppcm" | "compter" | "apres" | "existence";

export interface DefiSynchro {
  genre: GenreSynchro;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreSynchro[] = ["ppcm", "compter", "apres", "existence"];

export function genererDefiSynchro(graine: number): DefiSynchro {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  const p = al.entier(3, 15);
  const q = al.entierSauf(3, 15, p);
  const m = ppcm(p, q);
  const d = pgcd(p, q);
  switch (genre) {
    case "ppcm":
      return {
        genre,
        type: "nombre",
        enonce: `Deux bus partent ensemble à l'instant 0 : l'un toutes les $${p}$ minutes, l'autre toutes les $${q}$ minutes. Au bout de combien de minutes repartent-ils ensemble pour la première fois ?`,
        indice: `C'est le plus petit multiple commun strictement positif de ${p} et ${q}.`,
        attendu: String(m),
        explication: `PGCD(${p}, ${q}) = ${d}, donc PPCM = ${p} × ${q} ÷ ${d} = ${m} minutes.`,
      };
    case "compter": {
      const H = al.entier(2, 9) * m + al.entier(0, m - 1);
      const n = Math.floor(H / m);
      return {
        genre,
        type: "nombre",
        enonce: `Deux lampes s'allument toutes les $${p}$ s et toutes les $${q}$ s, ensemble à l'instant 0. Combien de fois s'allument-elles ensemble entre l'instant 1 et l'instant $${H}$ s compris ?`,
        indice: `Les instants communs sont les multiples de PPCM(${p}, ${q}) = ${m} ; compte ceux qui ne dépassent pas ${H}.`,
        attendu: String(n),
        explication: `PPCM(${p}, ${q}) = ${m}. Les instants communs sont ${m}, ${2 * m}, … : il y en a ⌊${H} ÷ ${m}⌋ = ${n}.`,
      };
    }
    case "apres": {
      const D = al.entier(5, 4 * m);
      const premier = Math.ceil(D / m) * m;
      return {
        genre,
        type: "nombre",
        enonce: `Deux marchés ont lieu tous les $${p}$ jours et tous les $${q}$ jours, ensemble le jour 0. Quel est le premier jour, supérieur ou égal au jour $${D}$, où ils ont lieu le même jour ?`,
        indice: `Les jours communs sont les multiples de ${m} (c'est le PPCM de ${p} et ${q}). Cherche le premier multiple de ${m} qui est ≥ ${D}.`,
        attendu: String(premier),
        explication: `Les jours communs sont les multiples de PPCM(${p}, ${q}) = ${m} : ${m}, ${2 * m}, ${3 * m}, … Le premier qui est ≥ ${D} est ${premier}.`,
      };
    }
    case "existence": {
      const t0 = al.entier(1, 12);
      const oui = t0 % d === 0;
      return {
        genre,
        type: "choix",
        choix: ["Oui", "Non"],
        enonce: `Un événement a lieu aux instants $0, ${p}, ${2 * p}, \\ldots$ et un autre aux instants $${t0}, ${t0 + q}, ${t0 + 2 * q}, \\ldots$ Auront-ils lieu un jour au même instant ?`,
        indice: `Il faut résoudre t ≡ 0 (mod ${p}) et t ≡ ${t0} (mod ${q}) : c'est possible si et seulement si PGCD(${p}, ${q}) divise ${t0}.`,
        attendu: oui ? "Oui" : "Non",
        explication: `PGCD(${p}, ${q}) = ${d}. ${oui ? `${d} divise ${t0} : il existe des instants communs.` : `${d} ne divise pas ${t0} : jamais au même instant (les deux événements ne tombent jamais sur un même instant).`}`,
      };
    }
  }
}

export function verifierDefiSynchro(defi: DefiSynchro, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
