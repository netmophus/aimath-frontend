/** Expérience 13 : étapes, activités guidées, générateurs de défis et exemples. */
import { fr, phProgramme, sci, texSci, SOLUTES_INFO, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, type Rng } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { FACTEURS, FIOLES, PIPETTES, calcul13, type E13 } from "./calcul";

const BASE: E13 = { sol: "HCl", C1txt: "0,1", F: 10, V2: 100, pip: 0, fiole: 0, transfere: false, eau: 0 };
const UNITE = "\\mathrm{mol\\cdot L^{-1}}";
const tc = (C: number) => `$${texSci(C, 2)}\\ ${UNITE}$`;

export const etapes: EtapeComprendre<E13>[] = [
  {
    titre: "1. Identifier les données",
    quoi: "La mission : préparer $100\\ \\mathrm{mL}$ de solution fille d'acide chlorhydrique à partir d'une solution mère à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, avec un facteur de dilution $F=10$.",
    pourquoi: "Avant de manipuler, on relève ce qui est connu ($C_1$, $F$, $V_2$) et ce qui est cherché (le volume à prélever).",
    propriete: "Une dilution conserve la quantité de matière de soluté : $n=C_1V_1=C_2V_2$.",
    resultat: "Données : $C_1=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, $F=10$, $V_2=100\\ \\mathrm{mL}$.",
    etat: { ...BASE },
  },
  {
    titre: "2. Calculer le volume à prélever",
    quoi: "On calcule $V_1=\\dfrac{V_2}{F}=\\dfrac{100}{10}=10\\ \\mathrm{mL}$ et la concentration visée $C_2=\\dfrac{C_1}{F}=0{,}010\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "La quantité de soluté prélevée dans la solution mère se retrouve entière dans la fiole.",
    propriete: "$F=\\dfrac{C_1}{C_2}=\\dfrac{V_2}{V_1}$.",
    resultat: "Il faut prélever $10\\ \\mathrm{mL}$ de solution mère ; le pH visé vaut $2{,}00$.",
    etat: { ...BASE },
  },
  {
    titre: "3. Choisir la verrerie",
    quoi: "On choisit une pipette jaugée de $10\\ \\mathrm{mL}$ pour prélever et une fiole jaugée de $100\\ \\mathrm{mL}$ pour préparer.",
    pourquoi: "Une verrerie jaugée donne un volume précis ; une éprouvette ou un bécher gradués sont moins précis.",
    propriete: "Le volume d'une pipette jaugée ou d'une fiole jaugée est défini par un trait de jauge.",
    resultat: "La pipette et la fiole choisies correspondent aux volumes $V_1$ et $V_2$ calculés.",
    etat: { ...BASE, pip: 10, fiole: 100 },
  },
  {
    titre: "4. Manipulation virtuelle",
    quoi: "On transfère les $10\\ \\mathrm{mL}$ de solution mère dans la fiole, puis on ajoute de l'eau distillée avec la pissette.",
    pourquoi: "L'eau ajoutée ne contient pas de soluté : la même quantité de soluté se répartit dans un volume plus grand.",
    propriete: "Conservation de la quantité de matière de soluté lors de la dilution.",
    resultat: "La fiole contient $50\\ \\mathrm{mL}$ de solution : le niveau est encore sous le trait de jauge.",
    etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 40 },
  },
  {
    titre: "5. Lire le trait de jauge",
    quoi: "Le niveau monte à $95\\ \\mathrm{mL}$ : on regarde le bas du ménisque, à hauteur des yeux, et on voit qu'il manque un peu de liquide.",
    pourquoi: "Seul le ménisque placé exactement sur le trait donne le volume de la fiole.",
    propriete: "Lecture du volume sur un trait de jauge (le bas du ménisque touche le trait).",
    resultat: "Le niveau est en dessous du trait : la solution est encore trop concentrée.",
    etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 85 },
  },
  {
    titre: "6. Valider le volume final",
    quoi: "On ajoute de l'eau goutte à goutte : le ménisque se place sur le trait, le volume final vaut $100\\ \\mathrm{mL}$.",
    pourquoi: "Le volume final de solution est la somme du volume prélevé et de l'eau ajoutée : $90\\ \\mathrm{mL}$ d'eau ici, pas $100\\ \\mathrm{mL}$.",
    propriete: "Le volume final $V_2$ est le volume de la solution, pas le volume de solvant ajouté.",
    resultat: "Volume final : $V_2=100\\ \\mathrm{mL}$ ; volume d'eau ajouté : $V_2-V_1=90\\ \\mathrm{mL}$.",
    etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 90 },
  },
  {
    titre: "7. Calculer la concentration obtenue",
    quoi: "On calcule $C_2=\\dfrac{C_1V_1}{V_2}=\\dfrac{0{,}10\\times10}{100}=0{,}010\\ \\mathrm{mol\\cdot L^{-1}}$ puis le pH : $\\mathrm{pH}\\approx-\\log C_2=2{,}00$.",
    pourquoi: "La concentration obtenue se calcule avec les volumes réellement utilisés.",
    propriete: "$C_2=\\dfrac{C_1V_1}{V_2}$ et $\\mathrm{pH}\\approx-\\log C$ pour HCl dans le domaine du programme.",
    resultat: "Le pH a augmenté de 1 unité : $\\mathrm{pH}_2\\approx\\mathrm{pH}_1+\\log F=1+1=2$ ; la solution reste acide.",
    etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 90 },
  },
  {
    titre: "8. Analyser une erreur",
    quoi: "On suppose maintenant que l'eau a dépassé le trait : volume final lu $105\\ \\mathrm{mL}$.",
    pourquoi: "Le volume final est plus grand que prévu alors que la quantité de soluté n'a pas changé.",
    propriete: "$C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}$ : si $V_{\\mathrm{final}}$ augmente, $C_2$ diminue.",
    resultat: "$C_2\\approx9{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, soit environ $-4{,}8\\ \\%$ par rapport à la valeur visée : la préparation est à refaire.",
    etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 95 },
  },
];

