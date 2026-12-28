/** Contenu pédagogique de l'expérience 1 : étapes « Comprendre », activités guidées et générateurs de défis. */
import { ANGLE_HOH_DEGRES } from "@/lib/solutionsChimie/donnees";
import { fr } from "@/lib/solutionsChimie/chimie";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { ecartAngle, qcm } from "../02/partage";
import { directionDipole, type E1 } from "./Scene";

const A = fr(ANGLE_HOH_DEGRES, 1);

export const ETAPES_1: EtapeComprendre<E1>[] = [
  {
    titre: "Deux sortes d'atomes",
    quoi: "La molécule d'eau $\\mathrm{H_2O}$ contient un atome d'oxygène (O, disque rouge) et deux atomes d'hydrogène (H).",
    pourquoi: "La formule $\\mathrm{H_2O}$ indique deux atomes H pour un atome O.",
    propriete: "Une molécule est un groupe d'atomes liés ; sa formule donne le nombre de chaque sorte d'atome.",
    resultat: "Trois atomes au total : $1$ O et $2$ H.",
    etat: { angle: 0, charges: false, liaisons: false, dipoles: false, arc: false },
    dureeMs: 4000,
  },
  {
    titre: "Deux liaisons O–H",
    quoi: "Chaque atome d'hydrogène est relié à l'oxygène par une liaison, dessinée par un trait.",
    pourquoi: "Un doublet d'électrons est mis en commun entre O et chaque H.",
    propriete: "Une liaison covalente est un doublet d'électrons partagé entre deux atomes.",
    resultat: "La molécule possède $2$ liaisons $\\mathrm{O{-}H}$.",
    etat: { angle: 0, charges: false, liaisons: true, dipoles: false, arc: false },
    dureeMs: 4000,
  },
  {
    titre: "Une molécule coudée",
    quoi: `Les deux liaisons ne sont pas alignées : elles forment un angle d'environ ${A}°.`,
    pourquoi: "Autour de l'oxygène, les doublets liants et non liants s'écartent les uns des autres ; les doublets non liants referment un peu l'angle.",
    propriete: `L'angle $\\widehat{\\mathrm{HOH}}$ vaut environ $${A.replace(",", "{,}")}^\\circ$ (et non $180^\\circ$).`,
    resultat: "La molécule est coudée.",
    etat: { angle: 0, charges: false, liaisons: true, dipoles: false, arc: true },
    dureeMs: 4500,
  },
  {
    titre: "Tourner ne change pas la forme",
    quoi: "La molécule pivote de $50^\\circ$ : l'angle affiché reste le même.",
    pourquoi: "Une rotation déplace toute la molécule sans modifier les distances ni les angles entre ses atomes.",
    propriete: "La géométrie d'une molécule ne dépend pas de son orientation dans l'espace.",
    resultat: `L'angle $\\widehat{\\mathrm{HOH}}$ reste d'environ $${A.replace(",", "{,}")}^\\circ$.`,
    etat: { angle: 50, charges: false, liaisons: true, dipoles: false, arc: true },
    dureeMs: 4500,
  },
  {
    titre: "Les charges partielles",
    quoi: "Le côté de l'oxygène porte $\\delta^-$ ; chaque hydrogène porte $\\delta^+$.",
    pourquoi: "L'oxygène attire les électrons de chaque liaison plus fortement que l'hydrogène : ils passent plus de temps près de O.",
    propriete: "Une charge partielle est une fraction de la charge élémentaire ; ce n'est pas la charge d'un ion.",
    resultat: "$\\delta^-$ sur O, $\\delta^+$ sur chaque H.",
    etat: { angle: 0, charges: true, liaisons: true, dipoles: false, arc: false },
    dureeMs: 4500,
  },
  {
    titre: "Une molécule globalement neutre",
    quoi: "Les trois charges partielles s'annulent : la molécule d'eau n'est pas un ion.",
    pourquoi: "Chaque charge partielle positive est compensée : la charge de l'oxygène est l'opposée de la somme des deux autres.",
    propriete: "Somme des charges partielles d'une molécule neutre : $\\delta^- + 2\\delta^+ = 0$, donc $|\\delta^-| = 2\\delta^+$.",
    resultat: "La molécule est neutre, mais ses charges ne sont pas réparties de façon uniforme.",
    etat: { angle: 0, charges: true, liaisons: true, dipoles: false, arc: false },
    dureeMs: 4500,
  },
  {
    titre: "Une molécule polaire",
    quoi: "Chaque liaison O–H est polarisée vers O (flèches violettes) ; leur somme (flèche orange) pointe du côté de l'oxygène.",
    pourquoi: `Comme la molécule est coudée (${A}°), les deux effets ne s'annulent pas. Alignés à $180^\\circ$, ils se compenseraient.`,
    propriete: "Une molécule est polaire quand ses liaisons sont polarisées et que leurs effets ne se compensent pas.",
    resultat: "La molécule d'eau est polaire : elle a un côté $\\delta^-$ (O) et un côté $\\delta^+$ (H).",
    etat: { angle: 0, charges: true, liaisons: true, dipoles: true, arc: true },
    dureeMs: 5000,
  },
];

