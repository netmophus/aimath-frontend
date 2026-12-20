/**
 * Logique pure de l'expérience « Comparateur d'algorithmes » (aucun React) : trois méthodes de calcul du PGCD
 * de deux entiers a, b de 1 à 1 000 000.
 *  1. recherche exhaustive : on teste d = min(a, b), min − 1, …, 1 jusqu'au premier diviseur commun ;
 *  2. soustractions successives : on remplace le plus grand par la différence jusqu'à égalité ;
 *  3. algorithme d'Euclide : divisions successives.
 * Les nombres d'itérations des méthodes 1 et 2 sont calculés par des formules exactes (jamais en exécutant
 * la boucle littérale, qui peut faire un million de tours) ; les tests les confrontent à la force brute.
 * Le nombre d'itérations n'est PAS un temps d'exécution.
 */

import { creerAlea } from "./alea";
import { pgcdNb } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const VAL_MAX = 1_000_000;
/** Au plus CAP_LIGNES lignes d'étapes sont détaillées ; au-delà, seules les BORD premières et BORD dernières le sont. */
export const CAP_LIGNES = 200;
export const BORD = 5;
/** Nombre maximal d'étapes de la « course » (une étape regroupe plusieurs itérations si besoin). */
export const FRAMES_MAX = 60;

export type LectureVal = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit un entier de 1 à VAL_MAX ; refuse proprement le vide, 0, les négatifs, les décimaux et les trop grands. */
export function lireVal(texte: string): LectureVal {
  const l = lireReponseEntierLarge(texte);
  if (!l.ok) return l;
  if (l.valeur < 1) return { ok: false, erreur: "Choisis un entier naturel non nul (1 au minimum)." };
  if (l.valeur > VAL_MAX) return { ok: false, erreur: `Trop grand : au plus ${VAL_MAX.toLocaleString("fr-FR")} (au-delà, les méthodes lentes ne pourraient plus être détaillées).` };
  return l;
}

function lireReponseEntierLarge(texte: string): LectureVal {
  const t = texte.replace(/[\s  ]/g, "").replace(/−/g, "-");
  if (/^[+-]?\d{8,}$/.test(t)) return t.startsWith("-") ? { ok: true, valeur: -1 } : { ok: true, valeur: VAL_MAX + 1 };
  const l = lireReponseEntier(t);
  return l.ok ? { ok: true, valeur: l.valeur } : { ok: false, erreur: l.erreur };
}

export type Methode = "exhaustive" | "soustractions" | "euclide";
export const METHODES: readonly Methode[] = ["exhaustive", "soustractions", "euclide"];
export const NOM_METHODE: Record<Methode, string> = {
  exhaustive: "Recherche exhaustive",
  soustractions: "Soustractions successives",
  euclide: "Algorithme d'Euclide",
};

// --- Nombres d'itérations (formules exactes) ----------------------------------------------------------------

/** Divisions successives d'Euclide sur (max, min) : x = y·q + r. */
export interface Division {
  x: number;
  y: number;
  q: number;
  r: number;
}

export function divisionsEuclide(a: number, b: number): Division[] {
  let x = Math.max(a, b);
  let y = Math.min(a, b);
  const res: Division[] = [];
  while (y !== 0) {
    const q = Math.floor(x / y);
    const r = x - q * y;
    res.push({ x, y, q, r });
    x = y;
    y = r;
  }
  return res;
}

export const iterEuclide = (a: number, b: number): number => divisionsEuclide(a, b).length;

/** Méthode 1 : on teste min, min − 1, …, PGCD : min − PGCD + 1 tests. */
export const iterExhaustive = (a: number, b: number): number => Math.min(a, b) - pgcdNb(a, b) + 1;

/** Méthode 2 : somme des quotients d'Euclide, moins 1 (la dernière division, exacte, de quotient q, ne coûte que q − 1 soustractions). */
export function iterSoustractions(a: number, b: number): number {
  if (a === b) return 0;
  let s = 0;
  for (const d of divisionsEuclide(a, b)) s += d.q;
  return s - 1;
}

