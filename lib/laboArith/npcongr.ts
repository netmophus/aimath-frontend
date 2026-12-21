/**
 * Logique pure de l'expérience « Inverses et équations ax ≡ b (mod n) » (aucun React).
 * Limites : |a|, |b| ≤ 9999 et 2 ≤ n ≤ 999 ; tous les calculs sont des `number` exacts (produits < 10^7).
 * Réutilise : inverses.ts (analyse d'inversibilité), equationsmod.ts (résolution), bezout.ts (Euclide étendu détaillé).
 */

import { estPremier } from "@/lib/premiers";

import { creerAlea } from "./alea";
import { etapesRemontee, solutionBezout } from "./bezout";
import { divisionsEuclide, lireBorne, lireIntervalle, mod, pgcd, texDivisions } from "./entiersC";
import { resoudreCongruence, type ResolutionMod } from "./equationsmod";
import { analyseInverse } from "./inverses";
import { lireReponseEntier } from "./multiples";

export const COEF_MAX_CONGR = 9999;
export const N_MIN_CONGR = 2;
export const N_MAX_CONGR = 999;
/** Au-delà, la figure (cercle ou rangée de classes) n'est pas dessinée. */
export const N_MAX_FIGURE = 60;

export const lireCoefCongr = (texte: string, nom: "a" | "b") => lireBorne(texte, COEF_MAX_CONGR, nom);
export const lireModuleCongr = (texte: string) => lireIntervalle(texte, N_MIN_CONGR, N_MAX_CONGR, "n");

export interface AnalyseCongr extends ResolutionMod {
  /** Nombre de solutions distinctes modulo n (0 si aucune). */
  nbSolutions: number;
  /** a ≡ 0 (mod n) : l'équation devient 0·x ≡ b. */
  aNul: boolean;
  /** a est inversible modulo n. */
  inversible: boolean;
  /** Inverse de a (reste de a) modulo n dans [1, n−1], si a est inversible. */
  inverseA: number | null;
}

export function analyseCongr(a: number, b: number, n: number): AnalyseCongr {
  const res = resoudreCongruence(a, b, n);
  const inv = analyseInverse(a, n);
  return {
    ...res,
    nbSolutions: res.solvable ? res.d : 0,
    aNul: res.ar === 0,
    inversible: inv.inversible,
    inverseA: inv.inverse,
  };
}

/** Résolution naïve (balayage de 0 à n−1) : sert de référence pour les tests. */
export function solutionsBalayage(a: number, b: number, n: number): number[] {
  const r: number[] = [];
  for (let x = 0; x < n; x++) if (mod(a * x, n) === mod(b, n)) r.push(x);
  return r;
}

export interface VerifSolution {
  x: number;
  produit: number;
  reste: number;
  cible: number;
  ok: boolean;
}

/** Substitution de chaque solution dans ax ≡ b (mod n). */
export function verifierSolutions(a: number, b: number, n: number, classes: readonly number[]): VerifSolution[] {
  return classes.map((x) => {
    const reste = mod(a * x, n);
    const cible = mod(b, n);
    return { x, produit: a * x, reste, cible, ok: reste === cible };
  });
}

/** Nombre de solutions modulo n par la formule du cours (d si d | b, 0 sinon), d = PGCD(a, n). */
export function nbSolutionsFormule(a: number, b: number, n: number): number {
  const d = pgcd(mod(a, n), n);
  return mod(b, n) % d === 0 ? d : 0;
}

// --- Comparaison module premier / module composé ----------------------------------------------------------

export interface BilanModule {
  n: number;
  premier: boolean;
  /** Valeurs de a de 1 à n−1 pour lesquelles il y a exactement une solution, aucune, ou plusieurs. */
  unique: number;
  aucune: number;
  plusieurs: number;
  /** Premier a (de 1 à n−1) qui n'est pas inversible, s'il existe. */
  premierNonInversible: number | null;
}

export function bilanModule(b: number, n: number): BilanModule {
  let unique = 0;
  let aucune = 0;
  let plusieurs = 0;
  let premierNonInversible: number | null = null;
  for (let a = 1; a < n; a++) {
    const k = nbSolutionsFormule(a, b, n);
    if (k === 1) unique++;
    else if (k === 0) aucune++;
    else plusieurs++;
    if (premierNonInversible === null && pgcd(a, n) !== 1) premierNonInversible = a;
  }
  return { n, premier: estPremier(n), unique, aucune, plusieurs, premierNonInversible };
}