export const GUIDEES_1: ActiviteGuidee<E1>[] = [
  {
    id: "e01-g1",
    titre: "Faire pivoter la molécule",
    situation: "La molécule d'eau est affichée avec ses deux liaisons O–H et l'angle H–O–H.",
    depart: { angle: 0, charges: false, liaisons: true, dipoles: false, arc: true },
    manipulation: "Avec le curseur de rotation, fais pivoter la molécule d'au moins $60^\\circ$ (dans un sens ou dans l'autre).",
    manipulee: (e) => Math.abs(e.angle) >= 60,
    prediction: { question: "Quand la molécule pivote, que devient l'angle $\\widehat{\\mathrm{HOH}}$ ?", choix: ["Il diminue", "Il reste le même", "Il augmente"], bonne: 1 },
    observation: (e) => `Rotation de ${fr(e.angle, 0)}° : l'angle H–O–H affiché vaut toujours environ ${A}°.`,
    verification: "Compare l'angle lu sur la figure avec celui de la molécule non tournée (rotation $0^\\circ$) : remets le curseur à $0$ pour contrôler.",
    explication: "Faire pivoter une molécule revient à la déplacer en bloc : les distances et les angles entre ses atomes ne changent pas.",
    conclusion: `La forme de la molécule d'eau est coudée, avec un angle d'environ $${A.replace(",", "{,}")}^\\circ$, quelle que soit son orientation.`,
  },
  {
    id: "e01-g2",
    titre: "Repérer les charges partielles",
    situation: "La molécule d'eau est neutre, mais ses atomes n'attirent pas les électrons de la même façon.",
    depart: { angle: 0, charges: false, liaisons: true, dipoles: false, arc: false },
    manipulation: "Active le bouton « Charges partielles » et lis le signe porté par chaque atome.",
    manipulee: (e) => e.charges,
    prediction: { question: "Quel atome porte la charge partielle négative $\\delta^-$ ?", choix: ["Les deux atomes d'hydrogène", "L'atome d'oxygène", "Aucun : une molécule neutre n'a pas de charge partielle"], bonne: 1 },
    observation: (e) => (e.charges ? "Tu lis $\\delta^-$ sur l'atome d'oxygène et $\\delta^+$ sur chacun des deux atomes d'hydrogène : $\\delta^- + 2\\delta^+ = 0$." : "Les charges partielles sont masquées : active le bouton pour les lire."),
    verification: "Vérifie que la somme $\\delta^- + 2\\delta^+$ est nulle et que la figure montre un $\\delta^-$ pour deux $\\delta^+$.",
    explication: "L'oxygène attire plus fortement les électrons des liaisons : il porte $\\delta^-$. Chaque hydrogène en perd une part : il porte $\\delta^+$. La molécule reste neutre, car $\\delta^- + 2\\delta^+ = 0$.",
    conclusion: "Charges partielles : $\\delta^-$ sur O, $\\delta^+$ sur chaque H, somme nulle. Une charge partielle n'est pas la charge d'un ion.",
  },
  {
    id: "e01-g3",
    titre: "Orienter le dipôle de la molécule",
    situation: "Les charges partielles sont affichées. Tu cherches comment les effets des deux liaisons se combinent.",
    depart: { angle: 0, charges: true, liaisons: true, dipoles: false, arc: true },
    manipulation: "Active « Dipôles », puis fais pivoter la molécule d'au moins $45^\\circ$ pour suivre la flèche orange.",
    manipulee: (e) => e.dipoles && Math.abs(e.angle) >= 45,
    prediction: { question: "Que peut-on dire de la somme des effets des deux liaisons O–H ?", choix: ["Elle est nulle, comme pour une molécule alignée", "Elle pointe du côté de l'oxygène, le long de l'axe de symétrie", "Elle pointe vers un seul des deux hydrogènes"], bonne: 1 },
    observation: (e) => (e.dipoles ? `Avec une rotation de ${fr(e.angle, 0)}°, la flèche orange (somme des dipôles) pointe vers ${directionDipole(e.angle)} : c'est le côté de l'oxygène.` : "Active « Dipôles » pour afficher les flèches."),
    verification: "Vérifie que la flèche orange reste sur l'axe de symétrie, entre les deux hydrogènes, et qu'elle suit la rotation.",
    explication: `Les deux liaisons sont identiques et forment un angle de ${A}°. Leurs effets se composent le long de l'axe de symétrie, du côté de O. À $180^\\circ$, ils seraient opposés et se compenseraient.`,
    conclusion: "La molécule d'eau est polaire : la forme coudée empêche les effets des deux liaisons de s'annuler.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

const BASE_ETAT = { angle: 0, charges: false, dipoles: false };

/** Questions du défi 1 : bonne réponse puis réponses fausses. */
export const QUESTIONS_D1: Array<{ q: string; bonne: string; fausses: string[]; cle: string }> = [
  { cle: "porte", q: "Quel atome de la molécule d'eau porte la charge partielle négative $\\delta^-$ ?", bonne: "L'atome d'oxygène", fausses: ["Un seul des deux atomes d'hydrogène", "Les deux atomes d'hydrogène", "Aucun atome : la molécule est neutre"] },
  { cle: "liaisons", q: "Combien de liaisons $\\mathrm{O{-}H}$ la molécule d'eau possède-t-elle ?", bonne: "2", fausses: ["1", "3", "4"] },
  { cle: "forme", q: "Quelle est la forme de la molécule d'eau ?", bonne: "Coudée (angle d'environ $104{,}5^\\circ$)", fausses: ["Alignée (angle de $180^\\circ$)", "En triangle équilatéral (angle de $60^\\circ$)", "En équerre (angle de $90^\\circ$)"] },
  { cle: "signeH", q: "Quelle charge partielle porte chaque atome d'hydrogène de la molécule d'eau ?", bonne: "$\\delta^+$ (positive)", fausses: ["$\\delta^-$ (négative)", "Aucune : l'hydrogène est toujours neutre", "$+1$ charge élémentaire entière"] },
];

const defi1: DefiGen<E1> = {
  id: "e01-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1);
    const c = qcm(r, q.bonne, q.fausses);
    return {
      id: "e01-d1",
      niveau: "decouverte",
      titre: "Lire la molécule d'eau",
      consigne: q.q,
      donnees: ["Utilise la figure et les boutons de l'expérience pour répondre."],
      saisie: "choix",
      choix: c,
      indices: ["Affiche les éléments utiles (liaisons, charges partielles, angle) avec les boutons de l'expérience.", "Compte ou lis ce qui est dessiné : la figure donne la réponse."],
      correction: `${q.q}\nLa bonne réponse est « ${q.bonne} ».\nLa molécule $\\mathrm{H_2O}$ a un atome O et deux atomes H, deux liaisons $\\mathrm{O{-}H}$, une forme coudée d'environ $104{,}5^\\circ$ ; O porte $\\delta^-$ et chaque H porte $\\delta^+$.`,
    };
  },
};

const defi2: DefiGen<E1> = {
  id: "e01-d2",
  niveau: "application",
  tirer: (r) => {
    const v = entier(r, 0, 2);
    if (v === 0) {
      const x = choisir(r, [0.2, 0.3, 0.4, 0.5]);
      const attendu = -2 * x;
      return {
        id: "e01-d2",
        niveau: "application",
        titre: "Charge partielle de l'oxygène (modèle fictif)",
        consigne: "Dans ce modèle schématique, quelle charge partielle (en $e$) porte l'atome d'oxygène ?",
        donnees: [`Chaque atome d'hydrogène porte $+${fr(x, 1)}\\,e$ (valeur fictive choisie pour l'exercice).`, "La molécule d'eau est globalement neutre.", "Écris un nombre (avec son signe), en unités de $e$."],
        saisie: "nombre",
        nombre: { attendu, tolAbs: 0.005, unite: "e", invite: "ex. −0,8" },
        erreursTypiques: [{ valeur: -x, tolRel: 0.01, message: "Tu as compté un seul atome d'hydrogène : il y en a deux." }, { valeur: 2 * x, tolRel: 0.01, message: "La valeur est bonne, mais l'oxygène porte une charge partielle négative : ajoute le signe moins." }],
        indices: ["La somme des charges partielles de la molécule est nulle.", "Il y a deux atomes d'hydrogène : additionne leurs deux charges.", "$q_\\mathrm{O} + 2\\times q_\\mathrm{H} = 0$."],
        correction: `La molécule est neutre : $q_\\mathrm{O} + 2\\times q_\\mathrm{H} = 0$.\n$q_\\mathrm{O} = -2\\times(+${fr(x, 1)}\\,e) = ${fr(attendu, 1)}\\,e$.\nVérification : $${fr(x, 1)} + ${fr(x, 1)} - ${fr(2 * x, 1)} = 0$.`,
      };
    }
    if (v === 1) {
      const N = entier(r, 3, 12);
      return {
        id: "e01-d2",
        niveau: "application",
        titre: "Compter les liaisons O–H",
        consigne: `Combien de liaisons $\\mathrm{O{-}H}$ y a-t-il en tout dans ${N} molécules d'eau ?`,
        donnees: [`Nombre de molécules d'eau : $N = ${N}$.`, "Chaque molécule possède deux liaisons $\\mathrm{O{-}H}$."],
        saisie: "nombre",
        nombre: { attendu: 2 * N, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: N, tolRel: 0.001, message: "Tu as compté une liaison par molécule : il y en a deux." }, { valeur: 3 * N, tolRel: 0.001, message: "Tu as compté les atomes (3 par molécule) et non les liaisons." }],
        indices: ["Combien de liaisons dans une seule molécule ?", "Multiplie par le nombre de molécules."],
        correction: `Une molécule $\\mathrm{H_2O}$ possède $2$ liaisons $\\mathrm{O{-}H}$.\nPour $N = ${N}$ molécules : $2\\times ${N} = ${2 * N}$ liaisons.`,
      };
    }
    const attendu = ANGLE_HOH_DEGRES / 2;
    return {
      id: "e01-d2",
      niveau: "application",
      titre: "Angle avec l'axe de symétrie",
      consigne: "Quel angle (en degrés) fait chaque liaison $\\mathrm{O{-}H}$ avec l'axe de symétrie de la molécule ?",
      donnees: [`L'angle entre les deux liaisons vaut ${A}°.`, "L'axe de symétrie passe par O et partage cet angle en deux angles égaux."],
      saisie: "nombre",
      nombre: { attendu, tolAbs: 0.1, unite: "°", invite: "en degrés" },
      erreursTypiques: [{ valeur: ANGLE_HOH_DEGRES, tolRel: 0.001, message: "Tu as donné l'angle entre les deux liaisons ; l'axe de symétrie le partage en deux." }],
      indices: ["L'axe de symétrie coupe l'angle $\\widehat{\\mathrm{HOH}}$ en deux angles égaux.", "Divise l'angle par deux."],
      correction: `Les deux liaisons sont symétriques par rapport à l'axe.\n$\\dfrac{${A.replace(",", "{,}")}}{2} = ${fr(attendu, 2).replace(",", "{,}")}$ : chaque liaison fait environ $${fr(attendu, 2).replace(",", "{,}")}^\\circ$ avec l'axe.`,
    };
  },
};

