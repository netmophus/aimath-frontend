/** Contenu pédagogique commun aux expériences 5 (HCl) et 6 (NaOH) : étapes, activités guidées et défis, générés pour le soluté. */
import { EQ_HCL, EQ_NAOH, fr, sci, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, entier, surGrille } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { qcm } from "@/components/labo-solutions-chimie/exp/02/partage";
import { borneLogC, calculCompo, type ECompo } from "./modele";

export interface Textes {
  s: Soluté;
  num: number;
  /** Formules KaTeX sans $. */
  sol: string;
  sp: string;
  mj: string;
  mn: string;
  eq: string;
}
export const textes = (s: Soluté, num: number): Textes =>
  s === "HCl"
    ? { s, num, sol: "\\mathrm{HCl}", sp: "\\mathrm{Cl^-}", mj: "\\mathrm{H_3O^+}", mn: "\\mathrm{OH^-}", eq: EQ_HCL }
    : { s, num, sol: "\\mathrm{NaOH}", sp: "\\mathrm{Na^+}", mj: "\\mathrm{OH^-}", mn: "\\mathrm{H_3O^+}", eq: EQ_NAOH };

const UNITE = "\\mathrm{mol\\cdot L^{-1}}";
const E = (logC: number): ECompo => ({ logC, brut: "" });
const idg = (t: Textes, k: number) => `e${String(t.num).padStart(2, "0")}-g${k}`;
const idd = (t: Textes, k: number) => `e${String(t.num).padStart(2, "0")}-d${k}`;