/** Module de comparaison : le plus petit composé > n si n est premier ; sinon le plus grand premier < n. */
export function moduleDeComparaison(n: number): number {
  if (estPremier(n)) {
    let m = n + 1;
    while (estPremier(m)) m++;
    return m;
  }
  let m = n - 1;
  while (m >= 2 && !estPremier(m)) m--;
  return m;
}

// --- Étapes expliquées ------------------------------------------------------------------------------------

export interface EtapeCongr {
  tex: string;
  explication: string;
}

const par = (v: number) => (v < 0 ? `(${v})` : String(v));

export function etapesCongr(a: number, b: number, n: number): EtapeCongr[] {
  const A = analyseCongr(a, b, n);
  const { ar, br, d } = A;
  const e: EtapeCongr[] = [];
  const reduit = ar !== a || br !== b;
  e.push({
    tex: `${a}x\\equiv ${b}\\pmod{${n}}${reduit ? `\\iff ${ar}x\\equiv ${br}\\pmod{${n}}` : ""}`,
    explication: reduit
      ? `On remplace a et b par leurs restes modulo ${n} (entre 0 et ${n - 1}) : ${a} ≡ ${ar} et ${b} ≡ ${br}.`
      : `a = ${a} et b = ${b} sont déjà des restes modulo ${n}.`,
  });
  if (A.aNul) {
    e.push({
      tex: `0\\times x\\equiv ${br}\\pmod{${n}}`,
      explication: `Ici a ≡ 0 (mod ${n}) : le produit 0·x vaut toujours 0. PGCD(0 ; ${n}) = ${n}, et 0 n'a pas d'inverse.`,
    });
    e.push(
      A.solvable
        ? { tex: `0\\equiv 0\\pmod{${n}}\\ \\text{pour tout}\\ x`, explication: `b ≡ 0 : l'égalité 0 ≡ 0 est vraie pour tout x, donc les ${n} classes sont solutions.` }
        : { tex: `0\\not\\equiv ${br}\\pmod{${n}}`, explication: `b ≢ 0 : 0·x vaut 0, jamais ${br} modulo ${n}. Aucune solution.` },
    );
  } else {
    e.push({
      tex: `${texDivisions(divisionsEuclide(n, ar))}\\ \\Rightarrow\\ d=\\mathrm{PGCD}(${ar},${n})=${d}`,
      explication: `Algorithme d'Euclide : d = PGCD(${ar} ; ${n}) = ${d}. Il fixe le nombre de solutions.`,
    });
    e.push({
      tex: `${d}\\mid ${br}\\ ?\\quad ${br}=${d}\\times ${Math.floor(br / d)}${br % d === 0 ? "" : `+${br % d}`}`,
      explication: A.solvable
        ? `${d} divise ${br} : il y a exactement ${d} solution${d > 1 ? "s" : ""} modulo ${n}.`
        : `${d} ne divise pas ${br}. Or ${ar}x − ${n}y est toujours un multiple de ${d} : l'équation n'a aucune solution.`,
    });
    if (A.solvable) {
      const { a1, b1, n1 } = A;
      if (d > 1) {
        e.push({
          tex: `${a1}x\\equiv ${b1}\\pmod{${n1}}`,
          explication: `On divise ${ar}, ${br} ET le module ${n} par d = ${d} : ${ar}/${d} = ${a1}, ${br}/${d} = ${b1}, ${n}/${d} = ${n1}. Maintenant PGCD(${a1} ; ${n1}) = 1.`,
        });
      }
      for (const s of etapesRemontee(a1, n1)) e.push({ tex: s.tex, explication: `Bézout de ${a1} et ${n1} : ${s.explication}` });
      const s = solutionBezout(a1, n1);
      e.push({
        tex: `${a1}\\times ${par(s.u)}+${n1}\\times ${par(s.v)}=1\\ \\Rightarrow\\ ${a1}^{-1}\\equiv ${A.inv}\\pmod{${n1}}`,
        explication: `Modulo ${n1}, le terme en ${n1} disparaît : ${par(s.u)} est un inverse de ${a1}. Ramené dans [0 ; ${n1 - 1}], l'inverse est ${A.inv}.`,
      });
      e.push({
        tex: `x\\equiv ${A.inv}\\times ${b1}=${(A.inv ?? 0) * b1}\\equiv ${A.x0}\\pmod{${n1}}`,
        explication: `On multiplie les deux membres par l'inverse ${A.inv} : x ≡ ${A.inv} × ${b1} ≡ ${A.x0} (mod ${n1}).`,
      });
      e.push({
        tex: d > 1 ? `x\\equiv ${A.x0}+${n1}k\\pmod{${n}},\\ k=0,\\ldots,${d - 1}` : `x\\equiv ${A.x0}\\pmod{${n}}`,
        explication:
          d > 1
            ? `Modulo ${n}, qui est ${d} fois plus grand que ${n1}, la solution ${A.x0} + ${n1}k donne ${d} classes distinctes : ${A.classes.join(", ")}.`
            : `Le module n'a pas changé : une seule classe, x ≡ ${A.x0}.`,
      });
    }
  }
  if (A.solvable) {
    const v = verifierSolutions(a, b, n, A.classes);
    const montre = v.slice(0, 6);
    e.push({
      tex: montre.map((s) => `${par(a)}\\times ${s.x}=${s.produit}\\equiv ${s.reste}`).join("\\ ;\\ ") + (v.length > 6 ? "\\ ;\\ \\ldots" : ""),
      explication: `Vérification : on remplace x par chaque solution et on compare le reste de ${a}x modulo ${n} avec ${br}${v.length > 6 ? " (les 6 premières sont écrites ; la liste complète est donnée plus bas)" : ""}.`,
    });
  }
  return e;
}

