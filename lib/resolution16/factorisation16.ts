/**
 * Moteur des expériences 9 à 12 du laboratoire « Résoudre dans ℂ » (leçon 25) : somme et produit des racines,
 * vérification et factorisation d'un trinôme, racine connue d'un polynôme du 3e degré, identification du quotient.
 * Fonctions PURES (sans React), appuyées sur le moteur existant `lib/equationsComplexes.ts` (aucun calcul dupliqué :
 * résolution du second degré, évaluation de Horner, division, polynômes).
 *
 * Politique de précision (documentée) :
 * - Un polynôme est une liste de coefficients complexes par degrés DÉCROISSANTS : [a, b, c] ou [a, b, c, d].
 * - Égalité de deux coefficients : écart ≤ 1e-9 × max(1, |u|, |v|) (TOL_COEF). Une factorisation « presque » juste
 *   (écart ≤ 5e-3 relatif, par exemple racines arrondies à 3 décimales) est signalée comme APPROCHÉE, jamais comme exacte.
 * - « P(α) = 0 » : décidé par `bilanRacine` (calcul exact en entiers quand c'est possible, sinon |P(α)| ≤ 1e-9 × échelle).
 *   Une valeur non nulle mais petite devant l'échelle (≤ 1 %, SEUIL_PROCHE) est dite « proche de 0 mais non nulle ».
 * - Modules limités à COEF_MAX = 10⁶ : au-delà, calculs refusés avec un message en français.
 */