const cTxt = (C: number): string => (C >= 0.1 ? fr(C, 2) : sci(C, 2));

const ligneObs = (e: E13): string => {
  const c = calcul13(e);
  if (c.erreur) return c.erreur;
  const base = `Pipette choisie : ${e.pip > 0 ? fr(e.pip, 1) + " mL" : "aucune"} ; fiole choisie : ${e.fiole > 0 ? e.fiole + " mL" : "aucune"}.`;
  if (c.C2reel === null) return base;
  return `${base} Volume final : ${fr(c.Vfinal, 1)} mL (eau ajoutée : ${fr(e.eau, 1)} mL). Concentration obtenue : ${cTxt(c.C2reel)} mol·L⁻¹ ; visée : ${cTxt(c.C2vise)} mol·L⁻¹ ; pH obtenu : ${fr(c.pH2reel ?? 0, 2)}.`;
};

export const guidees: ActiviteGuidee<E13>[] = [
  {
    id: "e13-g1",
    titre: "Se tromper de pipette",
    situation: "Tu dois préparer $100\\ \\mathrm{mL}$ de solution d'acide chlorhydrique de facteur de dilution $F=20$ à partir d'une solution mère à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$. Un camarade prend la pipette jaugée de $10\\ \\mathrm{mL}$, transfère son contenu dans la fiole jaugée de $100\\ \\mathrm{mL}$, puis complète jusqu'au trait.",
    depart: { ...BASE, F: 20, V2: 100 },
    manipulation: "Reproduis cette préparation : pipette de $10\\ \\mathrm{mL}$, fiole de $100\\ \\mathrm{mL}$, transfert de la solution mère, puis « Compléter jusqu'au trait ».",
    manipulee: (e) => {
      const c = calcul13(e);
      return e.pip === 10 && e.fiole === 100 && e.transfere && c.niveau === "trait";
    },
    prediction: { question: "La concentration de la solution obtenue sera, par rapport à la concentration visée…", choix: ["égale", "plus grande", "plus petite"], bonne: 1 },
    observation: ligneObs,
    verification: "Compare la concentration obtenue à la concentration visée, puis au volume que la bonne pipette aurait prélevé.",
    explication: "Le volume à prélever est $V_1=\\dfrac{V_2}{F}=\\dfrac{100}{20}=5\\ \\mathrm{mL}$. Avec $10\\ \\mathrm{mL}$ de solution mère, la quantité de soluté est deux fois trop grande pour le même volume final : $C_2=\\dfrac{C_1V_1}{V_2}$ est deux fois trop grande.",
    conclusion: "Une pipette trop grande donne une solution trop concentrée : le volume à prélever se calcule avec $V_1=\\dfrac{V_2}{F}$.",
  },
  {
    id: "e13-g2",
    titre: "Atteindre le trait de jauge",
    situation: "La pipette de $10\\ \\mathrm{mL}$ vient d'être vidée dans la fiole jaugée de $100\\ \\mathrm{mL}$ (solution mère à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$).",
    depart: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 0 },
    manipulation: "Ajoute de l'eau distillée avec le curseur et les boutons jusqu'à ce que le ménisque soit sur le trait de jauge.",
    manipulee: (e) => calcul13(e).niveau === "trait",
    prediction: { question: "Quel volume d'eau distillée faut-il ajouter ?", choix: ["$100\\ \\mathrm{mL}$", "$90\\ \\mathrm{mL}$", "$10\\ \\mathrm{mL}$"], bonne: 1 },
    observation: ligneObs,
    verification: "Lis le volume d'eau ajouté et compare-le à ta prédiction.",
    explication: "La fiole contient déjà $10\\ \\mathrm{mL}$ de solution mère : il reste $100-10=90\\ \\mathrm{mL}$ à compléter avec l'eau.",
    conclusion: "Le volume d'eau ajouté vaut $V_2-V_1$ ; ce n'est pas le volume final de la solution.",
  },
  {
    id: "e13-g3",
    titre: "Dépasser le trait de jauge",
    situation: "La dilution est réussie : $C_2=0{,}010\\ \\mathrm{mol\\cdot L^{-1}}$ dans la fiole de $100\\ \\mathrm{mL}$.",
    depart: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 90 },
    manipulation: "Ajoute $5\\ \\mathrm{mL}$ d'eau de trop : le volume final doit valoir $105\\ \\mathrm{mL}$.",
    manipulee: (e) => Math.abs(calcul13(e).Vfinal - 105) < 0.3,
    prediction: { question: "La concentration obtenue sera…", choix: ["plus petite que la valeur visée", "égale à la valeur visée", "plus grande que la valeur visée"], bonne: 0 },
    observation: ligneObs,
    verification: "Lis la concentration obtenue et l'écart avec la valeur visée.",
    explication: "La quantité de soluté est restée la même ($C_1V_1$), mais le volume final est plus grand : $C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}$ diminue.",
    conclusion: "Un dépassement du trait diminue la concentration : une solution à trait dépassé est à refaire.",
  },
  {
    id: "e13-g4",
    titre: "Soude : s'arrêter avant le trait",
    situation: "Mission : préparer $100\\ \\mathrm{mL}$ de solution d'hydroxyde de sodium à partir d'une solution mère à $0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$, avec $F=5$. Tu utilises la bonne verrerie mais tu arrêtes d'ajouter l'eau $5\\ \\mathrm{mL}$ trop tôt (volume final $95\\ \\mathrm{mL}$).",
    depart: { ...BASE, sol: "NaOH", C1txt: "0,05", F: 5, V2: 100 },
    manipulation: "Choisis la bonne pipette et la bonne fiole, transfère la solution mère, puis règle l'eau pour que le volume dans la fiole vaille $95\\ \\mathrm{mL}$.",
    manipulee: (e) => {
      const c = calcul13(e);
      return c.pipetteOk && c.fioleOk && e.transfere && Math.abs(c.Vfinal - 95) < 0.3;
    },
    prediction: { question: "Le pH de la solution obtenue sera, par rapport au pH visé ($12{,}00$)…", choix: ["inférieur", "égal", "supérieur"], bonne: 2 },
    observation: (e) => {
      const c = calcul13(e);
      return c.erreur ? c.erreur : `${ligneObs(e)} pH de la mère : ${fr(c.pH1, 2)} ; pH visé : ${fr(c.pH2vise, 2)}.`;
    },
    verification: "Compare le pH obtenu au pH visé : la solution est-elle plus ou moins basique que prévu ?",
    explication: "La quantité de soluté est celle prévue, mais le volume final est plus petit : $C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}$ est un peu plus grande que $0{,}010\\ \\mathrm{mol\\cdot L^{-1}}$, donc $\\mathrm{pH}\\approx14+\\log C_2$ est un peu plus grand que $12{,}00$.",
    conclusion: "Pour une base forte, une solution plus concentrée que prévu a un pH plus élevé ; la solution reste basique.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------------

interface Mission { sol: Soluté; C1: number; F: number; V2: number; V1: number }
function mission(rng: Rng): Mission {
  const paires: Array<[number, number]> = [];
  for (const F of FACTEURS) for (const V2 of FIOLES) if ((PIPETTES as readonly number[]).includes(V2 / F)) paires.push([F, V2]);
  const [F, V2] = choisir(rng, paires);
  return { sol: choisir(rng, ["HCl", "NaOH"] as const), C1: choisir(rng, [0.1, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.015, 0.01]), F, V2, V1: V2 / F };
}
const nomSol = (s: Soluté) => SOLUTES_INFO[s].nom;
const melanger = <T,>(rng: Rng, l: T[]): T[] => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const d1 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const autre = choisir(rng, PIPETTES.filter((p) => p !== m.V1));
  const opts = [`une pipette jaugée de ${fr(m.V1, 1)} mL`, "une éprouvette graduée de 100 mL", "un bécher gradué de 250 mL", `une pipette jaugée de ${fr(autre, 1)} mL`];
  const ordre = melanger(rng, [0, 1, 2, 3]);
  return {
    id: "e13-d1", niveau: "decouverte", titre: "Choisir la verrerie de prélèvement",
    consigne: `Quelle verrerie permet de prélever avec précision le volume de solution mère nécessaire ?`,
    donnees: [`Solution mère : ${nomSol(m.sol)} à ${tc(m.C1)}`, `Solution fille souhaitée : $${m.V2}\\ \\mathrm{mL}$ avec $F=${m.F}$`],
    saisie: "choix", choix: { options: ordre.map((i) => opts[i]), bonne: ordre.indexOf(0) },
    indices: ["Calcule d'abord le volume à prélever : $V_1=\\dfrac{V_2}{F}$.", "Pour un volume précis, on utilise de la verrerie jaugée.", `Ici $V_1=\\dfrac{${m.V2}}{${m.F}}=${fr(m.V1, 1)}\\ \\mathrm{mL}$.`],
    correction: `$V_1=\\dfrac{V_2}{F}=\\dfrac{${m.V2}}{${m.F}}=${fr(m.V1, 1)}\\ \\mathrm{mL}$. Une pipette jaugée de ce volume est la verrerie la plus précise ; une éprouvette ou un bécher gradués sont moins précis, et une pipette d'un autre volume ne convient pas.`,
  };
};

