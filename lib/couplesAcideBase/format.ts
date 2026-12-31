/** Écriture française des nombres : virgule décimale, puissances de dix comme dans le cours. Jamais de NaN affiché. */
export function dec(x: number, d = 2): string {
  return Number.isFinite(x) ? x.toFixed(d).replace(".", ",") : "—";
}
function mantisse(x: number, cs: number): [string, number] {
  const [m, e] = x.toExponential(cs - 1).split("e");
  return [m, Number(e)];
}
/** Formule KaTeX (sans les $) : 6{,}8\cdot10^{-4}. Les valeurs entre 0,01 et 1000 restent en écriture décimale. */
export function texNb(x: number, cs = 2): string {
  if (!Number.isFinite(x)) return "\\text{—}";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 0.1 && a < 1000) return String(Number(x.toPrecision(cs))).replace(".", "{,}");
  const [m, e] = mantisse(x, cs);
  return `${m.replace(".", "{,}")}\\cdot10^{${e}}`;
}
/** Même valeur entre $…$, pour les textes rendus par <Riche>. */
export const sci = (x: number, cs = 2): string => `$${texNb(x, cs)}$`;
const EXP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Texte simple (SVG, listes) : 6,8·10⁻⁴. */
export function sciTxt(x: number, cs = 2): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 0.1 && a < 1000) return String(Number(x.toPrecision(cs))).replace(".", ",");
  const [m, e] = mantisse(x, cs);
  const exp = String(e).split("").map((ch) => (ch === "-" ? "⁻" : EXP[Number(ch)])).join("");
  return `${m.replace(".", ",")}·10${exp}`;
}
export function pourcent(x: number, cs = 2): string {
  if (x > 0.999 && x < 1) return "> 99,9 %";
  if (x > 0 && x < 0.0001) return "< 0,01 %";
  return `${String(Number((100 * x).toPrecision(cs))).replace(".", ",")} %`;
}
