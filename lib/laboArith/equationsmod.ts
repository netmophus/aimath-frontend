/**
 * Logique pure de l'expérience « Congruence ax ≡ b (mod n) » (aucun React).
 * |a|, |b| ≤ 9999 et 2 ≤ n ≤ 120 : entiers exacts, restes toujours dans [0, n−1].
 */

import { creerAlea } from "./alea";
import { divisionsEuclide, egcd, inverseMod, lireBorne, lireIntervalle, mod, pgcd, texDivisions } from "./entiersC";

export const COEF_MAX = 9999;
export const N_MIN = 2;
export const N_MAX = 120;

export interface ResolutionMod {
  a: number;
  b: number;
  n: number;
  /** Restes de a et b modulo n. */
  ar: number;
  br: number;
  d: number;
  solvable: boolean;
  /** Module réduit n/d, a/d et b/d (sur les restes). */
  n1: number;
  a1: number;
  b1: number;
  /** Inverse de a1 modulo n1 (0 si n1 = 1). */
  inv: number | null;
  /** Plus petite solution dans [0, n1−1]. */
  x0: number | null;
  /** Classes solutions modulo n, croissantes. */
  classes: number[];
}

export function resoudreCongruence(a: number, b: number, n: number): ResolutionMod {
  const ar = mod(a, n);
  const br = mod(b, n);
  const d = pgcd(ar, n);
  const solvable = br % d === 0;
  const n1 = n / d;
  const a1 = ar / d;
  const b1 = br / d;
  if (!solvable) return { a, b, n, ar, br, d, solvable, n1, a1, b1, inv: null, x0: null, classes: [] };
  const inv = inverseMod(a1, n1);
  const x0 = inv === null ? null : mod(inv * b1, n1);
  const classes: number[] = [];
  if (x0 !== null) for (let j = 0; j < d; j++) classes.push(x0 + n1 * j);
  return { a, b, n, ar, br, d, solvable, n1, a1, b1, inv, x0, classes };
}

/** Résolution par balayage : tous les x de [0, n−1] tels que ax ≡ b (mod n). */
export function solutionsParBalayage(a: number, b: number, n: number): number[] {
  const r: number[] = [];
  for (let x = 0; x < n; x++) if (mod(a * x, n) === mod(b, n)) r.push(x);
  return r;
}

/** Ligne de la table : [a·x mod n] pour x = 0..n−1. */
export function ligneProduits(a: number, n: number): number[] {
  return Array.from({ length: n }, (_, x) => mod(a * x, n));
}

// --- Étapes expliquées ------------------------------------------------------------------------------------

export interface EtapeEq {
  tex: string;
  explication: string;
}

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);

/** Méthode 1 : une étape par valeur de x (balayage). */
export function etapeBalayage(res: ResolutionMod, x: number): EtapeEq {
  const p = mod(res.a * x, res.n);
  const ok = p === res.br;
  return {
    tex: `${res.a}\\times ${par(x)}=${res.a * x}\\equiv ${p}\\pmod{${res.n}}${ok ? `\\ \\equiv ${res.br}` : `\\not\\equiv ${res.br}`}`,
    explication: ok ? `x = ${x} : ${res.a}x a pour reste ${p}, c'est bien le reste de b (${res.br}) : x = ${x} est solution.` : `x = ${x} : ${res.a}x a pour reste ${p}, différent du reste de b (${res.br}) : ce n'est pas une solution.`,
  };
}

