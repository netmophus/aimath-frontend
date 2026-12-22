/**
 * Outils purs de la famille « Linéarisation » (expériences 7, 8 et 9) : étapes pédagogiques, composantes, tableau des
 * coefficients et explication des fréquences absentes. Tout vient du moteur exact `lib/moivreEulerSymbolique.ts`.
 */

import { texDenominateurEuler, texExpression, texLineaire, texSubstitution } from "@/lib/moivreEulerAffichage";
import { evaluerInitial, evaluerLineaire, linearise, ratVal, type Linearisation, type Rat } from "@/lib/moivreEulerSymbolique";
import { texNombre } from "@/lib/complexesTex";
import { net } from "./outils";
import type { Etape } from "@/components/labo-moivre/lab12/types";

/** e^{kix} en TeX ; l'exposant 0 est la constante 1, écrite par l'appelant (base vide). */
const texExpK = (k: number): string => (k === 1 ? "e^{ix}" : k === -1 ? "e^{-ix}" : `e^{${k}ix}`);

/** Somme de termes « coef · base » (base vide = constante), coefficients 1 omis. */
function somme(termes: Array<{ coef: number; base: string }>): string {
  let out = "";
  for (const { coef, base } of termes) {
    if (coef === 0) continue;
    const a = Math.abs(coef);
    const corps = base === "" ? String(a) : a === 1 ? base : `${a}${base}`;
    out += out === "" ? `${coef < 0 ? "-" : ""}${corps}` : ` ${coef < 0 ? "-" : "+"} ${corps}`;
  }
  return out === "" ? "0" : out;
}

/** « tete = t1 + t2 + … » découpé en lignes alignées de `parLigne` termes (lisible à 360 px). */
function alignee(tete: string, termes: Array<{ coef: number; base: string }>, parLigne = 3): string {
  const vrais = termes.filter((t) => t.coef !== 0);
  const lignes: string[] = [];
  for (let i = 0; i < vrais.length; i += parLigne) {
    const morceau = vrais.slice(i, i + parLigne);
    const t = somme(morceau);
    lignes.push(i === 0 ? `${tete}&= ${t}` : `&\\quad ${morceau[0].coef < 0 ? "" : "+ "}${t}`);
  }
  return `\\begin{aligned}${lignes.join("\\\\")}\\end{aligned}`;
}

/** (e^{ix} ± e^{-ix})^m développé par le binôme, constante écrite sans « e^0 ». */
function texDevBinome(m: number, sgn: 1 | -1): string {
  const termes: Array<{ coef: number; base: string }> = [];
  let c = 1;
  for (let j = 0; j <= m; j++) {
    if (j > 0) c = (c * (m - j + 1)) / j;
    const k = m - 2 * j;
    termes.push({ coef: Math.round(c) * (sgn === -1 && j % 2 === 1 ? -1 : 1), base: k === 0 ? "" : texExpK(k) });
  }
  const tete = `(e^{ix}${sgn === 1 ? "+" : "-"}e^{-ix})${m === 1 ? "" : `^{${m}}`}`;
  return alignee(tete, termes, 3);
}

export const COULEURS_LIN = ["#0e7490", "#059669", "#7c3aed", "#b45309", "#c026d3", "#0369a1"];

/** Rationnel en TeX : « 3 », « \dfrac{3}{8} », « -\dfrac{1}{2} ». */
export const texRat = (r: Rat): string => (r.d === 1 ? String(r.n) : `${r.n < 0 ? "-" : ""}\\dfrac{${Math.abs(r.n)}}{${r.d}}`);
/** Rationnel saisissable : « 3/8 », « -1/2 », « 0 ». */
export const chaineRat = (r: Rat): string => (r.d === 1 ? String(r.n) : `${r.n}/${r.d}`);

/** Notation « sin^s x cos^c x » du laboratoire : s = exposant du sinus, c = exposant du cosinus. */
export const texExpr = (s: number, c: number): string => texExpression(s, c);

export interface Composante {
  id: string;
  type: "c0" | "cos" | "sin";
  k: number;
  coef: Rat;
  /** Terme en TeX, par exemple « \dfrac{1}{2}\cos 2x ». */
  tex: string;
  f: (x: number) => number;
}

