/**
 * Logique pure de l'expérience « Optimisation sous contraintes » (aucun React).
 * Deux variables entières x, y ≥ 0 ; contrainte principale px + qy = B (égalité) ou px + qy ⩽ B (inégalité) ;
 * contraintes simples x_min ⩽ x ⩽ x_max, y_min ⩽ y ⩽ y_max, x + y ⩽ n_max ; un critère à optimiser.
 * Bornes : p, q de 1 à 99, B de 1 à 999 : l'énumération reste inférieure à 10^6 couples.
 */

import { creerAlea } from "./alea";
import { lireBorne, pgcdNb } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const P_MAX = 99;
export const B_MAX = 999;
/** Valeur qui signifie « pas de limite » pour x_max, y_max, n_max (aucun couple admissible ne la dépasse). */
export const SANS_LIMITE = 999;
export const G_MAX = 99;
/** Nombre maximal de points dessinés dans le repère. */
export const POINTS_MAX = 1500;
/** Nombre maximal de solutions admissibles gardées pour le tableau trié. */
export const LISTE_MAX = 3000;
const OPTIMAUX_MAX = 200;

export type TypeContrainte = "egal" | "inf";
export type Critere = "maxSomme" | "minSomme" | "minReste" | "maxGain";

export interface ParamsOptim {
  p: number;
  q: number;
  B: number;
  type: TypeContrainte;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  /** Nombre total maximal d'objets x + y. */
  nmax: number;
  critere: Critere;
  g1: number;
  g2: number;
}

export interface Pt {
  x: number;
  y: number;
}

export const CRITERES: ReadonlyArray<{ id: Critere; libelle: string; maximiser: boolean }> = [
  { id: "maxSomme", libelle: "Maximiser x + y (nombre d'objets)", maximiser: true },
  { id: "minSomme", libelle: "Minimiser x + y (nombre de sacs ou de véhicules)", maximiser: false },
  { id: "minReste", libelle: "Minimiser le reste B − px − qy", maximiser: false },
  { id: "maxGain", libelle: "Maximiser le gain g1·x + g2·y", maximiser: true },
];

export const critereMaximise = (c: Critere): boolean => c === "maxSomme" || c === "maxGain";

export const PARAMS_DEFAUT: ParamsOptim = {
  p: 6, q: 4, B: 26, type: "egal", xmin: 0, xmax: SANS_LIMITE, ymin: 0, ymax: SANS_LIMITE, nmax: SANS_LIMITE, critere: "maxSomme", g1: 3, g2: 2,
};

// --- Lecture des champs ------------------------------------------------------------------------------------

export type ChampOptim = "p" | "q" | "B" | "xmin" | "xmax" | "ymin" | "ymax" | "nmax" | "g1" | "g2";
export type TextesOptim = Record<ChampOptim, string>;
export type LectureOptim = { ok: true; valeur: number } | { ok: false; erreur: string };

const INTERVALLES: Record<ChampOptim, { min: number; max: number; nom: string }> = {
  p: { min: 1, max: P_MAX, nom: "p" },
  q: { min: 1, max: P_MAX, nom: "q" },
  B: { min: 1, max: B_MAX, nom: "B" },
  xmin: { min: 0, max: SANS_LIMITE, nom: "x min" },
  xmax: { min: 0, max: SANS_LIMITE, nom: "x max" },
  ymin: { min: 0, max: SANS_LIMITE, nom: "y min" },
  ymax: { min: 0, max: SANS_LIMITE, nom: "y max" },
  nmax: { min: 0, max: SANS_LIMITE, nom: "total max" },
  g1: { min: 0, max: G_MAX, nom: "g1" },
  g2: { min: 0, max: G_MAX, nom: "g2" },
};

export function lireChamp(texte: string, champ: ChampOptim): LectureOptim {
  const { min, max, nom } = INTERVALLES[champ];
  const l = lireBorne(texte, max);
  if (!l.ok || l.valeur < min) return { ok: false, erreur: `${nom} doit être un entier de ${min} à ${max}.` };
  return { ok: true, valeur: l.valeur };
}

export function textesDepuis(P: ParamsOptim): TextesOptim {
  return { p: String(P.p), q: String(P.q), B: String(P.B), xmin: String(P.xmin), xmax: String(P.xmax), ymin: String(P.ymin), ymax: String(P.ymax), nmax: String(P.nmax), g1: String(P.g1), g2: String(P.g2) };
}

