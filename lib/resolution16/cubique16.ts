/**
 * Calculs du laboratoire « Résoudre dans ℂ » pour les expériences 13 à 16 (division par z − α, résolution du troisième
 * degré avec racine connue, conjuguées et multiplicités, synthèse). Fonctions PURES, sans React, qui s'appuient sur le
 * moteur existant `lib/equationsComplexes.ts` : on n'y refait pas les calculs, on y ajoute la mise en forme des étapes
 * (tableau de Horner, division posée, parcours en cinq temps), le classement des racines et quelques familles contrôlées.
 *
 * Aucune formule de Cardan : le troisième degré n'est résolu QUE lorsqu'une racine est fournie et vérifiée.
 *
 * Conventions : un polynôme est la liste de ses coefficients complexes par degrés DÉCROISSANTS ; « nul » se juge avec les
 * tolérances du moteur (relatives), jamais par `===` après un calcul décimal.
 */

import { add, conj, cx, distance, mul, modC, natureTriangle, cercleCirconscrit, estFini, sub, type Cercle, type Cx, type NatureTriangle } from "@/lib/complexes";
import {
  bilanRacine,
  COEF_MAX,
  comparerRacines,
  divisionEuclidienne,
  evaluerPolynome,
  polynomeDepuisRacines,
  polynomesEgaux,
  resoudreSecondDegre,
  resoudreTroisiemeDegre,
  type BilanRacine,
  type Poly,
  type ResultatTroisiemeDegre,
} from "@/lib/equationsComplexes";

export type { Cx, Poly };

const net = (x: number): number => (x === 0 || Object.is(x, -0) ? 0 : x);
const netC = (z: Cx): Cx => ({ re: net(z.re), im: net(z.im) });
/** Tolérance relative pour dire qu'un complexe est réel ou que deux complexes sont égaux. */
export const TOL_REEL = 1e-9;

/** z est réel (partie imaginaire négligeable devant max(1, |z|)). */
export const estReelC = (z: Cx): boolean => Math.abs(z.im) <= TOL_REEL * Math.max(1, modC(z));
/** Tous les coefficients du polynôme sont réels. */
export const polyReel = (p: Poly): boolean => p.every(estReelC);
const memeNombre = (u: Cx, v: Cx): boolean => modC(sub(u, v)) <= TOL_REEL * Math.max(1, modC(u), modC(v));

/** Polynôme débarrassé des bruits d'arrondi (|x| < 1e-12·max(1,|coef|) devient 0). */
export function nettoyerPoly(p: Poly): Poly {
  return p.map((w) => {
    const e = 1e-12 * Math.max(1, modC(w));
    return netC({ re: Math.abs(w.re) < e ? 0 : w.re, im: Math.abs(w.im) < e ? 0 : w.im });
  });
}

// --- Validation des données ------------------------------------------------------------------------------------

/** Message d'erreur en français si la division de p par z − z0 n'a pas de sens, null sinon. */
export function erreurDivision(p: Poly, z0: Cx): string | null {
  if (p.length < 2) return "Le dividende doit être au moins du premier degré.";
  if (p.length > 5) return "Le laboratoire traite les dividendes jusqu'au quatrième degré.";
  if (![...p, z0].every(estFini)) return "Un des nombres n'est pas un nombre fini.";
  if ([...p, z0].some((w) => modC(w) > COEF_MAX)) return `Choisis des nombres de module au plus ${COEF_MAX.toLocaleString("fr-FR")}.`;
  if (p[0].re === 0 && p[0].im === 0) return "Le coefficient dominant doit être non nul : sinon le dividende n'a pas le degré annoncé.";
  return null;
}

// --- Schéma de Horner et division posée -------------------------------------------------------------------------

export interface TableHorner {
  /** Coefficients de P, du plus haut degré au terme constant. */
  coefs: Poly;
  z0: Cx;
  /** Ligne « × α » : 0 sous le premier coefficient, puis α fois le résultat précédent. */
  produits: Cx[];
  /** Ligne des résultats : les n coefficients du quotient, puis le reste. */
  resultats: Cx[];
  quotient: Poly;
  /** Le reste calculé, égal à P(α). */
  reste: Cx;
  /** z − α divise P (le reste est nul à la tolérance du moteur). */
  divise: boolean;
  /** Le calcul est exact (entiers de taille modérée) : « nul » est alors une certitude. */
  exact: boolean;
}

