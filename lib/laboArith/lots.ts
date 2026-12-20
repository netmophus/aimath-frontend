/**
 * Logique pure de l'expérience « Partage en lots identiques » (aucun React).
 * Deux ou trois quantités entières (0 à 360 objets par catégorie) sont réparties en n lots identiques :
 * le partage est « sans reste » quand n divise TOUTES les quantités, donc quand n divise leur PGCD.
 * Le nombre maximal de lots identiques sans reste est le PGCD des quantités.
 */

import { creerAlea } from "./alea";
import { lireBorne, pgcdNb } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const Q_MAX = 360;
export const N_MAX = 360;
/** Nombre maximal de lots réellement dessinés (les autres sont identiques et simplement comptés). */
export const LOTS_AFFICHES_MAX = 12;
/** Nombre maximal d'étapes de la distribution : au-delà, plusieurs tours complets sont regroupés par étape. */
export const ETAPES_MAX = 60;

export type FormeObjet = "carre" | "rond" | "losange";

export interface CategorieLots {
  singulier: string;
  pluriel: string;
  forme: FormeObjet;
}

export interface ScenarioLots {
  id: string;
  libelle: string;
  contexte: string;
  categories: readonly CategorieLots[];
}

export const SCENARIOS_LOTS: readonly ScenarioLots[] = [
  {
    id: "ecole",
    libelle: "Fournitures scolaires",
    contexte: "l'école de Maradi",
    categories: [
      { singulier: "cahier", pluriel: "cahiers", forme: "carre" },
      { singulier: "stylo", pluriel: "stylos", forme: "rond" },
      { singulier: "crayon", pluriel: "crayons", forme: "losange" },
    ],
  },
  {
    id: "champ",
    libelle: "Sacs de récolte",
    contexte: "le marché de Niamey",
    categories: [
      { singulier: "sac de mil", pluriel: "sacs de mil", forme: "carre" },
      { singulier: "sac de niébé", pluriel: "sacs de niébé", forme: "rond" },
      { singulier: "sac d'arachides", pluriel: "sacs d'arachides", forme: "losange" },
    ],
  },
];

export function scenarioLots(id: string | undefined): ScenarioLots {
  return SCENARIOS_LOTS.find((s) => s.id === id) ?? SCENARIOS_LOTS[0];
}

// --- Lecture ------------------------------------------------------------------------------------------------

export type LectureQuantite = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit une quantité entière de 0 à 360 (espaces et « − » tolérés). */
export function lireQuantite(texte: string, max = Q_MAX): LectureQuantite {
  const l = lireBorne(texte, max);
  const hors = `Choisis un entier entre 0 et ${max}.`;
  if (!l.ok) return l.erreur.startsWith("Choisis un entier entre") ? { ok: false, erreur: hors } : l;
  if (l.valeur < 0) return { ok: false, erreur: hors };
  return { ok: true, valeur: l.valeur };
}

/** Ramène un nombre quelconque dans [min, max] (entier). */
export function borner(x: number, min: number, max: number): number {
  if (!Number.isFinite(x)) return min;
  return Math.min(max, Math.max(min, Math.round(x)));
}

// --- Arithmétique du partage -------------------------------------------------------------------------------

/** PGCD d'une liste de quantités (0 si toutes sont nulles ; le PGCD de 0 et x vaut x). */
export function pgcdListe(q: readonly number[]): number {
  return q.reduce((g, x) => pgcdNb(g, x), 0);
}

export interface AnalyseLots {
  q: number[];
  n: number;
  /** Objets par lot et par catégorie (division entière). */
  parts: number[];
  /** Objets restants par catégorie. */
  restes: number[];
  sansReste: boolean;
  pgcd: number;
  /** Plus grand nombre de lots sans reste, ou null si toutes les quantités sont nulles (aucun maximum). */
  maxLots: number | null;
  /** Vrai si au moins une quantité vaut 0. */
  contientZero: boolean;
  toutesNulles: boolean;
}

export function analyseLots(q: readonly number[], nLots: number): AnalyseLots {
  const n = Math.max(1, Math.floor(nLots));
  const parts = q.map((x) => Math.floor(x / n));
  const restes = q.map((x, i) => x - n * parts[i]);
  const pgcd = pgcdListe(q);
  return {
    q: [...q],
    n,
    parts,
    restes,
    sansReste: restes.every((r) => r === 0),
    pgcd,
    maxLots: pgcd === 0 ? null : pgcd,
    contientZero: q.some((x) => x === 0),
    toutesNulles: q.every((x) => x === 0),
  };
}

