/**
 * Logique pure de l'expérience « Construire les diviseurs » (aucun React). On part de la décomposition en facteurs
 * premiers de n (n ≤ 100 000) ; un diviseur positif est un produit p₁^e₁ × … × pᵣ^eᵣ avec 0 ≤ eᵢ ≤ aᵢ. Le nombre de
 * diviseurs positifs est (a₁+1)…(aᵣ+1) : complément non exigible, découvert par choix indépendants d'exposants.
 */

import { estPremier, nombreDiviseurs, diviseurDepuisExposants, diviseursPositifs, facteursPremiers, type Facteurs } from "@/lib/premiers";
import { creerAlea } from "./alea";

export const N_MAX_NP = 100_000;

const SUPERSCRIPTS: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

/** Nettoie une saisie : espaces, signe « − », exposants en caractères supérieurs, signes de produit (× · * x). */
export function normaliserSaisie(texte: string): string {
  return texte
    .replace(/[\s  ]/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => SUPERSCRIPTS[c]).join(""))
    .replace(/[×·⋅*xX]/g, "*");
}

export type LectureEntree = { ok: true; n: number; f: Facteurs; source: "entier" | "decomposition" } | { ok: false; erreur: string };

/** Produit des p^e, ou null s'il dépasse N_MAX_NP (arrêt dès le dépassement : aucune boucle longue). */
function produitBorne(f: Facteurs): number | null {
  let v = 1;
  for (const { p, e } of f)
    for (let i = 0; i < e; i++) {
      v *= p;
      if (v > N_MAX_NP) return null;
    }
  return v;
}

/** Lit soit un entier 1 ≤ n ≤ 100 000, soit une décomposition « 2^3*3^2*5 » (aussi 2³×3²×5). Chaque facteur doit être premier. */
export function lireEntree(texte: string): LectureEntree {
  const t = normaliserSaisie(texte);
  if (t === "") return { ok: false, erreur: "Saisis un entier ou une décomposition comme 2^3 × 3^2 × 5." };
  if (/^\d+$/.test(t)) {
    if (t.length > 7) return { ok: false, erreur: `Choisis un entier entre 1 et ${N_MAX_NP.toLocaleString("fr-FR")}.` };
    const n = Number(t);
    if (n < 1 || n > N_MAX_NP) return { ok: false, erreur: `Choisis un entier entre 1 et ${N_MAX_NP.toLocaleString("fr-FR")}.` };
    return { ok: true, n, f: facteursPremiers(n), source: "entier" };
  }
  const f: Facteurs = [];
  for (const morceau of t.split("*")) {
    const m = /^(\d+)(?:\^(\d+))?$/.exec(morceau);
    if (!m || m[1].length > 7) return { ok: false, erreur: "Écris la décomposition sous la forme 2^3*3^2*5 (premiers et exposants entiers)." };
    const p = Number(m[1]);
    const e = m[2] === undefined ? 1 : Number(m[2]);
    if (!estPremier(p)) return { ok: false, erreur: `${p} n'est pas un nombre premier : une décomposition n'utilise que des facteurs premiers.` };
    if (m[2] !== undefined && (m[2].length > 2 || e < 1)) return { ok: false, erreur: "Chaque exposant doit être un entier supérieur ou égal à 1 (au plus 16)." };
    if (e > 16) return { ok: false, erreur: "Chaque exposant doit être au plus 16 (le produit reste ≤ 100 000)." };
    if (f.some((x) => x.p === p)) return { ok: false, erreur: `Le premier ${p} apparaît deux fois : regroupe ses exposants.` };
    f.push({ p, e });
  }
  f.sort((x, y) => x.p - y.p);
  const n = produitBorne(f);
  if (n === null) return { ok: false, erreur: `Le produit dépasse ${N_MAX_NP.toLocaleString("fr-FR")} : choisis une décomposition plus petite.` };
  return { ok: true, n, f, source: "decomposition" };
}

