/**
 * Famille A du laboratoire « Résoudre dans ℂ » : racines carrées d'un nombre complexe (fonctions pures, sans React).
 *
 * Réutilise le moteur existant (`racineCarree` de lib/equationsComplexes pour la méthode algébrique) et y ajoute :
 * le carré d'un complexe (module, argument doublé), la forme trigonométrique avec changement de détermination de
 * l'argument, l'identification pas à pas (valeurs exactes quand |Z| est un carré parfait), et les diagnostics d'erreurs
 * de signe utilisés par les défis.
 *
 * Précision : tolérance d'égalité 1e-9 relative pour les vérifications du moteur ; réponses d'élève à 5e-3 relatif
 * (TOL_REPONSE_RACINE). Un argument n'est jamais calculé pour 0 (`null`).
 */

import type { Verdict } from "@/components/labo-moivre/lab12/types";
import { argument, cx, depuisPolaire, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe, texNombre, texRacineEntiere, texReel } from "@/lib/complexesTex";
import { racineCarree, TOL_REPONSE_RACINE } from "@/lib/equationsComplexes";
import { estApprochee, exactVrai } from "@/lib/equationsComplexesAffichage";
import { reduireAngle } from "@/lib/moivre12/outils";

export const ZERO_NET = 1e-9;
/** Module maximal accepté (|A|, |B| ≤ 10⁶ donne |Z| ≤ 1,5·10⁶) (évite les débordements d'affichage). */
export const MODULE_MAX_16 = 2e6;

const net = (x: number): number => (Math.abs(x) < 5e-13 ? 0 : x);
const netC = (z: Cx): Cx => ({ re: net(z.re), im: net(z.im) });
const ecart = (u: Cx, v: Cx): number => modC(sub(u, v));
/** Égalité de deux complexes à tolérance relative. */
export const procheC = (u: Cx, v: Cx, tol = ZERO_NET): boolean => ecart(u, v) <= tol * Math.max(1, modC(u), modC(v));
const carreC = (z: Cx): Cx => mul(z, z);
const signe = (x: number): -1 | 0 | 1 => (Math.abs(x) < 1e-12 ? 0 : x > 0 ? 1 : -1);

/** Écriture TeX d'un réel avec « − » correct pour les formules (déjà géré par texReel : « - »). */
export const texR = texReel;

// --- Expérience 1 : le carré d'un complexe -------------------------------------------------------------------------

export interface CarreComplexe {
  z: Cx;
  /** z² = (a² − b²) + 2abi. */
  carre: Cx;
  module: number;
  /** |z²| = |z|². */
  module2: number;
  /** Argument principal de z dans ]−π, π], null pour z = 0. */
  argument: number | null;
  /** 2θ non réduit, null pour z = 0. */
  argumentDouble: number | null;
  /** Argument de z² dans ]−π, π] (2θ réduit), null pour z = 0. */
  argumentCarre: number | null;
  /** Nombre de tours retirés de 2θ (0 ou ±1). */
  tours: number;
  /** −z a le même carré. */
  oppose: Cx;
  memeCarre: boolean;
  nul: boolean;
}

export function carreComplexe(z: Cx): CarreComplexe {
  const carre = netC(carreC(z));
  const m = modC(z);
  const theta = argument(z);
  const nul = theta === null || m === 0;
  const dbl = nul ? null : 2 * (theta as number);
  const red = dbl === null ? null : reduireAngle(dbl);
  const opp = oppose(z);
  return {
    z,
    carre,
    module: m,
    module2: m * m,
    argument: nul ? null : (theta as number),
    argumentDouble: dbl,
    argumentCarre: red === null ? null : red.reduit,
    tours: red === null ? 0 : red.tours,
    oppose: opp,
    memeCarre: procheC(carreC(opp), carre),
    nul,
  };
}

// --- Expérience 2 : les deux racines opposées -------------------------------------------------------------------------

export type CasZ = "nul" | "reel-positif" | "reel-negatif" | "imaginaire-pur" | "quelconque";

export function casDeZ(A: number, B: number): CasZ {
  if (A === 0 && B === 0) return "nul";
  if (B === 0) return A > 0 ? "reel-positif" : "reel-negatif";
  if (A === 0) return "imaginaire-pur";
  return "quelconque";
}