const d2 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const C2 = m.C1 / m.F;
  return {
    id: "e13-d2", niveau: "application", titre: "Calculer le volume à prélever",
    consigne: "Calcule le volume de solution mère à prélever, en mL.",
    donnees: [`$C_1=${texSci(m.C1, 2)}\\ ${UNITE}$`, `$C_2=${texSci(C2, 3)}\\ ${UNITE}$ (concentration visée)`, `$V_2=${m.V2}\\ \\mathrm{mL}$`],
    saisie: "nombre", nombre: { attendu: m.V1, tolRel: 0.02, unite: "mL", invite: "Ex. 10" },
    erreursTypiques: [{ valeur: m.V2 - m.V1, message: "Tu as donné le volume d'eau à ajouter ($V_2-V_1$) : on te demande le volume de solution mère." }],
    indices: ["Commence par calculer le facteur de dilution $F=\\dfrac{C_1}{C_2}$.", "Ensuite $V_1=\\dfrac{V_2}{F}$.", `Ici $F=${m.F}$.`],
    correction: `$F=\\dfrac{C_1}{C_2}=${m.F}$ puis $V_1=\\dfrac{V_2}{F}=\\dfrac{${m.V2}}{${m.F}}=${fr(m.V1, 1)}\\ \\mathrm{mL}$. On peut aussi écrire $C_1V_1=C_2V_2$.`,
  };
};