/** Lit tous les champs ; une saisie invalide est remplacée (pour le calcul) par la valeur par défaut et signalée. */
export function lireParamsOptim(t: TextesOptim, type: TypeContrainte, critere: Critere): { params: ParamsOptim; lectures: Record<ChampOptim, LectureOptim>; erreurs: string[] } {
  const champs = Object.keys(INTERVALLES) as ChampOptim[];
  const lectures = {} as Record<ChampOptim, LectureOptim>;
  const v = {} as Record<ChampOptim, number>;
  const erreurs: string[] = [];
  for (const c of champs) {
    const l = lireChamp(t[c], c);
    lectures[c] = l;
    if (l.ok) v[c] = l.valeur;
    else {
      v[c] = PARAMS_DEFAUT[c];
      erreurs.push(l.erreur);
    }
  }
  return { params: { p: v.p, q: v.q, B: v.B, type, xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax, nmax: v.nmax, critere, g1: v.g1, g2: v.g2 }, lectures, erreurs };
}

// --- Évaluation d'un point ---------------------------------------------------------------------------------

export interface Contrainte {
  libelle: string;
  ok: boolean;
}

export interface EvaluationPoint {
  x: number;
  y: number;
  total: number;
  reste: number;
  contraintes: Contrainte[];
  violations: string[];
  admissible: boolean;
  valeur: number;
}

export function valeurCritere(P: ParamsOptim, x: number, y: number): number {
  switch (P.critere) {
    case "maxSomme":
    case "minSomme":
      return x + y;
    case "minReste":
      return P.B - P.p * x - P.q * y;
    case "maxGain":
      return P.g1 * x + P.g2 * y;
  }
}

export function evaluerPoint(P: ParamsOptim, x: number, y: number): EvaluationPoint {
  const total = P.p * x + P.q * y;
  const principale: Contrainte =
    P.type === "egal"
      ? { libelle: `${P.p}×${x} + ${P.q}×${y} = ${total}, ${total === P.B ? "égal à" : "différent de"} B = ${P.B}`, ok: total === P.B }
      : { libelle: `${P.p}×${x} + ${P.q}×${y} = ${total}, ${total <= P.B ? "inférieur ou égal à" : "supérieur à"} B = ${P.B}`, ok: total <= P.B };
  const contraintes: Contrainte[] = [
    principale,
    { libelle: `x = ${x} ${x >= P.xmin ? "⩾" : "<"} x min = ${P.xmin}`, ok: x >= P.xmin },
    { libelle: `x = ${x} ${x <= P.xmax ? "⩽" : ">"} x max = ${P.xmax}`, ok: x <= P.xmax },
    { libelle: `y = ${y} ${y >= P.ymin ? "⩾" : "<"} y min = ${P.ymin}`, ok: y >= P.ymin },
    { libelle: `y = ${y} ${y <= P.ymax ? "⩽" : ">"} y max = ${P.ymax}`, ok: y <= P.ymax },
    { libelle: `x + y = ${x + y} ${x + y <= P.nmax ? "⩽" : ">"} total max = ${P.nmax}`, ok: x + y <= P.nmax },
  ];
  const violations = contraintes.filter((c) => !c.ok).map((c) => c.libelle);
  return { x, y, total, reste: P.B - total, contraintes, violations, admissible: violations.length === 0 && x >= 0 && y >= 0, valeur: valeurCritere(P, x, y) };
}

// --- Résolution --------------------------------------------------------------------------------------------

export interface ResolutionOptim {
  /** Bornes du repère : x de 0 à X = ⌊B/p⌋, y de 0 à Y = ⌊B/q⌋. */
  X: number;
  Y: number;
  nbAdmissibles: number;
  /** Valeur optimale du critère (null s'il n'y a aucune solution). */
  optimum: number | null;
  optimaux: Pt[];
  nbOptimaux: number;
  /** Solutions triées (meilleures d'abord) ; limitée aux optimaux si trop nombreuses. */
  liste: Pt[];
  tronque: boolean;
  /** Raison de l'absence de solution (null s'il y en a). */
  raison: string | null;
}

export const rangX = (P: ParamsOptim): number => Math.floor(P.B / P.p);
export const rangY = (P: ParamsOptim): number => Math.floor(P.B / P.q);

function enumerer(P: ParamsOptim, visiter: (x: number, y: number) => void): void {
  const xlo = Math.max(0, P.xmin);
  const xhi = Math.min(P.xmax, rangX(P), P.nmax);
  const ylo0 = Math.max(0, P.ymin);
  for (let x = xlo; x <= xhi; x++) {
    const rest = P.B - P.p * x;
    const yhi = Math.min(P.ymax, P.nmax - x);
    if (P.type === "egal") {
      if (rest % P.q !== 0) continue;
      const y = rest / P.q;
      if (y >= ylo0 && y <= yhi) visiter(x, y);
    } else {
      const hi = Math.min(yhi, Math.floor(rest / P.q));
      for (let y = ylo0; y <= hi; y++) visiter(x, y);
    }
  }
}

