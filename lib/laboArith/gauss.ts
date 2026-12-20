/**
 * Logique pure de l'expérience « Théorème de Gauss » (aucun React) : a, b non nuls, c entier, |valeurs| ≤ 999.
 * Gauss : si a | bc et PGCD(a, b) = 1, alors a | c. L'hypothèse PGCD(a, b) = 1 est indispensable (contre-exemples).
 */

import { creerAlea } from "./alea";
import { lireBorne, pgcdNb, solutionBezout } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const BORNE_GAUSS = 999;

export type LectureGauss = { ok: true; valeur: number } | { ok: false; erreur: string };

/** a et b : entiers non nuls ; c : entier quelconque ; tous de valeur absolue ≤ 999. */
export function lireGauss(texte: string, nom: "a" | "b" | "c"): LectureGauss {
  const l = lireBorne(texte, BORNE_GAUSS);
  if (!l.ok) return l;
  if (nom !== "c" && l.valeur === 0) return { ok: false, erreur: `${nom} doit être non nul (on ne divise pas par 0).` };
  return l;
}

export const divise = (a: number, n: number): boolean => a !== 0 && n % a === 0;

export interface AnalyseGauss {
  a: number;
  b: number;
  c: number;
  bc: number;
  /** a | bc */
  h1: boolean;
  d: number;
  /** PGCD(a, b) = 1 */
  h2: boolean;
  /** a | c */
  conclusion: boolean;
  /** Les deux hypothèses sont vraies : le théorème s'applique. */
  applicable: boolean;
  /** Cas pathologique : h1 vraie, h2 fausse, conclusion fausse. */
  contreExemple: boolean;
}

export function analyseGauss(a: number, b: number, c: number): AnalyseGauss {
  const bc = b * c;
  const h1 = divise(a, bc);
  const d = pgcdNb(a, b);
  const h2 = d === 1;
  const conclusion = divise(a, c);
  return { a, b, c, bc, h1, d, h2, conclusion, applicable: h1 && h2, contreExemple: h1 && !conclusion };
}

/** c de 1 à N tels que a | bc mais a ∤ c. */
export function chasseContreExemples(a: number, b: number, N: number): number[] {
  const r: number[] = [];
  for (let c = 1; c <= N; c++) if (divise(a, b * c) && !divise(a, c)) r.push(c);
  return r;
}

export interface FacteurPremier {
  p: number;
  e: number;
}

export function facteurs(n: number): FacteurPremier[] {
  let m = Math.abs(n);
  const r: FacteurPremier[] = [];
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e > 0) r.push({ p, e });
  }
  if (m > 1) r.push({ p: m, e: 1 });
  return r;
}

/** Exposant de p dans n (null si n = 0 : 0 est divisible par toute puissance de p). */
export function exposant(n: number, p: number): number | null {
  if (n === 0) return null;
  let m = Math.abs(n);
  let e = 0;
  while (m % p === 0) {
    m /= p;
    e++;
  }
  return e;
}

export interface LigneFacteur {
  p: number;
  ea: number;
  eb: number | null;
  ec: number | null;
  ebc: number | null;
  /** v_p(a) ≤ v_p(b) + v_p(c) (hypothèse 1 pour ce premier). */
  couvert: boolean;
  /** v_p(a) ≤ v_p(c) (conclusion pour ce premier). */
  conclu: boolean;
}

/** Pour chaque nombre premier p de a : exposants dans a, b, c et bc ; a | bc ⇔ tous « couvert », a | c ⇔ tous « conclu ». */
export function partageFacteurs(a: number, b: number, c: number): LigneFacteur[] {
  return facteurs(a).map(({ p, e }) => {
    const eb = exposant(b, p);
    const ec = exposant(c, p);
    const ebc = exposant(b * c, p);
    return { p, ea: e, eb, ec, ebc, couvert: ebc === null || e <= ebc, conclu: ec === null || e <= ec };
  });
}

export interface EtapeGauss {
  tex: string;
  explication: string;
}

const par = (x: number) => (x < 0 ? `(${x})` : String(x));

