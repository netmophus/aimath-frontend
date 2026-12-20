/**
 * Logique pure de l'expérience « Coefficients de Bézout » (aucun React). Entiers relatifs |a|, |b| ≤ 9999 (petits `number` exacts).
 * Deux méthodes donnent le même couple (u ; v) : la remontée de l'algorithme d'Euclide et l'algorithme d'Euclide étendu (tableau).
 */

import type { LectureEntier } from "@/lib/arithmetique";

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";

export const BORNE_BEZOUT = 9999;

export type LectureBornee = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante (« − » ou « - », espaces) d'un entier de −max à max. */
export function lireBorne(texte: string, max = BORNE_BEZOUT): LectureBornee {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (Math.abs(l.valeur) > max) return { ok: false, erreur: `Choisis un entier entre −${max} et ${max}.` };
  return { ok: true, valeur: l.valeur };
}

/** Adapte une lecture bornée au type attendu par le champ `ChampEntier`. */
export function versLectureEntier(l: LectureBornee): LectureEntier {
  return l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l;
}

export function pgcdNb(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

const signe = (x: number) => (x < 0 ? -1 : 1);
const par = (x: number) => (x < 0 ? `(${x})` : String(x));

/** Combinaison linéaire c1·t1 + c2·t2 en KaTeX (les termes de coefficient nul sont omis ; coefficient ±1 simplifié). */
export function lin(c1: number, t1: string, c2: number, t2: string): string {
  const termes = [
    [c1, t1],
    [c2, t2],
  ] as const;
  let s = "";
  for (const [c, t] of termes) {
    if (c === 0) continue;
    const abs = Math.abs(c);
    const corps = abs === 1 ? t : `${abs}\\times ${t}`;
    s += s === "" ? (c < 0 ? `-${corps}` : corps) : c < 0 ? `-${corps}` : `+${corps}`;
  }
  return s === "" ? "0" : s;
}

// --- Euclide étendu (tableau) ------------------------------------------------------------------------------

export interface LigneEtendu {
  r: number;
  u: number;
  v: number;
  /** Quotient qui a produit cette ligne (null pour les deux lignes initiales). */
  q: number | null;
}

/** Tableau de l'algorithme étendu sur A = |a|, B = |b| (non simultanément nuls) : chaque ligne vérifie r = A·u + B·v ; la dernière a r = 0. */
export function tableauEtendu(a: number, b: number): LigneEtendu[] {
  const A = Math.abs(a);
  const B = Math.abs(b);
  const L: LigneEtendu[] = [
    { r: A, u: 1, v: 0, q: null },
    { r: B, u: 0, v: 1, q: null },
  ];
  while (L[L.length - 1].r !== 0) {
    const p = L[L.length - 2];
    const c = L[L.length - 1];
    const q = Math.floor(p.r / c.r);
    L.push({ r: p.r - q * c.r, u: p.u - q * c.u, v: p.v - q * c.v, q });
  }
  return L;
}

export interface SolutionBezout {
  d: number;
  /** a·u + b·v = d pour les entiers a, b d'origine (signes pris en compte). */
  u: number;
  v: number;
  /** Indice de la ligne du tableau qui porte d (dernier reste non nul). */
  ligneD: number;
}

export function solutionBezout(a: number, b: number): SolutionBezout {
  const L = tableauEtendu(a, b);
  let i = L.length - 1;
  while (L[i].r === 0) i--;
  return { d: L[i].r, u: signe(a) * L[i].u, v: signe(b) * L[i].v, ligneD: i };
}

/** Vrai si a·u + b·v = PGCD(a, b). */
export const estCoupleBezout = (a: number, b: number, u: number, v: number): boolean => a * u + b * v === pgcdNb(a, b);

/** Autres solutions : (u + k·b/d ; v − k·a/d). */
export function solutionK(a: number, b: number, k: number): { u: number; v: number } {
  const s = solutionBezout(a, b);
  return { u: s.u + (k * b) / s.d, v: s.v - (k * a) / s.d };
}

// --- Étapes ------------------------------------------------------------------------------------------------

export interface EtapeBezout {
  tex: string;
  explication: string;
  /** Méthode 2 : nombre de lignes du tableau visibles à cette étape. */
  nbLignes?: number;
  /** Nombre de restes r_0, r_1, … visibles dans le schéma à barres. */
  nbRestes: number;
  /** Indices des deux restes mis en évidence (paire en cours de substitution). */
  paire?: [number, number];
}

function textesSignes(a: number, b: number): string {
  const ar = Math.abs(a);
  const br = Math.abs(b);
  if (a >= 0 && b >= 0) return "";
  return ` Comme a ou b est négatif, on travaille d'abord avec ${ar} et ${br} (même PGCD), puis on corrigera les signes à la fin : si ${ar}·x + ${br}·y = d, alors a·(${signe(a)}x) + b·(${signe(b)}y) = d.`;
}

/** Méthode 1 : remontée de l'algorithme d'Euclide. */
export function etapesRemontee(a: number, b: number): EtapeBezout[] {
  const A = Math.abs(a);
  const B = Math.abs(b);
  const sol = solutionBezout(a, b);
  const d = sol.d;
  const etapes: EtapeBezout[] = [];
  if (B === 0 || A === 0) {
    const nonNul = A === 0 ? B : A;
    etapes.push({
      tex: `\\mathrm{PGCD}(${a},${b})=${d}`,
      explication: `L'un des deux nombres est nul : le PGCD est la valeur absolue de l'autre, ${nonNul}. Aucune division à faire.${textesSignes(a, b)}`,
      nbRestes: 2,
    });
    etapes.push({ tex: `${d}=${par(a)}\\times ${par(sol.u)}+${par(b)}\\times ${par(sol.v)}`, explication: `On choisit le coefficient 1 (ou −1 selon le signe) devant le nombre non nul et 0 devant l'autre.`, nbRestes: 2 });
    return etapes;
  }
  // Divisions successives : rem[k] = r_k, quo[i] avec r_{i-1} = q_i r_i + r_{i+1}.
  const rem = [A, B];
  const quo: number[] = [0];
  while (rem[rem.length - 1] !== 0) {
    const i = rem.length - 1;
    const q = Math.floor(rem[i - 1] / rem[i]);
    quo[i] = q;
    rem.push(rem[i - 1] - q * rem[i]);
  }
  const m = rem.length - 2; // indice du dernier reste non nul : rem[m] = d
  etapes.push({
    tex: `\\mathrm{PGCD}(${A},${B})=${d}`,
    explication: `On commence par l'algorithme d'Euclide : des divisions successives jusqu'à un reste nul. Le dernier reste non nul est le PGCD, ici ${d}. Puis on remonte les calculs pour écrire ${d} sous la forme ${a}u + ${b}v.${textesSignes(a, b)}`,
    nbRestes: 2,
  });
  for (let i = 1; i <= m; i++) {
    etapes.push({
      tex: `${rem[i - 1]}=${rem[i]}\\times ${quo[i]}+${rem[i + 1]}`,
      explication: `Division ${i} : ${rem[i - 1]} = ${rem[i]} × ${quo[i]} + ${rem[i + 1]}${rem[i + 1] === 0 ? ` : le reste est nul, l'algorithme s'arrête ; le dernier reste non nul est ${d}.` : "."}`,
      nbRestes: i + 2,
    });
  }
  if (m === 1) {
    etapes.push({
      tex: `${d}=${A}\\times 0+${B}\\times 1`,
      explication: `${B} divise ${A} : le PGCD est ${B} lui-même, donc ${d} = ${A}×0 + ${B}×1. Pas de remontée à faire.`,
      nbRestes: rem.length,
      paire: [0, 1],
    });
  } else {
    const iso: string[] = [];
    for (let i = 1; i < m; i++) iso.push(`${rem[i + 1]}&=${rem[i - 1]}-${rem[i]}\\times ${quo[i]}`);
    etapes.push({
      tex: `\\begin{aligned}${iso.join("\\\\")}\\end{aligned}`,
      explication: `On isole chaque reste non nul à partir des divisions : le reste = dividende − diviseur × quotient. La dernière ligne donne ${d} en fonction de ${rem[m - 2]} et ${rem[m - 1]}.`,
      nbRestes: rem.length,
    });
    let x = 1;
    let y = -quo[m - 1];
    let j = m - 1;
    etapes.push({
      tex: `${d}=${lin(x, String(rem[j - 1]), y, String(rem[j]))}`,
      explication: `On part de la dernière égalité : ${d} s'écrit avec les deux restes précédents, ${rem[j - 1]} et ${rem[j]}.`,
      nbRestes: rem.length,
      paire: [j - 1, j],
    });
    while (j >= 2) {
      const q = quo[j - 1];
      const nx = y;
      const ny = x - q * y;
      etapes.push({
        tex: `\\begin{aligned}${d}&=${lin(x, String(rem[j - 1]), y, `(${rem[j - 2]}-${q}\\times ${rem[j - 1]})`)}\\\\&=${lin(nx, String(rem[j - 2]), ny, String(rem[j - 1]))}\\end{aligned}`,
        explication: `On remplace ${rem[j]} par ${rem[j - 2]} − ${q}×${rem[j - 1]} (égalité isolée plus haut), puis on regroupe les termes en ${rem[j - 2]} et en ${rem[j - 1]}.`,
        nbRestes: rem.length,
        paire: [j - 2, j - 1],
      });
      x = nx;
      y = ny;
      j--;
    }
  }
  etapes.push({
    tex: `${d}=${par(a)}\\times ${par(sol.u)}+${par(b)}\\times ${par(sol.v)}`,
    explication:
      a >= 0 && b >= 0
        ? `Regroupement final : ${d} = ${a}u + ${b}v avec u = ${sol.u} et v = ${sol.v}.`
        : `Regroupement final avec les signes d'origine : u = ${sol.u} et v = ${sol.v}, car on a multiplié les coefficients par le signe de a et de b.`,
    nbRestes: rem.length,
    paire: [0, 1],
  });
  etapes.push({
    tex: `${a}\\times ${par(sol.u)}+${b}\\times ${par(sol.v)}=${a * sol.u}${b * sol.v < 0 ? "-" : "+"}${Math.abs(b * sol.v)}=${a * sol.u + b * sol.v}`,
    explication: `Vérification : on calcule ${a}u + ${b}v et on retrouve bien ${d} = PGCD(${a} ; ${b}).`,
    nbRestes: rem.length,
    paire: [0, 1],
  });
  return etapes;
}

/** Méthode 2 : Euclide étendu, une étape par ligne du tableau. */
export function etapesEtendu(a: number, b: number): EtapeBezout[] {
  const A = Math.abs(a);
  const B = Math.abs(b);
  const L = tableauEtendu(a, b);
  const sol = solutionBezout(a, b);
  const etapes: EtapeBezout[] = [
    {
      nbLignes: 2,
      tex: `${A}=${A}\\times 1+${B}\\times 0\\qquad ${B}=${A}\\times 0+${B}\\times 1`,
      explication: `On initialise le tableau avec les deux nombres (valeurs absolues) : ${A} = ${A}×1 + ${B}×0 et ${B} = ${A}×0 + ${B}×1. Dans chaque ligne, r = ${A}u + ${B}v.${textesSignes(a, b)}`,
      nbRestes: 2,
    },
  ];
  for (let i = 2; i < L.length; i++) {
    const p = L[i - 2];
    const c = L[i];
    const pp = L[i - 1];
    etapes.push({
      nbLignes: i + 1,
      tex: `q=${c.q}\\quad r=${p.r}-${c.q}\\times ${pp.r}=${c.r}\\quad u=${lin(1, String(p.u), -(c.q as number), `${par(pp.u)}`)}=${c.u}\\quad v=${lin(1, String(p.v), -(c.q as number), `${par(pp.v)}`)}=${c.v}`,
      explication: `Ligne ${i + 1} : q est le quotient de ${p.r} par ${pp.r}, soit ${c.q}. On soustrait q fois la ligne précédente à la ligne d'avant, pour r, pour u et pour v. Contrôle : ${A}×${par(c.u)} + ${B}×${par(c.v)} = ${A * c.u + B * c.v} = r.${c.r === 0 ? ` Le reste est nul : on s'arrête, le dernier reste non nul est ${sol.d}.` : ""}`,
      nbRestes: i + 1,
      paire: [i - 1, i],
    });
  }
  etapes.push({
    nbLignes: L.length,
    tex: `${sol.d}=${par(a)}\\times ${par(sol.u)}+${par(b)}\\times ${par(sol.v)}`,
    explication: `On lit la ligne du dernier reste non nul (${sol.d}) : ${sol.d} = ${A}×${L[sol.ligneD].u} + ${B}×${L[sol.ligneD].v}${a < 0 || b < 0 ? `, puis on corrige les signes : u = ${sol.u}, v = ${sol.v}` : ""}. Vérification : ${a}×${par(sol.u)} + ${b}×${par(sol.v)} = ${a * sol.u + b * sol.v}.`,
    nbRestes: L.length,
    paire: [sol.ligneD, sol.ligneD],
  });
  return etapes;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetBezout {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_BEZOUT: readonly PresetBezout[] = [
  { id: "e240-46", libelle: "240 et 46", a: 240, b: 46 },
  { id: "e35-18", libelle: "35 et 18 (premiers entre eux)", a: 35, b: 18 },
  { id: "e252-198", libelle: "252 et 198", a: 252, b: 198 },
  { id: "e1071-462", libelle: "1071 et 462", a: 1071, b: 462 },
  { id: "em15-6", libelle: "−15 et 6", a: -15, b: 6 },
];

export function presetBezout(id: string | undefined): PresetBezout {
  return EXEMPLES_BEZOUT.find((e) => e.id === id) ?? EXEMPLES_BEZOUT[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreBezout = "couple" | "autre" | "estBezout" | "complete";

export interface DefiBezout {
  genre: GenreBezout;
  type: "texte" | "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
  /** Couple donné dans l'énoncé (genres « autre », « estBezout », « complete »). */
  donne?: { u: number; v: number };
  explication: string;
}

const GENRES: readonly GenreBezout[] = ["couple", "autre", "estBezout", "complete"];

/** Lit « u ; v », « (u, v) » ou « u v ». */
export function lireCouple(texte: string): { ok: true; u: number; v: number } | { ok: false; erreur: string } {
  const t = texte.replace(/[−–]/g, "-").replace(/[()[\]]/g, " ").trim();
  const morceaux = t.split(/[;\s]+|,(?=\s*-?\d)/).filter((m) => m !== "");
  if (morceaux.length !== 2) return { ok: false, erreur: "Écris le couple sous la forme u ; v (par exemple 3 ; -5)." };
  const u = lireReponseEntier(morceaux[0]);
  const v = lireReponseEntier(morceaux[1]);
  if (!u.ok) return u;
  if (!v.ok) return v;
  return { ok: true, u: u.valeur, v: v.valeur };
}

export function genererDefiBezout(graine: number): DefiBezout {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  const a = al.entier(8, 70);
  const b = al.entierSauf(8, 70, a);
  const s = solutionBezout(a, b);
  const d = s.d;
  const k = al.entierSauf(-3, 3, 0);
  const autre = solutionK(a, b, k);
  switch (genre) {
    case "couple":
      return {
        genre,
        type: "texte",
        a,
        b,
        enonce: `Trouve un couple d'entiers $(u\\,;\\,v)$ tel que $${a}u + ${b}v = \\mathrm{PGCD}(${a},${b})$. Écris-le sous la forme « u ; v ».`,
        indice: `Fais l'algorithme d'Euclide sur ${a} et ${b}, puis remonte les calculs (ou remplis le tableau d'Euclide étendu).`,
        explication: `PGCD(${a} ; ${b}) = ${d} et ${a}×${par(s.u)} + ${b}×${par(s.v)} = ${a * s.u + b * s.v}. Le couple (${s.u} ; ${s.v}) convient ; tout couple qui vérifie l'égalité est accepté.`,
      };
    case "autre":
      return {
        genre,
        type: "texte",
        a,
        b,
        donne: { u: s.u, v: s.v },
        enonce: `Le couple $(${s.u}\\,;\\,${s.v})$ vérifie $${a}u + ${b}v = ${d}$. Donne un AUTRE couple $(u\\,;\\,v)$ qui vérifie aussi cette égalité. Écris-le sous la forme « u ; v ».`,
        indice: `Si (u ; v) convient, alors (u + k·b/d ; v − k·a/d) convient aussi pour tout entier k, avec d = ${d}.`,
        explication: `On ajoute b/d = ${b / d} à u et on retire a/d = ${a / d} à v : (${s.u + b / d} ; ${s.v - a / d}) convient, car ${a}×${par(s.u + b / d)} + ${b}×${par(s.v - a / d)} = ${a * (s.u + b / d) + b * (s.v - a / d)}.`,
      };
    case "estBezout": {
      const vrai = al.suivant() < 0.5;
      const u = vrai ? autre.u : autre.u + al.entier(1, 3);
      const v = autre.v;
      const oui = estCoupleBezout(a, b, u, v);
      return {
        genre,
        type: "choix",
        a,
        b,
        donne: { u, v },
        choix: ["Oui", "Non"],
        enonce: `Le couple $(${u}\\,;\\,${v})$ est-il un couple de Bézout pour $${a}$ et $${b}$, c'est-à-dire a-t-on $${a}\\times${par(u)} + ${b}\\times${par(v)} = \\mathrm{PGCD}(${a},${b})$ ?`,
        indice: `Calcule ${a}×${par(u)} + ${b}×${par(v)} et compare avec le PGCD de ${a} et ${b}.`,
        explication: `${a}×${par(u)} + ${b}×${par(v)} = ${a * u + b * v} et PGCD(${a} ; ${b}) = ${d} : ${oui ? "les deux valeurs sont égales, c'est un couple de Bézout" : "les deux valeurs sont différentes, ce n'est pas un couple de Bézout"}.`,
      };
    }
    case "complete": {
      return {
        genre,
        type: "nombre",
        a,
        b,
        donne: { u: autre.u, v: autre.v },
        enonce: `On sait que $${a}\\times${par(autre.u)} + ${b}\\times v = \\mathrm{PGCD}(${a},${b})$. Quelle est la valeur de $v$ ?`,
        indice: `Calcule le PGCD de ${a} et ${b}, puis résous ${a}×${par(autre.u)} + ${b}v = PGCD pour trouver v.`,
        explication: `PGCD(${a} ; ${b}) = ${d} ; ${b}v = ${d} − ${a}×${par(autre.u)} = ${d - a * autre.u}, donc v = ${(d - a * autre.u) / b}.`,
      };
    }
  }
}

export function verifierDefiBezout(defi: DefiBezout, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const { a, b } = defi;
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    const oui = defi.donne ? estCoupleBezout(a, b, defi.donne.u, defi.donne.v) : false;
    return { ok: reponse === (oui ? "Oui" : "Non"), explication: defi.explication };
  }
  if (defi.type === "nombre") {
    const l = lireReponseEntier(reponse);
    if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
    const u = defi.donne ? defi.donne.u : 0;
    return { ok: estCoupleBezout(a, b, u, l.valeur), explication: defi.explication };
  }
  const c = lireCouple(reponse);
  if (!c.ok) return { ok: false, explication: c.erreur, saisieInvalide: true };
  const ok = estCoupleBezout(a, b, c.u, c.v);
  if (ok && defi.genre === "autre" && defi.donne && c.u === defi.donne.u && c.v === defi.donne.v) {
    return { ok: false, explication: `C'est le couple de l'énoncé : il en faut un autre. ${defi.explication}` };
  }
  return { ok, explication: defi.explication };
}