export const iterations = (m: Methode, a: number, b: number): number => (m === "exhaustive" ? iterExhaustive(a, b) : m === "soustractions" ? iterSoustractions(a, b) : iterEuclide(a, b));

// --- Exécutions littérales (pour les tests, petites valeurs seulement) -----------------------------------------

export function litteralExhaustive(a: number, b: number): { iter: number; resultat: number } {
  let iter = 0;
  for (let d = Math.min(a, b); d >= 1; d--) {
    iter++;
    if (a % d === 0 && b % d === 0) return { iter, resultat: d };
  }
  return { iter, resultat: 1 };
}

export function litteralSoustractions(a: number, b: number): { iter: number; resultat: number } {
  let iter = 0;
  while (a !== b) {
    if (a > b) a -= b;
    else b -= a;
    iter++;
  }
  return { iter, resultat: a };
}

export function litteralEuclide(a: number, b: number): { iter: number; resultat: number } {
  let x = Math.max(a, b);
  let y = Math.min(a, b);
  let iter = 0;
  while (y !== 0) {
    [x, y] = [y, x % y];
    iter++;
  }
  return { iter, resultat: x };
}

/** Borne de Lamé : au plus 5 × (nombre de chiffres décimaux du plus petit) divisions. */
export const borneLame = (a: number, b: number): number => 5 * String(Math.min(a, b)).length;

// --- État de la méthode 2 après k soustractions (calcul par blocs, sans boucle de k tours) -----------------------

export function etatSoustraction(a: number, b: number, k: number): [number, number] {
  let restant = k;
  while (restant > 0 && a !== b) {
    const grand = Math.max(a, b);
    const petit = Math.min(a, b);
    const q = Math.floor(grand / petit);
    const r = grand - q * petit;
    const nb = r === 0 ? q - 1 : q;
    const prise = Math.min(restant, nb);
    const nouveau = grand - prise * petit;
    if (a > b) a = nouveau;
    else b = nouveau;
    restant -= prise;
    if (prise < nb) break;
  }
  return [a, b];
}

// --- Lignes d'étapes ---------------------------------------------------------------------------------------

export interface Ligne {
  i: number;
  texte: string;
}

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ");

/** Texte de l'itération i (de 1 à total) de la méthode m. */
export function ligneEtape(m: Methode, a: number, b: number, i: number, divs?: Division[]): string {
  if (m === "exhaustive") {
    const d = Math.min(a, b) - i + 1;
    const ra = a % d;
    const rb = b % d;
    if (ra === 0 && rb === 0) return `d = ${fmt(d)} : ${fmt(a)} = ${fmt(d)} × ${fmt(a / d)} et ${fmt(b)} = ${fmt(d)} × ${fmt(b / d)} → diviseur commun, on s'arrête`;
    return ra !== 0 ? `d = ${fmt(d)} : ${fmt(a)} a pour reste ${fmt(ra)} → ne convient pas` : `d = ${fmt(d)} : ${fmt(b)} a pour reste ${fmt(rb)} → ne convient pas`;
  }
  if (m === "soustractions") {
    const [x, y] = etatSoustraction(a, b, i - 1);
    const [x2, y2] = etatSoustraction(a, b, i);
    return `a = ${fmt(x)}, b = ${fmt(y)} → ${fmt(x2)}, ${fmt(y2)}`;
  }
  const dv = (divs ?? divisionsEuclide(a, b))[i - 1];
  return `${fmt(dv.x)} = ${fmt(dv.y)} × ${fmt(dv.q)} + ${fmt(dv.r)} → ${fmt(dv.y)}, ${fmt(dv.r)}`;
}

export interface Visibles {
  tete: Ligne[];
  queue: Ligne[];
  /** Nombre d'étapes non détaillées entre la tête et la queue (0 si tout est affiché). */
  masquees: number;
  tronque: boolean;
}

