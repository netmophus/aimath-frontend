/** Expérience 10 : étapes, activités guidées, défis et exemples (retrouver la concentration à partir du pH). */
import { concentrationDepuisPH, phProgramme, sci, type Soluté } from "@/lib/hclNaoh/moteur";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { bornerPH, calculer10, phTable, texConc, texSol, tn, type E10 } from "./modele";

const UNITE = "\\ \\mathrm{mol\\cdot L^{-1}}";

export const ETAPES10: EtapeComprendre<E10>[] = [
  {
    titre: "Partir d'un pH connu",
    quoi: "Le pH d'une solution de $\\mathrm{HCl}$ vaut $3$. C'est la seule donnée : la concentration $C$ est à retrouver.",
    pourquoi: "Le pH est relié à la concentration en ions hydronium, donc à la concentration de l'acide fort dissous.",
    propriete: "Pour $\\mathrm{HCl}$ dans le domaine du programme : $\\mathrm{pH}\\approx-\\log C$.",
    resultat: "On connaît le pH et le soluté, on cherche $C$ : c'est un calcul inverse.",
    etat: { s: "HCl", pH: 3, etape: 0 },
  },
  {
    titre: "Inverser la relation",
    quoi: "On isole $C$ : la relation devient $C\\approx10^{-\\mathrm{pH}}$.",
    pourquoi: "Le logarithme décimal et la puissance de dix sont des opérations réciproques : si $\\mathrm{pH}=-\\log C$, alors $C=10^{-\\mathrm{pH}}$.",
    propriete: "$\\log\\left(10^{x}\\right)=x$ et $10^{\\log y}=y$.",
    resultat: "La concentration s'obtient par une puissance de dix dont l'exposant est $-\\mathrm{pH}$.",
    etat: { s: "HCl", pH: 3, etape: 1 },
  },
  {
    titre: "Remplacer le pH par sa valeur",
    quoi: "On remplace $\\mathrm{pH}$ par $3$ : $C\\approx10^{-3}$.",
    pourquoi: "L'exposant est l'opposé du pH, car $\\mathrm{HCl}$ libère autant d'ions hydronium que sa concentration $C$.",
    propriete: "Chaque unité de pH correspond à un facteur $10$ sur la concentration.",
    resultat: "L'axe logarithmique place la solution au repère $10^{-3}$.",
    etat: { s: "HCl", pH: 3, etape: 2 },
  },
  {
    titre: "Lire le résultat",
    quoi: "Le résultat s'écrit $C\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, soit $0{,}001\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "Le pH $3$ est un nombre entier : la puissance de dix tombe juste.",
    propriete: "$C\\approx10^{-\\mathrm{pH}}$ avec $C$ en $\\mathrm{mol\\cdot L^{-1}}$ (modèle idéal, solution diluée).",
    resultat: "$C\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ ; la valeur est dans le domaine du programme.",
    etat: { s: "HCl", pH: 3, etape: 3 },
  },
  {
    titre: "Un pH qui n'est pas un nombre entier",
    quoi: "Le pH vaut $4{,}5$ : l'exposant est $-4{,}5$ et la table n'a pas de ligne pour cette valeur.",
    pourquoi: "On écrit $10^{-4{,}5}=10^{-5}\\times10^{0{,}5}$ et $10^{0{,}5}\\approx3{,}2$.",
    propriete: "La table donne les puissances entières de dix ; la calculatrice permet les autres valeurs.",
    resultat: "$C\\approx3{,}2\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$, entre $10^{-5}$ et $10^{-4}$.",
    etat: { s: "HCl", pH: 4.5, etape: 3 },
  },
  {
    titre: "Une solution d'hydroxyde de sodium",
    quoi: "La solution est de $\\mathrm{NaOH}$ et son pH vaut $12$ à $25\\ ^\\circ\\mathrm{C}$.",
    pourquoi: "Pour une base forte, c'est $[\\mathrm{OH^-}]\\approx C$ qui fixe le pH, avec $K_e=10^{-14}$ à $25\\ ^\\circ\\mathrm{C}$.",
    propriete: "$\\mathrm{pH}\\approx14+\\log C$, donc $C\\approx10^{\\mathrm{pH}-14}$ à $25\\ ^\\circ\\mathrm{C}$.",
    resultat: "$C\\approx10^{12-14}=10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: { s: "NaOH", pH: 12, etape: 3 },
  },
  {
    titre: "Le pH seul n'identifie pas le soluté",
    quoi: "On garde le pH $3$ mais on suppose cette fois une solution de $\\mathrm{NaOH}$ : la relation donne $C\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "Cette valeur est hors du domaine du programme et incohérente avec une solution acide : on ne choisit pas la relation au hasard.",
    propriete: "La relation à utiliser dépend du soluté ; il faut donc connaître la nature de la solution.",
    resultat: "Un pH de $3$ ne prouve pas que le soluté est $\\mathrm{HCl}$ : il indique une solution acide, rien de plus.",
    etat: { s: "NaOH", pH: 3, etape: 3 },
  },
  {
    titre: "Un pH hors du domaine",
    quoi: "Le pH vaut $7$ pour une solution de $\\mathrm{HCl}$ : la relation donne $C\\approx10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "À cette concentration, l'eau fournit des ions hydronium en quantité comparable à celle du soluté : la relation du programme n'est plus fiable.",
    propriete: "Domaine du programme : $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$.",
    resultat: "Le résultat est signalé hors domaine ; une solution acide diluée n'a d'ailleurs pas un pH égal à $7$.",
    etat: { s: "HCl", pH: 7, etape: 3 },
  },
];