const d3 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const C2 = (m.C1 * m.V1) / m.V2;
  return {
    id: "e13-d3", niveau: "application", titre: "Concentration de la solution fille",
    consigne: "Calcule la concentration de la solution fille obtenue, en mol·L⁻¹.",
    donnees: [`${nomSol(m.sol)} : $C_1=${texSci(m.C1, 2)}\\ ${UNITE}$`, `Volume prélevé : $V_1=${fr(m.V1, 1)}\\ \\mathrm{mL}$`, `Fiole jaugée : $V_2=${m.V2}\\ \\mathrm{mL}$`],
    saisie: "nombre", nombre: { attendu: C2, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 2,5e-3" },
    erreursTypiques: [{ valeur: m.C1, message: "Tu as redonné la concentration de la solution mère : la dilution la diminue." }],
    indices: ["Le soluté prélevé se retrouve entièrement dans la fiole.", "$C_1V_1=C_2V_2$ avec $V_1$ et $V_2$ dans la même unité.", `Le facteur de dilution est $\\dfrac{V_2}{V_1}=${m.F}$.`],
    correction: `$C_2=\\dfrac{C_1V_1}{V_2}=\\dfrac{${texSci(m.C1, 2)}\\times${fr(m.V1, 1)}}{${m.V2}}=${texSci(C2, 2)}\\ ${UNITE}$.`,
  };
};

