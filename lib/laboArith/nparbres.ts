/**
 * Logique pure de l'expérience « Arbres de factorisation interactifs » (aucun React) : entier 2 ≤ n ≤ 100 000.
 * Les arbres et la validation d'une coupure a × b = nœud viennent de lib/premiers.ts (creerArbre, decomposerNoeud,
 * facteursDeFeuilles, memesFacteurs…). Deux arbres différents d'un même entier donnent la même décomposition
 * (unicité constatée sur des exemples, non démontrée ici).
 */

import { creerAlea } from "./alea";
import { lireDecomposition } from "./npdivs";
import {
  arbreTermine,
  creerArbre,
  decomposerNoeud,
  estPremier,
  facteursPremiers,
  feuilles,
  lireNaturel,
  memesFacteurs,
  pasGuide,
  produitFacteurs,
  type Facteurs,
  type LectureNaturel,
  type Noeud,
} from "@/lib/premiers";

export const BORNE_ARBRES = 100_000;

export function lireNombreArbre(texte: string): LectureNaturel {
  return lireNaturel(texte, 2, BORNE_ARBRES);
}

/** Lit un facteur saisi (entier de 0 à 100 000 : les valeurs trop petites sont refusées avec un message par decomposerNoeud). */
export function lireFacteurArbre(texte: string): LectureNaturel {
  return lireNaturel(texte, 0, BORNE_ARBRES);
}

/** Couples (a, b), 2 ≤ a ≤ b, de produit v. */
export function couplesProposes(v: number): Array<[number, number]> {
  const r: Array<[number, number]> = [];
  for (let a = 2; a * a <= v; a++) if (v % a === 0) r.push([a, v / a]);
  return r;
}

export const composesRestants = (arbre: Noeud): Noeud[] => feuilles(arbre).filter((f) => !estPremier(f.valeur));

/** Regroupe des premiers en exposants, triés. */
export function regrouperValeurs(valeurs: readonly number[]): Facteurs {
  const m = new Map<number, number>();
  for (const v of valeurs) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((x, y) => x[0] - y[0]).map(([p, e]) => ({ p, e }));
}

export interface EtatArbre {
  termine: boolean;
  composes: number[];
  premiers: number[];
  /** Premiers déjà obtenus, regroupés en puissances. */
  facteurs: Facteurs;
  /** Produit des feuilles (bigint) : reste égal à n à chaque étape. */
  produit: bigint;
  nbFeuilles: number;
}

export function etatArbre(arbre: Noeud): EtatArbre {
  const f = feuilles(arbre);
  const premiers = f.filter((x) => estPremier(x.valeur)).map((x) => x.valeur).sort((a, b) => a - b);
  return {
    termine: arbreTermine(arbre),
    composes: f.filter((x) => !estPremier(x.valeur)).map((x) => x.valeur),
    premiers,
    facteurs: regrouperValeurs(premiers),
    produit: f.reduce((acc, x) => acc * BigInt(x.valeur), BigInt(1)),
    nbFeuilles: f.length,
  };
}

export function texPuissances(f: Facteurs): string {
  return f.map(({ p, e }) => (e > 1 ? `${p}^{${e}}` : String(p))).join("\\times ");
}

export function texteProduitFacteurs(f: Facteurs): string {
  return f.map(({ p, e }) => (e > 1 ? `${p}^${e}` : String(p))).join(" × ");
}

/** Produit des premiers obtenus écrit « 2 × 2 × 3 » (une valeur par feuille). */
export function texProduitFeuilles(premiers: readonly number[]): string {
  return premiers.join("\\times ");
}

export type Strategie = "petit" | "grand" | "milieu";

/** Coupure imposée par une stratégie : plus petit premier, plus grand premier, ou facteurs les plus proches de √v. */
export function coupleStrategie(v: number, s: Strategie): [number, number] {
  if (s === "petit") {
    const p = facteursPremiers(v)[0].p;
    return [p, v / p];
  }
  if (s === "grand") {
    const p = (() => { const l = facteursPremiers(v); return l[l.length - 1].p; })();
    return [p, v / p];
  }
  const c = couplesProposes(v);
  return c[c.length - 1];
}