const obs = (e: E10): string => {
  const c = calculer10(e);
  return `${e.s === "HCl" ? "HCl" : "NaOH"}, pH ${tn(c.pH, 2).replace("{,}", ",")} : C ≈ ${sci(c.C, 2)} mol·L⁻¹ (log C ≈ ${tn(c.logC, 2).replace("{,}", ",")}).`;
};

export const GUIDEES10: ActiviteGuidee<E10>[] = [
  {
    id: "e10-g1",
    titre: "Retrouver C pour HCl de pH 4",
    situation: "Une solution de $\\mathrm{HCl}$ a un pH de $4$ (laboratoire virtuel, solution de travail du domaine du programme). Tu connais le soluté et le pH.",
    depart: { s: "HCl", pH: 2, etape: 3 },
    manipulation: "Choisis $\\mathrm{HCl}$ et règle le pH sur $4$.",
    manipulee: (e) => e.s === "HCl" && Math.abs(e.pH - 4) < 0.05,
    prediction: {
      question: "Quelle est la concentration de cette solution ?",
      choix: ["$C\\approx10^{4}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C\\approx10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C\\approx4\\times10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare la valeur de $C$ affichée à ta prédiction et regarde le repère sur l'axe logarithmique.",
    explication: "Pour $\\mathrm{HCl}$, $C\\approx10^{-\\mathrm{pH}}=10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ : l'exposant est l'opposé du pH.",
    conclusion: "Plus le pH d'une solution de $\\mathrm{HCl}$ est bas, plus elle est concentrée.",
  },
  {
    id: "e10-g2",
    titre: "Retrouver C pour NaOH de pH 11",
    situation: "Une solution de $\\mathrm{NaOH}$ a un pH de $11$ à $25\\ ^\\circ\\mathrm{C}$ (laboratoire virtuel).",
    depart: { s: "HCl", pH: 5, etape: 3 },
    manipulation: "Choisis $\\mathrm{NaOH}$ et règle le pH sur $11$.",
    manipulee: (e) => e.s === "NaOH" && Math.abs(e.pH - 11) < 0.05,
    prediction: {
      question: "Quelle est la concentration de cette solution ?",
      choix: ["$C\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C\\approx10^{3}\\ \\mathrm{mol\\cdot L^{-1}}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare la valeur affichée à ta prédiction : le calcul pas à pas montre l'exposant utilisé.",
    explication: "Pour $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$, $C\\approx10^{\\mathrm{pH}-14}=10^{11-14}=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    conclusion: "Pour une base forte, le pH augmente avec la concentration ; la relation n'est pas celle de $\\mathrm{HCl}$.",
  },
  {
    id: "e10-g3",
    titre: "Un pH décimal",
    situation: "Une solution de $\\mathrm{HCl}$ a un pH de $3{,}5$ : la table n'a pas de ligne pour cette valeur.",
    depart: { s: "HCl", pH: 2, etape: 3 },
    manipulation: "Choisis $\\mathrm{HCl}$ et règle le pH sur $3{,}5$ (saisie ou flèches du clavier).",
    manipulee: (e) => e.s === "HCl" && Math.abs(e.pH - 3.5) < 0.05,
    prediction: {
      question: "Quelle est la concentration de cette solution ?",
      choix: ["$C=3{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C\\approx3{,}2\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$", "$C=3{,}5\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare la valeur affichée à ta prédiction : elle doit se trouver entre $10^{-4}$ et $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ sur l'axe logarithmique.",
    explication: "$C\\approx10^{-3{,}5}=10^{-4}\\times10^{0{,}5}\\approx3{,}2\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ : la mantisse n'est pas $3{,}5$.",
    conclusion: "Le chiffre après la virgule du pH ne se recopie pas dans la concentration : il passe par une puissance de dix.",
  },
  {
    id: "e10-g4",
    titre: "Deux unités de pH de plus",
    situation: "Deux solutions de $\\mathrm{NaOH}$ ont des pH de $10$ et $12$ à $25\\ ^\\circ\\mathrm{C}$. Tu veux comparer leurs concentrations.",
    depart: { s: "NaOH", pH: 10, etape: 3 },
    manipulation: "Garde $\\mathrm{NaOH}$, note la concentration affichée pour le pH $10$, puis règle le pH sur $12$.",
    manipulee: (e) => e.s === "NaOH" && Math.abs(e.pH - 12) < 0.05,
    prediction: {
      question: "Par quel facteur la concentration est-elle multipliée quand le pH passe de $10$ à $12$ ?",
      choix: ["$2$", "$100$", "$10\\,000$"],
      bonne: 1,
    },
    observation: (e) => {
      const c = calculer10(e);
      const c2 = calculer10({ s: e.s, pH: bornerPH(e.s === "NaOH" ? c.pH - 2 : c.pH + 2) });
      return `${obs(e)} Deux unités de pH plus loin, C ≈ ${sci(c2.C, 2)} mol·L⁻¹ : le rapport des concentrations vaut ${tn(c.C / c2.C, 1).replace("{,}", ",")}.`;
    },
    verification: "Compare ta prédiction au rapport affiché dans l'observation et aux deux concentrations (pH $10$ et pH $12$).",
    explication: "$\\dfrac{10^{12-14}}{10^{10-14}}=10^{2}=100$ : une unité de pH correspond à un facteur $10$, deux unités à un facteur $100$.",
    conclusion: "Une différence de $n$ unités de pH correspond à un rapport $10^{n}$ entre les concentrations.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const phDomaine = (rng: () => number, s: Soluté, pas: number): number => (s === "HCl" ? surGrille(rng, 1, 6.01, pas) : surGrille(rng, 8, 13.01, pas));
const txtPuis = (k: number) => `$10^{${k}}\\ \\mathrm{mol\\cdot L^{-1}}$`;

/** Défi 1 : lecture de la table pour un pH entier. */
function defi1(rng: () => number): Defi<E10> {
  const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
  const k = choisir(rng, phTable(s));
  const e = s === "HCl" ? -k : k - 14;
  const candidats = [e, s === "HCl" ? k : -k, e + 1, e - 1, e + 2];
  const exposants: number[] = [e];
  for (const x of candidats) if (!exposants.includes(x) && exposants.length < 4) exposants.push(x);
  const ordre = exposants.map((x) => ({ x, r: rng() })).sort((a, b) => a.r - b.r);
  const options = ordre.map((o) => txtPuis(o.x));
  return {
    id: "e10-d1", niveau: "decouverte", titre: "Lire la table de correspondance",
    consigne: "Lis dans la table la concentration qui correspond à ce pH.",
    donnees: [`Soluté : $${texSol(s)}$ à $25\\ ^\\circ\\mathrm{C}$`, `$\\mathrm{pH}=${k}$`],
    saisie: "choix", choix: { options, bonne: ordre.findIndex((o) => o.x === e) },
    indices: [
      "Cherche d'abord la ligne de la table qui porte ton pH.",
      s === "HCl" ? "Pour $\\mathrm{HCl}$, la relation est $C\\approx10^{-\\mathrm{pH}}$." : "Pour $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$, la relation est $C\\approx10^{\\mathrm{pH}-14}$.",
      `L'exposant vaut ${s === "HCl" ? `$-${k}$` : `$${k}-14$`}.`,
    ],
    correction: s === "HCl"
      ? `Pour $\\mathrm{HCl}$ : $C\\approx10^{-\\mathrm{pH}}=10^{-${k}}=10^{${e}}\\ \\mathrm{mol\\cdot L^{-1}}$.`
      : `Pour $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$ : $C\\approx10^{\\mathrm{pH}-14}=10^{${k}-14}=10^{${e}}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
  };
}

/** Défi 2 : calcul inverse avec un pH décimal. */
function defi2(rng: () => number): Defi<E10> {
  const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
  const ph = phDomaine(rng, s, 0.1);
  const C = concentrationDepuisPH(s, ph, 25);
  const mauvaise = s === "HCl" ? 10 ** ph : 10 ** -ph;
  return {
    id: "e10-d2", niveau: "application", titre: "Calcul inverse : de pH à C",
    consigne: "Calcule la concentration $C$ de la solution, en $\\mathrm{mol\\cdot L^{-1}}$ (notation scientifique acceptée, par exemple 3,2e-5).",
    donnees: [`Soluté : $${texSol(s)}$ à $25\\ ^\\circ\\mathrm{C}$`, `$\\mathrm{pH}=${tn(ph, 1)}$`],
    saisie: "nombre", nombre: { attendu: C, tolRel: 0.05, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
    erreursTypiques: s === "HCl"
      ? [{ valeur: mauvaise, message: "Le signe de l'exposant est faux : pour $\\mathrm{HCl}$, $C\\approx10^{-\\mathrm{pH}}$." }]
      : [{ valeur: mauvaise, message: "Tu as utilisé la relation de $\\mathrm{HCl}$ ; pour $\\mathrm{NaOH}$, il faut $C\\approx10^{\\mathrm{pH}-14}$." }],
    indices: [
      "Écris d'abord la relation qui convient au soluté.",
      s === "HCl" ? "$C\\approx10^{-\\mathrm{pH}}$." : "$C\\approx10^{\\mathrm{pH}-14}$ à $25\\ ^\\circ\\mathrm{C}$.",
      `L'exposant vaut $${tn(s === "HCl" ? -ph : ph - 14, 1)}$ : calcule $10$ puissance cet exposant avec ta calculatrice.`,
    ],
    correction: `${s === "HCl" ? `$C\\approx10^{-\\mathrm{pH}}=10^{-${tn(ph, 1)}}$` : `$C\\approx10^{\\mathrm{pH}-14}=10^{${tn(ph, 1)}-14}=10^{${tn(ph - 14, 1)}}$`}, soit $C\\approx${texConc(C)}${UNITE}$.`,
  };
}

/** Défi 3 : rapport de concentrations pour deux pH. */
function defi3(rng: () => number): Defi<E10> {
  const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
  const ecart = choisir(rng, [0.5, 1, 1.5, 2, 3]);
  const base = s === "HCl" ? surGrille(rng, 2, 4.01, 0.5) : surGrille(rng, 9, 11.01, 0.5);
  const pa = base;
  const pb = base + ecart;
  const rapport = 10 ** ecart;
  const plusConcentree = s === "HCl" ? "A" : "B";
  return {
    id: "e10-d3", niveau: "application", titre: "Comparer deux solutions",
    consigne: `Deux solutions $\\mathrm{A}$ et $\\mathrm{B}$ de $${texSol(s)}$ ont des pH différents. Combien de fois la plus concentrée l'est-elle plus que l'autre ? (réponse sans unité)`,
    donnees: [`Solution $\\mathrm{A}$ : $\\mathrm{pH}=${tn(pa, 1)}$`, `Solution $\\mathrm{B}$ : $\\mathrm{pH}=${tn(pb, 1)}$`],
    saisie: "nombre", nombre: { attendu: rapport, tolRel: 0.03, invite: "Ex. 31,6" },
    erreursTypiques: [{ valeur: ecart, message: "Tu as donné l'écart de pH ; le rapport des concentrations est une puissance de dix de cet écart." }],
    indices: [
      "Une unité de pH correspond à un facteur $10$ sur la concentration.",
      `L'écart de pH vaut $${tn(ecart, 1)}$.`,
      `Le rapport vaut $10^{${tn(ecart, 1)}}$.`,
    ],
    correction: `L'écart de pH est $${tn(pb, 1)}-${tn(pa, 1)}=${tn(ecart, 1)}$. Le rapport des concentrations vaut $10^{${tn(ecart, 1)}}\\approx${tn(rapport, 1)}$ : la solution $\\mathrm{${plusConcentree}}$ est la plus concentrée (${s === "HCl" ? "son pH est le plus bas" : "son pH est le plus haut"}).`,
  };
}

/** Défi 4 : régler le soluté et le pH pour obtenir une concentration donnée. */
function defi4(rng: () => number): Defi<E10> {
  const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
  const m = choisir(rng, [1, 2, 3, 5, 8]);
  const k = choisir(rng, [2, 3, 4, 5, 6]);
  const C = m * 10 ** -k;
  const cible = phProgramme(s, C, 25);
  return {
    id: "e10-d4", niveau: "raisonnement", titre: "Quel pH pour cette concentration ?",
    consigne: `Règle l'outil pour représenter une solution de $${texSol(s)}$ de concentration $${tn(m, 0)}\\times10^{-${k}}\\ \\mathrm{mol\\cdot L^{-1}}$ (précision demandée : 0,05 unité de pH).`,
    donnees: [`Soluté : $${texSol(s)}$ à $25\\ ^\\circ\\mathrm{C}$`, `$C=${tn(m, 0)}\\times10^{-${k}}${UNITE}$`],
    saisie: "etat",
    etat: {
      cible: (e) => e.s === s && Math.abs(e.pH - cible) <= 0.05 + 1e-6,
      depart: { s: s === "HCl" ? "NaOH" : "HCl", pH: 7, etape: 3 },
      consigneCommande: `Choisis le soluté puis règle le pH (saisie ou curseur).`,
    },
    indices: [
      "Utilise la relation entre $\\mathrm{pH}$ et $C$ propre au soluté.",
      s === "HCl" ? "$\\mathrm{pH}\\approx-\\log C$." : "$\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$.",
      `Calcule $\\log\\left(${tn(m, 0)}\\times10^{-${k}}\\right)=\\log ${tn(m, 0)}-${k}$.`,
    ],
    correction: s === "HCl"
      ? `$\\mathrm{pH}\\approx-\\log\\left(${tn(m, 0)}\\times10^{-${k}}\\right)=${k}-\\log ${tn(m, 0)}\\approx${tn(cible, 2)}$.`
      : `$\\mathrm{pH}\\approx14+\\log\\left(${tn(m, 0)}\\times10^{-${k}}\\right)=14-${k}+\\log ${tn(m, 0)}\\approx${tn(cible, 2)}$.`,
  };
}

export type CleD5 = "inconnu" | "hcl" | "naoh";
export const SCENARIOS_D5: Record<CleD5, { bonne: string; autres: string[] }> = {
  inconnu: {
    bonne: "Non : le pH indique seulement une solution acide ; il ne dit pas quel soluté est présent.",
    autres: ["Oui : tout pH inférieur à $7$ prouve la présence de $\\mathrm{HCl}$.", "Oui : le calcul de $C$ donne toujours un résultat, donc le soluté est identifié.", "Non : le pH d'une solution de $\\mathrm{HCl}$ ne peut jamais être inférieur à $7$."],
  },
  hcl: {
    bonne: "$C\\approx10^{-\\mathrm{pH}}$ : le soluté étant connu, la relation de $\\mathrm{HCl}$ s'applique.",
    autres: ["$C\\approx10^{\\mathrm{pH}-14}$ : la relation de $\\mathrm{NaOH}$ convient aussi.", "On ne peut rien calculer sans connaître la température.", "$C\\approx14-\\mathrm{pH}$ : la concentration se lit par soustraction."],
  },
  naoh: {
    bonne: "$C\\approx10^{\\mathrm{pH}-14}$ : le soluté étant connu, la relation de $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$ s'applique.",
    autres: ["$C\\approx10^{-\\mathrm{pH}}$ : la relation de $\\mathrm{HCl}$ convient aussi.", "On ne peut rien calculer car le pH est trop élevé.", "$C\\approx\\mathrm{pH}-14$ : la concentration se lit par soustraction."],
  },
};
/** Défi 5 : ce que permet (ou non) un pH seul. */
function defi5(rng: () => number): Defi<E10> {
  const cle = choisir(rng, ["inconnu", "hcl", "naoh"] as const);
  const sc = SCENARIOS_D5[cle];
  const ph = cle === "naoh" ? surGrille(rng, 8, 13.01, 1) : surGrille(rng, 1, 6.01, 1);
  const tous = [sc.bonne, ...sc.autres];
  const ordre = tous.map((t, i) => ({ t, r: rng(), i })).sort((a, b) => a.r - b.r);
  const consigne = cle === "inconnu"
    ? "Une solution inconnue a le pH indiqué. Peut-on en conclure que c'est une solution de $\\mathrm{HCl}$ ?"
    : cle === "hcl"
      ? "On sait que la solution est une solution de $\\mathrm{HCl}$ et on connaît son pH. Quelle relation permet de retrouver $C$ ?"
      : "On sait que la solution est une solution de $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$ et on connaît son pH. Quelle relation permet de retrouver $C$ ?";
  return {
    id: "e10-d5", niveau: "raisonnement", titre: "Que dit le pH seul ?",
    consigne,
    donnees: [`$\\mathrm{pH}=${ph}$`],
    saisie: "choix", choix: { options: ordre.map((o) => o.t), bonne: ordre.findIndex((o) => o.i === 0) },
    indices: [
      "Demande-toi quelle information manque pour choisir la relation.",
      "La relation à appliquer dépend de la nature du soluté.",
      "Le pH est une information sur les ions hydronium, pas sur l'origine de ces ions.",
    ],
    correction: cle === "inconnu"
      ? "Le pH renseigne sur le caractère acide ou basique, pas sur l'identité du soluté : d'autres solutions acides ont le même pH. On ne peut calculer $C$ avec $10^{-\\mathrm{pH}}$ que si l'on sait que le soluté est $\\mathrm{HCl}$."
      : cle === "hcl"
        ? "Pour une solution de $\\mathrm{HCl}$ connue, $\\mathrm{pH}\\approx-\\log C$, donc $C\\approx10^{-\\mathrm{pH}}$."
        : "Pour une solution de $\\mathrm{NaOH}$ connue à $25\\ ^\\circ\\mathrm{C}$, $\\mathrm{pH}\\approx14+\\log C$, donc $C\\approx10^{\\mathrm{pH}-14}$.",
  };
}

export type CleD6 = "naohHcl" | "hclNaoh" | "signe";
export const REPONSES_D6 = [
  "Il a utilisé la relation de $\\mathrm{HCl}$ pour une solution de $\\mathrm{NaOH}$.",
  "Il a utilisé la relation de $\\mathrm{NaOH}$ pour une solution de $\\mathrm{HCl}$.",
  "Il a fait une erreur de signe sur l'exposant de la relation de $\\mathrm{NaOH}$.",
  "Il n'a commis aucune erreur.",
] as const;
/** Défi 6 : analyse d'une erreur de calcul. */
function defi6(rng: () => number): Defi<E10> {
  const cle = choisir(rng, ["naohHcl", "hclNaoh", "signe"] as const);
  const s: Soluté = cle === "hclNaoh" ? "HCl" : "NaOH";
  const ph = s === "HCl" ? surGrille(rng, 2, 5.01, 1) : surGrille(rng, 9, 12.01, 1);
  const exposantEleve = cle === "naohHcl" ? -ph : cle === "hclNaoh" ? ph - 14 : 14 - ph;
  const bonne = cle === "naohHcl" ? 0 : cle === "hclNaoh" ? 1 : 2;
  const juste = s === "HCl" ? -ph : ph - 14;
  return {
    id: "e10-d6", niveau: "raisonnement", titre: "Analyser une erreur de calcul",
    consigne: "Un élève a calculé la concentration d'une solution à partir de son pH. Son résultat est faux : quelle est la cause la plus probable ?",
    donnees: [`Soluté : $${texSol(s)}$ à $25\\ ^\\circ\\mathrm{C}$`, `$\\mathrm{pH}=${ph}$`, `Résultat de l'élève : $C=10^{${exposantEleve}}${UNITE}$`],
    saisie: "choix", choix: { options: [...REPONSES_D6], bonne },
    indices: [
      "Calcule d'abord toi-même le résultat attendu.",
      `L'exposant correct est $${juste}$, celui de l'élève est $${exposantEleve}$.`,
      "Compare l'exposant de l'élève avec les relations de $\\mathrm{HCl}$ et de $\\mathrm{NaOH}$.",
    ],
    correction: `Pour $${texSol(s)}$, $C\\approx10^{${s === "HCl" ? "-\\mathrm{pH}" : "\\mathrm{pH}-14"}}=10^{${juste}}\\ \\mathrm{mol\\cdot L^{-1}}$. L'élève a trouvé $10^{${exposantEleve}}$ : ${REPONSES_D6[bonne].replace(/^Il/, "il")}`,
  };
}

export const DEFIS10: DefiGen<E10>[] = [
  { id: "e10-d1", niveau: "decouverte", tirer: defi1 },
  { id: "e10-d2", niveau: "application", tirer: defi2 },
  { id: "e10-d3", niveau: "application", tirer: defi3 },
  { id: "e10-d4", niveau: "raisonnement", tirer: defi4 },
  { id: "e10-d5", niveau: "raisonnement", tirer: defi5 },
  { id: "e10-d6", niveau: "raisonnement", tirer: defi6 },
];

export const EXEMPLES10: Array<{ titre: string; etat: Partial<E10> }> = [
  { titre: "HCl de pH 2 : $C\\approx10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "HCl", pH: 2, etape: 3 } },
  { titre: "NaOH de pH 12 : $C\\approx10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "NaOH", pH: 12, etape: 3 } },
  { titre: "HCl de pH 4,5 : valeur non entière", etat: { s: "HCl", pH: 4.5, etape: 3 } },
  { titre: "NaOH de pH 9,3", etat: { s: "NaOH", pH: 9.3, etape: 3 } },
  { titre: "pH 3 supposé NaOH : hors domaine", etat: { s: "NaOH", pH: 3, etape: 3 } },
];
