/**
 * Outils communs aux simulations d'arithmétique (blocs ```multiples, ```division, ```classes, ```cycles et
 * ```tables) — module ISOMORPHE (aucun accès à window/document).
 *
 * Tous les calculs sensibles aux signes passent par BigInt : l'opérateur `%` de JavaScript renvoie un résultat négatif
 * pour un dividende négatif, ce qui est faux pour la division euclidienne (0 ⩽ r < |b|) et pour les congruences.
 */

export class SimSyntaxeError extends Error {}

/** Valeur absolue maximale acceptée pour un entier saisi (au-delà, BigInt resterait exact mais l'affichage deviendrait illisible). */
export const ENTIER_MAX = 1_000_000_000_000;

/** Entier relatif saisi en texte ("-7", "+12"), sans exposant ni décimale. null si invalide, vide ou trop grand. */
export function lireEntierBorne(texte: string): number | null {
  const t = texte.trim().replace(/[\s  ]/g, "").replace(/^−/, "-");
  if (!/^[+-]?\d+$/.test(t)) return null;
  const valeur = Number(t);
  return Number.isSafeInteger(valeur) && Math.abs(valeur) <= ENTIER_MAX ? valeur : null;
}

/** Lit les lignes « clé: valeur » d'un bloc. Clé hors de `cles`, ligne sans « : » ou clé répétée = SimSyntaxeError. */
export function lireCles(source: string, cles: readonly string[]): Record<string, string> {
  const resultat: Record<string, string> = {};
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new SimSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim();
    if (!cles.includes(cle)) throw new SimSyntaxeError(`Directive inconnue : « ${cle} » (attendu : ${cles.join(", ")}).`);
    if (cle in resultat) throw new SimSyntaxeError(`Directive répétée : « ${cle} ».`);
    resultat[cle] = valeur;
  }
  return resultat;
}

/** Entier d'une directive, avec valeur par défaut et bornes facultatives. */
export function entierDirective(
  brut: string | undefined,
  nom: string,
  defaut: number,
  min = -ENTIER_MAX,
  max = ENTIER_MAX
): number {
  if (brut === undefined) return defaut;
  const v = lireEntierBorne(brut);
  if (v === null) throw new SimSyntaxeError(`"${nom}:" doit être un entier (reçu « ${brut} »).`);
  if (v < min || v > max) throw new SimSyntaxeError(`"${nom}:" doit être compris entre ${min} et ${max} (reçu ${v}).`);
  return v;
}

// ---------------------------------------------------------------------------------------------------------------
// Calculs exacts

/** Reste euclidien dans [0, |n|[ : jamais négatif, quels que soient les signes de a et de n (n ≠ 0). */
export function resteEuclidien(a: bigint, n: bigint): bigint {
  const m = n < BigInt(0) ? -n : n;
  const r = a % m;
  return r < BigInt(0) ? r + m : r;
}

export interface DivisionExacte {
  quotient: bigint;
  reste: bigint;
}

/**
 * Division euclidienne dans ℤ : a = b·q + r avec 0 ⩽ r < |b| (b ≠ 0). Fonctionne pour a < 0 ET pour b < 0.
 * Exemples : −157 = 12×(−14) + 11 ; 157 = (−12)×(−13) + 1 ; −157 = (−12)×14 + 11.
 */
export function divisionEuclidienneExacte(a: bigint, b: bigint): DivisionExacte {
  if (b === BigInt(0)) throw new SimSyntaxeError("Le diviseur b doit être non nul.");
  const reste = resteEuclidien(a, b);
  return { quotient: (a - reste) / b, reste };
}

/** base^exposant mod n (n ≥ 1, exposant ≥ 0), résultat dans [0, n[, base négative ou nulle acceptée. */
export function puissanceModulaire(base: bigint, exposant: bigint, n: bigint): bigint {
  if (n === BigInt(1)) return BigInt(0);
  let resultat = BigInt(1);
  let b = resteEuclidien(base, n);
  let e = exposant;
  while (e > BigInt(0)) {
    if (e & BigInt(1)) resultat = (resultat * b) % n;
    b = (b * b) % n;
    e >>= BigInt(1);
  }
  return resultat;
}

export interface AnalyseCycle {
  /** Restes de base^k mod n pour k = 0, 1, … jusqu'à la première répétition (orbite complète). */
  orbite: number[];
  /** Nombre de restes avant l'entrée dans le cycle (0 si purement périodique). */
  prePeriode: number;
  /** Longueur du cycle. */
  periode: number;
}

/** Orbite exacte des restes de base^k mod n (k ≥ 0) : pré-période puis période. Suppose n ≥ 2 (au plus n restes distincts). */
export function analyserCycle(base: number, n: number): AnalyseCycle {
  const nb = BigInt(n);
  const bb = BigInt(base);
  const vu = new Map<number, number>();
  const orbite: number[] = [];
  let courant = resteEuclidien(BigInt(1), nb); // base^0 = 1 (y compris 0^0 = 1 par convention)
  for (let k = 0; ; k++) {
    const r = Number(courant);
    const deja = vu.get(r);
    if (deja !== undefined) return { orbite, prePeriode: deja, periode: k - deja };
    vu.set(r, k);
    orbite.push(r);
    courant = resteEuclidien(courant * bb, nb);
  }
}

/** Reste de base^N mod n d'après l'orbite (même résultat que puissanceModulaire, mais en montrant le raisonnement). */
export function exposantReduit(N: number, a: AnalyseCycle): number {
  if (N < a.prePeriode) return N;
  return a.prePeriode + ((N - a.prePeriode) % a.periode);
}

export function pgcdEntier(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Plus petit multiple commun strictement positif (utilisé seulement pour afficher « = mℤ » sur la droite des multiples). */
export function multipleCommunMin(valeurs: number[]): number {
  return valeurs.reduce((acc, v) => (acc / pgcdEntier(acc, v)) * Math.abs(v), 1);
}

/** Éléments inversibles de ℤ/nℤ et leurs inverses : { a: b } avec a·b ≡ 1 (mod n). */
export function inversibles(n: number): Map<number, number> {
  const resultat = new Map<number, number>();
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      if ((a * b) % n === 1 % n) {
        resultat.set(a, b);
        break;
      }
    }
  }
  return resultat;
}

/** Diviseurs de zéro de ℤ/nℤ : classes a ≠ 0 telles que a·b ≡ 0 pour au moins un b ≠ 0. */
export function diviseursDeZero(n: number): number[] {
  const resultat: number[] = [];
  for (let a = 1; a < n; a++) {
    for (let b = 1; b < n; b++) {
      if ((a * b) % n === 0) {
        resultat.push(a);
        break;
      }
    }
  }
  return resultat;
}
