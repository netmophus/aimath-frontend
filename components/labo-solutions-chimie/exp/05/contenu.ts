/** Contenu pédagogique de l'expérience 5 : ionisation du chlorure d'hydrogène dans l'eau. */
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { qcm } from "../02/partage";
import type { E5 } from "./Scene";

const EQ = "$\\mathrm{HCl}_{(\\mathrm{g})}+\\mathrm{H_2O}_{(\\ell)}\\longrightarrow\\mathrm{H_3O^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$";

export const ETAPES_5: EtapeComprendre<E5>[] = [
  {
    titre: "1. Une molécule HCl",
    quoi: "Le chlorure d'hydrogène est formé de molécules $\\mathrm{HCl}$ : un atome H lié à un atome Cl par une liaison.",
    pourquoi: "Un doublet d'électrons est partagé entre H et Cl, plus attiré par Cl : la liaison est polarisée ($\\delta^+$ sur H, $\\delta^-$ sur Cl).",
    propriete: "Un composé moléculaire polaire est constitué de molécules neutres ; il ne contient aucun ion.",
    resultat: "Avant l'eau : $0$ ion, une molécule neutre.",
    etat: { phase: 1, charges: true, comparer: false },
    dureeMs: 4500,
  },
  {
    titre: "2. Une molécule d'eau s'approche",
    quoi: "Une molécule d'eau arrive au contact de la molécule $\\mathrm{HCl}$.",
    pourquoi: "L'oxygène de l'eau porte $\\delta^-$ : il attire l'hydrogène $\\delta^+$ de $\\mathrm{HCl}$.",
    propriete: "Des charges de signes opposés s'attirent ; l'eau est polaire.",
    resultat: "L'hydrogène de $\\mathrm{HCl}$ est attiré par l'oxygène de l'eau.",
    etat: { phase: 2, charges: true, comparer: false },
    dureeMs: 4000,
  },
  {
    titre: "3. La transformation",
    quoi: "La liaison H–Cl se rompt (pointillés) pendant qu'une liaison entre cet hydrogène et l'oxygène de l'eau se forme.",
    pourquoi: "Le doublet de la liaison H–Cl reste sur le chlore ; l'hydrogène, devenu $\\mathrm{H^+}$, s'associe à une molécule d'eau.",
    propriete: "Une transformation chimique rompt et forme des liaisons ; les atomes sont conservés.",
    resultat: "Les atomes se réorganisent : une transformation chimique a lieu.",
    etat: { phase: 3, charges: true, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "4. Formation de H₃O⁺",
    quoi: "L'oxygène de l'ancienne molécule d'eau porte maintenant trois atomes d'hydrogène : c'est l'ion hydronium $\\mathrm{H_3O^+}$.",
    pourquoi: "$\\mathrm{H^+}$ s'est associé à une molécule d'eau : $\\mathrm{H_2O}+\\mathrm{H^+}\\longrightarrow\\mathrm{H_3O^+}$ ; l'ensemble porte une charge $+1$.",
    propriete: "L'ion hydronium est noté $\\mathrm{H_3O^+}$ ; un proton $\\mathrm{H^+}$ libre n'existe pas dans l'eau.",
    resultat: "Un ion $\\mathrm{H_3O^+}$ est formé (charge $+1$).",
    etat: { phase: 4, charges: true, comparer: false },
    dureeMs: 5000,
  },
  {
    titre: "5. Formation de Cl⁻",
    quoi: "Le chlore, qui a gardé le doublet de la liaison, est devenu l'ion chlorure $\\mathrm{Cl^-}$.",
    pourquoi: "Il possède un électron de plus que l'atome neutre : sa charge est $-1$.",
    propriete: `Équation : ${EQ} ; éléments et charge conservés.`,
    resultat: "Charge totale : $0$ à gauche ; $(+1)+(-1)=0$ à droite. Les ions n'existaient pas avant : ils se sont formés.",
    etat: { phase: 5, charges: true, comparer: false },
    dureeMs: 5500,
  },
  {
    titre: "6. Comparaison avec NaCl",
    quoi: "Pour $\\mathrm{NaCl}$, les ions existaient déjà dans le cristal : l'eau les disperse. Pour $\\mathrm{HCl}$, les ions se forment par une transformation avec l'eau.",
    pourquoi: "Un composé ionique contient déjà des ions ; un composé moléculaire polaire n'en contient pas.",
    propriete: "Dispersion d'ions (composé ionique) et ionisation (composé moléculaire polaire) sont deux phénomènes différents.",
    resultat: "Dans les deux cas la solution obtenue contient des ions et reste électriquement neutre.",
    etat: { phase: 5, charges: true, comparer: true },
    dureeMs: 5500,
  },
];

export const GUIDEES_5: ActiviteGuidee<E5>[] = [
  {
    id: "e05-g1",
    titre: "Quels ions se forment ?",
    situation: "Une molécule de chlorure d'hydrogène rencontre une molécule d'eau (simulation sur écran).",
    depart: { phase: 1, charges: true, comparer: false },
    manipulation: "Fais avancer les phases jusqu'à la phase 5.",
    manipulee: (e) => e.phase === 5,
    prediction: { question: "Quels ions se forment quand $\\mathrm{HCl}$ réagit avec l'eau ?", choix: ["$\\mathrm{H^+}$ libre et $\\mathrm{Cl^-}$", "$\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$", "$\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$"], bonne: 1 },
    observation: (e) => (e.phase === 5 ? "Phase 5 : l'oxygène porte trois hydrogènes (ion H₃O⁺, charge +1) et le chlore est devenu l'ion Cl⁻ (charge −1)." : `Phase ${e.phase} : avance jusqu'à la phase 5 pour voir les deux ions formés.`),
    verification: "Compte les hydrogènes autour de l'oxygène en phase 5 et compare avec ta prédiction.",
    explication: "L'ion $\\mathrm{H^+}$ issu de $\\mathrm{HCl}$ s'associe à une molécule d'eau : cela forme $\\mathrm{H_3O^+}$. Le chlore garde le doublet de la liaison et devient $\\mathrm{Cl^-}$.",
    conclusion: `Équation d'ionisation : ${EQ}.`,
  },
  {
    id: "e05-g2",
    titre: "Compter atomes et charges",
    situation: "Une équation de transformation doit conserver les éléments et la charge.",
    depart: { phase: 3, charges: true, comparer: false },
    manipulation: "Place la phase sur 5 en laissant les charges affichées, puis lis le tableau de comptage.",
    manipulee: (e) => e.phase === 5 && e.charges,
    prediction: { question: "Combien d'atomes d'hydrogène y a-t-il de chaque côté de l'équation ($\\mathrm{HCl}$ et $\\mathrm{H_2O}$ à gauche, $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ à droite) ?", choix: ["$2$ à gauche et $3$ à droite", "$3$ de chaque côté", "$2$ de chaque côté"], bonne: 1 },
    observation: (e) => (e.phase === 5 && e.charges ? "Tableau : H 3 → 3 ; O 1 → 1 ; Cl 1 → 1 ; charge 0 → 0. Tout est conservé." : "Règle la phase sur 5 avec les charges affichées pour lire la conservation."),
    verification: "Relis le tableau « Comptage avant → après » et compare chaque ligne avec ta prédiction.",
    explication: "À gauche : $1$ H dans $\\mathrm{HCl}$ et $2$ H dans $\\mathrm{H_2O}$, soit $3$. À droite : $3$ H dans $\\mathrm{H_3O^+}$. Charge : $0$ à gauche, $(+1)+(-1)=0$ à droite.",
    conclusion: "L'ionisation de $\\mathrm{HCl}$ conserve les éléments et la charge.",
  },
  {
    id: "e05-g3",
    titre: "Ions déjà présents ou ions formés ?",
    situation: "Pour $\\mathrm{NaCl}$, les ions existaient dans le cristal. Qu'en est-il pour $\\mathrm{HCl}$ ?",
    depart: { phase: 1, charges: true, comparer: false },
    manipulation: "Place la phase sur 5 et active « Comparer avec NaCl ».",
    manipulee: (e) => e.phase === 5 && e.comparer,
    prediction: { question: "Avant le contact avec l'eau, une molécule $\\mathrm{HCl}$ contient-elle des ions ?", choix: ["Oui, comme le cristal de $\\mathrm{NaCl}$", "Non : les ions se forment par transformation chimique avec l'eau", "Oui, mais ils sont cachés"], bonne: 1 },
    observation: (e) => (e.comparer ? "Tableau : NaCl, ions déjà présents : oui (dissolution) ; HCl, ions déjà présents : non (ionisation)." : "Active « Comparer avec NaCl » pour lire le tableau."),
    verification: "Compare les deux colonnes du tableau, ligne « Ions déjà présents ? ».",
    explication: "Une molécule $\\mathrm{HCl}$ est neutre. Ses ions n'apparaissent qu'avec l'eau, par rupture et formation de liaisons.",
    conclusion: "$\\mathrm{NaCl}$ : dispersion d'ions déjà présents. $\\mathrm{HCl}$ : formation d'ions par ionisation.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

export const QUESTIONS_D1_5: Array<{ cle: string; q: string; bonne: string; fausses: string[] }> = [
  { cle: "ion", q: "Quel ion contenant de l'oxygène se forme quand $\\mathrm{HCl}$ réagit avec l'eau ?", bonne: "$\\mathrm{H_3O^+}$", fausses: ["$\\mathrm{OH^-}$", "$\\mathrm{O^{2-}}$", "$\\mathrm{Na^+}$"] },
  { cle: "phase", q: "À quelle phase l'ion $\\mathrm{H_3O^+}$ est-il formé ?", bonne: "Phase 4", fausses: ["Phase 1", "Phase 2", "Phase 5"] },
  { cle: "avant", q: "Que contient le chlorure d'hydrogène avant d'être en contact avec l'eau ?", bonne: "Des molécules neutres, sans ions", fausses: ["Des ions $\\mathrm{H^+}$ et $\\mathrm{Cl^-}$", "Un cristal d'ions", "Des ions $\\mathrm{H_3O^+}$"] },
  { cle: "chlorure", q: "Quelle est la charge de l'ion formé à partir de l'atome de chlore ?", bonne: "$-1$ ($\\mathrm{Cl^-}$)", fausses: ["$+1$", "$0$", "$-2$"] },
];

const defi1: DefiGen<E5> = {
  id: "e05-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1_5);
    return {
      id: "e05-d1",
      niveau: "decouverte",
      titre: "Lire l'ionisation de HCl",
      consigne: q.q,
      donnees: ["Aide-toi des cinq phases de l'animation."],
      saisie: "choix",
      choix: qcm(r, q.bonne, q.fausses),
      indices: ["Regarde les phases 1 à 5 et les charges affichées.", "Relis la légende de la phase concernée."],
      correction: `Réponse : « ${q.bonne} ».\nÉquation : ${EQ}. Les ions se forment par transformation avec l'eau (phases 3 à 5).`,
    };
  },
};

const defi2: DefiGen<E5> = {
  id: "e05-d2",
  niveau: "application",
  tirer: (r) => {
    const k = entier(r, 2, 12);
    const v = entier(r, 0, 3);
    const eq = `Équation : ${EQ}`;
    if (v === 0) {
      return {
        id: "e05-d2", niveau: "application", titre: "Atomes d'hydrogène avant la transformation",
        consigne: "Combien d'atomes d'hydrogène contiennent ces entités en tout, avant la transformation ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ et $${k}$ molécules $\\mathrm{H_2O}$ réagissent.`, eq],
        saisie: "nombre", nombre: { attendu: 3 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * k, tolRel: 0.001, message: "Tu as oublié les hydrogènes des molécules $\\mathrm{HCl}$." }, { valeur: k, tolRel: 0.001, message: "Tu n'as compté que les atomes des molécules $\\mathrm{HCl}$." }],
        indices: ["Combien d'atomes H dans une molécule $\\mathrm{HCl}$ ? dans une molécule $\\mathrm{H_2O}$ ?", "Additionne, puis multiplie par le nombre de groupes HCl + H₂O qui réagissent."],
        correction: `Un groupe $\\mathrm{HCl}+\\mathrm{H_2O}$ contient $1+2=3$ atomes H.\n$3\\times ${k} = ${3 * k}$ atomes.`,
      };
    }
    if (v === 1) {
      return {
        id: "e05-d2", niveau: "application", titre: "Atomes d'hydrogène après la transformation",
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
        id: "e05-d2", niveau: "application", titre: "Charge totale après la transformation",
        consigne: "Quelle est la charge totale (en $e$) de l'ensemble des ions formés ?",
        donnees: [`Il se forme $${k}$ ions $\\mathrm{H_3O^+}$ (charge $+1$ chacun) et $${k}$ ions $\\mathrm{Cl^-}$ (charge $-1$ chacun).`],
        saisie: "nombre", nombre: { attendu: 0, tolAbs: 0.001, unite: "e" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "N'oublie pas les charges négatives des ions chlorure." }],
        indices: ["Additionne les charges positives et négatives.", `$${"k"}$ charges $+1$ et autant de charges $-1$ se compensent.`.replace("$k$", `$${k}$`)],
        correction: `$${k}\\times(+1)+${k}\\times(-1)=0$.\nLa charge est conservée : elle valait $0$ avant la transformation.`,
      };
    }
    return {
      id: "e05-d2", niveau: "application", titre: "Nombre d'ions formés",
      consigne: "Combien d'ions se forment en tout ?",
      donnees: [`$${k}$ molécules $\\mathrm{HCl}$ réagissent complètement avec l'eau.`, eq],
      saisie: "nombre", nombre: { attendu: 2 * k, tolAbs: 0.01, invite: "un nombre entier" },
      erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Chaque molécule $\\mathrm{HCl}$ forme deux ions : $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$." }],
      indices: ["Combien d'ions une molécule $\\mathrm{HCl}$ forme-t-elle ?", "Multiplie par le nombre de molécules."],
      correction: `Une molécule $\\mathrm{HCl}$ forme $1$ ion $\\mathrm{H_3O^+}$ et $1$ ion $\\mathrm{Cl^-}$, soit $2$ ions.\n$2\\times ${k} = ${2 * k}$ ions.`,
    };
  },
};

