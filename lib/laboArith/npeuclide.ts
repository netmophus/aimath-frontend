/**
 * Logique pure de l'expérience « Lemme d'Euclide » (aucun React). Lemme : si p est premier et p | ab, alors p | a ou p | b.
 * Pour p composé, l'implication peut tomber en panne (6 | 3×4 mais 6 ∤ 3 et 6 ∤ 4) : le partage des facteurs premiers
 * de p entre a et b l'explique. Entiers : 2 ≤ p ≤ 9999, |a|, |b| ≤ 9999 ; les exemples illustrent le lemme sans remplacer sa démonstration.
 */

import { estPremier, facteursPremiers, premiersJusqua, type Facteurs } from "@/lib/premiers";
import { lireBorne, pgcdNb, versLectureEntier } from "./bezout";
import { creerAlea } from "./alea";
import { exposant } from "./gauss";
import { lireNombre, texDecomp } from "./npdiviseurs";

export { versLectureEntier };

export const BORNE_P = 9999;
export const BORNE_AB = 9999;
/** Plus grande borne de la chasse au contre-exemple (au plus 60×61/2 couples examinés). */
export const BORNE_CHASSE_MAX = 60;
export const LISTE_CHASSE_MAX = 150;
export const COMPOSES_SUGGERES: readonly number[] = [4, 6, 9, 12, 15];

export type LectureNb = { ok: true; valeur: number } | { ok: false; erreur: string };

/** p : entier de 2 à 9999 (1 est refusé : il n'est pas premier et divise tout ; 0 et les négatifs aussi). */
export function lireP(texte: string): LectureNb {
  const l = lireBorne(texte, BORNE_P);
  if (!l.ok) return { ok: false, erreur: `Choisis p entre 2 et ${BORNE_P}.` };
  if (l.valeur === 1) return { ok: false, erreur: "p = 1 est interdit : 1 n'est pas premier et divise tous les entiers." };
  if (l.valeur < 1) return { ok: false, erreur: "Choisis p supérieur ou égal à 2 (on étudie les diviseurs positifs p)." };
  return l;
}

/** a ou b : entier relatif, |valeur| ≤ 9999 (0 accepté). */
export function lireFacteur(texte: string): LectureNb {
  const l = lireBorne(texte, BORNE_AB);
  return l.ok ? l : { ok: false, erreur: `Choisis un entier entre −${BORNE_AB} et ${BORNE_AB}.` };
}

export const divise = (p: number, n: number): boolean => n % p === 0;

export interface AnalyseEuclide {
  p: number;
  a: number;
  b: number;
  produit: number;
  pPremier: boolean;
  pDivProduit: boolean;
  pDivA: boolean;
  pDivB: boolean;
  /** a = 0 ou b = 0 */
  facteurNul: boolean;
  /** p premier ET p | ab : le lemme s'applique. */
  lemmeApplicable: boolean;
  /** p | a ou p | b */
  conclusion: boolean;
  /** p | ab, p ∤ a, p ∤ b */
  contreExemple: boolean;
}

export function analyseEuclide(p: number, a: number, b: number): AnalyseEuclide {
  const produit = a * b;
  const pPremier = estPremier(p);
  const pDivProduit = divise(p, produit);
  const pDivA = divise(p, a);
  const pDivB = divise(p, b);
  return {
    p,
    a,
    b,
    produit,
    pPremier,
    pDivProduit,
    pDivA,
    pDivB,
    facteurNul: a === 0 || b === 0,
    lemmeApplicable: pPremier && pDivProduit,
    conclusion: pDivA || pDivB,
    contreExemple: pDivProduit && !pDivA && !pDivB,
  };
}

/** Facteurs premiers de |n| (liste vide pour ±1), ou null pour n = 0 qui n'a pas de décomposition. */
export const facteursDe = (n: number): Facteurs | null => (n === 0 ? null : facteursPremiers(Math.abs(n)));

