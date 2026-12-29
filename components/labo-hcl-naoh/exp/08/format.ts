/** Mise en forme partagée des expériences 7, 8 et 9 (texte brut et KaTeX). Aucune valeur non finie n'est affichée : « — ». */
import { fr } from "@/lib/hclNaoh/moteur";

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Retire les zéros inutiles de la mantisse : 1.0100 donne 1.01 ; 2.50 donne 2.5 ; 1.00 donne 1. */
const zeros = (m: string): string => (m.includes(".") ? m.replace(/0+$/, "").replace(/\.$/, "") : m);

/** Notation scientifique sobre en texte : 10⁻³ ; 2,5×10⁻⁴ ; jamais NaN. */
export function sciC(x: number, chiffres = 2): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(Math.max(0, chiffres - 1)).split("e");
  const exp = Number(e);
  const sup = String(exp).replace("-", "⁻").replace(/\d/g, (d) => SUP[Number(d)]);
  const mant = zeros(m).replace(".", ",");
  if (exp === 0) return mant;
  return mant === "1" ? `10${sup}` : `${mant}×10${sup}`;
}
/** Même notation pour KaTeX (sans les $). */
export function texC(x: number, chiffres = 2): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(Math.max(0, chiffres - 1)).split("e");
  const exp = Number(e);
  const mant = zeros(m).replace(".", "{,}");
  if (exp === 0) return mant;
  return mant === "1" ? `10^{${exp}}` : `${mant}\\times10^{${exp}}`;
}
/** Décimal pour KaTeX : virgule protégée, vrai signe moins. */
export const tn = (x: number, d = 2): string => fr(x, d).replace(",", "{,}");
/** Décimal en texte brut avec le signe moins typographique. */
export const fm = (x: number, d = 2): string => fr(x, d).replace("-", "−");
/** Saisie pré-remplie d'une concentration : 2,5e-3. */
export const texteSaisie = (C: number): string => (Number.isFinite(C) && C > 0 ? C.toExponential(2).replace(/\.?0+e/, "e").replace(".", ",") : "");

/** Exposant minimal et maximal de log C des curseurs des expériences 8 et 9. */
export const LOG_MIN = -7;
export const LOG_MAX = 0;
export const borneLog = (x: number): number => (Number.isFinite(x) ? Math.min(LOG_MAX, Math.max(LOG_MIN, x)) : -3);

/** « 10^-4 », « 10^{-4} » ou « 10⁻⁴ » seuls (sans mantisse) deviennent « 1e-4 » : lireNombre (fichier partagé) ne les lit pas. */
export function normaliserPuissance(brut: string): string {
  const m = /^\s*10\s*(?:\^\s*\{?\s*(-?\d+)\s*\}?|([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))\s*$/.exec(brut);
  if (!m) return brut;
  const exp = m[1] ?? (m[2].startsWith("⁻") ? "-" : "") + [...m[2].replace("⁻", "")].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("");
  return `1e${exp}`;
}
