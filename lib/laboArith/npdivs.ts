/**
 * Logique pure de l'expérience « Divisions successives » (aucun React) : |n| ≤ 1 000 000.
 * On divise l'entier courant par des nombres premiers choisis jusqu'au quotient 1 ; le signe de n est séparé
 * (−n = −1 × |n|). 0, 1 et −1 n'ont pas de décomposition en facteurs premiers.
 * Les décompositions et les tests de primalité sont ceux de lib/premiers.ts.
 */

import { creerAlea } from "./alea";
import { lireBorne, type LectureBornee } from "./bezout";
import { lireReponseEntier } from "./multiples";
import { estPremier, facteursPremiers, memesFacteurs, type Facteurs } from "@/lib/premiers";

export const BORNE_DIVS = 1_000_000;

/** Lit un entier relatif |n| ≤ 1 000 000. */
export function lireNombreDivs(texte: string): LectureBornee {
  return lireBorne(texte, BORNE_DIVS);
}

export type CasDivs = { type: "special"; message: string } | { type: "ok"; signe: 1 | -1; abs: number };

/** Sépare le signe ; 0, 1 et −1 n'ont pas de décomposition en facteurs premiers. */
export function analyserCas(n: number): CasDivs {
  if (n === 0) return { type: "special", message: "0 n'a pas de décomposition en facteurs premiers : 0 est divisible par tous les entiers non nuls et aucun produit de nombres premiers ne vaut 0." };
  if (n === 1) return { type: "special", message: "1 n'a pas de décomposition en facteurs premiers : 1 n'est ni premier ni composé (c'est le produit de zéro facteur)." };
  if (n === -1) return { type: "special", message: "−1 n'a pas de décomposition en facteurs premiers : −1 est le seul signe, sans aucun facteur premier (−1 = −1 × 1)." };
  return { type: "ok", signe: n < 0 ? -1 : 1, abs: Math.abs(n) };
}

export interface PasDivision {
  dividende: number;
  p: number;
  quotient: number;
}

/** Liste des premiers (avec répétitions) dans l'ordre croissant ou décroissant. */
export function ordrePremiers(m: number, ordre: "croissant" | "decroissant"): number[] {
  const l: number[] = [];
  for (const { p, e } of facteursPremiers(m)) for (let i = 0; i < e; i++) l.push(p);
  return ordre === "croissant" ? l : l.reverse();
}

/** Divisions successives de m par les premiers donnés (dans cet ordre) ; arrêt au quotient 1. */
export function sequenceDivisions(m: number, ordre: number[]): PasDivision[] {
  const pas: PasDivision[] = [];
  let courant = m;
  for (const p of ordre) {
    if (courant === 1) break;
    if (courant % p !== 0) throw new RangeError(`${p} ne divise pas ${courant}`);
    pas.push({ dividende: courant, p, quotient: courant / p });
    courant /= p;
  }
  return pas;
}

export interface Comparaison {
  croissant: PasDivision[];
  decroissant: PasDivision[];
  memeFacteurs: boolean;
  quotientsA: number[];
  quotientsB: number[];
}

/** Même entier décomposé en commençant par le plus petit premier, puis par le plus grand. */
export function comparerOrdres(m: number): Comparaison {
  const croissant = sequenceDivisions(m, ordrePremiers(m, "croissant"));
  const decroissant = sequenceDivisions(m, ordrePremiers(m, "decroissant"));
  const grouper = (s: PasDivision[]) => regrouper(s.map((x) => x.p));
  return {
    croissant,
    decroissant,
    memeFacteurs: memesFacteurs(grouper(croissant), grouper(decroissant)),
    quotientsA: croissant.map((x) => x.quotient),
    quotientsB: decroissant.map((x) => x.quotient),
  };
}

/** Regroupe une liste de premiers en exposants, triés par premier croissant. */
export function regrouper(l: readonly number[]): Facteurs {
  const m = new Map<number, number>();
  for (const p of l) m.set(p, (m.get(p) ?? 0) + 1);
  return [...m.entries()].sort((x, y) => x[0] - y[0]).map(([p, e]) => ({ p, e }));
}

// --- Division d'un entier courant par un diviseur choisi ----------------------------------------------------

