/** Contenu pédagogique de l'expérience 1 : reconnaître un donneur et un accepteur de proton (Brønsted). */
import { qcm } from "@/components/labo-solutions-chimie/exp/02/partage";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { REACTIONS, diagnostic, identificationJuste, type E1 } from "./modele";

export const EQ1 = "$\\mathrm{HCl}_{(\\mathrm{g})}+\\mathrm{H_2O}_{(\\ell)}\\longrightarrow\\mathrm{H_3O^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}$";
const tx = (x: number, d: number) => (Number.isFinite(x) ? x.toFixed(d).replace(".", "{,}") : "0");
const base: E1 = { reaction: 0, inverse: false, phase: 1, donneur: -1, accepteur: -1 };

export const ETAPES_1: EtapeComprendre<E1>[] = [
  {
    titre: "1. Deux espèces",
    quoi: "Une molécule $\\mathrm{HCl}$ et une molécule $\\mathrm{H_2O}$ sont séparées, avant tout échange.",
    pourquoi: "Chaque espèce est neutre : $\\mathrm{HCl}$ porte un atome H lié à Cl, l'eau porte deux atomes H liés à O.",
    propriete: "Une espèce chimique est décrite par ses atomes et sa charge électrique.",
    resultat: "Avant l'échange : $\\mathrm{HCl}$ (charge $0$) et $\\mathrm{H_2O}$ (charge $0$).",
    etat: { ...base, phase: 1 },
    dureeMs: 4500,
  },
  {
    titre: "2. Donneur et accepteur",
    quoi: "Les deux espèces se rapprochent : l'hydrogène de $\\mathrm{HCl}$ est tourné vers l'oxygène de l'eau.",
    pourquoi: "Dans $\\mathrm{HCl}$, le doublet de la liaison H–Cl est attiré par Cl ; l'hydrogène est prêt à partir sans son électron. L'oxygène de l'eau porte des doublets non liants qui peuvent accueillir ce noyau.",
    propriete: "Selon Brønsted, un donneur de proton est une espèce qui perd un proton $\\mathrm{H^+}$ ; un accepteur de proton est une espèce qui gagne un proton.",
    resultat: "$\\mathrm{HCl}$ est le donneur, $\\mathrm{H_2O}$ est l'accepteur.",
    etat: { ...base, phase: 2, donneur: 0, accepteur: 1 },
    dureeMs: 5000,
  },
  {
    titre: "3. Le proton se déplace",
    quoi: "La flèche courbe suit l'hydrogène transféré : il quitte $\\mathrm{HCl}$ et rejoint l'oxygène de l'eau.",
    pourquoi: "La liaison H–Cl se rompt pendant qu'une liaison O–H se forme ; le doublet de la liaison H–Cl reste sur le chlore.",
    propriete: "Le transfert d'un proton se représente par un déplacement de l'hydrogène du donneur vers l'accepteur ; le proton n'existe pas libre dans l'eau.",
    resultat: "Un seul proton est transféré, du donneur vers l'accepteur.",
    etat: { ...base, phase: 3, donneur: 0, accepteur: 1 },
    dureeMs: 5000,
  },
  {
    titre: "4. Espèces obtenues",
    quoi: "Le donneur est devenu l'ion chlorure $\\mathrm{Cl^-}$ ; l'accepteur est devenu l'ion hydronium $\\mathrm{H_3O^+}$.",
    pourquoi: "En perdant un proton, $\\mathrm{HCl}$ perd une charge $+1$ : sa charge passe de $0$ à $-1$. En gagnant un proton, l'eau gagne une charge $+1$ : sa charge passe de $0$ à $+1$.",
    propriete: "Le donneur voit sa charge diminuer d'une unité, l'accepteur voit sa charge augmenter d'une unité.",
    resultat: `Équation : ${EQ1}.`,
    etat: { ...base, phase: 4, donneur: 0, accepteur: 1 },
    dureeMs: 5500,
  },
  {
    titre: "5. Conservation des charges",
    quoi: "Le tableau compte les atomes et les charges avant et après le transfert.",
    pourquoi: "Un transfert de proton déplace un noyau d'hydrogène : aucun atome n'apparaît ni ne disparaît, et la charge perdue par le donneur est gagnée par l'accepteur.",
    propriete: "Les éléments et la charge électrique totale sont conservés.",
    resultat: "Atomes : H $3\\to 3$, O $1\\to 1$, Cl $1\\to 1$. Charge : $0\\to(+1)+(-1)=0$.",
    etat: { ...base, phase: 5, donneur: 0, accepteur: 1 },
    dureeMs: 5500,
  },
  {
    titre: "6. L'ordre d'écriture ne compte pas",
    quoi: "On écrit maintenant $\\mathrm{H_2O}$ avant $\\mathrm{HCl}$ : les espèces changent de place sur le schéma.",
    pourquoi: "Le rôle d'une espèce se lit dans ce qu'elle fait (perdre ou gagner un proton), pas dans sa place dans l'écriture.",
    propriete: "Le donneur reste l'espèce qui perd le proton, quel que soit l'ordre des réactifs.",
    resultat: "$\\mathrm{HCl}$ reste le donneur et $\\mathrm{H_2O}$ reste l'accepteur.",
    etat: { ...base, inverse: true, phase: 1, donneur: 1, accepteur: 0 },
    dureeMs: 5000,
  },
  {
    titre: "7. Un autre exemple : l'eau pure",
    quoi: "Entre deux molécules d'eau, l'une donne un proton et l'autre le reçoit.",
    pourquoi: "Une molécule d'eau peut perdre un proton (elle devient $\\mathrm{OH^-}$) ou en gagner un (elle devient $\\mathrm{H_3O^+}$).",
    propriete: "L'eau peut jouer le rôle de donneur ou d'accepteur selon la situation ; ici l'échange est très limité, d'où la double flèche $\\rightleftharpoons$.",
    resultat: "$2\\,\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H_3O^+}+\\mathrm{OH^-}$ : atomes et charge conservés.",
    etat: { ...base, reaction: 1, phase: 5, donneur: 0, accepteur: 1 },
    dureeMs: 5500,
  },
];