const SANS_BORNES = (P: ParamsOptim): ParamsOptim => ({ ...P, xmin: 0, xmax: SANS_LIMITE, ymin: 0, ymax: SANS_LIMITE, nmax: SANS_LIMITE });

export function resoudre(P: ParamsOptim): ResolutionOptim {
  const max = critereMaximise(P.critere);
  const score = (x: number, y: number) => (max ? 1 : -1) * valeurCritere(P, x, y);
  let n = 0;
  let meilleur = -Infinity;
  let optimaux: Pt[] = [];
  let nbOpt = 0;
  let tous: Pt[] | null = [];
  enumerer(P, (x, y) => {
    n++;
    if (tous) {
      if (tous.length < LISTE_MAX) tous.push({ x, y });
      else tous = null;
    }
    const s = score(x, y);
    if (s > meilleur) {
      meilleur = s;
      optimaux = [{ x, y }];
      nbOpt = 1;
    } else if (s === meilleur) {
      nbOpt++;
      if (optimaux.length < OPTIMAUX_MAX) optimaux.push({ x, y });
    }
  });
  const ordre = (a: Pt, b: Pt) => score(b.x, b.y) - score(a.x, a.y) || a.x - b.x;
  const liste = (tous ?? optimaux).slice().sort(ordre);
  return {
    X: rangX(P),
    Y: rangY(P),
    nbAdmissibles: n,
    optimum: n === 0 ? null : (max ? 1 : -1) * meilleur,
    optimaux: optimaux.slice().sort((a, b) => a.x - b.x),
    nbOptimaux: nbOpt,
    liste,
    tronque: tous === null,
    raison: n === 0 ? raisonAucune(P) : null,
  };
}

/** Nombre de couples admissibles (raccourci pour les tests et les défis). */
export const compterAdmissibles = (P: ParamsOptim): number => {
  let n = 0;
  enumerer(P, () => n++);
  return n;
};

export function raisonAucune(P: ParamsOptim): string {
  const g = pgcdNb(P.p, P.q);
  if (P.xmin > P.xmax) return `Les contraintes sont incompatibles : x min = ${P.xmin} est plus grand que x max = ${P.xmax}.`;
  if (P.ymin > P.ymax) return `Les contraintes sont incompatibles : y min = ${P.ymin} est plus grand que y max = ${P.ymax}.`;
  if (P.type === "egal" && P.B % g !== 0)
    return `PGCD(${P.p} ; ${P.q}) = ${g} ne divise pas B = ${P.B} (${P.B} = ${g}×${Math.floor(P.B / g)} + ${P.B % g}) : une combinaison ${P.p}x + ${P.q}y est toujours un multiple de ${g}, donc elle ne peut pas valoir ${P.B}.`;
  if (P.xmin + P.ymin > P.nmax) return `Les contraintes sont incompatibles : x min + y min = ${P.xmin + P.ymin} dépasse le total maximal ${P.nmax}.`;
  const mini = P.p * P.xmin + P.q * P.ymin;
  if (mini > P.B) return `Les quantités minimales coûtent déjà ${P.p}×${P.xmin} + ${P.q}×${P.ymin} = ${mini}, ce qui dépasse B = ${P.B}.`;
  const libre = compterAdmissibles(SANS_BORNES(P));
  if (libre === 0)
    return `PGCD(${P.p} ; ${P.q}) = ${g} divise ${P.B}, donc l'équation a des solutions entières, mais toutes ont x < 0 ou y < 0 : aucune solution avec x, y ⩾ 0.`;
  return `Il existe ${libre} couple${libre > 1 ? "s" : ""} avec x, y ⩾ 0, mais aucun ne respecte toutes les bornes (x, y et total maximal).`;
}

/** Famille des solutions entières x = x0 + k·q/g, y = y0 − k·p/g (égalité, sans les bornes) ; null si aucune solution à coordonnées positives. */
export function familleSolutions(P: ParamsOptim): { x0: number; y0: number; dx: number; dy: number } | null {
  const g = pgcdNb(P.p, P.q);
  const r = resoudre(SANS_BORNES({ ...P, type: "egal" }));
  if (r.nbAdmissibles === 0) return null;
  const premier = r.liste.slice().sort((a, b) => a.x - b.x)[0];
  return { x0: premier.x, y0: premier.y, dx: P.q / g, dy: P.p / g };
}