/** Nombres de lots n (de 1 au PGCD) qui partagent toutes les quantités sans reste, dans l'ordre croissant. */
export function nombresDeLotsPossibles(q: readonly number[]): number[] {
  const g = pgcdListe(q);
  const r: number[] = [];
  for (let n = 1; n <= g; n++) if (g % n === 0) r.push(n);
  return r;
}

/** Contenu d'un lot quand on forme le maximum de lots identiques (quantités ÷ PGCD). */
export function contenuLotMaximal(q: readonly number[]): number[] {
  const g = pgcdListe(q);
  return g === 0 ? q.map(() => 0) : q.map((x) => x / g);
}

// --- Distribution tour par tour ---------------------------------------------------------------------------

/** Nombre de tours complets regroupés dans une étape (1 tant que la distribution tient en 60 étapes). */
export function toursParEtape(q: readonly number[], nLots: number): number {
  const { parts } = analyseLots(q, nLots);
  return Math.max(1, Math.ceil(Math.max(0, ...parts) / ETAPES_MAX));
}

/** Nombre d'étapes : l'étape 0 (rien distribué) puis une étape par groupe de tours complets. */
export function nbEtapesDistribution(q: readonly number[], nLots: number): number {
  const { parts } = analyseLots(q, nLots);
  return 1 + Math.ceil(Math.max(0, ...parts) / toursParEtape(q, nLots));
}

export interface EtatDistribution {
  etape: number;
  nbEtapes: number;
  /** Tours complets effectués (un tour : un objet de chaque catégorie donné à chaque lot). */
  tours: number;
  /** Objets reçus par chaque lot, par catégorie. */
  parLot: number[];
  /** Objets pas encore distribués, par catégorie. */
  reserve: number[];
  fini: boolean;
}

export function etatDistribution(q: readonly number[], nLots: number, etape: number): EtatDistribution {
  const a = analyseLots(q, nLots);
  const nbEtapes = nbEtapesDistribution(q, a.n);
  const s = borner(etape, 0, nbEtapes - 1);
  const maxPart = Math.max(0, ...a.parts);
  const tours = Math.min(s * toursParEtape(q, a.n), maxPart);
  const parLot = a.parts.map((p) => Math.min(tours, p));
  const reserve = a.q.map((x, i) => x - a.n * parLot[i]);
  return { etape: s, nbEtapes, tours, parLot, reserve, fini: s === nbEtapes - 1 };
}

const liste = (cats: readonly CategorieLots[], v: readonly number[]) => v.map((x, i) => `${x} ${x > 1 ? cats[i].pluriel : cats[i].singulier}`).join(", ");

/** Phrase décrivant l'étape courante (les noms sont ceux des catégories utilisées). */
export function texteEtapeDistribution(q: readonly number[], nLots: number, etape: number, cats: readonly CategorieLots[]): string {
  const e = etatDistribution(q, nLots, etape);
  const n = Math.max(1, Math.floor(nLots));
  const noms = cats.slice(0, q.length);
  if (e.fini) {
    const reste = e.reserve.reduce((s, x) => s + x, 0);
    return reste === 0
      ? `Fin : les ${n} lots sont identiques et il ne reste rien. Chaque lot contient ${liste(noms, e.parLot)}.`
      : `Fin : on ne peut plus donner un objet à chacun des ${n} lots. Chaque lot contient ${liste(noms, e.parLot)} ; il reste ${liste(noms, e.reserve)}.`;
  }
  if (e.tours === 0) return `Départ : tout est en réserve (${liste(noms, e.reserve)}). À chaque tour, chaque lot reçoit un objet de chaque catégorie.`;
  return `Après ${e.tours} tour${e.tours > 1 ? "s" : ""}, chaque lot contient ${liste(noms, e.parLot)} ; il reste ${liste(noms, e.reserve)} en réserve.`;
}

// --- Plan de dessin (échelle, tailles) -------------------------------------------------------------------

export const LARGEUR_FIGURE = 340;
const MARGE = 4;
const ECART = 6;
const ENTETE_LOT = 16;
const ECHELLES = [1, 2, 3, 5, 10, 20, 30, 50, 100, 200];
const PITCHS = [20, 16, 13, 10, 8, 7];
const HAUT_LOTS_MAX = 380;
const HAUT_RESERVE_MAX = 240;

export interface PlanLots {
  /** Un objet dessiné représente `k` unités (1 = chaque objet est dessiné). */
  k: number;
  pitch: number;
  nbAff: number;
  parLigne: number;
  lotW: number;
  lotCols: number;
  lotH: number;
  hautLots: number;
  stockCols: number;
}

