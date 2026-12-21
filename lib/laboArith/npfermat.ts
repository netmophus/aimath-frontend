/**
 * Logique pure de l'expérience « Petit théorème de Fermat » (APPROFONDISSEMENT : hors programme enregistré ; aucun React).
 * Limites : module m de 2 à 999, base a de 0 à 999, exposant k de 0 à 1 000 000. Produits intermédiaires < 10^6 : entiers exacts.
 * Exponentiation modulaire par carrés successifs : au plus 20 itérations, jamais de boucle sur l'exposant.
 */

import { estPremier } from "@/lib/premiers";

import { creerAlea } from "./alea";
import { lireIntervalle, mod, pgcd } from "./entiersC";
import { lireReponseEntier } from "./multiples";

export const M_MIN_FERMAT = 2;
export const M_MAX_FERMAT = 999;
export const A_MAX_FERMAT = 999;
export const K_MAX_FERMAT = 1_000_000;
/** Nombre maximal de puissances successives détaillées une à une dans l'animation. */
export const K_DETAIL_MAX = 24;

export const lireModuleFermat = (t: string) => lireIntervalle(t, M_MIN_FERMAT, M_MAX_FERMAT, "le module");
export const lireBaseFermat = (t: string) => lireIntervalle(t, 0, A_MAX_FERMAT, "a");
export const lireExposantFermat = (t: string) => lireIntervalle(t, 0, K_MAX_FERMAT, "l'exposant");

/** a^e mod n par carrés successifs (n ≥ 1, e ≥ 0, n ≤ 99 999 pour que les produits restent exacts). */
export function puissanceMod(a: number, e: number, n: number): number {
  if (n === 1) return 0;
  let r = 1;
  let b = mod(a, n);
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % n;
    b = (b * b) % n;
    k = Math.floor(k / 2);
  }
  return r;
}

export interface LigneCarres {
  /** Rang i : on calcule a^(2^i). */
  i: number;
  /** Bit i de l'exposant. */
  bit: number;
  /** a^(2^i) mod n. */
  base: number;
  /** Résultat partiel (produit des a^(2^i) pour les bits à 1 déjà vus) mod n. */
  partiel: number;
}

export interface TraceExponentiation {
  a: number;
  e: number;
  n: number;
  binaire: string;
  lignes: LigneCarres[];
  resultat: number;
}

/** Détail des carrés successifs de a^e mod n (lecture des bits de e du poids faible au poids fort). */
export function traceExponentiation(a: number, e: number, n: number): TraceExponentiation {
  const lignes: LigneCarres[] = [];
  let base = mod(a, n);
  let partiel = 1 % n;
  let k = e;
  let i = 0;
  if (e === 0) return { a, e, n, binaire: "0", lignes: [{ i: 0, bit: 0, base, partiel }], resultat: partiel };
  while (k > 0) {
    const bit = k % 2;
    if (bit === 1) partiel = (partiel * base) % n;
    lignes.push({ i, bit, base, partiel });
    base = (base * base) % n;
    k = Math.floor(k / 2);
    i++;
  }
  return { a, e, n, binaire: e.toString(2), lignes, resultat: partiel };
}

export interface PuissanceReste {
  k: number;
  reste: number;
}

/** a^k mod n pour k = 0..kmax (itératif). */
export function puissancesSuccessives(a: number, n: number, kmax: number): PuissanceReste[] {
  const r: PuissanceReste[] = [];
  let v = 1 % n;
  const ar = mod(a, n);
  for (let k = 0; k <= kmax; k++) {
    r.push({ k, reste: v });
    v = (v * ar) % n;
  }
  return r;
}

export interface CycleMod {
  /** Restes a^0, a^1, … avant l'entrée dans le cycle (vide si a est inversible modulo n). */
  queue: number[];
  /** Restes qui se répètent indéfiniment. */
  cycle: number[];
  periode: number;
}