// --- Fenêtre d'affichage -----------------------------------------------------------------------------------

export interface Fenetre {
  x0: number;
  y0: number;
  wx: number;
  wy: number;
  /** Vrai si le repère complet dépasse POINTS_MAX points et qu'on n'en montre qu'une partie. */
  zoom: boolean;
}

export function fenetre(X: number, Y: number, x0: number, y0: number): Fenetre {
  if ((X + 1) * (Y + 1) <= POINTS_MAX) return { x0: 0, y0: 0, wx: X, wy: Y, zoom: false };
  const wx = Math.min(X, 39);
  const wy = Math.min(Y, Math.floor(POINTS_MAX / (wx + 1)) - 1);
  return { x0: Math.max(0, Math.min(X - wx, Math.round(x0))), y0: Math.max(0, Math.min(Y - wy, Math.round(y0))), wx, wy, zoom: true };
}

// --- Scénarios ---------------------------------------------------------------------------------------------

export type IdScenario = "ecole" | "agri" | "transport";

export interface Scenario {
  id: IdScenario;
  titre: string;
  contexte: string;
  singX: string;
  singY: string;
  pluX: string;
  pluY: string;
  unite: string;
  totalNom: string;
  objets: string;
  gain: string;
}

export const SCENARIOS: readonly Scenario[] = [
  { id: "ecole", titre: "Achats de l'école", contexte: "L'école de Maradi achète des cahiers (x) et des livres (y) avec un budget B, prix en centaines de FCFA.", singX: "cahier", singY: "livre", pluX: "cahiers", pluY: "livres", unite: "centaines de FCFA", totalNom: "Budget B", objets: "articles", gain: "valeur pédagogique" },
  { id: "agri", titre: "Sacs de mil et de niébé", contexte: "Une coopérative de Zinder charge des sacs de mil (x) et de niébé (y) de poids différents dans une charrette de charge B.", singX: "sac de mil", singY: "sac de niébé", pluX: "sacs de mil", pluY: "sacs de niébé", unite: "kg", totalNom: "Charge B", objets: "sacs", gain: "gain de vente (centaines de FCFA)" },
  { id: "transport", titre: "Transport de passagers", contexte: "Une agence de Niamey affrète des minibus (x) et des camionnettes (y) pour transporter exactement B passagers.", singX: "minibus", singY: "camionnette", pluX: "minibus", pluY: "camionnettes", unite: "places", totalNom: "Passagers B", objets: "véhicules", gain: "recette (milliers de FCFA)" },
];

export const scenarioDe = (id: IdScenario): Scenario => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetOptim {
  id: string;
  libelle: string;
  scenario: IdScenario;
  params: ParamsOptim;
}

const mk = (o: Partial<ParamsOptim>): ParamsOptim => ({ ...PARAMS_DEFAUT, ...o });

export const EXEMPLES_OPTIM: readonly PresetOptim[] = [
  { id: "egal-26", libelle: "6x + 4y = 26", scenario: "ecole", params: mk({ p: 6, q: 4, B: 26, type: "egal" }) },
  { id: "inf-26", libelle: "6x + 4y ⩽ 26", scenario: "ecole", params: mk({ p: 6, q: 4, B: 26, type: "inf" }) },
  { id: "sacs-100", libelle: "9x + 4y = 100, ⩽ 20 sacs", scenario: "agri", params: mk({ p: 9, q: 4, B: 100, type: "egal", nmax: 20, critere: "maxGain", g1: 7, g2: 3 }) },
  { id: "veh-134", libelle: "12x + 5y = 134 véhicules", scenario: "transport", params: mk({ p: 12, q: 5, B: 134, type: "egal", critere: "minSomme" }) },
  { id: "impossible", libelle: "6x + 9y = 100 (impossible)", scenario: "agri", params: mk({ p: 6, q: 9, B: 100, type: "egal" }) },
  { id: "ex-aequo", libelle: "7x + 7y = 49 (ex æquo)", scenario: "ecole", params: mk({ p: 7, q: 7, B: 49, type: "egal", critere: "maxSomme" }) },
  { id: "gain-40", libelle: "5x + 3y ⩽ 40, gain", scenario: "ecole", params: mk({ p: 5, q: 3, B: 40, type: "inf", critere: "maxGain", g1: 4, g2: 3, xmax: 5 }) },
  { id: "zoom", libelle: "x + 2y ⩽ 300 (zoom)", scenario: "ecole", params: mk({ p: 1, q: 2, B: 300, type: "inf", critere: "minReste" }) },
];

