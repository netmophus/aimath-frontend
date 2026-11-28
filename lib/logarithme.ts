/**
 * Moteur du Laboratoire du logarithme népérien (Terminale D) : calculs locaux, aucune IA, aucun réseau.
 *
 * Principe de rigueur : les résultats affichés comme « démontrés » (domaines, dérivées, signes, extremums, solutions
 * d'équations) viennent de formules établies ici, jamais d'une lecture de quelques valeurs ; les tests les confrontent
 * ensuite à des balayages numériques. Aucune notion d'exponentielle n'est utilisée : e est le réel tel que ln e = 1,
 * et eᵏ (k entier) est une puissance entière de e, avec ln(eᵏ) = k (propriété ln(aⁿ) = n ln a).
 */

import { pasGraduation } from "./convergence";

export { pasGraduation };

// --- Formats ---------------------------------------------------------------------------------------------------

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
const exposant = (e: number) => String(e).split("").map((c) => SUP[c] ?? c).join("");

function scientifique(v: number, chiffres: number): string {
  const [m, e] = v.toExponential(chiffres).split("e");
  const mant = String(Number(m)).replace(".", ",");
  return `${mant}×10${exposant(Number(e))}`;
}

/** Nombre pour affichage (virgule française, 6 chiffres significatifs, notation scientifique aux extrêmes). */
export function fmtNb(v: number): string {
  if (Number.isNaN(v)) return "indéfini";
  if (v === Infinity) return "+∞";
  if (v === -Infinity) return "-∞";
  if (v === 0 || Object.is(v, -0)) return "0";
  const a = Math.abs(v);
  if (a < 1e-3 || a >= 1e7) return scientifique(v, 3);
  return String(Number(v.toPrecision(6))).replace(".", ",");
}

/** Nombre pour graduation d'axe (plus court). */
export function fmtAxe(v: number): string {
  if (v === 0 || Math.abs(v) < 1e-12) return "0";
  const a = Math.abs(v);
  if (a < 1e-3 || a >= 1e5) return scientifique(v, 0);
  return String(Number(v.toPrecision(4))).replace(".", ",");
}

/** TeX d'un nombre décimal (virgule non séparatrice). */
export function texN(v: number): string {
  if (v === Infinity) return "+\\infty";
  if (v === -Infinity) return "-\\infty";
  return fmtNb(v).replace(",", "{,}").replace(/×10(.+)$/, (_m, e: string) => `\\times10^{${[...e].map((c) => Object.entries(SUP).find(([, s]) => s === c)?.[0] ?? c).join("")}}`);
}

/** Graduations « rondes » dans [min, max]. */
export function graduations(min: number, max: number, cible = 6): number[] {
  const pas = pasGraduation(max - min, cible);
  const out: number[] = [];
  for (let k = Math.ceil(min / pas - 1e-9); k * pas <= max + pas * 1e-9; k++) out.push(Number((k * pas).toPrecision(12)));
  return out;
}

// --- Explorer : ln x --------------------------------------------------------------------------------------------

export const E = Math.E;

export type SigneLn = "negatif" | "nul" | "positif";

/** Signe de ln x pour x > 0 (démontré : ln est strictement croissante et ln 1 = 0). */
export function signeLn(x: number): SigneLn {
  if (Math.abs(x - 1) < 1e-9) return "nul";
  return x < 1 ? "negatif" : "positif";
}

/** Coefficient directeur de la tangente à la courbe de ln au point d'abscisse x > 0 : (ln)′(x) = 1/x. */
export const penteLn = (x: number) => 1 / x;

export interface Tangente {
  pente: number;
  /** Ordonnée à l'origine : f(x0) − f′(x0)·x0. */
  ordonnee: number;
}
export function tangente(x0: number, y0: number, pente: number): Tangente {
  return { pente, ordonnee: y0 - pente * x0 };
}

/** TeX d'un équation de tangente y = m x + p avec valeurs arrondies. */
export function texTangente(t: Tangente): string {
  const m = texN(t.pente);
  const p = t.ordonnee;
  const signe = p < 0 ? "-" : "+";
  return `y=${m}\\,x ${signe} ${texN(Math.abs(p))}`;
}

// --- Propriétés algébriques ------------------------------------------------------------------------------------

export type IdPropriete = "produit" | "quotient" | "inverse" | "puissance" | "racine";
export const IDS_PROPRIETE: readonly IdPropriete[] = ["produit", "quotient", "inverse", "puissance", "racine"];

export interface EvalPropriete {
  valide: boolean;
  /** Raison lisible si la configuration est hors domaine. */
  probleme?: string;
  gauche: number;
  droite: number;
  texGauche: string;
  texDroite: string;
  /** Lignes de calcul détaillé (TeX). */
  etapes: string[];
  /** Les deux membres coïncident à l'arrondi machine près. */
  egal: boolean;
}

export const TITRES_PROPRIETE: Record<IdPropriete, string> = {
  produit: "\\ln(ab)=\\ln a+\\ln b",
  quotient: "\\ln\\dfrac{a}{b}=\\ln a-\\ln b",
  inverse: "\\ln\\dfrac{1}{a}=-\\ln a",
  puissance: "\\ln(a^{n})=n\\ln a",
  racine: "\\ln\\sqrt{a}=\\dfrac12\\ln a",
};

/** Conditions d'existence : a > 0 partout, b > 0 pour produit et quotient, n entier pour la puissance. */
export function conditionsPropriete(id: IdPropriete, a: number, b: number, n: number): string | null {
  if (!(a > 0)) return "a doit être strictement positif.";
  if ((id === "produit" || id === "quotient") && !(b > 0)) return "b doit être strictement positif.";
  if (id === "puissance" && !Number.isInteger(n)) return "n doit être un entier.";
  return null;
}