export function etapesCompo(t: Textes): EtapeComprendre<ECompo>[] {
  const hcl = t.s === "HCl";
  const bilan = `[${t.mj}]=[${t.sp}]+[${t.mn}]`;
  return [
    {
      titre: "1. La solution étudiée",
      quoi: `Tu observes une solution ${hcl ? "d'acide chlorhydrique" : "d'hydroxyde de sodium (soude)"} de concentration $C=10^{-2}\\ ${UNITE}$. Les ions sont dessinés dans le bécher et mesurés par les barres.`,
      pourquoi: hcl
        ? `$\\mathrm{HCl}$ a réagi avec l'eau : $${t.eq}$. Cette réaction totale est admise dans le domaine du programme ; l'animation ne la démontre pas.`
        : `Le solide ionique $\\mathrm{NaOH}$ s'est dissous dans l'eau : $${t.eq}$. Les ions étaient déjà présents dans le solide.`,
      propriete: "Quand la transformation est totale, la quantité de soluté introduite se retrouve entièrement dans les ions formés.",
      resultat: `Trois ions sont à suivre : $${t.sp}$, $${t.mj}$ et $${t.mn}$.`,
      etat: E(-2),
    },
    {
      titre: `2. L'ion ${hcl ? "chlorure" : "sodium"}`,
      quoi: `La barre de $${t.sp}$ donne la concentration apportée : $[${t.sp}]=C=1{,}0\\times10^{-2}\\ ${UNITE}$.`,
      pourquoi: hcl
        ? "Chaque entité $\\mathrm{HCl}$ qui réagit libère un ion $\\mathrm{Cl^-}$ et un seul ; cet ion n'est ni consommé ni formé par une autre réaction."
        : "Chaque unité $\\mathrm{NaOH}$ dissoute libère un ion $\\mathrm{Na^+}$ et un seul ; cet ion n'est ni consommé ni formé par une autre réaction.",
      propriete: `Les coefficients de l'équation valent tous $1$ : $n(${t.sp})=n(${t.sol})$, donc $[${t.sp}]=C$.`,
      resultat: `$[${t.sp}]=C$ : cette relation est exacte dans le modèle du programme.`,
      etat: E(-2),
    },
    {
      titre: `3. L'ion ${hcl ? "hydronium" : "hydroxyde"}, majoritaire`,
      quoi: `La barre de $${t.mj}$ est presque aussi longue que celle de $${t.sp}$ : $[${t.mj}]\\approx C=10^{-2}\\ ${UNITE}$.`,
      pourquoi: hcl
        ? "Chaque entité $\\mathrm{HCl}$ qui réagit forme un ion $\\mathrm{H_3O^+}$ ; l'eau en fournit seulement une très petite quantité de plus."
        : "Chaque unité $\\mathrm{NaOH}$ dissoute libère un ion $\\mathrm{OH^-}$ ; l'eau en fournit seulement une très petite quantité de plus.",
      propriete: `Bilan de charge : $${bilan}$. Comme $[${t.mn}]$ est très inférieure à $C$, on obtient $[${t.mj}]\\approx C$.`,
      resultat: `$[${t.mj}]\\approx 10^{-2}\\ ${UNITE}$.`,
      etat: E(-2),
    },
    {
      titre: "4. L'ion minoritaire n'est pas absent",
      quoi: `La barre hachurée de $${t.mn}$ est bien plus courte, mais elle existe : $[${t.mn}]\\approx K_e/C=10^{-14}/10^{-2}=10^{-12}\\ ${UNITE}$.`,
      pourquoi: "L'eau contient toujours des ions hydronium et hydroxyde ; leur produit reste égal à $K_e$ ($10^{-14}$ à $25\\ ^\\circ\\mathrm{C}$). Quand l'un est abondant, l'autre est très peu abondant, sans jamais disparaître.",
      propriete: "Produit ionique de l'eau : $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=K_e$ ($K_e$ sans unité).",
      resultat: `$[${t.mn}]\\approx10^{-12}\\ ${UNITE}$ : très faible, mais non nulle.`,
      etat: E(-2),
    },
    {
      titre: "5. Le bilan de charge",
      quoi: `Les charges positives et les charges négatives s'équilibrent : $${bilan}$.`,
      pourquoi: "Une solution ne porte aucune charge électrique globale : les ions positifs compensent exactement les ions négatifs.",
      propriete: "Électroneutralité : somme des charges positives $=$ somme des charges négatives. Elle ne dit rien de l'acidité : une solution acide ou basique est électriquement neutre.",
      resultat: "Le tableau de bilan affiche deux sommes égales (à la précision du calcul).",
      etat: E(-2),
    },
    {
      titre: "6. Diluer la solution",
      quoi: `Pour $C=10^{-4}\\ ${UNITE}$, $[${t.sp}]$ et $[${t.mj}]$ sont $100$ fois plus petites ; $[${t.mn}]\\approx10^{-10}\\ ${UNITE}$.`,
      pourquoi: "Le même nombre d'ions se répartit dans plus d'eau. L'ion minoritaire, lié aux autres par $K_e$, devient plus abondant quand $C$ diminue.",
      propriete: `$[${t.mn}]\\approx K_e/C$ : inversement proportionnelle à $C$.`,
      resultat: `$[${t.mn}]$ passe de $10^{-12}$ à $10^{-10}\\ ${UNITE}$ : elle est multipliée par $100$.`,
      etat: E(-4),
    },
    {
      titre: "7. Programme et bilan de référence",
      quoi: `Pour $C=10^{-6}\\ ${UNITE}$ (limite basse du domaine), $[${t.mj}]$ vaut $1{,}00\\times10^{-6}$ avec la relation du programme et $1{,}01\\times10^{-6}$ avec le bilan de référence.`,
      pourquoi: `La relation du programme néglige $[${t.mn}]$ devant $C$ ; le bilan de référence le garde. À cette concentration, l'écart atteint environ $1\\ \\%$. Tu n'as pas à refaire ce calcul : c'est une comparaison entre deux modèles idéaux.`,
      propriete: "Les relations du programme sont des approximations valables pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; le bilan de référence reste lui-même un modèle idéal (solution diluée).",
      resultat: "L'écart sur le $\\mathrm{pH}$ est de l'ordre de $0{,}004$ unité : les deux modèles concordent à cette précision.",
      etat: E(-6),
    },
    {
      titre: "8. Le pH",
      quoi: hcl
        ? `Pour $C=10^{-3}\\ ${UNITE}$, $[\\mathrm{H_3O^+}]\\approx C$ donne $\\mathrm{pH}\\approx-\\log C=3$.`
        : `Pour $C=10^{-3}\\ ${UNITE}$, $[\\mathrm{H_3O^+}]\\approx K_e/C=10^{-11}\\ ${UNITE}$ donne $\\mathrm{pH}\\approx14+\\log C=11$.`,
      pourquoi: "Le $\\mathrm{pH}$ se calcule avec la concentration en ions hydronium : $\\mathrm{pH}=-\\log[\\mathrm{H_3O^+}]$.",
      propriete: hcl ? "Pour $\\mathrm{HCl}$ : $\\mathrm{pH}\\approx-\\log C$." : "Pour $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$ : $\\mathrm{pH}\\approx14+\\log C$.",
      resultat: hcl ? "Solution acide : $\\mathrm{pH}=3$, inférieur à $7$." : "Solution basique : $\\mathrm{pH}=11$, supérieur à $7$.",
      etat: E(-3),
    },
  ];
}

