/** Contenu pédagogique de l'expérience 7 : construire et vérifier l'électroneutralité. */
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { compositionReference } from "@/lib/hclNaoh/moteur";
import { placer } from "../08/defisSolute";
import { fm, sciC, texC, tn } from "../08/format";
import { REFERENCE, bilan07, type E07 } from "./calcul";

const U = "\\ \\mathrm{mol\\cdot L^{-1}}";
const VIDE = { h3o: "0", oh: "0", na: "0", cl: "0", valide: false } as const;

const obs = (e: E07): string => {
  const b = bilan07(e);
  const etat = b.vide ? "balance vide" : b.equilibre ? "balance équilibrée" : "balance déséquilibrée";
  return `Solution de ${e.s} à ${sciC(b.C)} mol·L⁻¹ : charges positives ${b.positives === 0 ? "0" : sciC(b.positives, 4)} mol·L⁻¹, négatives ${b.negatives === 0 ? "0" : sciC(b.negatives, 4)} mol·L⁻¹ (écart ${sciC(Math.abs(b.ecart), 2)} mol·L⁻¹) ; ${etat} ; pH ≈ ${fm(b.pH, 2)}.`;
};

/** Observation de e07-g3 : l'écart que laissait l'oubli de OH⁻, calculé sur le bilan de référence (indépendant de l'état final). */
const obsOubli = (e: E07): string => {
  const b = bilan07(e);
  const part = (100 * b.eps) / (b.C + b.eps);
  return `Solution de ${e.s} à ${sciC(b.C)} mol·L⁻¹ : sans OH⁻, les charges positives (${sciC(b.C + b.eps, 4)} mol·L⁻¹) dépasseraient les négatives (${sciC(b.C, 4)} mol·L⁻¹) de ε ≈ ${sciC(b.eps, 3)} mol·L⁻¹, soit ${fm(part, 2)} % des charges positives. Bilan validé : ${b.correct && e.valide ? "oui" : "non"}.`;
};