const d4 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const C2 = m.C1 / m.F;
  const pH2 = phProgramme(m.sol, C2);
  const formule = m.sol === "HCl" ? "\\mathrm{pH}\\approx-\\log C" : "\\mathrm{pH}\\approx14+\\log C";
  return {
    id: "e13-d4", niveau: "application", titre: "pH de la solution fille",
    consigne: "Calcule le pH de la solution fille (à 25 °C, relation du programme).",
    donnees: [`${nomSol(m.sol)} : $C_1=${texSci(m.C1, 2)}\\ ${UNITE}$`, `Facteur de dilution : $F=${m.F}$`],
    saisie: "nombre", nombre: { attendu: pH2, tolAbs: 0.03, invite: "Ex. 2,5" },
    erreursTypiques: [{ valeur: phProgramme(m.sol, m.C1), tolRel: 0.01, message: "Tu as donné le pH de la solution mère : calcule d'abord $C_2$." }],
    indices: ["Calcule d'abord $C_2=\\dfrac{C_1}{F}$.", `Utilise ${m.sol === "HCl" ? "$\\mathrm{pH}\\approx-\\log C$" : "$\\mathrm{pH}\\approx14+\\log C$"}.`, `$C_2=${texSci(C2, 2)}\\ ${UNITE}$.`],
    correction: `$C_2=\\dfrac{${texSci(m.C1, 2)}}{${m.F}}=${texSci(C2, 2)}\\ ${UNITE}$ puis $${formule}=${fr(pH2, 2).replace(",", "{,}")}$.`,
  };
};