export type ResultatHorner = { ok: true; table: TableHorner } | { ok: false; erreur: string };

/** Division de P par z − α rangée dans le tableau de Horner (méthode facultative du cours, section 16). */
export function tableHorner(p: Poly, z0: Cx): ResultatHorner {
  const e = erreurDivision(p, z0);
  if (e) return { ok: false, erreur: e };
  const produits: Cx[] = [cx(0)];
  const resultats: Cx[] = [p[0]];
  for (let k = 1; k < p.length; k++) {
    const prod = mul(z0, resultats[k - 1]);
    produits.push(prod);
    resultats.push(add(p[k], prod));
  }
  const bilan = bilanRacine(p, z0);
  return {
    ok: true,
    table: {
      coefs: p,
      z0,
      produits: produits.map(netC),
      resultats: resultats.map(netC),
      quotient: resultats.slice(0, -1).map(netC),
      reste: netC(resultats[resultats.length - 1]),
      divise: bilan.estRacine,
      exact: bilan.exact,
    },
  };
}

/** Une ligne de la division posée : terme du quotient, produit à retirer, reste partiel. */
export interface LigneDivisionPosee {
  /** Numéro de la ligne (1 pour le premier terme du quotient). */
  numero: number;
  /** Degré du terme du quotient obtenu à cette ligne. */
  degre: number;
  /** Terme du quotient : coefficient de z^degre. */
  terme: Cx;
  /** Reste partiel avant la ligne (coefficients décroissants). */
  avant: Poly;
  /** Produit terme·z^degre·(z − α) : coefficients de z^(degre+1) et de z^degre. */
  produit: [Cx, Cx];
  /** Reste partiel après soustraction (le terme de tête a disparu). */
  apres: Poly;
}

export interface DivisionPosee {
  lignes: LigneDivisionPosee[];
  quotient: Poly;
  reste: Cx;
}

/** Division euclidienne posée de P par z − α, décomposée ligne par ligne (terme, produit, soustraction). */
export function divisionPosee(p: Poly, z0: Cx): { ok: true; division: DivisionPosee } | { ok: false; erreur: string } {
  const e = erreurDivision(p, z0);
  if (e) return { ok: false, erreur: e };
  const d = divisionEuclidienne(p, z0);
  let avant: Poly = p;
  const lignes: LigneDivisionPosee[] = d.lignes.map((l, i) => {
    const ligne: LigneDivisionPosee = {
      numero: i + 1,
      degre: l.degre,
      terme: netC(l.coef),
      avant: avant.map(netC),
      produit: [netC(l.coef), netC(mul(cx(-1), mul(l.coef, z0)))],
      apres: l.reste.map(netC),
    };
    avant = l.reste;
    return ligne;
  });
  return { ok: true, division: { lignes, quotient: d.quotient.map(netC), reste: netC(d.reste) } };
}

/** Écritures fautives classiques d'un coefficient du quotient (pour expliquer l'erreur d'un élève). */
export type ErreurQuotient = "signe-alpha" | "oubli-coefficient" | "oubli-produit" | "autre";

/**
 * Diagnostic d'une saisie « liste de coefficients du quotient » : reconnaît l'erreur de signe sur α (on soustrait α·q au lieu de
 * l'ajouter), l'oubli du coefficient de P, l'oubli du produit α·q. Renvoie null si la saisie est correcte (à la tolérance près).
 */
export function diagnostiquerQuotient(p: Poly, z0: Cx, saisie: Poly, tol = 5e-3): ErreurQuotient | null {
  const t = erreurDivision(p, z0) ? null : tableHorner(p, z0);
  if (!t || !t.ok) return "autre";
  const attendu = t.table.quotient;
  const egal = (a: Poly, b: Poly) => a.length === b.length && a.every((w, i) => modC(sub(w, b[i])) <= tol * Math.max(1, modC(b[i])));
  if (egal(saisie, attendu)) return null;
  const variante = (f: (coef: Cx, prec: Cx) => Cx): Poly => {
    const q: Poly = [p[0]];
    for (let k = 1; k < p.length - 1; k++) q.push(f(p[k], q[k - 1]));
    return q;
  };
  if (egal(saisie, variante((c, q) => sub(c, mul(z0, q))))) return "signe-alpha";
  if (egal(saisie, variante((_, q) => mul(z0, q)))) return "oubli-coefficient";
  if (egal(saisie, variante((c) => c))) return "oubli-produit";
  return "autre";
}