const L = (v: number) => texN(Number(v.toFixed(4)));

export function evaluerPropriete(id: IdPropriete, a: number, b: number, n: number): EvalPropriete {
  const probleme = conditionsPropriete(id, a, b, n);
  if (probleme) return { valide: false, probleme, gauche: NaN, droite: NaN, texGauche: "", texDroite: "", etapes: [], egal: false };
  const la = Math.log(a);
  const lb = Math.log(b);
  let gauche: number;
  let droite: number;
  let texGauche: string;
  let texDroite: string;
  let etapes: string[];
  const A = texN(a);
  const B = texN(b);
  switch (id) {
    case "produit": {
      gauche = Math.log(a * b);
      droite = la + lb;
      texGauche = `\\ln(${A}\\times${B})`;
      texDroite = `\\ln ${A}+\\ln ${B}`;
      etapes = [
        `\\ln(${A}\\times${B})=\\ln(${texN(a * b)})\\approx${L(gauche)}`,
        `\\ln ${A}+\\ln ${B}\\approx${L(la)}+${L(lb)}=${L(la + lb)}`,
      ];
      break;
    }
    case "quotient": {
      gauche = Math.log(a / b);
      droite = la - lb;
      texGauche = `\\ln\\dfrac{${A}}{${B}}`;
      texDroite = `\\ln ${A}-\\ln ${B}`;
      etapes = [
        `\\ln\\dfrac{${A}}{${B}}=\\ln(${texN(a / b)})\\approx${L(gauche)}`,
        `\\ln ${A}-\\ln ${B}\\approx${L(la)}-(${L(lb)})=${L(la - lb)}`,
      ];
      break;
    }
    case "inverse": {
      gauche = Math.log(1 / a);
      droite = -la;
      texGauche = `\\ln\\dfrac{1}{${A}}`;
      texDroite = `-\\ln ${A}`;
      etapes = [`\\ln\\dfrac{1}{${A}}=\\ln(${texN(1 / a)})\\approx${L(gauche)}`, `-\\ln ${A}\\approx-(${L(la)})=${L(-la)}`];
      break;
    }
    case "puissance": {
      gauche = Math.log(a ** n);
      droite = n * la;
      texGauche = `\\ln(${A}^{${n}})`;
      texDroite = `${n}\\ln ${A}`;
      etapes = [`\\ln(${A}^{${n}})=\\ln(${texN(a ** n)})\\approx${L(gauche)}`, `${n}\\ln ${A}\\approx${n}\\times${L(la)}=${L(n * la)}`];
      break;
    }
    default: {
      gauche = Math.log(Math.sqrt(a));
      droite = la / 2;
      texGauche = `\\ln\\sqrt{${A}}`;
      texDroite = `\\dfrac12\\ln ${A}`;
      etapes = [`\\ln\\sqrt{${A}}=\\ln(${texN(Math.sqrt(a))})\\approx${L(gauche)}`, `\\dfrac12\\ln ${A}\\approx\\dfrac12\\times${L(la)}=${L(la / 2)}`];
    }
  }
  return { valide: true, gauche, droite, texGauche, texDroite, etapes, egal: Math.abs(gauche - droite) < 1e-12 * Math.max(1, Math.abs(gauche)) };
}

export type IdErreur = "somme" | "produit-ln" | "difference" | "quotient-ln" | "puissance-ln";
export const IDS_ERREUR: readonly IdErreur[] = ["somme", "produit-ln", "difference", "quotient-ln", "puissance-ln"];

export interface Erreur {
  id: IdErreur;
  /** Égalité fausse en général. */
  texFausse: string;
  /** Ce qui est vrai. */
  texVraie: string;
  gauche: number;
  droite: number;
  defini: boolean;
  /** Les deux membres de l'égalité fausse coïncident pour ces valeurs (coïncidence, pas une preuve). */
  coincide: boolean;
  texGauche: string;
  texDroite: string;
}

/** Les erreurs classiques évaluées sur (a, b, n) : calcule les deux membres de l'« égalité » fausse. */
export function evaluerErreur(id: IdErreur, a: number, b: number, n: number): Erreur {
  const A = texN(a);
  const B = texN(b);
  const la = a > 0 ? Math.log(a) : NaN;
  const lb = b > 0 ? Math.log(b) : NaN;
  let gauche = NaN;
  let droite = NaN;
  let texFausse = "";
  let texVraie = "";
  let texGauche = "";
  let texDroite = "";
  let defini = a > 0 && b > 0;
  switch (id) {
    case "somme":
      texFausse = "\\ln(a+b)=\\ln a+\\ln b";
      texVraie = "\\ln(ab)=\\ln a+\\ln b";
      gauche = Math.log(a + b);
      droite = la + lb;
      texGauche = `\\ln(${A}+${B})`;
      texDroite = `\\ln ${A}+\\ln ${B}`;
      break;
    case "produit-ln":
      texFausse = "\\ln(a)\\times\\ln(b)=\\ln(a\\times b)";
      texVraie = "\\ln(ab)=\\ln a+\\ln b";
      gauche = la * lb;
      droite = Math.log(a * b);
      texGauche = `\\ln ${A}\\times\\ln ${B}`;
      texDroite = `\\ln(${A}\\times${B})`;
      break;
    case "difference":
      texFausse = "\\ln(a-b)=\\ln a-\\ln b";
      texVraie = "\\ln\\dfrac ab=\\ln a-\\ln b";
      gauche = a - b > 0 ? Math.log(a - b) : NaN;
      droite = la - lb;
      texGauche = `\\ln(${A}-${B})`;
      texDroite = `\\ln ${A}-\\ln ${B}`;
      defini = defini && a - b > 0;
      break;
    case "quotient-ln":
      texFausse = "\\ln\\dfrac ab=\\dfrac{\\ln a}{\\ln b}";
      texVraie = "\\ln\\dfrac ab=\\ln a-\\ln b";
      gauche = Math.log(a / b);
      droite = Math.abs(lb) < 1e-12 ? NaN : la / lb;
      texGauche = `\\ln\\dfrac{${A}}{${B}}`;
      texDroite = `\\dfrac{\\ln ${A}}{\\ln ${B}}`;
      defini = defini && Math.abs(lb) >= 1e-12;
      break;
    default:
      texFausse = "(\\ln a)^{n}=n\\ln a";
      texVraie = "\\ln(a^{n})=n\\ln a";
      gauche = la ** n;
      droite = n * la;
      texGauche = `(\\ln ${A})^{${n}}`;
      texDroite = `${n}\\ln ${A}`;
      defini = a > 0;
  }
  defini = defini && Number.isFinite(gauche) && Number.isFinite(droite);
  const coincide = defini && Math.abs(gauche - droite) < 1e-9 * Math.max(1, Math.abs(gauche));
  return { id, texFausse, texVraie, gauche, droite, defini, coincide, texGauche, texDroite };
}