const nom = (t: Textes) => (t.s === "HCl" ? "la solution de $\\mathrm{HCl}$" : "la solution de $\\mathrm{NaOH}$");

export function guideesCompo(t: Textes): ActiviteGuidee<ECompo>[] {
  const obs = (e: ECompo) => {
    const d = calculCompo(t.s, e.logC);
    return `C = ${sci(d.C)} mol·L⁻¹ ; ${"[" + (t.s === "HCl" ? "Cl⁻" : "Na⁺") + "]"} = ${sci(d.ions[0].reference)} ; [${t.s === "HCl" ? "H₃O⁺" : "OH⁻"}] = ${sci(d.ions[1].reference)} ; [${t.s === "HCl" ? "OH⁻" : "H₃O⁺"}] = ${sci(d.ions[2].reference)} mol·L⁻¹.`;
  };
  return [
    {
      id: idg(t, 1),
      titre: "L'ion minoritaire existe-t-il ?",
      situation: `Tu étudies ${nom(t)} sur écran. Les ions les plus nombreux dominent le dessin, mais un autre ion est présent.`,
      depart: E(-2),
      manipulation: "Place la concentration sur $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ (curseur ou bouton), puis lis la barre hachurée.",
      manipulee: (e) => Math.abs(e.logC + 3) < 0.03,
      prediction: {
        question: `Pour $C=10^{-3}\\ ${UNITE}$, quelle est la concentration de l'ion minoritaire $${t.mn}$ ?`,
        choix: [`$1{,}0\\times10^{-11}\\ ${UNITE}$`, `$1{,}0\\times10^{-3}\\ ${UNITE}$`, "$0$ : cet ion est absent", `$1{,}0\\times10^{-14}\\ ${UNITE}$`],
        bonne: 0,
      },
      observation: obs,
      verification: "Compare la valeur lue dans le tableau avec ta prédiction, puis repère la barre hachurée : elle est courte mais elle existe.",
      explication: `$[${t.mn}]\\approx K_e/C=10^{-14}/10^{-3}=10^{-11}\\ ${UNITE}$. Le produit des concentrations des ions hydronium et hydroxyde reste égal à $K_e$.`,
      conclusion: `L'ion minoritaire $${t.mn}$ est très peu abondant, jamais absent.`,
    },
    {
      id: idg(t, 2),
      titre: "Multiplier la concentration par 10",
      situation: `${nom(t).replace(/^la/, "La")} est préparée à $C=10^{-3}\\ ${UNITE}$.`,
      depart: E(-3),
      manipulation: "Multiplie la concentration par $10$ : place $C$ sur $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$.",
      manipulee: (e) => Math.abs(e.logC + 2) < 0.03,
      prediction: {
        question: `Quand $C$ est multipliée par $10$, que devient la concentration de l'ion minoritaire $${t.mn}$ ?`,
        choix: ["Elle est multipliée par $10$", "Elle est divisée par $10$", "Elle ne change pas"],
        bonne: 1,
      },
      observation: obs,
      verification: "Lis la ligne de l'ion minoritaire avant et après le changement : par quel facteur a-t-elle varié ?",
      explication: `$[${t.mn}]\\approx K_e/C$ : quand $C$ est multipliée par $10$, le quotient est divisé par $10$ ($10^{-11}\\longrightarrow10^{-12}\\ ${UNITE}$).`,
      conclusion: `$[${t.mn}]$ varie en sens inverse de $C$.`,
    },
    {
      id: idg(t, 3),
      titre: "Programme ou bilan de référence ?",
      situation: "À faible concentration, les ions fournis par l'eau comptent davantage devant ceux du soluté. Tu compares ici deux modèles idéaux du même système : tu n'as rien à calculer toi-même, c'est le simulateur qui affiche les deux colonnes.",
      depart: E(-4),
      manipulation: "Place $C$ sur $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ et compare, pour l'ion majoritaire formé, les colonnes « Programme » et « Référence ».",
      manipulee: (e) => Math.abs(e.logC + 6) < 0.03,
      prediction: {
        question: `Pour $C=10^{-6}\\ ${UNITE}$, de combien la valeur de $[${t.mj}]$ de la colonne « Référence » s'écarte-t-elle de celle du programme ?`,
        choix: ["D'environ $1\\ \\%$", "De $0\\ \\%$ : les deux colonnes sont identiques", "D'environ $50\\ \\%$"],
        bonne: 0,
      },
      observation: (e) => {
        const d = calculCompo(t.s, e.logC);
        const ecart = (d.ions[1].reference / d.ions[1].programme - 1) * 100;
        return `Programme : ${sci(d.ions[1].programme, 3)} ; référence : ${sci(d.ions[1].reference, 3)} mol·L⁻¹ ; écart relatif : ${fr(ecart, 2)} %.`;
      },
      verification: "Lis l'écart relatif affiché dans l'observation (il compare les deux colonnes) et compare-le à ta prédiction.",
      explication: `Le programme prend $[${t.mj}]\\approx C$ et néglige $[${t.mn}]$ ; le bilan de référence écrit $[${t.mj}]=C+[${t.mn}]$ avec $[${t.mj}][${t.mn}]=K_e$. À $10^{-6}\\ ${UNITE}$, $[${t.mn}]$ vaut presque $10^{-8}$, soit $1\\ \\%$ de $C$. Tu n'as pas à résoudre ce bilan toi-même : retiens seulement que les deux modèles idéaux concordent à environ $1\\ \\%$ près.`,
      conclusion: "Les relations du programme sont de bonnes approximations dans le domaine étudié ; le bilan de référence est plus complet mais reste un modèle idéal.",
    },
  ];
}