/** Composantes non nulles de la forme linéarisée : constante, a_k cos kx, b_k sin kx. */
export function composantes(l: Linearisation): Composante[] {
  const out: Composante[] = [];
  if (l.constante.n !== 0) out.push({ id: "c0", type: "c0", k: 0, coef: l.constante, tex: texRat(l.constante), f: () => ratVal(l.constante) });
  for (let k = 1; k <= l.degreMax; k++) {
    for (const [type, coef] of [["cos", l.cos[k]], ["sin", l.sin[k]]] as const) {
      if (coef.n === 0) continue;
      const v = ratVal(coef);
      const arg = k === 1 ? "x" : `${k}x`;
      const pref = coef.d === 1 && Math.abs(coef.n) === 1 ? (coef.n < 0 ? "-" : "") : texRat(coef);
      out.push({ id: `${type}${k}`, type, k, coef, tex: `${pref}\\${type}\\,${arg}`, f: type === "cos" ? (x) => v * Math.cos(k * x) : (x) => v * Math.sin(k * x) });
    }
  }
  return out;
}

/** Coefficient de cos kx (type « cos », k ≥ 1), de sin kx ou du terme constant (k = 0). */
export function coefficient(l: Linearisation, type: "cos" | "sin", k: number): Rat {
  if (k === 0) return type === "cos" ? l.constante : { n: 0, d: 1 };
  return (type === "cos" ? l.cos[k] : l.sin[k]) ?? { n: 0, d: 1 };
}

/** Nombre de termes non nuls de la forme linéarisée (constante comprise). */
export const nombreTermes = (l: Linearisation): number => composantes(l).length;

function coefOuVide(a: number): string {
  return a === 1 ? "" : a === -1 ? "-" : a < 0 ? `(${a})` : String(a);
}

/** Lignes de regroupement des exponentielles opposées, chacune étiquetée par sa fréquence k. */
export function lignesRegroupement(l: Linearisation): Array<{ k: number; tex: string }> {
  const out: Array<{ k: number; tex: string }> = [];
  const c0 = l.P.get(0) ?? 0;
  if (c0 !== 0) out.push({ k: 0, tex: `${c0}\\quad (\\text{terme constant : } e^{0}=1)` });
  for (let k = 1; k <= l.degreMax; k++) {
    const a = l.P.get(k) ?? 0;
    const b = l.P.get(-k) ?? 0;
    if (a === 0 && b === 0) continue;
    const ex = k === 1 ? "" : String(k);
    const fin = k === 1 ? "x" : `${k}x`;
    if (a === b) out.push({ k, tex: `${coefOuVide(a)}\\left(e^{${ex}ix}+e^{-${ex}ix}\\right) = ${2 * a}\\cos ${fin}` });
    else out.push({ k, tex: `${coefOuVide(a)}\\left(e^{${ex}ix}-e^{-${ex}ix}\\right) = ${2 * a}\\,i\\sin ${fin}` });
  }
  return out;
}

/** Regroupement coloré (une couleur par fréquence) ; si `surligne` est donné, seule cette fréquence est colorée. */
export function texRegroupementColore(l: Linearisation, surligne: number | null = null): string {
  const lignes = lignesRegroupement(l).map((g, i) => {
    const couleur = COULEURS_LIN[i % COULEURS_LIN.length];
    return surligne === null || surligne === g.k ? `\\textcolor{${couleur}}{${g.tex}}` : g.tex;
  });
  return `\\begin{aligned}${lignes.map((x) => `&${x}`).join("\\\\")}\\end{aligned}`;
}

/** Fréquences absentes et raisons (texte avec formules entre $). */
export function texteAbsences(s: number, c: number): string {
  const l = linearise(s, c);
  const n = s + c;
  const presentes: number[] = [];
  const parite: number[] = [];
  const accident: number[] = [];
  for (let k = 0; k <= l.degreMax || k <= n; k++) {
    const a = coefficient(l, "cos", k).n !== 0 || coefficient(l, "sin", k).n !== 0;
    if (a) presentes.push(k);
    else if ((n - k) % 2 !== 0) parite.push(k);
    else accident.push(k);
  }
  const liste = (t: number[]) => t.map((k) => (k === 0 ? "le terme constant" : `$${k}x$`)).join(", ");
  const morceaux = [
    `Ici $s+c=${n}$ : les fréquences qui apparaissent ont la même parité que ${n}. Présentes : ${liste(presentes)}.`,
    s % 2 === 0 ? `L'exposant $${s}$ du sinus est pair : l'expression est paire, donc il n'y a que des cosinus (et une constante).` : `L'exposant $${s}$ du sinus est impair : l'expression est impaire, donc il n'y a que des sinus.`,
  ];
  if (parite.length) morceaux.push(`Absentes par parité : ${liste(parite)}.`);
  if (accident.length) morceaux.push(`Absentes par simplification (le coefficient calculé vaut 0) : ${liste(accident)}.`);
  return morceaux.join("\n\n");
}