export function etapesGauss(a: number, b: number, c: number): EtapeGauss[] {
  const A = analyseGauss(a, b, c);
  const etapes: EtapeGauss[] = [];
  etapes.push({
    tex: `${a}\\mid ${par(b)}\\times ${par(c)}\\ ?\\qquad ${par(b)}\\times ${par(c)}=${A.bc}`,
    explication: `Hypothèse 1 : on calcule bc = ${b}×${par(c)} = ${A.bc} et on regarde si ${a} le divise. ${A.h1 ? `Oui : ${A.bc} = ${a}×${A.bc / a}.` : `Non : ${A.bc} divisé par ${Math.abs(a)} laisse un reste de ${((A.bc % a) + Math.abs(a)) % Math.abs(a)}.`}`,
  });
  etapes.push({
    tex: `\\mathrm{PGCD}(${a},${b})=${A.d}${A.h2 ? "" : "\\neq 1"}`,
    explication: `Hypothèse 2 : le PGCD de ${a} et ${b} vaut ${A.d}. ${A.h2 ? "Il vaut 1 : a et b sont premiers entre eux." : `Il est différent de 1 : a et b ont le diviseur commun ${A.d}, ils ne sont pas premiers entre eux.`}`,
  });
  if (A.applicable) {
    const s = solutionBezout(a, b);
    const k = A.bc / a;
    etapes.push({
      tex: `${a}\\times ${par(s.u)}+${b}\\times ${par(s.v)}=1`,
      explication: `Les deux hypothèses sont vraies. Comme PGCD(a ; b) = 1, le théorème de Bézout donne des entiers u et v tels que au + bv = 1 : ici u = ${s.u} et v = ${s.v}.`,
    });
    etapes.push({
      tex: `c=c(au+bv)=a(cu)+(bc)v=a(cu)+a k v=a(cu+kv)\\quad(bc=ak,\\ k=${k})`,
      explication: `On multiplie par c : c = acu + bcv. Comme a divise bc (bc = a×${k}), les deux termes sont des multiples de a.`,
    });
    etapes.push({
      tex: `${c}=${a}\\times ${par(c * s.u + k * s.v)}\\ \\Rightarrow\\ ${a}\\mid ${c}`,
      explication: `Calcul : cu + kv = ${c}×${par(s.u)} + ${k}×${par(s.v)} = ${c * s.u + k * s.v}, et ${a}×${par(c * s.u + k * s.v)} = ${a * (c * s.u + k * s.v)} = c. Donc a divise c, comme l'annonce le théorème.`,
    });
  } else if (!A.h1) {
    etapes.push({
      tex: `${a}\\nmid ${par(b)}\\times ${par(c)}`,
      explication: `L'hypothèse 1 est fausse : le théorème de Gauss ne dit rien. ${A.conclusion ? `Par hasard, ${a} divise quand même ${c}, mais ce n'est pas une conséquence du théorème.` : `Ici non plus, ${a} ne divise pas ${c}.`}`,
    });
  } else {
    etapes.push({
      tex: A.conclusion ? `${a}\\mid ${c}` : `${a}\\mid ${par(b)}\\times ${par(c)}\\ \\text{mais}\\ ${a}\\nmid ${c}`,
      explication: A.conclusion
        ? `L'hypothèse 2 est fausse, donc le théorème ne s'applique pas ; ici ${a} divise pourtant ${c}, par hasard. Cherche un autre c pour voir le théorème « tomber en panne ».`
        : `L'hypothèse 2 est fausse et on a bien a | bc sans que a divise c : c'est un contre-exemple. Sans « PGCD(a ; b) = 1 », le facteur ${Math.abs(a) / A.d} de a peut venir de b au lieu de c.`,
    });
  }
  return etapes;
}

// --- Contre-exemples classiques ----------------------------------------------------------------------------

export const CONTRE_EXEMPLES_CLASSIQUES: ReadonlyArray<{ a: number; b: number; c: number }> = [
  { a: 6, b: 4, c: 3 },
  { a: 4, b: 6, c: 2 },
];

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetGauss {
  id: string;
  libelle: string;
  a: number;
  b: number;
  c: number;
}

export const EXEMPLES_GAUSS: readonly PresetGauss[] = [
  { id: "g7-5-21", libelle: "a=7, b=5, c=21", a: 7, b: 5, c: 21 },
  { id: "g6-5-30", libelle: "a=6, b=5, c=30", a: 6, b: 5, c: 30 },
  { id: "g6-4-3", libelle: "a=6, b=4, c=3 (contre-exemple)", a: 6, b: 4, c: 3 },
  { id: "g4-9-12", libelle: "a=4, b=9, c=12", a: 4, b: 9, c: 12 },
];