// --- Classement des racines d'un polynôme du troisième degré ------------------------------------------------------

export type TypeRacines =
  | "trois-reelles"
  | "reelle-conjuguees"
  | "reelle-non-conjuguees"
  | "deux-reelles-une-non-reelle"
  | "trois-non-reelles"
  | "double-simple"
  | "triple";

export const LIBELLE_TYPE: Record<TypeRacines, string> = {
  "trois-reelles": "trois racines réelles distinctes",
  "reelle-conjuguees": "une racine réelle et deux racines non réelles conjuguées",
  "reelle-non-conjuguees": "une racine réelle et deux racines non réelles non conjuguées",
  "deux-reelles-une-non-reelle": "deux racines réelles et une racine non réelle",
  "trois-non-reelles": "trois racines non réelles",
  "double-simple": "une racine double et une racine simple",
  triple: "une racine triple",
};

export interface BilanClassement {
  type: TypeRacines;
  nbReelles: number;
  /** Les racines non réelles (comptées avec multiplicité) vont par paires de conjuguées. */
  pairesConjuguees: boolean;
}

/** Les racines (avec multiplicité) sont-elles stables par conjugaison, multiplicités comprises ? */
export function pairesConjuguees(racines: Cx[]): { ok: boolean; orphelines: Cx[] } {
  const libres = racines.filter((z) => !estReelC(z)).map((z) => ({ z, prise: false }));
  const orphelines: Cx[] = [];
  for (const u of libres) {
    if (u.prise) continue;
    u.prise = true;
    const c = conj(u.z);
    const autre = libres.find((v) => !v.prise && memeNombre(v.z, c));
    if (autre) autre.prise = true;
    else orphelines.push(u.z);
  }
  return { ok: orphelines.length === 0, orphelines };
}

/** Classe les racines d'une cubique : `racines` et `multiplicites` (somme 3) comme dans `resoudreTroisiemeDegre`. */
export function classerCubique(racines: Cx[], multiplicites: number[]): BilanClassement {
  const developpees: Cx[] = [];
  racines.forEach((z, i) => {
    for (let k = 0; k < multiplicites[i]; k++) developpees.push(z);
  });
  const nbReelles = developpees.filter(estReelC).length;
  const { ok } = pairesConjuguees(developpees);
  let type: TypeRacines;
  if (racines.length === 1) type = "triple";
  else if (racines.length === 2) type = "double-simple";
  else if (nbReelles === 3) type = "trois-reelles";
  else if (nbReelles === 1) type = ok ? "reelle-conjuguees" : "reelle-non-conjuguees";
  else if (nbReelles === 2) type = "deux-reelles-une-non-reelle";
  else type = "trois-non-reelles";
  return { type, nbReelles, pairesConjuguees: ok };
}

// --- Parcours complet du troisième degré avec racine connue ------------------------------------------------------

export interface ParcoursOk {
  ok: true;
  p: Poly;
  z0: Cx;
  bilan: BilanRacine;
  /** Q = Az² + Bz + C tel que P = (z − α)Q. */
  quotient: Poly;
  table: TableHorner;
  division: DivisionPosee;
  /** Contrôle de l'identification : −αC doit valoir d (même condition que « α est racine »). */
  controleIdentification: Cx;
  delta: Cx;
  /** Une racine carrée δ de Δ (δ² = Δ). */
  racineDelta: Cx;
  deltaNul: boolean;
  deltaReel: boolean;
  /** Racines du trinôme Q (distinctes, ordre d'affichage du moteur). */
  racinesTrinome: Cx[];
  /** Racines distinctes de P avec leur multiplicité (somme 3), triées. */
  racines: Cx[];
  multiplicites: number[];
  /** Les trois racines comptées avec multiplicité (z₁, z₂, z₃) : celles de l'énoncé du parcours. */
  racinesDeveloppees: Cx[];
  classement: BilanClassement;
  /** P(z_k) pour chaque racine distincte. */
  verifications: Array<{ z: Cx; bilan: BilanRacine }>;
  /** a(z − z₁)(z − z₂)(z − z₃) redéveloppé, et son accord avec P. */
  developpe: Poly;
  developpeOk: boolean;
  /** Coefficients de P réels ? */
  coefficientsReels: boolean;
}