/** Arbre complet construit automatiquement (pour les exemples et la correction du bouton d'aide). */
export function construireAuto(n: number, s: Strategie): Noeud {
  let arbre = creerArbre(n);
  for (let i = 0; i < 40; i++) {
    const f = composesRestants(arbre)[0];
    if (!f) break;
    const [a, b] = coupleStrategie(f.valeur, s);
    const r = decomposerNoeud(arbre, f.id, a, b);
    if (!r.ok) break;
    arbre = r.arbre;
  }
  return arbre;
}

export { creerArbre, decomposerNoeud, pasGuide, memesFacteurs, produitFacteurs };

/** Aide : coupure suggérée (plus petit premier du premier nœud composé). */
export function suggestion(arbre: Noeud): { id: string; a: number; b: number } | null {
  return pasGuide(arbre);
}

export interface Comparaison {
  deuxTermines: boolean;
  memes: boolean;
  message: string;
}

export function comparerArbres(a: Noeud, b: Noeud): Comparaison {
  const ea = etatArbre(a);
  const eb = etatArbre(b);
  if (!ea.termine || !eb.termine) {
    return { deuxTermines: false, memes: false, message: "Termine les deux arbres (il ne doit rester que des nombres premiers) pour comparer leurs décompositions." };
  }
  const memes = memesFacteurs(ea.facteurs, eb.facteurs);
  return {
    deuxTermines: true,
    memes,
    message: memes
      ? `Les deux arbres ont des formes différentes si tu as coupé différemment, mais ils donnent la même décomposition : ${texteProduitFacteurs(ea.facteurs)} (unicité constatée sur cet exemple, non démontrée ici).`
      : "Les décompositions diffèrent : vérifie les coupures, un arbre contient une erreur.",
  };
}

// --- Mise en page de l'arbre (SVG) ---------------------------------------------------------------------------

export interface NoeudPlace {
  id: string;
  valeur: number;
  /** Position horizontale en unités de feuilles (0, 1, 2…). */
  x: number;
  /** Profondeur (0 = racine). */
  niveau: number;
  premier: boolean;
  feuille: boolean;
}

export interface LienArbre {
  de: string;
  vers: string;
}

