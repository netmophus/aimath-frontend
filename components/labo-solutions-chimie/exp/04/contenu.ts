/** Contenu pédagogique de l'expérience 4 : sel et sucre dans l'eau. */
import { COMPOSES, COMPOSES_IDS, IONS } from "@/lib/solutionsChimie/donnees";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { qcm } from "../02/partage";
import { TEXTE_COURANT, niveauCourant, type E4 } from "./Scene";

const tex = (id: keyof typeof COMPOSES) => `$${COMPOSES[id].tex}$`;

export const ETAPES_4: EtapeComprendre<E4>[] = [
  {
    titre: "1. Deux solides",
    quoi: "À gauche (A), un cristal ionique de chlorure de sodium ; à droite (B), du sucre (saccharose $\\mathrm{C_{12}H_{22}O_{11}}$).",
    pourquoi: "Le cristal est fait d'ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ ; le sucre est fait de molécules neutres.",
    propriete: "Un composé ionique est constitué d'ions ; un composé moléculaire est constitué de molécules.",
    resultat: "Avant l'eau, aucun des deux solides ne conduit le courant : A et B sont des solides.",
    etat: { compose: "NaCl", phase: 1, courant: false },
    dureeMs: 4500,
  },
  {
    titre: "2. Dans l'eau",
    quoi: "Les deux solides sont introduits dans deux béchers d'eau.",
    pourquoi: "L'eau est en contact avec la surface de chaque solide.",
    propriete: "La dissolution commence à l'interface entre le solide et l'eau.",
    resultat: "Les solides sont encore entiers.",
    etat: { compose: "NaCl", phase: 2, courant: false },
    dureeMs: 3500,
  },
  {
    titre: "3. Deux mécanismes différents",
    quoi: "Dans A, des ions se séparent du cristal et s'entourent d'eau. Dans B, des molécules de sucre se détachent du solide, sans se couper en morceaux chargés.",
    pourquoi: "Dans A, l'eau polaire attire les ions ; dans B, elle sépare des molécules entières.",
    propriete: "Dissoudre un composé ionique disperse des ions ; dissoudre du sucre disperse des molécules.",
    resultat: "Les deux solides se dissolvent, mais pas de la même façon.",
    etat: { compose: "NaCl", phase: 3, courant: false },
    dureeMs: 5000,
  },
  {
    titre: "4. Les deux solutions",
    quoi: "La solution A contient des ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ ; la solution B contient des molécules de saccharose neutres.",
    pourquoi: "Les ions existaient dans le cristal ; les molécules de sucre existaient dans le solide.",
    propriete: "Électriquement, A et B sont neutres ; seule A contient des entités chargées mobiles.",
    resultat: "A : ions dispersés. B : molécules neutres dispersées.",
    etat: { compose: "NaCl", phase: 4, courant: false },
    dureeMs: 4500,
  },
  {
    titre: "5. Le test du courant",
    quoi: "On ferme le circuit : l'ampoule brille avec la solution A, pas avec B.",
    pourquoi: "Des entités chargées mobiles (les ions) sont nécessaires pour que la solution laisse passer le courant.",
    propriete: "Une solution conduit le courant quand elle contient des ions mobiles (observation qualitative).",
    resultat: "A : courant oui. B : courant non. La conclusion est qualitative : aucune valeur chiffrée n'est donnée.",
    etat: { compose: "NaCl", phase: 4, courant: true },
    dureeMs: 5000,
  },
  {
    titre: "6. Un autre sel",
    quoi: "Avec le chlorure de calcium dans A, les ions sont $\\mathrm{Ca^{2+}}$ et $\\mathrm{Cl^-}$ ; l'ampoule brille aussi.",
    pourquoi: "Tout composé ionique dissous libère des ions mobiles.",
    propriete: "Le sucre ne libère aucun ion, quel que soit le composé ionique comparé.",
    resultat: "Même comportement qualitatif : A conduit, B ne conduit pas.",
    etat: { compose: "CaCl2", phase: 4, courant: true },
    dureeMs: 5000,
  },
];