export const AFFIRMATIONS_D3_5: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "dejaIons", texte: "Comme $\\mathrm{NaCl}$, le chlorure d'hydrogène contient déjà des ions avant d'être mis dans l'eau.", vraie: false, explication: "$\\mathrm{HCl}$ est formé de molécules neutres ; ses ions se forment avec l'eau." },
  { cle: "transfo", texte: "L'ionisation de $\\mathrm{HCl}$ est une transformation chimique : des liaisons sont rompues et d'autres formées.", vraie: true, explication: "La liaison H–Cl se rompt et une liaison O–H se forme." },
  { cle: "charge", texte: "Dans l'équation d'ionisation, la charge est conservée : $0$ à gauche et $(+1)+(-1)=0$ à droite.", vraie: true, explication: "Les deux ions formés ont des charges opposées et la même quantité." },
  { cle: "eau", texte: "L'eau ne joue aucun rôle dans la formation des ions à partir de $\\mathrm{HCl}$.", vraie: false, explication: "Sans eau, $\\mathrm{HCl}$ reste moléculaire ; l'eau réagit avec lui et forme $\\mathrm{H_3O^+}$." },
  { cle: "libre", texte: "Dans l'eau, l'hydrogène de $\\mathrm{HCl}$ existe sous forme d'ion $\\mathrm{H^+}$ isolé.", vraie: false, explication: "$\\mathrm{H^+}$ s'associe à une molécule d'eau et forme l'ion hydronium $\\mathrm{H_3O^+}$." },
];