/** Directions proposées dans le défi 3 (angle de rotation → description). */
export const DIRECTIONS_D3: Array<{ angle: number; texte: string }> = [
  { angle: 45, texte: "vers le haut à droite" },
  { angle: 90, texte: "vers la droite" },
  { angle: 135, texte: "vers le bas à droite" },
  { angle: 180, texte: "vers le bas" },
  { angle: -135, texte: "vers le bas à gauche" },
  { angle: -90, texte: "vers la gauche" },
  { angle: -45, texte: "vers le haut à gauche" },
  { angle: 30, texte: "vers le haut, un peu à droite" },
  { angle: 60, texte: "vers la droite, un peu au-dessus de l'horizontale" },
  { angle: 120, texte: "vers la droite, un peu au-dessous de l'horizontale" },
  { angle: 150, texte: "vers le bas, un peu à droite" },
  { angle: -150, texte: "vers le bas, un peu à gauche" },
  { angle: -120, texte: "vers la gauche, un peu au-dessous de l'horizontale" },
  { angle: -60, texte: "vers la gauche, un peu au-dessus de l'horizontale" },
  { angle: -30, texte: "vers le haut, un peu à gauche" },
];

/** Affirmations du défi 3 (vraie ou fausse). */
export const AFFIRMATIONS_D3: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "neutre", texte: "La molécule d'eau est neutre, donc elle ne porte aucune charge partielle.", vraie: false, explication: "Neutre ne veut pas dire sans charges : $\\delta^-$ sur O et $\\delta^+$ sur chaque H, de somme nulle." },
  { cle: "polaire", texte: "La molécule d'eau est polaire parce que ses liaisons O–H sont polarisées et que la molécule est coudée.", vraie: true, explication: "Les deux conditions sont réunies : liaisons polarisées et effets non compensés à cause de l'angle d'environ $104{,}5^\\circ$." },
  { cle: "pivote", texte: "Faire pivoter la molécule modifie l'angle $\\widehat{\\mathrm{HOH}}$.", vraie: false, explication: "Une rotation déplace la molécule en bloc : l'angle ne change pas." },
  { cle: "compense", texte: "La charge partielle de l'oxygène compense exactement celles des deux hydrogènes.", vraie: true, explication: "$\\delta^- + 2\\delta^+ = 0$ : la molécule est globalement neutre." },
  { cle: "entiere", texte: "Une charge partielle $\\delta^+$ est une charge entière, comme celle de l'ion $\\mathrm{Na^+}$.", vraie: false, explication: "Une charge partielle est une fraction de charge élémentaire ; l'ion $\\mathrm{Na^+}$ porte une charge entière." },
  { cle: "lineaire", texte: "Si la molécule était alignée ($180^\\circ$), les effets des deux liaisons O–H se compenseraient.", vraie: true, explication: "Deux effets identiques et de sens opposés s'annulent : une molécule alignée ne serait pas polaire." },
];