export const GUIDEES_1: ActiviteGuidee<E1>[] = [
  {
    id: "e01-g1",
    titre: "Qui donne, qui reçoit ?",
    situation: "Une molécule $\\mathrm{HCl}$ et une molécule $\\mathrm{H_2O}$ vont échanger un proton (simulation sur écran).",
    depart: { ...base },
    manipulation: "Avec les boutons (ou en cliquant sur le schéma), désigne un donneur et un accepteur de proton, puis avance jusqu'à la phase 4.",
    manipulee: (e) => (e.donneur === 0 || e.donneur === 1) && (e.accepteur === 0 || e.accepteur === 1) && e.donneur !== e.accepteur && e.phase >= 4,
    prediction: { question: "Quelle espèce va donner un proton ?", choix: ["$\\mathrm{HCl}$", "$\\mathrm{H_2O}$", "Les deux"], bonne: 0 },
    observation: (e) => `Phase ${e.phase}. ${diagnostic(e).message}`,
    verification: "Compare ton choix de départ, l'animation et le verdict affiché sous les boutons.",
    explication: "Le donneur est l'espèce qui perd un proton : $\\mathrm{HCl}$ devient $\\mathrm{Cl^-}$. L'accepteur est celle qui en gagne un : $\\mathrm{H_2O}$ devient $\\mathrm{H_3O^+}$.",
    conclusion: `Équation : ${EQ1}.`,
  },
  {
    id: "e01-g2",
    titre: "Suivre le proton",
    situation: "Un seul hydrogène change de place dans cette transformation.",
    depart: { ...base, donneur: 0, accepteur: 1, phase: 1 },
    manipulation: "Fais avancer l'animation phase après phase jusqu'à la phase 5.",
    manipulee: (e) => e.reaction === 0 && e.phase === 5,
    prediction: { question: "Pendant l'échange, que devient le proton $\\mathrm{H^+}$ transféré ?", choix: ["Il reste libre dans l'eau", "Il passe du donneur à l'accepteur sans rester libre", "Il disparaît : les atomes ne sont pas conservés"], bonne: 1 },
    observation: (e) => (e.phase === 5 ? "Phase 5 : le donneur est devenu Cl⁻ (charge 0 → −1) ; l'accepteur est devenu H₃O⁺ (charge 0 → +1) ; charge totale 0 → 0." : `Phase ${e.phase} : avance jusqu'à la phase 5 pour lire le bilan des charges.`),
    verification: "Suis le proton de la phase 2 à la phase 5, puis lis les lignes « Charge du donneur » et « Charge de l'accepteur » du tableau.",
    explication: "Le proton passe du donneur à l'accepteur et ne reste pas libre dans l'eau. Il emporte sa charge $+1$ : le donneur passe de $0$ à $-1$, l'accepteur de $0$ à $+1$. La somme reste $0$.",
    conclusion: "Un transfert de proton conserve les atomes et la charge totale.",
  },
  {
    id: "e01-g3",
    titre: "L'ordre d'écriture change-t-il les rôles ?",
    situation: "On peut écrire $\\mathrm{HCl+H_2O}$ ou $\\mathrm{H_2O+HCl}$ : c'est la même transformation.",
    depart: { ...base },
    manipulation: "Inverse l'ordre d'écriture, puis désigne de nouveau le donneur.",
    manipulee: (e) => e.inverse && (e.donneur === 0 || e.donneur === 1),
    prediction: { question: "Quand on écrit $\\mathrm{H_2O+HCl}$, quelle espèce est le donneur ?", choix: ["$\\mathrm{H_2O}$, parce qu'elle est écrite en premier", "$\\mathrm{HCl}$, comme avant", "Aucune des deux"], bonne: 1 },
    observation: (e) => (e.inverse ? `Ordre inversé. ${diagnostic(e).message}` : "Inverse l'ordre d'écriture pour continuer."),
    verification: "Regarde la position de $\\mathrm{HCl}$ sur le schéma : elle a changé, son rôle non.",
    explication: "Le rôle d'une espèce dépend de ce qu'elle fait au proton, pas de la place où on l'écrit.",
    conclusion: "Le donneur reste le donneur, quel que soit l'ordre d'écriture des réactifs.",
  },
  {
    id: "e01-g4",
    titre: "L'eau est-elle toujours accepteur ?",
    situation: "Dans l'eau pure, deux molécules d'eau échangent un proton, mais très peu.",
    depart: { ...base },
    manipulation: "Choisis la réaction de l'eau pure, désigne la molécule donneuse et amène la phase à 5.",
    manipulee: (e) => e.reaction === 1 && e.phase === 5 && (e.donneur === 0 || e.donneur === 1),
    prediction: { question: "Dans l'eau pure, que devient la molécule d'eau qui donne un proton ?", choix: ["$\\mathrm{H_3O^+}$", "$\\mathrm{OH^-}$", "$\\mathrm{H^+}$ libre"], bonne: 1 },
    observation: (e) => (e.reaction === 1 && e.phase === 5 ? `Phase 5 : la molécule donneuse est devenue OH⁻ (charge 0 → −1), l'autre H₃O⁺ (0 → +1). ${diagnostic(e).message}` : "Choisis l'eau pure et amène la phase à 5."),
    verification: "Compare la charge de chaque produit avec le bilan du tableau.",
    explication: "Une molécule d'eau qui perd un proton devient $\\mathrm{OH^-}$ ; celle qui en gagne un devient $\\mathrm{H_3O^+}$. Les deux rôles existent pour l'eau.",
    conclusion: "L'eau peut être donneur ou accepteur de proton, selon l'autre espèce.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

export const QUESTIONS_D1_1: Array<{ cle: string; q: string; bonne: string; fausses: string[] }> = [
  { cle: "donneur", q: "Selon Brønsted, qu'est-ce qu'un donneur de proton ?", bonne: "Une espèce qui perd un proton $\\mathrm{H^+}$", fausses: ["Une espèce qui capte un proton $\\mathrm{H^+}$", "Une espèce qui perd un électron", "Une espèce qui gagne un atome d'oxygène"] },
  { cle: "accepteur", q: "Selon Brønsted, qu'est-ce qu'un accepteur de proton ?", bonne: "Une espèce qui gagne un proton $\\mathrm{H^+}$", fausses: ["Une espèce qui perd un proton $\\mathrm{H^+}$", "Une espèce qui gagne un électron", "Une espèce qui perd un atome d'oxygène"] },
  { cle: "donHCl", q: "Dans la réaction de $\\mathrm{HCl}$ avec $\\mathrm{H_2O}$, quelle espèce est le donneur de proton ?", bonne: "$\\mathrm{HCl}$", fausses: ["$\\mathrm{H_2O}$", "$\\mathrm{H_3O^+}$", "Aucune espèce"] },
  { cle: "accH2O", q: "Dans la réaction de $\\mathrm{HCl}$ avec $\\mathrm{H_2O}$, quelle espèce est l'accepteur de proton ?", bonne: "$\\mathrm{H_2O}$", fausses: ["$\\mathrm{HCl}$", "$\\mathrm{Cl^-}$", "Aucune espèce"] },
  { cle: "produitAcc", q: "Quelle espèce se forme quand une molécule d'eau reçoit un proton ?", bonne: "$\\mathrm{H_3O^+}$", fausses: ["$\\mathrm{OH^-}$", "$\\mathrm{H_2}$", "$\\mathrm{O^{2-}}$"] },
  { cle: "produitDon", q: "Quelle espèce se forme quand $\\mathrm{HCl}$ perd un proton ?", bonne: "$\\mathrm{Cl^-}$", fausses: ["$\\mathrm{Cl^+}$", "$\\mathrm{Cl}$ (neutre)", "$\\mathrm{H_3O^+}$"] },
];

const defi1: DefiGen<E1> = {
  id: "e01-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D1_1);
    return {
      id: "e01-d1",
      niveau: "decouverte",
      titre: "Définitions de Brønsted",
      consigne: q.q,
      donnees: ["Aide-toi de l'animation du transfert de proton."],
      saisie: "choix",
      choix: qcm(r, q.bonne, q.fausses),
      indices: ["Pense à ce qui arrive au proton $\\mathrm{H^+}$ : il part ou il arrive ?", "Observe la charge de l'espèce avant et après."],
      correction: `Réponse : « ${q.bonne} ».\nUn donneur perd un proton (sa charge diminue de $1$) ; un accepteur en gagne un (sa charge augmente de $1$).`,
    };
  },
};

const defi2: DefiGen<E1> = {
  id: "e01-d2",
  niveau: "application",
  tirer: (r) => {
    const inv = r() < 0.5;
    const eq = REACTIONS[0].equation(inv);
    return {
      id: "e01-d2", niveau: "application", titre: "Désigner donneur et accepteur",
      consigne: "Règle la scène : désigne le donneur de proton et l'accepteur de proton.",
      donnees: [`Équation : $${eq}$`, "Les espèces sont placées à gauche et à droite dans l'ordre de l'équation."],
      saisie: "etat",
      etat: {
        cible: (e: E1) => e.reaction === 0 && e.inverse === inv && identificationJuste(e),
        depart: { ...base, inverse: inv },
        consigneCommande: "Désigne chaque rôle avec les boutons, ou clique sur l'espèce du schéma.",
      },
      indices: ["Cherche l'espèce qui perd un atome H.", "L'espèce qui perd le proton voit sa charge passer de $0$ à $-1$.", "L'ordre d'écriture ne donne pas le rôle."],
      correction: `Le donneur est $\\mathrm{HCl}$ (il devient $\\mathrm{Cl^-}$) et l'accepteur est $\\mathrm{H_2O}$ (elle devient $\\mathrm{H_3O^+}$), même quand on écrit ${inv ? "$\\mathrm{H_2O}$ avant $\\mathrm{HCl}$" : "$\\mathrm{HCl}$ avant $\\mathrm{H_2O}$"}.`,
    };
  },
};

export const MASSES_D3_1 = [0.73, 1.825, 3.65, 7.3];

const defi3: DefiGen<E1> = {
  id: "e01-d3",
  niveau: "application",
  tirer: (r) => {
    const v = entier(r, 0, 4);
    const k = entier(r, 2, 12);
    if (v === 0) {
      return {
        id: "e01-d3", niveau: "application", titre: "Hydrogènes dans les produits",
        consigne: "Combien d'atomes d'hydrogène contiennent les ions $\\mathrm{H_3O^+}$ formés ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ donnent chacune un proton à une molécule d'eau.`, `Équation : ${EQ1}`],
        saisie: "nombre", nombre: { attendu: 3 * k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Chaque ion $\\mathrm{H_3O^+}$ contient trois atomes d'hydrogène." }],
        indices: ["Lis l'indice de H dans $\\mathrm{H_3O^+}$.", "Multiplie par le nombre d'ions formés."],
        correction: `$k=${k}$ ions $\\mathrm{H_3O^+}$ contiennent $3\\times ${k}=${3 * k}$ atomes H.`,
      };
    }
    if (v === 1) {
      return {
        id: "e01-d3", niveau: "application", titre: "Charge totale des produits",
        consigne: "Quelle est la charge totale (en $e$) des espèces obtenues ?",
        donnees: [`$${k}$ ions $\\mathrm{H_3O^+}$ (charge $+1$) et $${k}$ ions $\\mathrm{Cl^-}$ (charge $-1$) sont obtenus.`],
        saisie: "nombre", nombre: { attendu: 0, tolAbs: 0.001, unite: "e" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "N'oublie pas les charges négatives des ions $\\mathrm{Cl^-}$." }],
        indices: ["Additionne les charges positives et négatives.", "Les deux sortes d'ions sont en même nombre."],
        correction: `$${k}\\times(+1)+${k}\\times(-1)=0$ : la charge totale est conservée (elle valait $0$ avant).`,
      };
    }
    if (v === 2) {
      return {
        id: "e01-d3", niveau: "application", titre: "Variation de charge du donneur",
        consigne: "De combien varie la charge totale de l'ensemble des donneurs de proton (en $e$, valeur algébrique) ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ (charge $0$) donnent un proton et deviennent $${k}$ ions $\\mathrm{Cl^-}$ (charge $-1$).`],
        saisie: "nombre", nombre: { attendu: -k, tolAbs: 0.001, unite: "e" },
        erreursTypiques: [{ valeur: k, tolRel: 0.001, message: "Le donneur perd un proton : sa charge diminue, la variation est négative." }],
        indices: ["Quelle est la charge du donneur avant ? après ?", "Variation = charge après − charge avant, pour une molécule, puis pour toutes."],
        correction: `Pour une molécule : $(-1)-0=-1$.\nPour $${k}$ molécules : $${k}\\times(-1)=${-k}$.`,
      };
    }
    if (v === 3) {
      return {
        id: "e01-d3", niveau: "application", titre: "Protons transférés",
        consigne: "Combien de protons sont transférés au total ?",
        donnees: [`$${k}$ molécules $\\mathrm{HCl}$ réagissent complètement avec l'eau.`, "Chaque molécule $\\mathrm{HCl}$ transfère un seul proton."],
        saisie: "nombre", nombre: { attendu: k, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * k, tolRel: 0.001, message: "Chaque molécule $\\mathrm{HCl}$ ne transfère qu'un seul proton, pas deux." }],
        indices: ["Combien de protons une molécule $\\mathrm{HCl}$ peut-elle donner ?", "Multiplie par le nombre de molécules."],
        correction: `$1\\times ${k}=${k}$ protons transférés.`,
      };
    }
    const m = choisir(r, MASSES_D3_1);
    const n = m / 36.5;
    return {
      id: "e01-d3", niveau: "application", titre: "Quantité de protons transférés",
      consigne: "Calcule la quantité de protons transférés à l'eau.",
      donnees: [`Une masse $m=${tx(m, 3)}\\ \\mathrm{g}$ de $\\mathrm{HCl}$ réagit complètement avec l'eau.`, "Masse molaire : $M(\\mathrm{HCl})=36{,}5\\ \\mathrm{g\\cdot mol^{-1}}$."],
      saisie: "nombre", nombre: { attendu: n, tolRel: 0.02, unite: "mol", invite: "Ex. 0,050" },
      erreursTypiques: [{ valeur: m * 36.5, tolRel: 0.02, message: "Tu as multiplié par $M$ : pour une quantité de matière, divise la masse par $M$." }],
      indices: ["Quelle relation relie $n$, $m$ et $M$ ?", "$n(\\mathrm{HCl})=m/M$.", "Une molécule $\\mathrm{HCl}$ transfère un proton : même quantité."],
      correction: `$n(\\mathrm{HCl})=m/M=${tx(m, 3)}/36{,}5=${tx(n, 3)}\\ \\mathrm{mol}$.\nUn proton par molécule : $${tx(n, 3)}\\ \\mathrm{mol}$ de protons transférés.`,
    };
  },
};

