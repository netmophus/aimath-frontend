/**
 * Logique pure de l'expérience « Systèmes dans ℤ/pℤ » (aucun React).
 * Système ax + by ≡ c, dx + ey ≡ f (mod p), 2 ≤ p ≤ 100, coefficients entiers relatifs |·| ≤ 999 ramenés dans [0, p−1].
 */

import { creerAlea } from "./alea";
import { egcd, estPremier, inverseMod, lireBorne, lireCouple, lireIntervalle, mod, pgcd } from "./entiersC";

export const P_MIN = 2;
export const P_MAX = 100;
export const COEF_MAX = 999;
/** Au plus 13 : la grille p × p est dessinée. */
export const P_GRILLE = 13;

export interface Systeme {
  p: number;
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

/** Ramène les six coefficients dans [0, p−1]. */
export function reduire(p: number, v: readonly [number, number, number, number, number, number]): Systeme {
  const [a, b, c, d, e, f] = v.map((x) => mod(x, p));
  return { p, a, b, c, d, e, f };
}

export const determinant = (s: Systeme): number => mod(s.a * s.e - s.b * s.d, s.p);

export interface Enumeration {
  points1: Array<[number, number]>;
  points2: Array<[number, number]>;
  solutions: Array<[number, number]>;
}

/** Teste les p² couples (x ; y) de {0..p−1}². */
export function enumerer(s: Systeme): Enumeration {
  const points1: Array<[number, number]> = [];
  const points2: Array<[number, number]> = [];
  const solutions: Array<[number, number]> = [];
  for (let x = 0; x < s.p; x++) {
    for (let y = 0; y < s.p; y++) {
      const o1 = mod(s.a * x + s.b * y, s.p) === s.c;
      const o2 = mod(s.d * x + s.e * y, s.p) === s.f;
      if (o1) points1.push([x, y]);
      if (o2) points2.push([x, y]);
      if (o1 && o2) solutions.push([x, y]);
    }
  }
  return { points1, points2, solutions };
}

export interface Analyse {
  delta: number;
  premier: boolean;
  /** Inverse de Δ modulo p, ou null. */
  deltaInv: number | null;
  /** x, y par la formule de Cramer si Δ est inversible. */
  cramer: { x: number; y: number } | null;
  /** PGCD(Δ, p). */
  pgcdDelta: number;
}

export function analyser(s: Systeme): Analyse {
  const delta = determinant(s);
  const deltaInv = inverseMod(delta, s.p);
  const cramer =
    deltaInv === null
      ? null
      : { x: mod(deltaInv * (s.c * s.e - s.b * s.f), s.p), y: mod(deltaInv * (s.a * s.f - s.c * s.d), s.p) };
  return { delta, premier: estPremier(s.p), deltaInv, cramer, pgcdDelta: pgcd(delta, s.p) };
}

// --- Étapes expliquées ------------------------------------------------------------------------------------

export interface EtapeSys {
  tex: string;
  explication: string;
}

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);

export const texSysteme = (s: Systeme): string => {
  const lin = (u: number, v: number) => `${u}x+${v}y`;
  return `\\begin{cases}${lin(s.a, s.b)}\\equiv ${s.c}\\\\ ${lin(s.d, s.e)}\\equiv ${s.f}\\end{cases}\\pmod{${s.p}}`;
};

export type MethodeSys = "cramer" | "elimination";