export type Parcours =
  | ParcoursOk
  | { ok: false; raison: "coefficient" | "pas-racine" | "invalide"; erreur: string; bilan?: BilanRacine; table?: TableHorner };

/** Enchaîne les cinq temps : racine connue, vérification, factorisation, second degré, solutions. Refuse une fausse racine. */
export function parcoursTroisiemeDegre(p: Poly, z0: Cx): Parcours {
  const r: ResultatTroisiemeDegre = resoudreTroisiemeDegre(p, z0);
  if (!r.ok) {
    const t = r.raison === "pas-racine" ? tableHorner(p, z0) : null;
    return { ok: false, raison: r.raison, erreur: r.erreur, bilan: r.bilan, table: t && t.ok ? t.table : undefined };
  }
  const h = tableHorner(p, z0);
  const dv = divisionPosee(p, z0);
  if (!h.ok || !dv.ok) return { ok: false, raison: "invalide", erreur: h.ok ? (dv.ok ? "Calcul impossible." : dv.erreur) : h.erreur };
  const sd = r.secondDegre;
  const developpees: Cx[] = [];
  r.racines.forEach((z, i) => {
    for (let k = 0; k < r.multiplicites[i]; k++) developpees.push(z);
  });
  const developpe = nettoyerPoly(polynomeDepuisRacines(developpees, p[0]));
  return {
    ok: true,
    p,
    z0,
    bilan: r.bilan,
    quotient: r.quotient.map(netC),
    table: h.table,
    division: dv.division,
    controleIdentification: netC(mul(cx(-1), mul(z0, r.quotient[2]))),
    delta: netC(sd.delta),
    racineDelta: netC(sd.racineDelta),
    deltaNul: sd.double,
    deltaReel: sd.deltaReel,
    racinesTrinome: sd.racines,
    racines: r.racines,
    multiplicites: r.multiplicites,
    racinesDeveloppees: developpees,
    classement: classerCubique(r.racines, r.multiplicites),
    verifications: r.racines.map((z) => ({ z, bilan: bilanRacine(p, z) })),
    developpe,
    developpeOk: polynomesEgaux(developpe, nettoyerPoly(p), 1e-9),
    coefficientsReels: polyReel(p),
  };
}

// --- Construction d'un polynôme à partir de ses racines ----------------------------------------------------------

export interface Construction {
  /** a(z − r₁)…(z − r_n) développé. */
  coefs: Poly;
  /** Les coefficients sont réels. */
  reels: boolean;
  /** Les racines non réelles vont par paires de conjuguées (condition nécessaire et suffisante pour des coefficients réels, a réel). */
  pairesConjuguees: boolean;
  orphelines: Cx[];
}

export function construireDepuisRacines(racines: Cx[], a: Cx = cx(1)): Construction {
  const coefs = nettoyerPoly(polynomeDepuisRacines(racines, a));
  const pc = pairesConjuguees(racines);
  return { coefs, reels: polyReel(coefs), pairesConjuguees: pc.ok, orphelines: pc.orphelines };
}

/** Multiplicité d'une valeur parmi des racines données (tolérance relative). */
export function multiplicite(racines: Cx[], z: Cx): number {
  return racines.filter((r) => memeNombre(r, z)).length;
}

// --- Familles à paramètre (études contrôlées) --------------------------------------------------------------------

/** P_m(z) = z² − 2mz + 4 : Δ = 4(m² − 4). */
export const polynomeFamille2 = (m: number): Poly => [cx(1), cx(-2 * m), cx(4)];