const d5 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const part = choisir(rng, [0.02, 0.03, 0.05]);
  const delta = Math.round((m.V2 * part) / 0.5) * 0.5;
  const Vf = m.V2 + delta;
  const C2 = (m.C1 * m.V1) / Vf;
  const vise = m.C1 / m.F;
  return {
    id: "e13-d5", niveau: "raisonnement", titre: "Analyser un trait dépassé",
    consigne: "Calcule la concentration réellement obtenue, en mol·L⁻¹.",
    donnees: [`${nomSol(m.sol)} : $C_1=${texSci(m.C1, 2)}\\ ${UNITE}$`, `Prélèvement à la pipette jaugée : $V_1=${fr(m.V1, 1)}\\ \\mathrm{mL}$`, `Fiole jaugée de $${m.V2}\\ \\mathrm{mL}$, mais le volume final lu est $${fr(Vf, 1)}\\ \\mathrm{mL}$ (trait dépassé)`],
    saisie: "nombre", nombre: { attendu: C2, tolRel: 0.006, unite: "mol·L⁻¹", invite: "Ex. 9,5e-3" },
    erreursTypiques: [{ valeur: vise, tolRel: 0.006, message: "Tu as donné la concentration visée : utilise le volume final réellement obtenu." }],
    indices: ["La quantité de soluté prélevée n'a pas changé.", "Le volume dans lequel elle se répartit est le volume final réel.", "$C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}$."],
    correction: `$C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}=\\dfrac{${texSci(m.C1, 2)}\\times${fr(m.V1, 1)}}{${fr(Vf, 1)}}=${texSci(C2, 2)}\\ ${UNITE}$, soit ${fr((C2 / vise - 1) * 100, 1)} % par rapport à la valeur visée $${texSci(vise, 2)}\\ ${UNITE}$.`,
  };
};

const d6 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  const types = ["dessus", "sous", "grande", "petite"] as const;
  const sup = PIPETTES.find((p) => p > m.V1);
  const inf = [...PIPETTES].reverse().find((p) => p < m.V1);
  const t = choisir(rng, types.filter((x) => (x !== "petite" || inf !== undefined) && (x !== "grande" || sup !== undefined)));
  const scen: Record<(typeof types)[number], { txt: string; bonne: number; expl: string }> = {
    dessus: { txt: "Le volume final dépasse le trait de jauge.", bonne: 0, expl: "Le volume final est plus grand que $V_2$ : $C_2=\\dfrac{C_1V_1}{V_{\\mathrm{final}}}$ diminue." },
    sous: { txt: "L'élève arrête d'ajouter l'eau avant le trait de jauge.", bonne: 2, expl: "Le volume final est plus petit que $V_2$ : la même quantité de soluté est dans un volume plus petit, donc $C_2$ augmente." },
    grande: { txt: `L'élève utilise une pipette jaugée de ${sup} mL au lieu de ${fr(m.V1, 1)} mL, puis complète exactement jusqu'au trait.`, bonne: 2, expl: "Une pipette plus grande prélève plus de soluté pour le même volume final : $C_2$ augmente." },
    petite: { txt: `L'élève utilise une pipette jaugée de ${inf} mL au lieu de ${fr(m.V1, 1)} mL, puis complète exactement jusqu'au trait.`, bonne: 0, expl: "Une pipette plus petite prélève moins de soluté pour le même volume final : $C_2$ diminue." },
  };
  const s = scen[t];
  return {
    id: "e13-d6", niveau: "raisonnement", titre: "Analyser une erreur de préparation",
    consigne: "Par rapport à la concentration visée, la concentration obtenue sera…",
    donnees: [`${nomSol(m.sol)} : $C_1=${texSci(m.C1, 2)}\\ ${UNITE}$, $F=${m.F}$, $V_2=${m.V2}\\ \\mathrm{mL}$`, s.txt],
    saisie: "choix", choix: { options: ["plus petite que la valeur visée", "égale à la valeur visée", "plus grande que la valeur visée"], bonne: s.bonne },
    indices: ["La quantité de soluté prélevée est $n=C_1V_1$.", "La concentration obtenue est $\\dfrac{n}{V_{\\mathrm{final}}}$.", "Cherche si $n$ ou $V_{\\mathrm{final}}$ change par rapport à la préparation prévue."],
    correction: `${s.expl}`,
  };
};