/** Suite des restes de a^k modulo n : queue éventuelle puis cycle. Au plus n + 1 itérations. */
export function cycleDe(a: number, n: number): CycleMod {
  const vus = new Map<number, number>();
  const suite: number[] = [];
  let v = 1 % n;
  const ar = mod(a, n);
  while (!vus.has(v)) {
    vus.set(v, suite.length);
    suite.push(v);
    v = (v * ar) % n;
  }
  const debut = vus.get(v) as number;
  return { queue: suite.slice(0, debut), cycle: suite.slice(debut), periode: suite.length - debut };
}

/** Ordre de a modulo n (plus petit k ≥ 1 avec a^k ≡ 1), ou null si PGCD(a, n) ≠ 1. */
export function ordreMod(a: number, n: number): number | null {
  if (n < 2 || pgcd(mod(a, n), n) !== 1) return null;
  return cycleDe(a, n).periode;
}

export interface AnalyseFermat {
  a: number;
  m: number;
  premier: boolean;
  ar: number;
  /** m | a. */
  multiple: boolean;
  ap1: number;
  ap: number;
  /** Formulation (1) applicable : m premier et m ∤ a. */
  f1Applicable: boolean;
  f1Vrai: boolean;
  /** Formulation (2) : a^m ≡ a (mod m). */
  f2Vrai: boolean;
  ordre: number | null;
  /** L'ordre divise m − 1 (vrai quand m est premier et m ∤ a). */
  ordreDivise: boolean;
}

export function analyseFermat(a: number, m: number): AnalyseFermat {
  const premier = estPremier(m);
  const ar = mod(a, m);
  const multiple = ar === 0;
  const ap1 = puissanceMod(a, m - 1, m);
  const ap = puissanceMod(a, m, m);
  const ordre = ordreMod(a, m);
  return {
    a, m, premier, ar, multiple, ap1, ap,
    f1Applicable: premier && !multiple,
    f1Vrai: ap1 === 1,
    f2Vrai: ap === ar,
    ordre,
    ordreDivise: ordre !== null && (m - 1) % ordre === 0,
  };
}

// --- Réciproque fausse ------------------------------------------------------------------------------------

export const testFermat = (a: number, m: number): boolean => m >= 2 && puissanceMod(a, m - 1, m) === 1;

export interface BilanBases {
  m: number;
  /** Nombre de bases a de 1 à m−1 premières avec m. */
  premiersAvec: number;
  /** Parmi elles, celles qui vérifient a^(m−1) ≡ 1 (mod m). */
  passent: number;
  /** Plus petite base première avec m qui échoue. */
  premierEchec: number | null;
  /** Vrai si m est composé et que toutes les bases premières avec m passent (nombre de Carmichael). */
  carmichael: boolean;
}

export function bilanBases(m: number): BilanBases {
  let premiersAvec = 0;
  let passent = 0;
  let premierEchec: number | null = null;
  for (let a = 1; a < m; a++) {
    if (pgcd(a, m) !== 1) continue;
    premiersAvec++;
    if (testFermat(a, m)) passent++;
    else if (premierEchec === null) premierEchec = a;
  }
  return { m, premiersAvec, passent, premierEchec, carmichael: !estPremier(m) && m > 1 && premiersAvec > 0 && passent === premiersAvec };
}

/** Composés m ≤ max (impairs ou non) qui vérifient a^(m−1) ≡ 1 (mod m) : pseudo-premiers de base a. */
export function pseudoPremiers(a: number, max: number): number[] {
  const r: number[] = [];
  for (let m = 4; m <= max; m++) if (!estPremier(m) && pgcd(a, m) === 1 && testFermat(a, m)) r.push(m);
  return r;
}

export const REFERENCES_RECIPROQUE: ReadonlyArray<{ m: number; libelle: string }> = [
  { m: 341, libelle: "341 = 11×31" },
  { m: 561, libelle: "561 = 3×11×17" },
  { m: 645, libelle: "645 = 3×5×43" },
];

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetFermat {
  id: string;
  libelle: string;
  a: number;
  m: number;
}