const defi3: DefiGen<E1> = {
  id: "e01-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    if (r() < 0.5) {
      const d = choisir(r, DIRECTIONS_D3);
      const base: Defi<E1> = {
        id: "e01-d3",
        niveau: "raisonnement",
        titre: "Orienter le côté de l'oxygène",
        consigne: `Règle la scène : charges partielles et dipôles affichés, et côté de l'oxygène (flèche orange) tourné ${d.texte}.`,
        donnees: ["À rotation $0^\\circ$, la flèche orange pointe vers le haut.", "La rotation positive se fait dans le sens des aiguilles d'une montre.", "Tolérance : $10^\\circ$."],
        saisie: "etat",
        etat: {
          cible: (e) => e.charges && e.dipoles && ecartAngle(e.angle, d.angle) <= 10,
          depart: BASE_ETAT,
          consigneCommande: "Active « Charges partielles » et « Dipôles », puis règle la rotation.",
        },
        indices: ["La flèche orange est tournée vers le côté de l'oxygène.", "À $0^\\circ$ elle pointe vers le haut ; $90^\\circ$ la fait pointer vers la droite (sens horaire).", "Active les deux boutons, puis règle la rotation."],
        correction: `La flèche pointe vers le haut à $0^\\circ$ et suit la rotation dans le sens horaire.\nPour qu'elle pointe ${d.texte}, il faut une rotation d'environ $${d.angle}^\\circ$.\nIl faut aussi afficher les charges partielles et les dipôles.`,
      };
      return base;
    }
    const a = choisir(r, AFFIRMATIONS_D3);
    return {
      id: "e01-d3",
      niveau: "raisonnement",
      titre: "Juger une affirmation",
      consigne: "Cette affirmation sur la molécule d'eau est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix",
      choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Appuie-toi sur la forme coudée et sur les charges partielles.", "Manipule la scène pour vérifier : pivote la molécule, affiche charges et dipôles."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

export const DEFIS_1: DefiGen<E1>[] = [defi1, defi2, defi3];