export const GUIDEES_4: ActiviteGuidee<E4>[] = [
  {
    id: "e04-g1",
    titre: "Ions ou molécules ?",
    situation: "Un cristal ionique (A) et du sucre (B) sont dissous dans l'eau.",
    depart: { compose: "NaCl", phase: 1, courant: false },
    manipulation: "Avance jusqu'à la phase 4 (solutions obtenues) et compare les particules de A et de B.",
    manipulee: (e) => e.phase === 4,
    prediction: { question: "Que contient la solution B (sucre) ?", choix: ["Des ions chargés", "Des molécules de saccharose neutres", "Des atomes isolés de carbone"], bonne: 1 },
    observation: (e) => `Phase ${e.phase} : ${e.phase === 4 ? `A contient des ions ${COMPOSES[e.compose].texte} dispersés (disques portant un signe de charge) ; B contient des molécules de saccharose, sans signe de charge.` : "avance jusqu'à la phase 4 pour comparer les solutions."}`,
    verification: "Cherche un signe + ou − sur les particules de B : il n'y en a pas. Compare avec A.",
    explication: "Le saccharose est un composé moléculaire : ses molécules sont neutres et restent entières en solution. Il ne se forme aucun ion.",
    conclusion: "Dans A les ions sont dispersés ; dans B les molécules neutres sont dispersées.",
  },
  {
    id: "e04-g2",
    titre: "Le test du courant",
    situation: "Deux circuits identiques à très basse tension contiennent chacun une ampoule et deux électrodes plongées dans A et dans B.",
    depart: { compose: "NaCl", phase: 4, courant: false },
    manipulation: "Place la phase sur 4 et ferme le circuit de test.",
    manipulee: (e) => e.phase === 4 && e.courant,
    prediction: { question: "Quelle ampoule brille ?", choix: ["Celle de A seulement", "Celle de B seulement", "Les deux", "Aucune"], bonne: 0 },
    observation: (e) => `Circuit ${e.courant ? "fermé" : "ouvert"}, phase ${e.phase} : courant dans A : ${e.courant ? TEXTE_COURANT[niveauCourant(e.phase, e.courant, "A")] : "circuit ouvert"} ; courant dans B : ${e.courant ? TEXTE_COURANT[niveauCourant(e.phase, e.courant, "B")] : "circuit ouvert"}.`,
    verification: "Compare l'état des deux ampoules et les mentions « Courant » sous les béchers avec ta prédiction.",
    explication: "Pour laisser passer le courant, une solution doit contenir des entités chargées mobiles. A en contient (les ions), B n'en contient pas (molécules neutres).",
    conclusion: "Une solution ionique conduit le courant ; la solution de sucre ne le conduit pas. Cette comparaison est qualitative.",
  },
  {
    id: "e04-g3",
    titre: "Deux dissolutions, deux phénomènes",
    situation: "Sel et sucre disparaissent tous deux dans l'eau : on dit qu'ils se dissolvent.",
    depart: { compose: "NaCl", phase: 1, courant: false },
    manipulation: "Choisis $\\mathrm{CaCl_2}$ dans A, place la phase sur 4 et ferme le circuit.",
    manipulee: (e) => e.compose === "CaCl2" && e.phase === 4 && e.courant,
    prediction: { question: "Les phénomènes microscopiques de ces deux dissolutions sont-ils identiques ?", choix: ["Oui : des ions sont libérés dans les deux cas", "Non : des ions pour le composé ionique, des molécules neutres pour le sucre", "Non : le sucre ne se dissout pas"], bonne: 1 },
    observation: (e) => `A (${COMPOSES[e.compose].texte}) : ions dispersés, courant ${e.courant ? TEXTE_COURANT[niveauCourant(e.phase, e.courant, "A")] : "non testé"} ; B (saccharose) : molécules neutres dispersées, courant ${e.courant ? TEXTE_COURANT[niveauCourant(e.phase, e.courant, "B")] : "non testé"}.`,
    verification: "Relis la comparaison : entités dispersées, charge de ces entités, courant. Que remarques-tu ?",
    explication: "Dans les deux cas le solide se disperse dans l'eau, mais les entités dispersées sont différentes : des ions chargés dans A, des molécules neutres dans B.",
    conclusion: "« Se dissoudre » ne veut pas dire « libérer des ions » : cela dépend de la nature du solide.",
  },
];