export function construireEtapes(s: Systeme, methode: MethodeSys): EtapeSys[] {
  const A = analyser(s);
  const { p } = s;
  const brut = s.a * s.e - s.b * s.d;
  const etapes: EtapeSys[] = [
    { tex: texSysteme(s), explication: `Les coefficients sont ramenés dans [0 ; ${p - 1}] : on cherche les couples (x ; y) de ℤ/${p}ℤ qui vérifient les deux congruences à la fois.` },
    {
      tex: `\\Delta=ae-bd=${s.a}\\times ${s.e}-${s.b}\\times ${s.d}=${brut}\\equiv ${A.delta}\\pmod{${p}}`,
      explication: `Le déterminant Δ = ae − bd vaut ${brut}, soit ${A.delta} modulo ${p}. ${A.premier ? `${p} est premier : Δ est inversible exactement quand Δ ≢ 0.` : `${p} n'est pas premier : Δ est inversible exactement quand PGCD(Δ ; ${p}) = 1.`}`,
    },
  ];
  if (A.deltaInv === null || !A.cramer) {
    const en = enumerer(s);
    const n = en.solutions.length;
    etapes.push({
      tex: `\\mathrm{PGCD}(${A.delta},${p})=${A.pgcdDelta}${A.pgcdDelta === p ? "" : "\\neq 1"}`,
      explication: A.premier
        ? `Δ ≡ 0 : Δ n'est pas inversible, la méthode de Cramer ne s'applique pas. Les deux « droites » sont parallèles ou confondues dans ℤ/${p}ℤ : soit aucun point commun, soit tous les points de la droite (${p} solutions), sauf si tous les coefficients sont nuls.`
        : `PGCD(Δ ; ${p}) = ${A.pgcdDelta} ≠ 1 : Δ n'est pas inversible modulo ${p}, on ne peut pas diviser par Δ. Le système peut avoir aucune solution ou plusieurs : on énumère.`,
    });
    etapes.push({
      tex: `\\text{${p}}^2=${p * p}\\ \\text{couples testés}\\ \\Rightarrow\\ ${n}\\ \\text{solution${n > 1 ? "s" : ""}}`,
      explication: n === 0 ? `Aucun des ${p * p} couples ne vérifie les deux congruences : le système est impossible.` : `${n} couple${n > 1 ? "s" : ""} sur ${p * p} vérifie${n > 1 ? "nt" : ""} les deux congruences${n === p ? ` : p = ${p} solutions, les points d'une droite de ℤ/${p}ℤ.` : n === p * p ? " : tous les couples conviennent (système nul)." : "."} ${n > 0 ? `Par exemple (${en.solutions[0][0]} ; ${en.solutions[0][1]}).` : ""}`,
    });
    return etapes;
  }
  const { x, y } = A.cramer;
  const di = A.deltaInv;
  const e1 = s.c * s.e - s.b * s.f;
  const e2 = s.a * s.f - s.c * s.d;
  const eg = egcd(A.delta, p);
  etapes.push({
    tex: p === 1 ? "" : `${A.delta}\\times ${par(eg.u)}+${p}\\times ${par(eg.v)}=1\\ \\Rightarrow\\ \\overline{\\Delta}^{-1}=\\overline{${di}}`,
    explication: `Δ = ${A.delta} est inversible modulo ${p}. Par Bézout, ${A.delta}×${par(eg.u)} + ${p}×${par(eg.v)} = 1, donc l'inverse de Δ est ${di} (car ${A.delta}×${di} = ${A.delta * di} ≡ 1).`,
  });
  if (methode === "cramer") {
    etapes.push({
      tex: `x\\equiv \\Delta^{-1}(ce-bf)=${di}\\times ${par(e1)}\\equiv ${x}\\pmod{${p}}`,
      explication: `Formule de Cramer : x ≡ Δ⁻¹(ce − bf). Ici ce − bf = ${s.c}×${s.e} − ${s.b}×${s.f} = ${e1}, donc x ≡ ${di} × ${par(e1)} ≡ ${x}.`,
    });
    etapes.push({
      tex: `y\\equiv \\Delta^{-1}(af-cd)=${di}\\times ${par(e2)}\\equiv ${y}\\pmod{${p}}`,
      explication: `y ≡ Δ⁻¹(af − cd) : af − cd = ${s.a}×${s.f} − ${s.c}×${s.d} = ${e2}, donc y ≡ ${di} × ${par(e2)} ≡ ${y}.`,
    });
  } else {
    etapes.push({
      tex: `e\\,L_1-b\\,L_2:\\ (ae-bd)x\\equiv ce-bf\\ \\Rightarrow\\ ${A.delta}x\\equiv ${mod(e1, p)}\\pmod{${p}}`,
      explication: `Élimination de y : on multiplie L₁ par e = ${s.e} et L₂ par b = ${s.b}, puis on soustrait. Il reste Δx ≡ ce − bf, c'est-à-dire ${A.delta}x ≡ ${mod(e1, p)}.`,
    });
    etapes.push({
      tex: `x\\equiv ${di}\\times ${mod(e1, p)}\\equiv ${x}\\pmod{${p}}`,
      explication: `On multiplie par l'inverse ${di} de Δ : x ≡ ${di} × ${mod(e1, p)} ≡ ${x}.`,
    });
    etapes.push({
      tex: `a\\,L_2-d\\,L_1:\\ (ae-bd)y\\equiv af-cd\\ \\Rightarrow\\ ${A.delta}y\\equiv ${mod(e2, p)}\\pmod{${p}}`,
      explication: `Élimination de x : on multiplie L₂ par a = ${s.a} et L₁ par d = ${s.d}, puis on soustrait : ${A.delta}y ≡ ${mod(e2, p)}.`,
    });
    etapes.push({
      tex: `y\\equiv ${di}\\times ${mod(e2, p)}\\equiv ${y}\\pmod{${p}}`,
      explication: `On multiplie par ${di} : y ≡ ${di} × ${mod(e2, p)} ≡ ${y}.`,
    });
  }
  etapes.push({
    tex: `${s.a}\\times ${x}+${s.b}\\times ${y}\\equiv ${mod(s.a * x + s.b * y, p)}\\ ;\\quad ${s.d}\\times ${x}+${s.e}\\times ${y}\\equiv ${mod(s.d * x + s.e * y, p)}\\pmod{${p}}`,
    explication: `Vérification avec (x ; y) = (${x} ; ${y}) : première équation ${mod(s.a * x + s.b * y, p)} = ${s.c}, seconde équation ${mod(s.d * x + s.e * y, p)} = ${s.f}. Solution unique : (${x} ; ${y}).`,
  });
  return etapes;
}