export type RacinesDeZ =
  | { ok: false; erreur: string }
  | {
      ok: true;
      A: number;
      B: number;
      Z: Cx;
      cas: CasZ;
      module: number;
      /** √|Z| : rayon du cercle qui porte les racines. */
      rayon: number;
      /** Racine carrée z₁ (partie réelle positive, ou nulle avec partie imaginaire positive). */
      z1: Cx;
      /** z₂ = −z₁ (identique à z₁ = 0 quand Z = 0). */
      z2: Cx;
      /** Une seule racine (Z = 0). */
      unique: boolean;
      /** Les valeurs de z₁ et z₂ sont-elles reconnues exactes ? */
      exact: boolean;
      /** Écarts |z₁² − Z| et |z₂² − Z|. */
      ecart1: number;
      ecart2: number;
      verifie: boolean;
    };

export function racinesDeZ(A: number, B: number): RacinesDeZ {
  const r = racineCarree(A, B);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const z1 = r.delta;
  const z2 = oppose(z1);
  const Z = cx(A, B);
  const e1 = ecart(carreC(z1), Z);
  const e2 = ecart(carreC(z2), Z);
  const unique = r.cas === "nul";
  const echelle = Math.max(1, r.module);
  return {
    ok: true,
    A,
    B,
    Z,
    cas: casDeZ(A, B),
    module: r.module,
    rayon: Math.sqrt(r.module),
    z1,
    z2,
    unique,
    exact: !estApprochee(z1),
    ecart1: e1,
    ecart2: e2,
    verifie: e1 <= 1e-9 * echelle && e2 <= 1e-9 * echelle,
  };
}

// --- Expérience 3 : identification algébrique --------------------------------------------------------------------------

/** Entier s tel que s² = n (n entier ≥ 0), sinon null. */
export function racineParfaite(n: number): number | null {
  if (!Number.isInteger(n) || n < 0 || n > 9e15) return null;
  const s = Math.round(Math.sqrt(n));
  return s * s === n ? s : null;
}

export interface CandidatSigne {
  x: number;
  y: number;
  /** Signe de xy pour ce candidat. */
  signeProduit: -1 | 0 | 1;
  /** xy a-t-il le signe de B (donc 2xy = B) ? */
  compatible: boolean;
}

export type Identification =
  | { ok: false; erreur: string }
  | {
      ok: true;
      A: number;
      B: number;
      /** |Z| = √(A² + B²). */
      m: number;
      /** |Z| si c'est un entier (A, B entiers et A² + B² carré parfait), sinon null. */
      mEntier: number | null;
      x2: number;
      y2: number;
      xAbs: number;
      yAbs: number;
      signeB: -1 | 0 | 1;
      /** Les quatre couples (±|x|, ±|y|), dont deux seulement vérifient 2xy = B. */
      candidats: CandidatSigne[];
      w1: Cx;
      w2: Cx;
      cas: "nul" | "reel-positif" | "reel-negatif" | "y-positif" | "y-negatif";
      /** Valeurs exactes reconnues pour x et y. */
      exact: boolean;
    };

export function identification(A: number, B: number): Identification {
  const r = racineCarree(A, B);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const xAbs = Math.sqrt(r.x2);
  const yAbs = Math.sqrt(r.y2);
  const sB = signe(B);
  const bruts: Array<[number, number]> = xAbs === 0 && yAbs === 0 ? [[0, 0]] : [[xAbs, yAbs], [-xAbs, -yAbs], [xAbs, -yAbs], [-xAbs, yAbs]];
  const candidats: CandidatSigne[] = bruts.map(([x, y]) => {
    const sp = signe(x * y);
    return { x: net(x), y: net(y), signeProduit: sp, compatible: sp === sB };
  });
  const entier = Number.isInteger(A) && Number.isInteger(B) ? racineParfaite(A * A + B * B) : null;
  return {
    ok: true,
    A,
    B,
    m: r.module,
    mEntier: entier,
    x2: r.x2,
    y2: r.y2,
    xAbs,
    yAbs,
    signeB: sB,
    candidats,
    w1: r.delta,
    w2: oppose(r.delta),
    cas: r.cas,
    exact: exactVrai(xAbs) && exactVrai(yAbs),
  };
}

