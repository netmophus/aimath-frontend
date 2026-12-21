/**
 * Logique pure de l'expérience « PGCD et PPCM par les exposants » (aucun React) : 2 ou 3 entiers de 2 à 99999.
 * Réutilise le moteur de `facteurs.ts` (décomposition, lecture, exposants). Les produits restent < 10^15 (< 2^53).
 */

import { creerAlea } from "./alea";
import { F_MAX, F_MIN, analyser, decomposer, exposantDe, lireNombreF, texDecomposition, type Facteur } from "./facteurs";
import { lireEntier } from "@/lib/arithmetique";

export { F_MAX, F_MIN };

export type LecturesPgcd = { ok: true; valeurs: number[] } | { ok: false; erreurs: string[] };

/** Lit 2 ou 3 saisies ; renvoie une erreur par champ invalide (message prefixé par le nom du nombre). */
export function lireEntiersPgcd(textes: readonly string[], nb: 2 | 3): LecturesPgcd {
  const noms = ["a", "b", "c"];
  const valeurs: number[] = [];
  const erreurs: string[] = [];
  for (let i = 0; i < nb; i++) {
    const l = lireNombreF(textes[i] ?? "");
    if (l.ok) valeurs.push(l.valeur);
    else erreurs.push(`${noms[i]} : ${l.erreur}`);
  }
  return erreurs.length === 0 ? { ok: true, valeurs } : { ok: false, erreurs };
}

export interface LigneN {
  p: number;
  /** Exposant de p dans chacun des nombres. */
  exps: number[];
  min: number;
  max: number;
  /** p divise tous les nombres. */
  commun: boolean;
}

export interface AnalyseN {
  valeurs: number[];
  decomps: Facteur[][];
  lignes: LigneN[];
  pgcd: number;
  ppcm: number;
  /** Produit de tous les nombres. */
  produit: number;
  /** PGCD × PPCM */
  produitPgcdPpcm: number;
  /** PGCD × PPCM = produit (toujours vrai pour deux entiers, faux en général pour trois). */
  relationVraie: boolean;
}

export function analyserN(valeurs: readonly number[]): AnalyseN {
  const decomps = valeurs.map((v) => decomposer(v));
  const premiers = [...new Set(decomps.flatMap((d) => d.map((f) => f.p)))].sort((x, y) => x - y);
  const lignes = premiers.map((p) => {
    const exps = decomps.map((d) => exposantDe(d, p));
    return { p, exps, min: Math.min(...exps), max: Math.max(...exps), commun: exps.every((e) => e > 0) };
  });
  const pgcd = lignes.reduce((s, l) => s * l.p ** l.min, 1);
  const ppcm = lignes.reduce((s, l) => s * l.p ** l.max, 1);
  const produit = valeurs.reduce((s, v) => s * v, 1);
  return { valeurs: [...valeurs], decomps, lignes, pgcd, ppcm, produit, produitPgcdPpcm: pgcd * ppcm, relationVraie: pgcd * ppcm === produit };
}

/** Nouvelle valeur quand l'exposant de p change de delta (±1) ; null si le résultat sort de [2 ; 99999] ou si l'exposant deviendrait négatif. */
export function changerExposant(valeur: number, p: number, delta: 1 | -1): number | null {
  if (delta === -1) {
    if (valeur % p !== 0) return null;
    const v = valeur / p;
    return v >= F_MIN ? v : null;
  }
  const v = valeur * p;
  return v <= F_MAX ? v : null;
}

/** Nombres premiers toujours proposés dans les commandes ± en plus de ceux qui apparaissent. */
export const PREMIERS_COMMANDES = [2, 3, 5, 7] as const;

export function premiersAffiches(valeurs: readonly number[]): number[] {
  const a = analyserN(valeurs);
  return [...new Set([...PREMIERS_COMMANDES, ...a.lignes.map((l) => l.p)])].sort((x, y) => x - y);
}

/** Contre-exemple chiffré : pour 2, 2, 2 on a PGCD 2, PPCM 2, produit 8, alors que PGCD × PPCM = 4. */
export function contreExemple3(): AnalyseN {
  return analyserN([2, 2, 2]);
}