export interface LignePartage {
  q: number;
  /** Exposant de q dans p. */
  ep: number;
  /** Exposants de q dans a et b (null si le facteur est nul : divisible par toute puissance). */
  ea: number | null;
  eb: number | null;
  /** v_q(a) + v_q(b) ≥ v_q(p) : p | ab pour ce premier. */
  couvertProduit: boolean;
  couvertA: boolean;
  couvertB: boolean;
}

/** Pour chaque premier q de p : exposants dans p, a, b. p | ab ⇔ toutes les lignes « couvertProduit » ; p | a ⇔ toutes « couvertA ». */
export function partageFacteurs(p: number, a: number, b: number): LignePartage[] {
  return facteursPremiers(p).map(({ p: q, e: ep }) => {
    const ea = exposant(a, q);
    const eb = exposant(b, q);
    return { q, ep, ea, eb, couvertProduit: ea === null || eb === null || ea + eb >= ep, couvertA: ea === null || ea >= ep, couvertB: eb === null || eb >= ep };
  });
}

const par = (x: number) => (x < 0 ? `(${x})` : String(x));

export interface LigneTableau {
  id: "produit" | "a" | "b";
  libelle: string;
  tex: string;
  vrai: boolean;
  detail: string;
}

/** Tableau 3 lignes : p | ab ? p | a ? p | b ? avec la forme KaTeX et le détail du calcul. */
export function tableauDivisibilite(p: number, a: number, b: number): LigneTableau[] {
  const an = analyseEuclide(p, a, b);
  const ligne = (id: LigneTableau["id"], libelle: string, n: number, expr: string, vrai: boolean): LigneTableau => ({
    id,
    libelle,
    vrai,
    tex: `${p}${vrai ? "\\mid" : "\\nmid"} ${expr}`,
    detail: n === 0 ? `0 = ${p} × 0 : ${p} divise 0.` : vrai ? `${n} = ${p} × ${n / p}` : `${n} = ${p} × ${Math.trunc(n / p)} + ${n % p} : le reste n'est pas nul`,
  });
  return [
    ligne("produit", "p divise ab ?", an.produit, `${par(a)}\\times ${par(b)}=${an.produit}`, an.pDivProduit),
    ligne("a", "p divise a ?", a, `${a}`, an.pDivA),
    ligne("b", "p divise b ?", b, `${b}`, an.pDivB),
  ];
}

/** Phrase de lien entre la divisibilité du produit et celle des facteurs, adaptée au cas (p premier ou composé, facteur nul). */
export function lienLemme(p: number, a: number, b: number): string {
  const an = analyseEuclide(p, a, b);
  if (an.facteurNul) {
    const nul = a === 0 && b === 0 ? "a et b valent 0" : a === 0 ? "a vaut 0" : "b vaut 0";
    return `${nul} : le produit ab vaut 0, et tout entier p divise 0 (0 = p × 0). Donc p | ab, et p divise aussi le facteur nul : l'implication est vérifiée, mais sans intérêt. Choisis des facteurs non nuls pour voir le lemme travailler.`;
  }
  if (an.pPremier) {
    if (!an.pDivProduit) return `${p} est premier mais ne divise pas ab = ${an.produit}. Le lemme ne dit rien dans ce cas ; sa contraposée donne que ${p} ne divise ni a ni b${!an.conclusion ? ", ce qu'on constate" : ""}.`;
    return `${p} est premier et divise ab = ${an.produit} : le lemme d'Euclide garantit que ${p} divise a ou b. Ici ${an.pDivA && an.pDivB ? "il divise les deux" : an.pDivA ? `il divise a = ${a}` : `il divise b = ${b}`}.`;
  }
  if (an.contreExemple) return `${p} n'est pas premier et ${p} | ${par(a)} × ${par(b)} = ${an.produit}, pourtant ${p} ne divise ni ${a} ni ${b} : c'est un contre-exemple. Le lemme ne s'applique qu'aux nombres premiers.`;
  if (an.pDivProduit) return `${p} n'est pas premier : le lemme ne s'applique pas. Ici ${p} | ab et ${p} divise ${an.pDivA && an.pDivB ? "a et b" : an.pDivA ? "a" : "b"}, mais ce n'est pas garanti par un théorème.`;
  return `${p} n'est pas premier et ne divise pas ab = ${an.produit} : rien à conclure.`;
}

