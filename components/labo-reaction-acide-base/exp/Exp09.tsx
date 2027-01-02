"use client";

/** Expérience 9 — Dosage d'une base faible par un acide fort (NH₃ par HCl). */
import { fr, pH, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { PosteDosage, arrondi, conc, defautDosage, defiConcentration, defiLirePH, defiVerserVe, donnees, dos, melanger, mesure, mL, memes, pres, tirage, type EDosage } from "./aide07-12";

const CF = "faible-fort" as const;
const BASE = { c: 0.009, v0: 20, ct: 0.012 };
const DEPART = { ...BASE, v: 0, releves: [], fantome: false };
const D = dos(CF, BASE);
const VE = volumeEquivalent(D);
const Atelier = (p: AtelierProps<EDosage>) => <PosteDosage {...p} config={CF} />;
const REAC = "$\\mathrm{NH_3}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{NH_4^+}+\\mathrm{H_2O}$";

const def: ExperienceRab<EDosage> = {
  num: 9,
  titre: "Base faible par acide fort",
  resume: "Dose l'ammoniac par l'acide chlorhydrique : la courbe descend.",
  objectifs: [1, 2, 3, 4, 7],
  hypotheses: ["Température de 25 °C ; $\\mathrm{p}K_a=9{,}25$ pour $\\mathrm{NH_4^+/NH_3}$.", "Solutions diluées, l'acide chlorhydrique est entièrement dissocié.", "Cl⁻ est spectateur. La dilution par la solution versée est prise en compte."],
  defaut: defautDosage(0.009, 20, 0.012),
  Atelier,
  etapes: [
    { question: "Qu'y a-t-il au départ ?", equation: "$\\mathrm{NH_3}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{NH_4^+}+\\mathrm{HO^-}$", explication: "L'ammoniac est une base faible : il reste surtout sous forme de molécules NH₃. La solution est basique.", conclusion: "Le pH initial est supérieur à 7.", etat: { ...DEPART } },
    { question: "Quelle réaction a lieu quand on verse l'acide ?", equation: REAC, explication: "L'ion hydronium, acide fort, cède un proton à NH₃. La réaction est pratiquement totale. Le pH diminue.", conclusion: "NH₃ diminue et NH₄⁺ se forme.", etat: { ...BASE, v: 4 } },
    { question: "Que se passe-t-il à la demi-équivalence ?", explication: "La moitié de l'ammoniac a réagi. NH₃ et NH₄⁺ sont en quantités presque égales. Le pH est proche du $\\mathrm{p}K_a$ du couple.", relation: "$\\mathrm{pH}\\approx\\mathrm{p}K_a$ pour $V=\\dfrac{V_{e}}{2}$", conclusion: "Ici on estime un pKa proche de 9,25.", etat: { ...BASE, v: 7.5, reperes: true } },
    { question: "Pourquoi le milieu est-il acide à l'équivalence ?", equation: "$\\mathrm{NH_4^+}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{NH_3}+\\mathrm{H_3O^+}$", explication: "Il reste surtout des ions ammonium et chlorure. NH₄⁺ est un acide faible : il cède un peu de protons à l'eau.", relation: "$C_bV_b=C_aV_{e}$", conclusion: "À l'équivalence, le pH est inférieur à 7 à 25 °C.", etat: { ...BASE, v: 15, reperes: true } },
    { question: "Comment comparer avec l'acide faible ?", explication: "La courbe de l'ammoniac descend, son saut est en milieu acide. Celle de l'acide éthanoïque monte, son saut est en milieu basique (courbe fantôme en tirets).", relation: REAC, conclusion: "Le sens de la courbe indique le titré ; la position du saut renseigne sur sa force.", etat: { ...BASE, v: 24, fantome: true, reperes: true } },
  ],
  guidees: [
    {
      id: "g9-1", titre: "Le sens de la courbe", situation: `On dose ${mL(20, 0)} d'ammoniac à ${conc(0.009)} par de l'acide chlorhydrique à ${conc(0.012)}.`,
      hypothese: "La courbe va-t-elle monter ou descendre ? Pourquoi ?",
      prediction: { question: "Quand on verse l'acide, le pH :", choix: ["augmente", "diminue", "ne change pas"], bonne: 1 },
      depart: DEPART, manipulation: "Relève la mesure à 0 mL, puis à 5,0 mL.",
      manipulee: (e) => memes(e, BASE) && [0, 5].every((v) => e.releves.some((p) => pres(p.v, v))), solution: { v: 5, releves: [0, 5].map((v) => mesure(D, v)) },
      observation: (e) => `Tes mesures : ${e.releves.map((p) => `${mL(p.v)} → pH ${fr(p.pH)}`).join(" ; ")}.`,
      exploitation: { question: "Le pH diminue parce que :", choix: ["NH₃ capte les protons et se transforme en NH₄⁺, son acide conjugué", "les ions chlorure sont des bases", "l'eau s'évapore"], bonne: 0, explication: "La base est consommée et son acide conjugué apparaît." },
      conclusion: "Doser une base par un acide donne une courbe décroissante.",
    },
    {
      id: "g9-2", titre: "La demi-équivalence", situation: "On suit les quantités de NH₃ et de NH₄⁺.",
      hypothese: "Quel pH attends-tu quand la moitié de l'ammoniac a réagi ?",
      prediction: { question: "À la demi-équivalence, le pH est proche de :", choix: ["4,8", "7", "9,25"], bonne: 2 },
      depart: DEPART, manipulation: "Verse Ve/2 (à 0,1 mL près) et relève la mesure.",
      manipulee: (e) => memes(e, BASE) && pres(e.v, VE / 2, 0.1) && e.releves.some((p) => pres(p.v, VE / 2, 0.1)), solution: { v: VE / 2, releves: [mesure(D, VE / 2)] },
      observation: (e) => `À ${mL(e.v, 2)}, le pH vaut ${fr(pH(dos(CF, e), e.v))} et les barres NH₃ et NH₄⁺ sont presque égales.`,
      exploitation: { question: "Ce pH estime le pKa du couple :", choix: ["H₃O⁺ / H₂O", "NH₄⁺ / NH₃", "H₂O / HO⁻"], bonne: 1, explication: "Ce sont les deux formes présentes en quantités presque égales." },
      conclusion: "La demi-équivalence sert aussi pour une base faible.",
    },
    {
      id: "g9-3", titre: "L'équivalence", situation: "On apporte autant d'ions hydronium qu'il y avait de molécules NH₃.",
      hypothese: "Quelles espèces restent dans le bécher ?",
      prediction: { question: "À l'équivalence, le pH sera :", choix: ["inférieur à 7", "égal à 7", "supérieur à 9"], bonne: 0 },
      depart: DEPART, manipulation: "Verse le volume équivalent (à 0,1 mL près).",
      manipulee: (e) => memes(e, BASE) && pres(e.v, VE, 0.1), solution: { v: VE },
      observation: (e) => `À ${mL(e.v, 2)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}. Il reste surtout NH₄⁺ et Cl⁻, avec une très petite concentration de NH₃.`,
      exploitation: { question: "Le milieu est acide à cause :", choix: ["des ions Cl⁻", "des ions NH₄⁺", "d'un excès d'acide chlorhydrique"], bonne: 1, explication: "À l'équivalence il n'y a pas d'excès : l'ion ammonium est l'acide conjugué de NH₃." },
      conclusion: "Base faible et acide fort : milieu acide à l'équivalence.",
    },
    {
      id: "g9-4", titre: "Comparer avec l'acide faible", situation: "On superpose la courbe de l'acide éthanoïque dosé par la soude, aux mêmes concentrations.",
      hypothese: "Qu'est-ce qui sera identique, qu'est-ce qui sera différent ?",
      prediction: { question: "Les deux dosages ont :", choix: ["le même pH à l'équivalence", "le même volume équivalent", "le même sens de variation"], bonne: 1 },
      depart: DEPART, manipulation: "Affiche la courbe fantôme, puis verse le volume équivalent.",
      manipulee: (e) => memes(e, BASE) && e.fantome && pres(e.v, VE, 0.1), solution: { fantome: true, v: VE },
      observation: (e) => `À ${mL(e.v, 2)}, ici pH = ${fr(pH(dos(CF, e), e.v))} ; pour l'acide éthanoïque, pH = ${fr(pH(dos("faible-forte", e), e.v))}.`,
      exploitation: { question: "Le volume équivalent est le même parce que :", choix: ["les pKa sont égaux", "C₀, V₀ et la concentration du titrant sont les mêmes, avec une réaction 1 pour 1", "les deux titrants sont identiques"], bonne: 1, explication: "Le volume équivalent ne dépend que des quantités de matière." },
      conclusion: "Même Ve, mais courbes et pH à l'équivalence différents.",
    },
  ],
  defis: [
    defiLirePH(CF, "d9-1", "decouverte"),
    {
      id: "d9-2", niveau: "decouverte", tirer: (r) => {
        const x = tirage(r);
        const t = choisir(r, [
          { q: "Quelle est la réaction support de ce dosage ?", j: REAC, f: ["$\\mathrm{NH_4^+}+\\mathrm{HO^-}\\rightarrow\\mathrm{NH_3}+\\mathrm{H_2O}$", "$\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$"] },
          { q: "Quelle allure a la courbe pH = f(V) de ce dosage ?", j: "Décroissante, avec un saut en milieu acide", f: ["Décroissante, avec un saut en milieu basique", "Croissante, avec un saut en milieu acide"] },
          { q: "Quelle espèce du couple se forme pendant le dosage ?", j: "NH₄⁺", f: ["NH₃", "HO⁻"] },
        ]);
        return { id: "d9-2", niveau: "decouverte", titre: "Reconnaître le dosage", consigne: t.q, donnees: [...donnees(x), "Titré : ammoniac. Titrant : acide chlorhydrique."], saisie: "choix", choix: melanger(r, t.j, t.f), indices: ["L'ammoniac est une base faible.", "Regarde qui capte le proton de H₃O⁺."], correction: `Réponse : ${t.j}. Réaction support : ${REAC}.` };
      },
    },
    defiVerserVe(CF, "d9-3", "application"),
    defiConcentration(CF, "d9-4", "application"),
    {
      id: "d9-5", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const d = dos(CF, x);
        const demi = volumeEquivalent(d) / 2;
        return {
          id: "d9-5", niveau: "raisonnement", titre: "Le pH à la demi-équivalence", consigne: "Relève le pH à la demi-équivalence de ce dosage (volume à 0,1 mL près).", donnees: donnees(x), saisie: "etat",
          etat: { depart: { ...x, fige: true }, solution: { v: arrondi(demi), releves: [mesure(d, arrondi(demi))] }, cible: (e) => memes(e, x) && pres(e.v, demi, 0.1) && e.releves.some((p) => pres(p.v, demi, 0.1)), consigneCommande: "Amène la burette au bon volume, puis appuie sur « Relever la mesure »." },
          indices: ["À la demi-équivalence, la moitié de l'espèce titrée a réagi.", "Calcule d'abord le volume équivalent avec les données, puis prends-en la moitié."],
          correction: `$V_{e}$ vaut environ ${mL(2 * demi, 2)}. La demi-équivalence est à ${mL(demi, 2)}, où le pH-mètre affiche ${fr(pH(d, demi))}. C'est une valeur approchée du $\\mathrm{p}K_a$ du couple NH₄⁺ / NH₃.`,
        };
      },
    },
    {
      id: "d9-6", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const d = dos(CF, x);
        const ve = volumeEquivalent(d);
        const nh4 = (x.c * x.v0) / (x.v0 + ve);
        return { id: "d9-6", niveau: "raisonnement", titre: "La concentration en ammonium", consigne: "Calcule la concentration apportée en NH₄⁺ à l'équivalence, en mol/L.", donnees: donnees(x), saisie: "nombre", nombre: { attendu: arrondi(nh4, 6), tolRel: 0.02, unite: "mol/L", invite: "Ex. 4,5e-3" }, indices: ["Tout l'ammoniac initial est devenu de l'ion ammonium au bilan.", "N'oublie pas le volume total : prise d'essai plus volume équivalent."], correction: `$V_{e}$ vaut environ ${mL(ve, 2)}. $[\\mathrm{NH_4^+}]\\approx\\dfrac{C_bV_b}{V_b+V_{e}}$, soit ${conc(nh4)}.` };
      },
    },
  ],
};
export default def;
