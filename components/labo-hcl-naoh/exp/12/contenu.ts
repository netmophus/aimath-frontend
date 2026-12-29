/** Expérience 12 : étapes, activités guidées, défis et exemples (comprendre la dilution). */
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { calculer12, fv, texConc, tn, type E12 } from "./modele";

const S: E12 = { C1: 0.1, V1: 10, V2: 100, phase: 0, prog: 1, lecture: false };
const UNITE = "\\ \\mathrm{mol\\cdot L^{-1}}";
const mLsimple = (x: number) => `${tn(x, 1).replace(/\{,\}0$/, "")}\\ \\mathrm{mL}`;

export const ETAPES12: EtapeComprendre<E12>[] = [
  {
    titre: "La solution mère",
    quoi: "Une solution mère de concentration $C_1=0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$ est disponible. Les points schématiques sont serrés : la solution est concentrée.",
    pourquoi: "On ne prépare pas toujours une solution à partir du soluté : on peut partir d'une solution plus concentrée et la diluer.",
    propriete: "La concentration $C=n/V$ relie la quantité de soluté $n$ au volume $V$ de solution.",
    resultat: "On veut obtenir une solution fille moins concentrée, de concentration $C_2<C_1$.",
    etat: { ...S, phase: 0 },
  },
  {
    titre: "Le prélèvement",
    quoi: "Une pipette jaugée prélève $V_1=10\\ \\mathrm{mL}$ de solution mère : les points de la pipette sont ceux qui seront transférés.",
    pourquoi: "Le volume prélevé est connu précisément : il fixe la quantité de soluté qui sera utilisée.",
    propriete: "$n=C_1V_1$ : ici $0{,}1\\times10=1\\ \\mathrm{mmol}$.",
    resultat: "La pipette contient $1\\ \\mathrm{mmol}$ de soluté, dans $10\\ \\mathrm{mL}$.",
    etat: { ...S, phase: 1 },
  },
  {
    titre: "Le transfert",
    quoi: "Le contenu de la pipette est versé dans une fiole jaugée de $100\\ \\mathrm{mL}$ : les points se regroupent au fond.",
    pourquoi: "Le soluté prélevé est entièrement transféré : il n'en disparaît pas, il n'en apparaît pas.",
    propriete: "Conservation de la quantité de soluté prélevée : $n$ ne change pas pendant le transfert.",
    resultat: "La fiole contient toujours $n=1\\ \\mathrm{mmol}$, dans un volume encore petit.",
    etat: { ...S, phase: 2 },
  },
  {
    titre: "L'ajout d'eau jusqu'au trait de jauge",
    quoi: "On ajoute de l'eau distillée jusqu'au trait de jauge : le niveau monte, le volume final de solution vaut $V_2=100\\ \\mathrm{mL}$.",
    pourquoi: "Le trait de jauge fixe le volume final de solution, pas le volume d'eau ajoutée : l'eau ajoutée vaut environ $V_2-V_1=90\\ \\mathrm{mL}$.",
    propriete: "Le volume final $V_2$ est celui de la solution ; le volume de solvant ajouté est une autre grandeur.",
    resultat: "Le même nombre de particules occupe maintenant $100\\ \\mathrm{mL}$ au lieu de $10\\ \\mathrm{mL}$.",
    etat: { ...S, phase: 3 },
  },
  {
    titre: "L'homogénéisation",
    quoi: "On bouche et on retourne la fiole : les particules se répartissent dans tout le volume.",
    pourquoi: "L'agitation répartit le soluté ; sans elle, le bas de la fiole resterait plus concentré que le haut.",
    propriete: "Une solution homogène a la même concentration en tout point.",
    resultat: "La solution est homogène : sa concentration est la même partout.",
    etat: { ...S, phase: 4 },
  },
  {
    titre: "La concentration de la solution fille",
    quoi: "La solution fille contient $1\\ \\mathrm{mmol}$ dans $100\\ \\mathrm{mL}$ : les points sont dix fois moins serrés qu'au départ.",
    pourquoi: "La quantité de soluté est la même, le volume est dix fois plus grand : la concentration est dix fois plus petite.",
    propriete: "$C_1V_1=C_2V_2$ donc $C_2=\\dfrac{C_1V_1}{V_2}$ ; $F=\\dfrac{C_1}{C_2}=\\dfrac{V_2}{V_1}$.",
    resultat: "$C_2=\\dfrac{0{,}1\\times10}{100}=0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$ et $F=10$.",
    etat: { ...S, phase: 5 },
  },
  {
    titre: "Un autre facteur de dilution",
    quoi: "On garde $V_2=100\\ \\mathrm{mL}$ mais on ne prélève que $V_1=5\\ \\mathrm{mL}$ : la solution fille est plus diluée.",
    pourquoi: "Avec moins de soluté dans le même volume final, la concentration finale est plus faible.",
    propriete: "$F=\\dfrac{V_2}{V_1}=\\dfrac{100}{5}=20$ et $C_2=\\dfrac{C_1}{F}$.",
    resultat: "$C_2=\\dfrac{0{,}1}{20}=0{,}005\\ \\mathrm{mol\\cdot L^{-1}}$ : la solution fille est vingt fois moins concentrée.",
    etat: { ...S, V1: 5, phase: 5 },
  },
];