/** Explication par le partage des facteurs premiers de p entre a et b (cas composé). */
export function explicationPartage(p: number, a: number, b: number): string {
  if (a === 0 || b === 0) return "Un facteur nul contient tous les facteurs premiers à toute puissance : rien à partager.";
  const lignes = partageFacteurs(p, a, b);
  const parties = lignes.map((l) => {
    const d = `${l.q}${l.ep > 1 ? `^${l.ep}` : ""}`;
    return `le facteur ${d} de ${p} apparaît ${l.ea} fois dans a et ${l.eb} fois dans b (total ${(l.ea ?? 0) + (l.eb ?? 0)} ${(l.ea ?? 0) + (l.eb ?? 0) >= l.ep ? "≥" : "<"} ${l.ep})`;
  });
  const an = analyseEuclide(p, a, b);
  const conclusion = an.contreExemple
    ? `Chaque facteur de p se trouve dans a ou dans b, mais ils sont partagés : aucun des deux nombres ne les contient tous.`
    : an.pDivProduit
      ? `p divise ab car chaque facteur de p est présent assez souvent dans le produit.`
      : `Au moins un facteur de p manque dans le produit : p ne divise pas ab.`;
  return `${p} = ${lignes.map((l) => (l.ep > 1 ? `${l.q}^${l.ep}` : `${l.q}`)).join(" × ")}. ${parties.join(" ; ")}. ${conclusion}`;
}

export interface EtapeEuclide {
  tex: string;
  texte: string;
}

/** Décomposition d'un entier en KaTeX (0 : pas de décomposition). */
export function texFacteurs(n: number): string {
  const f = facteursDe(n);
  if (f === null) return "0\\ (\\text{pas de décomposition})";
  if (f.length === 0) return `${n}`;
  return `${n}=${n < 0 ? "-" : ""}${texDecomp(f)}`;
}

/** Cinq étapes : produit, facteurs premiers, présence de p, trois divisibilités, lien entre produit et facteurs. */
export function etapesEuclide(p: number, a: number, b: number): EtapeEuclide[] {
  const an = analyseEuclide(p, a, b);
  const t = tableauDivisibilite(p, a, b);
  const lignes = partageFacteurs(p, a, b);
  const presence = an.facteurNul
    ? "Un facteur nul est divisible par tout entier non nul : on ne cherche pas p dans une décomposition."
    : lignes.map((l) => `premier ${l.q} (exposant ${l.ep} dans ${p}) : ${l.ea} dans a, ${l.eb} dans b`).join(" ; ");
  return [
    { tex: `a\\times b=${par(a)}\\times ${par(b)}=${an.produit}`, texte: `On calcule le produit : ab = ${an.produit}.` },
    { tex: `${texFacteurs(a)}\\qquad ${texFacteurs(b)}`, texte: "On décompose a et b en facteurs premiers (on ignore les facteurs nuls : 0 n'a pas de décomposition)." },
    { tex: `${p}=${facteursPremiers(p).map((x) => (x.e > 1 ? `${x.p}^{${x.e}}` : `${x.p}`)).join("\\times ")}`, texte: `Présence des facteurs de p = ${p} (${an.pPremier ? "premier" : "composé"}) : ${presence}.` },
    { tex: t.map((x) => x.tex).join("\\qquad "), texte: `Trois tests : p | ab est ${an.pDivProduit ? "vrai" : "faux"}, p | a est ${an.pDivA ? "vrai" : "faux"}, p | b est ${an.pDivB ? "vrai" : "faux"}.` },
    { tex: an.lemmeApplicable ? `${p}\\ \\text{premier},\\ ${p}\\mid ab\\ \\Rightarrow\\ ${p}\\mid a\\ \\text{ou}\\ ${p}\\mid b` : an.contreExemple ? `${p}\\mid ab\\ \\text{mais}\\ ${p}\\nmid a\\ \\text{et}\\ ${p}\\nmid b` : `\\text{pas de conclusion à tirer du lemme}`, texte: lienLemme(p, a, b) },
  ];
}