/** Valeur de l'expression initiale et de sa forme linéarisée en x. */
export function valeurs(s: number, c: number, x: number): { initial: number; lineaire: number } {
  const l = linearise(s, c);
  return { initial: net(evaluerInitial(s, c, x)), lineaire: net(evaluerLineaire(l, x)) };
}

/** Les sept étapes de la linéarisation de sin^s x cos^c x, avec leurs formules cumulables. `surligne` : fréquence à colorer. */
export function etapesLin(s: number, c: number): Etape[] {
  const l = linearise(s, c);
  const e = texExpr(s, c);
  const exps = [...l.P.keys()].sort((a, b) => b - a);
  const termesP = exps.map((k) => ({ coef: l.P.get(k) ?? 0, base: k === 0 ? "" : texExpK(k) }));
  const x0 = Math.PI / 6;
  const v = valeurs(s, c, x0);
  const dev: string[] = [];
  if (s > 0) dev.push(texDevBinome(s, -1));
  if (c > 0) dev.push(texDevBinome(c, 1));
  return [
    { que: "On remplace $\\sin x$ et $\\cos x$ par leurs expressions d'Euler.", pourquoi: "Avec $u=e^{ix}$, les puissances deviennent des puissances d'un binôme, qu'on sait développer.", obtient: `Une fraction dont le numérateur est un produit de binômes en $e^{ix}$ et $e^{-ix}$.`, tex: [texSubstitution(s, c)] },
    { que: "On développe chaque binôme avec les coefficients binomiaux.", pourquoi: "Le triangle de Pascal donne les coefficients de $(a+b)^m$ : chaque terme est une puissance de $e^{ix}$.", obtient: "Des sommes d'exponentielles $e^{kix}$ avec leurs coefficients.", tex: dev.length ? dev : ["\\text{Aucun facteur à développer.}"] },
    { que: "On multiplie les développements et on simplifie les exponentielles.", pourquoi: "On utilise $e^{ax}\\times e^{bx}=e^{(a+b)x}$ : tous les termes s'écrivent $e^{kix}$.", obtient: `Un numérateur $P(u)$ à ${termesP.length} terme${termesP.length > 1 ? "s" : ""}.`, tex: [alignee("P", termesP, 3)] },
    { que: "On regroupe les termes opposés $e^{kix}$ et $e^{-kix}$.", pourquoi: "Leur somme vaut $2\\cos kx$ et leur différence $2i\\sin kx$ : les $i$ disparaissent.", obtient: "Un regroupement par fréquence $k$ (une couleur par fréquence).", tex: [texRegroupementColore(l)] },
    { que: "On extrait le terme constant et on divise par le facteur commun.", pourquoi: "Le terme en $e^{0}=1$ n'a pas de partenaire ; le facteur $2^{s+c}i^{s}$ fixe tous les coefficients.", obtient: `Le terme constant vaut $${texRat(l.constante)}$.`, tex: [`\\text{Facteur : } \\dfrac{1}{${texDenominateurEuler(s, c)}}\\quad;\\quad a_0=${texRat(l.constante)}`] },
    { que: "On revient aux sinus et cosinus.", pourquoi: "C'est la forme demandée : une somme de $\\cos kx$ et $\\sin kx$ sans produit ni puissance.", obtient: `$${e}=${texLineaire(l)}$`, tex: [`${e} = ${texLineaire(l)}`] },
    { que: "On vérifie l'identité en une valeur, ici $x=\\dfrac{\\pi}{6}$.", pourquoi: "Un test numérique détecte une erreur de signe ou de coefficient (sans remplacer la démonstration).", obtient: `Les deux membres valent environ $${texNombre(v.initial, 4)}$ et $${texNombre(v.lineaire, 4)}$.`, tex: [`x=\\dfrac{\\pi}{6} :\\quad ${e}\\approx ${texNombre(v.initial, 4)}\\quad;\\quad \\text{forme linéarisée}\\approx ${texNombre(v.lineaire, 4)}`] },
  ];
}