const fx = (f: readonly Facteur[]) => f.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^${x.e}`)).join(" × ");
const NOMS = ["a", "b", "c"];

export interface EtapeN {
  /** Nombres décomposés (affichés). */
  decomposes: number;
  /** Nombre de nombres premiers comparés. */
  compares: number;
  montrePgcd: boolean;
  montrePpcm: boolean;
  montreRelation: boolean;
  tex: string;
  explication: string;
}

const minMaxTex = (v: readonly number[], f: "min" | "max") => `\\${f}(${v.join(",")})`;

function produitTexN(a: AnalyseN, cle: "min" | "max"): string {
  const t = a.lignes.filter((l) => l[cle] > 0).map((l) => (l[cle] === 1 ? `${l.p}` : `${l.p}^{${l[cle]}}`));
  return t.length === 0 ? "1" : t.join("\\times ");
}

/** Étapes : décompositions, comparaison prime par prime, PGCD, PPCM, relation (2 nombres) ou mise en garde (3 nombres). */
export function etapesN(valeurs: readonly number[]): EtapeN[] {
  const a = analyserN(valeurs);
  const nb = valeurs.length;
  const base = { decomposes: nb, compares: 0, montrePgcd: false, montrePpcm: false, montreRelation: false };
  const etapes: EtapeN[] = [];
  valeurs.forEach((v, i) => {
    etapes.push({
      ...base,
      decomposes: i + 1,
      tex: `${v}=${texDecomposition(a.decomps[i])}`,
      explication: `On décompose ${NOMS[i]} = ${v} en facteurs premiers : ${v} = ${fx(a.decomps[i])}.`,
    });
  });
  a.lignes.forEach((l, i) => {
    etapes.push({
      ...base,
      compares: i + 1,
      tex: `${l.p}\\ :\\ ${minMaxTex(l.exps, "min")}=${l.min}\\qquad ${minMaxTex(l.exps, "max")}=${l.max}`,
      explication: `Nombre premier ${l.p} : exposants ${l.exps.join(", ")}. ${l.commun ? `${l.p} est un facteur commun.` : `${l.p} ne figure pas dans tous les nombres : exposant minimal 0, il n'est pas dans le PGCD.`} Le plus petit exposant (${l.min}) va dans le PGCD, le plus grand (${l.max}) dans le PPCM.`,
    });
  });
  const tous = { ...base, compares: a.lignes.length };
  etapes.push({
    ...tous,
    montrePgcd: true,
    tex: `\\mathrm{PGCD}(${valeurs.join(",")})=${produitTexN(a, "min")}=${a.pgcd}`,
    explication: `PGCD : chaque nombre premier avec son exposant minimal. PGCD = ${a.pgcd}.`,
  });
  etapes.push({
    ...tous,
    montrePgcd: true,
    montrePpcm: true,
    tex: `\\mathrm{PPCM}(${valeurs.join(",")})=${produitTexN(a, "max")}=${a.ppcm}`,
    explication: `PPCM : chaque nombre premier avec son exposant maximal. PPCM = ${a.ppcm}.`,
  });
  const ex = nb === 3 ? contreExemple3() : null;
  etapes.push({
    ...tous,
    montrePgcd: true,
    montrePpcm: true,
    montreRelation: true,
    tex:
      nb === 2
        ? `${a.pgcd}\\times ${a.ppcm}=${a.produitPgcdPpcm}\\qquad ${valeurs[0]}\\times ${valeurs[1]}=${a.produit}`
        : `${a.pgcd}\\times ${a.ppcm}=${a.produitPgcdPpcm}\\qquad ${valeurs.join("\\times ")}=${a.produit}`,
    explication:
      nb === 2
        ? `Pour deux entiers, min + max = somme des exposants pour chaque premier, donc PGCD × PPCM = ab : ${a.pgcd} × ${a.ppcm} = ${a.produitPgcdPpcm} = ${valeurs[0]} × ${valeurs[1]}.`
        : `Pour trois entiers, la relation PGCD × PPCM = abc n'est pas vraie en général : ici ${a.pgcd} × ${a.ppcm} = ${a.produitPgcdPpcm} et abc = ${a.produit}${a.relationVraie ? " (égalité fortuite pour ces valeurs)" : ""}. Contre-exemple avec 2, 2, 2 : PGCD ${ex?.pgcd}, PPCM ${ex?.ppcm}, produit ${ex?.produit}, alors que ${ex?.pgcd} × ${ex?.ppcm} = ${ex?.produitPgcdPpcm}.`,
  });
  return etapes;
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetPgcd {
  id: string;
  libelle: string;
  valeurs: number[];
}

export const EXEMPLES_PGCD: readonly PresetPgcd[] = [
  { id: "p360-84", libelle: "360 et 84", valeurs: [360, 84] },
  { id: "p12-18-30", libelle: "12, 18 et 30", valeurs: [12, 18, 30] },
  { id: "p17-19", libelle: "17 et 19 (premiers entre eux)", valeurs: [17, 19] },
  { id: "p2-2-2", libelle: "2, 2 et 2 (contre-exemple)", valeurs: [2, 2, 2] },
  { id: "p64-48", libelle: "64 et 48", valeurs: [64, 48] },
];

