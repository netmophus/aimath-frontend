/** Contenu pédagogique de l'expérience 2 : ionisation du chlorure d'hydrogène dans l'eau. */
import { qcm } from "@/components/labo-solutions-chimie/exp/02/partage";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { comptage, type E2 } from "./modele";

export const EQ2 = "$\\mathrm{HCl}_{(\\mathrm{g})}+\\mathrm{H_2O}_{(\\ell)}\\longrightarrow\\mathrm{H_3O^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$";
/** Nombre à virgule décimale pour KaTeX. */
const tx = (x: number, d: number) => (Number.isFinite(x) ? x.toFixed(d).replace(".", "{,}") : "0");

export const ETAPES_2: EtapeComprendre<E2>[] = [
  {
    titre: "1. Molécules de HCl et d'eau",
    quoi: "Une molécule de chlorure d'hydrogène $\\mathrm{HCl}$ (un atome H lié à un atome Cl) et une molécule d'eau $\\mathrm{H_2O}$ sont séparées.",
    pourquoi: "Le doublet de la liaison H–Cl est plus attiré par Cl : la liaison est polarisée ($\\delta^+$ sur H, $\\delta^-$ sur Cl).",
    propriete: "Un composé moléculaire polaire est formé de molécules neutres ; il ne contient aucun ion.",
    resultat: "Avant le contact : $0$ ion, des molécules neutres.",
    etat: { phase: 1, charges: true, n: 3, comparer: false },
    dureeMs: 4500,
  },
  {
    titre: "2. Interaction",
    quoi: "La molécule d'eau s'approche de la molécule $\\mathrm{HCl}$.",
    pourquoi: "L'oxygène de l'eau porte $\\delta^-$ : il attire l'hydrogène $\\delta^+$ de $\\mathrm{HCl}$.",
    propriete: "Des charges de signes opposés s'attirent ; l'eau est une molécule polaire.",
    resultat: "L'hydrogène de $\\mathrm{HCl}$ est attiré par l'oxygène de l'eau.",
    etat: { phase: 2, charges: true, n: 3, comparer: false },
    dureeMs: 4000,
  },
  {
    titre: "3. Transfert du proton",
    quoi: "La liaison H–Cl se rompt (pointillés) pendant qu'une liaison entre cet hydrogène et l'oxygène de l'eau se forme.",
    pourquoi: "Le doublet de la liaison H–Cl reste sur le chlore ; l'hydrogène part sans son électron de liaison, c'est-à-dire sous forme de proton $\\mathrm{H^+}$, et se fixe sur l'eau.",
    propriete: "Selon Brønsted, $\\mathrm{HCl}$ est ici le donneur de proton et l'eau l'accepteur. Le proton ne reste pas libre dans l'eau.",
    resultat: "Un proton est transféré de $\\mathrm{HCl}$ à $\\mathrm{H_2O}$ ; les atomes sont conservés.",
    etat: { phase: 3, charges: true, n: 3, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "4. Formation de H₃O⁺",
    quoi: "L'oxygène de l'ancienne molécule d'eau porte maintenant trois atomes d'hydrogène : c'est l'ion hydronium $\\mathrm{H_3O^+}$.",
    pourquoi: "$\\mathrm{H_2O}+\\mathrm{H^+}\\longrightarrow\\mathrm{H_3O^+}$ : l'ensemble porte une charge $+1$.",
    propriete: "L'ion hydronium est noté $\\mathrm{H_3O^+}$ ; un proton $\\mathrm{H^+}$ libre n'existe pas dans l'eau.",
    resultat: "Un ion $\\mathrm{H_3O^+}$ est formé (charge $+1$).",
    etat: { phase: 4, charges: true, n: 3, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "5. Formation de Cl⁻",
    quoi: "Le chlore, qui a gardé le doublet de la liaison, est devenu l'ion chlorure $\\mathrm{Cl^-}$.",
    pourquoi: "Il possède un électron de plus que l'atome de chlore neutre : sa charge est $-1$.",
    propriete: `Équation : ${EQ2}. Les éléments et la charge sont conservés.`,
    resultat: "Charge totale : $0$ avant ; $(+1)+(-1)=0$ après. Les ions n'existaient pas avant : ils se sont formés.",
    etat: { phase: 5, charges: true, n: 3, comparer: false },
    dureeMs: 5500,
  },
  {
    titre: "6. Dispersion des ions",
    quoi: "Les ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ s'écartent et se répartissent dans la solution (ici $3$ molécules $\\mathrm{HCl}$ ont réagi : $3$ ions de chaque sorte).",
    pourquoi: "L'agitation des particules les éloigne les unes des autres ; chaque ion est entouré de molécules d'eau.",
    propriete: "La réaction de $\\mathrm{HCl}$ avec l'eau est considérée comme totale dans le domaine du programme : c'est admis, l'animation ne le démontre pas.",
    resultat: "La solution contient des ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$, en même nombre : elle est électriquement neutre.",
    etat: { phase: 6, charges: true, n: 3, comparer: false },
    dureeMs: 5500,
  },
  {
    titre: "7. Comparaison avec NaOH",
    quoi: "Pour $\\mathrm{NaOH}$ solide, les ions existaient déjà dans le réseau : l'eau les sépare. Pour $\\mathrm{HCl}$, les ions se forment par transfert de proton.",
    pourquoi: "Un solide ionique contient déjà des ions ; un composé moléculaire polaire n'en contient pas.",
    propriete: "Ionisation moléculaire et dissolution ionique sont deux phénomènes différents.",
    resultat: "Dans les deux cas la solution contient des ions et reste électriquement neutre.",
    etat: { phase: 6, charges: true, n: 3, comparer: true },
    dureeMs: 5500,
  },
];

export const GUIDEES_2: ActiviteGuidee<E2>[] = [
  {
    id: "e02-g1",
    titre: "Quels ions se forment ?",
    situation: "Une molécule de chlorure d'hydrogène rencontre une molécule d'eau (simulation sur écran).",
    depart: { phase: 1, charges: true, n: 3, comparer: false },
    manipulation: "Fais avancer les phases jusqu'à la phase 5.",
    manipulee: (e) => e.phase === 5,
    prediction: { question: "Au cours du transfert, que devient l'atome d'hydrogène de $\\mathrm{HCl}$ ?", choix: ["Il part avec son électron de liaison et reste neutre", "Il part sans son électron de liaison, sous forme de proton, et se fixe sur l'oxygène de l'eau", "Il reste sur le chlore : c'est l'eau qui perd un hydrogène"], bonne: 1 },
    observation: (e) => (e.phase === 5 ? "Phase 5 : l'hydrogène de HCl a rejoint l'oxygène de l'eau sans son électron de liaison ; l'oxygène porte trois hydrogènes (ion H₃O⁺, charge +1) et le chlore est devenu l'ion Cl⁻ (charge −1)." : `Phase ${e.phase} : avance jusqu'à la phase 5 pour voir les deux ions formés.`),
    verification: "Suis l'hydrogène de $\\mathrm{HCl}$ des phases 2 à 5, compte les hydrogènes autour de l'oxygène en phase 5 et compare avec ta prédiction.",
    explication: "L'hydrogène de $\\mathrm{HCl}$ part comme proton et se fixe sur une molécule d'eau : cela forme $\\mathrm{H_3O^+}$. Le chlore garde le doublet de la liaison et devient $\\mathrm{Cl^-}$.",
    conclusion: `Équation d'ionisation : ${EQ2}.`,
  },
  {
    id: "e02-g2",
    titre: "Compter atomes et charges",
    situation: "Une équation de transformation doit conserver les éléments et la charge électrique.",
    depart: { phase: 3, charges: true, n: 2, comparer: false },
    manipulation: "Règle le nombre de molécules $\\mathrm{HCl}$ sur $4$, puis lis le tableau de comptage.",
    manipulee: (e) => e.n === 4,
    prediction: { question: "Pour $4$ molécules $\\mathrm{HCl}$ qui réagissent chacune avec une molécule d'eau, combien d'atomes d'hydrogène y a-t-il avant et après ?", choix: ["$8$ avant et $12$ après", "$12$ avant et $12$ après", "$4$ avant et $12$ après"], bonne: 1 },
    observation: (e) => {
      const c = comptage(e.n);
      return `Pour ${e.n} molécule(s) HCl : H ${c.atomesAvant.H} → ${c.atomesApres.H} ; O ${c.atomesAvant.O} → ${c.atomesApres.O} ; Cl ${c.atomesAvant.Cl} → ${c.atomesApres.Cl} ; charge ${c.chargeAvant} → ${c.chargeApres}.`;
    },
    verification: "Relis chaque ligne du tableau « Comptage avant → après » et compare avec ta prédiction.",
    explication: "Pour un groupe $\\mathrm{HCl}+\\mathrm{H_2O}$ : $1+2=3$ atomes H, que l'on retrouve dans $\\mathrm{H_3O^+}$. Pour $4$ groupes : $4\\times 3=12$ de chaque côté. Charge : $0$ avant, $4\\times(+1)+4\\times(-1)=0$ après.",
    conclusion: "L'ionisation de $\\mathrm{HCl}$ conserve les éléments et la charge, quel que soit le nombre de molécules.",
  },
  {
    id: "e02-g3",
    titre: "Que deviennent les ions ?",
    situation: "À la phase 5, un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{Cl^-}$ viennent d'être formés côte à côte.",
    depart: { phase: 4, charges: true, n: 3, comparer: false },
    manipulation: "Avance jusqu'à la phase 6 pour voir la solution.",
    manipulee: (e) => e.phase === 6,
    prediction: { question: "Que deviennent les ions formés ?", choix: ["Ils restent collés l'un à l'autre en une molécule $\\mathrm{HCl}$", "Ils se dispersent dans la solution, entourés de molécules d'eau", "Ils disparaissent"], bonne: 1 },
    observation: (e) => (e.phase === 6 ? `Phase 6 : ${e.n} ions H₃O⁺ et ${e.n} ions Cl⁻ sont répartis dans la solution ; leur nombre total est ${2 * e.n}.` : `Phase ${e.phase} : avance jusqu'à la phase 6.`),
    verification: "Compte les ions de chaque sorte dans la solution et compare leur nombre.",
    explication: "L'eau est un solvant polaire : elle entoure chaque ion et le maintient séparé. Il y a autant d'ions $\\mathrm{H_3O^+}$ que d'ions $\\mathrm{Cl^-}$, donc la solution est électriquement neutre. Que la réaction soit totale est admis dans le domaine du programme.",
    conclusion: "La solution de chlorure d'hydrogène contient des ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ dispersés.",
  },
  {
    id: "e02-g4",
    titre: "Ions déjà présents ou ions formés ?",
    situation: "Pour $\\mathrm{NaOH}$ solide, les ions existent dans le réseau. Qu'en est-il pour $\\mathrm{HCl}$ ?",
    depart: { phase: 1, charges: true, n: 3, comparer: false },
    manipulation: "Place la phase sur 6 et active « Comparer avec NaOH ».",
    manipulee: (e) => e.phase === 6 && e.comparer,
    prediction: { question: "Dans le tableau de comparaison, que lira-t-on à la ligne « Ions déjà présents ? » pour $\\mathrm{HCl}$ et pour $\\mathrm{NaOH}$ ?", choix: ["$\\mathrm{HCl}$ : non ; $\\mathrm{NaOH}$ : oui", "$\\mathrm{HCl}$ : oui ; $\\mathrm{NaOH}$ : non", "Oui pour les deux"], bonne: 0 },
    observation: (e) => (e.comparer ? "Tableau : HCl, ions déjà présents : non (ionisation moléculaire) ; NaOH, ions déjà présents : oui (dissolution ionique)." : "Active « Comparer avec NaOH » pour lire le tableau."),
    verification: "Compare les deux colonnes, ligne « Ions déjà présents ? ».",
    explication: "Une molécule $\\mathrm{HCl}$ est neutre. Ses ions n'apparaissent qu'avec l'eau, par rupture et formation de liaisons.",
    conclusion: "$\\mathrm{HCl}$ : formation d'ions par ionisation. $\\mathrm{NaOH}$ : séparation d'ions déjà présents.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

export const QUESTIONS_D1_2: Array<{ cle: string; q: string; bonne: string; fausses: string[] }> = [
  { cle: "ion", q: "Quel ion contenant de l'oxygène se forme quand $\\mathrm{HCl}$ réagit avec l'eau ?", bonne: "$\\mathrm{H_3O^+}$", fausses: ["$\\mathrm{OH^-}$", "$\\mathrm{O^{2-}}$", "$\\mathrm{Na^+}$"] },
  { cle: "phase", q: "À quelle phase l'ion $\\mathrm{H_3O^+}$ est-il formé ?", bonne: "Phase 4", fausses: ["Phase 1", "Phase 2", "Phase 6"] },
  { cle: "avant", q: "Que contient le chlorure d'hydrogène avant d'être en contact avec l'eau ?", bonne: "Des molécules neutres, sans ions", fausses: ["Des ions $\\mathrm{H^+}$ et $\\mathrm{Cl^-}$", "Un réseau d'ions", "Des ions $\\mathrm{H_3O^+}$"] },
  { cle: "chlorure", q: "Quelle est la charge de l'ion formé à partir de l'atome de chlore ?", bonne: "$-1$ ($\\mathrm{Cl^-}$)", fausses: ["$+1$", "$0$", "$-2$"] },
  { cle: "disp", q: "Que se passe-t-il en phase 6 ?", bonne: "Les ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ se dispersent dans la solution", fausses: ["Les ions se recombinent en molécules $\\mathrm{HCl}$", "Les atomes d'oxygène disparaissent", "Les ions $\\mathrm{Cl^-}$ se transforment en $\\mathrm{OH^-}$"] },
];

const defi1: DefiGen<E2> = {
  id: "e02-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1_2);
    return {
      id: "e02-d1",
      niveau: "decouverte",
      titre: "Lire l'ionisation de HCl",
      consigne: q.q,
      donnees: ["Aide-toi des six phases de l'animation."],
      saisie: "choix",
      choix: qcm(r, q.bonne, q.fausses),
      indices: ["Regarde les phases 1 à 6 et les charges affichées.", "Relis la légende de la phase concernée."],
      correction: `Réponse : « ${q.bonne} ».\nÉquation : ${EQ2}. Les ions se forment par transfert de proton avec l'eau (phases 3 à 5), puis se dispersent (phase 6).`,
    };
  },
};

export const CONCENTRATIONS_D2: Array<{ n: number; V: number }> = [
  { n: 0.01, V: 0.5 },
  { n: 0.02, V: 0.25 },
  { n: 0.005, V: 0.1 },
  { n: 0.04, V: 2 },
  { n: 0.05, V: 2 },
];

const defi2: DefiGen<E2> = {
  id: "e02-d2",
  niveau: "application",
  tirer: (r) => {
    const k = entier(r, 2, 12);
    const v = entier(r, 0, 4);
    const eq = `Équation : ${EQ2}`;
    if (v === 0) {
      return {
        id: "e02-d2", niveau: "application", titre: "Atomes d'hydrogène avant la transformation",
        consigne: "Combien d'atomes d'hydrogène contiennent ces entités en tout, avant la transformation ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ et $${k}$ molécules $\\mathrm{H_2O}$ réagissent.`, eq],
        saisie: "nombre", nombre: { attendu: 3 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * k, tolRel: 0.001, message: "Tu as oublié les hydrogènes des molécules $\\mathrm{HCl}$." }, { valeur: k, tolRel: 0.001, message: "Tu n'as compté que les atomes des molécules $\\mathrm{HCl}$." }],
        indices: ["Combien d'atomes H dans une molécule $\\mathrm{HCl}$ ? dans une molécule $\\mathrm{H_2O}$ ?", "Additionne, puis multiplie par le nombre de groupes $\\mathrm{HCl}+\\mathrm{H_2O}$."],
        correction: `Un groupe $\\mathrm{HCl}+\\mathrm{H_2O}$ contient $1+2=3$ atomes H.\n$3\\times ${k} = ${3 * k}$ atomes.`,
      };
    }
    if (v === 1) {
      return {
        id: "e02-d2", niveau: "application", titre: "Atomes d'hydrogène après la transformation",
        consigne: "Combien d'atomes d'hydrogène contiennent les ions $\\mathrm{H_3O^+}$ formés ?",
        donnees: [`Il se forme $${k}$ ions $\\mathrm{H_3O^+}$ et $${k}$ ions $\\mathrm{Cl^-}$.`],
        saisie: "nombre", nombre: { attendu: 3 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Chaque ion $\\mathrm{H_3O^+}$ contient trois atomes d'hydrogène." }],
        indices: ["Lis la formule $\\mathrm{H_3O^+}$ : indice de H ?", "Multiplie par le nombre d'ions."],
        correction: `Un ion $\\mathrm{H_3O^+}$ contient $3$ atomes H.\n$3\\times ${k} = ${3 * k}$ atomes.`,
      };
    }
    if (v === 2) {
      return {
        id: "e02-d2", niveau: "application", titre: "Nombre d'ions formés",
        consigne: "Combien d'ions se forment en tout ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ réagissent complètement avec l'eau.`, eq],
        saisie: "nombre", nombre: { attendu: 2 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Chaque molécule $\\mathrm{HCl}$ forme deux ions : $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$." }],
        indices: ["Combien d'ions une molécule $\\mathrm{HCl}$ forme-t-elle ?", "Multiplie par le nombre de molécules."],
        correction: `Une molécule $\\mathrm{HCl}$ forme $1$ ion $\\mathrm{H_3O^+}$ et $1$ ion $\\mathrm{Cl^-}$, soit $2$ ions.\n$2\\times ${k} = ${2 * k}$ ions.`,
      };
    }
    if (v === 3) {
      return {
        id: "e02-d2", niveau: "application", titre: "Charge totale après la transformation",
        consigne: "Quelle est la charge totale (en $e$) de l'ensemble des ions formés ?",
        donnees: [`Il se forme $${k}$ ions $\\mathrm{H_3O^+}$ (charge $+1$ chacun) et $${k}$ ions $\\mathrm{Cl^-}$ (charge $-1$ chacun).`],
        saisie: "nombre", nombre: { attendu: 0, tolAbs: 0.001, unite: "e" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "N'oublie pas les charges négatives des ions chlorure." }],
        indices: ["Additionne les charges positives et négatives.", "Les deux sortes d'ions sont en même nombre."],
        correction: `$${k}\\times(+1)+${k}\\times(-1)=0$.\nLa charge est conservée : elle valait $0$ avant la transformation.`,
      };
    }
    const c = choisir(r, CONCENTRATIONS_D2);
    const attendu = c.n / c.V;
    return {
      id: "e02-d2", niveau: "application", titre: "Concentration en ions hydronium",
      consigne: "Calcule la concentration en ions $\\mathrm{H_3O^+}$ de la solution obtenue.",
      donnees: [`$n(\\mathrm{HCl})=${tx(c.n, 3)}\\ \\mathrm{mol}$ réagissent avec l'eau pour donner un volume $V=${tx(c.V, 2)}\\ \\mathrm{L}$ de solution.`, "La réaction est considérée comme totale (admis dans le domaine du programme)."],
      saisie: "nombre", nombre: { attendu, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 0,020" },
      erreursTypiques: [{ valeur: c.n * c.V, tolRel: 0.02, message: "Tu as multiplié par le volume : une concentration est une quantité divisée par un volume." }],
      indices: ["Combien d'ions $\\mathrm{H_3O^+}$ chaque molécule $\\mathrm{HCl}$ forme-t-elle ?", "$n(\\mathrm{H_3O^+})=n(\\mathrm{HCl})$.", "$[\\mathrm{H_3O^+}]=n(\\mathrm{H_3O^+})/V$."],
      correction: `Chaque molécule $\\mathrm{HCl}$ forme un ion $\\mathrm{H_3O^+}$ : $n(\\mathrm{H_3O^+})=${tx(c.n, 3)}\\ \\mathrm{mol}$.\n$[\\mathrm{H_3O^+}]=n/V=${tx(c.n, 3)}/${tx(c.V, 2)}=${tx(attendu, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  },
};

export const AFFIRMATIONS_D3_2: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "dejaIons", texte: "Comme $\\mathrm{NaOH}$ solide, le chlorure d'hydrogène contient déjà des ions avant d'être mis dans l'eau.", vraie: false, explication: "$\\mathrm{HCl}$ est formé de molécules neutres ; ses ions se forment avec l'eau." },
  { cle: "transfo", texte: "L'ionisation de $\\mathrm{HCl}$ est une transformation chimique : des liaisons sont rompues et d'autres formées.", vraie: true, explication: "La liaison H–Cl se rompt et une liaison O–H se forme." },
  { cle: "charge", texte: "Dans l'équation d'ionisation, la charge est conservée : $0$ avant et $(+1)+(-1)=0$ après.", vraie: true, explication: "Les deux ions formés ont des charges opposées et la même quantité." },
  { cle: "eau", texte: "L'eau ne joue aucun rôle dans la formation des ions à partir de $\\mathrm{HCl}$.", vraie: false, explication: "Sans eau, $\\mathrm{HCl}$ reste moléculaire ; l'eau reçoit un proton et forme $\\mathrm{H_3O^+}$." },
  { cle: "libre", texte: "Dans l'eau, l'hydrogène de $\\mathrm{HCl}$ existe sous forme d'ion $\\mathrm{H^+}$ isolé.", vraie: false, explication: "$\\mathrm{H^+}$ s'associe à une molécule d'eau et forme l'ion hydronium $\\mathrm{H_3O^+}$." },
  { cle: "total", texte: "L'animation démontre que la réaction de $\\mathrm{HCl}$ avec l'eau est totale.", vraie: false, explication: "Le caractère total est admis dans le domaine du programme ; l'animation n'en fait pas la démonstration." },
];

export const PHASES_D3_2: Array<{ phase: number; texte: string }> = [
  { phase: 2, texte: "la molécule d'eau est arrivée au contact de $\\mathrm{HCl}$ mais aucune liaison n'est encore rompue" },
  { phase: 3, texte: "la liaison H–Cl est en train de se rompre" },
  { phase: 4, texte: "l'ion $\\mathrm{H_3O^+}$ vient d'être formé" },
  { phase: 5, texte: "les deux ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ sont formés mais côte à côte" },
  { phase: 6, texte: "les ions se répartissent dans la solution" },
];

const defi3: DefiGen<E2> = {
  id: "e02-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const a = choisir(r, AFFIRMATIONS_D3_2);
    return {
      id: "e02-d3", niveau: "raisonnement", titre: "Juger une affirmation",
      consigne: "Cette affirmation sur l'ionisation de $\\mathrm{HCl}$ est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Compare avec la dissolution de $\\mathrm{NaOH}$ solide.", "Vérifie atomes et charges avec le tableau de comptage."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

const defi4: DefiGen<E2> = {
  id: "e02-d4",
  niveau: "application",
  tirer: (r) => {
    if (r() < 0.5) {
      const k = entier(r, 1, 6);
      return {
        id: "e02-d4", niveau: "application", titre: "Régler le tableau de comptage",
        consigne: `Règle la scène sur la phase 6 pour que le tableau indique ${2 * k} ions formés.`,
        donnees: ["Le nombre d'ions formés est lu dans la ligne « Ions formés » du tableau."],
        saisie: "etat",
        etat: { cible: (e: E2) => e.phase === 6 && comptage(e.n).ionsFormes === 2 * k, depart: { phase: 1, charges: true, n: 3, comparer: false }, consigneCommande: "Choisis la phase avec les boutons et le nombre de molécules avec le curseur." },
        indices: ["Chaque molécule $\\mathrm{HCl}$ forme deux ions.", "Divise le nombre d'ions voulu par $2$."],
        correction: `$${2 * k}/2=${k}$ molécules $\\mathrm{HCl}$, et la phase 6.`,
      };
    }
    const p = choisir(r, PHASES_D3_2);
    return {
      id: "e02-d4", niveau: "application", titre: "Repérer une étape",
      consigne: `Règle la scène sur la phase où ${p.texte}.`,
      donnees: ["Les phases sont numérotées de 1 à 6."],
      saisie: "etat",
      etat: { cible: (e: E2) => e.phase === p.phase, depart: { phase: 1, charges: true, n: 3, comparer: false }, consigneCommande: "Choisis la phase avec le curseur ou les boutons." },
      indices: ["Relis la légende de chaque phase sous la figure.", "Les pointillés indiquent une liaison qui se rompt ou se forme."],
      correction: `C'est la phase ${p.phase}.\nLa légende de cette phase correspond à la situation décrite.`,
    };
  },
};

export const EQUATIONS_D5_2 = {
  bonne: "$\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl^-}$",
  fausses: [
    "$\\mathrm{HCl+H_2O\\longrightarrow H_3O+Cl}$",
    "$\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl}$",
    "$\\mathrm{HCl+H_2O\\longrightarrow H_2O^++Cl^-}$",
  ],
};

const defi5: DefiGen<E2> = {
  id: "e02-d5",
  niveau: "raisonnement",
  tirer: (r) => ({
    id: "e02-d5", niveau: "raisonnement", titre: "Choisir la bonne équation",
    consigne: "Quelle équation décrit la réaction de $\\mathrm{HCl}$ avec l'eau ?",
    donnees: ["Une équation correcte conserve les éléments et la charge électrique."],
    saisie: "choix", choix: qcm(r, EQUATIONS_D5_2.bonne, EQUATIONS_D5_2.fausses),
    indices: ["Compte les atomes H et O de chaque côté.", "Vérifie que la somme des charges est la même des deux côtés.", "L'ion formé avec l'eau contient trois atomes d'hydrogène."],
    correction: `La bonne équation est ${EQUATIONS_D5_2.bonne}.\nLes autres écritures oublient une charge, perdent un hydrogène ou n'ont pas la même charge de chaque côté.`,
  }),
};

export const DEFIS_2: DefiGen<E2>[] = [defi1, defi2, defi3, defi4, defi5];

export const EXEMPLES_2: Array<{ titre: string; etat: Partial<E2> }> = [
  { titre: "Une molécule $\\mathrm{HCl}$ et une molécule d'eau", etat: { phase: 1, n: 1, charges: true, comparer: false } },
  { titre: "L'ion $\\mathrm{H_3O^+}$ vient de se former", etat: { phase: 4, n: 1, charges: true, comparer: false } },
  { titre: "$5$ molécules $\\mathrm{HCl}$ : ions dispersés", etat: { phase: 6, n: 5, charges: true, comparer: false } },
];