export const AFFIRMATIONS_D4_1: Array<{ cle: string; texte: string; vraie: boolean; explication: string }> = [
  { cle: "chargeDon", texte: "Un donneur de proton voit sa charge diminuer d'une unité.", vraie: true, explication: "Il perd un proton, de charge $+1$ : sa charge diminue de $1$." },
  { cle: "chargeAcc", texte: "Un accepteur de proton voit sa charge diminuer d'une unité.", vraie: false, explication: "Il gagne un proton : sa charge augmente d'une unité." },
  { cle: "libre", texte: "Dans l'eau, le proton transféré reste libre sous la forme $\\mathrm{H^+}$.", vraie: false, explication: "Il se fixe sur une molécule d'eau et forme $\\mathrm{H_3O^+}$." },
  { cle: "ordre", texte: "En écrivant $\\mathrm{H_2O+HCl}$ au lieu de $\\mathrm{HCl+H_2O}$, on échange les rôles de donneur et d'accepteur.", vraie: false, explication: "Les rôles ne dépendent pas de l'ordre d'écriture : $\\mathrm{HCl}$ reste le donneur." },
  { cle: "eauPure", texte: "Dans l'eau pure, une molécule d'eau peut être donneuse de proton et une autre acceptrice.", vraie: true, explication: "$2\\,\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H_3O^+}+\\mathrm{OH^-}$ : les deux rôles sont tenus par des molécules d'eau." },
  { cle: "conservation", texte: "Un transfert de proton conserve les atomes et la charge électrique totale.", vraie: true, explication: "Seul un noyau d'hydrogène change de place ; la charge perdue par le donneur est gagnée par l'accepteur." },
  { cle: "toujours", texte: "L'eau est toujours accepteur de proton, jamais donneur.", vraie: false, explication: "Dans l'eau pure, une molécule d'eau donne un proton et devient $\\mathrm{OH^-}$." },
];