export const EXEMPLES_FERMAT: readonly PresetFermat[] = [
  { id: "f3-7", libelle: "a = 3, p = 7", a: 3, m: 7 },
  { id: "f2-11", libelle: "a = 2, p = 11", a: 2, m: 11 },
  { id: "f14-7", libelle: "a = 14, p = 7 (multiple de p)", a: 14, m: 7 },
  { id: "f2-341", libelle: "a = 2, m = 341 (pseudo-premier)", a: 2, m: 341 },
  { id: "f5-6", libelle: "a = 5, m = 6 (composé)", a: 5, m: 6 },
];

export function presetFermat(id: string | undefined): PresetFermat {
  return EXEMPLES_FERMAT.find((e) => e.id === id) ?? EXEMPLES_FERMAT[0];
}

// --- Étapes d'animation -----------------------------------------------------------------------------------

export type GenreEtapeFermat = "conditions" | "puissance" | "cycle" | "carres" | "formulation1" | "formulation2";

export interface EtapeFermat {
  genre: GenreEtapeFermat;
  /** Nombre de puissances successives visibles (k = 1..kVisible). */
  kVisible: number;
  tex: string;
  explication: string;
}

export function nbPuissancesDetaillees(m: number): number {
  return Math.min(m, K_DETAIL_MAX);
}

export function etapesFermat(a: number, m: number): EtapeFermat[] {
  const A = analyseFermat(a, m);
  const K = nbPuissancesDetaillees(m);
  const pw = puissancesSuccessives(a, m, K);
  const e: EtapeFermat[] = [];
  e.push({
    genre: "conditions",
    kVisible: 0,
    tex: `m=${m}\\ \\text{${A.premier ? "premier" : "composé"}},\\quad a=${a}${A.ar !== a ? `\\equiv ${A.ar}` : ""},\\quad ${m}${A.multiple ? "\\mid" : "\\nmid"}\\,${a}`,
    explication: `${m} est ${A.premier ? "un nombre premier" : "un nombre composé (ou n'est pas premier) : le théorème ne le concerne pas"}. ${A.multiple ? `${m} divise ${a} : seule la formulation (2) s'applique.` : `${m} ne divise pas ${a}.`}`,
  });
  for (let k = 1; k <= K; k++) {
    const prev = pw[k - 1].reste;
    e.push({
      genre: "puissance",
      kVisible: k,
      tex: `${a}^{${k}}\\equiv ${prev}\\times ${A.ar}=${prev * A.ar}\\equiv ${pw[k].reste}\\pmod{${m}}`,
      explication: `a^${k} = a^${k - 1} × a : on multiplie le reste précédent (${prev}) par ${A.ar} et on garde le reste modulo ${m}, ici ${pw[k].reste}.`,
    });
  }
  const c = cycleDe(a, m);
  e.push({
    genre: "cycle",
    kVisible: K,
    tex: A.ordre !== null ? `\\mathrm{ord}_{${m}}(${a})=${A.ordre}` : `\\text{période}=${c.periode}`,
    explication:
      A.ordre !== null
        ? `Les restes se répètent : 1 revient pour la première fois à l'exposant ${A.ordre}, l'ordre de ${a} modulo ${m}. ${A.premier ? `Il divise ${m - 1}, ce qui explique le théorème.` : ""}`
        : `PGCD(${a} ; ${m}) ≠ 1 : le reste 1 ne revient jamais. La suite entre quand même dans un cycle de longueur ${c.periode}${c.queue.length ? ` après ${c.queue.length} terme(s) de départ` : ""}.`,
  });
  const t = traceExponentiation(a, m - 1, m);
  e.push({
    genre: "carres",
    kVisible: K,
    tex: `${m - 1}=(${t.binaire})_2\\ \\Rightarrow\\ ${a}^{${m - 1}}\\equiv ${t.resultat}\\pmod{${m}}`,
    explication: `Exponentiation rapide de ${a}^${m - 1} : on écrit ${m - 1} en base 2, on élève au carré ${Math.max(0, t.lignes.length - 1)} fois et on multiplie les carrés qui correspondent aux bits 1. Résultat : ${t.resultat}.`,
  });
  e.push({
    genre: "formulation1",
    kVisible: K,
    tex: A.f1Applicable ? `${a}^{${m - 1}}\\equiv ${A.ap1}\\pmod{${m}}` : `${a}^{${m - 1}}\\equiv ${A.ap1}\\pmod{${m}}\\quad(\\text{(1) non applicable})`,
    explication: A.f1Applicable
      ? `Formulation (1) : ${m} est premier et ne divise pas ${a}, donc ${a}^${m - 1} ≡ 1 (mod ${m}). Le calcul donne ${A.ap1}, comme prévu.`
      : A.multiple
        ? `Formulation (1) non applicable : ${m} divise ${a}, donc ${a}^${m - 1} ≡ ${A.ap1} (mod ${m}) et non 1.`
        : `Formulation (1) non applicable : ${m} n'est pas premier. ${A.ap1 === 1 ? `Ici le reste vaut quand même 1 : ${m} est un pseudo-premier de base ${a} sans être premier, la réciproque est fausse.` : `Le reste vaut ${A.ap1}, différent de 1.`}`,
  });
  e.push({
    genre: "formulation2",
    kVisible: K,
    tex: `${a}^{${m}}\\equiv ${A.ap}\\ ${A.f2Vrai ? "\\equiv" : "\\not\\equiv"}\\ ${a}\\pmod{${m}}`,
    explication: A.premier
      ? `Formulation (2) : pour tout entier a et p premier, a^p ≡ a (mod p). Ici ${a}^${m} ≡ ${A.ap} ≡ ${A.ar}.`
      : `Formulation (2) : elle est garantie seulement pour p premier. Ici ${m} n'est pas premier et ${a}^${m} ≡ ${A.ap} ${A.f2Vrai ? "≡ a (vérifié pour cette valeur de a, sans que ce soit une règle)" : "≢ a : la propriété est en défaut"}.`,
  });
  return e;
}