/** Méthode 2 : Bézout et réduction. */
export function construireEtapesReduction(res: ResolutionMod): EtapeEq[] {
  const { a, b, n, ar, br, d } = res;
  const etapes: EtapeEq[] = [];
  etapes.push({
    tex: `${a}x\\equiv ${b}\\pmod{${n}}${ar !== a || br !== b ? `\\iff ${ar}x\\equiv ${br}\\pmod{${n}}` : ""}`,
    explication: ar !== a || br !== b ? `On remplace a et b par leurs restes modulo ${n} (compris entre 0 et ${n - 1}) : on cherche x tel que ${ar}x ≡ ${br} (mod ${n}).` : `On cherche les entiers x tels que ${a}x ≡ ${b} (mod ${n}).`,
  });
  etapes.push({
    tex: ar === 0 ? `d=\\mathrm{PGCD}(0,${n})=${n}` : `${texDivisions(divisionsEuclide(n, ar))}\\ \\Rightarrow\\ d=\\mathrm{PGCD}(${ar},${n})=${d}`,
    explication: `On calcule d = PGCD(a ; n) = ${d} (algorithme d'Euclide). Il règle le nombre de solutions.`,
  });
  etapes.push({
    tex: `${d}\\mid ${br}\\ ?\\quad ${br}=${d}\\times ${Math.floor(br / d)}${br % d === 0 ? "" : `+${br % d}`}`,
    explication: res.solvable ? `d = ${d} divise b = ${br} : il y a des solutions, exactement ${d} classes modulo ${n}.` : `d = ${d} ne divise pas b = ${br} : ax − b = ${n}q·… impossible, car ax − ny est toujours un multiple de ${d}. Aucune solution, quelle que soit la méthode.`,
  });
  if (!res.solvable) return etapes;
  etapes.push({
    tex: `${res.a1}x\\equiv ${res.b1}\\pmod{${res.n1}}`,
    explication: res.n1 === 1 ? `On divise par d = ${d} : le module devient ${n}/${d} = 1, et tous les entiers sont congrus modulo 1. Toute valeur de x convient.` : `On divise a, b ET le module par d = ${d} : (${ar}/${d})x ≡ ${br}/${d} (mod ${n}/${d}). Le module devient ${res.n1}, et maintenant PGCD(${res.a1} ; ${res.n1}) = 1 : a/d est inversible.`,
  });
  if (res.n1 === 1) {
    etapes.push({ tex: `x\\in\\mathbb{Z}\\quad\\Rightarrow\\ \\text{les }${n}\\text{ classes}`, explication: `Les ${n} classes de ℤ/${n}ℤ sont toutes solutions : ${res.d} = n solutions (a ≡ 0 et b ≡ 0).` });
    return etapes;
  }
  const e = egcd(res.a1, res.n1);
  etapes.push({
    tex: `${res.a1}\\times ${par(e.u)}+${res.n1}\\times ${par(e.v)}=1\\ \\Rightarrow\\ \\overline{${res.a1}}^{-1}=\\overline{${res.inv}}`,
    explication: `Bézout : ${res.a1}×${par(e.u)} + ${res.n1}×${par(e.v)} = 1, donc ${res.a1}×${par(e.u)} ≡ 1 (mod ${res.n1}). L'inverse de ${res.a1} modulo ${res.n1} est ${res.inv} (reste dans [0 ; ${res.n1 - 1}]).`,
  });
  etapes.push({
    tex: `x\\equiv ${res.inv}\\times ${res.b1}\\equiv ${res.x0}\\pmod{${res.n1}}`,
    explication: `On multiplie les deux membres par cet inverse : x ≡ ${res.inv} × ${res.b1} = ${(res.inv ?? 0) * res.b1} ≡ ${res.x0} (mod ${res.n1}).`,
  });
  etapes.push({
    tex: `x\\equiv ${res.x0}+${res.n1}k\\pmod{${n}},\\ k=0,\\ldots,${d - 1}\\quad\\Rightarrow\\ \\{${res.classes.slice(0, 10).join(",")}${res.classes.length > 10 ? ",\\ldots" : ""}\\}`,
    explication: `Modulo ${res.n1}, la solution est x ≡ ${res.x0}. Modulo ${n} (qui est ${d} fois plus grand), cela donne ${d} classes : ${res.classes.join(", ")}.`,
  });
  const x = res.classes[0];
  etapes.push({
    tex: `${ar}\\times ${x}=${ar * x}\\equiv ${mod(ar * x, n)}\\equiv ${br}\\pmod{${n}}`,
    explication: `Vérification avec x = ${x} : ${ar} × ${x} = ${ar * x}, de reste ${mod(ar * x, n)} dans la division par ${n}, c'est bien ${br}.`,
  });
  return etapes;
}

