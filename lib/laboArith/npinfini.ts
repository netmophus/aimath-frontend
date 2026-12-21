/**
 * Logique pure de l'expérience « L'infinité des nombres premiers » (aucun React) : démonstration d'Euclide guidée.
 * L'élève choisit de 1 à 8 nombres premiers inférieurs à 50 ; N = (produit) + 1. Les produits sont des `bigint`
 * (limite 10^15) ; la factorisation de N n'est tentée que si N ≤ 10^12, par divisions d'essai à nombre d'essais plafonné.
 * Note : le projet compile en ES2017, pas de littéraux bigint `1n`.
 */

import { creerAlea } from "./alea";
import { lireEntier } from "@/lib/arithmetique";

export const PREMIERS_INFINI: readonly number[] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
export const NB_MIN_PREMIERS = 1;
export const NB_MAX_PREMIERS = 8;
export const MAX_PRODUIT = BigInt("1000000000000000");
export const MAX_FACTORISATION = 1_000_000_000_000;
export const ESSAIS_MAX = 600_000;

const U = BigInt(1);

export type LectureSelection = { ok: true; liste: number[] } | { ok: false; erreur: string };

/** Valide une sélection : 1 à 8 premiers distincts de la liste, produit ≤ 10^15. */
export function lireSelection(choisis: readonly number[]): LectureSelection {
  const liste = [...new Set(choisis)].sort((a, b) => a - b);
  if (liste.length < NB_MIN_PREMIERS) return { ok: false, erreur: "Coche au moins un nombre premier." };
  if (liste.length > NB_MAX_PREMIERS) return { ok: false, erreur: `Coche au plus ${NB_MAX_PREMIERS} nombres premiers.` };
  if (liste.some((p) => !PREMIERS_INFINI.includes(p))) return { ok: false, erreur: "Seuls les nombres premiers inférieurs à 50 sont proposés." };
  if (produitListe(liste) > MAX_PRODUIT) return { ok: false, erreur: "Le produit dépasse 10^15 : retire un nombre premier." };
  return { ok: true, liste };
}

export function produitListe(liste: readonly number[]): bigint {
  return liste.reduce((s, p) => s * BigInt(p), U);
}

export interface ConstructionEuclide {
  liste: number[];
  produit: bigint;
  N: bigint;
  /** Reste de N dans la division par chacun des premiers de la liste (tous égaux à 1). */
  restes: Array<{ p: number; reste: bigint }>;
}

export function construire(liste: readonly number[]): ConstructionEuclide {
  const produit = produitListe(liste);
  const N = produit + U;
  return { liste: [...liste], produit, N, restes: liste.map((p) => ({ p, reste: N % BigInt(p) })) };
}

export interface FacteurN {
  p: number;
  e: number;
}

export type ResultatFactorisation =
  | { statut: "ok"; facteurs: FacteurN[]; plusPetit: number; premier: boolean; essais: number }
  | { statut: "trop"; raison: string };

/** Factorisation par divisions d'essai : refusée au-delà de 10^12 ou si plus de 600 000 essais seraient nécessaires. */
export function factoriser(N: bigint): ResultatFactorisation {
  if (N < BigInt(2)) return { statut: "trop", raison: "N doit être au moins égal à 2." };
  if (N > BigInt(MAX_FACTORISATION)) return { statut: "trop", raison: "factorisation trop longue pour ce laboratoire" };
  let m = Number(N);
  const facteurs: FacteurN[] = [];
  let essais = 0;
  let d = 2;
  while (d * d <= m) {
    essais++;
    if (essais > ESSAIS_MAX) return { statut: "trop", raison: "factorisation trop longue pour ce laboratoire" };
    if (m % d === 0) {
      let e = 0;
      while (m % d === 0) {
        m /= d;
        e++;
      }
      facteurs.push({ p: d, e });
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (m > 1) facteurs.push({ p: m, e: 1 });
  return { statut: "ok", facteurs, plusPetit: facteurs[0].p, premier: facteurs.length === 1 && facteurs[0].e === 1, essais };
}

const texFact = (f: readonly FacteurN[]) => f.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^{${x.e}}`)).join("\\times ");
const txtFact = (f: readonly FacteurN[]) => f.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^${x.e}`)).join(" × ");

