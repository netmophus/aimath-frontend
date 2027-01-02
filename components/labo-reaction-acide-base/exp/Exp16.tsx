"use client";

/** Expérience 16 — Demi-équivalence d'un acide faible. */
import { dosage, etat, fr, pH, sciT, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { AtelierDemi, defisDemi, dosageDemi, type EtatDemi } from "./aide13-18";

type E = EtatDemi;
const BASE: E = { c: 0.015, v0: 10, ct: 0.01, v: 0, pKa: 4.76, inconnu: false, compare: false };
const Atelier = (p: AtelierProps<E>) => <AtelierDemi config="faible-forte" {...p} />;
const situation = (e: E, c: number, v0: number, ct: number) => e.c === c && e.v0 === v0 && e.ct === ct && e.pKa === 4.76;
const Ve = (e: E) => volumeEquivalent(dosageDemi("faible-forte", e));
const lecture = (e: E) => { const s = etat(dosageDemi("faible-forte", e), e.v); return `Au point M (V = ${fr(e.v, 1)} mL), pH = ${fr(s.pH)} ; [CH₃COOH] = ${sciT(s.AH)} mol/L et [CH₃COO⁻] = ${sciT(s.A)} mol/L.`; };
const DILUE = dosage("faible-forte", 0.001, 20, 0.001);

const def: ExperienceRab<E> = {
  num: 16,
  titre: "Demi-équivalence d'un acide faible",
  resume: "Place le point à Ve/2 sur la courbe, compare les deux formes du couple et estime le pKa de l'acide éthanoïque.",
  objectifs: [4, 7],
  hypotheses: [
    "Solutions diluées à 25 °C ; pKa de CH₃COOH / CH₃COO⁻ = 4,76.",
    "Le bilan suppose la réaction avec la soude totale ; les concentrations à l'équilibre viennent du modèle.",
    "La relation pH = pKa à Ve/2 est une approximation, excellente pour les concentrations usuelles.",
  ],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que se passe-t-il pendant le dosage ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{HO^{-}}\\rightarrow\\mathrm{CH_3COO^{-}}+\\mathrm{H_2O}$", explication: "Chaque ion hydroxyde versé transforme une molécule d'acide en un ion éthanoate.", conclusion: "La forme acide diminue, la forme basique augmente.", etat: { v: 3 } },
    { question: "Qu'est-ce que la demi-équivalence ?", explication: "C'est le moment où l'on a versé la moitié du volume équivalent. La moitié de l'acide initial a réagi.", relation: "$V_{1/2}=\\dfrac{V_e}{2}$", conclusion: "Ici $V_e=15$ mL, donc $V_e/2=7{,}5$ mL.", etat: { v: 7.5 } },
    { question: "Que valent alors les deux formes ?", explication: "Il reste autant d'acide qu'il s'est formé d'ions éthanoate, dans le même volume.", relation: "$[\\mathrm{CH_3COOH}]\\approx[\\mathrm{CH_3COO^{-}}]$", conclusion: "Les deux concentrations sont pratiquement égales.", etat: { v: 7.5 } },
    { question: "Pourquoi lit-on le pKa ?", explication: "La constante d'acidité relie le pH au rapport des deux formes. Quand ce rapport vaut 1, le logarithme est nul.", relation: "$\\mathrm{pH}=\\mathrm{p}K_a+\\log\\dfrac{[\\mathrm{CH_3COO^{-}}]}{[\\mathrm{CH_3COOH}]}$", conclusion: "À la demi-équivalence, $\\mathrm{pH}\\approx\\mathrm{p}K_a$.", etat: { v: 7.5 } },
    { question: "L'égalité est-elle exacte ?", explication: `Pas tout à fait : l'acide cède lui-même quelques ions à l'eau. Pour une solution à $10^{-3}$ mol/L, le pH à la demi-équivalence vaut environ ${fr(pH(DILUE, 10))} au lieu de 4,76.`, relation: "$\\mathrm{pH}_{V_e/2}\\approx\\mathrm{p}K_a$", conclusion: "Synthèse : à Ve/2, les formes acide et basique sont en quantités pratiquement égales et le pH lu donne une bonne estimation du pKa.", etat: { c: 0.001, ct: 0.001, v0: 20, v: 10 } },
  ],
  guidees: [
    { id: "g16-1", titre: "Repérer l'équivalence", situation: "On dose 10 mL d'acide éthanoïque à 1,5·10⁻² mol/L par de la soude à 1,0·10⁻² mol/L.", hypothese: "À quel volume penses-tu voir le saut de pH ?", prediction: { question: "Le volume équivalent attendu vaut :", choix: ["10 mL", "15 mL", "6,7 mL"], bonne: 1 }, depart: { ...BASE }, manipulation: "Place le point M à l'équivalence.", manipulee: (e) => situation(e, 0.015, 10, 0.01) && Math.abs(e.v - 15) <= 0.2, solution: { v: 15 }, observation: lecture, exploitation: { question: "À l'équivalence, l'acide éthanoïque :", choix: ["a une concentration très faible, mais non nulle", "a une concentration exactement nulle", "n'a pas encore réagi"], bonne: 0, explication: "Il est consommé dans le bilan, mais l'ion éthanoate en reforme une très petite quantité avec l'eau." }, conclusion: "L'équivalence se repère au milieu du saut : ici 15 mL." },
    { id: "g16-2", titre: "Lire à la demi-équivalence", situation: "Même dosage : Ve = 15 mL.", hypothese: "Que vaudra le pH à la moitié de ce volume ?", prediction: { question: "À Ve/2, le pH sera proche de :", choix: ["7", "2,4", "4,8"], bonne: 2 }, depart: { ...BASE, v: 15 }, manipulation: "Place le point M à la demi-équivalence.", manipulee: (e) => situation(e, 0.015, 10, 0.01) && Math.abs(e.v - 7.5) <= 0.2, solution: { v: 7.5 }, observation: lecture, exploitation: { question: "Le pH lu est une estimation :", choix: ["du volume initial", "du pKa du couple CH₃COOH / CH₃COO⁻", "de la concentration de la soude"], bonne: 1, explication: "Les deux formes sont en quantités pratiquement égales." }, conclusion: "À Ve/2, pH ≈ pKa." },
    { id: "g16-3", titre: "Avec une solution diluée", situation: "On dose maintenant 20 mL d'acide éthanoïque à 1,0·10⁻³ mol/L par de la soude à 1,0·10⁻³ mol/L.", hypothese: "La relation pH ≈ pKa sera-t-elle aussi précise ?", prediction: { question: "Pour cette solution diluée, le pH à Ve/2 :", choix: ["s'écarte un peu plus du pKa", "est exactement égal au pKa", "devient égal à 7"], bonne: 0 }, depart: { ...BASE, c: 0.001, ct: 0.001, v0: 20 }, manipulation: "Place le point M à la demi-équivalence.", manipulee: (e) => situation(e, 0.001, 20, 0.001) && Math.abs(e.v - 10) <= 0.2, solution: { v: 10 }, observation: (e) => `${lecture(e)} L'écart au pKa est de ${fr(pH(dosageDemi("faible-forte", e), e.v) - 4.76, 2)} unité.`, exploitation: { question: "Cet écart vient de ce que :", choix: ["le pKa change avec la dilution", "l'acide cède des ions à l'eau, ce qui n'est plus négligeable", "la soude disparaît"], bonne: 1, explication: "Les deux concentrations ne sont plus tout à fait égales." }, conclusion: "pH = pKa à Ve/2 est une approximation, moins bonne en solution diluée." },
    { id: "g16-4", titre: "Changer le volume d'acide", situation: "On dose cette fois 25 mL d'acide éthanoïque à 2,0·10⁻² mol/L par de la soude à 2,5·10⁻² mol/L.", hypothese: "Le pH à la demi-équivalence dépendra-t-il du volume d'acide ?", prediction: { question: "Par rapport au premier dosage, le pH à Ve/2 :", choix: ["a presque doublé", "est presque le même", "a fortement baissé"], bonne: 1 }, depart: { ...BASE, c: 0.02, v0: 25, ct: 0.025 }, manipulation: "Détermine Ve, puis place M à la demi-équivalence.", manipulee: (e) => situation(e, 0.02, 25, 0.025) && Math.abs(e.v - Ve(e) / 2) <= 0.2, solution: { v: 10 }, observation: lecture, exploitation: { question: "Le pH à Ve/2 dépend essentiellement :", choix: ["du volume d'acide prélevé", "du volume équivalent", "du couple acide-base étudié"], bonne: 2, explication: "Il reste proche du pKa, qui caractérise le couple." }, conclusion: "La demi-équivalence donne accès au pKa, quel que soit le volume prélevé." },
  ],
  defis: defisDemi(16, "faible-forte"),
};
export default def;
