/** Contenu pédagogique de l'expérience 2 : dissolution du chlorure de sodium. */
import { choisir, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { fr } from "@/lib/solutionsChimie/chimie";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { qcm } from "./partage";
import type { E2 } from "./Scene";

export const ETAPES_2: EtapeComprendre<E2>[] = [
  {
    titre: "1. Le cristal ionique",
    quoi: "Un cristal de chlorure de sodium $\\mathrm{NaCl_{(s)}}$ contient des ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ alternés (ici $3$ de chaque).",
    pourquoi: "Les charges de signes opposés s'attirent : les ions se rangent en un édifice régulier.",
    propriete: "Un composé ionique contient des ions avant toute dissolution ; globalement il est neutre.",
    resultat: "Pour $3$ unités formulaires : $3$ ions $\\mathrm{Na^+}$ et $3$ ions $\\mathrm{Cl^-}$, charge totale nulle.",
    etat: { phase: 1, n: 3 },
    dureeMs: 4500,
  },
  {
    titre: "2. Introduction dans l'eau",
    quoi: "Le cristal est déposé dans l'eau, au fond du bécher.",
    pourquoi: "L'eau est faite de molécules $\\mathrm{H_2O}$ en mouvement ; elles entrent en contact avec la surface du cristal.",
    propriete: "La dissolution se produit à l'interface entre le solide et l'eau.",
    resultat: "Le cristal est encore entier : aucun ion ne s'est encore séparé.",
    etat: { phase: 2, n: 3 },
    dureeMs: 3500,
  },
  {
    titre: "3. Interaction avec les molécules d'eau",
    quoi: "Les molécules d'eau s'orientent : leur côté O ($\\delta^-$) vers les ions $\\mathrm{Na^+}$, leur côté H ($\\delta^+$) vers les ions $\\mathrm{Cl^-}$.",
    pourquoi: "La molécule d'eau est polaire : elle présente un côté négatif et un côté positif.",
    propriete: "Les charges de signes opposés s'attirent : $\\delta^-$ attire un cation, $\\delta^+$ attire un anion.",
    resultat: "Les ions de surface sont attirés par l'eau avec une force comparable à celle qui les retient dans le cristal.",
    etat: { phase: 3, n: 3 },
    dureeMs: 5000,
  },
  {
    titre: "4. Séparation des ions",
    quoi: "Les ions de surface quittent le cristal et s'entourent de molécules d'eau.",
    pourquoi: "L'attraction exercée par l'eau compense celle du cristal ; l'agitation des molécules fait le reste.",
    propriete: "Dissoudre un composé ionique, c'est séparer ses ions et les entourer de molécules d'eau.",
    resultat: "Le cristal se désagrège : des ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ passent en solution.",
    etat: { phase: 4, n: 3 },
    dureeMs: 4500,
  },
  {
    titre: "5. Dispersion de Na⁺ et Cl⁻",
    quoi: "Les ions s'éloignent les uns des autres et occupent tout le volume d'eau.",
    pourquoi: "L'agitation thermique répartit les ions dans l'eau.",
    propriete: "En solution, chaque ion se déplace presque indépendamment des autres.",
    resultat: "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ sont dispersés dans l'eau.",
    etat: { phase: 5, n: 3 },
    dureeMs: 4500,
  },
  {
    titre: "6. La solution obtenue",
    quoi: "Il ne reste plus de cristal : la solution contient des ions hydratés dispersés dans l'eau.",
    pourquoi: "La dissolution est complète (hypothèse du laboratoire : sans réaction secondaire significative).",
    propriete: "Équation : $\\mathrm{NaCl}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$ ; les éléments et la charge sont conservés.",
    resultat: "Autant d'ions $\\mathrm{Na^+}$ que d'ions $\\mathrm{Cl^-}$ ; la solution est électriquement neutre. Les ions existaient avant : ils ont été séparés, pas créés.",
    etat: { phase: 6, n: 3 },
    dureeMs: 5000,
  },
];

export const GUIDEES_2: ActiviteGuidee<E2>[] = [
  {
    id: "e02-g1",
    titre: "Les ions existaient avant",
    situation: "Un cristal de chlorure de sodium va être dissous dans l'eau. Tu veux savoir si les ions apparaissent pendant la dissolution.",
    depart: { n: 4, phase: 1 },
    manipulation: "Lis les ions du cristal en phase 1, puis avance jusqu'à la phase 5 (dispersion).",
    manipulee: (e) => e.phase >= 5,
    prediction: { question: "Où se trouvent les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ avant la dissolution ?", choix: ["Ils n'existent pas : ils se forment dans l'eau", "Ils sont déjà dans le cristal", "Ils sont dans l'eau avant l'arrivée du sel"], bonne: 1 },
    observation: (e) => `Phase ${e.phase}, ${e.n} unités formulaires. Le cristal du départ contient ${e.n} ions Na⁺ et ${e.n} ions Cl⁻ ; après dispersion on retrouve ${e.n} ions Na⁺ et ${e.n} ions Cl⁻ : aucun ion n'a été créé.`,
    verification: "Compare le dessin de la phase 1 et celui de la phase 5 : compte les ions de chaque sorte.",
    explication: "Les ions sont les constituants du cristal. La dissolution les sépare et les disperse ; elle n'en fabrique pas.",
    conclusion: "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ existaient dans le cristal avant la dissolution.",
  },
  {
    id: "e02-g2",
    titre: "Compter les ions libérés",
    situation: "On dissout plusieurs unités formulaires de $\\mathrm{NaCl}$ (schéma).",
    depart: { n: 2, phase: 1 },
    manipulation: "Règle le nombre d'unités formulaires sur exactement $6$, puis place la phase sur 6.",
    manipulee: (e) => e.n === 6 && e.phase === 6,
    prediction: { question: "Pour $6$ unités formulaires $\\mathrm{NaCl}$ dissoutes, combien d'ions $\\mathrm{Cl^-}$ passent en solution ?", choix: ["3", "6", "12"], bonne: 1 },
    observation: (e) => `Avec ${e.n} unités formulaires NaCl, la solution contient ${e.n} ions Na⁺ et ${e.n} ions Cl⁻ (le tableau affiche ${e.n} ions Cl⁻) ; charge totale : ${e.n} × (+1) + ${e.n} × (−1) = 0.`,
    verification: "Relis le compteur « Ions Cl⁻ » du tableau : il donne le nombre trouvé. Compare-le à ta prédiction ($6$ unités donnent $6$ ions $\\mathrm{Cl^-}$).",
    explication: "L'équation $\\mathrm{NaCl}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$ montre un ion $\\mathrm{Cl^-}$ pour une unité formulaire.",
    conclusion: "$n$ unités formulaires $\\mathrm{NaCl}$ libèrent $n$ ions $\\mathrm{Na^+}$ et $n$ ions $\\mathrm{Cl^-}$ : la charge totale reste nulle.",
  },
  {
    id: "e02-g3",
    titre: "Le rôle des molécules d'eau",
    situation: "Au contact du cristal, les molécules d'eau ne restent pas dans n'importe quelle orientation.",
    depart: { n: 3, phase: 2 },
    manipulation: "Place la phase sur 3 et regarde comment les petites molécules d'eau se tournent près d'un ion $\\mathrm{Na^+}$ puis près d'un ion $\\mathrm{Cl^-}$.",
    manipulee: (e) => e.phase === 3,
    prediction: { question: "Quel côté d'une molécule d'eau se tourne vers un ion $\\mathrm{Na^+}$ ?", choix: ["Le côté des hydrogènes ($\\delta^+$)", "Le côté de l'oxygène ($\\delta^-$)", "Aucun côté en particulier"], bonne: 1 },
    observation: (e) => (e.phase === 3 ? "Phase 3 : près d'un ion Na⁺ le gros disque rouge (O, δ⁻) est tourné vers l'ion ; près d'un ion Cl⁻ ce sont les petits disques clairs (H, δ⁺)." : `Tu es en phase ${e.phase} : place la phase sur 3 pour observer l'orientation des molécules d'eau.`),
    verification: "Compare l'orientation observée à ta prédiction : de quel côté de la molécule d'eau se trouve $\\delta^-$ ?",
    explication: "Une charge négative attire une charge positive. Le cation $\\mathrm{Na^+}$ attire le côté $\\delta^-$ (oxygène) ; l'anion $\\mathrm{Cl^-}$ attire le côté $\\delta^+$ (hydrogènes).",
    conclusion: "La polarité de l'eau explique qu'elle sépare les ions d'un cristal : chaque ion est entouré de molécules d'eau orientées.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

export const QUESTIONS_D1_2: Array<{ cle: string; q: string; bonne: string; fausses: string[] }> = [
  { cle: "phase3", q: "À quelle phase les molécules d'eau s'orientent-elles au contact du cristal ?", bonne: "Phase 3", fausses: ["Phase 1", "Phase 5", "Phase 6"] },
  { cle: "ions", q: "Quels ions le cristal de chlorure de sodium contient-il ?", bonne: "$\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$", fausses: ["$\\mathrm{Na^-}$ et $\\mathrm{Cl^+}$", "Aucun ion : seulement des molécules $\\mathrm{NaCl}$ neutres", "$\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$"] },
  { cle: "cote", q: "Quel côté d'une molécule d'eau se tourne vers un ion $\\mathrm{Na^+}$ ?", bonne: "Le côté de l'oxygène ($\\delta^-$)", fausses: ["Le côté des hydrogènes ($\\delta^+$)", "Aucun côté en particulier", "Les deux côtés à la fois"] },
  { cle: "avant", q: "Avant la dissolution, les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ existent-ils ?", bonne: "Oui, ils sont déjà dans le cristal", fausses: ["Non, ils se forment quand le sel touche l'eau", "Non, ils se forment dans l'air", "Seul $\\mathrm{Na^+}$ existe avant la dissolution"] },
];

const defi1: DefiGen<E2> = {
  id: "e02-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1_2);
    return {
      id: "e02-d1",
      niveau: "decouverte",
      titre: "Lire la dissolution",
      consigne: q.q,
      donnees: ["Aide-toi des six phases de l'expérience."],
      saisie: "choix",
      choix: qcm(r, q.bonne, q.fausses),
      indices: ["Regarde les phases 1 à 6 de l'animation.", "Relis la légende de la phase concernée sous la figure."],
      correction: `Réponse : « ${q.bonne} ».\nLe cristal contient déjà les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ ; l'eau, polaire, les entoure (phase 3), les sépare (phase 4) et les disperse (phases 5 et 6).`,
    };
  },
};

const defi2: DefiGen<E2> = {
  id: "e02-d2",
  niveau: "application",
  tirer: (r) => {
    const v = entier(r, 0, 3);
    if (v === 3) {
      const x = surGrille(r, 0.05, 1, 0.05);
      return {
        id: "e02-d2",
        niveau: "application",
        titre: "Quantité d'ions sodium libérés",
        consigne: "Quelle quantité d'ions $\\mathrm{Na^+}$ (en mol) passe en solution ?",
        donnees: [`On dissout complètement ${fr(x, 2)} mol de $\\mathrm{NaCl}$ solide.`, "$\\mathrm{NaCl}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$"],
        saisie: "nombre",
        nombre: { attendu: x, tolRel: 0.02, unite: "mol" },
        erreursTypiques: [{ valeur: 2 * x, message: "Tu as additionné les deux sortes d'ions : la question porte seulement sur $\\mathrm{Na^+}$." }],
        indices: ["Dans l'équation, combien d'ions $\\mathrm{Na^+}$ pour une unité formulaire ?", "Les quantités de matière suivent les coefficients de l'équation."],
        correction: `L'équation donne un ion $\\mathrm{Na^+}$ pour une unité $\\mathrm{NaCl}$ : $n(\\mathrm{Na^+}) = n(\\mathrm{NaCl}) = ${fr(x, 2).replace(",", "{,}")}$ mol.`,
      };
    }
    const N = entier(r, 3, 24);
    if (v === 0) {
      return {
        id: "e02-d2",
        niveau: "application",
        titre: "Nombre total d'ions",
        consigne: "Combien d'ions (de toutes sortes) la solution contient-elle après dissolution complète ?",
        donnees: [`On dissout $N = ${N}$ unités formulaires de $\\mathrm{NaCl}$ (schéma).`, "$\\mathrm{NaCl}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$"],
        saisie: "nombre",
        nombre: { attendu: 2 * N, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: N, tolRel: 0.001, message: "Tu as compté une seule sorte d'ion : chaque unité libère un ion $\\mathrm{Na^+}$ et un ion $\\mathrm{Cl^-}$." }],
        indices: ["Chaque unité formulaire libère combien d'ions au total ?", "Multiplie par $N$."],
        correction: `Chaque unité $\\mathrm{NaCl}$ libère $1$ ion $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{Cl^-}$, soit $2$ ions.\n$2\\times ${N} = ${2 * N}$ ions.`,
      };
    }
    if (v === 1) {
      return {
        id: "e02-d2",
        niveau: "application",
        titre: "Compter les ions chlorure",
        consigne: "Combien d'ions $\\mathrm{Cl^-}$ passent en solution ?",
        donnees: [`On dissout $N = ${N}$ unités formulaires de $\\mathrm{NaCl}$ (schéma).`],
        saisie: "nombre",
        nombre: { attendu: N, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * N, tolRel: 0.001, message: "Tu as compté tous les ions ; la question porte seulement sur $\\mathrm{Cl^-}$." }],
        indices: ["Combien d'ions $\\mathrm{Cl^-}$ dans une unité formulaire $\\mathrm{NaCl}$ ?", "Multiplie ce nombre par $N$."],
        correction: `Une unité $\\mathrm{NaCl}$ contient un ion $\\mathrm{Cl^-}$.\nPour $N = ${N}$ unités : ${N} ions $\\mathrm{Cl^-}$.`,
      };
    }
    return {
      id: "e02-d2",
      niveau: "application",
      titre: "Charge totale des ions dissous",
      consigne: "Quelle est la charge totale (en charges élémentaires $e$) de tous les ions dispersés ?",
      donnees: [`On dissout $N = ${N}$ unités formulaires de $\\mathrm{NaCl}$ : ${N} ions $\\mathrm{Na^+}$ (charge $+1$ chacun) et ${N} ions $\\mathrm{Cl^-}$ (charge $-1$ chacun).`],
      saisie: "nombre",
      nombre: { attendu: 0, tolAbs: 0.001, unite: "e" },
      erreursTypiques: [{ valeur: N, tolRel: 0.001, message: "Tu as oublié les charges négatives des ions chlorure." }],
      indices: ["Additionne les charges positives et les charges négatives.", `${N} charges $+1$ et ${N} charges $-1$.`],
      correction: `$${N}\\times(+1) + ${N}\\times(-1) = 0$.\nLa solution reste électriquement neutre : le cristal l'était déjà.`,
    };
  },
};