const QUESTIONS_D1_4: Array<{ cle: string; q: (id: keyof typeof COMPOSES) => string; bonne: (id: keyof typeof COMPOSES) => string; fausses: string[] }> = [
  { cle: "conduit", q: (id) => `On teste A (${tex(id)} dissous) et B (sucre dissous). Quelle solution laisse passer le courant ?`, bonne: () => "A seulement", fausses: ["B seulement", "A et B", "Ni A ni B"] },
  { cle: "contientB", q: () => "Que contient la solution de sucre ?", bonne: () => "Des molécules neutres dispersées", fausses: ["Des ions positifs et négatifs", "Uniquement des ions négatifs", "Des atomes séparés"] },
  { cle: "contientA", q: (id) => `Quelles entités sont dispersées dans la solution de ${COMPOSES[id].nom} ${tex(id)} ?`, bonne: () => "Des ions", fausses: ["Des molécules neutres de ce composé", "Des atomes isolés", "Des électrons libres"] },
  { cle: "chargeB", q: () => "Une molécule de saccharose en solution porte-t-elle une charge électrique globale ?", bonne: () => "Non, elle est neutre", fausses: ["Oui, positive", "Oui, négative", "Oui, une charge positive ou négative selon la solution"] },
];

const defi1: DefiGen<E4> = {
  id: "e04-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const id = choisir(r, COMPOSES_IDS);
    const q = choisir(r, QUESTIONS_D1_4);
    return {
      id: "e04-d1",
      niveau: "decouverte",
      titre: "Lire la comparaison sel et sucre",
      consigne: q.q(id),
      donnees: ["Aide-toi de la phase 4 et du test du circuit."],
      saisie: "choix",
      choix: qcm(r, q.bonne(id), q.fausses),
      indices: ["Regarde les particules des deux béchers à la phase 4 : portent-elles un signe de charge ?", "Ferme le circuit de test et observe les ampoules."],
      correction: `Réponse : « ${q.bonne(id)} ».\nLa solution ionique contient des ions mobiles ; la solution de sucre contient des molécules neutres. Seule la première conduit le courant (observation qualitative).`,
    };
  },
};

const defi2: DefiGen<E4> = {
  id: "e04-d2",
  niveau: "application",
  tirer: (r) => {
    const id = choisir(r, COMPOSES_IDS);
    const co = COMPOSES[id];
    const N = entier(r, 2, 9);
    const v = entier(r, 0, 2);
    if (v === 0) {
      return {
        id: "e04-d2",
        niveau: "application",
        titre: "Ions dans le bécher A",
        consigne: "Combien d'ions (de toutes sortes) contient la solution A ?",
        donnees: [`On dissout $N = ${N}$ unités formulaires de ${tex(id)} (dissolution complète).`],
        saisie: "nombre",
        nombre: { attendu: (co.cation.nu + co.anion.nu) * N, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * N, tolRel: 0.001, message: "Tu as compté deux ions par unité formulaire : regarde les indices de la formule." }].filter((t) => t.valeur !== (co.cation.nu + co.anion.nu) * N),
        indices: ["Écris l'équation de dissolution du composé.", "Additionne les coefficients des ions, puis multiplie par $N$."],
        correction: `Une unité ${tex(id)} libère ${co.cation.nu} + ${co.anion.nu} = ${co.cation.nu + co.anion.nu} ions.\n$${co.cation.nu + co.anion.nu}\\times ${N} = ${(co.cation.nu + co.anion.nu) * N}$ ions.`,
      };
    }
    if (v === 1) {
      return {
        id: "e04-d2",
        niveau: "application",
        titre: "Ions dans le bécher B",
        consigne: "Combien d'ions contient la solution B (sucre) ?",
        donnees: [`On dissout $N = ${N}$ molécules de saccharose $\\mathrm{C_{12}H_{22}O_{11}}$ (schéma).`],
        saisie: "nombre",
        nombre: { attendu: 0, tolAbs: 0.001, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: N, tolRel: 0.001, message: "Les molécules de saccharose restent entières et neutres : elles ne sont pas des ions." }],
        indices: ["Le saccharose est un composé moléculaire.", "Ses molécules se dispersent sans se transformer en ions."],
        correction: "Le saccharose se disperse sous forme de molécules neutres : aucun ion n'est libéré.\nLe nombre d'ions vaut $0$.",
      };
    }
    return {
      id: "e04-d2",
      niveau: "application",
      titre: "Ions de l'anion dans A",
      consigne: `Combien d'ions $${IONS[co.anion.ion].tex}$ la solution A contient-elle ?`,
      donnees: [`On dissout $N = ${N}$ unités formulaires de ${tex(id)}.`],
      saisie: "nombre",
      nombre: { attendu: co.anion.nu * N, tolAbs: 0.01, invite: "un nombre entier" },
      indices: ["Combien d'anions une unité formulaire libère-t-elle ?", "Multiplie par $N$."],
      correction: `Une unité ${tex(id)} libère ${co.anion.nu} anion${co.anion.nu > 1 ? "s" : ""}.\n$${co.anion.nu}\\times ${N} = ${co.anion.nu * N}$.`,
    };
  },
};