// --- Simplification ---------------------------------------------------------------------------------------

export interface Simplification {
  /** PGCD(|a|, |b|) ; 0 si a = b = 0. */
  g: number;
  /** h = PGCD(g, n) : facteur par lequel on divise le module. */
  h: number;
  aS: number;
  bS: number;
  nS: number;
  /** h = 1 : on peut diviser a et b par g en gardant le même module n. */
  memeModule: boolean;
  /** Nombre de solutions modulo n de l'équation de départ, de la version correctement simplifiée, de la version fautive (module non changé). */
  vraies: number;
  simplifiees: number;
  fautives: number;
  /** Solutions de la version fautive. */
  classesFautives: number[];
}

export function simplification(a: number, b: number, n: number): Simplification | null {
  const g = pgcd(a, b);
  if (g <= 1) return null;
  const h = pgcd(g, n);
  const aS = a / g;
  const bS = b / g;
  const nS = n / h;
  const vraies = solutionsParBalayage(a, b, n).length;
  const simplifiees = solutionsParBalayage(aS, bS, nS).length * h;
  const classesFautives = solutionsParBalayage(aS, bS, n);
  return { g, h, aS, bS, nS, memeModule: h === 1, vraies, simplifiees, fautives: classesFautives.length, classesFautives };
}

// --- Saisie ------------------------------------------------------------------------------------------------

export const lireCoefA = (t: string) => lireBorne(t, COEF_MAX, "a");
export const lireCoefB = (t: string) => lireBorne(t, COEF_MAX, "b");
export const lireModule = (t: string) => lireIntervalle(t, N_MIN, N_MAX, "n");

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetEq {
  id: string;
  libelle: string;
  a: number;
  b: number;
  n: number;
}

export const EXEMPLES_EQ: readonly PresetEq[] = [
  { id: "p1", libelle: "3x ≡ 5 (7)", a: 3, b: 5, n: 7 },
  { id: "p2", libelle: "4x ≡ 3 (10)", a: 4, b: 3, n: 10 },
  { id: "p3", libelle: "6x ≡ 9 (15)", a: 6, b: 9, n: 15 },
  { id: "p4", libelle: "6x ≡ 12 (9)", a: 6, b: 12, n: 9 },
  { id: "p5", libelle: "5x ≡ 1 (12)", a: 5, b: 1, n: 12 },
  { id: "p6", libelle: "0x ≡ 0 (5)", a: 0, b: 0, n: 5 },
];

