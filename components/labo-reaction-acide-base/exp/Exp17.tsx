"use client";

/** Expérience 17 — Demi-équivalence d'une base faible. */
import { dosage, etat, fr, pH, sciT, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { AtelierDemi, defisDemi, dosageDemi, melanger, type EtatDemi } from "./aide13-18";

type E = EtatDemi;
const BASE: E = { c: 0.012, v0: 25, ct: 0.02, v: 0, pKa: 9.25, inconnu: false, compare: false };
const Atelier = (p: AtelierProps<E>) => <AtelierDemi config="faible-fort" {...p} />;
const situation = (e: E, c: number, v0: number, ct: number) => e.c === c && e.v0 === v0 && e.ct === ct && e.pKa === 9.25;
const Ve = (e: E) => volumeEquivalent(dosageDemi("faible-fort", e));
const lecture = (e: E) => { const s = etat(dosageDemi("faible-fort", e), e.v); return `Au point M (V = ${fr(e.v, 1)} mL), pH = ${fr(s.pH)} ; [NH₃] = ${sciT(s.B)} mol/L et [NH₄⁺] = ${sciT(s.BH)} mol/L.`; };
const DILUE = dosage("faible-fort", 0.001, 20, 0.001);

const defis = defisDemi(17, "faible-fort");
/** Le deuxième défi compare les deux couples faibles. */
defis[1] = { id: "d17-2", niveau: "decouverte", tirer: (r) => {
  const pKa = surGrille(r, 3.6, 5.2, 0.2);
  const c = choisir(r, [0.01, 0.015, 0.02, 0.025]);
  return { id: "d17-2", niveau: "decouverte", titre: "Comparer les deux sens de variation", consigne: "On dose un acide faible par la soude et, à part, l'ammoniac par l'acide chlorhydrique. Quelle description est juste ?", donnees: [`Concentrations : ${sciT(c)} mol/L`, `Acide faible de pKa ${fr(pKa, 1)} ; couple NH₄⁺ / NH₃ de pKa 9,25.`], saisie: "choix", choix: melanger(r, `La courbe de l'acide monte et vaut environ ${fr(pKa, 1)} à Ve/2 ; celle de NH₃ descend et vaut environ 9,25`, [`La courbe de l'acide descend et vaut environ ${fr(pKa, 1)} à Ve/2 ; celle de NH₃ monte et vaut environ 9,25`, `Les deux courbes montent et valent environ 7 à Ve/2`, `La courbe de l'acide monte et vaut environ 9,25 à Ve/2 ; celle de NH₃ descend et vaut environ ${fr(pKa, 1)}`]), indices: ["Demande-toi si le titrant apporte des ions qui font monter ou baisser le pH.", "À Ve/2, le pH est proche du pKa du couple présent."], correction: `Avec la soude le pH monte ; avec l'acide chlorhydrique il descend. À Ve/2, pH ≈ pKa de chaque couple.` };
} };

const def: ExperienceRab<E> = {
  num: 17,
  titre: "Demi-équivalence d'une base faible",
  resume: "Dose l'ammoniac, place le point à Ve/2 et estime le pKa du couple NH₄⁺ / NH₃.",
  objectifs: [4, 7],
  hypotheses: [
    "Solutions diluées à 25 °C ; pKa de NH₄⁺ / NH₃ = 9,25.",
    "Le bilan suppose la réaction avec l'acide chlorhydrique totale ; les concentrations à l'équilibre viennent du modèle.",
    "La relation pH = pKa à Ve/2 est une approximation, excellente pour les concentrations usuelles.",
  ],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que se passe-t-il pendant le dosage ?", equation: "$\\mathrm{NH_3}+\\mathrm{H_3O^{+}}\\rightarrow\\mathrm{NH_4^{+}}+\\mathrm{H_2O}$", explication: "Chaque ion oxonium versé transforme une molécule d'ammoniac en un ion ammonium.", conclusion: "NH₃ diminue, NH₄⁺ augmente, et le pH descend.", etat: { v: 3 } },
    { question: "Où est la demi-équivalence ?", explication: "À la moitié du volume équivalent d'acide. La moitié de l'ammoniac initial a réagi.", relation: "$V_{1/2}=\\dfrac{V_e}{2}$", conclusion: "Ici $V_e=15$ mL, donc $V_e/2=7{,}5$ mL.", etat: { v: 7.5 } },
    { question: "Quel est le pH à ce point ?", explication: "Les deux formes sont en quantités pratiquement égales : le rapport vaut 1 et son logarithme est nul.", relation: "$\\mathrm{pH}=\\mathrm{p}K_a+\\log\\dfrac{[\\mathrm{NH_3}]}{[\\mathrm{NH_4^{+}}]}$", conclusion: "À la demi-équivalence, $\\mathrm{pH}\\approx 9{,}25$.", etat: { v: 7.5 } },
    { question: "Comment se compare-t-on à l'acide éthanoïque ?", explication: "Avec la soude, la courbe de l'acide monte et passe vers 4,8 à Ve/2. Avec l'acide chlorhydrique, celle de l'ammoniac descend et passe vers 9,25.", conclusion: "Le sens de variation est opposé, la lecture du pKa est la même.", etat: { v: 7.5, compare: true } },
    { question: "L'égalité est-elle exacte ?", explication: `Pas tout à fait : l'ammoniac réagit aussi un peu avec l'eau. Pour une solution à $10^{-3}$ mol/L, le pH à la demi-équivalence vaut environ ${fr(pH(DILUE, 10))} au lieu de 9,25.`, relation: "$\\mathrm{pH}_{V_e/2}\\approx\\mathrm{p}K_a$", conclusion: "Synthèse : en dosant une base faible, le pH à Ve/2 donne le pKa de son acide conjugué.", etat: { c: 0.001, ct: 0.001, v0: 20, v: 10 } },
  ],
  guidees: [
    { id: "g17-1", titre: "Repérer l'équivalence", situation: "On dose 25 mL d'ammoniac à 1,2·10⁻² mol/L par de l'acide chlorhydrique à 2,0·10⁻² mol/L.", hypothese: "La courbe va-t-elle monter ou descendre ? Où sera le saut ?", prediction: { question: "Le volume équivalent attendu vaut :", choix: ["15 mL", "25 mL", "12 mL"], bonne: 0 }, depart: { ...BASE }, manipulation: "Place le point M à l'équivalence.", manipulee: (e) => situation(e, 0.012, 25, 0.02) && Math.abs(e.v - 15) <= 0.2, solution: { v: 15 }, observation: lecture, exploitation: { question: "À l'équivalence, le milieu est acide car :", choix: ["il reste de la soude", "l'ion NH₄⁺ est un acide faible", "l'eau disparaît"], bonne: 1, explication: "L'ammoniac a été transformé en ions ammonium." }, conclusion: "Pour ce dosage, le pH à l'équivalence est inférieur à 7." },
    { id: "g17-2", titre: "Lire à la demi-équivalence", situation: "Même dosage : Ve = 15 mL.", hypothese: "Que vaudra le pH à la moitié de ce volume ?", prediction: { question: "À Ve/2, le pH sera proche de :", choix: ["4,75", "7", "9,25"], bonne: 2 }, depart: { ...BASE, v: 15 }, manipulation: "Place le point M à la demi-équivalence.", manipulee: (e) => situation(e, 0.012, 25, 0.02) && Math.abs(e.v - 7.5) <= 0.2, solution: { v: 7.5 }, observation: lecture, exploitation: { question: "Le pH lu estime le pKa du couple :", choix: ["NH₄⁺ / NH₃", "H₃O⁺ / H₂O", "H₂O / HO⁻"], bonne: 0, explication: "Ce sont les deux formes présentes en quantités pratiquement égales." }, conclusion: "À Ve/2, pH ≈ pKa(NH₄⁺/NH₃)." },
    { id: "g17-3", titre: "Avec une solution diluée", situation: "On dose 20 mL d'ammoniac à 1,0·10⁻³ mol/L par de l'acide chlorhydrique à 1,0·10⁻³ mol/L.", hypothese: "La lecture du pKa sera-t-elle aussi précise ?", prediction: { question: "Pour cette solution diluée, le pH à Ve/2 est :", choix: ["exactement 9,25", "un peu inférieur à 9,25", "nettement supérieur à 10"], bonne: 1 }, depart: { ...BASE, c: 0.001, ct: 0.001, v0: 20 }, manipulation: "Place le point M à la demi-équivalence.", manipulee: (e) => situation(e, 0.001, 20, 0.001) && Math.abs(e.v - 10) <= 0.2, solution: { v: 10 }, observation: (e) => `${lecture(e)} L'écart au pKa est de ${fr(pH(dosageDemi("faible-fort", e), e.v) - 9.25, 2)} unité.`, exploitation: { question: "On en retient que :", choix: ["le pKa dépend de la concentration", "la demi-équivalence n'existe plus", "pH = pKa à Ve/2 est une approximation"], bonne: 2, explication: "Le pKa ne change pas ; c'est l'égalité des deux concentrations qui devient moins exacte." }, conclusion: "L'écart grandit quand la solution est diluée." },
    { id: "g17-4", titre: "Face à l'acide éthanoïque", situation: "On dose 10 mL d'ammoniac à 2,0·10⁻² mol/L par de l'acide chlorhydrique à 2,5·10⁻² mol/L, et on affiche aussi, en tirets, la courbe de l'acide éthanoïque dosé par la soude.", hypothese: "En quoi les deux courbes seront-elles différentes ?", prediction: { question: "Les deux courbes :", choix: ["varient en sens opposés", "sont confondues", "sont toutes deux décroissantes"], bonne: 0 }, depart: { ...BASE, c: 0.02, v0: 10, ct: 0.025, compare: true }, manipulation: "Place M à la demi-équivalence.", manipulee: (e) => situation(e, 0.02, 10, 0.025) && Math.abs(e.v - Ve(e) / 2) <= 0.2, solution: { v: 4 }, observation: (e) => `${lecture(e)} Pour l'acide éthanoïque aux mêmes volumes et concentrations, le pH à Ve/2 vaut ${fr(pH(dosage("faible-forte", e.c, e.v0, e.ct), e.v))}.`, exploitation: { question: "Le pKa le plus élevé est celui du couple :", choix: ["CH₃COOH / CH₃COO⁻", "NH₄⁺ / NH₃", "ils sont égaux"], bonne: 1, explication: "Le pH à Ve/2 est plus élevé pour le dosage de l'ammoniac." }, conclusion: "La demi-équivalence permet de comparer les pKa de deux couples." },
  ],
  defis,
};
export default def;