/** Écriture TeX d'un demi-entier (« 9 », « \frac{1}{2} ») ou d'un nombre quelconque (valeur exacte ou approchée). */
export function texDemi(v: number): string {
  const d = 2 * v;
  if (Number.isInteger(d) && Math.abs(v) < 1e9) return Number.isInteger(v) ? String(v) : `${d < 0 ? "-" : ""}\\frac{${Math.abs(d)}}{2}`;
  return texReel(v);
}

export interface TexIdentification {
  /** |Z| exact ou approché. */
  m: string;
  x2: string;
  y2: string;
  /** Valeurs de x² et y² : « 9 », « \frac{\sqrt{2}+1}{2} »… */
  x: string;
  y: string;
  /** Vrai si au moins une valeur affichée est approchée. */
  approche: boolean;
}

/** TeX des étapes 3 à 5 de l'identification : valeurs exactes reconnues, sinon radicaux ou approximation signalée. */
export function texIdentification(id: Extract<Identification, { ok: true }>): TexIdentification {
  const { A, B } = id;
  const entiers = Number.isInteger(A) && Number.isInteger(B);
  const N = A * A + B * B;
  let m: string;
  let x2: string;
  let y2: string;
  let approche = false;
  if (id.mEntier !== null) {
    m = String(id.mEntier);
    x2 = texDemi(id.x2);
    y2 = texDemi(id.y2);
  } else if (entiers) {
    m = texRacineEntiere(N);
    x2 = A === 0 ? `\\frac{${m}}{2}` : `\\frac{${m} ${A >= 0 ? "+" : "-"} ${Math.abs(A)}}{2}`;
    y2 = A === 0 ? `\\frac{${m}}{2}` : `\\frac{${m} ${A >= 0 ? "-" : "+"} ${Math.abs(A)}}{2}`;
  } else {
    m = texNombre(id.m, 4);
    x2 = texNombre(id.x2, 4);
    y2 = texNombre(id.y2, 4);
    approche = true;
  }
  let x: string;
  let y: string;
  if (id.mEntier !== null && exactVrai(id.xAbs) && exactVrai(id.yAbs)) {
    x = texReel(id.xAbs);
    y = texReel(id.yAbs);
  } else {
    x = `\\sqrt{${x2}}`;
    y = `\\sqrt{${y2}}`;
    approche = true;
  }
  return { m, x2, y2, x, y, approche: approche || !id.exact };
}

/** Résultat de l'examen d'un couple (x ; y) proposé pour (x + iy)² = A + iB. */
export interface DiagnosticCouple {
  ok: boolean;
  code: "ok" | "signe" | "echange" | "reelle" | "imaginaire" | "autre" | "illisible";
  message: string;
}