/** Lignes à afficher quand `fait` itérations ont été effectuées sur `total` ; matérialise au plus 2 × BORD ou CAP_LIGNES lignes. */
export function lignesVisibles(m: Methode, a: number, b: number, total: number, fait: number): Visibles {
  const divs = m === "euclide" ? divisionsEuclide(a, b) : undefined;
  const l = (i: number): Ligne => ({ i, texte: ligneEtape(m, a, b, i, divs) });
  const f = Math.min(fait, total);
  if (total <= CAP_LIGNES) {
    const tete: Ligne[] = [];
    for (let i = 1; i <= f; i++) tete.push(l(i));
    return { tete, queue: [], masquees: 0, tronque: false };
  }
  const tete: Ligne[] = [];
  for (let i = 1; i <= Math.min(f, BORD); i++) tete.push(l(i));
  const queue: Ligne[] = [];
  for (let i = total - BORD + 1; i <= f; i++) queue.push(l(i));
  return { tete, queue, masquees: total - 2 * BORD, tronque: true };
}

// --- Analyse complète et course -----------------------------------------------------------------------------

export interface Piste {
  methode: Methode;
  total: number;
}

export interface Analyse {
  a: number;
  b: number;
  pgcd: number;
  pistes: Piste[];
  maxTotal: number;
}

export function analyse(a: number, b: number): Analyse {
  const pistes = METHODES.map((methode) => ({ methode, total: iterations(methode, a, b) }));
  return { a, b, pgcd: pgcdNb(a, b), pistes, maxTotal: Math.max(...pistes.map((p) => p.total)) };
}

/** Nombre d'itérations regroupées dans une étape de la course (1 si le total maximal tient en FRAMES_MAX étapes). */
export const pasCourse = (maxTotal: number): number => Math.max(1, Math.ceil(maxTotal / FRAMES_MAX));
/** Nombre d'étapes de la course : l'étape 0 est le départ. */
export const nbEtapesCourse = (maxTotal: number): number => Math.ceil(maxTotal / pasCourse(maxTotal)) + 1;
/** Itérations effectuées par une méthode à l'étape k : min(k × pas, total). */
export const faitA = (k: number, pas: number, total: number): number => Math.min(k * pas, total);

/** Fraction de barre (0 à 1) : échelle linéaire ou logarithmique, relative au plus grand total. */
export function fractionBarre(n: number, maxTotal: number, log: boolean): number {
  if (n <= 0 || maxTotal <= 0) return 0;
  const f = log ? Math.log(1 + n) / Math.log(1 + maxTotal) : n / maxTotal;
  return Math.min(1, Math.max(0.015, f));
}

