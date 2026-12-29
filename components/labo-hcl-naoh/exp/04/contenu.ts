/** Contenu pédagogique de l'expérience 4 : force chimique et concentration. */
import { fr, phProgramme, sci, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { qcm } from "@/components/labo-solutions-chimie/exp/02/partage";
import { solutionForte, type E4 } from "./modele";

const U = "\\mathrm{mol\\cdot L^{-1}}";
const sol = (s: Soluté) => (s === "HCl" ? "\\mathrm{HCl}" : "\\mathrm{NaOH}");
const maj = (s: Soluté) => (s === "HCl" ? "\\mathrm{H_3O^+}" : "\\mathrm{OH^-}");

export const ETAPES_4: EtapeComprendre<E4>[] = [
  {
    titre: "1. Deux solutions du même acide fort",
    quoi: `La solution A a pour concentration $C_A=10^{-1}\\ ${U}$ et la solution B $C_B=10^{-3}\\ ${U}$ : c'est le même soluté, $\\mathrm{HCl}$, à deux concentrations.`,
    pourquoi: "A contient $100$ fois plus de soluté par litre que B. La concentration mesure cette quantité par litre ; elle ne décrit pas la nature du soluté.",
    propriete: "Concentration : $C=n/V$ (quantité de soluté par litre de solution).",
    resultat: "Les deux solutions ne diffèrent que par $C$.",
    etat: { s: "HCl", lA: -1, lB: -3 },
  },
  {
    titre: "2. Les populations d'ions",
    quoi: "Le dessin de A montre plus de paires d'ions que celui de B. Dans chaque bécher, un ion minoritaire est aussi dessiné.",
    pourquoi: "Plus de soluté par litre donne plus d'ions par litre. Le nombre de particules dessinées reste un schéma, pas le nombre réel.",
    propriete: "Dans un acide fort comme $\\mathrm{HCl}$, chaque entité de soluté forme un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{Cl^-}$.",
    resultat: "Même nature des ions dans A et B ; seul leur nombre par litre change.",
    etat: { s: "HCl", lA: -1, lB: -3 },
  },
  {
    titre: "3. Le pH de chaque solution",
    quoi: "Le tableau donne $\\mathrm{pH}=1$ pour A et $\\mathrm{pH}=3$ pour B.",
    pourquoi: "$[\\mathrm{H_3O^+}]\\approx C$ : A a $100$ fois plus d'ions hydronium par litre que B.",
    propriete: "Pour l'acide chlorhydrique : $\\mathrm{pH}\\approx-\\log C$.",
    resultat: "$\\mathrm{pH}_A=-\\log10^{-1}=1$ et $\\mathrm{pH}_B=-\\log10^{-3}=3$.",
    etat: { s: "HCl", lA: -1, lB: -3 },
  },
  {
    titre: "4. Le caractère fort",
    quoi: "Dans A comme dans B, le rapport $[\\mathrm{H_3O^+}]/C$ vaut $1$ : tout le soluté a réagi avec l'eau.",
    pourquoi: "$\\mathrm{HCl}$ cède son proton à l'eau : $\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl^-}$. Cette réaction totale est admise dans le domaine du programme ; l'écran ne la démontre pas.",
    propriete: "Un acide fort réagit totalement avec l'eau, quelle que soit la concentration dans le domaine du programme.",
    resultat: "La force du soluté ne dépend pas de la concentration.",
    etat: { s: "HCl", lA: -1, lB: -3 },
  },
  {
    titre: "5. La dilution ne change pas la force",
    quoi: "B est obtenue en diluant $100$ fois A : on ajoute de l'eau, on ne change pas de soluté.",
    pourquoi: "Les ions sont répartis dans un volume $100$ fois plus grand : $C$ est divisée par $100$, et $[\\mathrm{H_3O^+}]\\approx C$ aussi.",
    propriete: "$\\mathrm{pH}_B\\approx\\mathrm{pH}_A+\\log F$ pour $\\mathrm{HCl}$ dilué $F$ fois.",
    resultat: "$\\mathrm{pH}_B=1+\\log100=3$ ; la réaction avec l'eau reste totale ($[\\mathrm{H_3O^+}]/C=1$).",
    etat: { s: "HCl", lA: -1, lB: -3 },
  },
  {
    titre: "6. Même constat pour la soude",
    quoi: "Avec $\\mathrm{NaOH}$ à $10^{-1}$ et $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, on lit $\\mathrm{pH}=13$ et $\\mathrm{pH}=11$ ; le rapport $[\\mathrm{OH^-}]/C$ vaut $1$ dans les deux.",
    pourquoi: "Le solide ionique $\\mathrm{NaOH}$ se dissout en libérant ses ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ : $\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}$ ; cela ne dépend pas de $C$ dans le domaine du programme.",
    propriete: "Pour la soude à $25\\ ^\\circ\\mathrm{C}$ : $\\mathrm{pH}\\approx14+\\log C$ ($\\mathrm{p}K_e=14$).",
    resultat: "$14+\\log10^{-1}=13$ et $14+\\log10^{-3}=11$ : une base forte reste forte quand on la dilue.",
    etat: { s: "NaOH", lA: -1, lB: -3 },
  },
  {
    titre: "7. Fort ne veut pas dire concentré",
    quoi: "Avec $\\mathrm{HCl}$ à $10^{-2}$ et $10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$ (pH $2$ et $5$), la solution la plus diluée reste une solution d'acide fort.",
    pourquoi: "La force décrit ce que le soluté fait avec l'eau (réaction totale) ; la concentration dit combien de soluté il y a par litre.",
    propriete: "Les deux grandeurs sont indépendantes : on peut avoir un soluté fort en solution concentrée ou diluée.",
    resultat: "Dilue autant que tu veux dans le domaine étudié : le soluté n'est pas devenu moins fort ; son $\\mathrm{pH}$ s'est rapproché de $7$ parce que $C$ a diminué.",
    etat: { s: "HCl", lA: -2, lB: -5 },
  },
];

const lecture = (s: Soluté, e: E4) => {
  const a = solutionForte(s, e.lA);
  const b = solutionForte(s, e.lB);
  return { a, b };
};

export const GUIDEES_4: ActiviteGuidee<E4>[] = [
  {
    id: "e04-g1",
    titre: "Diluer un acide fort",
    situation: "Tu disposes d'une solution d'acide chlorhydrique A. Tu en prépares une solution B en la diluant avec de l'eau.",
    depart: { s: "HCl", lA: -1, lB: -1 },
    manipulation: "Clique sur « B : A diluée 10 fois », puis compare les colonnes A et B du tableau.",
    manipulee: (e) => e.s === "HCl" && Math.abs(e.lA - e.lB - 1) < 0.03,
    prediction: {
      question: "Après une dilution par $10$, le rapport $[\\mathrm{H_3O^+}]/C$ de la solution B, comparé à celui de A, est :",
      choix: ["identique : la réaction avec l'eau reste totale", "plus petit : $\\mathrm{HCl}$ ne réagit plus totalement", "plus grand"],
      bonne: 0,
    },
    observation: (e) => {
      const { a, b } = lecture(e.s, e);
      return `A : C = ${sci(a.C)} mol·L⁻¹, pH = ${fr(a.pH, 2)}, rapport = ${fr(a.rapportMajoC, 2)}. B : C = ${sci(b.C)} mol·L⁻¹, pH = ${fr(b.pH, 2)}, rapport = ${fr(b.rapportMajoC, 2)}.`;
    },
    verification: "Compare le rapport de la colonne B avec celui de la colonne A, puis avec ta prédiction.",
    explication: "L'eau ajoutée répartit les ions dans un volume plus grand : $C$ et $[\\mathrm{H_3O^+}]$ sont divisées par $10$ ensemble, donc leur rapport reste égal à $1$. Le $\\mathrm{pH}$ augmente de $\\log10=1$.",
    conclusion: "La dilution change la concentration, pas le caractère fort de l'acide.",
  },
  {
    id: "e04-g2",
    titre: "Deux concentrations, un même acide",
    situation: "A et B sont deux solutions de $\\mathrm{HCl}$ de même concentration $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: { s: "HCl", lA: -2, lB: -2 },
    manipulation: "Règle la concentration de B sur $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ sans toucher à A.",
    manipulee: (e) => e.s === "HCl" && Math.abs(e.lB + 4) < 0.03 && Math.abs(e.lA + 2) < 0.03,
    prediction: { question: "Par rapport au $\\mathrm{pH}$ de A, le $\\mathrm{pH}$ de B est :", choix: ["plus grand de $2$ unités", "plus petit de $2$ unités", "identique"], bonne: 0 },
    observation: (e) => {
      const { a, b } = lecture(e.s, e);
      return `pH de A = ${fr(a.pH, 2)} ; pH de B = ${fr(b.pH, 2)} ; différence = ${fr(b.pH - a.pH, 2)}.`;
    },
    verification: "Calcule la différence des deux $\\mathrm{pH}$ lus et compare-la à ta prédiction.",
    explication: "$C_B$ est $100$ fois plus petite que $C_A$ : $\\mathrm{pH}_B-\\mathrm{pH}_A=-\\log C_B+\\log C_A=\\log100=2$.",
    conclusion: "Pour $\\mathrm{HCl}$, diviser $C$ par $100$ ajoute $2$ unités au $\\mathrm{pH}$ ; le soluté reste un acide fort.",
  },
  {
    id: "e04-g3",
    titre: "La même idée avec une base forte",
    situation: "Deux solutions de soude A et B ont la même concentration $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ ($25\\ ^\\circ\\mathrm{C}$).",
    depart: { s: "NaOH", lA: -2, lB: -2 },
    manipulation: "Garde la soude et règle la concentration de B sur $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => e.s === "NaOH" && Math.abs(e.lB + 4) < 0.03 && Math.abs(e.lA + 2) < 0.03,
    prediction: { question: "Par rapport au $\\mathrm{pH}$ de A, le $\\mathrm{pH}$ de B est :", choix: ["plus grand de $2$ unités", "plus petit de $2$ unités", "identique"], bonne: 1 },
    observation: (e) => {
      const { a, b } = lecture(e.s, e);
      return `pH de A = ${fr(a.pH, 2)} ; pH de B = ${fr(b.pH, 2)} ; [OH⁻]/C : A = ${fr(a.rapportMajoC, 2)}, B = ${fr(b.rapportMajoC, 2)}.`;
    },
    verification: "Compare le sens de variation du $\\mathrm{pH}$ avec celui observé pour $\\mathrm{HCl}$.",
    explication: "$\\mathrm{pH}\\approx14+\\log C$ : quand $C$ est divisée par $100$, le $\\mathrm{pH}$ diminue de $2$. La soude diluée reste une solution basique ($\\mathrm{pH}=10$), qui se rapproche de $7$ sans jamais le dépasser par simple dilution à l'eau pure.",
    conclusion: "Pour une base forte, diluer fait baisser le $\\mathrm{pH}$ ; la force du soluté ne change pas.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

const fTex = (x: number, d = 2) => fr(x, d).replace(",", "{,}");
const ctex = (m: number, k: number) => `${String(m).replace(".", "{,}")}\\times10^{-${k}}`;
const nomSol = (s: Soluté) => (s === "HCl" ? "acide chlorhydrique" : "soude");

const d1: DefiGen<E4> = {
  id: "e04-d1", niveau: "decouverte",
  tirer: (r) => {
    const s: Soluté = choisir(r, ["HCl", "NaOH"] as const);
    const S = sol(s);
    const q = choisir(r, [
      { q: `On dilue une solution de $${S}$ avec de l'eau. Qu'est-ce qui change pour le soluté ?`, bonne: "Sa concentration, donc le $\\mathrm{pH}$ ; pas son caractère fort", fausses: ["Il devient moins fort", "Il se transforme en son contraire", "Rien ne change, pas même le $\\mathrm{pH}$"] },
      { q: `Deux solutions de $${S}$ ont pour concentrations $10^{-1}$ et $10^{-4}\\ ${U}$. Laquelle contient le soluté le plus fort ?`, bonne: "Aucune : c'est le même soluté fort dans les deux", fausses: ["La plus concentrée", "La plus diluée", "Celle qui a le $\\mathrm{pH}$ le plus proche de $7$"] },
      { q: `Dans une solution de $${S}$ de concentration $C$, que vaut le rapport $[${maj(s)}]/C$ ?`, bonne: "$1$", fausses: ["$0$", "$10^{-14}$", "$C$"] },
      { q: `Pourquoi le rapport $[${maj(s)}]/C$ ne change-t-il pas quand on dilue ?`, bonne: "Le soluté est entièrement transformé en ions avant comme après la dilution", fausses: ["Parce que l'eau ajoutée apporte les ions manquants", "Parce que la concentration ne change pas", "Parce que le $\\mathrm{pH}$ ne change pas"] },
    ]);
    return {
      id: "e04-d1", niveau: "decouverte", titre: "Force et concentration",
      consigne: q.q,
      donnees: [`Solution étudiée : $${S}$ (${nomSol(s)}).`],
      saisie: "choix", choix: qcm(r, q.bonne, q.fausses),
      indices: ["Compare les deux colonnes A et B du tableau.", "Regarde la ligne du rapport $[\\text{ion majoritaire}]/C$."],
      correction: `Réponse : ${q.bonne}.\nLa force du soluté (réaction totale avec l'eau, ou dissolution complète en ions) est indépendante de la concentration dans le domaine du programme.`,
    };
  },
};

const d2: DefiGen<E4> = {
  id: "e04-d2", niveau: "application",
  tirer: (r) => {
    const s: Soluté = choisir(r, ["HCl", "NaOH"] as const);
    const m = choisir(r, [1, 2, 2.5, 4, 5, 8]);
    const k = entier(r, 1, 5);
    const C = m * 10 ** -k;
    const pH = phProgramme(s, C);
    return {
      id: "e04-d2", niveau: "application", titre: "pH d'une solution forte",
      consigne: `Calcule le $\\mathrm{pH}$ de cette solution à $25\\ ^\\circ\\mathrm{C}$.`,
      donnees: [`Solution de $${sol(s)}$ : $C=${ctex(m, k)}\\ ${U}$.`],
      saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03, invite: "Ex. 2,6" },
      erreursTypiques: [{ valeur: 14 - pH, tolAbs: 0.03, message: s === "HCl" ? "Pour $\\mathrm{HCl}$, le $\\mathrm{pH}$ vaut $-\\log C$ ; tu as utilisé la relation de la soude." : "Pour $\\mathrm{NaOH}$, le $\\mathrm{pH}$ vaut $14+\\log C$ ; tu as utilisé la relation de l'acide." }],
      indices: [s === "HCl" ? "Pour l'acide chlorhydrique, $[\\mathrm{H_3O^+}]\\approx C$." : "Pour la soude, $[\\mathrm{OH^-}]\\approx C$ et $[\\mathrm{H_3O^+}]=K_e/C$.", s === "HCl" ? "Utilise $\\mathrm{pH}\\approx-\\log C$." : "Utilise $\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$.", "Calcule $\\log C$ avec ta calculatrice (le logarithme décimal d'un nombre inférieur à $1$ est négatif)."],
      correction: s === "HCl" ? `$\\mathrm{pH}\\approx-\\log(${ctex(m, k)})=${fTex(pH, 2)}$.` : `$\\mathrm{pH}\\approx14+\\log(${ctex(m, k)})=14+(${fTex(Math.log10(C), 2)})=${fTex(pH, 2)}$.`,
    };
  },
};

const d3: DefiGen<E4> = {
  id: "e04-d3", niveau: "application",
  tirer: (r) => {
    const s: Soluté = choisir(r, ["HCl", "NaOH"] as const);
    const m = choisir(r, [1, 2, 5]);
    const k = entier(r, 1, 3);
    const F = choisir(r, [2, 5, 10, 20, 50, 100]);
    const C1 = m * 10 ** -k;
    const pH1 = phProgramme(s, C1);
    const pH2 = phProgramme(s, C1 / F);
    return {
      id: "e04-d3", niveau: "application", titre: "pH après dilution",
      consigne: `On dilue ${F} fois cette solution avec de l'eau. Calcule le $\\mathrm{pH}$ de la solution diluée à $25\\ ^\\circ\\mathrm{C}$.`,
      donnees: [`Solution de $${sol(s)}$ : $C=${ctex(m, k)}\\ ${U}$.`, `Facteur de dilution : $F=${F}$.`],
      saisie: "nombre", nombre: { attendu: pH2, tolAbs: 0.03, invite: "Ex. 3,4" },
      erreursTypiques: [{ valeur: pH1, tolAbs: 0.03, message: "Tu as redonné le $\\mathrm{pH}$ avant dilution : la concentration a changé, donc le $\\mathrm{pH}$ aussi." }, { valeur: 2 * pH1 - pH2, tolAbs: 0.03, message: s === "HCl" ? "Le $\\mathrm{pH}$ de l'acide augmente quand on dilue." : "Le $\\mathrm{pH}$ de la base diminue quand on dilue." }],
      indices: ["Commence par la nouvelle concentration : $C'=C/F$.", s === "HCl" ? "Utilise $\\mathrm{pH}\\approx-\\log C'$." : "Utilise $\\mathrm{pH}\\approx14+\\log C'$.", `Contrôle : le $\\mathrm{pH}$ varie de $\\log F=${fTex(Math.log10(F), 2)}$ ${s === "HCl" ? "vers le haut" : "vers le bas"}.`],
      correction: `$C'=C/F=${texSci(C1 / F, 3)}\\ ${U}$.\n${s === "HCl" ? `$\\mathrm{pH}'\\approx-\\log C'=${fTex(pH2, 2)}$` : `$\\mathrm{pH}'\\approx14+\\log C'=${fTex(pH2, 2)}$`}, soit une variation de $${s === "HCl" ? "+" : "-"}\\log ${F}$ par rapport à $${fTex(pH1, 2)}$.`,
    };
  },
};

const AFF4 = [
  { t: "Une solution d'acide chlorhydrique à $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ contient un acide moins fort qu'une solution à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.", v: false, e: "C'est le même soluté, qui réagit totalement avec l'eau dans les deux cas : seule la concentration diffère." },
  { t: "Diluer une solution de soude ne modifie pas le caractère fort de la soude.", v: true, e: "La dilution ne change que la concentration ; la dissolution en ions reste complète." },
  { t: "Dans une solution de $\\mathrm{HCl}$, le rapport $[\\mathrm{H_3O^+}]/C$ vaut $1$ aussi bien à $10^{-1}$ qu'à $10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$.", v: true, e: "Dans le modèle du programme, $[\\mathrm{H_3O^+}]\\approx C$ sur tout le domaine." },
  { t: "En diluant fortement de l'acide chlorhydrique avec de l'eau pure, on obtient une solution basique.", v: false, e: "Le $\\mathrm{pH}$ se rapproche de $7$ (à $25\\ ^\\circ\\mathrm{C}$) mais l'ajout d'eau seule ne rend pas la solution basique." },
  { t: "Une solution plus concentrée en soluté fort est une solution dont le soluté est plus fort.", v: false, e: "La concentration et la force sont deux notions indépendantes." },
];
const d4: DefiGen<E4> = {
  id: "e04-d4", niveau: "raisonnement",
  tirer: (r) => {
    const a = choisir(r, AFF4);
    return {
      id: "e04-d4", niveau: "raisonnement", titre: "Juger une affirmation",
      consigne: "Cette affirmation est-elle vraie ou fausse ?",
      donnees: [`« ${a.t} »`],
      saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.v ? 0 : 1 },
      indices: ["Compare le rapport $[\\text{ion majoritaire}]/C$ dans A et dans B.", "Distingue la concentration (combien de soluté par litre) et la force (ce que fait le soluté avec l'eau)."],
      correction: `L'affirmation est ${a.v ? "vraie" : "fausse"}.\n${a.e}`,
    };
  },
};

const d5: DefiGen<E4> = {
  id: "e04-d5", niveau: "raisonnement",
  tirer: (r) => {
    const s: Soluté = choisir(r, ["HCl", "NaOH"] as const);
    const n = entier(r, 1, 3);
    const pa = s === "HCl" ? entier(r, 1, 3) : entier(r, 11, 13);
    const pb = s === "HCl" ? pa + n : pa - n;
    return {
      id: "e04-d5", niveau: "raisonnement", titre: "De l'écart de pH au rapport des concentrations",
      consigne: "Combien de fois la solution A est-elle plus concentrée que la solution B ?",
      donnees: [`Deux solutions de $${sol(s)}$ à $25\\ ^\\circ\\mathrm{C}$ : $\\mathrm{pH}_A=${pa}$ et $\\mathrm{pH}_B=${pb}$.`],
      saisie: "nombre", nombre: { attendu: 10 ** n, tolRel: 0.02, invite: "Ex. 100" },
      erreursTypiques: [{ valeur: n, tolRel: 0.001, message: "$n$ unités de $\\mathrm{pH}$ correspondent à un facteur $10^n$, pas à $n$." }],
      indices: ["Quelle grandeur le $\\mathrm{pH}$ permet-il de retrouver pour chaque solution ?", s === "HCl" ? "Pour l'acide chlorhydrique, $\\mathrm{pH}\\approx-\\log C$ : on retrouve $C$ à partir du $\\mathrm{pH}$." : "Pour la soude, $\\mathrm{pH}\\approx14+\\log C$ : on retrouve $C$ à partir du $\\mathrm{pH}$.", s === "HCl" ? "$C=10^{-\\mathrm{pH}}$ pour chaque solution ; fais ensuite le quotient $C_A/C_B$." : "$C=10^{\\mathrm{pH}-14}$ pour chaque solution ; fais ensuite le quotient $C_A/C_B$."],
      correction: s === "HCl" ? `$C_A=10^{-${pa}}$ et $C_B=10^{-${pb}}$, donc $C_A/C_B=10^{${pb - pa}}=${10 ** n}$.` : `$C_A=10^{${pa}-14}$ et $C_B=10^{${pb}-14}$, donc $C_A/C_B=10^{${pa - pb}}=${10 ** n}$.`,
    };
  },
};

const d6: DefiGen<E4> = {
  id: "e04-d6", niveau: "raisonnement",
  tirer: (r) => {
    const s: Soluté = choisir(r, ["HCl", "NaOH"] as const);
    const lA = -entier(r, 1, 3);
    const d = entier(r, 1, 3);
    return {
      id: "e04-d6", niveau: "raisonnement", titre: "Préparer B par dilution de A",
      consigne: `Règle la solution B pour qu'elle soit $${10 ** d}$ fois plus diluée que la solution A, sans modifier A ni le soluté.`,
      donnees: [`Solution de $${sol(s)}$ ; A reste à $C_A=10^{${lA}}\\ ${U}$.`],
      saisie: "etat",
      etat: { cible: (e) => e.s === s && Math.abs(e.lA - lA) < 0.03 && Math.abs(e.lB - (lA - d)) <= 0.06, depart: { s, lA, lB: lA }, consigneCommande: "Règle la concentration de B avec le curseur ou le bouton de dilution." },
      indices: ["Diluer $F$ fois divise la concentration par $F$.", `$10^${d}$ fois plus diluée : l'exposant de $C$ diminue de $${d}$.`, `$C_B=C_A/${10 ** d}$.`],
      correction: `$C_B=C_A/${10 ** d}=10^{${lA}}/10^{${d}}=10^{${lA - d}}\\ ${U}$.\nLe $\\mathrm{pH}$ de B vaut ${fTex(phProgramme(s, 10 ** (lA - d)), 0)} contre ${fTex(phProgramme(s, 10 ** lA), 0)} pour A.`,
    };
  },
};

export const DEFIS_4: DefiGen<E4>[] = [d1, d2, d3, d4, d5, d6];