/** Examine (x ; y) : dit précisément quelle équation du système échoue, et si seul le signe de xy est en cause. */
export function diagnostiquerCouple(A: number, B: number, x: number, y: number): DiagnosticCouple {
  const re = x * x - y * y;
  const im = 2 * x * y;
  const tol = (v: number) => 5e-3 * Math.max(1, Math.abs(v));
  const okRe = Math.abs(re - A) <= tol(A);
  const okIm = Math.abs(im - B) <= tol(B);
  if (okRe && okIm) return { ok: true, code: "ok", message: "Les deux équations $x^2-y^2=A$ et $2xy=B$ sont vérifiées." };
  const sB = signe(B);
  if (okRe && Math.abs(im + B) <= tol(B) && sB !== 0) {
    const attendu = sB > 0 ? "positif" : "négatif";
    const memeSigne = sB > 0 ? "de même signe" : "de signes contraires";
    return {
      ok: false,
      code: "signe",
      message: `Les valeurs absolues de $x$ et $y$ conviennent, mais pas leurs signes : avec ce couple, $2xy=${texReel(net(im))}$ alors que $B=${texReel(B)}$. Comme $B$ est ${sB > 0 ? "positif" : "négatif"}, le produit $xy$ doit être ${attendu} : $x$ et $y$ sont ${memeSigne}.`,
    };
  }
  if (okIm && !okRe && Math.abs(re + A) <= tol(A) && A !== 0) {
    return { ok: false, code: "echange", message: `Ce couple vérifie $2xy=B$, mais $x^2-y^2=${texReel(net(re))}$ au lieu de $A=${texReel(A)}$ : tu as sans doute échangé $x$ et $y$ (c'est $x^2$ qui vaut $\\frac{|Z|+A}{2}$).` };
  }
  if (!okRe && okIm) return { ok: false, code: "reelle", message: `La partie imaginaire convient ($2xy=B$), mais $x^2-y^2=${texReel(net(re))}$ au lieu de $A=${texReel(A)}$.` };
  if (okRe && !okIm) return { ok: false, code: "imaginaire", message: `La partie réelle convient ($x^2-y^2=A$), mais $2xy=${texReel(net(im))}$ au lieu de $B=${texReel(B)}$.` };
  return { ok: false, code: "autre", message: `Ce couple ne convient pas : il donne $x^2-y^2=${texReel(net(re))}$ et $2xy=${texReel(net(im))}$, alors qu'il faut $x^2-y^2=${texReel(A)}$ et $2xy=${texReel(B)}$.` };
}

/** Message d'erreur de signe pour une racine proposée u + iv, avec ou sans « − » devant (diagnostic complet de la liste de racines). */
export function diagnostiquerRacines(A: number, B: number, saisies: Cx[]): Verdict {
  const id = identification(A, B);
  if (!id.ok) return { ok: false, message: id.erreur };
  const attendues = id.cas === "nul" ? [id.w1] : [id.w1, id.w2];
  if (saisies.length === 0) return { ok: false, message: "Donne au moins une racine." };
  const dansAttendues = (w: Cx) => attendues.some((a) => ecart(a, w) <= TOL_REPONSE_RACINE * Math.max(1, modC(a)));
  const mauvaises = saisies.filter((w) => !dansAttendues(w));
  const distinctes = attendues.filter((a) => saisies.some((w) => ecart(a, w) <= TOL_REPONSE_RACINE * Math.max(1, modC(a))));
  if (mauvaises.length === 0 && distinctes.length === attendues.length) return { ok: true, message: "Bravo ! Les deux racines carrées sont opposées, avec le bon choix des signes." };
  if (mauvaises.length === 0) return { ok: false, message: attendues.length === 2 ? "Il manque la seconde racine : si $w$ est une racine carrée de $Z$, alors $-w$ en est une autre." : "Il manque une racine." };
  // Erreur de signe : les valeurs absolues de x et y sont bonnes, mais pas le signe de xy.
  const conj = attendues.map((a) => cx(a.re, -a.im));
  for (const w of mauvaises) {
    if (conj.some((c) => ecart(c, w) <= TOL_REPONSE_RACINE * Math.max(1, modC(c))) && B !== 0) {
      const sB = B > 0 ? "positif" : "négatif";
      const rel = B > 0 ? "de même signe" : "de signes contraires";
      return {
        ok: false,
        message: `Les valeurs absolues de $x$ et $y$ sont les bonnes, mais ${texComplexe(w).length > 0 ? `$${texComplexe(w)}$` : "ta racine"} a le mauvais signe pour $xy$ : $B=${texReel(B)}$ est ${sB}, donc $xy$ doit être ${sB} ($x$ et $y$ ${rel}). Corrige les signes.`,
      };
    }
  }
  const w = mauvaises[0];
  const d = diagnostiquerCouple(A, B, w.re, w.im);
  return { ok: false, message: `$${texComplexe(w)}$ n'est pas une racine carrée de $Z$ : son carré est $${texComplexe(netC(carreC(w)))}$. ${d.message}` };
}

// --- Expérience 4 : forme trigonométrique ------------------------------------------------------------------------------