const defi4: DefiGen<E1> = {
  id: "e01-d4",
  niveau: "raisonnement",
  tirer: (r) => {
    const a = choisir(r, AFFIRMATIONS_D4_1);
    return {
      id: "e01-d4", niveau: "raisonnement", titre: "Juger une affirmation",
      consigne: "Cette affirmation sur le transfert de proton est-elle vraie ou fausse ?",
      donnees: [`« ${a.texte} »`],
      saisie: "choix", choix: { options: ["Vraie", "Fausse"], bonne: a.vraie ? 0 : 1 },
      indices: ["Pense à la charge du proton et à ce qui lui arrive.", "Compare avec les phases 4 et 5 de l'animation."],
      correction: `L'affirmation est ${a.vraie ? "vraie" : "fausse"}.\n${a.explication}`,
    };
  },
};

export const QUESTIONS_D5_1: Array<{ cle: string; q: string; bonne: string; fausses: string[]; correction: string }> = [
  {
    cle: "ordre", q: "On écrit $\\mathrm{H_2O+HCl\\longrightarrow H_3O^++Cl^-}$. Quelle espèce est le donneur de proton ?",
    bonne: "$\\mathrm{HCl}$, malgré l'ordre d'écriture", fausses: ["$\\mathrm{H_2O}$, car elle est écrite en premier", "Les deux à la fois", "Aucune des deux"],
    correction: "$\\mathrm{HCl}$ perd un proton et devient $\\mathrm{Cl^-}$ : c'est le donneur. L'ordre d'écriture ne change pas les rôles.",
  },
  {
    cle: "eauDon", q: "Dans $2\\,\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H_3O^++OH^-}$, que devient la molécule d'eau qui donne un proton ?",
    bonne: "Un ion $\\mathrm{OH^-}$", fausses: ["Un ion $\\mathrm{H_3O^+}$", "Un atome d'oxygène isolé", "Elle reste $\\mathrm{H_2O}$"],
    correction: "En perdant un proton, $\\mathrm{H_2O}$ devient $\\mathrm{OH^-}$ (charge $-1$).",
  },
  {
    cle: "libre", q: "Un élève dessine un proton $\\mathrm{H^+}$ qui reste libre dans l'eau après la réaction de $\\mathrm{HCl}$. Quelle correction faut-il apporter ?",
    bonne: "Le proton se fixe sur une molécule d'eau et forme $\\mathrm{H_3O^+}$", fausses: ["Le proton se fixe sur $\\mathrm{Cl^-}$ et reforme $\\mathrm{HCl}$", "Le proton disparaît", "Le proton se transforme en atome d'oxygène"],
    correction: "Dans l'eau, un proton n'existe pas libre : il s'associe à une molécule d'eau pour former l'ion hydronium.",
  },
  {
    cle: "role", q: "Pourquoi $\\mathrm{H_2O}$ est-elle un accepteur de proton dans sa réaction avec $\\mathrm{HCl}$ ?",
    bonne: "Parce qu'elle gagne un proton et devient $\\mathrm{H_3O^+}$", fausses: ["Parce qu'elle perd un proton et devient $\\mathrm{OH^-}$", "Parce qu'elle est écrite en deuxième", "Parce qu'elle est liquide"],
    correction: "Un accepteur est défini par ce qui lui arrive : elle gagne un proton, sa charge passe de $0$ à $+1$.",
  },
];

