/**
 * Logique pure de l'expérience « Carrés, cubes et puissances parfaites » (aucun React). Un entier n ≥ 1 est une puissance
 * k-ième parfaite si et seulement si tous les exposants de sa décomposition en facteurs premiers sont multiples de k.
 * Entiers : exposants ≤ 12 par premier, produit ≤ 10^9 (les produits n × k sont calculés en bigint).
 * Complément non exigible. Le cas de 0 est traité à part : 0 n'a pas de décomposition en facteurs premiers.
 */

import {
  estPremier,
  facteursPremiers,
  fusionnerExposants,
  multiplicateurMinimal,
  produitFacteurs,
  racineEntiere,
  racinePuissance,
  type Facteurs,
} from "@/lib/premiers";
import { creerAlea } from "./alea";
import { lireNombre, texDecomp, texteDecomp } from "./npdiviseurs";

export const EXPOSANT_MAX = 12;
export const PRODUIT_MAX = 1_000_000_000;
export const PREMIERS_FIXES: readonly number[] = [2, 3, 5, 7];
export const ORDRE_MIN = 2;
export const ORDRE_MAX = 8;
/** Au-delà, la grille de points n'est plus tracée. */
export const GRILLE_MAX = 400;

export type Construction = { ok: true; f: Facteurs; n: number } | { ok: false; erreur: string };

/** Lit l'autre premier q (champ facultatif : vide = pas d'autre premier). */
export function lireAutrePremier(texte: string): { ok: true; q: number | null } | { ok: false; erreur: string } {
  const t = texte.replace(/[\s  ]/g, "");
  if (t === "") return { ok: true, q: null };
  if (!/^\d{1,9}$/.test(t)) return { ok: false, erreur: "Écris un nombre premier (chiffres seulement, au plus 9)." };
  const q = Number(t);
  if (PREMIERS_FIXES.includes(q)) return { ok: false, erreur: `${q} a déjà sa propre ligne : choisis un autre premier (11, 13, 17…).` };
  if (!estPremier(q)) return { ok: false, erreur: `${q} n'est pas premier : l'autre facteur doit être un nombre premier.` };
  return { ok: true, q };
}

/** Construit n = 2^e2 × 3^e3 × 5^e5 × 7^e7 × q^eq ; refuse les exposants > 12 et les produits > 10^9 (calcul en bigint). */
export function construire(exps: readonly number[], q: number | null, eq: number): Construction {
  const f: Facteurs = [];
  const toutes: Array<[number, number]> = PREMIERS_FIXES.map((p, i) => [p, exps[i] ?? 0]);
  if (q !== null) toutes.push([q, eq]);
  for (const [p, e] of toutes) {
    if (!Number.isInteger(e) || e < 0 || e > EXPOSANT_MAX) return { ok: false, erreur: `Chaque exposant doit être entre 0 et ${EXPOSANT_MAX}.` };
    if (e > 0) f.push({ p, e });
  }
  f.sort((x, y) => x.p - y.p);
  const v = produitFacteurs(f);
  if (v > BigInt(PRODUIT_MAX)) return { ok: false, erreur: `Le produit ${v.toLocaleString("fr-FR")} dépasse ${PRODUIT_MAX.toLocaleString("fr-FR")} : diminue un exposant.` };
  return { ok: true, f, n: Number(v) };
}

/** Répartit un entier 1 ≤ N ≤ 10^9 sur 2, 3, 5, 7 et au plus un autre premier (exposants ≤ 12), sinon explique pourquoi c'est impossible. */
export function depuisEntier(N: number): { ok: true; exps: number[]; q: number | null; eq: number } | { ok: false; erreur: string } {
  if (!Number.isInteger(N) || N < 1 || N > PRODUIT_MAX) return { ok: false, erreur: `Choisis un entier entre 1 et ${PRODUIT_MAX.toLocaleString("fr-FR")}.` };
  const f = facteursPremiers(N);
  const autres = f.filter((x) => !PREMIERS_FIXES.includes(x.p));
  if (autres.length > 1) return { ok: false, erreur: `${N} a plusieurs facteurs premiers hors de 2, 3, 5, 7 : cette expérience n'en accepte qu'un seul.` };
  if (f.some((x) => x.e > EXPOSANT_MAX)) return { ok: false, erreur: `${N} a un exposant supérieur à ${EXPOSANT_MAX}.` };
  return { ok: true, exps: PREMIERS_FIXES.map((p) => f.find((x) => x.p === p)?.e ?? 0), q: autres[0]?.p ?? null, eq: autres[0]?.e ?? 0 };
}

// --- Critère des exposants -----------------------------------------------------------------------------------

/** n est une puissance k-ième parfaite ⇔ tous les exposants sont multiples de k (n = 1 : décomposition vide, parfait pour tout k). */
export const estParfaite = (f: Facteurs, k: number): boolean => f.every(({ e }) => e % k === 0);