// --- Limites -------------------------------------------------------------------------------------------------------

export type IdLimite = "ln-zero" | "ln-infini" | "asymptote" | "ln-sur-x" | "x-ln-x" | "croissances-comparees";
export const IDS_LIMITE: readonly IdLimite[] = ["ln-zero", "ln-infini", "asymptote", "ln-sur-x", "x-ln-x", "croissances-comparees"];

export interface LimiteDef {
  id: IdLimite;
  libelle: string;
  /** Limite démontrée, en TeX. */
  texLimite: string;
  /** Fonction étudiée. */
  f: (x: number) => number;
  texF: string;
  /** Valeur limite (±Infinity ou nombre). */
  limite: number;
  /** x → 0⁺ (x = 10^(−t)) ou x → +∞ (x = 10^t). */
  cote: "zero" | "infini";
  tMin: number;
  tMax: number;
  tDefaut: number;
}

export const LIMITES: Record<IdLimite, LimiteDef> = {
  "ln-zero": { id: "ln-zero", libelle: "ln x en 0⁺", texLimite: "\\lim_{x\\to0^{+}}\\ln x=-\\infty", f: Math.log, texF: "\\ln x", limite: -Infinity, cote: "zero", tMin: 0, tMax: 6, tDefaut: 1 },
  "ln-infini": { id: "ln-infini", libelle: "ln x en +∞", texLimite: "\\lim_{x\\to+\\infty}\\ln x=+\\infty", f: Math.log, texF: "\\ln x", limite: Infinity, cote: "infini", tMin: 0, tMax: 6, tDefaut: 1 },
  asymptote: { id: "asymptote", libelle: "Asymptote x = 0", texLimite: "\\lim_{x\\to0^{+}}\\ln x=-\\infty\\ \\Rightarrow\\ x=0\\text{ asymptote verticale}", f: Math.log, texF: "\\ln x", limite: -Infinity, cote: "zero", tMin: -0.6, tMax: 3, tDefaut: 0.5 },
  "ln-sur-x": { id: "ln-sur-x", libelle: "ln x / x en +∞", texLimite: "\\lim_{x\\to+\\infty}\\dfrac{\\ln x}{x}=0", f: (x) => Math.log(x) / x, texF: "\\dfrac{\\ln x}{x}", limite: 0, cote: "infini", tMin: 0, tMax: 6, tDefaut: 1 },
  "x-ln-x": { id: "x-ln-x", libelle: "x ln x en 0⁺", texLimite: "\\lim_{x\\to0^{+}}x\\ln x=0", f: (x) => x * Math.log(x), texF: "x\\ln x", limite: 0, cote: "zero", tMin: 0, tMax: 6, tDefaut: 1 },
  "croissances-comparees": { id: "croissances-comparees", libelle: "Croissances comparées", texLimite: "\\lim_{x\\to+\\infty}\\dfrac{\\ln x}{\\sqrt x}=0", f: (x) => Math.log(x) / Math.sqrt(x), texF: "\\dfrac{\\ln x}{\\sqrt{x}}", limite: 0, cote: "infini", tMin: 0, tMax: 6, tDefaut: 1 },
};

/** Abscisse correspondant au paramètre d'animation t. */
export function xDe(l: LimiteDef, t: number): number {
  return l.cote === "zero" ? 10 ** -t : 10 ** t;
}