// --- Saisie des réponses ----------------------------------------------------------------------------------

export type LectureReponse = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit un entier ; accepte aussi « aucune » (valeur 0). Tolère espaces et signe « − ». */
export function lireNombreOuAucune(texte: string): LectureReponse {
  const t = texte.trim().toLowerCase();
  if (t === "aucune" || t === "aucun" || t === "pas de solution") return { ok: true, valeur: 0 };
  return lireReponseEntier(texte);
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetCongr {
  id: string;
  libelle: string;
  a: number;
  b: number;
  n: number;
}

export const EXEMPLES_CONGR: readonly PresetCongr[] = [
  { id: "c3-4-7", libelle: "3x ≡ 4 (7)", a: 3, b: 4, n: 7 },
  { id: "c6-9-15", libelle: "6x ≡ 9 (15)", a: 6, b: 9, n: 15 },
  { id: "c4-3-8", libelle: "4x ≡ 3 (8) : aucune solution", a: 4, b: 3, n: 8 },
  { id: "c0-0-5", libelle: "0x ≡ 0 (5)", a: 0, b: 0, n: 5 },
  { id: "c7-1-26", libelle: "7x ≡ 1 (26) : inverse", a: 7, b: 1, n: 26 },
  { id: "c0-3-5", libelle: "0x ≡ 3 (5)", a: 0, b: 3, n: 5 },
];

export function presetCongr(id: string | undefined): PresetCongr {
  return EXEMPLES_CONGR.find((e) => e.id === id) ?? EXEMPLES_CONGR[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreCongr = "inverse" | "resoudre" | "compter" | "somme";
const GENRES: readonly GenreCongr[] = ["inverse", "resoudre", "compter", "somme"];
export const NB_TYPES_CONGR = GENRES.length;

export interface DefiCongr {
  genre: GenreCongr;
  type: "nombre";
  enonce: string;
  indice: string;
  a: number;
  b: number;
  n: number;
  /** Réponse attendue (pour « inverse » : un inverse valide, mais toute réponse correcte est acceptée). */
  attendu: number;
  explication: string;
}

const NMAX_NIVEAU = [12, 20, 40, 99];

export function genererDefiCongr(graine: number): DefiCongr {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const nMax = NMAX_NIVEAU[niveau];
  const al = creerAlea(g);
  const aPremierAvec = (n: number) => {
    let a = al.entier(2, n - 1);
    for (let i = 0; i < 500 && pgcd(a, n) !== 1; i++) a = al.entier(2, n - 1);
    return a;
  };
  switch (genre) {
    case "inverse": {
      const n = al.entier(5, nMax);
      const a = aPremierAvec(n);
      const A = analyseCongr(a, 1, n);
      const inv = A.inverseA as number;
      return {
        genre, type: "nombre", a, b: 1, n, attendu: inv,
        enonce: `Quel est l'inverse de $${a}$ modulo $${n}$, c'est-à-dire l'entier $x$ compris entre $1$ et $${n - 1}$ tel que $${a}x\\equiv 1\\pmod{${n}}$ ?`,
        indice: `Écris une relation de Bézout ${a}u + ${n}v = 1 avec l'algorithme d'Euclide, puis ramène u entre 1 et ${n - 1}.`,
        explication: `PGCD(${a} ; ${n}) = 1, donc ${a} est inversible. Bézout donne ${a}×${solutionBezout(a, n).u} + ${n}×${solutionBezout(a, n).v} = 1, d'où l'inverse ${inv} ; vérification : ${a}×${inv} = ${a * inv} = ${n}×${Math.floor((a * inv) / n)} + 1.`,
      };
    }
    case "resoudre": {
      const n = al.entier(5, nMax);
      const a = aPremierAvec(n);
      const x = al.entier(1, n - 1);
      const b = mod(a * x, n);
      const A = analyseCongr(a, b, n);
      return {
        genre, type: "nombre", a, b, n, attendu: x,
        enonce: `Résous $${a}x\\equiv ${b}\\pmod{${n}}$ : donne l'unique solution $x$ comprise entre $0$ et $${n - 1}$.`,
        indice: `PGCD(${a} ; ${n}) = 1 : calcule l'inverse de ${a} modulo ${n}, puis multiplie ${b} par cet inverse.`,
        explication: `L'inverse de ${a} modulo ${n} est ${A.inv}. Donc x ≡ ${A.inv}×${b} = ${(A.inv ?? 0) * b} ≡ ${A.x0} (mod ${n}). Vérification : ${a}×${A.x0} = ${a * (A.x0 as number)} ≡ ${mod(a * (A.x0 as number), n)}.`,
      };
    }
    case "compter": {
      const n = al.parmi([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30, 36, 45, 60].filter((v) => v <= Math.max(10, nMax)));
      let a = al.entier(0, n - 1);
      if (niveau < 2 && a === 0) a = al.entier(2, n - 1);
      let b = al.entier(0, n - 1);
      const dd = pgcd(a, n);
      if (al.suivant() < 0.5) b = (al.entier(0, n - 1) * dd) % n;
      const A = analyseCongr(a, b, n);
      return {
        genre, type: "nombre", a, b, n, attendu: A.nbSolutions,
        enonce: `Combien de solutions distinctes modulo $${n}$ a la congruence $${a}x\\equiv ${b}\\pmod{${n}}$ ? (réponds 0 s'il n'y en a aucune)`,
        indice: `Calcule d = PGCD(${a} ; ${n}). S'il divise ${b}, il y a d solutions ; sinon aucune.${a === 0 ? " Ici a ≡ 0 : regarde si b ≡ 0." : ""}`,
        explication: `d = PGCD(${a} ; ${n}) = ${A.d}. ${A.solvable ? `${A.d} divise ${A.br} : il y a ${A.d} solution${A.d > 1 ? "s" : ""} (${A.classes.join(", ")}).` : `${A.d} ne divise pas ${A.br} : aucune solution.`}`,
      };
    }
    case "somme": {
      const n = al.parmi([6, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 30, 36].filter((v) => v <= Math.max(10, nMax)));
      let a = al.entier(2, n - 1);
      for (let i = 0; i < 500 && (pgcd(a, n) === 1 || pgcd(a, n) === n); i++) a = al.entier(2, n - 1);
      const d = pgcd(a, n);
      const b = (al.entier(0, n - 1) * d) % n;
      const A = analyseCongr(a, b, n);
      const s = A.classes.reduce((u, v) => u + v, 0);
      return {
        genre, type: "nombre", a, b, n, attendu: s,
        enonce: `La congruence $${a}x\\equiv ${b}\\pmod{${n}}$ a plusieurs solutions modulo $${n}$. Donne la SOMME des solutions comprises entre $0$ et $${n - 1}$.`,
        indice: `d = PGCD(${a} ; ${n}) = ${d} divise ${b} : divise tout par ${d}, résous modulo ${n / d}, puis ajoute ${n / d} jusqu'à obtenir ${d} solutions.`,
        explication: `On obtient x ≡ ${A.x0} (mod ${A.n1}), donc les ${d} solutions sont ${A.classes.join(", ")}, de somme ${s}.`,
      };
    }
  }
}

export function verifierDefiCongr(defi: DefiCongr, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireNombreOuAucune(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const x = l.valeur;
  if (defi.genre === "inverse") return { ok: x >= 1 && x <= defi.n - 1 && mod(defi.a * x, defi.n) === 1, explication: defi.explication };
  return { ok: x === defi.attendu, explication: defi.explication };
}