/** Racine k-ième entière (bigint) quand n est parfait, sinon null ; réutilise `racinePuissance` pour k = 2 et 3. */
export function racineOrdre(f: Facteurs, k: number): bigint | null {
  if (k === 2 || k === 3) return racinePuissance(f, k);
  if (!estParfaite(f, k)) return null;
  return f.reduce((acc, { p, e }) => acc * BigInt(p) ** BigInt(e / k), BigInt(1));
}

/** Ordres k de 2 à 8 pour lesquels n est puissance k-ième parfaite. */
export const ordresParfaits = (f: Facteurs): number[] => Array.from({ length: ORDRE_MAX - ORDRE_MIN + 1 }, (_, i) => ORDRE_MIN + i).filter((k) => estParfaite(f, k));

export interface MultiplicateurOrdre {
  k: bigint;
  ajouts: Array<{ p: number; ajout: number }>;
  /** n × k (bigint) et sa décomposition. */
  produit: bigint;
  decomposition: Facteurs;
  racine: bigint | null;
}

/** Plus petit k ≥ 1 tel que n × k soit puissance m-ième parfaite : chaque exposant est porté au multiple de m supérieur. */
export function multiplicateurOrdre(f: Facteurs, m: number): MultiplicateurOrdre {
  const n = Number(produitFacteurs(f));
  let k: bigint;
  let ajouts: Array<{ p: number; ajout: number }>;
  if ((m === 2 || m === 3) && n >= 1) {
    ({ k, ajouts } = multiplicateurMinimal(n, m));
  } else {
    ajouts = f.map(({ p, e }) => ({ p, ajout: (m - (e % m)) % m })).filter((x) => x.ajout > 0);
    k = ajouts.reduce((acc, { p, ajout }) => acc * BigInt(p) ** BigInt(ajout), BigInt(1));
  }
  const ajoutsParPremier: Record<number, number> = {};
  for (const { p, ajout } of ajouts) ajoutsParPremier[p] = ajout;
  const decomposition = fusionnerExposants(f, ajoutsParPremier);
  return { k, ajouts, produit: produitFacteurs(f) * k, decomposition, racine: racineOrdre(decomposition, m) };
}

export interface GrilleCarre {
  /** Plus grand r avec r² ≤ n. */
  r: number;
  /** Points au-delà de la grille r × r (0 si n est un carré). */
  reste: number;
  parfait: boolean;
}

/** Grille r × r pour n ≤ 400 ; sinon null. */
export function grilleCarre(n: number): GrilleCarre | null {
  if (!Number.isInteger(n) || n < 1 || n > GRILLE_MAX) return null;
  const r = racineEntiere(n);
  return { r, reste: n - r * r, parfait: r * r === n };
}

export const NOM_ORDRE: Record<number, string> = { 2: "un carré parfait", 3: "un cube parfait", 4: "une puissance quatrième parfaite", 5: "une puissance cinquième parfaite", 6: "une puissance sixième parfaite", 7: "une puissance septième parfaite", 8: "une puissance huitième parfaite" };

// --- Le cas de zéro ------------------------------------------------------------------------------------------

export const TEXTE_ZERO = [
  "0 = 0² = 0³ = 0^k pour tout k ≥ 1 : 0 est un carré parfait et un cube parfait (et une puissance k-ième parfaite pour tout k ≥ 1).",
  "Mais 0 n'a pas de décomposition en facteurs premiers : tout nombre premier divise 0, et 0 ne s'écrit pas comme un produit de premiers.",
  "La méthode des exposants ne s'applique donc pas à 0 : on le traite à part, par le calcul 0 = 0 × 0.",
  "Le multiplicateur minimal est lui aussi sans objet : 0 × 1 = 0 est déjà un carré et un cube (on ne multiplie jamais par 0, qui détruirait l'information).",
] as const;

// --- Étapes de raisonnement ----------------------------------------------------------------------------------

export interface EtapeParfait {
  /** Indice du premier examiné (f.length pour la conclusion). */
  indice: number;
  tex: string;
  texte: string;
}