export interface Fenetre {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

export type VueLimite = "auto" | "ensemble";

/** Fenêtre graphique (zoom automatique : elle suit x ; « ensemble » : fenêtre fixe de référence). */
export function fenetreLimite(id: IdLimite, x: number, vue: VueLimite): Fenetre {
  switch (id) {
    case "ln-zero":
      if (vue === "ensemble") return { xmin: 0, xmax: 4, ymin: -6, ymax: 3 };
      return { xmin: 0, xmax: 3 * x, ymin: Math.log(x) - 3, ymax: Math.log(3 * x) + 1.5 };
    case "ln-infini":
      if (vue === "ensemble") return { xmin: 0, xmax: 20, ymin: -2, ymax: 4 };
      return { xmin: 0, xmax: 1.25 * x, ymin: -1, ymax: Math.log(1.25 * x) + 1.5 };
    case "asymptote":
      return { xmin: -0.5, xmax: 4, ymin: -9, ymax: 3 };
    case "ln-sur-x":
      if (vue === "ensemble") return { xmin: 0, xmax: 20, ymin: -0.5, ymax: 0.6 };
      return { xmin: 0, xmax: Math.max(6, 1.25 * x), ymin: -0.5, ymax: 0.6 };
    case "x-ln-x": {
      const xm = vue === "ensemble" ? 1.5 : Math.min(1.5, 3 * x);
      let bas = 0;
      let haut = 0;
      for (let k = 1; k <= 400; k++) {
        const v = (xm * k) / 400;
        const y = v * Math.log(v);
        bas = Math.min(bas, y);
        haut = Math.max(haut, y);
      }
      const marge = 0.15 * (haut - bas || 1);
      return { xmin: 0, xmax: xm, ymin: bas - marge, ymax: haut + marge };
    }
    default:
      if (vue === "ensemble") return { xmin: 0, xmax: 30, ymin: -1, ymax: 1 };
      return { xmin: 0, xmax: Math.max(12, 1.25 * x), ymin: -1, ymax: 1 };
  }
}

// --- Équations et inéquations ---------------------------------------------------------------------------------

export type IdEquation = "ln-egal-k" | "ln-superieur-k" | "ln-inferieur-k" | "produit-ln" | "inegalite-ln";
export const IDS_EQUATION: readonly IdEquation[] = ["ln-egal-k", "ln-superieur-k", "ln-inferieur-k", "produit-ln", "inegalite-ln"];

/** Valeurs du paramètre : k entier, c de ln c, m de ln(x+m). */
export const PARAMS_EQUATION: Record<IdEquation, { min: number; max: number; defaut: number; valeurs?: number[] }> = {
  "ln-egal-k": { min: -3, max: 3, defaut: 1 },
  "ln-superieur-k": { min: -3, max: 3, defaut: 1 },
  "ln-inferieur-k": { min: -3, max: 3, defaut: 1 },
  "produit-ln": { min: 3, max: 24, defaut: 8, valeurs: [3, 8, 15, 24] },
  "inegalite-ln": { min: 1, max: 3, defaut: 2, valeurs: [1, 2, 3] },
};

export interface Intervalle {
  lo: number;
  hi: number;
  loOuvert: boolean;
  hiOuvert: boolean;
}

export const contient = (i: Intervalle, x: number) => (i.loOuvert ? x > i.lo : x >= i.lo) && (i.hiOuvert ? x < i.hi : x <= i.hi);

export function texIntervalle(i: Intervalle): string {
  const b = (v: number) => texN(v);
  return `${i.loOuvert ? "]" : "["}${b(i.lo)}\\,;\\,${b(i.hi)}${i.hiOuvert ? "[" : "]"}`;
}

export interface Candidat {
  x: number;
  tex: string;
  retenu: boolean;
  /** Raison (TeX léger / texte) du rejet ou de l'acceptation. */
  raison: string;
}

export interface ResolEquation {
  id: IdEquation;
  param: number;
  /** Membre de gauche et de droite (fonctions de x). */
  g: (x: number) => number;
  h: (x: number) => number;
  texG: string;
  texH: string;
  /** « = », « > », « < », « ≥ » */
  relation: "=" | ">" | "<" | ">=";
  texEnonce: string;
  domaine: Intervalle;
  texCondition: string;
  /** Solutions d'une équation. */
  solutions: number[];
  /** Ensemble solution d'une inéquation. */
  solution: Intervalle | null;
  texSolution: string;
  /** Candidats examinés (équations) ou points de test (inéquations). */
  candidats: Candidat[];
  /** Étapes de résolution (TeX), domaine en premier, vérification en dernier. */
  etapes: string[];
  /** Fenêtre graphique conseillée. */
  fenetre: Fenetre;
}

/** e^k, k entier : puissance entière du réel e (ln e = 1) ; ln(e^k) = k par la propriété du logarithme d'une puissance. */
export const puissanceE = (k: number) => Math.E ** k;
const texPuissanceE = (k: number) => (k === 0 ? "1" : k === 1 ? "e" : `e^{${k}}`);

export function resoudre(id: IdEquation, p: number): ResolEquation {
  const infini = Infinity;
  if (id === "ln-egal-k" || id === "ln-superieur-k" || id === "ln-inferieur-k") {
    const k = Math.round(p);
    const ek = puissanceE(k);
    const rel = id === "ln-egal-k" ? "=" : id === "ln-superieur-k" ? ">" : "<";
    const sym = rel;
    const domaine: Intervalle = { lo: 0, hi: infini, loOuvert: true, hiOuvert: true };
    const sol: Intervalle | null = id === "ln-superieur-k" ? { lo: ek, hi: infini, loOuvert: true, hiOuvert: true } : id === "ln-inferieur-k" ? { lo: 0, hi: ek, loOuvert: true, hiOuvert: true } : null;
    const E_ = texPuissanceE(k);
    const texSol = sol ? (id === "ln-superieur-k" ? `S=\\left]${E_}\\,;+\\infty\\right[` : `S=\\left]0\\,;${E_}\\right[`) : `S=\\{${E_}\\}`;
    const etapes = [
      `\\text{Domaine : }\\ln x\\text{ existe}\\iff x>0,\\ \\text{ donc }x\\in]0\\,;+\\infty[`,
      id === "ln-egal-k"
        ? `\\ln x=${k}=${k}\\ln e=\\ln(${E_})\\ \\text{ car }\\ln(e^{${k}})=${k}\\ln e=${k}`
        : `${k}=${k}\\ln e=\\ln(${E_})\\ \\text{ donc }\\ln x${sym}\\ln(${E_})`,
      id === "ln-egal-k" ? `\\ln\\text{ est strictement croissante donc injective : }x=${E_}` : `\\ln\\text{ est strictement croissante : }\\ln x${sym}\\ln(${E_})\\iff x${sym}${E_}`,
      id === "ln-egal-k" ? `\\text{Solution dans le domaine : }${E_}\\approx${texN(ek)}>0\\ \\checkmark` : `\\text{Avec le domaine }x>0 : ${texSol}`,
      id === "ln-egal-k" ? `\\text{Vérification : }\\ln(${E_})=${k}\\ \\checkmark` : `\\text{Vérification : on teste un point à l'intérieur et un point à l'extérieur de }S`,
    ];
    const cand: Candidat[] =
      id === "ln-egal-k"
        ? [{ x: ek, tex: E_, retenu: true, raison: `ln(${E_}) = ${k}` }]
        : [
            { x: sol!.loOuvert && id === "ln-superieur-k" ? ek * 2 : ek / 2, tex: id === "ln-superieur-k" ? `2${E_}` : `\\dfrac{${E_}}{2}`, retenu: true, raison: "dans S" },
            { x: id === "ln-superieur-k" ? ek / 2 : ek * 2, tex: id === "ln-superieur-k" ? `\\dfrac{${E_}}{2}` : `2${E_}`, retenu: false, raison: "hors de S" },
          ];
    const yb = Math.max(3, Math.abs(k) + 2);
    return {
      id,
      param: k,
      g: Math.log,
      h: () => k,
      texG: "\\ln x",
      texH: String(k),
      relation: rel,
      texEnonce: `\\ln x ${sym} ${k}`,
      domaine,
      texCondition: "x>0",
      solutions: id === "ln-egal-k" ? [ek] : [],
      solution: sol,
      texSolution: texSol,
      candidats: cand,
      etapes,
      fenetre: { xmin: -1, xmax: Math.max(10, ek * 1.5), ymin: -yb, ymax: yb },
    };
  }

  if (id === "produit-ln") {
    const c = Math.round(p);
    const r = Math.sqrt(c + 1);
    const entier = Number.isInteger(r);
    const texR = entier ? String(r) : `\\sqrt{${c + 1}}`;
    const domaine: Intervalle = { lo: 1, hi: infini, loOuvert: true, hiOuvert: true };
    return {
      id,
      param: c,
      g: (x) => Math.log(x - 1) + Math.log(x + 1),
      h: () => Math.log(c),
      texG: "\\ln(x-1)+\\ln(x+1)",
      texH: `\\ln ${c}`,
      relation: "=",
      texEnonce: `\\ln(x-1)+\\ln(x+1)=\\ln ${c}`,
      domaine,
      texCondition: "x-1>0\\text{ et }x+1>0\\iff x>1",
      solutions: [r],
      solution: null,
      texSolution: `S=\\{${texR}\\}`,
      candidats: [
        { x: -r, tex: `-${texR}`, retenu: false, raison: "-r < 1 : hors du domaine" },
        { x: r, tex: texR, retenu: true, raison: "r > 1 : dans le domaine" },
      ],
      etapes: [
        `\\text{Domaine : }x-1>0\\text{ et }x+1>0\\iff x>1,\\ \\text{ donc }x\\in]1\\,;+\\infty[`,
        `\\ln(x-1)+\\ln(x+1)=\\ln\\big((x-1)(x+1)\\big)=\\ln(x^{2}-1)\\quad(\\text{produit}\\ ;\\ x-1>0,\\ x+1>0)`,
        `\\ln(x^{2}-1)=\\ln ${c}\\iff x^{2}-1=${c}\\quad(\\ln\\text{ injective})`,
        `x^{2}=${c + 1}\\iff x=${texR}\\ \\text{ ou }\\ x=-${texR}`,
        `\\text{Seule }${texR}\\text{ est }>1\\text{ : }-${texR}\\text{ est rejetée.}\\quad S=\\{${texR}\\}`,
        `\\text{Vérification : }\\ln(${texN(r - 1)})+\\ln(${texN(r + 1)})=\\ln(${texN((r - 1) * (r + 1))})=\\ln ${c}\\ \\checkmark`,
      ],
      fenetre: { xmin: -1, xmax: Math.max(7, r + 3), ymin: -2, ymax: Math.max(4, Math.log(c) + 2) },
    };
  }

  // inegalite-ln : ln(2x−1) ≥ ln(x+m)
  const m = Math.round(p);
  const domaine: Intervalle = { lo: 0.5, hi: infini, loOuvert: true, hiOuvert: true };
  const sol: Intervalle = { lo: m + 1, hi: infini, loOuvert: false, hiOuvert: true };
  const bord = m + 1;
  return {
    id,
    param: m,
    g: (x) => Math.log(2 * x - 1),
    h: (x) => Math.log(x + m),
    texG: "\\ln(2x-1)",
    texH: `\\ln(x+${m})`,
    relation: ">=",
    texEnonce: `\\ln(2x-1)\\geq\\ln(x+${m})`,
    domaine,
    texCondition: `2x-1>0\\text{ et }x+${m}>0\\iff x>\\tfrac12`,
    solutions: [],
    solution: sol,
    texSolution: `S=[${bord}\\,;+\\infty[`,
    candidats: [
      { x: bord - 1, tex: String(bord - 1), retenu: false, raison: "avant la borne" },
      { x: bord, tex: String(bord), retenu: true, raison: "à la borne : égalité" },
      { x: bord + 1, tex: String(bord + 1), retenu: true, raison: "après la borne" },
    ],
    etapes: [
      `\\text{Domaine : }2x-1>0\\text{ et }x+${m}>0\\iff x>\\tfrac12\\text{ et }x>-${m}\\iff x>\\tfrac12`,
      `\\ln\\text{ est strictement croissante : }\\ln(2x-1)\\geq\\ln(x+${m})\\iff 2x-1\\geq x+${m}`,
      `2x-1\\geq x+${m}\\iff x\\geq${bord}`,
      `\\text{On croise avec le domaine : }x\\geq${bord}\\text{ et }x>\\tfrac12\\ \\Rightarrow\\ S=[${bord}\\,;+\\infty[`,
      `\\text{Vérification : en }x=${bord},\\ \\ln(${2 * bord - 1})=\\ln(${bord + m})\\ \\checkmark\\ ;\\ \\text{en }x=${bord - 1},\\ \\ln(${2 * (bord - 1) - 1})<\\ln(${bord - 1 + m})\\text{ (non solution)}`,
    ],
    fenetre: { xmin: -0.5, xmax: bord + 5, ymin: -2, ymax: Math.log(2 * (bord + 5) - 1) + 1 },
  };
}

/** Le membre de gauche relié au membre de droite par la relation, évalué numériquement en un point du domaine. */
export function verifieNumeriquement(r: ResolEquation, x: number): boolean {
  if (!contient(r.domaine, x)) return false;
  const a = r.g(x);
  const b = r.h(x);
  switch (r.relation) {
    case "=":
      return Math.abs(a - b) < 1e-9;
    case ">":
      return a > b;
    case "<":
      return a < b;
    default:
      return a >= b - 1e-12;
  }
}

// --- Dérivation ----------------------------------------------------------------------------------------------------

export type IdFonction = "ln" | "ln-2x-plus-1" | "ln-x2-plus-1" | "x-ln-x" | "ln-sur-x";
export const IDS_FONCTION: readonly IdFonction[] = ["ln", "ln-2x-plus-1", "ln-x2-plus-1", "x-ln-x", "ln-sur-x"];

export interface QuestionGuide {
  titre: string;
  question: string;
  /** Options en TeX. */
  options: string[];
  bonne: number;
  explication: string;
}

export interface FonctionEtude {
  id: IdFonction;
  tex: string;
  f: (x: number) => number;
  fp: (x: number) => number;
  /** Bornes du domaine (ouvertes) ; lo ou hi infinis possibles. */
  lo: number;
  hi: number;
  texDomaine: string;
  texCondition: string;
  /** Lignes du calcul de la dérivée (TeX). */
  etapesDerivee: string[];
  texDerivee: string;
  texSigne: string;
  /** Tableau de variations : points, signes de f′ sur les intervalles, valeurs de f (TeX). */
  points: string[];
  signes: Array<"+" | "-">;
  valeurs: string[];
  /** Abscisses des points du tableau (nombres) pour tests. */
  abscisses: number[];
  extremum: { x: number; y: number; type: "min" | "max"; tex: string } | null;
  limites: string[];
  asymptotes: string[];
  fenetre: Fenetre;
  /** Plage du curseur de la tangente. */
  plage: [number, number];
  x0: number;
  guide: QuestionGuide[];
}

const INV_E = 1 / Math.E;

export const FONCTIONS: Record<IdFonction, FonctionEtude> = {
  ln: {
    id: "ln",
    tex: "\\ln x",
    f: Math.log,
    fp: (x) => 1 / x,
    lo: 0,
    hi: Infinity,
    texDomaine: "]0\\,;+\\infty[",
    texCondition: "x>0",
    etapesDerivee: ["f(x)=\\ln x", "f\\text{ est dérivable sur }]0\\,;+\\infty[\\text{ et }(\\ln x)'=\\dfrac1x", "f'(x)=\\dfrac1x"],
    texDerivee: "\\dfrac1x",
    texSigne: "f'(x)=\\dfrac1x>0\\text{ pour tout }x>0",
    points: ["0", "+\\infty"],
    signes: ["+"],
    valeurs: ["-\\infty", "+\\infty"],
    abscisses: [0, Infinity],
    extremum: null,
    limites: ["\\lim_{x\\to0^{+}}\\ln x=-\\infty", "\\lim_{x\\to+\\infty}\\ln x=+\\infty"],
    asymptotes: ["x=0\\ (\\text{verticale})"],
    fenetre: { xmin: -1, xmax: 9, ymin: -4, ymax: 3 },
    plage: [0.1, 8],
    x0: 2,
    guide: [
      { titre: "Domaine", question: "Pour quels x la fonction ln x est-elle définie ?", options: ["]0\\,;+\\infty[", "\\mathbb R", "[0\\,;+\\infty["], bonne: 0, explication: "ln n'est défini que pour x > 0." },
      { titre: "Dérivée", question: "Que vaut f′(x) ?", options: ["\\dfrac1x", "x", "\\ln x"], bonne: 0, explication: "(ln x)′ = 1/x." },
      { titre: "Signe de f′", question: "Quel est le signe de f′(x) = 1/x sur le domaine ?", options: ["positif", "négatif", "change en 1"], bonne: 0, explication: "x > 0 donc 1/x > 0." },
      { titre: "Variations", question: "Que peut-on dire de f ?", options: ["strictement croissante", "strictement décroissante", "admet un minimum en 1"], bonne: 0, explication: "f′ > 0 : f est strictement croissante, sans extremum." },
    ],
  },
  "ln-2x-plus-1": {
    id: "ln-2x-plus-1",
    tex: "\\ln(2x+1)",
    f: (x) => Math.log(2 * x + 1),
    fp: (x) => 2 / (2 * x + 1),
    lo: -0.5,
    hi: Infinity,
    texDomaine: "\\left]-\\tfrac12\\,;+\\infty\\right[",
    texCondition: "2x+1>0\\iff x>-\\tfrac12",
    etapesDerivee: ["f(x)=\\ln u(x)\\text{ avec }u(x)=2x+1>0", "u'(x)=2", "f'(x)=\\dfrac{u'(x)}{u(x)}=\\dfrac{2}{2x+1}"],
    texDerivee: "\\dfrac{2}{2x+1}",
    texSigne: "2>0\\text{ et }2x+1>0\\text{ sur le domaine, donc }f'(x)>0",
    points: ["-\\tfrac12", "+\\infty"],
    signes: ["+"],
    valeurs: ["-\\infty", "+\\infty"],
    abscisses: [-0.5, Infinity],
    extremum: null,
    limites: ["\\lim_{x\\to-\\frac12^{+}}\\ln(2x+1)=-\\infty", "\\lim_{x\\to+\\infty}\\ln(2x+1)=+\\infty"],
    asymptotes: ["x=-\\tfrac12\\ (\\text{verticale})"],
    fenetre: { xmin: -1.5, xmax: 7, ymin: -4, ymax: 3 },
    plage: [-0.45, 6],
    x0: 1,
    guide: [
      { titre: "Domaine", question: "Pour quels x ln(2x+1) est-il défini ?", options: ["\\left]-\\tfrac12;+\\infty\\right[", "\\left]\\tfrac12;+\\infty\\right[", "\\mathbb R"], bonne: 0, explication: "Il faut 2x + 1 > 0, soit x > −1/2." },
      { titre: "Dérivée", question: "Que vaut f′(x) ?", options: ["\\dfrac{2}{2x+1}", "\\dfrac{1}{2x+1}", "\\dfrac2x"], bonne: 0, explication: "(ln u)′ = u′/u avec u = 2x+1 et u′ = 2." },
      { titre: "Signe de f′", question: "Quel est le signe de f′(x) sur le domaine ?", options: ["positif", "négatif", "s'annule en −1/2"], bonne: 0, explication: "Numérateur 2 > 0 et dénominateur 2x+1 > 0." },
      { titre: "Variations", question: "Que peut-on dire de f ?", options: ["strictement croissante, sans extremum", "strictement décroissante", "maximum en 0"], bonne: 0, explication: "f′ > 0 : croissante ; limite −∞ en −1/2⁺ : asymptote x = −1/2." },
    ],
  },
  "ln-x2-plus-1": {
    id: "ln-x2-plus-1",
    tex: "\\ln(x^{2}+1)",
    f: (x) => Math.log(x * x + 1),
    fp: (x) => (2 * x) / (x * x + 1),
    lo: -Infinity,
    hi: Infinity,
    texDomaine: "\\mathbb R",
    texCondition: "x^{2}+1\\geq1>0\\text{ pour tout réel }x",
    etapesDerivee: ["f(x)=\\ln u(x)\\text{ avec }u(x)=x^{2}+1>0", "u'(x)=2x", "f'(x)=\\dfrac{u'(x)}{u(x)}=\\dfrac{2x}{x^{2}+1}"],
    texDerivee: "\\dfrac{2x}{x^{2}+1}",
    texSigne: "x^{2}+1>0\\text{ donc }f'(x)\\text{ a le signe de }2x,\\text{ c'est-à-dire de }x",
    points: ["-\\infty", "0", "+\\infty"],
    signes: ["-", "+"],
    valeurs: ["+\\infty", "0", "+\\infty"],
    abscisses: [-Infinity, 0, Infinity],
    extremum: { x: 0, y: 0, type: "min", tex: "f(0)=\\ln1=0\\ \\text{ (minimum)}" },
    limites: ["\\lim_{x\\to\\pm\\infty}\\ln(x^{2}+1)=+\\infty"],
    asymptotes: [],
    fenetre: { xmin: -5, xmax: 5, ymin: -1, ymax: 3.5 },
    plage: [-4, 4],
    x0: 1,
    guide: [
      { titre: "Domaine", question: "Pour quels x ln(x²+1) est-il défini ?", options: ["\\mathbb R", "]0;+\\infty[", "]-1;+\\infty["], bonne: 0, explication: "x² + 1 ≥ 1 > 0 pour tout réel x." },
      { titre: "Dérivée", question: "Que vaut f′(x) ?", options: ["\\dfrac{2x}{x^{2}+1}", "\\dfrac{1}{x^{2}+1}", "\\dfrac{2}{x}"], bonne: 0, explication: "u′/u avec u = x²+1 et u′ = 2x." },
      { titre: "Signe de f′", question: "Quel est le signe de f′(x) ?", options: ["celui de x", "toujours positif", "toujours négatif"], bonne: 0, explication: "Le dénominateur est positif : seul 2x change de signe, en 0." },
      { titre: "Variations", question: "Que peut-on dire de f ?", options: ["décroît puis croît, minimum f(0)=0", "croît puis décroît, maximum en 0", "strictement croissante"], bonne: 0, explication: "f′ < 0 sur ]−∞;0[, f′ > 0 sur ]0;+∞[ : minimum f(0) = ln 1 = 0." },
    ],
  },
  "x-ln-x": {
    id: "x-ln-x",
    tex: "x\\ln x",
    f: (x) => x * Math.log(x),
    fp: (x) => Math.log(x) + 1,
    lo: 0,
    hi: Infinity,
    texDomaine: "]0\\,;+\\infty[",
    texCondition: "x>0",
    etapesDerivee: ["f=uv\\text{ avec }u(x)=x,\\ v(x)=\\ln x", "u'(x)=1,\\ v'(x)=\\dfrac1x", "f'(x)=u'v+uv'=1\\times\\ln x+x\\times\\dfrac1x=\\ln x+1"],
    texDerivee: "\\ln x+1",
    texSigne: "\\ln x+1>0\\iff\\ln x>-1=\\ln\\dfrac1e\\iff x>\\dfrac1e",
    points: ["0", "\\dfrac1e", "+\\infty"],
    signes: ["-", "+"],
    valeurs: ["0", "-\\dfrac1e", "+\\infty"],
    abscisses: [0, INV_E, Infinity],
    extremum: { x: INV_E, y: -INV_E, type: "min", tex: "f\\!\\left(\\tfrac1e\\right)=\\tfrac1e\\ln\\tfrac1e=-\\tfrac1e\\ \\text{ (minimum)}" },
    limites: ["\\lim_{x\\to0^{+}}x\\ln x=0", "\\lim_{x\\to+\\infty}x\\ln x=+\\infty"],
    asymptotes: [],
    fenetre: { xmin: -0.5, xmax: 4, ymin: -1, ymax: 6 },
    plage: [0.05, 3.5],
    x0: 1,
    guide: [
      { titre: "Domaine", question: "Pour quels x x ln x est-il défini ?", options: ["]0\\,;+\\infty[", "\\mathbb R", "[0\\,;+\\infty["], bonne: 0, explication: "ln x impose x > 0." },
      { titre: "Dérivée", question: "Que vaut f′(x) ?", options: ["\\ln x+1", "\\dfrac1x", "x\\ln x+1"], bonne: 0, explication: "(uv)′ = u′v + uv′ = ln x + x·(1/x) = ln x + 1." },
      { titre: "Signe de f′", question: "Quand a-t-on f′(x) > 0 ?", options: ["x > 1/e", "x > 1", "x > e"], bonne: 0, explication: "ln x + 1 > 0 ⇔ ln x > −1 = ln(1/e) ⇔ x > 1/e." },
      { titre: "Extremum", question: "Quel est l'extremum de f ?", options: ["minimum −1/e en 1/e", "maximum 1/e en e", "pas d'extremum"], bonne: 0, explication: "f′ passe de − à + en 1/e : minimum f(1/e) = −1/e." },
    ],
  },
  "ln-sur-x": {
    id: "ln-sur-x",
    tex: "\\dfrac{\\ln x}{x}",
    f: (x) => Math.log(x) / x,
    fp: (x) => (1 - Math.log(x)) / (x * x),
    lo: 0,
    hi: Infinity,
    texDomaine: "]0\\,;+\\infty[",
    texCondition: "x>0",
    etapesDerivee: ["f=\\dfrac uv\\text{ avec }u(x)=\\ln x,\\ v(x)=x", "u'(x)=\\dfrac1x,\\ v'(x)=1", "f'(x)=\\dfrac{u'v-uv'}{v^{2}}=\\dfrac{\\frac1x\\times x-\\ln x\\times1}{x^{2}}=\\dfrac{1-\\ln x}{x^{2}}"],
    texDerivee: "\\dfrac{1-\\ln x}{x^{2}}",
    texSigne: "x^{2}>0\\text{ et }1-\\ln x>0\\iff\\ln x<1=\\ln e\\iff x<e",
    points: ["0", "e", "+\\infty"],
    signes: ["+", "-"],
    valeurs: ["-\\infty", "\\dfrac1e", "0"],
    abscisses: [0, Math.E, Infinity],
    extremum: { x: Math.E, y: INV_E, type: "max", tex: "f(e)=\\dfrac{\\ln e}{e}=\\dfrac1e\\ \\text{ (maximum)}" },
    limites: ["\\lim_{x\\to0^{+}}\\dfrac{\\ln x}{x}=-\\infty", "\\lim_{x\\to+\\infty}\\dfrac{\\ln x}{x}=0"],
    asymptotes: ["x=0\\ (\\text{verticale})", "y=0\\ (\\text{en }+\\infty)"],
    fenetre: { xmin: -0.5, xmax: 10, ymin: -3, ymax: 1 },
    plage: [0.15, 10],
    x0: 2,
    guide: [
      { titre: "Domaine", question: "Pour quels x (ln x)/x est-il défini ?", options: ["]0\\,;+\\infty[", "\\mathbb R^{*}", "[0\\,;+\\infty["], bonne: 0, explication: "ln x impose x > 0 (et alors x ≠ 0 est automatique)." },
      { titre: "Dérivée", question: "Que vaut f′(x) ?", options: ["\\dfrac{1-\\ln x}{x^{2}}", "\\dfrac{1}{x^{2}}", "\\dfrac{\\ln x-1}{x^{2}}"], bonne: 0, explication: "(u/v)′ = (u′v − uv′)/v² = (1 − ln x)/x²." },
      { titre: "Signe de f′", question: "Quand a-t-on f′(x) > 0 ?", options: ["x < e", "x > e", "x < 1"], bonne: 0, explication: "1 − ln x > 0 ⇔ ln x < 1 = ln e ⇔ x < e." },
      { titre: "Extremum", question: "Quel est l'extremum de f ?", options: ["maximum 1/e en e", "minimum 1/e en e", "pas d'extremum"], bonne: 0, explication: "f′ passe de + à − en e : maximum f(e) = (ln e)/e = 1/e." },
    ],
  },
};

/** Signe de f′ sur chaque intervalle du tableau, recalculé en un point intérieur (utilisé par les tests). */
export function pointInterieur(a: number, b: number): number {
  if (Number.isFinite(a) && Number.isFinite(b)) return (a + b) / 2;
  if (Number.isFinite(a)) return a + 1;
  if (Number.isFinite(b)) return b - 1;
  return 0;
}