export const AFFIRMATIONS_D3_4: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "ions", texte: "Comme le sel et le sucre se dissolvent tous deux, ils libèrent tous deux des ions.", vraie: false, explication: "Le sel libère des ions ; le sucre se disperse sous forme de molécules neutres." },
  { cle: "seuleA", texte: "Seule la solution ionique contient des entités chargées mobiles, ce qui explique que l'ampoule brille.", vraie: true, explication: "Les ions mobiles de A permettent le passage du courant ; B n'en contient pas." },
  { cle: "conduitPas", texte: "Une solution qui ne conduit pas le courant ne contient aucune substance dissoute.", vraie: false, explication: "La solution de sucre contient du saccharose dissous : ses molécules sont neutres, donc le courant ne passe pas." },
  { cle: "moleculesB", texte: "Dans la solution de sucre, les molécules de saccharose sont dispersées sans être séparées en ions.", vraie: true, explication: "Les molécules restent entières et neutres." },
  { cle: "eauIons", texte: "Dans le bécher A, les molécules d'eau participent à la séparation et à la dispersion des ions du cristal.", vraie: true, explication: "L'eau est polaire : elle s'oriente autour des ions et les écarte les uns des autres." },
];

const defi3: DefiGen<E4> = {
  id: "e04-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    if (r() < 0.35) {
      const id = choisir(r, COMPOSES_IDS);
      return {
        id: "e04-d3",
        niveau: "raisonnement",
        titre: "Allumer l'ampoule de A",
        consigne: `Règle la scène pour que l'ampoule du bécher A brille nettement avec le composé ${tex(id)} dissous.`,
        donnees: ["L'ampoule brille nettement quand les ions sont dispersés (phase 4) et que le circuit est fermé."],
        saisie: "etat",
        etat: { cible: (e) => e.compose === id && e.phase === 4 && e.courant, depart: { compose: id === "NaCl" ? "KCl" : "NaCl", phase: 1, courant: false }, consigneCommande: "Choisis le composé, la phase et l'état du circuit." },
        indices: ["Les ions doivent être dispersés : quelle phase ?", "Le circuit doit être fermé."],
        correction: `Il faut choisir ${tex(id)}, placer la phase sur 4 (ions dispersés) et fermer le circuit.\nL'ampoule de B reste éteinte : le sucre ne libère pas d'ions.`,
      };
    }
    const a = choisir(r, AFFIRMATIONS_D3_4);
    return {
      id: "e04-d3",
      niveau: "raisonnement",
      titre: "Juger une affirmation",
      consigne: "Cette affirmation est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix",
      choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Distingue ions et molécules neutres.", "Rappelle-toi ce qu'il faut pour laisser passer le courant dans une solution."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

export const DEFIS_4: DefiGen<E4>[] = [defi1, defi2, defi3];