/** Examen premier par premier : exposant, reste dans la division par m, ajout éventuel, puis conclusion. */
export function etapesParfait(f: Facteurs, m: number, multiplier: boolean): EtapeParfait[] {
  const nom = NOM_ORDRE[m] ?? `une puissance ${m}-ième`;
  if (f.length === 0)
    return [{ indice: 0, tex: "1=1^{" + m + "}", texte: `1 n'a aucun facteur premier : tous ses exposants (aucun) sont multiples de ${m}, et 1 = 1^${m} est une puissance parfaite d'ordre ${m}.` }];
  const etapes: EtapeParfait[] = f.map(({ p, e }, indice) => {
    const reste = e % m;
    const q = (e - reste) / m;
    const ajout = (m - reste) % m;
    const tex = `${e}=${q}\\times ${m}+${reste}`;
    const base = `Exposant de ${p} : ${e}. Division par ${m} : ${e} = ${q} × ${m} + ${reste}. ${reste === 0 ? `Reste 0 : ${e} est un multiple de ${m} ✓.` : `Reste ${reste} : ${e} n'est pas un multiple de ${m} ✗.`}`;
    return { indice, tex, texte: multiplier ? `${base} ${ajout === 0 ? "Rien à ajouter." : `Il faut ajouter ${ajout} pour atteindre ${e + ajout} : on multiplie par ${p}^${ajout} = ${p ** ajout}.`}` : base };
  });
  const parfaite = estParfaite(f, m);
  if (multiplier) {
    const mu = multiplicateurOrdre(f, m);
    etapes.push({
      indice: f.length,
      tex: `k=${mu.ajouts.length === 0 ? "1" : mu.ajouts.map((x) => `${x.p}^{${x.ajout}}`).join("\\times ")}=${mu.k}`,
      texte: `Plus petit multiplicateur : k = ${mu.k}. Alors n × k = ${mu.produit} = ${texteDecomp(mu.decomposition)} est ${nom}${mu.racine === null ? "" : ` (${mu.racine}${m === 2 ? "²" : m === 3 ? "³" : `^${m}`})`}. Un k plus petit laisserait un exposant non multiple de ${m}.`,
    });
  } else {
    etapes.push({
      indice: f.length,
      tex: parfaite ? `n=\\left(${racineOrdre(f, m)}\\right)^{${m}}` : `n\\ \\text{n'est pas}\\ ${nom}`,
      texte: parfaite ? `Tous les exposants sont multiples de ${m} : n est ${nom}, n = ${racineOrdre(f, m)}^${m}.` : `Au moins un exposant n'est pas multiple de ${m} : n n'est pas ${nom}.`,
    });
  }
  return etapes;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetParfaits {
  id: string;
  libelle: string;
  /** Exposants de 2, 3, 5, 7. */
  exps: [number, number, number, number];
  /** Ordre examiné et mode « multiplier ». */
  ordre: number;
  multiplier: boolean;
}

export const EXEMPLES_PARFAITS: readonly PresetParfaits[] = [
  { id: "p144", libelle: "144 = 2⁴×3² (carré)", exps: [4, 2, 0, 0], ordre: 2, multiplier: false },
  { id: "p216", libelle: "216 = 2³×3³ (cube)", exps: [3, 3, 0, 0], ordre: 3, multiplier: false },
  { id: "p64", libelle: "64 = 2⁶ (carré et cube)", exps: [6, 0, 0, 0], ordre: 6, multiplier: false },
  { id: "p72", libelle: "72 : multiplier pour un carré", exps: [3, 2, 0, 0], ordre: 2, multiplier: true },
  { id: "p1800", libelle: "1800 : multiplier pour un cube", exps: [3, 2, 2, 0], ordre: 3, multiplier: true },
];

export function presetParfaits(id: string | undefined): PresetParfaits {
  return EXEMPLES_PARFAITS.find((e) => e.id === id) ?? EXEMPLES_PARFAITS[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreParfait = "classer" | "multCarre" | "multCube" | "racine";
const GENRES: readonly GenreParfait[] = ["classer", "multCarre", "multCube", "racine"];

export const CHOIX_CLASSES = ["Carré parfait seulement", "Cube parfait seulement", "Carré et cube parfaits", "Ni carré ni cube"] as const;

export interface DefiParfait {
  genre: GenreParfait;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  n: number;
  f: Facteurs;
  bonne: string;
  explication: string;
}

/** Classe d'un entier d'après ses exposants. */
export function classeDe(f: Facteurs): (typeof CHOIX_CLASSES)[number] {
  const c2 = estParfaite(f, 2);
  const c3 = estParfaite(f, 3);
  return c2 && c3 ? CHOIX_CLASSES[2] : c2 ? CHOIX_CLASSES[0] : c3 ? CHOIX_CLASSES[1] : CHOIX_CLASSES[3];
}

const valeur = (f: Facteurs): number => Number(produitFacteurs(f));

function tirerFacteurs(al: ReturnType<typeof creerAlea>, nbP: number, choixExp: readonly number[], garde: (f: Facteurs) => boolean): Facteurs {
  for (let essai = 0; essai < 80; essai++) {
    const pool = [...PREMIERS_FIXES];
    const ps: number[] = [];
    for (let i = 0; i < nbP; i++) ps.push(pool.splice(al.entier(0, pool.length - 1), 1)[0]);
    const f = ps.sort((x, y) => x - y).map((p) => ({ p, e: al.parmi(choixExp) })).filter((x) => x.e > 0);
    if (f.length > 0 && garde(f) && valeur(f) <= 1_000_000) return f;
  }
  return [{ p: 2, e: 4 }, { p: 3, e: 2 }];
}

export function genererDefiParfait(graine: number): DefiParfait {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g * 11 + 1);
  const nbP = [1, 2, 2, 3][niveau];
  const montrerDecomp = niveau <= 1;
  const presenter = (f: Facteurs) => (montrerDecomp ? `$n=${texDecomp(f)}=${valeur(f)}$` : `$n=${valeur(f)}$`);

  if (genre === "classer") {
    const cible = al.entier(0, 3);
    const f =
      cible === 0
        ? tirerFacteurs(al, nbP, [0, 2, 4], (x) => estParfaite(x, 2) && !estParfaite(x, 3))
        : cible === 1
          ? tirerFacteurs(al, nbP, niveau >= 2 ? [0, 3, 3, 9] : [0, 3], (x) => estParfaite(x, 3) && !estParfaite(x, 2))
          : cible === 2
            ? tirerFacteurs(al, 1, [6], () => true)
            : tirerFacteurs(al, nbP, [0, 1, 2, 4, 5], (x) => x.some((y) => y.e % 2 === 1) && !estParfaite(x, 3));
    const bonne = classeDe(f);
    const c2 = estParfaite(f, 2);
    const c3 = estParfaite(f, 3);
    return {
      genre,
      type: "choix",
      n: valeur(f),
      f,
      choix: [...CHOIX_CLASSES],
      bonne,
      enonce: `${presenter(f)}. Que peux-tu dire de $n$ ?`,
      indice: "Regarde les exposants : tous pairs pour un carré, tous multiples de 3 pour un cube.",
      explication: `n = ${texteDecomp(f)}. Exposants : ${f.map((x) => x.e).join(", ")}. ${c2 ? "Tous pairs" : "Au moins un exposant impair"}, ${c3 ? "tous multiples de 3" : "au moins un exposant non multiple de 3"} : ${bonne.toLowerCase()}.`,
    };
  }

  if (genre === "multCarre" || genre === "multCube") {
    const m = genre === "multCarre" ? 2 : 3;
    const f = tirerFacteurs(al, Math.max(1, nbP), [1, 2, 3, 4, 5], (x) => !estParfaite(x, m));
    const mu = multiplicateurOrdre(f, m);
    return {
      genre,
      type: "nombre",
      n: valeur(f),
      f,
      bonne: String(mu.k),
      enonce: `${presenter(f)}. Quel est le plus petit entier $k\\geqslant 1$ tel que $n\\times k$ soit un ${m === 2 ? "carré" : "cube"} parfait ?`,
      indice: `Pour chaque premier, passe l'exposant au prochain multiple de ${m} ; k est le produit des facteurs ajoutés.`,
      explication: `n = ${texteDecomp(f)}. ${mu.ajouts.map((x) => `${x.p} : ajouter ${x.ajout} (exposant ${f.find((y) => y.p === x.p)?.e} → ${(f.find((y) => y.p === x.p)?.e ?? 0) + x.ajout})`).join(" ; ")}. k = ${mu.ajouts.map((x) => `${x.p}^${x.ajout}`).join(" × ")} = ${mu.k} et n × k = ${mu.produit} = ${mu.racine}${m === 2 ? "²" : "³"}.`,
    };
  }

  // racine : n est puissance m-ième parfaite, on cherche la racine
  const m = niveau >= 2 ? al.parmi([2, 3, 4, 5]) : al.parmi([2, 3]);
  const maxRacine = [12, 30, 30, 60][niveau];
  const borneM = m === 2 ? maxRacine : m === 3 ? Math.min(maxRacine, 25) : m === 4 ? 12 : 6;
  const racine = al.entier(2, borneM);
  const n = racine ** m;
  const f = facteursPremiers(n);
  const calc = racineOrdre(f, m);
  return {
    genre,
    type: "nombre",
    n,
    f,
    bonne: String(calc),
    enonce: `${presenter(f)} est ${NOM_ORDRE[m]}. Quelle est sa racine ${m === 2 ? "carrée" : m === 3 ? "cubique" : `${m}-ième`}, c'est-à-dire l'entier $r$ tel que $r^{${m}}=n$ ?`,
    indice: `Divise chaque exposant de la décomposition par ${m}, puis recompose le produit.`,
    explication: `n = ${texteDecomp(f)}. On divise chaque exposant par ${m} : ${f.map((x) => `${x.p}^${x.e / m}`).join(" × ")} = ${calc}. Vérification : ${calc}^${m} = ${n}.`,
  };
}

export function verifierDefiParfait(defi: DefiParfait, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse.trim() === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse.trim() === defi.bonne, explication: defi.explication };
  }
  const l = lireNombre(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === Number(defi.bonne), explication: defi.explication };
}