/** Écriture KaTeX d'une décomposition (« 2^{3}\times 3^{2}\times 5 » ; 1 pour la décomposition vide). */
export function texDecomp(f: Facteurs): string {
  if (f.length === 0) return "1";
  return f.map(({ p, e }) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join("\\times ");
}

/** Écriture en texte brut (« 2^3 × 3^2 × 5 »). */
export function texteDecomp(f: Facteurs): string {
  if (f.length === 0) return "1";
  return f.map(({ p, e }) => (e === 1 ? `${p}` : `${p}^${e}`)).join(" × ");
}

export const valeurDecomp = (f: Facteurs): number => f.reduce((acc, { p, e }) => acc * p ** e, 1);

/** Nombre de diviseurs positifs : produit des (aᵢ+1). */
export const nbDiviseursPositifs = (f: Facteurs): number => nombreDiviseurs(f);

/** Exposants d'un diviseur ramenés dans [0 ; aᵢ] (la saisie ne peut pas sortir des exposants disponibles). */
export function borner(f: Facteurs, exposants: readonly number[]): number[] {
  return f.map(({ e }, i) => Math.max(0, Math.min(e, Math.trunc(exposants[i] ?? 0))));
}

export const diviseurConstruit = (f: Facteurs, exposants: readonly number[]): number => diviseurDepuisExposants(f, borner(f, exposants));

/** Diviseurs de n dans ℤ : −n, …, −1, 1, …, n (ordre croissant). */
export function diviseursZ(f: Facteurs): number[] {
  const pos = diviseursPositifs(valeurDecomp(f));
  return [...pos.map((d) => -d).reverse(), ...pos];
}

/** Toutes les combinaisons d'exposants (au plus 128 pour n ≤ 100 000), dans l'ordre lexicographique. */
export function combinaisons(f: Facteurs): number[][] {
  let res: number[][] = [[]];
  for (const { e } of f) {
    const suite: number[][] = [];
    for (const r of res) for (let k = 0; k <= e; k++) suite.push([...r, k]);
    res = suite;
  }
  return res;
}

/** Valeur de la case (e₁, e₂, e₃) de la grille des choix : les exposants des autres premiers sont 0. */
export function valeurCase(f: Facteurs, e1: number, e2 = 0, e3 = 0): number {
  return diviseurDepuisExposants(f, [e1, e2, e3, ...f.slice(3).map(() => 0)]);
}

export interface EtapeFormule {
  /** Nombre de premiers pris en compte à cette étape (le tableau des choix correspond). */
  nbPremiers: number;
  tex: string;
  texte: string;
}

/** Étapes de découverte : un seul premier, puis deux, puis trois…, enfin la formule (complément non exigible). */
export function etapesFormule(f: Facteurs): EtapeFormule[] {
  if (f.length === 0)
    return [{ nbPremiers: 0, tex: "n=1\\ \\Rightarrow\\ \\text{un seul diviseur positif : }1", texte: "1 n'a aucun facteur premier : il n'y a aucun exposant à choisir, donc un seul diviseur positif, 1 (le produit vide vaut 1)." }];
  const etapes: EtapeFormule[] = [];
  let produit = 1;
  const facteursTex: string[] = [];
  f.forEach(({ p, e }, i) => {
    produit *= e + 1;
    facteursTex.push(`(${e}+1)`);
    let texte: string;
    if (i === 0)
      texte = `Un seul premier : ${p}^${e}. Un diviseur est ${p}^k avec k = 0, 1, …, ${e} : l'exposant a ${e + 1} choix possibles, donc ${e + 1} diviseurs positifs (${Array.from({ length: e + 1 }, (_, k) => p ** k).join(", ")}).`;
    else if (i === 1)
      texte = `On ajoute le premier ${p} (exposant jusqu'à ${e}). Pour chacun des ${f[0].e + 1} choix de l'exposant de ${f[0].p}, l'exposant de ${p} a ${e + 1} choix, indépendamment du premier : le tableau a ${f[0].e + 1} lignes et ${e + 1} colonnes, soit ${produit} cases, donc ${produit} diviseurs.`;
    else
      texte = `On ajoute le premier ${p} (exposant jusqu'à ${e}). Chaque combinaison précédente (${produit / (e + 1)} en tout) peut être complétée de ${e + 1} façons : le nombre de combinaisons est multiplié par ${e + 1} et vaut ${produit}.`;
    etapes.push({ nbPremiers: i + 1, tex: `${facteursTex.join("\\times ")}=${produit}`, texte });
  });
  etapes.push({
    nbPremiers: f.length,
    tex: `d(n)=${f.map((x) => `(a_{${f.indexOf(x) + 1}}+1)`).join("")}=${facteursTex.join("")}=${produit}`,
    texte: `Conclusion : les choix d'exposants sont indépendants, donc on multiplie les nombres de choix : ${f.map(({ e }) => e + 1).join(" × ")} = ${produit} diviseurs positifs, soit ${2 * produit} dans ℤ (chaque diviseur positif d a son opposé −d). Cette formule est un complément non exigible.`,
  });
  return etapes;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetDiviseurs {
  id: string;
  libelle: string;
  texte: string;
}

export const EXEMPLES_DIVISEURS_NP: readonly PresetDiviseurs[] = [
  { id: "d360", libelle: "360 = 2³×3²×5", texte: "2^3*3^2*5" },
  { id: "d12", libelle: "12", texte: "12" },
  { id: "d100", libelle: "100", texte: "100" },
  { id: "d97", libelle: "97 (premier)", texte: "97" },
  { id: "d2520", libelle: "2520", texte: "2520" },
];

export function presetDiviseursNp(id: string | undefined): PresetDiviseurs {
  return EXEMPLES_DIVISEURS_NP.find((e) => e.id === id) ?? EXEMPLES_DIVISEURS_NP[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDivNp = "compter" | "dansZ" | "multiples" | "reconnaitre";
const GENRES: readonly GenreDivNp[] = ["compter", "dansZ", "multiples", "reconnaitre"];

export interface DefiDivNp {
  genre: GenreDivNp;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  n: number;
  f: Facteurs;
  /** Bonne réponse (un entier, ou un des choix). */
  bonne: string;
  explication: string;
}

const PREMIERS_DEFI = [2, 3, 5, 7, 11] as const;

function tirerDecomposition(graine: number, niveau: number): Facteurs {
  const al = creerAlea(graine * 7 + 3);
  const nbP = [1, 2, 2, 3][niveau];
  const emax = [3, 3, 4, 4][niveau];
  for (let essai = 0; essai < 60; essai++) {
    const pool: number[] = [...PREMIERS_DEFI];
    const choisis: number[] = [];
    for (let i = 0; i < nbP; i++) choisis.push(pool.splice(al.entier(0, pool.length - 1), 1)[0]);
    const f = choisis.sort((x, y) => x - y).map((p) => ({ p, e: al.entier(1, emax) }));
    if ((produitBorne(f) ?? 0) > 0 && valeurDecomp(f) >= 2) return f;
  }
  return [{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }];
}

export function genererDefiDivNp(graine: number): DefiDivNp {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const f = tirerDecomposition(g, niveau);
  const n = valeurDecomp(f);
  const d = nombreDiviseurs(f);
  const produitTexte = f.map(({ e }) => `(${e}+1)`).join(" × ");
  const base = `$n=${texDecomp(f)}=${n}$`;
  switch (genre) {
    case "compter":
      return {
        genre,
        type: "nombre",
        n,
        f,
        bonne: String(d),
        enonce: `${base}. Combien $n$ a-t-il de diviseurs positifs ?`,
        indice: "Pour chaque premier, compte les valeurs possibles de l'exposant (de 0 à son exposant), puis multiplie : les choix sont indépendants.",
        explication: `Nombre de choix : ${produitTexte} = ${f.map(({ e }) => e + 1).join(" × ")} = ${d} diviseurs positifs.`,
      };
    case "dansZ":
      return {
        genre,
        type: "nombre",
        n,
        f,
        bonne: String(2 * d),
        enonce: `${base}. Combien $n$ a-t-il de diviseurs dans $\\mathbb{Z}$ (positifs et négatifs) ?`,
        indice: "Chaque diviseur positif d a un opposé −d, qui est aussi un diviseur.",
        explication: `Diviseurs positifs : ${produitTexte} = ${d}. Dans ℤ, chacun apparaît avec son opposé : 2 × ${d} = ${2 * d}.`,
      };
    case "multiples": {
      const p = f[0].p;
      const reponse = diviseursPositifs(n).filter((x) => x % p === 0).length;
      return {
        genre,
        type: "nombre",
        n,
        f,
        bonne: String(reponse),
        enonce: `${base}. Combien de diviseurs positifs de $n$ sont des multiples de $${p}$ ?`,
        indice: `Un diviseur est multiple de ${p} quand l'exposant de ${p} est au moins 1 : combien de valeurs reste-t-il pour cet exposant ?`,
        explication: `L'exposant de ${p} doit être entre 1 et ${f[0].e} : ${f[0].e} choix ; les autres premiers gardent leurs choix (${f.slice(1).map(({ e }) => `${e}+1`).join(" ; ") || "aucun autre"}). Total : ${[f[0].e, ...f.slice(1).map(({ e }) => e + 1)].join(" × ")} = ${reponse}.`,
      };
    }
    case "reconnaitre": {
      const al = creerAlea(g * 13 + 5);
      const divs = diviseursPositifs(n).filter((x) => x > 1 && x < n);
      const bon = divs.length > 0 ? al.parmi(divs) : n;
      const pool = new Set<number>();
      for (const { p } of f) pool.add(bon * p);
      for (const q of [2, 3, 5, 7, 11, 13]) pool.add(n * q);
      for (const delta of [1, 2, 3]) pool.add(n + delta);
      const faux = [...pool].filter((x) => x > 1 && n % x !== 0 && x !== bon);
      const tires = new Set<number>();
      let garde = 0;
      while (tires.size < 3 && garde++ < 100) tires.add(al.parmi(faux));
      const options = [bon, ...tires].sort((x, y) => x - y);
      return {
        genre,
        type: "choix",
        n,
        f,
        bonne: String(bon),
        choix: options.map(String),
        enonce: `${base}. Lequel de ces nombres est un diviseur de $n$ ?`,
        indice: "Un diviseur de n n'utilise que les premiers de n, avec des exposants qui ne dépassent pas ceux de n.",
        explication: `${bon} = ${texteDecomp(facteursPremiers(bon))} : ses exposants ne dépassent pas ceux de ${n} = ${texteDecomp(f)}. Les autres ont un exposant trop grand ou un autre facteur premier (vérifie : ${n} ÷ ${bon} = ${n / bon}).`,
      };
    }
  }
}

export function lireNombre(texte: string): { ok: true; valeur: number } | { ok: false; erreur: string } {
  const t = texte.replace(/[\s  ]/g, "").replace(/[−–]/g, "-");
  if (!/^-?\d{1,9}$/.test(t)) return { ok: false, erreur: "Écris un entier (chiffres seulement)." };
  return { ok: true, valeur: Number(t) };
}

export function verifierDefiDivNp(defi: DefiDivNp, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse.trim() === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse.trim() === defi.bonne, explication: defi.explication };
  }
  const l = lireNombre(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === Number(defi.bonne), explication: defi.explication };
}