// --- Saisie ------------------------------------------------------------------------------------------------

export type LectureReponse = { ok: true; valeur: number } | { ok: false; erreur: string };

export const lireReponseFermat = (t: string): LectureReponse => lireReponseEntier(t);

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreFermat = "reste" | "ordre" | "applicable" | "reciproque";
const GENRES: readonly GenreFermat[] = ["reste", "ordre", "applicable", "reciproque"];
export const NB_TYPES_FERMAT = GENRES.length;

export interface DefiFermat {
  genre: GenreFermat;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  m: number;
  k?: number;
  attendu: string;
  explication: string;
}

const PREMIERS_NIVEAU: readonly (readonly number[])[] = [
  [5, 7, 11],
  [7, 11, 13, 17],
  [13, 17, 19, 23, 29],
  [31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97],
];
const K_NIVEAU = [30, 100, 5000, 1_000_000];

export const CHOIX_RECIPROQUE = ["m est premier", "m est composé", "On ne peut pas conclure"];

export function genererDefiFermat(graine: number): DefiFermat {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g);
  const p = al.parmi(PREMIERS_NIVEAU[niveau]);
  switch (genre) {
    case "reste": {
      const a = al.entier(2, 40 + niveau * 200);
      const aa = a % p === 0 ? a + 1 : a;
      const k = al.entier(Math.max(p, 10), K_NIVEAU[niveau]);
      const r = k % (p - 1);
      const rep = puissanceMod(aa, k, p);
      return {
        genre, type: "nombre", a: aa, m: p, k, attendu: String(rep),
        enonce: `Calcule le reste de $${aa}^{${k}}$ dans la division par $${p}$.`,
        indice: `${p} est premier et ne divise pas ${aa} : ${aa}^${p - 1} ≡ 1 (mod ${p}). Écris ${k} = ${p - 1}×q + r et ne garde que ${aa}^r.`,
        explication: `${k} = ${p - 1}×${Math.floor(k / (p - 1))} + ${r}. Comme ${aa}^${p - 1} ≡ 1 (mod ${p}), ${aa}^${k} ≡ ${aa}^${r} ≡ ${puissanceMod(aa, r, p)} (mod ${p}). Le calcul par carrés successifs de ${aa}^${k} donne bien ${rep}.`,
      };
    }
    case "ordre": {
      let a = al.entier(2, p - 1);
      if (niveau >= 1 && p > 7) a = al.entier(2, Math.min(p - 1, 12));
      const o = ordreMod(a, p) as number;
      const pw = puissancesSuccessives(a, p, o).map((x) => x.reste);
      return {
        genre, type: "nombre", a, m: p, attendu: String(o),
        enonce: `Quel est l'ordre de $${a}$ modulo $${p}$, c'est-à-dire le plus petit entier $k\\geqslant 1$ tel que $${a}^k\\equiv 1\\pmod{${p}}$ ?`,
        indice: `L'ordre divise ${p - 1} (théorème de Fermat) : teste ses diviseurs, ou calcule ${a}, ${a}^2, ${a}^3… modulo ${p} jusqu'à retrouver 1.`,
        explication: `Restes de ${a}^0, ${a}^1, … modulo ${p} : ${pw.join(", ")}. Le reste 1 revient pour la première fois à k = ${o}, et ${o} divise ${p - 1}.`,
      };
    }
    case "applicable": {
      const listeM = [p, p, 6, 9, 15, 21, 91, 341, 561];
      const m = al.parmi(listeM);
      let a = al.entier(2, 30);
      if (al.suivant() < 0.35 && estPremier(m)) a = m * al.entier(1, 3);
      const A = analyseFermat(a, m);
      return {
        genre, type: "choix", a, m, choix: ["Oui", "Non"], attendu: A.f1Applicable ? "Oui" : "Non",
        enonce: `Avec $m=${m}$ et $a=${a}$, la formulation (1) du petit théorème de Fermat (« $m$ premier et $m\\nmid a$ donne $a^{m-1}\\equiv 1$ ») s'applique-t-elle ?`,
        indice: `Il faut deux conditions : m premier, et m ne divise pas a.`,
        explication: `${m} est ${A.premier ? "premier" : "composé"} et ${m} ${A.multiple ? "divise" : "ne divise pas"} ${a} : ${A.f1Applicable ? "les deux conditions sont remplies, la formulation (1) s'applique" : "une condition au moins manque, la formulation (1) ne s'applique pas"}. (Calcul : ${a}^${m - 1} ≡ ${A.ap1} mod ${m}.)`,
      };
    }
    case "reciproque": {
      const choixM = [91, 221, 341, 561, 645, 15, 77, 119, 101, 103, 127];
      const m = al.parmi(choixM);
      const a = al.parmi([2, 3, 5, 7]);
      const r = puissanceMod(a, m - 1, m);
      const attendu = r !== 1 ? CHOIX_RECIPROQUE[1] : CHOIX_RECIPROQUE[2];
      return {
        genre, type: "choix", a, m, choix: CHOIX_RECIPROQUE, attendu,
        enonce: `Pour $m=${m}$ et $a=${a}$, on trouve $${a}^{${m - 1}}\\equiv ${r}\\pmod{${m}}$. Que peut-on affirmer sur $m$ ?`,
        indice: `Si m était premier (et ne divisait pas a), on aurait a^(m−1) ≡ 1. Mais la réciproque du théorème est fausse.`,
        explication:
          r !== 1
            ? `Le reste est ${r}, différent de 1 : si ${m} était premier on trouverait 1 (contraposée du théorème), donc ${m} est composé.`
            : `Le reste est 1, mais cela ne prouve pas que ${m} est premier : la réciproque est fausse (contre-exemple 341 = 11×31). Avec ce seul test, on ne peut pas conclure.`,
      };
    }
  }
}

export function verifierDefiFermat(defi: DefiFermat, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireReponseFermat(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