export const ETAPES_7: EtapeComprendre<E07>[] = [
  {
    titre: "Un bilan vide pour $\\mathrm{HCl}$",
    quoi: "Une solution de $\\mathrm{HCl}$ à $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ est préparée ; la balance des charges est vide : rien n'est encore placé dans les plateaux.",
    pourquoi: "$\\mathrm{HCl}$ réagit avec l'eau : $\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl^-}$. Les ions apparaissent, la molécule de départ n'a pas de charge.",
    propriete: "Conservation de la charge : la charge totale avant et après la réaction est nulle.",
    resultat: "Il reste à placer les ions : $\\mathrm{H_3O^+}$ d'un côté, $\\mathrm{Cl^-}$ et $\\mathrm{OH^-}$ de l'autre.",
    etat: { s: "HCl", logC: -3, ...VIDE },
  },
  {
    titre: "Placer les ions chlorure",
    quoi: "Tu places $[\\mathrm{Cl^-}]=C$ dans le plateau des charges négatives : la balance penche de ce côté.",
    pourquoi: "Chaque molécule de $\\mathrm{HCl}$ qui réagit libère un ion chlorure et un seul.",
    propriete: "Conservation de l'élément chlore : $[\\mathrm{Cl^-}]=C$.",
    resultat: "Les charges négatives valent $C$ ; les charges positives sont encore nulles : la solution ne peut pas rester ainsi.",
    etat: { s: "HCl", logC: -3, ...VIDE, cl: "C" },
  },
  {
    titre: "Placer les ions hydronium",
    quoi: "Tu places $[\\mathrm{H_3O^+}]=C$ dans le plateau positif : la balance est équilibrée, avec $C$ de chaque côté. Pourtant le bilan ne sera pas validé.",
    pourquoi: "Aucun ion $\\mathrm{OH^-}$ n'est placé, alors que l'eau en fournit toujours : $[\\mathrm{OH^-}]=\\varepsilon\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$ n'est pas nul, et $[\\mathrm{H_3O^+}]$ vaut en réalité $C+\\varepsilon$.",
    propriete: "Les ions minoritaires ne sont jamais absents : $[\\mathrm{OH^-}]=\\varepsilon\\neq0$.",
    resultat: "Un bilan équilibré peut oublier un ion très peu abondant : à $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ l'oubli est minuscule, à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ il pèse environ 1 %.",
    etat: { s: "HCl", logC: -3, ...VIDE, cl: "C", h3o: "C" },
  },
  {
    titre: "Compléter le bilan de $\\mathrm{HCl}$",
    quoi: "Tu ajoutes $[\\mathrm{OH^-}]=\\varepsilon$ du côté négatif et tu corriges $[\\mathrm{H_3O^+}]=C+\\varepsilon$ : la balance est équilibrée et le bilan est validé.",
    pourquoi: "Les ions hydronium viennent de $\\mathrm{HCl}$ ($C$) et de l'eau ($\\varepsilon$, avec autant d'ions $\\mathrm{OH^-}$).",
    propriete: "Électroneutralité : $[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$.",
    resultat: "Charges positives = charges négatives $=C+\\varepsilon$ : la solution est électriquement neutre.",
    etat: { s: "HCl", logC: -3, h3o: "C+e", oh: "e", na: "0", cl: "C", valide: true },
  },
  {
    titre: "Passer à la soude",
    quoi: "Pour $\\mathrm{NaOH}$ à $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, tu places $[\\mathrm{Na^+}]=C$ côté positif et $[\\mathrm{OH^-}]=C$ côté négatif : la balance est presque équilibrée.",
    pourquoi: "$\\mathrm{NaOH}$ est un solide ionique : en solution, il libère un ion sodium et un ion hydroxyde par unité formulaire.",
    propriete: "Dissolution : $\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}$.",
    resultat: "Il manque encore l'ion minoritaire $\\mathrm{H_3O^+}$, de concentration $\\varepsilon\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: { s: "NaOH", logC: -3, ...VIDE, na: "C", oh: "C" },
  },
  {
    titre: "Compléter le bilan de $\\mathrm{NaOH}$",
    quoi: "Tu places $[\\mathrm{H_3O^+}]=\\varepsilon$ côté positif et tu corriges $[\\mathrm{OH^-}]=C+\\varepsilon$ : la balance est équilibrée.",
    pourquoi: "Les ions hydroxyde viennent de $\\mathrm{NaOH}$ ($C$) et de l'eau ($\\varepsilon$, avec autant d'ions $\\mathrm{H_3O^+}$).",
    propriete: "Électroneutralité : $[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
    resultat: "Charges positives = charges négatives $=C+\\varepsilon$.",
    etat: { s: "NaOH", logC: -3, h3o: "e", oh: "C+e", na: "C", cl: "0", valide: true },
  },
  {
    titre: "Un bilan équilibré peut être faux",
    quoi: "Pour $\\mathrm{HCl}$, tu places $[\\mathrm{H_3O^+}]=C$, $[\\mathrm{Na^+}]=C$ et $[\\mathrm{Cl^-}]=2C$ : la balance est équilibrée, mais le bilan est refusé.",
    pourquoi: "Les ions sodium ne viennent pas de $\\mathrm{HCl}$, et $[\\mathrm{Cl^-}]$ vaut $C$, pas $2C$.",
    propriete: "L'égalité des charges est nécessaire, pas suffisante : chaque concentration doit aussi respecter la conservation de la matière.",
    resultat: "Vérifie toujours d'où vient chaque ion avant de conclure.",
    etat: { s: "HCl", logC: -3, h3o: "C", oh: "0", na: "C", cl: "2C", valide: true },
  },
  {
    titre: "Électriquement neutre, mais acide",
    quoi: "Le bilan complet de $\\mathrm{HCl}$ est validé ; le pH affiché vaut 3 : la solution est acide.",
    pourquoi: "L'électroneutralité compare des charges ($[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$), alors que le caractère acide compare $[\\mathrm{H_3O^+}]$ à $[\\mathrm{OH^-}]$.",
    propriete: "Une solution est acide si $\\mathrm{pH}<\\mathrm{p}K_e/2$ (7 à 25 °C), basique si $\\mathrm{pH}>\\mathrm{p}K_e/2$.",
    resultat: "Une solution acide ou basique est toujours globalement neutre électriquement : les deux notions sont différentes.",
    etat: { s: "HCl", logC: -3, h3o: "C+e", oh: "e", na: "0", cl: "C", valide: true },
  },
];

