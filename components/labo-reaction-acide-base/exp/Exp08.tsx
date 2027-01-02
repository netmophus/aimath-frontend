"use client";

/** Expérience 8 — Dosage d'un acide faible par une base forte (CH₃COOH par NaOH). */
import { fr, pH, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { PosteDosage, arrondi, conc, defautDosage, defiConcentration, defiLirePH, defiVerserVe, donnees, dos, melanger, mesure, mL, memes, pres, tirage, type EDosage } from "./aide07-12";

const CF = "faible-forte" as const;
const BASE = { c: 0.009, v0: 20, ct: 0.012 };
const DEPART = { ...BASE, v: 0, releves: [] };
const D = dos(CF, BASE);
const VE = volumeEquivalent(D);
const Atelier = (p: AtelierProps<EDosage>) => <PosteDosage {...p} config={CF} />;
const REAC = "$\\mathrm{CH_3COOH}+\\mathrm{HO^-}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{H_2O}$";

const def: ExperienceRab<EDosage> = {
  num: 8,
  titre: "Acide faible par base forte",
  resume: "Dose l'acide éthanoïque par la soude et repère demi-équivalence et équivalence.",
  objectifs: [1, 2, 3, 4, 7],
  hypotheses: ["Température de 25 °C ; $\\mathrm{p}K_a=4{,}76$ pour $\\mathrm{CH_3COOH/CH_3COO^-}$.", "Solutions diluées, la soude est entièrement dissociée.", "Na⁺ est spectateur. La dilution par la solution versée est prise en compte."],
  defaut: defautDosage(0.009, 20, 0.012),
  Atelier,
  etapes: [
    { question: "Qu'y a-t-il au départ ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", explication: "L'acide éthanoïque est faible : il reste surtout sous forme de molécules. Le pH initial est plus élevé que pour un acide fort de même concentration.", conclusion: "Espèce majoritaire dissoute : CH₃COOH.", etat: { ...DEPART } },
    { question: "Quelle réaction a lieu avec la soude ?", equation: REAC, explication: "L'ion hydroxyde est une base forte. Il arrache un proton aux molécules CH₃COOH. La réaction est pratiquement totale, même avec un acide faible.", conclusion: "CH₃COOH diminue et CH₃COO⁻ augmente.", etat: { ...BASE, v: 4 } },
    { question: "Que se passe-t-il à la demi-équivalence ?", explication: "La moitié de l'acide initial a réagi. Les quantités de CH₃COOH et de CH₃COO⁻ sont presque égales. Le pH est alors proche du $\\mathrm{p}K_a$.", relation: "$\\mathrm{pH}\\approx\\mathrm{p}K_a$ pour $V=\\dfrac{V_{e}}{2}$", conclusion: "La courbe y est peu pentue : on lit une valeur approchée du pKa.", etat: { ...BASE, v: 7.5, reperes: true } },
    { question: "Pourquoi le milieu est-il basique à l'équivalence ?", equation: "$\\mathrm{CH_3COO^-}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COOH}+\\mathrm{HO^-}$", explication: "Tout l'acide initial a été dosé : il reste surtout des ions éthanoate. C'est la base conjuguée, faible, qui réagit un peu avec l'eau.", relation: "$C_aV_a=C_bV_{e}$", conclusion: "À l'équivalence, le pH est supérieur à 7 à 25 °C.", etat: { ...BASE, v: 15, reperes: true } },
    { question: "Comment résumer la courbe ?", explication: "Début : pH modéré. Montée douce avec la demi-équivalence. Saut plus petit que pour un acide fort, centré en milieu basique. Puis excès de soude.", relation: REAC, conclusion: "Courbe croissante, saut en milieu basique.", etat: { ...BASE, v: 24, reperes: true } },
  ],
  guidees: [
    {
      id: "g8-1", titre: "Le point de départ", situation: `On dose ${mL(20, 0)} d'acide éthanoïque à ${conc(0.009)} par de la soude à ${conc(0.012)}.`,
      hypothese: "Le pH initial est-il celui d'un acide fort de même concentration ?",
      prediction: { question: "Comparé à l'acide chlorhydrique de même concentration, le pH initial est :", choix: ["plus petit", "identique", "plus grand"], bonne: 2 },
      depart: { c: 0.012, v0: 20, ct: 0.012, v: 0, releves: [] }, manipulation: `Règle la concentration de l'acide sur ${conc(0.009)} et relève la mesure avant tout ajout.`,
      manipulee: (e) => memes(e, BASE) && e.releves.some((p) => p.v === 0), solution: { c: 0.009, releves: [mesure(D, 0)] },
      observation: (e) => `Le pH initial vaut ${fr(pH(dos(CF, e), 0))}. Un acide fort à la même concentration aurait un pH proche de ${fr(-Math.log10(e.c))}.`,
      exploitation: { question: "Cela montre que l'acide éthanoïque :", choix: ["réagit partiellement avec l'eau", "ne réagit pas du tout avec l'eau", "est plus concentré qu'annoncé"], bonne: 0, explication: "Il donne moins d'ions hydronium qu'un acide fort, mais il en donne." },
      conclusion: "Un pH initial assez élevé pour un acide est un signe d'acide faible.",
    },
    {
      id: "g8-2", titre: "La demi-équivalence", situation: "On veut comparer les quantités de CH₃COOH et de CH₃COO⁻.",
      hypothese: "Quel volume faut-il verser pour consommer la moitié de l'acide ?",
      prediction: { question: "Quand la moitié de l'acide a réagi, le pH est proche de :", choix: ["7", "4,8", "2"], bonne: 1 },
      depart: DEPART, manipulation: "Calcule Ve, verse Ve/2 (à 0,1 mL près) et relève la mesure.",
      manipulee: (e) => memes(e, BASE) && pres(e.v, VE / 2, 0.1) && e.releves.some((p) => pres(p.v, VE / 2, 0.1)), solution: { v: VE / 2, releves: [mesure(D, VE / 2)] },
      observation: (e) => `À ${mL(e.v, 2)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}. Les deux barres CH₃COOH et CH₃COO⁻ sont presque égales.`,
      exploitation: { question: "Le pH lu ici donne :", choix: ["le volume équivalent", "une valeur approchée du pKa du couple", "la concentration de la soude"], bonne: 1, explication: "Quand les deux formes ont des concentrations presque égales, le pH est proche du pKa." },
      conclusion: "La demi-équivalence permet d'estimer le pKa.",
    },
    {
      id: "g8-3", titre: "L'équivalence", situation: "On verse autant d'ions hydroxyde qu'il y avait de molécules d'acide.",
      hypothese: "Que contient le bécher à ce moment ? Le milieu est-il neutre ?",
      prediction: { question: "À l'équivalence, le pH sera :", choix: ["égal à 7", "inférieur à 7", "supérieur à 7"], bonne: 2 },
      depart: DEPART, manipulation: "Verse le volume équivalent (à 0,1 mL près).",
      manipulee: (e) => memes(e, BASE) && pres(e.v, VE, 0.1), solution: { v: VE },
      observation: (e) => `À ${mL(e.v, 2)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}. Il reste surtout CH₃COO⁻ et Na⁺, avec une très petite concentration de CH₃COOH.`,
      exploitation: { question: "L'espèce qui rend le milieu basique est :", choix: ["Na⁺", "CH₃COO⁻", "CH₃COOH"], bonne: 1, explication: "L'ion éthanoate est la base conjuguée : il capte un peu de protons à l'eau." },
      conclusion: "Équivalence ne veut pas dire pH égal à 7.",
    },
    {
      id: "g8-4", titre: "L'excès de soude", situation: "On poursuit les ajouts bien après le saut.",
      hypothese: "Que deviennent les ions hydroxyde versés en plus ?",
      prediction: { question: "Après l'équivalence, la concentration de CH₃COOH :", choix: ["devient très petite, sans être nulle", "redevient égale à sa valeur de départ", "augmente avec la soude"], bonne: 0 },
      depart: DEPART, manipulation: "Verse 22,0 mL de soude.",
      manipulee: (e) => memes(e, BASE) && pres(e.v, 22), solution: { v: 22 },
      observation: (e) => `À ${mL(e.v)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}.`,
      exploitation: { question: "Le pH est maintenant fixé surtout par :", choix: ["la soude en excès", "l'acide éthanoïque restant", "les ions Na⁺"], bonne: 0, explication: "L'excès de base forte l'emporte largement sur la base faible CH₃COO⁻." },
      conclusion: "Après l'équivalence, la solution contient CH₃COO⁻, Na⁺ et l'excès de HO⁻.",
    },
  ],
  defis: [
    defiLirePH(CF, "d8-1", "decouverte"),
    {
      id: "d8-2", niveau: "decouverte", tirer: (r) => {
        const x = tirage(r);
        const t = choisir(r, [
          { q: "Quelle est la réaction support de ce dosage ?", j: REAC, f: ["$\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$", "$\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{CH_3COOH}+\\mathrm{H_2O}$"] },
          { q: "Quelle allure a la courbe pH = f(V) de ce dosage ?", j: "Croissante, avec un saut en milieu basique", f: ["Croissante, avec un saut centré sur pH 7", "Décroissante, avec un saut en milieu acide"] },
          { q: "Avant toute addition, quelle espèce du couple domine ?", j: "CH₃COOH", f: ["CH₃COO⁻", "Les deux à parts égales"] },
        ]);
        return { id: "d8-2", niveau: "decouverte", titre: "Reconnaître le dosage", consigne: t.q, donnees: [...donnees(x), "Titré : acide éthanoïque. Titrant : soude."], saisie: "choix", choix: melanger(r, t.j, t.f), indices: ["L'acide éthanoïque est un acide faible.", "Regarde quelle espèce cède un proton à HO⁻."], correction: `Réponse : ${t.j}. Réaction support : ${REAC}.` };
      },
    },
    defiVerserVe(CF, "d8-3", "application"),
    defiConcentration(CF, "d8-4", "application"),
    {
      id: "d8-5", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const d = dos(CF, x);
        const demi = volumeEquivalent(d) / 2;
        return {
          id: "d8-5", niveau: "raisonnement", titre: "Le pH à la demi-équivalence", consigne: "Relève le pH à la demi-équivalence de ce dosage (volume à 0,1 mL près).", donnees: donnees(x), saisie: "etat",
          etat: { depart: { ...x, fige: true }, solution: { v: arrondi(demi), releves: [mesure(d, arrondi(demi))] }, cible: (e) => memes(e, x) && pres(e.v, demi, 0.1) && e.releves.some((p) => pres(p.v, demi, 0.1)), consigneCommande: "Amène la burette au bon volume, puis appuie sur « Relever la mesure »." },
          indices: ["À la demi-équivalence, la moitié de l'espèce titrée a réagi.", "Calcule d'abord le volume équivalent avec les données, puis prends-en la moitié."],
          correction: `$V_{e}$ vaut environ ${mL(2 * demi, 2)}. La demi-équivalence est à ${mL(demi, 2)}, où le pH-mètre affiche ${fr(pH(d, demi))}. C'est une valeur approchée du $\\mathrm{p}K_a$ du couple CH₃COOH / CH₃COO⁻.`,
        };
      },
    },
    {
      id: "d8-6", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const d = dos(CF, x);
        const ve = volumeEquivalent(d);
        const v = arrondi(ve / 4, 1);
        const rap = v / (ve - v);
        return { id: "d8-6", niveau: "raisonnement", titre: "Quantités avant l'équivalence", consigne: "Calcule le rapport des quantités n(CH₃COO⁻) / n(CH₃COOH) au bilan (à 0,01 près).", donnees: [...donnees(x), `Volume équivalent : ${mL(ve, 2)}.`, `Volume versé : ${mL(v)}.`], saisie: "nombre", nombre: { attendu: arrondi(rap, 3), tolAbs: 0.01 }, indices: ["La soude versée est entièrement consommée.", "La quantité d'ions éthanoate formés égale la quantité de soude apportée ; le reste de l'acide n'a pas réagi."], correction: `Les quantités sont proportionnelles aux volumes de titrant : $\\dfrac{V}{V_{e}-V}$, soit ${fr(rap, 3)}.` };
      },
    },
  ],
};
export default def;