/** P_m(z) = (z − 2)(z² − 2mz + 1) = z³ − (2m + 2)z² + (4m + 1)z − 2 : la racine 2 est connue pour tout m. */
export const polynomeFamille3 = (m: number): Poly => [cx(1), cx(-(2 * m + 2)), cx(4 * m + 1), cx(-2)];

export interface EtudeFamille {
  racines: Cx[];
  multiplicites: number[];
  /** Cubique : classement ; second degré : null. */
  classement: BilanClassement | null;
  /** Discriminant du trinôme z² − 2mz + k (réel ici). */
  delta: number;
  nature: "deux-reelles" | "double" | "conjuguees";
}

/** Étude de P_m(z) = z² − 2mz + 4. m doit être fini (|m| ≤ 1000 pour garder des nombres lisibles). */
export function etudierFamille2(m: number): EtudeFamille | null {
  if (!Number.isFinite(m) || Math.abs(m) > 1000) return null;
  const r = resoudreSecondDegre(cx(1), cx(-2 * m), cx(4));
  if (!r.ok) return null;
  const delta = 4 * (m * m - 4);
  return {
    racines: r.racines,
    multiplicites: r.multiplicites,
    classement: null,
    delta: r.double ? 0 : delta,
    nature: r.double ? "double" : delta > 0 ? "deux-reelles" : "conjuguees",
  };
}

/** Étude de P_m(z) = (z − 2)(z² − 2mz + 1) : trois racines avec multiplicités. */
export function etudierFamille3(m: number): EtudeFamille | null {
  if (!Number.isFinite(m) || Math.abs(m) > 1000) return null;
  const r = resoudreTroisiemeDegre(polynomeFamille3(m), cx(2));
  if (!r.ok) return null;
  const delta = 4 * (m * m - 1);
  return {
    racines: r.racines,
    multiplicites: r.multiplicites,
    classement: classerCubique(r.racines, r.multiplicites),
    delta: Math.abs(m) === 1 ? 0 : delta,
    nature: Math.abs(m) === 1 ? "double" : delta > 0 ? "deux-reelles" : "conjuguees",
  };
}

// --- Géométrie des trois racines ---------------------------------------------------------------------------------

export interface GeometrieRacines {
  valide: boolean;
  /** Raison pour laquelle les trois points ne forment pas un triangle (racine multiple, alignement…). */
  motif: string;
  nature: NatureTriangle | null;
  /** Longueurs z₁z₂, z₂z₃, z₃z₁. */
  cotes: [number, number, number];
  /** Isobarycentre G = (z₁ + z₂ + z₃)/3. */
  centre: Cx;
  cercle: Cercle | null;
  aire: number;
}

/** Triangle formé par trois racines (affixes z₁, z₂, z₃) : nature, centre de gravité, cercle circonscrit, aire. */
export function geometrieRacines(z1: Cx, z2: Cx, z3: Cx): GeometrieRacines {
  const centre = netC({ re: (z1.re + z2.re + z3.re) / 3, im: (z1.im + z2.im + z3.im) / 3 });
  const cotes: [number, number, number] = [distance(z1, z2), distance(z2, z3), distance(z3, z1)];
  const nature = natureTriangle(z1, z2, z3);
  const aire = Math.abs((z2.re - z1.re) * (z3.im - z1.im) - (z2.im - z1.im) * (z3.re - z1.re)) / 2;
  if (!nature.valide) {
    const confondus = cotes.some((c) => c <= TOL_REEL * Math.max(1, modC(z1), modC(z2), modC(z3)));
    return { valide: false, motif: confondus ? "Deux racines sont confondues (racine multiple) : il n'y a pas trois points distincts." : "Les trois points sont alignés : ils ne forment pas un triangle.", nature: null, cotes, centre, cercle: null, aire: 0 };
  }
  return { valide: true, motif: "", nature, cotes, centre, cercle: cercleCirconscrit(z1, z2, z3), aire };
}

/** Évalue P(z) : alias lisible pour les composants. */
export const valeurPoly = (p: Poly, z: Cx): Cx => netC(evaluerPolynome(p, z));

/** Racines distinctes triées pour l'affichage (partie réelle, puis imaginaire). */
export const trierDistinctes = (zs: Cx[]): Cx[] => [...zs].sort(comparerRacines);