export const AFFIRMATIONS_D3_2: Array<{ cle: string; texte: (N: number) => string; vraie: boolean; explication: string }> = [
  { cle: "creent", texte: () => "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ sont créés au moment où le sel se dissout dans l'eau.", vraie: false, explication: "Les ions existaient déjà dans le cristal ; la dissolution les sépare et les disperse." },
  { cle: "neutre", texte: (N) => `Après dissolution de ${N} unités formulaires de $\\mathrm{NaCl}$, la charge totale des ions dissous est nulle.`, vraie: true, explication: "Il y a autant d'ions $\\mathrm{Na^+}$ que d'ions $\\mathrm{Cl^-}$ : les charges se compensent." },
  { cle: "equation", texte: () => "Dans l'équation $\\mathrm{NaCl}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$, la charge est conservée.", vraie: true, explication: "À gauche la charge est $0$ ; à droite $(+1)+(-1)=0$." },
  { cle: "orientation", texte: () => "Au contact d'un ion $\\mathrm{Na^+}$, les molécules d'eau lui présentent leur côté $\\delta^+$ (les hydrogènes).", vraie: false, explication: "Un cation attire le côté négatif $\\delta^-$ de l'eau, c'est-à-dire l'oxygène." },
  { cle: "nombres", texte: (N) => `Si ${N} unités formulaires de $\\mathrm{NaCl}$ se dissolvent, la solution contient ${N} ions $\\mathrm{Na^+}$ et ${2 * N} ions $\\mathrm{Cl^-}$.`, vraie: false, explication: "Une unité $\\mathrm{NaCl}$ libère un seul ion $\\mathrm{Cl^-}$ : il y en a autant que d'ions $\\mathrm{Na^+}$." },
];