export interface EssaiDivision {
  /** "ok" : p premier qui divise ; "reste" : p premier qui ne divise pas ; "nonPremier" : p n'est pas premier ; "invalide". */
  genre: "ok" | "reste" | "nonPremier" | "invalide";
  dividende: number;
  diviseur: number;
  quotient: number;
  reste: number;
  message: string;
}

/** Teste la division de `dividende` par `diviseur` et explique le résultat. */
export function essayerDivision(dividende: number, diviseur: number): EssaiDivision {
  const base = { dividende, diviseur, quotient: 0, reste: 0 };
  if (!Number.isInteger(diviseur) || diviseur < 2) return { ...base, genre: "invalide", message: "Le diviseur doit être un nombre premier, donc un entier supérieur ou égal à 2." };
  if (!estPremier(diviseur)) {
    const d = facteursPremiers(diviseur)[0].p;
    return { ...base, genre: "nonPremier", message: `${diviseur} n'est pas premier (${diviseur} = ${d} × ${diviseur / d}) : on divise seulement par des nombres premiers. Essaie plutôt ${d}.` };
  }
  const q = Math.floor(dividende / diviseur);
  const r = dividende - diviseur * q;
  if (r === 0) return { genre: "ok", dividende, diviseur, quotient: q, reste: 0, message: `${dividende} = ${diviseur} × ${q} : le reste est 0, ${diviseur} divise ${dividende}.` };
  return {
    genre: "reste",
    dividende,
    diviseur,
    quotient: q,
    reste: r,
    message: `${dividende} = ${diviseur} × ${q} + ${r} avec un reste ${r} différent de 0 : ${diviseur} ne divise pas ${dividende}. Le quotient entier le plus proche est ${q} (${diviseur} × ${q} = ${diviseur * q}) et il manque ${diviseur - r} pour atteindre ${diviseur * (q + 1)}.`,
  };
}

export interface EtatManuel {
  courant: number;
  pas: PasDivision[];
}

export const etatInitial = (m: number): EtatManuel => ({ courant: m, pas: [] });
export const termine = (e: EtatManuel): boolean => e.courant === 1;

/** Applique une division choisie : l'état n'avance que si le diviseur est premier et divise le courant. */
export function diviser(etat: EtatManuel, p: number): { etat: EtatManuel; essai: EssaiDivision } {
  const essai = etat.courant === 1 ? { ...essayerDivision(1, p), genre: "invalide" as const, message: "Le quotient est déjà 1 : la décomposition est terminée." } : essayerDivision(etat.courant, p);
  if (essai.genre !== "ok") return { etat, essai };
  return { etat: { courant: essai.quotient, pas: [...etat.pas, { dividende: etat.courant, p, quotient: essai.quotient }] }, essai };
}

/** Écriture KaTeX du produit de facteurs premiers, avec signe séparé pour un entier négatif. */
export function texProduit(signe: 1 | -1, f: Facteurs): string {
  const corps = f.map(({ p, e }) => (e > 1 ? `${p}^{${e}}` : String(p))).join("\\times ");
  return signe < 0 ? `-1\\times ${corps}` : corps;
}

export function texEgalite(n: number, f: Facteurs): string {
  const c = analyserCas(n);
  return c.type === "ok" ? `${n}=${texProduit(c.signe, f)}` : `${n}`;
}

/** Version texte de la décomposition (pour les corrections). */
export function texteProduit(signe: 1 | -1, f: Facteurs): string {
  const corps = f.map(({ p, e }) => (e > 1 ? `${p}^${e}` : String(p))).join(" × ");
  return signe < 0 ? `−1 × ${corps}` : corps;
}

// --- Lecture d'une décomposition saisie ---------------------------------------------------------------------

export type LectureDecomposition = { ok: true; signe: 1 | -1; facteurs: Facteurs } | { ok: false; erreur: string };

const EXPOSANTS: Record<string, string> = { "²": "^2", "³": "^3", "⁴": "^4", "⁵": "^5", "⁶": "^6", "⁷": "^7", "⁸": "^8", "⁹": "^9" };