export function presetEq(id: string | undefined): PresetEq {
  return EXEMPLES_EQ.find((e) => e.id === id) ?? EXEMPLES_EQ[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreEq = "nombre" | "resoudre" | "simplifiable" | "trouverB";

export interface DefiEq {
  genre: GenreEq;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
  n: number;
  explication: string;
  attendu: string;
}

const GENRES: readonly GenreEq[] = ["nombre", "resoudre", "simplifiable", "trouverB"];

export function genererDefiEq(graine: number): DefiEq {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "nombre": {
      const n = al.parmi([8, 9, 10, 12, 14, 15, 18, 20]);
      const a = al.entier(2, n - 1);
      let b = al.entier(0, n - 1);
      if (al.suivant() < 0.6) b = (al.entier(0, n - 1) * pgcd(a, n)) % n;
      const r = resoudreCongruence(a, b, n);
      return {
        genre, type: "nombre", a, b, n,
        enonce: `Combien de classes de solutions modulo $${n}$ a la congruence $${a}x\\equiv ${b}\\pmod{${n}}$ ? (donne 0 s'il n'y en a aucune)`,
        indice: `Calcule d = PGCD(${a} ; ${n}) : s'il divise ${b}, il y a exactement d solutions, sinon aucune.`,
        attendu: String(r.solvable ? r.d : 0),
        explication: `d = PGCD(${a} ; ${n}) = ${r.d}. ${r.solvable ? `${r.d} divise ${b} : il y a ${r.d} solution${r.d > 1 ? "s" : ""} modulo ${n}.` : `${r.d} ne divise pas ${b} : aucune solution.`}`,
      };
    }
    case "resoudre": {
      const n = al.parmi([7, 9, 11, 13, 15, 17, 19, 26]);
      let a = al.entier(2, n - 1);
      while (pgcd(a, n) !== 1) a = al.entier(2, n - 1);
      const x = al.entier(1, n - 1);
      const b = mod(a * x, n);
      return {
        genre, type: "nombre", a, b, n,
        enonce: `Résous $${a}x\\equiv ${b}\\pmod{${n}}$ : donne l'unique solution $x$ comprise entre $0$ et $${n - 1}$.`,
        indice: `PGCD(${a} ; ${n}) = 1 : cherche l'inverse de ${a} modulo ${n} (Bézout), puis multiplie par ${b}. Ou teste x = 0, 1, 2…`,
        attendu: String(x),
        explication: `${a} est inversible modulo ${n}. La solution est x = ${x} : ${a}×${x} = ${a * x} ≡ ${b} (mod ${n}).`,
      };
    }
    case "simplifiable": {
      const n = al.parmi([6, 7, 8, 9, 10, 11, 12, 15, 18]);
      const g = al.parmi([2, 3, 4, 5, 6]);
      const a = g * al.entier(1, 4);
      const b = g * al.entier(1, 5);
      const s = simplification(a, b, n);
      const gg = pgcd(a, b);
      const h = pgcd(gg, n);
      const oui = s !== null && s.memeModule;
      return {
        genre, type: "choix", a, b, n, choix: ["Oui", "Non"],
        enonce: `Dans $${a}x\\equiv ${b}\\pmod{${n}}$, on divise $${a}$ et $${b}$ par leur PGCD $${gg}$. Peut-on CONSERVER le même module $${n}$ ?`,
        indice: `Le module doit être divisé par PGCD(${gg} ; ${n}) : regarde si ce PGCD vaut 1.`,
        attendu: oui ? "Oui" : "Non",
        explication: oui ? `PGCD(${gg} ; ${n}) = 1 : le module ne change pas, ${a / gg}x ≡ ${b / gg} (mod ${n}) est équivalente.` : `PGCD(${gg} ; ${n}) = ${h} ≠ 1 : le module devient ${n}/${h} = ${n / h}. On obtient ${a / gg}x ≡ ${b / gg} (mod ${n / h}), et garder ${n} ferait perdre des solutions.`,
      };
    }
    case "trouverB": {
      const n = al.parmi([8, 10, 12, 14, 15, 18, 20]);
      let a = al.entier(2, n - 1);
      while (pgcd(a, n) === 1 || pgcd(a, n) === n) a = al.entier(2, n - 1);
      const d = pgcd(a, n);
      return {
        genre, type: "nombre", a, b: 0, n,
        enonce: `Donne une valeur de $b$ comprise entre $1$ et $${n - 1}$ pour laquelle $${a}x\\equiv b\\pmod{${n}}$ a au moins une solution.`,
        indice: `Il faut que PGCD(${a} ; ${n}) = ${d} divise b : prends un multiple de ${d}.`,
        attendu: String(d),
        explication: `d = PGCD(${a} ; ${n}) = ${d}. Les valeurs de b qui conviennent sont les multiples de ${d} (ici ${Array.from({ length: Math.floor((n - 1) / d) }, (_, i) => d * (i + 1)).join(", ")}).`,
      };
    }
  }
}

export function verifierDefiEq(defi: DefiEq, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireBorne(reponse, 999999, "un entier");
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  if (defi.genre === "trouverB") {
    const d = pgcd(defi.a, defi.n);
    const ok = l.valeur >= 1 && l.valeur <= defi.n - 1 && l.valeur % d === 0;
    return { ok, explication: defi.explication };
  }
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