/** Méthodes ayant le plus petit nombre d'itérations. */
export function plusRapides(an: Analyse): Methode[] {
  const mn = Math.min(...an.pistes.map((p) => p.total));
  return an.pistes.filter((p) => p.total === mn).map((p) => p.methode);
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetComp {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_COMP: readonly PresetComp[] = [
  { id: "c48-18", libelle: "(48 ; 18)", a: 48, b: 18 },
  { id: "c1071-462", libelle: "(1 071 ; 462)", a: 1071, b: 462 },
  { id: "c10000-9999", libelle: "(10 000 ; 9 999)", a: 10000, b: 9999 },
  { id: "c987-610", libelle: "(987 ; 610) Fibonacci", a: 987, b: 610 },
  { id: "c7-7", libelle: "(7 ; 7) égalité", a: 7, b: 7 },
  { id: "c123456789-6", libelle: "(123 456 789 ; 6) trop grand", a: 123456789, b: 6 },
];

export function presetComp(id: string | undefined): PresetComp {
  return EXEMPLES_COMP.find((e) => e.id === id) ?? EXEMPLES_COMP[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreComp = "euclide" | "rapide" | "soustractions" | "exhaustive";

export interface DefiComp {
  niveau: 1 | 2 | 3;
  genre: GenreComp;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
}

export function genererDefiComp(graine: number): DefiComp {
  const al = creerAlea(graine);
  const niveau = ((((Math.floor(graine) - 1) % 3) + 3) % 3 + 1) as 1 | 2 | 3;
  if (niveau === 1) {
    const a = al.entier(30, 99);
    let b = al.entier(10, a - 1);
    while (b === a) b = al.entier(10, a - 1);
    return {
      niveau,
      genre: "euclide",
      type: "nombre",
      a,
      b,
      enonce: `Niveau 1 : combien de divisions l'algorithme d'Euclide effectue-t-il pour $(${a}\\ ;\\ ${b})$ (la dernière division, de reste $0$, comprise) ?`,
      indice: `Divise ${a} par ${b}, puis ${b} par le reste, et ainsi de suite jusqu'à obtenir un reste nul ; compte les divisions.`,
    };
  }
  if (niveau === 2) {
    // Un grand écart (b petit) ou deux voisins : le plus rapide est unique.
    for (let essai = 0; essai < 50; essai++) {
      const voisins = al.entier(0, 1) === 0;
      const n = al.entier(500, 20000);
      const a = voisins ? n + 1 : n;
      const b = voisins ? n : al.entier(2, 9);
      const an = analyse(a, b);
      if (plusRapides(an).length === 1) {
        return {
          niveau,
          genre: "rapide",
          type: "choix",
          a,
          b,
          choix: METHODES.map((m) => NOM_METHODE[m]),
          enonce: `Niveau 2 : pour $(${a}\\ ;\\ ${b})$, quelle méthode fait le moins d'itérations ?`,
          indice: "Compte les itérations de chaque méthode : min(a, b) − PGCD + 1 pour la recherche exhaustive, la somme des quotients d'Euclide moins 1 pour les soustractions.",
        };
      }
    }
    return { niveau, genre: "rapide", type: "choix", a: 10000, b: 9999, choix: METHODES.map((m) => NOM_METHODE[m]), enonce: "Niveau 2 : pour $(10000\\ ;\\ 9999)$, quelle méthode fait le moins d'itérations ?", indice: "Compare les trois compteurs." };
  }
  const soustr = al.entier(0, 1) === 0;
  const a = al.entier(200, 5000);
  const b = al.entier(20, a - 1);
  return soustr
    ? {
        niveau,
        genre: "soustractions",
        type: "nombre",
        a,
        b,
        enonce: `Niveau 3 : combien de soustractions la méthode des soustractions successives effectue-t-elle pour $(${a}\\ ;\\ ${b})$ ?`,
        indice: "Écris les divisions d'Euclide et additionne les quotients ; retire 1 au total, car la dernière division exacte, de quotient q, ne coûte que q − 1 soustractions.",
      }
    : {
        niveau,
        genre: "exhaustive",
        type: "nombre",
        a,
        b,
        enonce: `Niveau 3 : combien de valeurs de $d$ la recherche exhaustive teste-t-elle pour $(${a}\\ ;\\ ${b})$, en partant de $d=\\min(a,b)$ ?`,
        indice: "Calcule le PGCD par Euclide : le nombre de tests est min(a, b) − PGCD + 1.",
      };
}

export function bonneReponseComp(d: DefiComp): number | string {
  if (d.genre === "euclide") return iterEuclide(d.a, d.b);
  if (d.genre === "soustractions") return iterSoustractions(d.a, d.b);
  if (d.genre === "exhaustive") return iterExhaustive(d.a, d.b);
  return NOM_METHODE[plusRapides(analyse(d.a, d.b))[0]];
}

export function verifierDefiComp(d: DefiComp, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const bonne = bonneReponseComp(d);
  const an = analyse(d.a, d.b);
  const detail = an.pistes.map((p) => `${NOM_METHODE[p.methode]} : ${fmt(p.total)}`).join(" ; ");
  if (d.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === bonne, explication: `Itérations pour (${fmt(d.a)} ; ${fmt(d.b)}) — ${detail}. La plus rapide : ${bonne}.` };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === bonne, explication: `Pour (${fmt(d.a)} ; ${fmt(d.b)}) : ${detail}. Réponse attendue : ${fmt(bonne as number)}.` };
}