const d7 = (rng: Rng): Defi<E13> => {
  const m = mission(rng);
  return {
    id: "e13-d7", niveau: "application", titre: "Réaliser la dilution",
    consigne: "Règle la scène pour réussir la dilution : bonne pipette, bonne fiole, transfert de la solution mère, puis eau jusqu'au trait.",
    donnees: [`${nomSol(m.sol)} : $C_1=${texSci(m.C1, 2)}\\ ${UNITE}$`, `Solution fille : $V_2=${m.V2}\\ \\mathrm{mL}$ avec $F=${m.F}$`],
    saisie: "etat",
    etat: {
      cible: (e) => {
        const c = calcul13(e);
        return c.pipetteOk && c.fioleOk && e.transfere && c.niveau === "trait";
      },
      depart: { sol: m.sol, C1txt: String(m.C1).replace(".", ","), F: m.F, V2: m.V2, pip: 0, fiole: 0, transfere: false, eau: 0 },
      consigneCommande: "Utilise les boutons de verrerie, le transfert et le curseur d'eau.",
    },
    indices: ["Calcule d'abord le volume à prélever $V_1=\\dfrac{V_2}{F}$.", "La fiole jaugée doit avoir le volume $V_2$ de la solution fille.", `Il faut ${fr(m.V1, 1)} mL de solution mère, puis ${fr(m.V2 - m.V1, 1)} mL d'eau.`],
    correction: `$V_1=\\dfrac{${m.V2}}{${m.F}}=${fr(m.V1, 1)}\\ \\mathrm{mL}$ : pipette jaugée de ${fr(m.V1, 1)} mL et fiole jaugée de ${m.V2} mL. Après transfert, on ajoute ${fr(m.V2 - m.V1, 1)} mL d'eau pour que le ménisque soit sur le trait.`,
  };
};

export const defis: DefiGen<E13>[] = [
  { id: "e13-d1", niveau: "decouverte", tirer: d1 },
  { id: "e13-d2", niveau: "application", tirer: d2 },
  { id: "e13-d3", niveau: "application", tirer: d3 },
  { id: "e13-d4", niveau: "application", tirer: d4 },
  { id: "e13-d5", niveau: "raisonnement", tirer: d5 },
  { id: "e13-d6", niveau: "raisonnement", tirer: d6 },
  { id: "e13-d7", niveau: "application", tirer: d7 },
];

export const exemples: Array<{ titre: string; etat: Partial<E13> }> = [
  { titre: "HCl : 10 mL dans 100 mL (F = 10)", etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 90 } },
  { titre: "NaOH : 20 mL dans 100 mL (F = 5)", etat: { ...BASE, sol: "NaOH", C1txt: "0,05", F: 5, V2: 100, pip: 20, fiole: 100, transfere: true, eau: 80 } },
  { titre: "Trait dépassé de 5 mL", etat: { ...BASE, pip: 10, fiole: 100, transfere: true, eau: 95 } },
  { titre: "Mauvaise pipette (20 mL au lieu de 10 mL)", etat: { ...BASE, pip: 20, fiole: 100, transfere: true, eau: 80 } },
];