export const PHASES_D3: Array<{ phase: number; texte: string }> = [
  { phase: 2, texte: "la molécule d'eau est arrivée au contact de $\\mathrm{HCl}$ mais aucune liaison n'est encore rompue" },
  { phase: 3, texte: "la liaison H–Cl est en train de se rompre" },
  { phase: 4, texte: "l'ion $\\mathrm{H_3O^+}$ vient d'être formé" },
  { phase: 5, texte: "les deux ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ sont formés" },
];

const defi3: DefiGen<E5> = {
  id: "e05-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    if (r() < 0.4) {
      const p = choisir(r, PHASES_D3);
      return {
        id: "e05-d3", niveau: "raisonnement", titre: "Repérer une étape",
        consigne: `Règle la scène sur la phase où ${p.texte}.`,
        donnees: ["Les phases sont numérotées de 1 à 5."],
        saisie: "etat",
        etat: { cible: (e) => e.phase === p.phase, depart: { phase: 1, charges: true, comparer: false }, consigneCommande: "Choisis la phase avec le curseur ou les boutons." },
        indices: ["Relis la légende de chaque phase sous la figure.", "Les pointillés indiquent une liaison qui se rompt ou se forme."],
        correction: `C'est la phase ${p.phase}.\nLa légende de cette phase correspond à la situation décrite.`,
      };
    }
    const a = choisir(r, AFFIRMATIONS_D3_5);
    return {
      id: "e05-d3", niveau: "raisonnement", titre: "Juger une affirmation",
      consigne: "Cette affirmation sur l'ionisation de $\\mathrm{HCl}$ est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Compare avec la dissolution de $\\mathrm{NaCl}$.", "Vérifie atomes et charges avec le tableau de comptage."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

export const DEFIS_5: DefiGen<E5>[] = [defi1, defi2, defi3];