/** Lit « 2^3 × 3^2 × 5 », « 2*2*2*3*3*5 », « −1 × 2^2 × 3 × 7 » (tolérant : espaces, ×, x, *, ·, ², ³). */
export function lireDecomposition(texte: string): LectureDecomposition {
  let s = texte.toLowerCase().replace(/[−–—]/g, "-").replace(/[\s  ]/g, "");
  s = s.replace(/[²³⁴⁵⁶⁷⁸⁹]/g, (c) => EXPOSANTS[c]).replace(/[{}()]/g, "").replace(/[×x*·⋅]/g, "*");
  if (s === "") return { ok: false, erreur: "Écris une décomposition, par exemple 2^3 × 3^2 × 5." };
  let signe: 1 | -1 = 1;
  if (s.startsWith("-")) {
    signe = -1;
    s = s.slice(1);
  } else if (s.startsWith("+")) s = s.slice(1);
  const morceaux = s.split("*");
  if (signe === -1 && morceaux[0] === "1" && morceaux.length > 1) morceaux.shift();
  const liste: number[] = [];
  for (const m of morceaux) {
    const r = /^(\d{1,7})(?:\^(\d{1,2}))?$/.exec(m);
    if (!r) return { ok: false, erreur: `Je ne comprends pas « ${m} » : écris des facteurs comme 2, 3^2, 5 séparés par ×.` };
    const p = Number(r[1]);
    const e = r[2] ? Number(r[2]) : 1;
    if (p < 2) return { ok: false, erreur: "Les facteurs doivent être supérieurs ou égaux à 2 (1 n'est pas un nombre premier)." };
    if (e < 1 || e > 40) return { ok: false, erreur: "Exposant non valide (entre 1 et 40)." };
    for (let i = 0; i < e; i++) liste.push(p);
  }
  return { ok: true, signe, facteurs: regrouper(liste) };
}