export function presetOptim(id: string | undefined): PresetOptim {
  return EXEMPLES_OPTIM.find((e) => e.id === id) ?? EXEMPLES_OPTIM[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiOptim = "nbEgal" | "nbIneg" | "valeur";

export interface DefiOptim {
  genre: GenreDefiOptim;
  niveau: 1 | 2 | 3;
  params: ParamsOptim;
  enonce: string;
  indice: string;
}

export function genererDefiOptim(graine: number): DefiOptim {
  const g = Math.floor(graine);
  const niveau = ((((g - 1) % 3) + 3) % 3) + 1;
  const al = creerAlea(g);
  if (niveau === 1) {
    const p = al.entier(2, 9);
    const q = al.entierSauf(2, 9, p);
    const params = mk({ p, q, B: p * al.entier(1, 5) + q * al.entier(1, 5), type: "egal" });
    return {
      genre: "nbEgal", niveau: 1, params,
      enonce: `Niveau 1 : combien de couples d'entiers $(x\\,;\\,y)$ avec $x\\geqslant 0$ et $y\\geqslant 0$ vérifient $${p}x+${q}y=${params.B}$ ?`,
      indice: `Essaie x = 0, 1, 2… tant que ${p}x ne dépasse pas ${params.B}, et regarde si ${params.B} − ${p}x est un multiple de ${q}.`,
    };
  }
  if (niveau === 2) {
    const p = al.entier(3, 9);
    const q = al.entierSauf(3, 9, p);
    const xmax = al.entier(3, 6);
    const params = mk({ p, q, B: al.entier(20, 45), type: "inf", xmax });
    return {
      genre: "nbIneg", niveau: 2, params,
      enonce: `Niveau 2 : l'école dispose d'un budget de $${params.B}$ centaines de FCFA. Un cahier coûte $${p}$ et un livre $${q}$ (en centaines de FCFA), avec au plus $${xmax}$ cahiers. Combien de couples $(x\\,;\\,y)$ d'entiers positifs ou nuls respectent $${p}x+${q}y\\leqslant ${params.B}$ et $x\\leqslant ${xmax}$ ?`,
      indice: `Pour chaque x de 0 à ${Math.min(xmax, Math.floor(params.B / p))}, compte les y de 0 à ⌊(${params.B} − ${p}x)/${q}⌋.`,
    };
  }
  const p = al.entier(5, 12);
  const q = al.entierSauf(3, 9, p);
  const B = p * al.entier(2, 9) + q * al.entier(3, 12);
  const gain = al.suivant() < 0.5;
  const params = gain ? mk({ p, q, B, type: "egal", critere: "maxGain", g1: al.entier(2, 9), g2: al.entier(2, 9) }) : mk({ p, q, B, type: "egal", critere: "minSomme" });
  return {
    genre: "valeur", niveau: 3, params,
    enonce: gain
      ? `Niveau 3 : pour $${p}x+${q}y=${B}$ ($x,y\\geqslant 0$ entiers), quelle est la valeur maximale du gain $${params.g1}x+${params.g2}y$ ?`
      : `Niveau 3 : pour $${p}x+${q}y=${B}$ ($x,y\\geqslant 0$ entiers), quelle est la valeur minimale du nombre de véhicules $x+y$ ?`,
    indice: `Liste d'abord toutes les solutions de l'équation, puis calcule le critère pour chacune.`,
  };
}

export function reponseDefiOptim(d: DefiOptim): number {
  if (d.genre === "valeur") return resoudre(d.params).optimum ?? 0;
  return compterAdmissibles(d.params);
}

export function verifierDefiOptim(d: DefiOptim, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const attendu = reponseDefiOptim(d);
  const r = resoudre(d.params);
  const couples = r.liste.slice(0, 12).map((c) => `(${c.x} ; ${c.y})`).join(", ");
  const explication =
    d.genre === "valeur"
      ? `Solutions : ${couples}. La valeur ${d.params.critere === "maxGain" ? "maximale du gain" : "minimale de x + y"} est ${attendu}, atteinte en ${r.optimaux.map((c) => `(${c.x} ; ${c.y})`).join(", ")}.`
      : `Il y a ${attendu} couple${attendu > 1 ? "s" : ""} admissible${attendu > 1 ? "s" : ""}${attendu > 0 && attendu <= 12 ? ` : ${couples}` : ""}.`;
  return { ok: l.valeur === attendu, explication };
}