export function presetPgcd(id: string | undefined): PresetPgcd {
  return EXEMPLES_PGCD.find((e) => e.id === id) ?? EXEMPLES_PGCD[0];
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenrePgcd = "pgcd" | "ppcm" | "ppcmRelation" | "trois" | "relation3";

export interface DefiPgcd {
  genre: GenrePgcd;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

export const GENRES_PGCD: readonly GenrePgcd[] = ["pgcd", "ppcm", "ppcmRelation", "trois", "relation3"];
export const CHOIX_OUI_NON_PGCD = ["Oui", "Non"];

const PETITS = [2, 3, 5, 7] as const;

/** Entier de la forme produit de petits premiers, borné par `max` ; au moins deux facteurs. */
function nombreLisse(al: ReturnType<typeof creerAlea>, max: number): number {
  for (let essai = 0; essai < 50; essai++) {
    let v = 1;
    const k = al.entier(2, 4);
    for (let i = 0; i < k; i++) {
      const p = al.parmi(PETITS);
      if (v * p <= max) v *= p;
    }
    if (v >= 4) return v;
  }
  return 12;
}

export function genererDefiPgcd(graine: number): DefiPgcd {
  const al = creerAlea(graine);
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES_PGCD[(g - 1) % GENRES_PGCD.length];
  const niveau = Math.min(4, Math.floor((g - 1) / GENRES_PGCD.length));
  const max = [60, 150, 400, 1000, 3000][niveau];
  switch (genre) {
    case "pgcd":
    case "ppcm": {
      const a = nombreLisse(al, max);
      let b = nombreLisse(al, max);
      if (b === a) b = a * 2 <= max ? a * 2 : Math.max(4, a - 2);
      const an = analyserN([a, b]);
      const nom = genre === "pgcd" ? "PGCD" : "PPCM";
      const val = genre === "pgcd" ? an.pgcd : an.ppcm;
      return {
        genre,
        type: "nombre",
        enonce: `$${a}=${texDecomposition(an.decomps[0])}$ et $${b}=${texDecomposition(an.decomps[1])}$. Calcule $\\mathrm{${nom}}(${a},${b})$ en comparant les exposants.`,
        indice: genre === "pgcd" ? "Pour chaque nombre premier, garde le plus petit exposant (0 s'il manque dans un des deux nombres)." : "Pour chaque nombre premier, garde le plus grand exposant.",
        attendu: String(val),
        explication: `${an.lignes.map((l) => `${l.p} : exposants ${l.exps.join(" et ")}, on garde ${genre === "pgcd" ? l.min : l.max}`).join(" ; ")}. ${nom}(${a}, ${b}) = ${val}.`,
      };
    }
    case "ppcmRelation": {
      const a = nombreLisse(al, max);
      let b = nombreLisse(al, max);
      if (b === a) b = a * 3 <= max * 2 ? a * 3 : a + 1;
      const an = analyserN([a, b]);
      return {
        genre,
        type: "nombre",
        enonce: `$a=${a}$, $b=${b}$ et $\\mathrm{PGCD}(a,b)=${an.pgcd}$. Utilise la relation fondamentale pour calculer $\\mathrm{PPCM}(a,b)$.`,
        indice: "PGCD(a, b) × PPCM(a, b) = a × b : divise le produit ab par le PGCD.",
        attendu: String(an.ppcm),
        explication: `PPCM = ab / PGCD = ${a} × ${b} / ${an.pgcd} = ${a * b} / ${an.pgcd} = ${an.ppcm}.`,
      };
    }
    case "trois": {
      const v = [nombreLisse(al, max), nombreLisse(al, max), nombreLisse(al, max)];
      const an = analyserN(v);
      const nom = al.suivant() < 0.5 ? "PGCD" : "PPCM";
      const val = nom === "PGCD" ? an.pgcd : an.ppcm;
      return {
        genre,
        type: "nombre",
        enonce: `Calcule $\\mathrm{${nom}}(${v.join(",")})$ (trois entiers : on compare les exposants de chaque nombre premier dans les trois décompositions).`,
        indice: nom === "PGCD" ? "Pour chaque premier, le plus petit des trois exposants (0 s'il manque quelque part)." : "Pour chaque premier, le plus grand des trois exposants.",
        attendu: String(val),
        explication: `${v.map((x, i) => `${x} = ${fx(an.decomps[i])}`).join(" ; ")}. ${an.lignes.map((l) => `${l.p} : ${l.exps.join(", ")} → ${nom === "PGCD" ? l.min : l.max}`).join(" ; ")}. ${nom} = ${val}.`,
      };
    }
    case "relation3": {
      let v = [nombreLisse(al, max), nombreLisse(al, max), nombreLisse(al, max)];
      if (al.suivant() < 0.4) v = [v[0], v[0], v[0]];
      const an = analyserN(v);
      return {
        genre,
        type: "choix",
        choix: CHOIX_OUI_NON_PGCD,
        enonce: `Pour $a=${v[0]}$, $b=${v[1]}$, $c=${v[2]}$, a-t-on $\\mathrm{PGCD}\\times\\mathrm{PPCM}=abc$ ?`,
        indice: "Calcule le PGCD et le PPCM par les exposants, puis compare leur produit à abc. Cette relation n'est garantie que pour deux entiers.",
        attendu: an.relationVraie ? "Oui" : "Non",
        explication: `PGCD = ${an.pgcd}, PPCM = ${an.ppcm}, PGCD × PPCM = ${an.produitPgcdPpcm} ; abc = ${an.produit}. ${an.relationVraie ? "Les deux valeurs sont égales ici, mais ce n'est pas une règle pour trois entiers." : "Les deux valeurs sont différentes : la relation ne vaut que pour deux entiers."}`,
      };
    }
  }
}

export function verifierDefiPgcd(defi: DefiPgcd, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 9);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}

/** Pour les tests : le moteur de `facteurs.ts` donne le même PGCD/PPCM pour deux entiers. */
export const analyseDeuxEntiers = analyser;