/** Dans le cas d'une solution unique, indice de l'étape où elle est trouvée (y), sinon index de la dernière étape. */
export const indiceSolution = (etapes: readonly EtapeSys[], unique: boolean): number => (unique ? etapes.length - 2 : etapes.length - 1);

// --- Saisie ------------------------------------------------------------------------------------------------

export const lireP = (t: string) => lireIntervalle(t, P_MIN, P_MAX, "p");
export const lireCoef = (t: string, nom: string) => lireBorne(t, COEF_MAX, nom);

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetSys {
  id: string;
  libelle: string;
  p: number;
  v: [number, number, number, number, number, number];
}

export const EXEMPLES_SYS: readonly PresetSys[] = [
  { id: "s1", libelle: "mod 5 : (0 ; 3)", p: 5, v: [2, 1, 3, 1, 2, 1] },
  { id: "s2", libelle: "mod 7", p: 7, v: [3, 2, 1, 1, 5, 4] },
  { id: "s3", libelle: "mod 11", p: 11, v: [4, 3, 2, 2, 5, 9] },
  { id: "s4", libelle: "sans solution (Δ ≡ 0)", p: 5, v: [2, 1, 3, 4, 2, 2] },
  { id: "s5", libelle: "p solutions (Δ ≡ 0)", p: 5, v: [2, 1, 3, 4, 2, 1] },
  { id: "s6", libelle: "mod 6 (Δ non inversible)", p: 6, v: [3, 2, 1, 1, 4, 5] },
];