const obs = (e: E12): string => {
  const c = calculer12(e);
  return `V₁ = ${fv(c.V1)} mL, V₂ = ${fv(c.V2)} mL : n = C₁V₁ = ${fv(c.n)} mmol ; F = ${fv(Number(c.F.toPrecision(4)))} ; C₂ = ${fv(c.C2)} mol·L⁻¹ ; eau ajoutée ≈ ${fv(c.vEauAjoutee)} mL.`;
};
const egal = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

export const GUIDEES12: ActiviteGuidee<E12>[] = [
  {
    id: "e12-g1",
    titre: "Diluer dix fois",
    situation: "La solution mère a une concentration $C_1=0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$. On prélève une partie de cette solution et on la complète à $100\\ \\mathrm{mL}$ (laboratoire virtuel).",
    depart: { ...S, V1: 20, V2: 100, phase: 5 },
    manipulation: "Règle le volume prélevé sur $10\\ \\mathrm{mL}$ et le volume final sur $100\\ \\mathrm{mL}$, avec $C_1=0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => egal(e.C1, 0.1) && egal(e.V1, 10) && egal(e.V2, 100),
    prediction: {
      question: "Quelle est la concentration $C_2$ de la solution fille ?",
      choix: ["$C_2=0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$ (inchangée)", "$C_2=0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$", "$C_2=1\\ \\mathrm{mol\\cdot L^{-1}}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare $C_2$ lue dans le tableau à ta prédiction et compte les points dans la fiole.",
    explication: "$C_1V_1=C_2V_2$ donne $C_2=\\dfrac{0{,}1\\times10}{100}=0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$ : $F=\\dfrac{V_2}{V_1}=10$.",
    conclusion: "Un volume final dix fois plus grand que le volume prélevé divise la concentration par dix.",
  },
  {
    id: "e12-g2",
    titre: "Choisir le volume à prélever",
    situation: "On veut $100\\ \\mathrm{mL}$ d'une solution vingt fois moins concentrée que la solution mère ($C_1=0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$).",
    depart: { ...S, V1: 10, V2: 100, phase: 5 },
    manipulation: "Règle le volume prélevé pour que le facteur de dilution soit $F=20$, avec $V_2=100\\ \\mathrm{mL}$.",
    manipulee: (e) => egal(e.V2, 100) && egal(e.V2 / e.V1, 20),
    prediction: {
      question: "Quel volume de solution mère faut-il prélever ?",
      choix: ["$V_1=20\\ \\mathrm{mL}$", "$V_1=5\\ \\mathrm{mL}$", "$V_1=2\\,000\\ \\mathrm{mL}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Vérifie que $F=20$ dans le tableau et compare $V_1$ à ta prédiction.",
    explication: "$F=\\dfrac{V_2}{V_1}$ donne $V_1=\\dfrac{V_2}{F}=\\dfrac{100}{20}=5\\ \\mathrm{mL}$.",
    conclusion: "Pour un volume final donné, le volume à prélever vaut $V_1=V_2/F$.",
  },
  {
    id: "e12-g3",
    titre: "Volume final et eau ajoutée",
    situation: "On prélève $20\\ \\mathrm{mL}$ de solution mère et on choisit une fiole jaugée plus grande que celle de départ, de $250\\ \\mathrm{mL}$.",
    depart: { ...S, V1: 20, V2: 100, phase: 0 },
    manipulation: "Garde $V_1=20\\ \\mathrm{mL}$, choisis la fiole de $250\\ \\mathrm{mL}$, puis avance l'animation avec « Phase suivante » jusqu'à la phase 4 : ajout d'eau jusqu'au trait de jauge.",
    manipulee: (e) => e.phase >= 3 && egal(e.V1, 20) && egal(e.V2, 250),
    prediction: {
      question: "Avec la fiole de $250\\ \\mathrm{mL}$, quel volume d'eau ajoute-t-on environ (les volumes sont supposés additifs) ?",
      choix: ["$250\\ \\mathrm{mL}$", "$230\\ \\mathrm{mL}$", "$20\\ \\mathrm{mL}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Lis l'eau ajoutée dans le tableau et compare-la au volume final de la fiole.",
    explication: "Le trait de jauge fixe le volume final de solution, $V_2=250\\ \\mathrm{mL}$ ; l'eau ajoutée vaut environ $V_2-V_1=230\\ \\mathrm{mL}$.",
    conclusion: "Volume final de solution et volume de solvant ajouté sont deux grandeurs différentes.",
  },
  {
    id: "e12-g4",
    titre: "Doubler le volume final",
    situation: "On part de $V_1=10\\ \\mathrm{mL}$ de solution mère à $0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$, versés dans une fiole de $100\\ \\mathrm{mL}$.",
    depart: { ...S, V1: 10, V2: 100, phase: 5 },
    manipulation: "Garde $V_1=10\\ \\mathrm{mL}$ et choisis une fiole de $200\\ \\mathrm{mL}$.",
    manipulee: (e) => egal(e.C1, 0.1) && egal(e.V1, 10) && egal(e.V2, 200),
    prediction: {
      question: "Que devient la concentration de la solution fille ?",
      choix: ["Elle double.", "Elle est divisée par $2$.", "Elle ne change pas."],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare $C_2$ avant ($0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$) et après le changement de fiole.",
    explication: "La quantité de soluté est la même ($1\\ \\mathrm{mmol}$) et le volume double : $C_2=\\dfrac{1}{200}=0{,}005\\ \\mathrm{mol\\cdot L^{-1}}$.",
    conclusion: "À quantité de soluté constante, la concentration est inversement proportionnelle au volume final.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const C1S = [0.1, 0.05, 0.02, 0.01, 0.005, 0.002] as const;
const COUPLES: Array<{ V1: number; V2: number }> = [];
for (const V2 of [50, 100, 200, 250, 500]) for (const F of [2, 4, 5, 10, 20, 25, 50]) if (Number.isInteger(V2 / F) && V2 / F >= 1) COUPLES.push({ V1: V2 / F, V2 });

export type CleD1 = "conserve" | "diminue" | "facteur";
export const SCENARIOS_D1: Record<CleD1, { consigne: string; bonne: string; autres: string[] }> = {
  conserve: {
    consigne: "Lors d'une dilution, qu'est-ce qui se conserve entre la solution prélevée et la solution fille ?",
    bonne: "La quantité de soluté.",
    autres: ["La concentration.", "Le volume de solution.", "Le volume d'eau ajoutée."],
  },
  diminue: {
    consigne: "Après une dilution, comment la concentration de la solution fille se compare-t-elle à celle de la solution mère ?",
    bonne: "Elle est plus petite.",
    autres: ["Elle est plus grande.", "Elle est égale.", "On ne peut pas la comparer."],
  },
  facteur: {
    consigne: "Que représente le facteur de dilution $F$ ?",
    bonne: "Le rapport $F=C_1/C_2=V_2/V_1$.",
    autres: ["Le rapport $F=C_2/C_1$.", "La différence $V_2-V_1$.", "Le produit $C_1V_1$."],
  },
};
const INDICES_D1: Record<CleD1, string[]> = {
  conserve: ["Pense à ce que l'on transfère de la pipette vers la fiole.", "Pendant le transfert et l'ajout d'eau, qu'est-ce qui ne change pas, alors que le volume augmente ?", "Dans $C_1V_1=C_2V_2$, chaque produit $C\\times V$ représente la même grandeur : laquelle ?"],
  diminue: ["Compare le volume de la solution avant et après l'ajout d'eau.", "La même quantité de soluté est répartie dans un volume plus grand.", "Utilise $C_2=\\dfrac{C_1V_1}{V_2}$ en te rappelant que $V_2>V_1$."],
  facteur: ["Le facteur de dilution est un nombre sans unité, supérieur ou égal à $1$.", "Il compare la solution mère à la solution fille.", "Écris $C_1V_1=C_2V_2$ puis isole le rapport $C_1/C_2$ pour le comparer à $V_2/V_1$."],
};
/** Défi 1 : vocabulaire et conservation. */
function defi1(rng: () => number): Defi<E12> {
  const cle = choisir(rng, ["conserve", "diminue", "facteur"] as const);
  const sc = SCENARIOS_D1[cle];
  const ordre = [sc.bonne, ...sc.autres].map((t, i) => ({ t, i, r: rng() })).sort((a, b) => a.r - b.r);
  return {
    id: "e12-d1", niveau: "decouverte", titre: "Le vocabulaire de la dilution",
    consigne: sc.consigne,
    donnees: ["Solution mère de concentration $C_1$ et de volume prélevé $V_1$", "Solution fille de concentration $C_2$ et de volume final $V_2$"],
    saisie: "choix", choix: { options: ordre.map((o) => o.t), bonne: ordre.findIndex((o) => o.i === 0) },
    indices: INDICES_D1[cle],
    correction: cle === "conserve"
      ? "On transfère tout le soluté prélevé et on ajoute seulement de l'eau : $n=C_1V_1=C_2V_2$ ne change pas. La concentration et le volume changent."
      : cle === "diminue"
        ? "La quantité de soluté est la même dans un volume plus grand : $C_2=C_1V_1/V_2<C_1$ car $V_2>V_1$."
        : "Le facteur de dilution est $F=\\dfrac{C_1}{C_2}=\\dfrac{V_2}{V_1}$, toujours supérieur ou égal à $1$.",
  };
}

/** Défi 2 : concentration de la solution fille. */
function defi2(rng: () => number): Defi<E12> {
  const C1 = choisir(rng, C1S);
  const { V1, V2 } = choisir(rng, COUPLES);
  const C2 = (C1 * V1) / V2;
  return {
    id: "e12-d2", niveau: "application", titre: "Concentration de la solution fille",
    consigne: "Calcule la concentration $C_2$ de la solution fille, en $\\mathrm{mol\\cdot L^{-1}}$ (notation scientifique acceptée, par exemple 2,5e-3).",
    donnees: [`$C_1=${texConc(C1)}${UNITE}$`, `Volume prélevé : $V_1=${mLsimple(V1)}$`, `Volume final : $V_2=${mLsimple(V2)}$`],
    saisie: "nombre", nombre: { attendu: C2, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 2,5e-3" },
    erreursTypiques: [{ valeur: C1, tolRel: 0.01, message: "Tu as donné la concentration de la solution mère : elle diminue pendant la dilution." }, { valeur: (C1 * V2) / V1, tolRel: 0.01, message: "Le rapport des volumes est inversé : $C_2=C_1V_1/V_2$." }],
    indices: ["La quantité de soluté se conserve : $C_1V_1=C_2V_2$.", "$C_2=\\dfrac{C_1V_1}{V_2}$.", `Calcule $F=\\dfrac{V_2}{V_1}=${tn(V2 / V1, 1).replace("{,}0", "")}$ puis $C_2=C_1/F$.`],
    correction: `$C_2=\\dfrac{C_1V_1}{V_2}=\\dfrac{${texConc(C1)}\\times${tn(V1, 1).replace("{,}0", "")}}{${tn(V2, 1).replace("{,}0", "")}}=${texConc(C2)}${UNITE}$ (le facteur est $F=${tn(V2 / V1, 1).replace("{,}0", "")}$).`,
  };
}

/** Défi 3 : volume à prélever. */
function defi3(rng: () => number): Defi<E12> {
  const C1 = choisir(rng, C1S);
  const { V1, V2 } = choisir(rng, COUPLES);
  const F = V2 / V1;
  const C2 = C1 / F;
  return {
    id: "e12-d3", niveau: "application", titre: "Volume à prélever",
    consigne: "Quel volume de solution mère faut-il prélever à la pipette jaugée, en millilitres ?",
    donnees: [`$C_1=${texConc(C1)}${UNITE}$`, `Concentration voulue : $C_2=${texConc(C2)}${UNITE}$`, `Volume final voulu : $V_2=${mLsimple(V2)}$`],
    saisie: "nombre", nombre: { attendu: V1, tolRel: 0.02, unite: "mL", invite: "Ex. 12,5" },
    erreursTypiques: [{ valeur: V2, tolRel: 0.01, message: "Ce volume est le volume final : il faut prélever beaucoup moins de solution mère." }, { valeur: V2 * F, tolRel: 0.01, message: "Le facteur est utilisé à l'envers : $V_1=V_2/F$." }],
    indices: ["Calcule d'abord le facteur de dilution $F=C_1/C_2$.", "Puis $V_1=\\dfrac{V_2}{F}$.", `Ici $F=${tn(F, 1).replace("{,}0", "")}$.`],
    correction: `$F=\\dfrac{C_1}{C_2}=${tn(F, 1).replace("{,}0", "")}$ puis $V_1=\\dfrac{V_2}{F}=\\dfrac{${tn(V2, 1).replace("{,}0", "")}}{${tn(F, 1).replace("{,}0", "")}}=${tn(V1, 1).replace("{,}0", "")}\\ \\mathrm{mL}$.`,
  };
}

/** Défi 4 : facteur de dilution. */
function defi4(rng: () => number): Defi<E12> {
  const C1 = choisir(rng, C1S);
  const F = choisir(rng, [2, 4, 5, 10, 20, 25, 50, 100]);
  const C2 = C1 / F;
  return {
    id: "e12-d4", niveau: "application", titre: "Facteur de dilution",
    consigne: "Calcule le facteur de dilution $F$ (nombre sans unité).",
    donnees: [`Solution mère : $C_1=${texConc(C1)}${UNITE}$`, `Solution fille : $C_2=${texConc(C2)}${UNITE}$`],
    saisie: "nombre", nombre: { attendu: F, tolRel: 0.02, invite: "Ex. 20" },
    erreursTypiques: [{ valeur: 1 / F, tolRel: 0.02, message: "Tu as calculé $C_2/C_1$ ; le facteur de dilution est $F=C_1/C_2\\geqslant1$." }],
    indices: ["Le facteur de dilution compare les deux concentrations.", "$F=\\dfrac{C_1}{C_2}$, un nombre supérieur ou égal à $1$.", "Divise la plus grande concentration par la plus petite."],
    correction: `$F=\\dfrac{C_1}{C_2}=\\dfrac{${texConc(C1)}}{${texConc(C2)}}=${F}$ : la solution fille est ${F} fois moins concentrée.`,
  };
}

/** Défi 5 : régler les volumes pour obtenir un facteur donné. */
function defi5(rng: () => number): Defi<E12> {
  const C1 = choisir(rng, C1S);
  const { V1, V2 } = choisir(rng, COUPLES.filter((x) => x.V2 / x.V1 >= 4));
  const F = V2 / V1;
  const C2 = C1 / F;
  return {
    id: "e12-d5", niveau: "raisonnement", titre: "Régler la dilution",
    consigne: `Règle le volume prélevé pour obtenir $C_2=${texConc(C2)}${UNITE}$ avec la fiole jaugée imposée.`,
    donnees: [`$C_1=${texConc(C1)}${UNITE}$ (déjà réglée)`, `Fiole jaugée imposée : $V_2=${mLsimple(V2)}$`, `Concentration voulue : $C_2=${texConc(C2)}${UNITE}$`],
    saisie: "etat",
    etat: {
      cible: (e) => egal(e.C1, C1) && egal(e.V2, V2) && Math.abs(e.V1 - V1) < 1e-9,
      depart: { C1, V1: V1 === 10 ? 5 : 10, V2: V2 === 250 ? 100 : 250, phase: 5, prog: 1, lecture: false },
      consigneCommande: "Choisis la fiole jaugée et le volume à prélever (curseurs ou boutons).",
    },
    indices: ["Calcule d'abord le facteur $F=C_1/C_2$.", "Le volume à prélever vaut $V_1=V_2/F$.", `Ici $F=${tn(F, 1).replace("{,}0", "")}$ et la fiole est de $${mLsimple(V2)}$.`],
    correction: `$F=\\dfrac{C_1}{C_2}=${tn(F, 1).replace("{,}0", "")}$ donc $V_1=\\dfrac{V_2}{F}=\\dfrac{${tn(V2, 1).replace("{,}0", "")}}{${tn(F, 1).replace("{,}0", "")}}=${tn(V1, 1).replace("{,}0", "")}\\ \\mathrm{mL}$ de solution mère, complétés jusqu'au trait de jauge de la fiole.`,
  };
}

/** Défi 6 : analyse d'une erreur de préparation (eau ajoutée au lieu de compléter au trait de jauge). */
function defi6(rng: () => number): Defi<E12> {
  const C1 = choisir(rng, C1S);
  const V1 = choisir(rng, [5, 10, 20, 25, 50]);
  // Veau ≤ 20·V₁ : la concentration réelle reste distinguable de la concentration visée (écart supérieur à 4 %).
  const Veau = choisir(rng, [50, 100, 150, 200, 250, 500].filter((v) => v <= 20 * V1));
  const reel = (C1 * V1) / (V1 + Veau);
  const vise = (C1 * V1) / Veau;
  return {
    id: "e12-d6", niveau: "raisonnement", titre: "Analyser une erreur de préparation",
    consigne: "Un élève veut obtenir une solution de volume final $V_\\mathrm{f}$. Il prélève $V_1$ de solution mère, puis il verse dans la fiole un volume d'eau égal à $V_\\mathrm{f}$ au lieu de compléter jusqu'au trait de jauge. Quelle concentration obtient-il réellement, en $\\mathrm{mol\\cdot L^{-1}}$ (volumes supposés additifs) ?",
    donnees: [`$C_1=${texConc(C1)}${UNITE}$`, `Volume prélevé : $V_1=${mLsimple(V1)}$`, `Volume final visé : $V_\\mathrm{f}=${mLsimple(Veau)}$`, `Volume d'eau versé : $V_\\mathrm{eau}=V_\\mathrm{f}=${mLsimple(Veau)}$`],
    saisie: "nombre", nombre: { attendu: reel, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 4,5e-3" },
    erreursTypiques: [{ valeur: vise, tolRel: 0.01, message: "C'est la concentration visée, pas celle obtenue : le volume final est $V_1$ plus le volume d'eau versé." }],
    indices: ["Le volume final réel n'est pas celui de l'eau versée.", "Volume final réel : $V_2=V_1+V_{\\mathrm{eau}}$.", "Utilise ensuite $C_2=\\dfrac{C_1V_1}{V_2}$."],
    correction: `Le volume final réel est $V_1+V_{\\mathrm{eau}}=${mLsimple(V1 + Veau)}$ et non $${mLsimple(Veau)}$. $C_2=\\dfrac{C_1V_1}{V_1+V_{\\mathrm{eau}}}=${texConc(reel)}${UNITE}$ : la solution est un peu plus diluée que prévu (concentration visée : $${texConc(vise)}${UNITE}$).`,
  };
}

export const DEFIS12: DefiGen<E12>[] = [
  { id: "e12-d1", niveau: "decouverte", tirer: defi1 },
  { id: "e12-d2", niveau: "application", tirer: defi2 },
  { id: "e12-d3", niveau: "application", tirer: defi3 },
  { id: "e12-d4", niveau: "application", tirer: defi4 },
  { id: "e12-d5", niveau: "raisonnement", tirer: defi5 },
  { id: "e12-d6", niveau: "raisonnement", tirer: defi6 },
];

export const EXEMPLES12: Array<{ titre: string; etat: Partial<E12> }> = [
  { titre: "Dilution par 10 : 10 mL dans 100 mL", etat: { C1: 0.1, V1: 10, V2: 100 } },
  { titre: "Dilution par 20 : 5 mL dans 100 mL", etat: { C1: 0.1, V1: 5, V2: 100 } },
  { titre: "Dilution par 50 : 5 mL dans 250 mL", etat: { C1: 0.05, V1: 5, V2: 250 } },
  { titre: "Dilution par 100 : 5 mL dans 500 mL", etat: { C1: 0.02, V1: 5, V2: 500 } },
  { titre: "Dilution par 2 : 25 mL dans 50 mL", etat: { C1: 0.01, V1: 25, V2: 50 } },
];
