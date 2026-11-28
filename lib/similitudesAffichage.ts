/**
 * Mise en forme TeX / texte des résultats du laboratoire des similitudes. Module pur (sans React), testé.
 * Réutilise texComplexe, texAngle, texReel de lib/complexesTex.ts : aucune règle d'écriture n'est dupliquée.
 */

import { enDegres, type Cx } from "@/lib/complexes";
import { texAngle, texComplexe, texNombre } from "@/lib/complexesTex";
import { LIBELLE_NATURE, type NatureSimilitude, type Similitude } from "@/lib/similitudes";

const petit = (x: number) => Math.abs(x) < 5e-10;

/** Un complexe qui s'écrit avec deux termes (a + bi, a et b non nuls) doit être mis entre parenthèses dans un produit. */
export function aDeuxTermes(z: Cx): boolean {
  return !petit(z.re) && !petit(z.im);
}

/** Coefficient d'un produit : « 2 », « i », « (1+i) », « -i »… ; "" pour 1 (non écrit) et "-" pour −1. */
function coefficient(a: Cx): string {
  if (petit(a.im) && Math.abs(a.re - 1) < 5e-10) return "";
  if (petit(a.im) && Math.abs(a.re + 1) < 5e-10) return "-";
  const t = texComplexe(a);
  return aDeuxTermes(a) ? `\\left(${t}\\right)` : t;
}

/** z' = az + b, écrit avec les valeurs : « z' = (1+i)z + 2 », « z' = z - 3i », « z' = 2z ». */
export function texEcritureAffine(s: Similitude): string {
  const c = coefficient(s.a);
  const terme = c === "" ? "z" : c === "-" ? "-z" : `${c}z`;
  if (petit(s.b.re) && petit(s.b.im)) return `z' = ${terme}`;
  const tb = texComplexe(s.b);
  if (aDeuxTermes(s.b)) return `z' = ${terme} + \\left(${tb}\\right)`;
  return tb.startsWith("-") ? `z' = ${terme} - ${tb.slice(1)}` : `z' = ${terme} + ${tb}`;
}

/** Angle en degrés, arrondi à 0,1° : « 90° », « −36,9° ». */
export function texDeg(rad: number): string {
  const d = enDegres(rad);
  const v = Math.abs(d - Math.round(d)) < 1e-7 ? Math.round(d) : Math.round(d * 10) / 10;
  return `${texNombre(v === 0 ? 0 : v, 1)}^\\circ`;
}

/** Angle avec les deux écritures : « \frac{\pi}{2} (≈ 1,571 rad = 90°) » quand il n'est pas un multiple simple de π. */
export function texAngleComplet(rad: number): string {
  const brut = texAngle(rad);
  return brut.includes("{,}") ? `${brut}\\ \\text{rad} = ${texDeg(rad)}` : `${brut}\\ (${texDeg(rad)})`;
}

/** Libellé court (HTML/texte) : « Rotation », « Similitude directe quelconque »… */
export function libelleNature(n: NatureSimilitude): string {
  const t = LIBELLE_NATURE[n];
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Message français pour une détermination impossible ou indéterminée. */
export function messageImpossible(motif: "A-B-confondus-images-distinctes" | "A-B-confondus-images-confondues" | "images-confondues"): string {
  switch (motif) {
    case "A-B-confondus-images-distinctes":
      return "A et B sont confondus alors que A′ et B′ ne le sont pas : aucune similitude ne convient (une similitude conserve le rapport des distances, mais ici on diviserait par zéro).";
    case "A-B-confondus-images-confondues":
      return "A et B sont confondus, et A′ et B′ aussi : une infinité de similitudes envoient A sur A′, donc le coefficient a n'est pas déterminé. Il faut deux points distincts.";
    default:
      return "A′ et B′ sont confondus alors que A et B ne le sont pas : il faudrait a = 0, l'application serait constante. Ce n'est pas une similitude (a doit être non nul).";
  }
}