const objetsDessines = (x: number, k: number) => (x <= 0 ? 0 : Math.ceil(x / k));

function hauteurLot(dp: readonly number[], cols: number, pitch: number): number {
  let h = ENTETE_LOT + 4;
  let vide = true;
  for (const d of dp)
    if (d > 0) {
      vide = false;
      h += Math.ceil(d / cols) * pitch + 2;
    }
  if (vide) h += pitch;
  return h + 4;
}

/** Hauteur de la zone « réserve / restes » pour des quantités données. */
export function hauteurReserve(stock: readonly number[], k: number, pitch: number, stockCols: number): number {
  let h = 22;
  let vide = true;
  for (const s of stock) {
    const d = objetsDessines(s, k);
    if (d > 0) {
      vide = false;
      h += Math.ceil(d / stockCols) * pitch + 2;
    }
  }
  if (vide) h += 18;
  return h + 4;
}

/** Choisit la plus petite échelle k (1 = tout dessiner) et la plus grande taille d'objet tenant dans la figure. */
export function planDessin(q: readonly number[], nLots: number): PlanLots {
  const a = analyseLots(q, nLots);
  const nbAff = Math.min(a.n, LOTS_AFFICHES_MAX);
  let dernier: PlanLots | null = null;
  for (const k of ECHELLES) {
    const dp = a.parts.map((x) => objetsDessines(x, k));
    for (const pitch of PITCHS) {
      const stockCols = Math.max(1, Math.floor((LARGEUR_FIGURE - 2 * MARGE) / pitch));
      let meilleur: PlanLots | null = null;
      for (let cpl = Math.min(nbAff, 6); cpl >= 1; cpl--) {
        const lotW = (LARGEUR_FIGURE - 2 * MARGE - (cpl - 1) * ECART) / cpl;
        const lotCols = Math.floor((lotW - 8) / pitch);
        if (lotCols < 1) continue;
        const lotH = hauteurLot(dp, lotCols, pitch);
        const rangees = Math.ceil(nbAff / cpl);
        const hautLots = rangees * lotH + (rangees - 1) * ECART;
        const plan: PlanLots = { k, pitch, nbAff, parLigne: cpl, lotW, lotCols, lotH, hautLots, stockCols };
        if (!meilleur || hautLots < meilleur.hautLots) meilleur = plan;
      }
      if (!meilleur) continue;
      dernier = meilleur;
      if (meilleur.hautLots <= HAUT_LOTS_MAX && hauteurReserve(a.q, k, pitch, stockCols) <= HAUT_RESERVE_MAX) return meilleur;
    }
  }
  return (
    dernier ?? { k: 200, pitch: 7, nbAff, parLigne: 1, lotW: LARGEUR_FIGURE - 2 * MARGE, lotCols: 40, lotH: 40, hautLots: 40 * nbAff, stockCols: 40 }
  );
}

export { objetsDessines, MARGE as MARGE_FIGURE, ECART as ECART_FIGURE, ENTETE_LOT as ENTETE_LOT_FIGURE };

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetLots {
  id: string;
  libelle: string;
  scenario: string;
  q: number[];
  n: number;
}

export const EXEMPLES_LOTS: readonly PresetLots[] = [
  { id: "l252-180", libelle: "252 et 180", scenario: "ecole", q: [252, 180, 60], n: 7 },
  { id: "l48-72-120", libelle: "48, 72 et 120 (3 catégories)", scenario: "champ", q: [48, 72, 120], n: 10 },
  { id: "l17-19", libelle: "17 et 19 (un seul lot)", scenario: "ecole", q: [17, 19, 12], n: 2 },
  { id: "l36-36", libelle: "36 et 36", scenario: "champ", q: [36, 36, 36], n: 6 },
  { id: "l0-90", libelle: "Une quantité 0 (0 et 90)", scenario: "ecole", q: [0, 90, 40], n: 7 },
];

/** Nombre de catégories d'un exemple : 3 pour l'exemple à trois quantités, 2 sinon. */
export function nbCategoriesExemple(id: string): 2 | 3 {
  return id === "l48-72-120" ? 3 : 2;
}

export function presetLots(id: string | undefined): PresetLots {
  return EXEMPLES_LOTS.find((e) => e.id === id) ?? EXEMPLES_LOTS[0];
}

// --- Défis --------------------------------------------------------------------------------------------------

export type GenreLots = "possible" | "maximum" | "contenu";