import { add, cx, div, estFini, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { lireComplexe, texComplexe } from "@/lib/complexesTex";
import {
  bilanRacine,
  COEF_MAX,
  diviserParLineaire,
  polynomesEgaux,
  quotientParIdentification,
  resoudreSecondDegre,
  TOL_REPONSE_RACINE,
  verifierViete,
  type BilanRacine,
  type Poly,
} from "@/lib/equationsComplexes";

export { COEF_MAX };
/** Tolérance (relative) d'égalité de deux coefficients. */
export const TOL_COEF = 1e-9;
/** En dessous de ce rapport |P(α)| / échelle, une valeur non nulle est dite « proche de 0 ». */
export const SEUIL_PROCHE = 1e-2;

const netR = (x: number): number => (Math.abs(x) < 1e-12 || Object.is(x, -0) ? 0 : x);
const netC = (z: Cx): Cx => cx(netR(z.re), netR(z.im));
const egal = (u: Cx, v: Cx, tol = TOL_COEF): boolean => modC(sub(u, v)) <= tol * Math.max(1, modC(u), modC(v));
const nul = (z: Cx): boolean => z.re === 0 && z.im === 0;

export type Resultat<T> = ({ ok: true } & T) | { ok: false; erreur: string };

/** Les nombres sont finis et de module au plus COEF_MAX. */
export function validerNombres(zs: Cx[]): { ok: true } | { ok: false; erreur: string } {
  if (!zs.every(estFini)) return { ok: false, erreur: "Un des nombres n'est pas un nombre fini." };
  if (!zs.every((z) => modC(z) <= COEF_MAX)) return { ok: false, erreur: `Choisis des nombres de module au plus ${COEF_MAX.toLocaleString("fr-FR")}.` };
  return { ok: true };
}

/** Lit un nombre saisi (réel ou complexe) en refusant les modules démesurés. Message d'erreur en français. */
export function lireNombre(texte: string): { ok: true; valeur: Cx } | { ok: false; erreur: string } {
  const l = lireComplexe(texte);
  if (!l.ok) return l;
  const v = validerNombres([l.valeur]);
  return v.ok ? { ok: true, valeur: netC(l.valeur) } : v;
}

// --- Expérience 9 : somme et produit des racines ----------------------------------------------------------------

export interface SommeProduit {
  somme: Cx;
  produit: Cx;
}
/** S = z₁ + z₂ et P = z₁z₂. */
export function sommeProduit(z1: Cx, z2: Cx): SommeProduit {
  return { somme: netC(add(z1, z2)), produit: netC(mul(z1, z2)) };
}

export interface ConstructionPoly {
  a: Cx;
  b: Cx;
  c: Cx;
  p: Poly;
  somme: Cx;
  produit: Cx;
  /** z₁ = z₂ : racine double. */
  double: boolean;
  /** Relations de Viète relues sur les coefficients : −b/a = S et c/a = P. */
  sommeLue: Cx;
  produitLu: Cx;
}

/** P(z) = a(z − z₁)(z − z₂) = az² + bz + c avec b = −a(z₁ + z₂) et c = a z₁ z₂. Refuse a = 0. */
export function construireDepuisRacines(a: Cx, z1: Cx, z2: Cx): Resultat<ConstructionPoly> {
  const v = validerNombres([a, z1, z2]);
  if (!v.ok) return v;
  if (nul(a)) return { ok: false, erreur: "Il faut a ≠ 0 : si a = 0, le polynôme n'est plus du second degré." };
  const { somme, produit } = sommeProduit(z1, z2);
  const b = netC(oppose(mul(a, somme)));
  const c = netC(mul(a, produit));
  const sommeLue = div(oppose(b), a);
  const produitLu = div(c, a);
  if (sommeLue === null || produitLu === null) return { ok: false, erreur: "Le calcul a échoué (division par zéro)." };
  return { ok: true, a, b, c, p: [a, b, c], somme, produit, double: egal(z1, z2, 1e-12), sommeLue: netC(sommeLue), produitLu: netC(produitLu) };
}

/** S = −b/a et P = c/a lus sur les coefficients (relations de Viète). */
export function sommeProduitAttendus(a: Cx, b: Cx, c: Cx): Resultat<SommeProduit> {
  const v = validerNombres([a, b, c]);
  if (!v.ok) return v;
  if (nul(a)) return { ok: false, erreur: "Il faut a ≠ 0 pour lire la somme et le produit des racines." };
  const s = div(oppose(b), a);
  const p = div(c, a);
  if (s === null || p === null) return { ok: false, erreur: "Division par zéro." };
  return { ok: true, somme: netC(s), produit: netC(p) };
}

/** Les deux nombres de somme S et de produit P sont les solutions de z² − Sz + P = 0 (racine double comptée deux fois). */
export function racinesDepuisSommeProduit(somme: Cx, produit: Cx): Resultat<{ racines: [Cx, Cx]; double: boolean }> {
  const v = validerNombres([somme, produit]);
  if (!v.ok) return v;
  const r = resoudreSecondDegre(cx(1), oppose(somme), produit);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const [u, w] = r.double ? [r.racines[0], r.racines[0]] : [r.racines[0], r.racines[1]];
  return { ok: true, racines: [netC(u), netC(w)], double: r.double };
}

export interface ControleSP {
  somme: Cx;
  produit: Cx;
  sommeAttendue: Cx;
  produitAttendu: Cx;
  sommeOk: boolean;
  produitOk: boolean;
}
/** Contrôle de Viète (réutilise le moteur existant). Pour une racine double, passer deux fois la même racine. */
export function controleSommeProduit(a: Cx, b: Cx, c: Cx, z1: Cx, z2: Cx): Resultat<{ bilan: ControleSP }> {
  if (nul(a)) return { ok: false, erreur: "Il faut a ≠ 0." };
  const r = verifierViete(a, b, c, z1, z2);
  return r === null ? { ok: false, erreur: "Contrôle impossible." } : { ok: true, bilan: r };
}

export interface LigneEffetA {
  a: number;
  b: Cx;
  c: Cx;
  somme: Cx;
  produit: Cx;
}
/** Mêmes racines, plusieurs coefficients dominants : b et c sont multipliés par a, S et P ne changent pas. */
export function effetCoefficientDominant(z1: Cx, z2: Cx, valeursA: number[]): LigneEffetA[] {
  const out: LigneEffetA[] = [];
  for (const a of valeursA) {
    const r = construireDepuisRacines(cx(a), z1, z2);
    if (r.ok) out.push({ a, b: r.b, c: r.c, somme: r.sommeLue, produit: r.produitLu });
  }
  return out;
}

export type ErreurSP = "ok" | "signe" | "oubli-a" | "faux";
/** Diagnostic d'une somme saisie par l'élève : « −b/a » attendu ; erreurs types : signe oublié (b/a), division par a oubliée (−b). */
export function diagnostiquerSomme(a: Cx, b: Cx, saisie: Cx): ErreurSP {
  const att = sommeProduitAttendus(a, b, cx(0));
  if (!att.ok) return "faux";
  if (egal(saisie, att.somme, TOL_REPONSE_RACINE)) return "ok";
  if (egal(saisie, oppose(att.somme), TOL_REPONSE_RACINE)) return "signe";
  if (egal(saisie, oppose(b), TOL_REPONSE_RACINE)) return "oubli-a";
  return "faux";
}
/** Diagnostic d'un produit saisi : « c/a » attendu ; erreur type : division par a oubliée (c). */
export function diagnostiquerProduit(a: Cx, c: Cx, saisie: Cx): ErreurSP {
  const att = sommeProduitAttendus(a, cx(0), c);
  if (!att.ok) return "faux";
  if (egal(saisie, att.produit, TOL_REPONSE_RACINE)) return "ok";
  if (egal(saisie, oppose(att.produit), TOL_REPONSE_RACINE)) return "signe";
  if (egal(saisie, c, TOL_REPONSE_RACINE)) return "oubli-a";
  return "faux";
}

// --- Expérience 10 : vérification et factorisation --------------------------------------------------------------

export interface DeveloppementFactorisation {
  somme: Cx;
  produit: Cx;
  /** (z − z₁)(z − z₂) = z² − Sz + P. */
  monique: Poly;
  /** a(z − z₁)(z − z₂) = az² − aSz + aP. */
  poly: Poly;
}
/** Développement progressif de a(z − z₁)(z − z₂). */
export function developperFactorisation(a: Cx, z1: Cx, z2: Cx): DeveloppementFactorisation {
  const { somme, produit } = sommeProduit(z1, z2);
  const monique: Poly = [cx(1), netC(oppose(somme)), produit];
  return { somme, produit, monique, poly: [a, netC(oppose(mul(a, somme))), netC(mul(a, produit))] };
}

export interface FactorisationProposee {
  a: Cx;
  z1: Cx;
  z2: Cx;
}
export type TypeDiagnostic = "ok" | "approche" | "signe" | "oubli-a" | "multiplicite" | "racine-fausse" | "autre";
export interface LigneCoefficient {
  /** Nom du coefficient : « de z² », « de z », « constant ». */
  nom: string;
  attendu: Cx;
  obtenu: Cx;
  egal: boolean;
}
export interface DiagnosticFactorisation {
  type: TypeDiagnostic;
  /** La factorisation proposée se redéveloppe exactement (à TOL_COEF près) en P. */
  ok: boolean;
  developpe: Poly;
  lignes: LigneCoefficient[];
  /** Chaque racine proposée annule-t-elle P ? */
  racinesValides: [boolean, boolean];
}

const NOMS_COEF = ["de z²", "de z", "constant"];

const memeEnsemble = (u: [Cx, Cx], v: [Cx, Cx], tol = TOL_REPONSE_RACINE): boolean =>
  (egal(u[0], v[0], tol) && egal(u[1], v[1], tol)) || (egal(u[0], v[1], tol) && egal(u[1], v[0], tol));

/**
 * Compare la factorisation proposée a'(z − z₁')(z − z₂') au polynôme P = az² + bz + c, coefficient par coefficient, et
 * reconnaît les erreurs typiques : « signe » (racines opposées : on a écrit z + z₁ au lieu de z − z₁), « oubli-a » (bonnes
 * racines, mauvais coefficient dominant), « multiplicité » (une racine double écrite deux racines distinctes ou l'inverse),
 * « racine-fausse », « approche » (valeurs arrondies : égalité à 5·10⁻³ près seulement).
 */
export function diagnostiquerFactorisation(p: Poly, q: FactorisationProposee): Resultat<{ diagnostic: DiagnosticFactorisation }> {
  const v = validerNombres([...p, q.a, q.z1, q.z2]);
  if (!v.ok) return v;
  if (p.length !== 3) return { ok: false, erreur: "Le polynôme doit être du second degré." };
  if (nul(p[0])) return { ok: false, erreur: "Il faut a ≠ 0 : si a = 0, le polynôme n'est plus du second degré." };
  const dev = developperFactorisation(q.a, q.z1, q.z2).poly;
  const lignes = dev.map((d, k) => ({ nom: NOMS_COEF[k], attendu: p[k], obtenu: d, egal: egal(d, p[k]) }));
  const racinesValides: [boolean, boolean] = [bilanRacine(p, q.z1).estRacine, bilanRacine(p, q.z2).estRacine];
  const base = { developpe: dev, lignes, racinesValides };
  if (polynomesEgaux(dev, p, TOL_COEF)) return { ok: true, diagnostic: { ...base, type: "ok", ok: true } };
  if (dev.every((d, k) => egal(d, p[k], TOL_REPONSE_RACINE))) return { ok: true, diagnostic: { ...base, type: "approche", ok: false } };

  const vraies = resoudreSecondDegre(p[0], p[1], p[2]);
  if (!vraies.ok) return { ok: false, erreur: vraies.erreur };
  const r: [Cx, Cx] = vraies.double ? [vraies.racines[0], vraies.racines[0]] : [vraies.racines[0], vraies.racines[1]];
  const prop: [Cx, Cx] = [q.z1, q.z2];
  const oppose2: [Cx, Cx] = [oppose(q.z1), oppose(q.z2)];
  let type: TypeDiagnostic;
  if (memeEnsemble(prop, r)) type = "oubli-a";
  else if (memeEnsemble(oppose2, r)) type = "signe";
  else if (
    // racine double écrite avec une seule bonne racine, ou deux racines distinctes réduites à une seule répétée
    (vraies.double && (egal(q.z1, r[0], TOL_REPONSE_RACINE) || egal(q.z2, r[0], TOL_REPONSE_RACINE))) ||
    (!vraies.double && egal(q.z1, q.z2, TOL_REPONSE_RACINE) && (egal(q.z1, r[0], TOL_REPONSE_RACINE) || egal(q.z1, r[1], TOL_REPONSE_RACINE)))
  )
    type = "multiplicite";
  else if (!racinesValides[0] || !racinesValides[1]) type = "racine-fausse";
  else type = "autre";
  return { ok: true, diagnostic: { ...base, type, ok: false } };
}

/** Explication pédagogique de chaque type de diagnostic (texte avec formules entre « $ »). */
export function messageDiagnostic(type: TypeDiagnostic): string {
  switch (type) {
    case "ok":
      return "✓ La factorisation se redéveloppe exactement en P : les trois coefficients sont égaux.";
    case "approche":
      return "≈ Les coefficients sont presque égaux, mais pas exactement : avec des valeurs arrondies, la factorisation n'est qu'approchée. Écris les solutions exactes.";
    case "signe":
      return "✗ Erreur de signe : les facteurs sont de la forme $z - z_k$. Tu as écrit les opposés des solutions (par exemple $z + 2$ au lieu de $z - 2$ pour la solution $2$).";
    case "oubli-a":
      return "✗ Les solutions sont bonnes, mais le coefficient dominant $a$ est faux ou oublié : le produit $(z - z_1)(z - z_2)$ donne $z^2 + \\dots$, et il faut multiplier par $a$ pour retrouver $az^2 + \\dots$.";
    case "multiplicite":
      return "✗ Erreur de multiplicité : une racine double compte deux fois, et deux racines distinctes ne se remplacent pas par une même racine écrite deux fois.";
    case "racine-fausse":
      return "✗ Au moins un des nombres proposés n'est pas solution : $P(z_k) \\neq 0$.";
    default:
      return "✗ La factorisation ne se redéveloppe pas en P : compare les coefficients un par un pour voir lequel est faux.";
  }
}

/** Factorisation exacte a(z − z₁)(z − z₂) d'un trinôme (réutilise le moteur) : racines avec multiplicité, ou erreur. */
export function factoriserTrinome(p: Poly): Resultat<{ a: Cx; racines: [Cx, Cx]; double: boolean }> {
  const v = validerNombres(p);
  if (!v.ok) return v;
  if (p.length !== 3) return { ok: false, erreur: "Le polynôme doit être du second degré." };
  const r = resoudreSecondDegre(p[0], p[1], p[2]);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const racines: [Cx, Cx] = r.double ? [r.racines[0], r.racines[0]] : [r.racines[0], r.racines[1]];
  return { ok: true, a: p[0], racines, double: r.double };
}

// --- Expérience 11 : une racine connue (3e degré) -----------------------------------------------------------------

export type StatutRacine = "nul-exact" | "nul-tolerance" | "proche" | "non-nul";

export interface CalculPdeAlpha {
  p: Poly;
  alpha: Cx;
  alpha2: Cx;
  alpha3: Cx;
  /** aα³, bα², cα, d. */
  termes: [Cx, Cx, Cx, Cx];
  /** Somme des quatre termes (affichée) : P(α). */
  somme: Cx;
  /** P(α) par la méthode de Horner (contrôle : doit coïncider avec la somme). */
  valeur: Cx;
  module: number;
  echelle: number;
  seuil: number;
  statut: StatutRacine;
  /** Le calcul est fait en entiers exacts : l'égalité (ou l'inégalité) est une certitude. */
  exact: boolean;
  /** Reste de la division de P par z − α : égal à P(α). */
  reste: Cx;
  quotient: Poly;
  /** z − α divise P (reste nul à la tolérance près). */
  divisible: boolean;
}

/** Statut de P(α) selon le bilan de racine : exactement nul, nul à la tolérance, proche de 0 mais non nul, non nul. */
export function statutRacine(b: BilanRacine): StatutRacine {
  if (b.estRacine) return b.exact ? "nul-exact" : "nul-tolerance";
  return b.module <= SEUIL_PROCHE * Math.max(b.echelle, 1e-300) ? "proche" : "non-nul";
}

/** Calcul progressif de P(α) pour P = az³ + bz² + cz + d : puissances, termes, somme, reste de la division par z − α. */
export function calculerPdeAlpha(p: Poly, alpha: Cx): Resultat<{ calcul: CalculPdeAlpha }> {
  if (p.length !== 4) return { ok: false, erreur: "Le polynôme doit être du troisième degré : az³ + bz² + cz + d." };
  const v = validerNombres([...p, alpha]);
  if (!v.ok) return v;
  if (nul(p[0])) return { ok: false, erreur: "Il faut a ≠ 0 : si a = 0, le polynôme n'est plus du troisième degré." };
  const alpha2 = netC(mul(alpha, alpha));
  const alpha3 = netC(mul(alpha2, alpha));
  const termes: [Cx, Cx, Cx, Cx] = [netC(mul(p[0], alpha3)), netC(mul(p[1], alpha2)), netC(mul(p[2], alpha)), p[3]];
  const somme = netC(termes.reduce((s, t) => add(s, t), cx(0)));
  const bilan = bilanRacine(p, alpha);
  const div1 = diviserParLineaire(p, alpha);
  return {
    ok: true,
    calcul: {
      p,
      alpha,
      alpha2,
      alpha3,
      termes,
      somme,
      valeur: netC(bilan.valeur),
      module: bilan.module,
      echelle: bilan.echelle,
      seuil: bilan.seuil,
      statut: statutRacine(bilan),
      exact: bilan.exact,
      reste: netC(div1.reste),
      quotient: div1.quotient.map(netC),
      divisible: bilan.estRacine,
    },
  };
}

// --- Expérience 12 : identification du quotient --------------------------------------------------------------------

/** Développe (z − α)(Az² + Bz + C) = Az³ + (B − αA)z² + (C − αB)z − αC. */
export function developperProduitLineaire(alpha: Cx, q: Poly): Poly {
  const [A, B, C] = q;
  return [A, netC(sub(B, mul(alpha, A))), netC(sub(C, mul(alpha, B))), netC(oppose(mul(alpha, C)))];
}

export interface IdentificationQuotient {
  A: Cx;
  B: Cx;
  C: Cx;
  /** d + αC : nul si et seulement si α est racine (la quatrième relation −αC = d est alors vérifiée). */
  reste: Cx;
  alphaRacine: boolean;
  /** Le produit (z − α)(Az² + Bz + C) redéveloppé. */
  redeveloppe: Poly;
}

/** A = a, B − αA = b, C − αB = c, −αC = d : les trois premières relations donnent A, B, C ; la dernière est un contrôle. */
export function identifierQuotient(p: Poly, alpha: Cx): Resultat<{ identification: IdentificationQuotient }> {
  if (p.length !== 4) return { ok: false, erreur: "Le polynôme doit être du troisième degré : az³ + bz² + cz + d." };
  const v = validerNombres([...p, alpha]);
  if (!v.ok) return v;
  if (nul(p[0])) return { ok: false, erreur: "Il faut a ≠ 0 : si a = 0, le polynôme n'est plus du troisième degré." };
  const { quotient, reste } = quotientParIdentification(p, alpha);
  const q = quotient.map(netC);
  const redeveloppe = developperProduitLineaire(alpha, q);
  return { ok: true, identification: { A: q[0], B: q[1], C: q[2], reste: netC(reste), alphaRacine: bilanRacine(p, alpha).estRacine, redeveloppe } };
}

export type TypeComparaison = "ok" | "approche" | "signe" | "oubli-a" | "pas-racine" | "autre";
export interface LigneRelation {
  /** « A = a », « B − αA = b »… sous forme TeX. */
  relation: string;
  degre: number;
  /** Côté gauche calculé avec les valeurs de l'élève. */
  gauche: Cx;
  droite: Cx;
  egal: boolean;
}
export interface ComparaisonQuotient {
  type: TypeComparaison;
  ok: boolean;
  lignes: LigneRelation[];
  redeveloppe: Poly;
}

const RELATIONS = ["A = a", "B - \\alpha A = b", "C - \\alpha B = c", "-\\alpha C = d"];

/** Compare le quotient proposé (A, B, C) à P : redéveloppe (z − α)(Az² + Bz + C) et compare aux coefficients de P. */
export function comparerQuotient(p: Poly, alpha: Cx, q: Poly): Resultat<{ comparaison: ComparaisonQuotient }> {
  if (p.length !== 4 || q.length !== 3) return { ok: false, erreur: "Il faut quatre coefficients pour P et trois pour le quotient." };
  const v = validerNombres([...p, alpha, ...q]);
  if (!v.ok) return v;
  if (nul(p[0])) return { ok: false, erreur: "Il faut a ≠ 0 : si a = 0, le polynôme n'est plus du troisième degré." };
  const dev = developperProduitLineaire(alpha, q);
  const lignes = dev.map((d, k) => ({ relation: RELATIONS[k], degre: 3 - k, gauche: d, droite: p[k], egal: egal(d, p[k]) }));
  const base = { lignes, redeveloppe: dev };
  if (polynomesEgaux(dev, p, TOL_COEF)) return { ok: true, comparaison: { ...base, type: "ok", ok: true } };
  if (dev.every((d, k) => egal(d, p[k], TOL_REPONSE_RACINE))) return { ok: true, comparaison: { ...base, type: "approche", ok: false } };
  const racine = bilanRacine(p, alpha).estRacine;
  let type: TypeComparaison;
  if (!racine) type = "pas-racine";
  else {
    const bon = quotientParIdentification(p, alpha).quotient;
    const signe = quotientParIdentification(p, oppose(alpha)).quotient;
    const aSurUn = nul(p[0]) ? null : div(cx(1), p[0]);
    // chaîne d'identification avec A = 1 au lieu de A = a : B = b + α, C = c + αB
    const B1 = add(p[1], alpha);
    const chaineA1: Poly = [cx(1), B1, add(p[2], mul(alpha, B1))];
    if (signe.every((w, k) => egal(w, q[k]))) type = "signe";
    else if (!egal(p[0], cx(1)) && ((aSurUn !== null && bon.every((w, k) => egal(mul(w, aSurUn), q[k]))) || chaineA1.every((w, k) => egal(w, q[k])))) type = "oubli-a";
    else type = "autre";
  }
  return { ok: true, comparaison: { ...base, type, ok: false } };
}

/** Explication pédagogique pour chaque type d'erreur de comparaison. */
export function messageComparaison(type: TypeComparaison): string {
  switch (type) {
    case "ok":
      return "✓ Le produit redéveloppé est égal à P : les quatre relations sont vérifiées.";
    case "approche":
      return "≈ Les relations sont presque vérifiées, mais pas exactement : écris les valeurs exactes du quotient.";
    case "signe":
      return "✗ Erreur de signe sur $\\alpha$ : on a $B = b + \\alpha A$ et $C = c + \\alpha B$ (le signe de $\\alpha$ change quand on passe de $B - \\alpha A = b$ à $B = b + \\alpha A$).";
    case "oubli-a":
      return "✗ Le coefficient dominant du quotient est $A = a$ (et non $1$) : la première relation $A = a$ donne $A$, et $B$, $C$ s'en déduisent.";
    case "pas-racine":
      return "✗ Le nombre $\\alpha$ n'est pas racine de P : la relation $-\\alpha C = d$ ne peut pas être vérifiée, donc $z - \\alpha$ ne divise pas P.";
    default:
      return "✗ Le produit redéveloppé n'est pas P : repère la première relation fausse dans le tableau.";
  }
}

// --- Écriture TeX des facteurs ------------------------------------------------------------------------------------

/** Facteur « z − r » en TeX : « z-2 », « z+2 », « z-2i », « z-\left(1+2i\right) », « z » si r = 0. */
export function texFacteur(r: Cx, variable = "z"): string {
  const re = Math.abs(r.re) < 5e-10 ? 0 : r.re;
  const im = Math.abs(r.im) < 5e-10 ? 0 : r.im;
  if (re === 0 && im === 0) return variable;
  if (im === 0 || re === 0) {
    const t = texComplexe(cx(Math.abs(re), Math.abs(im)));
    return `${variable}${(im === 0 ? re : im) < 0 ? "+" : "-"}${t}`;
  }
  return `${variable}-\\left(${texComplexe(r)}\\right)`;
}