/** La saisie représente-t-elle exactement la décomposition de n (signe compris) ? */
export function saisieEstDecomposition(texte: string, n: number): { ok: boolean; erreur?: string } {
  const c = analyserCas(n);
  if (c.type !== "ok") return { ok: false, erreur: c.message };
  const l = lireDecomposition(texte);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  return { ok: l.signe === c.signe && memesFacteurs(l.facteurs, facteursPremiers(c.abs)) };
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetDivs {
  id: string;
  libelle: string;
  n: number;
}

export const EXEMPLES_DIVS: readonly PresetDivs[] = [
  { id: "d360", libelle: "360", n: 360 },
  { id: "dm84", libelle: "−84 (nombre négatif)", n: -84 },
  { id: "d2310", libelle: "2 310", n: 2310 },
  { id: "d97", libelle: "97 (premier)", n: 97 },
  { id: "d0", libelle: "0 (cas particulier)", n: 0 },
];

export function presetDivs(id: string | undefined): PresetDivs {
  return EXEMPLES_DIVS.find((e) => e.id === id) ?? EXEMPLES_DIVS[0];
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreDivs = "plusPetit" | "decomposition" | "reste" | "nbDivisions" | "possible";
const GENRES: readonly GenreDivs[] = ["plusPetit", "decomposition", "reste", "nbDivisions", "possible"];

export interface DefiDivs {
  genre: GenreDivs;
  type: "nombre" | "texte" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  explication: string;
  /** Bonne réponse canonique (entier en texte, décomposition, ou intitulé du choix). */
  reponse: string;
  n: number;
}

const MAX_D = [60, 300, 2000, 30000, BORNE_DIVS];
const PREMIERS_TEST = [2, 3, 5, 7, 11, 13, 17, 19, 23];

function composite(al: ReturnType<typeof creerAlea>, max: number): number {
  for (let i = 0; i < 200; i++) {
    const n = al.entier(4, max);
    if (!estPremier(n)) return n;
  }
  return 360;
}

export function genererDefiDivs(graine: number): DefiDivs {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const d = Math.min(4, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g);
  switch (genre) {
    case "plusPetit": {
      const n = composite(al, MAX_D[d]);
      const f = facteursPremiers(n);
      return {
        genre,
        type: "nombre",
        n,
        reponse: String(f[0].p),
        enonce: `Quel est le plus petit nombre premier par lequel on peut diviser $${n}$ pour commencer sa décomposition ?`,
        indice: "Teste dans l'ordre 2, 3, 5, 7, … : le premier dont la division laisse un reste 0 convient.",
        explication: `${n} = ${f[0].p} × ${n / f[0].p} et aucun premier plus petit ne divise ${n} : la réponse est ${f[0].p}.`,
      };
    }
    case "decomposition": {
      const n0 = composite(al, MAX_D[d]);
      const n = d >= 2 && al.entier(0, 1) === 1 ? -n0 : n0;
      const c = analyserCas(n);
      const abs = c.type === "ok" ? c.abs : n0;
      const f = facteursPremiers(abs);
      const signe: 1 | -1 = n < 0 ? -1 : 1;
      const etapes = sequenceDivisions(abs, ordrePremiers(abs, "croissant")).map((x) => `${x.dividende} ÷ ${x.p} = ${x.quotient}`).join(" ; ");
      return {
        genre,
        type: "texte",
        n,
        reponse: texteProduit(signe, f).replace(/−/g, "-"),
        enonce: `Écris la décomposition de $${n}$ en facteurs premiers${n < 0 ? " (sépare le signe, par exemple « −1 × 2 × 3 »)" : " (par exemple « 2^3 × 5 »)"}.`,
        indice: n < 0 ? "Décompose d'abord la valeur absolue par divisions successives, puis écris −1 × … devant." : "Divise par 2 tant que c'est possible, puis par 3, 5, 7, … jusqu'au quotient 1.",
        explication: `${n < 0 ? `|${n}| = ${abs}. ` : ""}Divisions : ${etapes}. Donc ${n} = ${texteProduit(signe, f)}.`,
      };
    }
    case "reste": {
      const n = composite(al, MAX_D[d]);
      const candidats = PREMIERS_TEST.filter((p) => n % p !== 0 && p < n);
      const p = al.parmi(candidats.length ? candidats : [2]);
      const e = essayerDivision(n, p);
      return {
        genre,
        type: "nombre",
        n,
        reponse: String(e.reste),
        enonce: `On divise $${n}$ par le nombre premier $${p}$. Quel est le reste de la division euclidienne ?`,
        indice: `Cherche le plus grand multiple de ${p} qui ne dépasse pas ${n}, puis soustrais-le à ${n}.`,
        explication: e.message,
      };
    }
    case "nbDivisions": {
      const n0 = composite(al, MAX_D[d]);
      const n = d >= 2 && al.entier(0, 1) === 1 ? -n0 : n0;
      const seq = sequenceDivisions(n0, ordrePremiers(n0, "croissant"));
      return {
        genre,
        type: "nombre",
        n,
        reponse: String(seq.length),
        enonce: `Combien de divisions successives par des nombres premiers faut-il pour passer de $|${n}|$ au quotient $1$ ?`,
        indice: "Chaque division retire un facteur premier (avec répétition) : compte-les en tenant compte des exposants.",
        explication: `|${n}| = ${n0}. Divisions : ${seq.map((x) => `${x.dividende} ÷ ${x.p} = ${x.quotient}`).join(" ; ")}. Il y en a ${seq.length}.`,
      };
    }
    case "possible": {
      const comp = composite(al, MAX_D[d]);
      const premier = al.parmi([97, 101, 13, 31, 7, 89].filter((x) => x <= Math.max(MAX_D[d], 97)));
      const liste = [0, 1, -1, comp, -comp, premier, -premier];
      const n = al.parmi(liste);
      const c = analyserCas(n);
      const oui = c.type === "ok";
      const f = c.type === "ok" ? facteursPremiers(c.abs) : [];
      return {
        genre,
        type: "choix",
        n,
        choix: ["Oui", "Non"],
        reponse: oui ? "Oui" : "Non",
        enonce: `L'entier $${n}$ possède-t-il une décomposition en facteurs premiers (au sens du cours) ?`,
        indice: "0, 1 et −1 ne sont ni premiers ni composés. Un premier se décompose en lui-même ; un entier négatif se décompose à partir de sa valeur absolue.",
        explication: c.type === "ok" ? `Oui : ${n} = ${texteProduit(c.signe, f)}${f.length === 1 && f[0].e === 1 ? ` (${c.abs} est premier : un seul facteur)` : ""}.` : `Non : ${c.message}`,
      };
    }
  }
}

export function verifierDefiDivs(defi: DefiDivs, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.reponse, explication: defi.explication };
  }
  if (defi.type === "texte") {
    const l = lireDecomposition(reponse);
    if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
    const c = analyserCas(defi.n);
    const ok = c.type === "ok" && l.signe === c.signe && memesFacteurs(l.facteurs, facteursPremiers(c.abs));
    return { ok, explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === Number(defi.reponse), explication: defi.explication };
}