// --- Défis -------------------------------------------------------------------------------------------------------------

const dist = (t: Textes) => (t.s === "HCl" ? "l'acide chlorhydrique" : "la solution de soude");

export function defisCompo(t: Textes): DefiGen<ECompo>[] {
  const hcl = t.s === "HCl";
  const questions = [
    { q: `Quel est l'ion minoritaire dans ${dist(t)} ?`, bonne: `$${t.mn}$`, fausses: [`$${t.mj}$`, `$${t.sp}$`, hcl ? "$\\mathrm{Na^+}$" : "$\\mathrm{Cl^-}$"] },
    { q: `Que vaut $[${t.sp}]$ dans une solution de concentration $C$ en ${hcl ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"} ?`, bonne: "$C$", fausses: ["$K_e/C$", "$C+K_e$", "$0$"] },
    { q: `L'ion minoritaire $${t.mn}$ est-il présent dans la solution ?`, bonne: "Oui : sa concentration est très faible mais jamais nulle", fausses: ["Non : il a totalement disparu", "Oui, avec la même concentration que l'ion majoritaire", "Seulement si $C$ dépasse $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$"] },
    { q: `Quelle relation donne $[${t.mn}]$ en fonction de $C$ ?`, bonne: "$[" + t.mn + "]\\approx K_e/C$", fausses: [`$[${t.mn}]\\approx C$`, `$[${t.mn}]\\approx C\\times K_e$`, `$[${t.mn}]\\approx\\log C$`] },
  ];
  const d1: DefiGen<ECompo> = {
    id: idd(t, 1), niveau: "decouverte",
    tirer: (r) => {
      const q = choisir(r, questions);
      return {
        id: idd(t, 1), niveau: "decouverte", titre: "Lire la composition ionique",
        consigne: q.q,
        donnees: ["Aide-toi des barres et du tableau de l'expérience."],
        saisie: "choix", choix: qcm(r, q.bonne, q.fausses),
        indices: ["Repère les barres pleines (majoritaires) et la barre hachurée (minoritaire).", `Rappelle-toi l'équation : $${t.eq}$.`],
        correction: `Réponse : ${q.bonne}.\nÉquation de la transformation : $${t.eq}$. Le bilan de charge s'écrit $[${t.mj}]=[${t.sp}]+[${t.mn}]$ et $[${t.mj}][${t.mn}]=K_e$.`,
      };
    },
  };
  const d2: DefiGen<ECompo> = {
    id: idd(t, 2), niveau: "application",
    tirer: (r) => {
      const m = choisir(r, [1, 2, 2.5, 4, 5, 8]);
      const k = entier(r, 2, 5);
      const C = m * 10 ** -k;
      const attendu = 1e-14 / C;
      const ctex = `${String(m).replace(".", "{,}")}\\times10^{-${k}}`;
      return {
        id: idd(t, 2), niveau: "application", titre: "Concentration de l'ion minoritaire",
        consigne: `Calcule la concentration de l'ion minoritaire $${t.mn}$ à $25\\ ^\\circ\\mathrm{C}$.`,
        donnees: [`${hcl ? "Solution de $\\mathrm{HCl}$" : "Solution de $\\mathrm{NaOH}$"} : $C=${ctex}\\ ${UNITE}$.`, "$K_e=10^{-14}$ à $25\\ ^\\circ\\mathrm{C}$."],
        saisie: "nombre", nombre: { attendu, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 2,5e-12" },
        erreursTypiques: [{ valeur: C, tolRel: 0.02, message: `Tu as donné la concentration du soluté : l'ion minoritaire vérifie $[${t.mn}]\\approx K_e/C$.` }],
        indices: ["L'ion minoritaire est lié à l'ion majoritaire par le produit ionique $K_e$.", `Utilise $[${t.mn}]\\approx K_e/C$.`, "Attention à la puissance de 10 : divise $10^{-14}$ par $C$."],
        correction: `$[${t.mn}]\\approx K_e/C=10^{-14}/(${ctex})=${texSci(attendu, 3)}\\ ${UNITE}$.`,
      };
    },
  };
  const d3: DefiGen<ECompo> = {
    id: idd(t, 3), niveau: "application",
    tirer: (r) => {
      const p = hcl ? surGrille(r, 2, 5, 0.1) : surGrille(r, 9, 12, 0.1);
      const attendu = hcl ? 10 ** (p - 14) : 10 ** -p;
      const pt = fr(p, 1).replace(",", "{,}");
      return {
        id: idd(t, 3), niveau: "application", titre: "De la valeur du pH à l'ion minoritaire",
        consigne: `Détermine la concentration de l'ion minoritaire $${t.mn}$ de cette solution à $25\\ ^\\circ\\mathrm{C}$.`,
        donnees: [`Solution ${hcl ? "de $\\mathrm{HCl}$" : "de $\\mathrm{NaOH}$"} : $\\mathrm{pH}=${pt}$.`, "$K_e=10^{-14}$ à $25\\ ^\\circ\\mathrm{C}$."],
        saisie: "nombre", nombre: { attendu, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-10" },
        erreursTypiques: hcl ? [{ valeur: 10 ** -p, tolRel: 0.03, message: "Tu as calculé $[\\mathrm{H_3O^+}]$ ; demande-toi quel ion est minoritaire." }] : [{ valeur: 10 ** (p - 14), tolRel: 0.03, message: "Tu as calculé $[\\mathrm{OH^-}]$ ; demande-toi quel ion est minoritaire." }],
        indices: ["Quel ion le $\\mathrm{pH}$ mesure-t-il ?", "Le $\\mathrm{pH}$ donne la concentration des ions hydronium : $[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}$.", hcl ? "Le produit $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ vaut $K_e=10^{-14}$ : divise $10^{-14}$ par $[\\mathrm{H_3O^+}]$ pour obtenir l'ion minoritaire." : "Compare l'ion que le $\\mathrm{pH}$ mesure avec l'ion minoritaire de la soude : est-ce le même ?"],
        correction: hcl
          ? `$[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}=10^{-${pt}}$, puis $[\\mathrm{OH^-}]=K_e/[\\mathrm{H_3O^+}]=10^{-14}/10^{-${pt}}\\approx${texSci(attendu, 3)}\\ ${UNITE}$.`
          : `Pour la soude, l'ion minoritaire est $\\mathrm{H_3O^+}$ : $[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}=10^{-${pt}}\\approx${texSci(attendu, 3)}\\ ${UNITE}$.`,
      };
    },
  };
  const d4: DefiGen<ECompo> = {
    id: idd(t, 4), niveau: "raisonnement",
    tirer: (r) => {
      const k = entier(r, 2, 5);
      const attendu = 10 ** (14 - 2 * k);
      return {
        id: idd(t, 4), niveau: "raisonnement", titre: "Combien de fois plus abondant ?",
        consigne: `Calcule le rapport $[${t.mj}]/[${t.mn}]$ (nombre sans unité) avec les relations du programme.`,
        donnees: [`${hcl ? "Solution de $\\mathrm{HCl}$" : "Solution de $\\mathrm{NaOH}$"} : $C=10^{-${k}}\\ ${UNITE}$.`, "$K_e=10^{-14}$ à $25\\ ^\\circ\\mathrm{C}$."],
        saisie: "nombre", nombre: { attendu, tolRel: 0.03, invite: "Ex. 1e8" },
        erreursTypiques: [{ valeur: 10 ** (14 - k), tolRel: 0.03, message: "Tu n'as compté $C$ qu'une fois : $C$ intervient au numérateur et par $K_e/C$ au dénominateur." }],
        indices: [`Quelle relation donne chacune des deux concentrations en fonction de $C$ ?`, `Les relations du programme sont $[${t.mj}]\\approx C$ et $[${t.mn}]\\approx K_e/C$ ; écris le quotient.`, `Le quotient vaut $C\\div(K_e/C)=C^2/K_e$ ; calcule-le avec $C=10^{-${k}}$ et $K_e=10^{-14}$.`],
        correction: `$[${t.mj}]/[${t.mn}]\\approx C\\div(K_e/C)=C^2/K_e=10^{-${2 * k}}/10^{-14}=10^{${14 - 2 * k}}$.\nL'ion majoritaire est $10^{${14 - 2 * k}}$ fois plus abondant, et pourtant l'ion minoritaire n'est pas nul.`,
      };
    },
  };
  const d5: DefiGen<ECompo> = {
    id: idd(t, 5), niveau: "raisonnement",
    tirer: (r) => {
      const j = entier(r, 9, 12);
      const cible = j - 14;
      return {
        id: idd(t, 5), niveau: "raisonnement", titre: "Régler C pour viser l'ion minoritaire",
        consigne: `Règle la concentration $C$ pour que l'ion minoritaire $${t.mn}$ ait une concentration égale à $10^{-${j}}\\ ${UNITE}$.`,
        donnees: [`${hcl ? "Solution de $\\mathrm{HCl}$" : "Solution de $\\mathrm{NaOH}$"} à $25\\ ^\\circ\\mathrm{C}$ ; $K_e=10^{-14}$.`, "Dans ce défi, la concentration de l'ion minoritaire n'est pas affichée : calcule d'abord la valeur de $C$ à viser, puis règle le curseur ou les boutons."],
        saisie: "etat",
        etat: { cible: (e) => Math.abs(borneLogC(e.logC) - cible) <= 0.06, depart: E(cible === -2 ? -5 : -2), consigneCommande: "Calcule $C$, puis règle-la avec le curseur ou les boutons : la valeur de l'ion minoritaire reste masquée." },
        indices: [`Quelle relation lie la concentration de l'ion minoritaire $${t.mn}$ à $C$ ?`, `Cette relation est $[${t.mn}]\\approx K_e/C$ : isole $C$.`, `$C=K_e/[${t.mn}]=10^{-14}/10^{-${j}}$.`],
        correction: `$C=K_e/[${t.mn}]=10^{-14}/10^{-${j}}=10^{${cible}}\\ ${UNITE}$.\nRègle le curseur sur l'exposant $${cible}$.`,
      };
    },
  };
  const affirmations = [
    { texte: "L'ion minoritaire est totalement absent de la solution.", vraie: false, ex: "Sa concentration vaut $K_e/C$ : très petite, jamais nulle." },
    { texte: hcl ? "Une solution d'acide chlorhydrique est acide, donc elle n'est pas électriquement neutre." : "Une solution de soude est basique, donc elle n'est pas électriquement neutre.", vraie: false, ex: "L'électroneutralité (charges positives $=$ charges négatives) ne dépend pas de l'acidité : toute solution est électriquement neutre." },
    { texte: "Quand on multiplie $C$ par $10$, la concentration de l'ion minoritaire est divisée par $10$.", vraie: true, ex: "$[\\text{ion minoritaire}]\\approx K_e/C$ varie en sens inverse de $C$." },
    { texte: `Dans cette solution, $[${t.sp}]=C$.`, vraie: true, ex: `Chaque entité de soluté libère un seul ion $${t.sp}$.` },
    { texte: `Le bilan de charge s'écrit $[${t.mj}]=[${t.sp}]+[${t.mn}]$.`, vraie: true, ex: "Les charges positives et négatives s'équilibrent ; tous les ions portent une charge $+1$ ou $-1$." },
    { texte: "Plus la solution est diluée, plus la relation $[\\text{ion majoritaire}]\\approx C$ devient précise.", vraie: false, ex: "C'est l'inverse : à très faible concentration (vers $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ et en dessous), l'ion fourni par l'eau compte devant $C$ et l'approximation se dégrade." },
  ];
  const d6: DefiGen<ECompo> = {
    id: idd(t, 6), niveau: "raisonnement",
    tirer: (r) => {
      const a = choisir(r, affirmations);
      return {
        id: idd(t, 6), niveau: "raisonnement", titre: "Juger une affirmation",
        consigne: "Cette affirmation sur la composition ionique est-elle vraie ou fausse ?",
        donnees: [`« ${a.texte} »`],
        saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
        indices: ["Relis le tableau des concentrations et le bilan de charge.", `Rappelle-toi $[${t.mn}]\\approx K_e/C$ et $[${t.sp}]=C$.`],
        correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.ex}`,
      };
    },
  };
  return [d1, d2, d3, d4, d5, d6];
}