export interface EtapeInfini {
  /** 0 liste, 1 produit, 2 N, 3 restes, 4 diviseur premier, 5 conclusion. */
  niveau: number;
  tex: string;
  explication: string;
}

export function etapesInfini(liste: readonly number[]): EtapeInfini[] {
  const c = construire(liste);
  const f = factoriser(c.N);
  const L = liste.join(", ");
  const etapes: EtapeInfini[] = [
    { niveau: 0, tex: `\\{${L}\\}`, explication: `On suppose avoir une liste finie de nombres premiers : ${L}. On va montrer qu'elle est incomplète.` },
    { niveau: 1, tex: `P=${liste.join("\\times ")}=${c.produit}`, explication: `On calcule le produit P de tous les nombres de la liste : P = ${c.produit}.` },
    { niveau: 2, tex: `N=P+1=${c.produit}+1=${c.N}`, explication: `On construit N = P + 1 = ${c.N}.` },
    {
      niveau: 3,
      tex: c.restes.map((r) => `${c.N}=${r.p}\\times ${(c.N - r.reste) / BigInt(r.p)}+${r.reste}`).slice(0, 4).join("\\ ;\\ ") + (liste.length > 4 ? "\\ ;\\ \\dots" : ""),
      explication: `Division de N par chaque premier de la liste : ${c.restes.map((r) => `reste ${r.reste} pour ${r.p}`).join(", ")}. Chaque p de la liste divise P, donc N = P + 1 laisse le reste 1 : aucun nombre de la liste ne divise N.`,
    },
  ];
  if (f.statut === "ok") {
    etapes.push({
      niveau: 4,
      tex: f.premier ? `N=${c.N}\\ \\text{est premier}` : `N=${texFact(f.facteurs)}`,
      explication: f.premier
        ? `N = ${c.N} n'a aucun diviseur premier plus petit que lui (${f.essais} essais) : N est lui-même premier. C'est le nombre premier cherché.`
        : `N = ${c.N} n'est pas premier : ${c.N} = ${txtFact(f.facteurs)}. Son plus petit diviseur premier est ${f.plusPetit}. Attention : P + 1 n'est pas nécessairement premier.`,
    });
    etapes.push({
      niveau: 5,
      tex: `${f.plusPetit}\\notin\\{${L}\\}`,
      explication: `Le diviseur premier ${f.plusPetit} de N n'est pas dans la liste (sinon il laisserait le reste 0, et non 1). La liste {${L}} ne contenait donc pas tous les nombres premiers : on peut recommencer avec {${L}, ${f.plusPetit}}. Une liste finie ne contient jamais tous les premiers.`,
    });
  } else {
    etapes.push({
      niveau: 4,
      tex: `N=${c.N}`,
      explication: `Factorisation trop longue pour ce laboratoire (N > 10^12 ou plus de ${ESSAIS_MAX} essais). Le raisonnement reste valable : N ≥ 2 a au moins un diviseur premier, et il ne peut pas être dans la liste.`,
    });
    etapes.push({
      niveau: 5,
      tex: `\\exists\\, q\\ \\text{premier},\\ q\\mid N,\\ q\\notin\\{${L}\\}`,
      explication: `N a un diviseur premier q, qu'on ne calcule pas ici. Comme les restes valent tous 1, q n'est pas dans la liste : elle est incomplète.`,
    });
  }
  return etapes;
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetInfini {
  id: string;
  libelle: string;
  liste: number[];
}

export const EXEMPLES_INFINI: readonly PresetInfini[] = [
  { id: "i2", libelle: "{2}", liste: [2] },
  { id: "i23", libelle: "{2, 3}", liste: [2, 3] },
  { id: "i2357", libelle: "{2, 3, 5, 7}", liste: [2, 3, 5, 7] },
  { id: "i11", libelle: "{2, 3, 5, 7, 11}", liste: [2, 3, 5, 7, 11] },
  { id: "i13", libelle: "{2, …, 13} : 30031 = 59 × 509", liste: [2, 3, 5, 7, 11, 13] },
  { id: "igrand", libelle: "8 grands premiers (N trop grand)", liste: [19, 23, 29, 31, 37, 41, 43, 47] },
];

export function presetInfini(id: string | undefined): PresetInfini {
  return EXEMPLES_INFINI.find((e) => e.id === id) ?? EXEMPLES_INFINI[2];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreInfini = "calculN" | "plusPetit" | "premierQ" | "premierOuNon";

export const GENRES_INFINI: readonly GenreInfini[] = ["calculN", "plusPetit", "premierQ", "premierOuNon"];
export const CHOIX_OUI_NON_INFINI = ["Oui", "Non"];

export interface DefiInfini {
  genre: GenreInfini;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  liste: number[];
  /** Réponse attendue (texte) ; pour « premierQ », tout diviseur premier de N convient. */
  attendu: string;
  explication: string;
}

function tirerListe(al: ReturnType<typeof creerAlea>, k: number): number[] {
  const l: number[] = [];
  for (let essai = 0; l.length < k && essai < 200; essai++) {
    const p = al.parmi(PREMIERS_INFINI);
    if (!l.includes(p)) l.push(p);
  }
  return l.sort((a, b) => a - b);
}

export function genererDefiInfini(graine: number): DefiInfini {
  const al = creerAlea(graine);
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES_INFINI[(g - 1) % GENRES_INFINI.length];
  const niveau = Math.min(4, Math.floor((g - 1) / GENRES_INFINI.length));
  const liste = tirerListe(al, Math.min(6, 1 + niveau + al.entier(0, 1)));
  const c = construire(liste);
  const f = factoriser(c.N);
  const L = liste.join(", ");
  const base = { genre, liste };
  if (genre === "calculN") {
    return {
      ...base,
      type: "nombre",
      enonce: `Dans la preuve d'Euclide, on part de la liste $\\{${L}\\}$. Calcule $N=${liste.join("\\times ")}+1$.`,
      indice: "Multiplie tous les nombres de la liste, puis ajoute 1.",
      attendu: String(c.N),
      explication: `P = ${liste.join(" × ")} = ${c.produit}, donc N = P + 1 = ${c.N}.`,
    };
  }
  if (f.statut !== "ok") throw new Error("Défi hors limites");
  if (genre === "plusPetit") {
    return {
      ...base,
      type: "nombre",
      enonce: `Avec la liste $\\{${L}\\}$, on pose $N=${c.N}$. Quel est le plus petit diviseur premier de $N$ ?`,
      indice: `Teste les nombres premiers 2, 3, 5, 7, … Aucun de ceux de la liste ne convient : N laisse le reste 1.`,
      attendu: String(f.plusPetit),
      explication: `${c.N} = ${txtFact(f.facteurs)}${f.premier ? " (N est premier)" : ""} ; son plus petit diviseur premier est ${f.plusPetit}, qui n'est pas dans la liste.`,
    };
  }
  if (genre === "premierQ") {
    return {
      ...base,
      type: "nombre",
      enonce: `Avec la liste $\\{${L}\\}$, on pose $N=${c.N}$. Donne un nombre premier qui divise $N$ (il sera forcément absent de la liste).`,
      indice: `Les restes de N par ${L} valent tous 1 : cherche un diviseur premier parmi les nombres plus grands, par exemple en testant 2, 3, 5, 7… jusqu'à ce que la division tombe juste.`,
      attendu: String(f.plusPetit),
      explication: `${c.N} = ${txtFact(f.facteurs)}. Les diviseurs premiers de N sont ${f.facteurs.map((x) => x.p).join(" et ")} ; aucun n'est dans la liste.`,
    };
  }
  return {
    ...base,
    type: "choix",
    choix: CHOIX_OUI_NON_INFINI,
    enonce: `Avec la liste $\\{${L}\\}$, le nombre $N=${liste.join("\\times ")}+1=${c.N}$ est-il premier ?`,
    indice: "Cherche un diviseur premier de N : si tu en trouves un autre que N, N n'est pas premier. Produit + 1 n'est pas toujours premier.",
    attendu: f.premier ? "Oui" : "Non",
    explication: f.premier ? `${c.N} n'a aucun diviseur premier plus petit que lui : N est premier.` : `${c.N} = ${txtFact(f.facteurs)} : N n'est pas premier (produit + 1 n'est pas nécessairement premier).`,
  };
}

export function verifierDefiInfini(defi: DefiInfini, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 13);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  if (defi.genre === "premierQ") {
    const f = factoriser(construire(defi.liste).N);
    const bon = f.statut === "ok" && f.facteurs.some((x) => BigInt(x.p) === l.valeur);
    return { ok: bon, explication: defi.explication };
  }
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