const defi5: DefiGen<E1> = {
  id: "e01-d5",
  niveau: "raisonnement",
  tirer: (r) => {
    const q = choisir(r, QUESTIONS_D5_1);
    return {
      id: "e01-d5", niveau: "raisonnement", titre: "Raisonner sur un transfert de proton",
      consigne: q.q,
      donnees: ["Un rôle se définit par ce qui arrive au proton, pas par l'écriture."],
      saisie: "choix", choix: qcm(r, q.bonne, q.fausses),
      indices: ["Qui perd un atome H ? Qui en gagne un ?", "Compare la charge de l'espèce avant et après."],
      correction: `Réponse : « ${q.bonne} ».\n${q.correction}`,
    };
  },
};

export const DEFIS_1: DefiGen<E1>[] = [defi1, defi2, defi3, defi4, defi5];

export const EXEMPLES_1: Array<{ titre: string; etat: Partial<E1> }> = [
  { titre: "$\\mathrm{HCl}$ et $\\mathrm{H_2O}$ : le transfert du proton", etat: { reaction: 0, inverse: false, phase: 3, donneur: -1, accepteur: -1 } },
  { titre: "Même réaction écrite dans l'autre ordre", etat: { reaction: 0, inverse: true, phase: 5, donneur: -1, accepteur: -1 } },
  { titre: "L'eau pure : deux molécules d'eau échangent un proton", etat: { reaction: 1, inverse: false, phase: 5, donneur: 0, accepteur: 1 } },
];