export function presetSys(id: string | undefined): PresetSys {
  return EXEMPLES_SYS.find((e) => e.id === id) ?? EXEMPLES_SYS[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreSys = "determinant" | "solution" | "nombre" | "sansSolution";

export interface DefiSys {
  genre: GenreSys;
  type: "nombre" | "texte";
  enonce: string;
  indice: string;
  s: Systeme;
  explication: string;
  attendu?: number;
}

const GENRES: readonly GenreSys[] = ["determinant", "solution", "nombre", "sansSolution"];
const texEq = (s: Systeme) => `\\begin{cases}${s.a}x+${s.b}y\\equiv ${s.c}\\\\ ${s.d}x+${s.e}y\\equiv ${s.f}\\end{cases}\\pmod{${s.p}}`;

export function genererDefiSys(graine: number): DefiSys {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "determinant": {
      const p = al.parmi([5, 7, 11, 13]);
      const s = reduire(p, [al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1)]);
      const delta = determinant(s);
      return {
        genre, type: "nombre", s, attendu: delta,
        enonce: `Pour le système $${texEq(s)}$, calcule le déterminant $\\Delta=ae-bd$ modulo $${p}$ (donne un reste entre $0$ et $${p - 1}$).`,
        indice: `Δ = ${s.a}×${s.e} − ${s.b}×${s.d} ; ramène ensuite le résultat dans [0 ; ${p - 1}].`,
        explication: `Δ = ${s.a}×${s.e} − ${s.b}×${s.d} = ${s.a * s.e - s.b * s.d} ≡ ${delta} (mod ${p}).`,
      };
    }
    case "solution": {
      const p = al.parmi([5, 7, 11, 13]);
      let s = reduire(p, [1, 1, 1, 1, 1, 1]);
      for (let i = 0; i < 200; i++) {
        s = reduire(p, [al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1)]);
        if (determinant(s) !== 0) break;
      }
      const A = analyser(s);
      const cr = A.cramer ?? { x: 0, y: 0 };
      return {
        genre, type: "texte", s,
        enonce: `Résous dans $(\\mathbb{Z}/${p}\\mathbb{Z})^2$ : $${texEq(s)}$. Donne le couple solution sous la forme « x ; y » (restes entre $0$ et $${p - 1}$).`,
        indice: `Δ = ${A.delta}, inverse de Δ : ${A.deltaInv}. Puis x ≡ Δ⁻¹(ce − bf) et y ≡ Δ⁻¹(af − cd).`,
        explication: `Δ ≡ ${A.delta} est inversible (${p} premier), d'inverse ${A.deltaInv}. Cramer donne x ≡ ${cr.x} et y ≡ ${cr.y} : la solution est (${cr.x} ; ${cr.y}).`,
      };
    }
    case "nombre": {
      const p = al.parmi([5, 6, 7]);
      let s: Systeme;
      if (al.suivant() < 0.5) {
        const k = al.entier(2, p - 1);
        const a = al.entier(1, p - 1);
        const b = al.entier(0, p - 1);
        const c = al.entier(0, p - 1);
        s = reduire(p, [a, b, c, k * a, k * b, al.suivant() < 0.5 ? k * c : al.entier(0, p - 1)]);
      } else s = reduire(p, [al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1), al.entier(0, p - 1)]);
      const n = enumerer(s).solutions.length;
      return {
        genre, type: "nombre", s, attendu: n,
        enonce: `Combien de couples $(x\\,;\\,y)$ de $(\\mathbb{Z}/${p}\\mathbb{Z})^2$ vérifient $${texEq(s)}$ ? (donne 0 s'il n'y en a aucun)`,
        indice: `Calcule Δ = ae − bd modulo ${p} : s'il est inversible, la solution est unique ; sinon teste les ${p * p} couples ou compare les deux lignes.`,
        explication: `Δ ≡ ${determinant(s)} (mod ${p}). En testant les ${p * p} couples, on en trouve ${n} qui vérifient les deux congruences.`,
      };
    }
    case "sansSolution": {
      const p = al.parmi([5, 7]);
      const a = al.entier(1, p - 1);
      const b = al.entier(0, p - 1);
      const c = al.entier(0, p - 1);
      const k = al.entier(2, p - 1);
      const s = reduire(p, [a, b, c, k * a, k * b, 0]);
      return {
        genre, type: "nombre", s,
        enonce: `Dans le système $\\begin{cases}${a}x+${b}y\\equiv ${c}\\\\ ${s.d}x+${s.e}y\\equiv f\\end{cases}\\pmod{${p}}$, donne une valeur de $f$ (entre $0$ et $${p - 1}$) pour laquelle le système n'a AUCUNE solution.`,
        indice: `Ici Δ ≡ 0 : la deuxième ligne est ${k} fois la première. Il y a des solutions seulement si f ≡ ${k}×${c}.`,
        explication: `La deuxième ligne est ${k} fois la première pour x et y ; le système est possible seulement si f ≡ ${k}×${c} ≡ ${mod(k * c, p)} (mod ${p}). Toute autre valeur de f rend le système impossible.`,
      };
    }
  }
}

export function verifierDefiSys(defi: DefiSys, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "texte") {
    const c = lireCouple(reponse);
    if (!c) return { ok: false, explication: "Écris deux entiers séparés par un point-virgule, par exemple « 3 ; 1 ».", saisieInvalide: true };
    const { s } = defi;
    const ok = c.x >= 0 && c.x < s.p && c.y >= 0 && c.y < s.p && mod(s.a * c.x + s.b * c.y, s.p) === s.c && mod(s.d * c.x + s.e * c.y, s.p) === s.f;
    return { ok, explication: defi.explication };
  }
  const l = lireBorne(reponse, 999999, "un entier");
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  if (defi.genre === "sansSolution") {
    const { s } = defi;
    const f = l.valeur;
    if (f < 0 || f >= s.p) return { ok: false, explication: `La valeur de f doit être comprise entre 0 et ${s.p - 1}. ${defi.explication}` };
    const n = enumerer({ ...s, f }).solutions.length;
    return { ok: n === 0, explication: defi.explication };
  }
  return { ok: l.valeur === defi.attendu, explication: defi.explication };
}