export function placerArbre(arbre: Noeud): { noeuds: NoeudPlace[]; liens: LienArbre[]; nbFeuilles: number; profondeur: number } {
  const noeuds: NoeudPlace[] = [];
  const liens: LienArbre[] = [];
  let compteur = 0;
  let profondeur = 0;
  const parcourir = (n: Noeud, niveau: number): number => {
    profondeur = Math.max(profondeur, niveau);
    let x: number;
    if (n.enfants) {
      const xa = parcourir(n.enfants[0], niveau + 1);
      const xb = parcourir(n.enfants[1], niveau + 1);
      x = (xa + xb) / 2;
      liens.push({ de: n.id, vers: n.enfants[0].id }, { de: n.id, vers: n.enfants[1].id });
    } else {
      x = compteur++;
    }
    noeuds.push({ id: n.id, valeur: n.valeur, x, niveau, premier: estPremier(n.valeur), feuille: !n.enfants });
    return x;
  };
  parcourir(arbre, 0);
  return { noeuds, liens, nbFeuilles: Math.max(1, compteur), profondeur };
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetArbres {
  id: string;
  libelle: string;
  n: number;
}

export const EXEMPLES_ARBRES: readonly PresetArbres[] = [
  { id: "a60", libelle: "60", n: 60 },
  { id: "a84", libelle: "84", n: 84 },
  { id: "a360", libelle: "360", n: 360 },
  { id: "a420", libelle: "420", n: 420 },
  { id: "a1001", libelle: "1 001", n: 1001 },
];

export function presetArbres(id: string | undefined): PresetArbres {
  return EXEMPLES_ARBRES.find((e) => e.id === id) ?? EXEMPLES_ARBRES[2];
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreArbres = "exposant" | "feuilles" | "decomposition" | "coupure";
const GENRES: readonly GenreArbres[] = ["exposant", "feuilles", "decomposition", "coupure"];
const PREMIERS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];

export interface DefiArbres {
  genre: GenreArbres;
  type: "nombre" | "texte" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  explication: string;
  /** Bonne réponse canonique. */
  reponse: string;
  n: number;
  /** Coupure proposée (genre « coupure »). */
  a?: number;
  b?: number;
}

/** Entier de 2 à 100 000 dont la décomposition est connue ; k facteurs premiers (avec répétition) ; n ≤ borne. */
function construireEntier(al: ReturnType<typeof creerAlea>, k: number, pool: number, borne: number): number {
  for (let essai = 0; essai < 200; essai++) {
    let n = 1;
    for (let i = 0; i < k; i++) n *= al.parmi(PREMIERS.slice(0, pool));
    if (n <= borne && !estPremier(n)) return n;
  }
  return 60;
}

export function genererDefiArbres(graine: number): DefiArbres {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const d = Math.min(4, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g);
  const k = [3, 4, 4, 5, 6][d];
  const pool = [3, 4, 5, 7, 9][d];
  const n = construireEntier(al, k, pool, BORNE_ARBRES);
  const f = facteursPremiers(n);
  const omega = f.reduce((s, x) => s + x.e, 0);
  switch (genre) {
    case "exposant": {
      const cible = f.reduce((m, x) => (x.e > m.e ? x : m), f[0]);
      return {
        genre,
        type: "nombre",
        n,
        reponse: String(cible.e),
        enonce: `Dans la décomposition de $${n}$ en facteurs premiers, quel est l'exposant du facteur $${cible.p}$ ?`,
        indice: `Construis un arbre de ${n} et compte les feuilles égales à ${cible.p}.`,
        explication: `${n} = ${texteProduitFacteurs(f)} : le facteur ${cible.p} apparaît ${cible.e} fois, son exposant est ${cible.e}.`,
      };
    }
    case "feuilles":
      return {
        genre,
        type: "nombre",
        n,
        reponse: String(omega),
        enonce: `Quand l'arbre de $${n}$ est terminé (toutes les feuilles sont premières), combien de feuilles a-t-il ? Chaque nombre premier est compté autant de fois qu'il apparaît.`,
        indice: "Additionne les exposants de la décomposition en facteurs premiers.",
        explication: `${n} = ${texteProduitFacteurs(f)} : exposants ${f.map((x) => x.e).join(" + ")} = ${omega} feuilles, quelle que soit la façon de couper.`,
      };
    case "decomposition":
      return {
        genre,
        type: "texte",
        n,
        reponse: texteProduitFacteurs(f),
        enonce: `Écris la décomposition de $${n}$ en facteurs premiers, avec des puissances (par exemple « 2^3 × 5 »).`,
        indice: "Construis l'arbre en coupant à chaque fois un nœud composé, puis regroupe les feuilles égales.",
        explication: `Feuilles de l'arbre : ${f.flatMap((x) => Array<number>(x.e).fill(x.p)).join(" ; ")}. En regroupant les feuilles égales : ${n} = ${texteProduitFacteurs(f)}.`,
      };
    case "coupure": {
      const couples = couplesProposes(n);
      const [a0, b0] = al.parmi(couples);
      const type = al.entier(0, 2);
      const a = type === 0 ? a0 : type === 1 ? 1 : a0;
      const b = type === 0 ? b0 : type === 1 ? n : b0 + (al.entier(0, 1) === 0 ? 1 : 2);
      const r = decomposerNoeud(creerArbre(n), "r", a, b);
      return {
        genre,
        type: "choix",
        n,
        a,
        b,
        choix: ["Acceptée", "Refusée"],
        reponse: r.ok ? "Acceptée" : "Refusée",
        enonce: `Pour décomposer $${n}$, un élève propose la coupure $${a}\\times ${b}$. L'arbre accepte-t-il cette coupure ?`,
        indice: "Une coupure valide a deux facteurs supérieurs ou égaux à 2 dont le produit est exactement le nombre.",
        explication: r.ok ? `${a} × ${b} = ${a * b} = ${n} avec a, b ≥ 2 : coupure valide.` : r.erreur,
      };
    }
  }
}

export function verifierDefiArbres(defi: DefiArbres, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.reponse, explication: defi.explication };
  }
  if (defi.type === "texte") {
    const l = lireDecomposition(reponse);
    if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
    return { ok: l.signe === 1 && memesFacteurs(l.facteurs, facteursPremiers(defi.n)), explication: defi.explication };
  }
  const l = lireNaturel(reponse, 0, 1000);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === Number(defi.reponse), explication: defi.explication };
}