// --- Chasse au contre-exemple --------------------------------------------------------------------------------

export interface ResultatChasse {
  couples: Array<{ a: number; b: number }>;
  /** Nombre total de contre-exemples (a ≤ b) trouvés, même si la liste est tronquée. */
  total: number;
  tronque: boolean;
  borne: number;
}

/** Couples (a, b), 1 ≤ a ≤ b ≤ N, tels que p | ab, p ∤ a, p ∤ b. N est plafonné à 60. Vide si p est premier (lemme d'Euclide). */
export function chasseContreExemples(p: number, N: number): ResultatChasse {
  const borne = Math.max(1, Math.min(BORNE_CHASSE_MAX, Math.floor(N)));
  const couples: Array<{ a: number; b: number }> = [];
  let total = 0;
  for (let a = 1; a <= borne; a++) {
    if (a % p === 0) continue;
    for (let b = a; b <= borne; b++) {
      if (b % p !== 0 && (a * b) % p === 0) {
        total++;
        if (couples.length < LISTE_CHASSE_MAX) couples.push({ a, b });
      }
    }
  }
  return { couples, total, tronque: total > couples.length, borne };
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetEuclide {
  id: string;
  libelle: string;
  p: number;
  a: number;
  b: number;
}

export const EXEMPLES_EUCLIDE: readonly PresetEuclide[] = [
  { id: "e7-6-14", libelle: "7 | 6×14", p: 7, a: 6, b: 14 },
  { id: "e5-12-35", libelle: "5 | 12×35", p: 5, a: 12, b: 35 },
  { id: "e6-3-4", libelle: "6 | 3×4 (contre-exemple)", p: 6, a: 3, b: 4 },
  { id: "e12-4-9", libelle: "12 | 4×9 (contre-exemple)", p: 12, a: 4, b: 9 },
  { id: "e7-0-5", libelle: "a = 0 (facteur nul)", p: 7, a: 0, b: 5 },
];

export function presetEuclide(id: string | undefined): PresetEuclide {
  return EXEMPLES_EUCLIDE.find((e) => e.id === id) ?? EXEMPLES_EUCLIDE[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreEuclide = "lequel" | "conclure" | "contreExemple" | "plusPetit";
const GENRES: readonly GenreEuclide[] = ["lequel", "conclure", "contreExemple", "plusPetit"];

export const CHOIX_LEQUEL = ["p divise a seulement", "p divise b seulement", "p divise a et b"] as const;

export interface DefiEuclide {
  genre: GenreEuclide;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  p: number;
  a: number;
  b?: number;
  bonne?: string;
  explication: string;
}

let premiersCache: number[] | null = null;
const premiersJusqua1000 = (): number[] => (premiersCache ??= premiersJusqua(1000).filter((x) => x >= 3));

/** Premier de la plage [3 ; pmax]. */
function tirerPremier(al: ReturnType<typeof creerAlea>, pmax: number): number {
  return al.parmi(premiersJusqua1000().filter((x) => x <= pmax));
}

/** Composé (non premier, ≥ 4) de la plage [4 ; cmax] avec au moins deux facteurs premiers comptés avec multiplicité. */
function tirerCompose(al: ReturnType<typeof creerAlea>, cmax: number): number {
  for (let i = 0; i < 200; i++) {
    const x = al.entier(4, cmax);
    if (!estPremier(x)) return x;
  }
  return 12;
}

export function genererDefiEuclide(graine: number): DefiEuclide {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g * 17 + 9);
  const pmax = [13, 31, 97, 997][niveau];
  const cmax = [15, 40, 120, 500][niveau];
  const kmax = [8, 20, 60, 9999][niveau];

  switch (genre) {
    case "lequel": {
      const p = tirerPremier(al, pmax);
      const cap = Math.max(1, Math.floor(BORNE_AB / p));
      const multiple = () => p * al.entier(1, Math.min(cap, kmax));
      const autre = () => {
        for (let i = 0; i < 100; i++) {
          const x = al.entier(2, Math.min(BORNE_AB, Math.max(20, kmax * 3)));
          if (x % p !== 0) return x;
        }
        return p + 1;
      };
      const cas = al.entier(0, 2);
      const [a, b] = cas === 0 ? [multiple(), autre()] : cas === 1 ? [autre(), multiple()] : [multiple(), multiple()];
      const an = analyseEuclide(p, a, b);
      const bonne = an.pDivA && an.pDivB ? CHOIX_LEQUEL[2] : an.pDivA ? CHOIX_LEQUEL[0] : CHOIX_LEQUEL[1];
      return {
        genre,
        type: "choix",
        p,
        a,
        b,
        bonne,
        choix: [...CHOIX_LEQUEL],
        enonce: `$p=${p}$ est premier, $a=${a}$ et $b=${b}$. On a $${p}\\mid ab$ (car $ab=${an.produit}$). Que peux-tu affirmer ?`,
        indice: `Le lemme d'Euclide donne que ${p} divise a ou b. Teste la divisibilité de chacun par ${p}.`,
        explication: `ab = ${an.produit} est multiple de ${p}, donc par le lemme d'Euclide ${p} divise a ou b. ${a} ÷ ${p} : ${a % p === 0 ? `quotient ${a / p}, reste 0` : `reste ${a % p}`} ; ${b} ÷ ${p} : ${b % p === 0 ? `quotient ${b / p}, reste 0` : `reste ${b % p}`}. Réponse : ${bonne.toLowerCase()}.`,
      };
    }
    case "conclure": {
      const premier = al.entier(0, 1) === 0;
      let p = premier ? tirerPremier(al, pmax) : tirerCompose(al, cmax);
      let a = al.entier(2, Math.min(BORNE_AB, kmax * 4));
      let b = al.entier(2, Math.min(BORNE_AB, kmax * 4));
      // Pour un composé, on cherche p | ab sans que p divise a ni b (cas intéressant) ; pour un premier, p | ab.
      for (let i = 0; i < 300 && !analyseEuclide(p, a, b).pDivProduit; i++) {
        if (premier) {
          if (al.entier(0, 1) === 0) a = p * al.entier(1, Math.max(1, Math.floor(Math.min(BORNE_AB, kmax * 4) / p)));
          else b = p * al.entier(1, Math.max(1, Math.floor(Math.min(BORNE_AB, kmax * 4) / p)));
        } else {
          a = al.entier(2, Math.min(BORNE_AB, kmax * 4));
          b = al.entier(2, Math.min(BORNE_AB, kmax * 4));
        }
      }
      if (!analyseEuclide(p, a, b).pDivProduit) {
        p = premier ? 7 : 6;
        a = premier ? 14 : 3;
        b = premier ? 5 : 4;
      }
      const an = analyseEuclide(p, a, b);
      const oui = an.pPremier;
      return {
        genre,
        type: "choix",
        p,
        a,
        b,
        bonne: oui ? "Oui" : "Non",
        choix: ["Oui", "Non"],
        enonce: `On sait que $${p}\\mid ${a}\\times ${b}$. Le lemme d'Euclide permet-il d'affirmer que $${p}\\mid ${a}$ ou $${p}\\mid ${b}$ ?`,
        indice: "Le lemme d'Euclide suppose une condition sur p : laquelle ?",
        explication: oui
          ? `${p} est premier : le lemme d'Euclide s'applique. Ici ${an.pDivA && an.pDivB ? "p divise a et b" : an.pDivA ? `${p} divise ${a}` : `${p} divise ${b}`}.`
          : `${p} = ${facteursPremiers(p).map((x) => (x.e > 1 ? `${x.p}^${x.e}` : `${x.p}`)).join(" × ")} n'est pas premier : le lemme ne s'applique pas et rien n'est garanti${an.contreExemple ? ` (ici ${p} ne divise ni ${a} ni ${b})` : ` (ici ${p} divise a ou b, mais par hasard)`}.`,
      };
    }
    case "contreExemple": {
      let p = tirerCompose(al, cmax);
      let a = 2;
      let trouve = false;
      for (let i = 0; i < 300 && !trouve; i++) {
        p = tirerCompose(al, cmax);
        a = al.entier(2, Math.max(3, 2 * p));
        trouve = a % p !== 0 && pgcdNb(a, p) > 1;
      }
      if (!trouve) {
        p = 12;
        a = 8;
      }
      const d = pgcdNb(a, p);
      return {
        genre,
        type: "nombre",
        p,
        a,
        bonne: String(p / d),
        enonce: `$p=${p}$ n'est pas premier et $a=${a}$ n'est pas multiple de $p$. Trouve un entier $b$ avec $1\\leqslant b\\leqslant ${p - 1}$ tel que $${p}\\mid ${a}b$ mais $${p}\\nmid b$.`,
        indice: `PGCD(${a} ; ${p}) = ${d} : essaie b = ${p}/${d}.`,
        explication: `Le PGCD de ${a} et ${p} vaut ${d}. Avec b = ${p}/${d} = ${p / d} : ${a} × ${p / d} = ${(a * p) / d} = ${p} × ${a / d}, multiple de ${p}, alors que ${p / d} < ${p} n'est pas multiple de ${p}. Les facteurs de ${p} sont partagés entre a et b.`,
      };
    }
    case "plusPetit": {
      const compose = niveau >= 2 && al.entier(0, 1) === 0;
      const p = compose ? tirerCompose(al, cmax) : tirerPremier(al, pmax);
      let a = al.entier(2, Math.min(BORNE_AB, kmax * 3));
      for (let i = 0; i < 200 && a % p === 0; i++) a = al.entier(2, Math.min(BORNE_AB, kmax * 3));
      if (a % p === 0) a += 1;
      let b = 1;
      while (b < p && (a * b) % p !== 0) b++;
      return {
        genre,
        type: "nombre",
        p,
        a,
        bonne: String(b),
        enonce: `$p=${p}$ ${compose ? "n'est pas premier" : "est premier"} et $a=${a}$. Quel est le plus petit entier $b\\geqslant 1$ tel que $${p}\\mid ${a}b$ ?`,
        indice: compose ? `Ici p n'est pas premier : compare les facteurs de ${p} avec ceux de ${a} (PGCD(${a} ; ${p}) = ${pgcdNb(a, p)}).` : `${p} est premier et ne divise pas ${a} : par le lemme d'Euclide, ${p} doit diviser b.`,
        explication: compose
          ? `PGCD(${a} ; ${p}) = ${pgcdNb(a, p)}, donc b = ${p}/${pgcdNb(a, p)} = ${b} est le plus petit : ${a} × ${b} = ${a * b} est multiple de ${p}.`
          : `${p} est premier et ne divise pas ${a} : si ${p} | ${a}b, le lemme d'Euclide donne ${p} | b, donc b ≥ ${p}. Et b = ${p} convient : ${a}×${p} est multiple de ${p}.`,
      };
    }
  }
}

export function verifierDefiEuclide(defi: DefiEuclide, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse.trim() === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse.trim() === defi.bonne, explication: defi.explication };
  }
  const l = lireNombre(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const b = l.valeur;
  if (defi.genre === "contreExemple") return { ok: b >= 1 && b <= defi.p - 1 && (defi.a * b) % defi.p === 0 && b % defi.p !== 0, explication: defi.explication };
  return { ok: b === Number(defi.bonne), explication: defi.explication };
}
