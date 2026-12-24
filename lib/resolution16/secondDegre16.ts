/**
 * Laboratoire « Résoudre dans ℂ » : famille B, expériences 5 à 8 (équations du second degré).
 * Fonctions pures, sans React. S'appuie sur le moteur existant (lib/equationsComplexes.ts : discriminantReel,
 * racineCarree, resoudreSecondDegre, bilanRacine, verifierViete…) et sur la lecture des réponses de reponses16.ts.
 * Valeurs de référence des tests : script SymPy secondDegre16_sympy.py (fixtures16/secondDegre16.json).
 *
 * Politique de précision : celle du moteur (Δ nul à 1e-12 relatif, racine jugée par |P(z)| ≤ 1e-9 × échelle),
 * réponses d'élève à 5·10⁻³ relatif. Un discriminant non réel n'est JAMAIS comparé à 0 par « > » ou « < ».
 */

import type { Verdict } from "@/components/labo-moivre/lab12/types";
import { add, cx, div, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { lireComplexe, lireReel, reponseEgale, texComplexe, texReel } from "@/lib/complexesTex";
import {
  bilanRacine,
  COEF_MAX,
  comparerReponses,
  discriminantReel,
  evaluerPolynome,
  racineCarree,
  resoudreSecondDegre,
  verifierViete,
  type BilanRacine,
  type BilanViete,
  type CasDiscriminant,
  type Poly,
  type ResultatRacineCarree,
} from "@/lib/equationsComplexes";
import { estApprochee, parC, texDeltaComplexe, texPolynome, texRacine } from "@/lib/equationsComplexesAffichage";
import { bravo, dedoublonner, lireListeComplexes, rate, verifEnsemble } from "./reponses16";

// --- Petits outils ----------------------------------------------------------------------------------------------

/** Arrondi à d décimales, jamais « −0 » (pour des valeurs lues sur des curseurs). */
export function arrondi(x: number, d = 6): number {
  const v = Number(x.toFixed(d));
  return Object.is(v, -0) ? 0 : v;
}

/** Nombre à la française avec le vrai signe moins (texte brut, pas de TeX). */
export function nombreFr(x: number, d = 3): string {
  return String(arrondi(x, d)).replace(".", ",").replace("-", "−");
}

// --- Lecture rigoureuse d'un coefficient complexe (E06) -----------------------------------------------------------

export type LectureCoef = { ok: true; valeur: Cx } | { ok: false; erreur: string };

const EXEMPLES_SAISIE = "par exemple 2 - 3i, i, -4i, 1/2 ou 3/2 + i";

/**
 * Lecture TOLÉRANTE mais RIGOUREUSE d'un nombre complexe saisi : espaces, virgule ou point décimal, « − » typographique,
 * « * » ou « × », « I » majuscule, « i/2 », « i√3 », « (…) » autour du tout. Refuse avec un message en français :
 * champ vide, « j », « i2 », parenthèses intérieures, caractères inconnus, dénominateur nul, nombre trop grand.
 */
export function lireCoefficient(texte: string): LectureCoef {
  let s = texte.trim();
  if (s === "") return { ok: false, erreur: `Champ vide : écris un nombre complexe, ${EXEMPLES_SAISIE}.` };
  s = s.replace(/[−–—]/g, "-").replace(/[*×·]/g, "").replace(/I/g, "i").replace(/sqrt\(?(\d+(?:[.,]\d+)?)\)?/gi, "√$1");
  if (/^\(.*\)$/.test(s) && !s.slice(1, -1).includes("(") && !s.slice(1, -1).includes(")")) s = s.slice(1, -1).trim();
  if (/[()[\]{}]/.test(s)) return { ok: false, erreur: "Les parenthèses ne sont pas acceptées à l'intérieur : développe d'abord (par exemple 1/2 + 1/2 i au lieu de (1+i)/2)." };
  if (/j/i.test(s) && !/i/.test(s)) return { ok: false, erreur: "En français, l'unité imaginaire s'écrit i (et non j)." };
  const inconnu = s.match(/[^0-9+\-/.,i√\s]/);
  if (inconnu) return { ok: false, erreur: `Caractère « ${inconnu[0]} » non reconnu : utilise des chiffres, + - /, la virgule, i et √ (${EXEMPLES_SAISIE}).` };
  if (/i[\d.,]/.test(s.replace(/\s+/g, ""))) return { ok: false, erreur: "Écris le coefficient avant le i : 2i et non i2." };
  if (/ii/.test(s.replace(/\s+/g, ""))) return { ok: false, erreur: "Un seul « i » par terme : i × i vaut −1, écris −1." };
  if (/\d\s+\d/.test(s)) return { ok: false, erreur: "Deux nombres collés par une espace : ajoute un signe + ou - entre les termes." };
  let t = s.replace(/\s+/g, "");
  t = t.replace(/(^|[+-])i\/(\d+(?:[.,]\d+)?)/g, (_m, sg: string, d: string) => `${sg}1/${d}i`);
  t = t.replace(/(^|[+-])i(√\d+(?:[.,]\d+)?)/g, (_m, sg: string, r: string) => `${sg}${r}i`);
  const vide = /[+-][+-]/.test(t) || /[+-]$/.test(t);
  if (vide) return { ok: false, erreur: `Signe mal placé (« +- », « -- » ou signe à la fin) : écris le nombre sous la forme a + bi, ${EXEMPLES_SAISIE}.` };
  const l = lireComplexe(t);
  if (!l.ok) return l;
  if (!Number.isFinite(l.valeur.re) || !Number.isFinite(l.valeur.im)) return { ok: false, erreur: "Ce nombre n'est pas fini." };
  if (modC(l.valeur) > COEF_MAX) return { ok: false, erreur: `Nombre trop grand : choisis un module au plus ${COEF_MAX.toLocaleString("fr-FR")}.` };
  return { ok: true, valeur: { re: l.valeur.re === 0 ? 0 : l.valeur.re, im: l.valeur.im === 0 ? 0 : l.valeur.im } };
}

// --- E05 : discriminant et trois cas réels ---------------------------------------------------------------------------

export interface AnalyseReelle {
  ok: true;
  a: number;
  b: number;
  c: number;
  delta: number;
  cas: CasDiscriminant;
  /** Solutions DISTINCTES dans ℂ (une seule si Δ = 0). */
  racines: Cx[];
  multiplicites: number[];
  /** Abscisses des points communs avec l'axe des abscisses (réelles). Vide si Δ < 0. */
  intersections: number[];
  /** Sommet de la parabole : (−b/(2a) ; −Δ/(4a)). */
  sommet: { x: number; y: number };
  /** Valeur de c pour laquelle Δ = 0 (a et b fixés) : b²/(4a). */
  cCritique: number;
}

/** Analyse complète de ax² + bx + c = 0 pour a, b, c réels. a = 0 est refusé (message pédagogique). */
export function analyseReelle(a: number, b: number, c: number): AnalyseReelle | { ok: false; erreur: string } {
  const r = discriminantReel(a, b, c);
  if (!r.ok) return r;
  const intersections = r.cas === "complexes" ? [] : r.racines.map((z) => z.re);
  return {
    ok: true,
    a,
    b,
    c,
    delta: r.delta,
    cas: r.cas,
    racines: r.racines,
    multiplicites: r.multiplicites,
    intersections,
    sommet: { x: arrondi(-b / (2 * a), 9), y: arrondi(-r.delta / (4 * a), 9) },
    cCritique: b * b / (4 * a),
  };
}

/** Points de la parabole y = ax² + bx + c pour x de xmin à xmax (n + 1 points, n ≥ 1). */
export function pointsParabole(a: number, b: number, c: number, xmin: number, xmax: number, n = 80): Array<{ x: number; y: number }> {
  const m = Math.max(1, Math.floor(n));
  return Array.from({ length: m + 1 }, (_, i) => {
    const x = xmin + ((xmax - xmin) * i) / m;
    return { x, y: a * x * x + b * x + c };
  });
}

/** Phrase de lecture des trois cas réels (avec la précision « dans ℂ »). */
export function phraseCasReel(cas: CasDiscriminant): string {
  if (cas === "deux-reelles") return "Δ > 0 : la parabole coupe l'axe des abscisses en deux points, l'équation a deux solutions réelles distinctes.";
  if (cas === "double") return "Δ = 0 : la parabole touche l'axe des abscisses en un seul point (son sommet), l'équation a une solution double.";
  return "Δ < 0 : la parabole ne coupe pas l'axe des abscisses, mais l'équation a deux solutions dans ℂ, non réelles et conjuguées.";
}

// --- E06 : discriminant complexe -----------------------------------------------------------------------------------

export type NatureDelta = "nul" | "reel-positif" | "reel-negatif" | "non-reel";

export interface SolutionComplete {
  ok: true;
  a: Cx;
  b: Cx;
  c: Cx;
  delta: Cx;
  moduleDelta: number;
  nature: NatureDelta;
  /** Une racine carrée δ de Δ (δ² = Δ) ; 0 si Δ = 0. L'autre est −δ. */
  racineDelta: Cx;
  /** Détail de la méthode du cours (x² − y² = A, 2xy = B, x² + y² = |Δ|) ; null si Δ = 0 ou hors plafond. */
  detailRacine: Extract<ResultatRacineCarree, { ok: true }> | null;
  double: boolean;
  /** (−b + δ)/(2a) et (−b − δ)/(2a), calculées par le moteur stable (confondues si Δ = 0). */
  zPlus: Cx;
  zMoins: Cx;
  /** Solutions distinctes triées (une seule si Δ = 0). */
  racines: Cx[];
  multiplicites: number[];
  /** −b/(2a) : milieu des deux solutions. */
  milieu: Cx;
  verifications: Array<{ z: Cx; bilan: BilanRacine }>;
  viete: BilanViete | null;
}

/** Résout az² + bz + c = 0 (coefficients complexes) avec tous les éléments à afficher. */
export function resoudreComplet(a: Cx, b: Cx, c: Cx): SolutionComplete | { ok: false; erreur: string } {
  const r = resoudreSecondDegre(a, b, c);
  if (!r.ok) return r;
  const nature: NatureDelta = r.double ? "nul" : r.deltaReel ? (r.delta.re > 0 ? "reel-positif" : "reel-negatif") : "non-reel";
  const deux = mul(cx(2), a);
  const centre = div(oppose(b), deux) ?? cx(0);
  const proche = (cible: Cx | null): Cx => {
    if (cible === null) return r.racines[0];
    return r.racines.reduce((m, z) => (modC(sub(z, cible)) < modC(sub(m, cible)) ? z : m), r.racines[0]);
  };
  const zPlus = r.double ? r.racines[0] : proche(div(add(oppose(b), r.racineDelta), deux));
  const zMoins = r.double ? r.racines[0] : proche(div(sub(oppose(b), r.racineDelta), deux));
  const rc = racineCarree(r.delta.re, r.delta.im);
  const p: Poly = [a, b, c];
  const [z1, z2] = r.double ? [r.racines[0], r.racines[0]] : [r.racines[0], r.racines[1]];
  return {
    ok: true,
    a,
    b,
    c,
    delta: r.delta,
    moduleDelta: modC(r.delta),
    nature,
    racineDelta: r.racineDelta,
    detailRacine: rc.ok && !r.double ? rc : null,
    double: r.double,
    zPlus,
    zMoins,
    racines: r.racines,
    multiplicites: r.multiplicites,
    milieu: centre,
    verifications: r.racines.map((z) => ({ z, bilan: bilanRacine(p, z) })),
    viete: verifierViete(a, b, c, z1, z2),
  };
}

/** Texte (avec TeX) qui décrit la nature de Δ sans jamais le comparer à 0 quand il n'est pas réel. */
export function phraseNatureDelta(n: NatureDelta): string {
  if (n === "nul") return "$\\Delta=0$ : l'équation a une racine double.";
  if (n === "reel-positif") return "$\\Delta$ est un nombre réel strictement positif : $\\delta=\\sqrt{\\Delta}$ est réel et les deux solutions sont distinctes.";
  if (n === "reel-negatif") return "$\\Delta$ est un nombre réel strictement négatif : $\\delta=i\\sqrt{-\\Delta}$ est imaginaire pur et les deux solutions sont distinctes.";
  return "$\\Delta$ n'est pas un nombre réel : il n'est ni positif ni négatif, les écritures $\\Delta>0$ et $\\Delta<0$ n'ont aucun sens. On cherche $\\delta=x+iy$ tel que $\\delta^2=\\Delta$.";
}

/** Étiquette courte (choix de défi). */
export const LIBELLE_NATURE: Record<NatureDelta, string> = {
  nul: "Δ = 0",
  "reel-positif": "Δ est réel et strictement positif",
  "reel-negatif": "Δ est réel et strictement négatif",
  "non-reel": "Δ n'est pas réel (ni positif ni négatif)",
};

/** Trinôme a(z − z₁)(z − z₂) développé : coefficients [a ; −a(z₁+z₂) ; a·z₁z₂]. */
export function trinomeDepuisRacines(a: Cx, z1: Cx, z2: Cx): Poly {
  const s = add(z1, z2);
  return [a, oppose(mul(a, s)), mul(a, mul(z1, z2))];
}

// --- E07 : construction progressive -------------------------------------------------------------------------------

export interface EtapeConstruction {
  titre: string;
  que: string;
  pourquoi: string;
  obtient: string;
  tex: string[];
}

/** « + x » ou « − x » (x complexe) pour écrire une somme sans « +− ». */
function plus(z: Cx): string {
  if (z.im === 0) return z.re < 0 ? `- ${texReel(-z.re)}` : `+ ${texReel(z.re)}`;
  return `+ ${parC(z)}`;
}

/**
 * Les 7 étapes de la construction de la formule, avec les valeurs de a, b, c (a ≠ 0). Retourne null si a = 0 ou si
 * les coefficients sont hors limites.
 */
export function etapesConstruction(a: Cx, b: Cx, c: Cx): EtapeConstruction[] | null {
  const s = resoudreComplet(a, b, c);
  if (!s.ok) return null;
  const quatreA = mul(cx(4), a);
  const lin = texPolynome([mul(cx(2), a), b]);
  const Delta = texComplexe(s.delta);
  const d1 = texComplexe(s.racineDelta);
  const d2 = texComplexe(oppose(s.racineDelta));
  const dd = s.double;
  const p: Poly = [a, b, c];
  const z1 = s.zPlus;
  const z2 = s.zMoins;
  const verif = s.verifications.map((v) => (v.bilan.estRacine ? (v.bilan.exact ? "0" : "\\approx 0") : "\\neq 0"));
  const approx = estApprochee(z1) || estApprochee(z2);
  const sumTex = texComplexe(add(z1, z2));
  const prodTex = texComplexe(mul(z1, z2));
  return [
    {
      titre: "Multiplier par 4a",
      que: "On multiplie les deux membres de l'équation par $4a$ (non nul, car $a\\neq0$).",
      pourquoi: "Cela fait apparaître $4a^2z^2+4abz$, qui commence le développement du carré $(2az+b)^2$ sans aucune fraction.",
      obtient: "Une équation équivalente, dont le terme en $z^2$ est $4a^2z^2$.",
      tex: [
        "az^2+bz+c=0 \\iff 4a\\,(az^2+bz+c)=0 \\iff 4a^2z^2+4abz+4ac=0",
        `${parC(quatreA)}\\left(${texPolynome(p)}\\right)=0 \\iff ${texPolynome([mul(quatreA, a), mul(quatreA, b), mul(quatreA, c)])}=0`,
      ],
    },
    {
      titre: "Compléter le carré",
      que: "On remarque que $(2az+b)^2=4a^2z^2+4abz+b^2$, donc $4a^2z^2+4abz=(2az+b)^2-b^2$.",
      pourquoi: "Tout le terme en $z$ se retrouve dans un seul carré, à une constante près : $z$ n'apparaît plus qu'une fois.",
      obtient: "L'identité $4a(az^2+bz+c)=(2az+b)^2-(b^2-4ac)$.",
      tex: [
        "4a\\,(az^2+bz+c)=(2az+b)^2-b^2+4ac=(2az+b)^2-(b^2-4ac)",
        `\\left(${lin}\\right)^2 - ${parC(mul(b, b))} ${plus(mul(quatreA, c))}\\quad\\text{(valeurs de ton exemple)}`,
      ],
    },
    {
      titre: "Écrire (2az+b)² = Δ",
      que: "On pose $\\Delta=b^2-4ac$ et on reporte dans l'équation $4a(az^2+bz+c)=0$.",
      pourquoi: "Le membre de gauche vaut $(2az+b)^2-\\Delta$ ; il est nul exactement quand $(2az+b)^2=\\Delta$.",
      obtient: `L'équation $(2az+b)^2=\\Delta$, ici avec $\\Delta=${Delta}$.`,
      tex: ["(2az+b)^2=\\Delta", texDeltaComplexe(a, b, c, s.delta), `\\left(${lin}\\right)^2=${Delta}`],
    },
    {
      titre: "Introduire δ tel que δ² = Δ",
      que: "On choisit un nombre complexe $\\delta$ tel que $\\delta^2=\\Delta$ (une racine carrée de $\\Delta$).",
      pourquoi: "Il existe toujours un tel nombre dans $\\mathbb C$. Alors $(2az+b)^2-\\delta^2=(2az+b-\\delta)(2az+b+\\delta)$.",
      obtient: dd ? "Ici $\\Delta=0$ donc $\\delta=0$." : `Ici $\\delta=${d1}$ (l'autre racine carrée de $\\Delta$ est $-\\delta=${d2}$).`,
      tex: ["\\delta^2=\\Delta \\;\\Longrightarrow\\; (2az+b)^2-\\delta^2=0 \\iff (2az+b-\\delta)(2az+b+\\delta)=0", dd ? "\\delta=0" : `\\delta=${d1} \\qquad \\delta^2=${Delta}`],
    },
    {
      titre: "Deux cas",
      que: "Un produit de deux facteurs est nul si et seulement si l'un des facteurs est nul.",
      pourquoi: "Dans $\\mathbb C$, un produit nul a un facteur nul : on distingue donc deux cas (qui n'en font qu'un si $\\delta=0$).",
      obtient: dd ? "Un seul cas : $2az+b=0$, la racine sera double." : "Deux cas : $2az+b=\\delta$ ou $2az+b=-\\delta$.",
      tex: [dd ? `${lin}=0` : "2az+b=\\delta \\quad\\text{ou}\\quad 2az+b=-\\delta", dd ? "2az+b=0" : `${lin}=${d1} \\quad\\text{ou}\\quad ${lin}=${d2}`],
    },
    {
      titre: "Isoler z",
      que: "Dans chaque cas, on passe $b$ de l'autre côté puis on divise par $2a$ (non nul).",
      pourquoi: "C'est une équation du premier degré en $z$ : elle a une seule solution.",
      obtient: dd ? `La solution double $z=\\dfrac{-b}{2a}=${texRacine(z1)}$.` : `Les solutions $z_1=${texRacine(z1)}$ et $z_2=${texRacine(z2)}$.`,
      tex: [
        dd ? "z=\\dfrac{-b}{2a}" : "z=\\dfrac{-b+\\delta}{2a} \\quad\\text{ou}\\quad z=\\dfrac{-b-\\delta}{2a}",
        dd ? `z=${texRacine(z1)}` : `z_1=${texRacine(z1)} \\qquad z_2=${texRacine(z2)}`,
      ],
    },
    {
      titre: "Vérifier",
      que: "On réinjecte les solutions dans $az^2+bz+c$ et on contrôle somme et produit (relations de Viète).",
      pourquoi: "Une solution doit annuler le trinôme ; de plus $z_1+z_2=-\\dfrac ba$ et $z_1z_2=\\dfrac ca$.",
      obtient: approx ? "Les contrôles réussissent, à l'arrondi près (valeurs approchées)." : "Les contrôles réussissent : les valeurs obtenues sont exactes.",
      tex: [
        dd ? `a z_0^2+b z_0+c=${verif[0]}` : `a z_1^2+b z_1+c=${verif[0]} \\qquad a z_2^2+b z_2+c=${verif[1]}`,
        `z_1+z_2=${sumTex}=-\\dfrac ba \\qquad z_1z_2=${prodTex}=\\dfrac ca${dd ? "\\quad(z_1=z_2=z_0)" : ""}`,
      ],
    },
  ];
}

/** Écart relatif |4a(az²+bz+c) − ((2az+b)² − Δ)| / échelle en un point z : doit être de l'ordre de 1e-15 (identité vraie). */
export function ecartIdentite(a: Cx, b: Cx, c: Cx, z: Cx): number {
  const gauche = mul(mul(cx(4), a), evaluerPolynome([a, b, c], z));
  const delta = sub(mul(b, b), mul(cx(4), mul(a, c)));
  const t = add(mul(mul(cx(2), a), z), b);
  const droite = sub(mul(t, t), delta);
  const echelle = Math.max(1, modC(gauche), modC(droite), modC(mul(t, t)), modC(delta));
  return modC(sub(gauche, droite)) / echelle;
}

// --- E08 : racine double et séparation des racines -------------------------------------------------------------------

export interface RacinesHK {
  ok: true;
  h: Cx;
  k: Cx;
  /** Une racine carrée de k (0 si k = 0). */
  delta: Cx;
  z1: Cx;
  z2: Cx;
  /** k = 0 : z₁ = z₂ = h, racine de multiplicité 2. */
  double: boolean;
  milieu: Cx;
  /** |z₁ − z₂| = 2√|k|. */
  ecart: number;
  /** Développement de (z − h)² − k : [1 ; −2h ; h² − k]. */
  coeffs: Poly;
  /** Discriminant de ce développement : 4k. */
  discriminant: Cx;
}

/** Solutions de (z − h)² = k : z = h ± δ avec δ² = k. h et k complexes (k = 0 : racine double). */
export function racinesHK(h: Cx, k: Cx): RacinesHK | { ok: false; erreur: string } {
  if (![h.re, h.im, k.re, k.im].every(Number.isFinite)) return { ok: false, erreur: "Un des nombres n'est pas fini." };
  if (modC(h) > COEF_MAX || modC(k) > COEF_MAX) return { ok: false, erreur: `Choisis h et k de module au plus ${COEF_MAX.toLocaleString("fr-FR")}.` };
  const double = modC(k) <= 1e-12;
  const kk = double ? cx(0) : k;
  const rc = racineCarree(kk.re, kk.im);
  if (!rc.ok) return rc;
  const delta = rc.delta;
  return {
    ok: true,
    h,
    k: kk,
    delta,
    z1: add(h, delta),
    z2: sub(h, delta),
    double,
    milieu: h,
    ecart: 2 * modC(delta),
    coeffs: [cx(1), mul(cx(-2), h), sub(mul(h, h), kk)],
    discriminant: mul(cx(4), kk),
  };
}

/** Coefficients [1 ; b ; c] de z² + bz + c = (z − h)² − k (b = −2h, c = h² − k). */
export function polynomeHK(h: Cx, k: Cx): Poly {
  return [cx(1), mul(cx(-2), h), sub(mul(h, h), k)];
}

/** Distance entre les deux racines de (z − h)² = k·s pour s ∈ [0 ; 1] : 2√(s|k|) (tend vers 0 quand s → 0). */
export function ecartSelonFacteur(k: Cx, s: number): number {
  return 2 * Math.sqrt(Math.max(0, s) * modC(k));
}

// --- Défis : aides communes -----------------------------------------------------------------------------------------------

/** Trinômes réels des exercices corrigés et sujets d'examen : à ne pas reprendre dans un défi (a, b, c entiers). */
const TRINOMES_INTERDITS = new Set(["1,6,25", "1,2,17", "1,-2,5", "1,-4,13", "2,-4,10", "1,-2,2", "1,-4,4", "4,12,9", "1,-6,9", "1,-5,6"]);
export const trinomeInterdit = (a: number, b: number, c: number): boolean => TRINOMES_INTERDITS.has(`${a},${b},${c}`);

/**
 * Comme verifEnsemble, avec en plus un message précis quand l'élève redonne le résultat d'une erreur classique
 * (`piege` : solutions obtenues avec l'erreur, par exemple un signe de −b oublié).
 */
export function verifEnsemblePiege(attendues: Cx[], piege: Cx[], messagePiege: string, conseil: string, lisible = "", multiplicites = false): (s: string) => Verdict {
  const base = verifEnsemble(attendues, conseil, lisible, multiplicites);
  return (s) => {
    const l = lireListeComplexes(s);
    if (!l.ok) return rate(l.erreur);
    const saisies = multiplicites ? l.valeurs : dedoublonner(l.valeurs);
    const estPiege = comparerReponses(piege, saisies).correct;
    const estBon = comparerReponses(attendues, saisies).correct;
    if (estPiege && !estBon) return rate(messagePiege);
    return base(s);
  };
}

export interface Piege<T> {
  valeur: T;
  message: string;
}

/** Réponse réelle attendue, avec un message précis pour chaque erreur classique reconnue (tolérance 5·10⁻³ relative). */
export function verifReelPieges(attendu: number, pieges: Array<Piege<number>>, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireReel(s);
    if (!l.ok) return rate(l.erreur);
    if (reponseEgale(l.valeur, attendu)) return bravo(lisible);
    const p = pieges.find((x) => reponseEgale(l.valeur, x.valeur));
    return rate(p ? p.message : `Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

/** Réponse complexe attendue (lecture rigoureuse), avec messages pour les erreurs classiques. */
export function verifComplexePieges(attendu: Cx, pieges: Array<Piege<Cx>>, conseil: string, lisible = ""): (s: string) => Verdict {
  const egal = (u: Cx, v: Cx) => reponseEgale(u.re, v.re) && reponseEgale(u.im, v.im);
  return (s) => {
    const l = lireCoefficient(s);
    if (!l.ok) return rate(l.erreur);
    if (egal(l.valeur, attendu)) return bravo(lisible);
    const p = pieges.find((x) => egal(l.valeur, x.valeur));
    return rate(p ? p.message : `Ce n'est pas le bon nombre. ${conseil}`);
  };
}