export type RacinesTrigo =
  | { ok: false; erreur: string }
  | {
      ok: true;
      nul: true;
      /** Z = 0 : aucun argument, une seule racine. */
      z1: Cx;
      z2: Cx;
    }
  | {
      ok: true;
      nul: false;
      r: number;
      /** Argument saisi (non réduit). */
      theta: number;
      /** Argument principal dans ]−π, π]. */
      thetaPrincipal: number;
      tours: number;
      /** Le réglage n'est pas déjà l'argument principal. */
      horsPrincipal: boolean;
      sqrtR: number;
      demi: number;
      /** Racine donnée par la moitié de l'argument saisi. */
      z1: Cx;
      z2: Cx;
      /** Racine donnée par la moitié de l'argument principal (partie réelle ≥ 0). */
      z1Principal: Cx;
      /** Argument de z₂ = θ/2 + π, réduit dans ]−π, π]. */
      arg2: number;
      /** Le changement de détermination échange z₁ et z₂ sans changer l'ensemble des racines. */
      memeEnsemble: boolean;
      Z: Cx;
    };

export function racinesTrigo(r: number, theta: number): RacinesTrigo {
  if (!Number.isFinite(r) || !Number.isFinite(theta)) return { ok: false, erreur: "Le module et l'argument doivent être des nombres finis." };
  if (r < 0) return { ok: false, erreur: "Un module est positif ou nul : si $r<0$, change le signe et ajoute $\\pi$ à l'argument." };
  if (r > MODULE_MAX_16) return { ok: false, erreur: `Choisis un module d'au plus ${MODULE_MAX_16.toLocaleString("fr-FR")}.` };
  if (r === 0) return { ok: true, nul: true, z1: cx(0, 0), z2: cx(0, 0) };
  const red = reduireAngle(theta);
  const sqrtR = Math.sqrt(r);
  const demi = theta / 2;
  const z1 = netC(depuisPolaire(sqrtR, demi));
  const z1p = netC(depuisPolaire(sqrtR, red.reduit / 2));
  const z2 = oppose(z1);
  const arg2 = reduireAngle(demi + Math.PI).reduit;
  return {
    ok: true,
    nul: false,
    r,
    theta,
    thetaPrincipal: red.reduit,
    tours: red.tours,
    horsPrincipal: red.tours !== 0,
    sqrtR,
    demi,
    z1,
    z2,
    z1Principal: z1p,
    arg2,
    memeEnsemble: procheC(z1, z1p) || procheC(z2, z1p),
    Z: netC(depuisPolaire(r, theta)),
  };
}

/** Module et argument principal de Z = A + iB (null si Z = 0). */
export function formePolaire(A: number, B: number): { r: number; theta: number } | null {
  const th = argument(cx(A, B));
  if (th === null) return null;
  return { r: Math.hypot(A, B), theta: th };
}

export interface Comparaison {
  /** Écart entre les deux méthodes (racines classées de façon à minimiser l'écart). */
  ecart: number;
  accord: boolean;
}

/** Les deux méthodes (algébrique et trigonométrique) donnent-elles les mêmes racines ? */
export function comparerMethodes(A: number, B: number): Comparaison | null {
  const alg = racineCarree(A, B);
  const pol = formePolaire(A, B);
  if (!alg.ok) return null;
  if (pol === null) return { ecart: 0, accord: true };
  const t = racinesTrigo(pol.r, pol.theta);
  if (!t.ok || t.nul) return null;
  const e = Math.min(ecart(alg.delta, t.z1), ecart(alg.delta, t.z2));
  return { ecart: e, accord: e <= 1e-9 * Math.max(1, alg.module) };
}

// --- Vérifications de réponses (défis) ---------------------------------------------------------------------------------

const bravo = (m: string): Verdict => ({ ok: true, message: `Bravo ! ${m}` });
const rate = (m: string): Verdict => ({ ok: false, message: m });

/** Écriture TeX d'un complexe pour un message (jamais « NaN »). */
export const tc = (z: Cx): string => texComplexe(netC(z));