const defi3: DefiGen<E2> = {
  id: "e02-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    if (r() < 0.35) {
      const k = entier(r, 2, 7);
      return {
        id: "e02-d3",
        niveau: "raisonnement",
        titre: "Montrer la solution obtenue",
        consigne: `Règle la scène pour montrer la solution finale (phase 6) obtenue avec exactement ${k} ions $\\mathrm{Cl^-}$ dispersés.`,
        donnees: ["Une unité formulaire $\\mathrm{NaCl}$ libère un ion $\\mathrm{Cl^-}$."],
        saisie: "etat",
        etat: { cible: (e) => e.phase === 6 && e.n === k, depart: { n: 1, phase: 1 }, consigneCommande: "Règle le nombre d'unités formulaires et la phase." },
        indices: ["Combien d'unités formulaires libèrent ce nombre d'ions $\\mathrm{Cl^-}$ ?", "La solution obtenue correspond à la phase 6."],
        correction: `Chaque unité $\\mathrm{NaCl}$ libère un ion $\\mathrm{Cl^-}$ : il faut ${k} unités formulaires.\nLa solution obtenue correspond à la phase 6 : règle $n = ${k}$ et la phase sur 6.`,
      };
    }
    const a = choisir(r, AFFIRMATIONS_D3_2);
    const N = entier(r, 3, 9);
    return {
      id: "e02-d3",
      niveau: "raisonnement",
      titre: "Juger une affirmation",
      consigne: "Cette affirmation sur la dissolution du chlorure de sodium est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte(N)} »`],
      saisie: "choix",
      choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Repense à ce que contient le cristal avant la dissolution.", "Vérifie les nombres d'ions et les charges avec l'équation."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

export const DEFIS_2: DefiGen<E2>[] = [defi1, defi2, defi3];