export function presetGauss(id: string | undefined): PresetGauss {
  return EXEMPLES_GAUSS.find((e) => e.id === id) ?? EXEMPLES_GAUSS[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreGauss = "applicable" | "trouverC" | "contreExemple" | "hypothese";

export interface DefiGauss {
  genre: GenreGauss;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
  c?: number;
  explication: string;
}

const GENRES: readonly GenreGauss[] = ["applicable", "trouverC", "contreExemple", "hypothese"];

export function genererDefiGauss(graine: number): DefiGauss {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "applicable": {
      const a = al.entier(4, 15);
      const b = al.entierSauf(3, 15, a);
      const c = al.entier(2, 30);
      const A = analyseGauss(a, b, c);
      return {
        genre,
        type: "choix",
        a,
        b,
        c,
        choix: ["Oui", "Non"],
        enonce: `On a $a=${a}$, $b=${b}$, $c=${c}$. Le théorème de Gauss permet-il de conclure directement que $${a}\\mid ${c}$ (les deux hypothèses doivent être vraies) ?`,
        indice: `Vérifie d'abord si ${a} divise ${b}×${c} = ${A.bc}, puis si PGCD(${a} ; ${b}) vaut 1.`,
        explication: `bc = ${A.bc} : ${a} ${A.h1 ? "divise" : "ne divise pas"} bc. PGCD(${a} ; ${b}) = ${A.d} : ${A.h2 ? "premiers entre eux" : "pas premiers entre eux"}. ${A.applicable ? "Les deux hypothèses sont vraies : le théorème s'applique." : "Une hypothèse au moins est fausse : le théorème ne permet pas de conclure."}`,
      };
    }
    case "trouverC": {
      let a = al.entier(3, 15);
      let b = al.entier(3, 15);
      while (pgcdNb(a, b) !== 1) {
        a = al.entier(3, 15);
        b = al.entier(3, 15);
      }
      let cmin = 1;
      while (!divise(a, b * cmin)) cmin++;
      return {
        genre,
        type: "nombre",
        a,
        b,
        enonce: `$${a}$ et $${b}$ sont premiers entre eux. Quel est le plus petit entier $c\\geqslant 1$ tel que $${a}\\mid ${b}c$ ?`,
        indice: `Par le théorème de Gauss, a | bc entraîne a | c : c doit être un multiple de ${a}.`,
        explication: `Si ${a} | ${b}c, comme PGCD(${a} ; ${b}) = 1, Gauss donne ${a} | c. Le plus petit multiple positif de ${a} est ${a}, et ${a}×${b} est bien divisible par ${a} : c = ${cmin}.`,
      };
    }
    case "contreExemple": {
      let a = al.entier(4, 24);
      let b = al.entier(4, 24);
      while (pgcdNb(a, b) === 1 || a === b) {
        a = al.entier(4, 24);
        b = al.entier(4, 24);
      }
      const ex = chasseContreExemples(a, b, a - 1);
      return {
        genre,
        type: "nombre",
        a,
        b,
        enonce: `Avec $a=${a}$ et $b=${b}$, trouve un entier $c$ compris entre $1$ et $${a - 1}$ tel que $${a}\\mid ${b}c$ mais $${a}\\nmid c$.`,
        indice: `PGCD(${a} ; ${b}) = ${pgcdNb(a, b)} : essaie c = ${a / pgcdNb(a, b)} (a divisé par le PGCD).`,
        explication: `Ici le PGCD vaut ${pgcdNb(a, b)} ≠ 1. Le nombre c = ${a}/${pgcdNb(a, b)} = ${a / pgcdNb(a, b)} convient : ${b}×${a / pgcdNb(a, b)} = ${(b * a) / pgcdNb(a, b)} est multiple de ${a}, mais ${a / pgcdNb(a, b)} ne l'est pas. Contre-exemples dans [1 ; ${a - 1}] : ${ex.join(", ")}.`,
      };
    }
    case "hypothese": {
      let a = al.entier(4, 24);
      let b = al.entier(4, 24);
      while (pgcdNb(a, b) === 1 || a === b) {
        a = al.entier(4, 24);
        b = al.entier(4, 24);
      }
      const cs = chasseContreExemples(a, b, a - 1);
      const c = al.parmi(cs);
      return {
        genre,
        type: "choix",
        a,
        b,
        c,
        choix: ["PGCD égal à 1", "PGCD différent de 1"],
        enonce: `On constate que $${a}\\mid ${b}\\times ${c}$ et pourtant $${a}\\nmid ${c}$. Que peux-tu affirmer sur $\\mathrm{PGCD}(${a},${b})$ ?`,
        indice: `Si le PGCD valait 1, le théorème de Gauss donnerait ${a} | ${c}.`,
        explication: `Si PGCD(${a} ; ${b}) valait 1, Gauss donnerait ${a} | ${c}, ce qui est faux. Donc le PGCD est différent de 1 : ici il vaut ${pgcdNb(a, b)}.`,
      };
    }
  }
}

export function verifierDefiGauss(defi: DefiGauss, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const { a, b } = defi;
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    let attendu: string;
    if (defi.genre === "applicable") attendu = analyseGauss(a, b, defi.c as number).applicable ? "Oui" : "Non";
    else attendu = pgcdNb(a, b) === 1 ? "PGCD égal à 1" : "PGCD différent de 1";
    return { ok: reponse === attendu, explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const c = l.valeur;
  if (defi.genre === "trouverC") {
    let cmin = 1;
    while (!divise(a, b * cmin)) cmin++;
    return { ok: c === cmin, explication: defi.explication };
  }
  return { ok: c >= 1 && c <= a - 1 && divise(a, b * c) && !divise(a, c), explication: defi.explication };
}