export const GUIDEES_7: ActiviteGuidee<E07>[] = [
  {
    id: "e07-g1",
    titre: "Construire le bilan de $\\mathrm{HCl}$",
    situation: "Une solution de $\\mathrm{HCl}$ virtuelle à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ est préparée. Le bilan ionique est vide.",
    depart: { s: "HCl", logC: -2, ...VIDE },
    manipulation: "Propose une concentration pour chacun des quatre ions avec les listes et les boutons − / +, puis clique sur « Valider mon bilan ».",
    manipulee: (e) => e.valide && bilan07(e).correct,
    prediction: {
      question: "Quelle égalité traduit l'électroneutralité d'une solution de $\\mathrm{HCl}$ ?",
      choix: ["$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]-[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]+[\\mathrm{Cl^-}]=[\\mathrm{OH^-}]$"],
      bonne: 0,
    },
    observation: obs,
    verification: "Compare l'égalité que tu as prédite au bilan validé : les deux plateaux de la balance doivent porter la même charge.",
    explication: "Les charges positives sont portées par $\\mathrm{H_3O^+}$ ; les charges négatives par $\\mathrm{Cl^-}$ et $\\mathrm{OH^-}$. Chaque ion portant une charge élémentaire, $[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$.",
    conclusion: "Dans $\\mathrm{HCl}$, $[\\mathrm{Cl^-}]=C$ et $[\\mathrm{H_3O^+}]=C+[\\mathrm{OH^-}]\\approx C$.",
  },
  {
    id: "e07-g2",
    titre: "Construire le bilan de $\\mathrm{NaOH}$",
    situation: "Une solution de $\\mathrm{NaOH}$ virtuelle à $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ est préparée. Le soluté est déjà choisi.",
    depart: { s: "NaOH", logC: -4, ...VIDE },
    manipulation: "Complète les quatre ions pour la soude, puis valide ton bilan ; la valeur de $\\varepsilon$ est donnée après la vérification.",
    manipulee: (e) => e.s === "NaOH" && e.valide && bilan07(e).correct,
    prediction: {
      question: "Quel est l'ion minoritaire de cette solution et quelle est sa concentration ?",
      choix: ["$\\mathrm{H_3O^+}$, environ $10^{-10}\\ \\mathrm{mol\\cdot L^{-1}}$", "$\\mathrm{H_3O^+}$, exactement $0\\ \\mathrm{mol\\cdot L^{-1}}$", "$\\mathrm{Na^+}$, environ $10^{-10}\\ \\mathrm{mol\\cdot L^{-1}}$"],
      bonne: 0,
    },
    observation: (e) => `${obs(e)} L'ion minoritaire ${e.s === "HCl" ? "OH⁻" : "H₃O⁺"} est présent à ε ≈ ${sciC(bilan07(e).eps, 3)} mol·L⁻¹.`,
    verification: "Lis la valeur de $\\varepsilon$ donnée dans l'observation : elle doit correspondre à $K_e/C$ pour ce soluté.",
    explication: "$[\\mathrm{H_3O^+}]\\approx K_e/C=10^{-14}/10^{-4}=10^{-10}\\ \\mathrm{mol\\cdot L^{-1}}$ : non nul, mais négligeable devant $C$ pour le calcul du pH.",
    conclusion: "Dans $\\mathrm{NaOH}$, $[\\mathrm{Na^+}]=C$ et $[\\mathrm{OH^-}]=C+[\\mathrm{H_3O^+}]\\approx C$.",
  },
  {
    id: "e07-g3",
    titre: "Corriger un oubli",
    situation: "Tu construis le bilan d'une solution de $\\mathrm{HCl}$ à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ en oubliant volontairement l'ion $\\mathrm{OH^-}$ de l'eau.",
    depart: { s: "HCl", logC: -6, ...VIDE },
    manipulation: "Place $[\\mathrm{Cl^-}]=C$ et $[\\mathrm{H_3O^+}]=C+\\varepsilon$ sans $\\mathrm{OH^-}$, relève l'écart de charges dans le tableau, puis ajoute $[\\mathrm{OH^-}]=\\varepsilon$ et valide.",
    manipulee: (e) => e.valide && bilan07(e).correct,
    prediction: {
      question: "Si tu oublies $\\mathrm{OH^-}$ dans ce bilan à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, de quel ordre est l'écart relatif des charges ?",
      choix: ["Environ 1 %", "Environ $10^{-10}$ %", "Aucun écart : la balance est exactement équilibrée"],
      bonne: 0,
    },
    observation: obsOubli,
    verification: "Compare l'écart relevé quand $\\mathrm{OH^-}$ manquait à la concentration $C$.",
    explication: "L'ion manquant est $\\mathrm{OH^-}$, à $\\varepsilon\\approx10^{-8}\\ \\mathrm{mol\\cdot L^{-1}}$, soit environ 1 % de $C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : à cette concentration, on ne peut plus l'oublier.",
    conclusion: "Plus la solution est diluée, plus l'ion minoritaire pèse dans le bilan de charges.",
  },
  {
    id: "e07-g4",
    titre: "Neutre électriquement, mais acide",
    situation: "Le bilan d'une solution de $\\mathrm{HCl}$ à $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ est correct ; il reste à le valider.",
    depart: { s: "HCl", logC: -3, h3o: "C+e", oh: "e", na: "0", cl: "C", valide: false },
    manipulation: "Clique sur « Valider mon bilan », puis lis le pH affiché dans le tableau.",
    manipulee: (e) => e.valide && bilan07(e).correct,
    prediction: {
      question: "Cette solution est électriquement neutre. Est-elle neutre au sens acido-basique ?",
      choix: ["Oui : électriquement neutre signifie $\\mathrm{pH}=7$", "Non : elle est électriquement neutre, mais acide ($\\mathrm{pH}\\approx3$)", "Non : elle porte une charge positive globale"],
      bonne: 1,
    },
    observation: obs,
    verification: "Compare les deux plateaux (égalité des charges) et le pH (caractère acide).",
    explication: "Les charges positives et négatives s'équilibrent toujours dans une solution. Le caractère acide vient de $[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$, ce qui correspond à $\\mathrm{pH}<7$ à 25 °C.",
    conclusion: "Électroneutralité et neutralité acido-basique sont deux notions distinctes.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const defi1 = (rng: () => number): Defi<E07> => {
  const s = choisir(rng, ["HCl", "NaOH"] as const);
  const bonne = s === "HCl" ? "$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$" : "$[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$";
  const autres = s === "HCl"
    ? ["$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]-[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]+[\\mathrm{Cl^-}]=[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$"]
    : ["$[\\mathrm{Na^+}]=[\\mathrm{OH^-}]+[\\mathrm{H_3O^+}]$", "$[\\mathrm{Na^+}]=[\\mathrm{H_3O^+}]$", "$[\\mathrm{Na^+}]+[\\mathrm{OH^-}]=[\\mathrm{H_3O^+}]$"];
  return {
    id: "e07-d1", niveau: "decouverte", titre: "L'égalité des charges",
    consigne: `Quelle égalité traduit l'électroneutralité d'une solution de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"} dans l'eau ?`,
    donnees: [`Soluté : $${s === "HCl" ? "\\mathrm{HCl}" : "\\mathrm{NaOH}"}$`, "Ions présents : $\\mathrm{H_3O^+}$, $\\mathrm{OH^-}$ et les ions du soluté"],
    saisie: "choix", choix: placer(rng, bonne, autres),
    indices: ["Classe les ions : quels sont ceux qui portent une charge positive, quels sont ceux qui portent une charge négative ?", "Les charges positives d'un côté de l'égalité, les négatives de l'autre.", "Chaque ion porte une charge élémentaire : les concentrations s'additionnent sans coefficient."],
    correction: s === "HCl"
      ? "Charges positives : $\\mathrm{H_3O^+}$. Charges négatives : $\\mathrm{Cl^-}$ et $\\mathrm{OH^-}$. Donc $[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$."
      : "Charges positives : $\\mathrm{Na^+}$ et $\\mathrm{H_3O^+}$. Charges négatives : $\\mathrm{OH^-}$. Donc $[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
  };
};

const GRILLE_C = [1e-6, 2e-6, 2.5e-6, 4e-6];
const defi2 = (rng: () => number): Defi<E07> => {
  const s = choisir(rng, ["HCl", "NaOH"] as const);
  const C = choisir(rng, GRILLE_C);
  // Même convention que le bilan de la scène (e07-d3) : ε exact du bilan de référence, ε = Ke / [ion majoritaire].
  const ref = compositionReference(s, C, 25);
  const eps = s === "HCl" ? ref.oh : ref.h3o;
  const total = C + eps;
  const donnees = s === "HCl"
    ? [`$[\\mathrm{Cl^-}]=${texC(C, 5)}${U}$`, `$[\\mathrm{H_3O^+}]=${texC(total, 5)}${U}$`, "Température : $25\\ ^\\circ\\mathrm{C}$"]
    : [`$[\\mathrm{Na^+}]=${texC(C, 5)}${U}$`, `$[\\mathrm{OH^-}]=${texC(total, 5)}${U}$`, "Température : $25\\ ^\\circ\\mathrm{C}$"];
  return {
    id: "e07-d2", niveau: "application", titre: "Déduire l'ion minoritaire du bilan",
    consigne: s === "HCl"
      ? "Écris l'électroneutralité et déduis $[\\mathrm{OH^-}]$, en mol·L⁻¹ (notation scientifique acceptée, par exemple 5,0e-9)."
      : "Écris l'électroneutralité et déduis $[\\mathrm{H_3O^+}]$, en mol·L⁻¹ (notation scientifique acceptée, par exemple 5,0e-9).",
    donnees,
    saisie: "nombre", nombre: { attendu: eps, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 5,0e-9" },
    erreursTypiques: [{ valeur: total, tolRel: 0.001, message: "Tu as recopié la concentration la plus grande. Il faut soustraire pour isoler l'ion minoritaire." }],
    indices: [
      s === "HCl" ? "Écris $[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$." : "Écris $[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
      s === "HCl" ? "Isole $[\\mathrm{OH^-}]=[\\mathrm{H_3O^+}]-[\\mathrm{Cl^-}]$." : "Isole $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]-[\\mathrm{Na^+}]$.",
      "Soustrais les deux valeurs en gardant la même puissance de dix.",
    ],
    correction: s === "HCl"
      ? `$[\\mathrm{OH^-}]=[\\mathrm{H_3O^+}]-[\\mathrm{Cl^-}]=${texC(total, 5)}-${texC(C, 5)}=${texC(eps, 3)}${U}$. On retrouve $K_e/C=10^{-14}/${texC(C, 3)}$ à 1 % près.`
      : `$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]-[\\mathrm{Na^+}]=${texC(total, 5)}-${texC(C, 5)}=${texC(eps, 3)}${U}$. On retrouve $K_e/C=10^{-14}/${texC(C, 3)}$ à 1 % près.`,
  };
};

const defi3 = (rng: () => number): Defi<E07> => {
  const s = choisir(rng, ["HCl", "NaOH"] as const);
  const logC = choisir(rng, [-5, -4.5, -4, -3.5, -3, -2.5, -2, -1.5]);
  const C = 10 ** logC;
  return {
    id: "e07-d3", niveau: "application", titre: "Compléter le bilan ionique",
    consigne: `Complète le bilan ionique de cette solution de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"}, puis clique sur « Valider mon bilan ».`,
    donnees: [`Soluté : $${s === "HCl" ? "\\mathrm{HCl}" : "\\mathrm{NaOH}"}$`, `Concentration : $C=${texC(C)}${U}$`, "$\\varepsilon$ : concentration de l'ion minoritaire"],
    saisie: "etat",
    etat: {
      cible: (e) => e.valide && e.s === s && Math.abs(e.logC - logC) < 1e-9 && (["h3o", "oh", "na", "cl"] as const).every((k) => e[k] === REFERENCE[s][k]),
      depart: { s, logC, ...VIDE },
      consigneCommande: "Choisis, pour chaque ion, la valeur proposée, puis valide.",
    },
    indices: [
      s === "HCl" ? "Quels ions $\\mathrm{HCl}$ apporte-t-il ? Lesquels viennent seulement de l'eau ?" : "Quels ions $\\mathrm{NaOH}$ apporte-t-il ? Lesquels viennent seulement de l'eau ?",
      "L'ion qui ne vient pas du soluté et qui ne vient pas de l'eau est absent : mets 0.",
      s === "HCl" ? "Les ions hydronium viennent du soluté et de l'eau : $C+\\varepsilon$." : "Les ions hydroxyde viennent du soluté et de l'eau : $C+\\varepsilon$.",
    ],
    correction: s === "HCl"
      ? "$[\\mathrm{Cl^-}]=C$, $[\\mathrm{OH^-}]=\\varepsilon$, $[\\mathrm{H_3O^+}]=C+\\varepsilon$, $[\\mathrm{Na^+}]=0$ : on a bien $[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$."
      : "$[\\mathrm{Na^+}]=C$, $[\\mathrm{H_3O^+}]=\\varepsilon$, $[\\mathrm{OH^-}]=C+\\varepsilon$, $[\\mathrm{Cl^-}]=0$ : on a bien $[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
  };
};

const defi4 = (rng: () => number): Defi<E07> => {
  const s = choisir(rng, ["HCl", "NaOH"] as const);
  const k = choisir(rng, [2, 3, 4, 5]);
  const pH = s === "HCl" ? k : 14 - k;
  const nature = s === "HCl" ? "acide" : "basique";
  const bonne = `Elle est électriquement neutre et ${nature} ($\\mathrm{pH}=${pH}$ à $25\\ ^\\circ\\mathrm{C}$).`;
  const autres = [
    "Elle est neutre au sens acido-basique, car elle est électriquement neutre.",
    `Elle porte une charge globale ${s === "HCl" ? "positive" : "négative"}, car elle contient surtout des ions ${s === "HCl" ? "$\\mathrm{H_3O^+}$" : "$\\mathrm{OH^-}$"}.`,
    `Elle est ${nature}, donc elle ne peut pas être électriquement neutre.`,
  ];
  return {
    id: "e07-d4", niveau: "raisonnement", titre: "Électriquement neutre ou neutre ?",
    consigne: `Une solution de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"} a le pH indiqué à $25\\ ^\\circ\\mathrm{C}$. Quelle affirmation est correcte ?`,
    donnees: [`Soluté : $${s === "HCl" ? "\\mathrm{HCl}" : "\\mathrm{NaOH}"}$`, `Concentration : $C=10^{-${k}}${U}$`, `$\\mathrm{pH}=${pH}$`],
    saisie: "choix", choix: placer(rng, bonne, autres),
    indices: ["Distingue la charge globale de la solution et son caractère acide ou basique.", "Compare le pH à $7$ pour le caractère acide ou basique.", "Les charges positives et négatives se compensent toujours dans une solution."],
    correction: `Les charges positives et négatives se compensent : la solution est électriquement neutre. Son pH ${pH < 7 ? "inférieur" : "supérieur"} à 7 indique qu'elle est ${nature}. Les deux notions sont indépendantes.`,
  };
};

const defi5 = (rng: () => number): Defi<E07> => {
  const C = choisir(rng, [1e-6, 2e-6, 5e-6, 1e-5, 2e-5]);
  const eps = 1e-14 / C;
  const pct = (100 * eps) / (C + eps);
  return {
    id: "e07-d5", niveau: "raisonnement", titre: "Quelle part des ions hydronium vient de l'eau ?",
    consigne: "Dans une solution de $\\mathrm{HCl}$ très diluée, $[\\mathrm{H_3O^+}]=C+[\\mathrm{OH^-}]$. Calcule le pourcentage de $[\\mathrm{H_3O^+}]$ qui provient de l'eau, c'est-à-dire $100\\,[\\mathrm{OH^-}]/[\\mathrm{H_3O^+}]$ (arrondi à deux chiffres significatifs).",
    donnees: [`Concentration : $C=${texC(C)}${U}$`, "$[\\mathrm{OH^-}]\\approx K_e/C$ avec $K_e=10^{-14}$"],
    saisie: "nombre", nombre: { attendu: pct, tolRel: 0.04, unite: "%", invite: "Ex. 0,25" },
    erreursTypiques: [{ valeur: eps, tolRel: 0.02, message: "Tu as donné $[\\mathrm{OH^-}]$ en mol·L⁻¹ ; il faut le comparer à $[\\mathrm{H_3O^+}]$ puis multiplier par 100." }],
    indices: ["Calcule d'abord $[\\mathrm{OH^-}]=K_e/C$.", "Puis $[\\mathrm{H_3O^+}]=C+[\\mathrm{OH^-}]$.", "Divise $[\\mathrm{OH^-}]$ par $[\\mathrm{H_3O^+}]$ et multiplie par 100."],
    correction: `$[\\mathrm{OH^-}]=\\dfrac{10^{-14}}{${texC(C)}}=${texC(eps, 3)}${U}$ ; $[\\mathrm{H_3O^+}]=C+[\\mathrm{OH^-}]=${texC(C + eps, 4)}${U}$. La part due à l'eau vaut $100\\times\\dfrac{${texC(eps, 3)}}{${texC(C + eps, 4)}}\\approx${tn(pct, pct < 0.1 ? 4 : 3)}\\ \\%$.`,
  };
};

export const DEFIS_7: DefiGen<E07>[] = [
  { id: "e07-d1", niveau: "decouverte", tirer: defi1 },
  { id: "e07-d2", niveau: "application", tirer: defi2 },
  { id: "e07-d3", niveau: "application", tirer: defi3 },
  { id: "e07-d4", niveau: "raisonnement", tirer: defi4 },
  { id: "e07-d5", niveau: "raisonnement", tirer: defi5 },
];

export const EXEMPLES_7 = [
  { titre: "Bilan correct de $\\mathrm{HCl}$ à $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "HCl" as const, logC: -3, h3o: "C+e" as const, oh: "e" as const, na: "0" as const, cl: "C" as const, valide: true } },
  { titre: "Bilan correct de $\\mathrm{NaOH}$ à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "NaOH" as const, logC: -2, h3o: "e" as const, oh: "C+e" as const, na: "C" as const, cl: "0" as const, valide: true } },
  { titre: "Ion minoritaire oublié (HCl à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$)", etat: { s: "HCl" as const, logC: -6, h3o: "C+e" as const, oh: "0" as const, na: "0" as const, cl: "C" as const, valide: true } },
];