export interface DefiLots {
  niveau: 1 | 2 | 3;
  genre: GenreLots;
  type: "nombre" | "choix";
  scenario: string;
  q: number[];
  n: number;
  cat: number;
  enonce: string;
  choix?: string[];
  indice: string;
}

const descr = (sc: ScenarioLots, q: readonly number[]) => q.map((x, i) => `${x} ${x > 1 ? sc.categories[i].pluriel : sc.categories[i].singulier}`).join(", ");

/** Défi reproductible ; niveau = (graine − 1) % 3 + 1 : 1 = un nombre de lots est-il possible ? 2 = maximum (2 quantités) ; 3 = maximum puis contenu d'un lot (3 quantités). */
export function genererDefiLots(graine: number): DefiLots {
  const al = creerAlea(graine);
  const niveau = ((((Math.floor(graine) - 1) % 3) + 3) % 3 + 1) as 1 | 2 | 3;
  const sc = al.parmi(SCENARIOS_LOTS);
  if (niveau === 1) {
    const g = al.entier(2, 6);
    const q = [g * al.entier(2, 9), g * al.entier(2, 9)];
    const oui = al.entier(0, 1) === 1;
    const pool = Array.from({ length: 11 }, (_, i) => i + 2).filter((n) => (q.every((x) => x % n === 0) ? oui : !oui));
    const n = al.parmi(pool.length > 0 ? pool : [g]);
    return {
      niveau,
      genre: "possible",
      type: "choix",
      scenario: sc.id,
      q,
      n,
      cat: 0,
      choix: ["Oui", "Non"],
      enonce: `Niveau 1 : pour ${sc.contexte}, on a ${descr(sc, q)}. Peut-on faire ${n} lots identiques sans aucun reste ?`,
      indice: `Divise chaque quantité par ${n} : il faut que les deux divisions tombent juste (reste 0).`,
    };
  }
  if (niveau === 2) {
    const g = al.entier(3, 12);
    const q = [g * al.entier(2, 25), g * al.entier(2, 25)];
    return {
      niveau,
      genre: "maximum",
      type: "nombre",
      scenario: sc.id,
      q,
      n: 1,
      cat: 0,
      enonce: `Niveau 2 : pour ${sc.contexte}, on a ${descr(sc, q)}. Quel est le plus grand nombre de lots identiques, sans reste ?`,
      indice: "Ce nombre divise les deux quantités à la fois : cherche leur PGCD.",
    };
  }
  const g = al.entier(2, 12);
  const q = [g * al.entier(2, 30), g * al.entier(2, 30), g * al.entier(2, 30)];
  const cat = al.entier(0, 2);
  return {
    niveau,
    genre: "contenu",
    type: "nombre",
    scenario: sc.id,
    q,
    n: 1,
    cat,
    enonce: `Niveau 3 : pour ${sc.contexte}, on a ${descr(sc, q)}. On fait le maximum de lots identiques sans reste. Combien de ${sc.categories[cat].pluriel} y a-t-il dans un lot ?`,
    indice: `Calcule d'abord le PGCD des trois quantités, puis divise ${q[cat]} par ce PGCD.`,
  };
}

/** Réponse attendue, calculée (texte « Oui »/« Non » ou entier). */
export function reponseAttendueLots(d: DefiLots): string {
  const a = analyseLots(d.q, d.n);
  if (d.genre === "possible") return a.sansReste ? "Oui" : "Non";
  if (d.genre === "maximum") return String(a.pgcd);
  return String(a.pgcd === 0 ? 0 : d.q[d.cat] / a.pgcd);
}

export function verifierDefiLots(d: DefiLots, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const a = analyseLots(d.q, d.n);
  const attendu = reponseAttendueLots(d);
  let explication: string;
  if (d.genre === "possible")
    explication = `Restes : ${a.restes.join(" et ")}. ${a.sansReste ? "Ils sont tous nuls : oui, c'est possible." : `Un reste n'est pas nul : non, car ${d.n} ne divise pas le PGCD ${a.pgcd}.`}`;
  else if (d.genre === "maximum") explication = `PGCD(${d.q.join(" ; ")}) = ${a.pgcd} : on peut faire ${a.pgcd} lots identiques au maximum.`;
  else explication = `PGCD(${d.q.join(" ; ")}) = ${a.pgcd}, donc chaque lot contient ${d.q[d.cat]} ÷ ${a.pgcd} = ${attendu}.`;
  if (d.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === attendu, explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === attendu, explication };
}