/** Diagnostic d'un calcul de carré (a + bi)² : signale l'oubli de i² = −1 et l'oubli du double produit. */
export function diagnostiquerCarre(a: number, b: number, lu: Cx): Verdict {
  const att = netC(carreC(cx(a, b)));
  if (procheC(lu, att, TOL_REPONSE_RACINE)) return bravo(`$(${tc(cx(a, b))})^2=${tc(att)}$.`);
  const tol = (v: number) => 5e-3 * Math.max(1, Math.abs(v));
  if (Math.abs(lu.re - (a * a + b * b)) <= tol(a * a + b * b) && Math.abs(lu.im - 2 * a * b) <= tol(2 * a * b)) {
    return rate("Tu as utilisé $i^2=+1$ : en réalité $i^2=-1$, donc le terme en $b^2$ se soustrait : $(a+bi)^2=a^2-b^2+2abi$.");
  }
  if (Math.abs(lu.re - att.re) <= tol(att.re) && Math.abs(lu.im - a * b) <= tol(a * b) && a * b !== 0) {
    return rate("La partie réelle est bonne. Pour la partie imaginaire, n'oublie pas le facteur 2 : le double produit vaut $2ab$.");
  }
  if (Math.abs(lu.re - (a * a + b * b)) <= tol(a * a + b * b) && Math.abs(lu.im) <= 1e-9) {
    return rate("Le carré d'un complexe n'est pas $a^2+b^2$ (c'est le carré du module). Développe $(a+bi)^2=a^2+2abi+(bi)^2$ avec $i^2=-1$.");
  }
  if (Math.abs(lu.re - att.re) <= tol(att.re) && Math.abs(lu.im - att.im) > tol(att.im)) {
    return rate("La partie réelle est bonne, mais pas la partie imaginaire : recalcule le double produit $2ab$.");
  }
  return rate("Ce n'est pas le bon nombre. Développe $(a+bi)^2=a^2-b^2+2abi$, puis remplace $a$ et $b$.");
}

/** Vérifie « racine opposée » : rappelle que l'autre racine est −w, pas le conjugué. */
export function diagnostiquerAutreRacine(w: Cx, lu: Cx): Verdict {
  const att = oppose(w);
  if (procheC(lu, att, TOL_REPONSE_RACINE)) return bravo(`L'autre racine est $-w=${tc(att)}$.`);
  if (procheC(lu, w, TOL_REPONSE_RACINE)) return rate("C'est la racine que l'on t'a donnée. Il faut l'autre : $-w$.");
  if (procheC(lu, cx(w.re, -w.im), TOL_REPONSE_RACINE)) return rate("Tu as donné le conjugué. Les deux racines carrées d'un complexe sont opposées ($w$ et $-w$) ; elles ne sont conjuguées que si $Z$ est un réel négatif.");
  return rate("Ce n'est pas la bonne valeur : l'autre racine carrée est l'opposée $-w$ (même carré).");
}

/** Z = A + iB : x² attendu et y² attendu, saisis « x² ; y² ». */
export function verifPaire(att1: number, att2: number, conseil: string, lisible: string, lire: (s: string) => { ok: true; valeur: number } | { ok: false; erreur: string }): (s: string) => Verdict {
  return (s) => {
    const morceaux = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
    if (morceaux.length !== 2) return rate("Donne deux nombres séparés par « ; » (par exemple 9 ; 4).");
    const l1 = lire(morceaux[0]);
    const l2 = lire(morceaux[1]);
    if (!l1.ok) return rate(`Premier nombre : ${l1.erreur}`);
    if (!l2.ok) return rate(`Second nombre : ${l2.erreur}`);
    const tol = (v: number) => 5e-3 * Math.max(1, Math.abs(v));
    const ok1 = Math.abs(l1.valeur - att1) <= tol(att1);
    const ok2 = Math.abs(l2.valeur - att2) <= tol(att2);
    if (ok1 && ok2) return bravo(lisible);
    if (!ok1 && !ok2 && Math.abs(l1.valeur - att2) <= tol(att2) && Math.abs(l2.valeur - att1) <= tol(att1)) return rate("Tu as échangé les deux valeurs : $x^2=\\frac{|Z|+A}{2}$ et $y^2=\\frac{|Z|-A}{2}$ (dans cet ordre).");
    if (ok1) return rate(`Le premier nombre est bon, pas le second. ${conseil}`);
    if (ok2) return rate(`Le second nombre est bon, pas le premier. ${conseil}`);
    return rate(`Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

