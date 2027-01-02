"use client";

/** Expérience 7 — Dosage d'un acide fort par une base forte (HCl par NaOH). */
import { fr, pH, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { PosteDosage, arrondi, conc, defautDosage, defiConcentration, defiLirePH, defiVerserVe, donnees, dos, melanger, mesure, mL, memes, pres, tirage, type EDosage } from "./aide07-12";

const CF = "fort-fort" as const;
const BASE = { c: 0.012, v0: 15, ct: 0.015 };
const DEPART = { ...BASE, v: 0, releves: [] };
const D = dos(CF, BASE);
const VE = volumeEquivalent(D);
const Atelier = (p: AtelierProps<EDosage>) => <PosteDosage {...p} config={CF} />;

const def: ExperienceRab<EDosage> = {
  num: 7,
  titre: "Acide fort par base forte",
  resume: "Dose l'acide chlorhydrique par la soude, trace la courbe et interprète-la.",
  objectifs: [1, 2, 3, 4],
  hypotheses: ["Température de 25 °C, donc $K_e=10^{-14}$.", "Solutions diluées ; HCl et NaOH sont entièrement dissociés.", "Na⁺ et Cl⁻ sont spectateurs. La dilution par la solution versée est prise en compte."],
  defaut: defautDosage(0.012, 15, 0.015),
  Atelier,
  etapes: [
    { question: "Qu'y a-t-il au départ dans le bécher ?", equation: "$\\mathrm{HCl}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+\\mathrm{Cl^-}$", explication: "L'acide chlorhydrique est un acide fort. La solution contient des ions hydronium et chlorure. Le pH initial est bas.", conclusion: "Au départ, la solution est acide.", etat: { ...DEPART } },
    { question: "Quelle réaction a lieu quand on verse la soude ?", equation: "$\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$", explication: "L'ion hydronium cède un proton à l'ion hydroxyde. Na⁺ et Cl⁻ ne réagissent pas. Avant l'équivalence, le pH monte lentement.", conclusion: "C'est une réaction acide-base, pratiquement totale.", etat: { ...BASE, v: 8 } },
    { question: "Que se passe-t-il près de l'équivalence ?", explication: "Il ne reste presque plus d'ions hydronium à neutraliser. Une petite quantité de soude fait alors beaucoup varier le pH : c'est le saut de pH.", relation: "$C_aV_a=C_bV_{e}$", conclusion: "Le saut se produit autour du volume équivalent.", etat: { ...BASE, v: 12 } },
    { question: "Que vaut le pH à l'équivalence ici ?", explication: "La solution contient seulement des ions Na⁺ et Cl⁻ dans l'eau. Ils ne sont ni acides ni basiques. À 25 °C, le pH calculé vaut 7.", conclusion: "Le pH de 7 vient des espèces présentes et de la température. Ce n'est pas la définition de l'équivalence.", etat: { ...BASE, v: 12, reperes: true } },
    { question: "Comment résumer la courbe ?", explication: "La courbe monte : pH bas au départ, montée lente, saut très grand, puis pH élevé car la soude est en excès.", relation: "$\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$", conclusion: "Courbe croissante avec un grand saut, équivalence à pH 7 à 25 °C.", etat: { ...BASE, v: 24, reperes: true } },
  ],
  guidees: [
    {
      id: "g7-1", titre: "Avant l'équivalence", situation: `On dose ${mL(15, 0)} d'acide chlorhydrique à ${conc(0.012)} par de la soude à ${conc(0.015)}.`,
      hypothese: "Comment le pH évolue-t-il pendant les premiers ajouts ?",
      prediction: { question: "Après 6 mL de soude, le pH aura :", choix: ["beaucoup augmenté, au-delà de 7", "peu augmenté, la solution reste acide", "diminué"], bonne: 1 },
      depart: DEPART, manipulation: "Verse 6,0 mL de soude sans changer les réglages.",
      manipulee: (e) => memes(e, BASE) && pres(e.v, 6), solution: { v: 6 },
      observation: (e) => `À ${mL(e.v)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}. Au départ, il valait ${fr(pH(dos(CF, e), 0))}.`,
      exploitation: { question: "Pourquoi la solution est-elle encore acide ?", choix: ["La soude n'a pas réagi", "Il reste des ions hydronium non consommés", "Les ions chlorure sont acides"], bonne: 1, explication: "La quantité de soude versée est plus petite que celle des ions hydronium de départ." },
      conclusion: "Avant l'équivalence, le réactif limitant est la soude versée.",
    },
    {
      id: "g7-2", titre: "Relever des mesures", situation: "Pour tracer une courbe, il faut des couples (volume, pH).",
      hypothese: "Où faut-il faire des mesures rapprochées ?",
      prediction: { question: "Le pH varie le plus vite :", choix: ["autour de l'équivalence", "au tout début", "bien après l'équivalence"], bonne: 0 },
      depart: DEPART, manipulation: "Relève la mesure à 0 mL, 11,0 mL et 13,0 mL.",
      manipulee: (e) => memes(e, BASE) && [0, 11, 13].every((v) => e.releves.some((p) => pres(p.v, v))),
      solution: { v: 13, releves: [0, 11, 13].map((v) => mesure(D, v)) },
      observation: (e) => `Tes mesures : ${e.releves.map((p) => `${mL(p.v)} → pH ${fr(p.pH)}`).join(" ; ")}.`,
      exploitation: { question: "Entre 11 mL et 13 mL, le pH :", choix: ["reste presque constant", "fait un grand saut", "augmente de 0,1 seulement"], bonne: 1, explication: "2 mL suffisent pour passer d'un milieu nettement acide à un milieu nettement basique." },
      conclusion: "On resserre les mesures là où le pH varie vite.",
    },
    {
      id: "g7-3", titre: "À l'équivalence", situation: "On cherche le volume qui apporte autant d'ions hydroxyde qu'il y avait d'ions hydronium.",
      hypothese: "Calcule ce volume avec les données, puis explique ton calcul.",
      prediction: { question: "Dans ce dosage, à l'équivalence et à 25 °C, le pH sera :", choix: ["égal à 3", "égal à 10", "égal à 7"], bonne: 2 },
      depart: DEPART, manipulation: "Verse le volume équivalent que tu as calculé (à 0,1 mL près).",
      manipulee: (e) => memes(e, BASE) && pres(e.v, VE, 0.1), solution: { v: VE },
      observation: (e) => `À ${mL(e.v, 2)}, le pH-mètre affiche ${fr(pH(dos(CF, e), e.v))}. Près de l'équivalence, une goutte change beaucoup le pH.`,
      exploitation: { question: "Quelles espèces majoritaires reste-t-il en plus de l'eau ?", choix: ["Na⁺ et Cl⁻", "H₃O⁺ et Cl⁻", "Na⁺ et HO⁻"], bonne: 0, explication: "Les ions hydronium et hydroxyde ont réagi ; il reste les ions spectateurs." },
      conclusion: "Acide fort et base forte : à 25 °C, le milieu est neutre à l'équivalence.",
    },
    {
      id: "g7-4", titre: "Après l'équivalence", situation: "On continue à verser la soude après le saut.",
      hypothese: "Qui impose le pH après l'équivalence ?",
      prediction: { question: "À 18 mL, le milieu sera :", choix: ["neutre", "nettement basique", "de nouveau acide"], bonne: 1 },
      depart: DEPART, manipulation: "Verse 18,0 mL de soude.",
      manipulee: (e) => memes(e, BASE) && pres(e.v, 18), solution: { v: 18 },
      observation: (e) => `À ${mL(e.v)}, le pH vaut ${fr(pH(dos(CF, e), e.v))}.`,
      exploitation: { question: "Ce pH est dû :", choix: ["aux ions chlorure", "à la soude en excès", "à l'eau formée"], bonne: 1, explication: "Les ions hydroxyde versés en trop ne trouvent plus d'ions hydronium à neutraliser." },
      conclusion: "Après l'équivalence, la courbe s'aplatit vers un pH basique.",
    },
  ],
  defis: [
    defiLirePH(CF, "d7-1", "decouverte"),
    {
      id: "d7-2", niveau: "decouverte", tirer: (r) => {
        const x = tirage(r);
        const t = choisir(r, [
          { q: "Quelle équation traduit la réaction support de ce dosage ?", j: "$\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$", f: ["$\\mathrm{Na^+}+\\mathrm{Cl^-}\\rightarrow\\mathrm{NaCl}$", "$\\mathrm{CH_3COOH}+\\mathrm{HO^-}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{H_2O}$"] },
          { q: "Quels sont les ions spectateurs de ce dosage ?", j: "Na⁺ et Cl⁻", f: ["H₃O⁺ et HO⁻", "Na⁺ et HO⁻"] },
          { q: "Quelle allure a la courbe pH = f(V) de ce dosage ?", j: "Elle monte, avec un grand saut autour de pH 7", f: ["Elle descend, avec un saut autour d'un pH acide", "C'est une droite croissante sans saut"] },
        ]);
        return { id: "d7-2", niveau: "decouverte", titre: "Reconnaître le dosage", consigne: t.q, donnees: [...donnees(x), "Titré : acide chlorhydrique. Titrant : soude."], saisie: "choix", choix: melanger(r, t.j, t.f), indices: ["Écris les ions présents dans chaque solution.", "Cherche qui cède un proton et qui le capte."], correction: `Réponse : ${t.j}. La réaction support est $\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}$ ; Na⁺ et Cl⁻ restent inchangés.` };
      },
    },
    defiVerserVe(CF, "d7-3", "application"),
    defiConcentration(CF, "d7-4", "application"),
    {
      id: "d7-5", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const d = dos(CF, x);
        const v = Math.min(25, Math.round(volumeEquivalent(d) * choisir(r, [1.3, 1.4, 1.5]) * 10) / 10);
        const exces = (x.ct * v - x.c * x.v0) / (x.v0 + v);
        return { id: "d7-5", niveau: "raisonnement", titre: "Le pH après l'équivalence", consigne: `Calcule le pH après avoir versé ${mL(v)} de soude (à 25 °C, à 0,1 près).`, donnees: donnees(x), saisie: "nombre", nombre: { attendu: arrondi(pH(d, v)), tolAbs: 0.1 }, indices: ["Cherche d'abord quel réactif est en excès.", "Divise la quantité en excès par le volume total, puis utilise $K_e$."], correction: `$[\\mathrm{HO^-}]=\\dfrac{C_bV-C_aV_a}{V_a+V}$, soit ${conc(exces)}. $\\mathrm{pH}=14+\\log[\\mathrm{HO^-}]$, soit environ ${fr(pH(d, v))}.` };
      },
    },
    {
      id: "d7-6", niveau: "raisonnement", tirer: (r) => {
        const x = tirage(r);
        const k = choisir(r, [2, 4, 5]);
        const ve = volumeEquivalent(dos(CF, x));
        return { id: "d7-6", niveau: "raisonnement", titre: "Diluer avant de doser", consigne: `On dilue ${k} fois la solution titrée, puis on en prélève le même volume. Calcule le nouveau volume équivalent, en mL.`, donnees: [...donnees(x), `Volume équivalent avant dilution : ${mL(ve, 2)}.`], saisie: "nombre", nombre: { attendu: ve / k, tolRel: 0.02, unite: "mL" }, indices: ["Que devient la quantité d'acide prélevée ?", "Le titrant, lui, n'a pas changé."], correction: `La quantité d'ions hydronium prélevée est divisée par ${k}. Le volume équivalent devient ${mL(ve / k, 2)}.` };
      },
    },
  ],
};
export default def;
