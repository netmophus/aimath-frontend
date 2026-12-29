/** Contenu pédagogique de l'expérience 3 : dissolution de l'hydroxyde de sodium solide. */
import { qcm } from "@/components/labo-solutions-chimie/exp/02/partage";
import { choisir, entier, type Rng } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { TEX_EQUATION_NAOH, ionsLiberes, type E3 } from "./modele";

const EQ = `$${TEX_EQUATION_NAOH}$`;
const M_NAOH = 40.0;
/** Nombre à virgule décimale pour KaTeX (la virgule est protégée par des accolades). */
const tx = (x: number, d: number) => (Number.isFinite(x) ? x.toFixed(d).replace(".", "{,}") : "0");

export const ETAPES_3: EtapeComprendre<E3>[] = [
  {
    titre: "1. Le solide NaOH(s)",
    quoi: "Avant d'être mis dans l'eau, l'hydroxyde de sodium solide est un réseau où les ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ alternent.",
    pourquoi: "Les charges opposées s'attirent : chaque ion $\\mathrm{Na^+}$ est entouré d'ions $\\mathrm{OH^-}$, et réciproquement.",
    propriete: "Un solide ionique est un réseau d'ions ; il ne contient pas de molécules $\\mathrm{NaOH}$ isolées.",
    resultat: "Le solide contient déjà des ions, en nombres égaux de charges opposées : il est électriquement neutre.",
    etat: { n: 4, phase: 1, comparer: false },
    dureeMs: 4500,
  },
  {
    titre: "2. Dans l'eau",
    quoi: "Le solide est introduit dans l'eau, au contact des molécules d'eau.",
    pourquoi: "Les molécules d'eau sont en mouvement permanent et touchent la surface du solide.",
    propriete: "La molécule d'eau est polaire : l'oxygène porte une charge partielle $\\delta^-$, les hydrogènes une charge partielle $\\delta^+$.",
    resultat: "Le contact entre l'eau et les ions de surface est établi.",
    etat: { n: 4, phase: 2, comparer: false },
    dureeMs: 4000,
  },
  {
    titre: "3. L'eau s'oriente",
    quoi: "Les molécules d'eau se placent autour des ions de surface : le côté O vers $\\mathrm{Na^+}$, le côté H vers $\\mathrm{OH^-}$.",
    pourquoi: "Une charge partielle $\\delta^-$ est attirée par un ion positif, une charge partielle $\\delta^+$ par un ion négatif.",
    propriete: "Des charges de signes opposés s'attirent ; l'eau est un solvant polaire.",
    resultat: "Chaque ion de surface est entouré de molécules d'eau orientées, mais n'est pas encore séparé.",
    etat: { n: 4, phase: 3, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "4. Les ions se séparent",
    quoi: "Les ions de surface quittent le réseau, entourés de molécules d'eau.",
    pourquoi: "L'attraction exercée par l'eau compense l'attraction des ions voisins dans le réseau.",
    propriete: "La dissolution sépare des ions qui existent déjà ; aucun ion n'est créé et aucun atome ne change.",
    resultat: "Le compteur d'ions libérés augmente : seuls les ions de surface sont partis.",
    etat: { n: 4, phase: 4, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "5. Les ions se dispersent",
    quoi: "Les ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ se répartissent dans toute l'eau.",
    pourquoi: "L'agitation des particules les éloigne les unes des autres ; chaque ion reste entouré de molécules d'eau.",
    propriete: "Les ions dispersés sont notés avec l'indice $(\\mathrm{aq})$ : chaque ion reste entouré de molécules d'eau.",
    resultat: "Tous les ions du réseau sont libérés : le réseau n'existe plus.",
    etat: { n: 4, phase: 5, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "6. Bilan de la dissolution",
    quoi: `La transformation s'écrit ${EQ}.`,
    pourquoi: "Une unité $\\mathrm{NaOH}$ du solide libère un ion $\\mathrm{Na^+}$ et un ion $\\mathrm{OH^-}$.",
    propriete: "Les éléments et la charge électrique sont conservés : $0$ à gauche, $(+1)+(-1)=0$ à droite.",
    resultat: "Pour $4$ unités dessinées : $4$ ions $\\mathrm{Na^+}$, $4$ ions $\\mathrm{OH^-}$, soit $8$ ions libérés et une charge totale nulle.",
    etat: { n: 4, phase: 6, comparer: false },
    dureeMs: 5500,
  },
  {
    titre: "7. Comparaison avec HCl",
    quoi: "Pour $\\mathrm{NaOH}$, les ions existaient déjà dans le solide : l'eau les sépare. Pour $\\mathrm{HCl}$, les ions se forment par un transfert de proton avec l'eau.",
    pourquoi: "$\\mathrm{NaOH}$ est un solide ionique ; $\\mathrm{HCl}$ est formé de molécules neutres.",
    propriete: "Dissolution ionique et ionisation moléculaire sont deux phénomènes différents ; dans les deux cas la solution contient des ions.",
    resultat: "Dans les deux cas la solution obtenue reste électriquement neutre dans son ensemble.",
    etat: { n: 4, phase: 6, comparer: true },
    dureeMs: 5500,
  },
  {
    titre: "8. Précautions réelles",
    quoi: "Le solide $\\mathrm{NaOH}$ absorbe l'humidité de l'air (il est hygroscopique : il capte la vapeur d'eau qui l'entoure) et sa dissolution dégage de la chaleur (elle est exothermique).",
    pourquoi: "Les ions sont fortement attirés par l'eau : cette interaction libère de l'énergie et fixe l'eau de l'air sur le solide.",
    propriete: "Une solution de soude est corrosive : seule une personne formée peut la préparer, dans un laboratoire encadré.",
    resultat: "Ce laboratoire est virtuel : toute manipulation réelle est réservée à l'enseignant et aux procédures de sécurité.",
    etat: { n: 4, phase: 6, comparer: false },
    dureeMs: 5500,
  },
];

export const GUIDEES_3: ActiviteGuidee<E3>[] = [
  {
    id: "e03-g1",
    titre: "Que devient le réseau ?",
    situation: "Un morceau de $\\mathrm{NaOH}$ solide va être plongé dans l'eau (simulation sur écran, $4$ unités dessinées).",
    depart: { n: 4, phase: 1, comparer: false },
    manipulation: "Fais avancer l'animation jusqu'à la phase 6 avec « Phase suivante ».",
    manipulee: (e) => e.phase === 6,
    prediction: {
      question: "Que contient la solution obtenue à la fin ?",
      choix: ["Des molécules $\\mathrm{NaOH}$ isolées", "Des ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ entourés de molécules d'eau", "Des atomes de sodium, d'oxygène et d'hydrogène séparés"],
      bonne: 1,
    },
    observation: (e) => (e.phase === 6 ? `Phase 6 : ${ionsLiberes(e.n, 6).total} ions libérés (${ionsLiberes(e.n, 6).na} ions Na⁺ et ${ionsLiberes(e.n, 6).oh} ions OH⁻), chacun entouré de molécules d'eau ; le réseau a disparu.` : `Phase ${e.phase} : avance jusqu'à la phase 6 pour lire la solution obtenue.`),
    verification: "Compare ce que tu vois dans le bécher en phase 6 avec ta prédiction.",
    explication: "Le solide est déjà formé d'ions. L'eau les sépare et les disperse ; aucun ion nouveau n'est créé.",
    conclusion: `Équation de dissolution : ${EQ}.`,
  },
  {
    id: "e03-g2",
    titre: "Compter les ions libérés",
    situation: "Le compteur d'ions libérés suit l'avancement de la dissolution.",
    depart: { n: 2, phase: 1, comparer: false },
    manipulation: "Règle le curseur sur $5$ unités $\\mathrm{NaOH}$ et amène la phase à 6.",
    manipulee: (e) => e.n === 5 && e.phase === 6,
    prediction: {
      question: "Combien d'ions sont libérés au total quand $5$ unités $\\mathrm{NaOH}$ se dissolvent ?",
      choix: ["$5$ ions", "$10$ ions", "$15$ ions"],
      bonne: 1,
    },
    observation: (e) => (e.n === 5 && e.phase === 6 ? `Compteur : ${ionsLiberes(5, 6).na} ions Na⁺ + ${ionsLiberes(5, 6).oh} ions OH⁻ = ${ionsLiberes(5, 6).total} ions libérés ; charge totale ${ionsLiberes(5, 6).charge}.` : `Règle n = 5 et la phase 6 (actuellement n = ${e.n}, phase ${e.phase}) pour lire le compteur.`),
    verification: "Lis le tableau « Compteur d'ions » et compare avec ta prédiction.",
    explication: "Chaque unité $\\mathrm{NaOH}$ libère $1$ ion $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{OH^-}$ : $5\\times 2=10$ ions. Les charges se compensent : $5\\times(+1)+5\\times(-1)=0$.",
    conclusion: "Le nombre d'ions libérés vaut deux fois le nombre d'unités dissoutes, et la charge totale reste nulle.",
  },
  {
    id: "e03-g3",
    titre: "Dissolution ou ionisation ?",
    situation: "Pour $\\mathrm{HCl}$, l'eau provoque un transfert de proton. Qu'en est-il pour $\\mathrm{NaOH}$ ?",
    depart: { n: 4, phase: 1, comparer: false },
    manipulation: "Place la phase sur 6 et active « Comparer avec HCl ».",
    manipulee: (e) => e.phase === 6 && e.comparer,
    prediction: {
      question: "Dans le tableau de comparaison, comment la formation des ions de $\\mathrm{NaOH}$ se distingue-t-elle de celle des ions de $\\mathrm{HCl}$ ?",
      choix: ["Pour $\\mathrm{NaOH}$ l'eau sépare des ions déjà présents ; pour $\\mathrm{HCl}$ les ions se forment par transfert de proton", "Dans les deux cas, les ions se forment par transfert de proton avec l'eau", "Pour $\\mathrm{NaOH}$ les ions se forment par transfert de proton ; pour $\\mathrm{HCl}$ l'eau sépare des ions déjà présents"],
      bonne: 0,
    },
    observation: (e) => (e.comparer ? "Tableau : NaOH, ions déjà présents : oui (dissolution ionique) ; HCl, ions déjà présents : non (ionisation moléculaire)." : "Active « Comparer avec HCl » pour lire le tableau."),
    verification: "Lis la ligne « Ions déjà présents ? » du tableau et compare les deux colonnes.",
    explication: "$\\mathrm{NaOH}$ est un solide ionique : ses ions existent avant l'eau. $\\mathrm{HCl}$ est moléculaire : ses ions se forment par transfert de proton avec l'eau.",
    conclusion: "Dissoudre un solide ionique sépare des ions existants ; ioniser un composé moléculaire crée des ions.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

export const QUESTIONS_D1_3: Array<{ cle: string; q: string; bonne: string; fausses: string[] }> = [
  { cle: "solide", q: "Que contient le solide $\\mathrm{NaOH}$ avant d'être mis dans l'eau ?", bonne: "Un réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", fausses: ["Des molécules $\\mathrm{NaOH}$ isolées", "Des atomes de sodium, d'oxygène et d'hydrogène séparés", "Des ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$"] },
  { cle: "ions", q: "Quels ions sont libérés quand $\\mathrm{NaOH}$ solide se dissout dans l'eau ?", bonne: "$\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", fausses: ["$\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$", "$\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$", "$\\mathrm{Na^{2+}}$ et $\\mathrm{O^{2-}}$"] },
  { cle: "nom", q: "Comment nomme-t-on la séparation et la dispersion dans l'eau des ions d'un solide ionique ?", bonne: "Une dissolution", fausses: ["Une ionisation moléculaire", "Une combustion", "Une évaporation"] },
  { cle: "phase", q: "À quelle phase de l'animation les ions de surface se séparent-ils du réseau ?", bonne: "Phase 4", fausses: ["Phase 1", "Phase 2", "Phase 6"] },
  { cle: "eau", q: "Pourquoi les molécules d'eau peuvent-elles entourer des ions ?", bonne: "Elles sont polaires : l'oxygène porte $\\delta^-$ et les hydrogènes $\\delta^+$", fausses: ["Elles sont chargées $+1$", "Elles contiennent des ions $\\mathrm{Na^+}$", "Elles sont solides à température ambiante"] },
];

const defi1: DefiGen<E3> = {
  id: "e03-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1_3);
    return {
      id: "e03-d1",
      niveau: "decouverte",
      titre: "Lire la dissolution de NaOH",
      consigne: q.q,
      donnees: ["Aide-toi des six phases de l'animation."],
      saisie: "choix",
      choix: qcm(r, q.bonne, q.fausses),
      indices: ["Regarde les phases 1 à 6 et les légendes.", "Relis la légende de la phase concernée."],
      correction: `Réponse : « ${q.bonne} ».\nÉquation : ${EQ}. Les ions existent déjà dans le solide ; l'eau les sépare (phases 3 à 5).`,
    };
  },
};

export const MASSES_D2_3 = [2.0, 4.0, 8.0, 10.0, 20.0];
export const QUANTITES_D2_3 = [0.05, 0.1, 0.2, 0.25, 0.4];

const defi2: DefiGen<E3> = {
  id: "e03-d2",
  niveau: "application",
  tirer: (r) => {
    const v = entier(r, 0, 3);
    if (v === 0) {
      const k = entier(r, 2, 12);
      return {
        id: "e03-d2", niveau: "application", titre: "Ions libérés par k unités",
        consigne: "Combien d'ions sont libérés en tout ?",
        donnees: [`$${k}$ unités $\\mathrm{NaOH}$ du solide se dissolvent complètement.`, `Équation : ${EQ}`],
        saisie: "nombre", nombre: { attendu: 2 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Chaque unité libère deux ions : un ion $\\mathrm{Na^+}$ et un ion $\\mathrm{OH^-}$." }],
        indices: ["Combien d'ions une unité $\\mathrm{NaOH}$ libère-t-elle ?", "Multiplie par le nombre d'unités."],
        correction: `Une unité libère $1$ ion $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{OH^-}$, soit $2$ ions.\n$2\\times ${k} = ${2 * k}$ ions.`,
      };
    }
    if (v === 1) {
      const m = choisir(r, MASSES_D2_3);
      const n = m / M_NAOH;
      return {
        id: "e03-d2", niveau: "application", titre: "Quantité d'ions hydroxyde libérés",
        consigne: "Calcule la quantité d'ions $\\mathrm{OH^-}$ libérés.",
        donnees: [`Une masse $m=${tx(m, 1)}\\ \\mathrm{g}$ de $\\mathrm{NaOH}$ solide se dissout complètement.`, "Masse molaire : $M(\\mathrm{NaOH})=40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$."],
        saisie: "nombre", nombre: { attendu: n, tolRel: 0.02, unite: "mol", invite: "Ex. 0,25" },
        erreursTypiques: [{ valeur: m * M_NAOH, tolRel: 0.02, message: "Tu as multiplié par $M$ : pour une quantité de matière, divise la masse par $M$." }],
        indices: ["Quelle relation relie $n$, $m$ et $M$ ?", "$n(\\mathrm{NaOH})=m/M$.", "Une unité $\\mathrm{NaOH}$ libère un ion $\\mathrm{OH^-}$ : même quantité."],
        correction: `$n(\\mathrm{NaOH})=m/M=${tx(m, 1)}/40{,}0=${tx(n, 3)}\\ \\mathrm{mol}$.\nChaque unité libère un ion $\\mathrm{OH^-}$ : $n(\\mathrm{OH^-})=${tx(n, 3)}\\ \\mathrm{mol}$.`,
      };
    }
    if (v === 2) {
      const n = choisir(r, QUANTITES_D2_3);
      return {
        id: "e03-d2", niveau: "application", titre: "Quantité totale d'ions libérés",
        consigne: "Quelle est la quantité totale d'ions libérés (ions $\\mathrm{Na^+}$ et ions $\\mathrm{OH^-}$) ?",
        donnees: [`$n(\\mathrm{NaOH})=${tx(n, 2)}\\ \\mathrm{mol}$ se dissolvent complètement.`, `Équation : ${EQ}`],
        saisie: "nombre", nombre: { attendu: 2 * n, tolRel: 0.02, unite: "mol", invite: "Ex. 0,50" },
        erreursTypiques: [{ valeur: n, tolRel: 0.02, message: "Tu n'as compté qu'une sorte d'ions : il y a aussi les ions de l'autre signe." }],
        indices: ["Combien de moles d'ions $\\mathrm{Na^+}$ ? d'ions $\\mathrm{OH^-}$ ?", "Additionne les deux quantités."],
        correction: `$n(\\mathrm{Na^+})=n(\\mathrm{OH^-})=${tx(n, 2)}\\ \\mathrm{mol}$.\nTotal : $2\\times ${tx(n, 2)}=${tx(2 * n, 2)}\\ \\mathrm{mol}$.`,
      };
    }
    const k = entier(r, 2, 12);
    return {
      id: "e03-d2", niveau: "application", titre: "Charge totale des ions libérés",
      consigne: "Quelle est la charge totale (en $e$) de l'ensemble des ions libérés ?",
      donnees: [`$${k}$ ions $\\mathrm{Na^+}$ (charge $+1$ chacun) et $${k}$ ions $\\mathrm{OH^-}$ (charge $-1$ chacun) sont libérés.`],
      saisie: "nombre", nombre: { attendu: 0, tolAbs: 0.001, unite: "e" },
      erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "N'oublie pas les charges négatives des ions $\\mathrm{OH^-}$." }],
      indices: ["Additionne les charges positives et négatives.", "Les deux sortes d'ions sont en même nombre."],
      correction: `$${k}\\times(+1)+${k}\\times(-1)=0$.\nLa charge est conservée : le solide était électriquement neutre.`,
    };
  },
};

export const AFFIRMATIONS_D3_3: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "molecules", texte: "Le solide $\\mathrm{NaOH}$ est formé de molécules $\\mathrm{NaOH}$ isolées qui se séparent dans l'eau.", vraie: false, explication: "C'est un réseau d'ions : il n'existe pas de molécule $\\mathrm{NaOH}$ isolée dans le solide." },
  { cle: "alternance", texte: "Dans le réseau de $\\mathrm{NaOH}$, les ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ alternent.", vraie: true, explication: "Chaque ion est entouré d'ions de signe opposé : c'est ce qui assure la cohésion du réseau." },
  { cle: "conserve", texte: "La dissolution de $\\mathrm{NaOH}$ conserve les éléments et la charge électrique.", vraie: true, explication: "$0$ à gauche ; $(+1)+(-1)=0$ à droite ; chaque atome se retrouve des deux côtés." },
  { cle: "ionisation", texte: "La dissolution de $\\mathrm{NaOH}$ est une ionisation moléculaire, comme celle de $\\mathrm{HCl}$.", vraie: false, explication: "Les ions de $\\mathrm{NaOH}$ existent déjà dans le solide : l'eau les sépare, elle n'en crée pas." },
  { cle: "charge", texte: "La solution obtenue porte une charge positive, puisqu'elle contient des ions $\\mathrm{Na^+}$.", vraie: false, explication: "Elle contient autant de charges positives que négatives : elle reste électriquement neutre." },
  { cle: "eau", texte: "Après la dissolution, les ions restent entourés de molécules d'eau.", vraie: true, explication: "Les ions dispersés restent entourés de molécules d'eau, ce que l'indice $(\\mathrm{aq})$ rappelle." },
];

export const PHASES_D3_3: Array<{ phase: number; texte: string }> = [
  { phase: 2, texte: "le solide vient d'être introduit dans l'eau, sans que les molécules d'eau soient encore orientées" },
  { phase: 3, texte: "les molécules d'eau s'orientent autour des ions de surface" },
  { phase: 4, texte: "les ions de surface se séparent du réseau" },
  { phase: 6, texte: "la solution est obtenue et le réseau n'existe plus" },
];

const defi3: DefiGen<E3> = {
  id: "e03-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const a = choisir(r, AFFIRMATIONS_D3_3);
    return {
      id: "e03-d3", niveau: "raisonnement", titre: "Juger une affirmation",
      consigne: "Cette affirmation sur la dissolution de $\\mathrm{NaOH}$ est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Compare avec l'ionisation de $\\mathrm{HCl}$ (comparaison dans l'animation).", "Vérifie atomes et charges avec le tableau du compteur."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

const defi4: DefiGen<E3> = {
  id: "e03-d4",
  niveau: "application",
  tirer: (r) => {
    if (r() < 0.5) {
      const k = entier(r, 1, 8);
      return {
        id: "e03-d4", niveau: "application", titre: "Régler le compteur d'ions",
        consigne: `Règle la scène pour que le compteur affiche ${2 * k} ions libérés au total.`,
        donnees: ["Le compteur est lu dans le tableau « Compteur d'ions ». Les ions sont tous libérés en phase 5 ou 6."],
        saisie: "etat",
        etat: { cible: (e: E3) => ionsLiberes(e.n, e.phase).total === 2 * k, depart: { n: 3, phase: 1, comparer: false }, consigneCommande: "Choisis le nombre d'unités avec le curseur et la phase avec les boutons." },
        indices: ["Le compteur reste à $0$ tant que la phase est inférieure à 4.", "Chaque unité libère deux ions, une fois la dissolution terminée."],
        correction: `Il faut $n=${k}$ unités et une phase 5 ou 6 : $2\\times ${k}=${2 * k}$ ions libérés.`,
      };
    }
    const p = choisir(r, PHASES_D3_3);
    return {
      id: "e03-d4", niveau: "application", titre: "Repérer une étape",
      consigne: `Règle la scène sur la phase où ${p.texte}.`,
      donnees: ["Les phases sont numérotées de 1 à 6."],
      saisie: "etat",
      etat: { cible: (e: E3) => e.phase === p.phase, depart: { n: 4, phase: 1, comparer: false }, consigneCommande: "Choisis la phase avec le curseur ou les boutons." },
      indices: ["Relis la légende de chaque phase sous la figure.", "Observe l'orientation des molécules d'eau et la position des ions."],
      correction: `C'est la phase ${p.phase}.\nLa légende de cette phase correspond à la situation décrite.`,
    };
  },
};

export const EQUATIONS_D5_3 = {
  bonne: "$\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}$",
  fausses: [
    "$\\mathrm{NaOH_{(s)}\\longrightarrow Na_{(aq)}+OH_{(aq)}}$",
    "$\\mathrm{NaOH_{(s)}\\longrightarrow Na^{2+}_{(aq)}+OH^-_{(aq)}}$",
    "$\\mathrm{NaOH_{(s)}+H_2O_{(\\ell)}\\longrightarrow H_3O^+_{(aq)}+NaO^-_{(aq)}}$",
  ],
};

const defi5: DefiGen<E3> = {
  id: "e03-d5",
  niveau: "raisonnement",
  tirer: (r: Rng) => ({
    id: "e03-d5", niveau: "raisonnement", titre: "Choisir la bonne équation",
    consigne: "Quelle équation décrit la dissolution de $\\mathrm{NaOH}$ solide dans l'eau ?",
    donnees: ["Une équation correcte conserve les éléments et la charge, et ne crée pas d'ion qui n'existe pas déjà."],
    saisie: "choix", choix: qcm(r, EQUATIONS_D5_3.bonne, EQUATIONS_D5_3.fausses),
    indices: ["Vérifie la charge de chaque côté de la flèche.", "Les ions sont-ils écrits avec leur charge ?", "Les ions de $\\mathrm{NaOH}$ existent avant l'eau : l'eau ne les forme pas."],
    correction: `La bonne équation est ${EQUATIONS_D5_3.bonne}.\nLa première écriture oublie les charges des ions ; la deuxième ne conserve pas la charge ($+1$ à droite contre $0$ à gauche) ; la troisième inventerait un ion $\\mathrm{NaO^-}$ qui n'existe pas dans la solution, alors que le solide contient déjà $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$.`,
  }),
};

export const DEFIS_3: DefiGen<E3>[] = [defi1, defi2, defi3, defi4, defi5];

export const EXEMPLES_3: Array<{ titre: string; etat: Partial<E3> }> = [
  { titre: "Un petit réseau : $n=2$ unités, avant l'eau", etat: { n: 2, phase: 1, comparer: false } },
  { titre: "Dissolution complète de $n=6$ unités", etat: { n: 6, phase: 6, comparer: false } },
  { titre: "Comparaison avec l'ionisation de $\\mathrm{HCl}$", etat: { n: 4, phase: 6, comparer: true } },
];
