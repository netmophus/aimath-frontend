/** Expérience 18 — étapes, activités guidées, générateurs de défis et exemples. */
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { texSci, pKe, TEMPERATURES, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { DEFAUT18, GAMME_FINE, analyser18, f2, fs, mesurer18, pct, tex2, type E18 } from "./donnees";

const base = (p: Partial<E18> = {}): E18 => ({ ...DEFAUT18, ...p });
/** État avec les `n` premières solutions mesurées (toutes si n est omis). */
const avec = (p: Partial<E18>, n?: number): E18 => mesurer18(base(p), n);
const tx = (s: Soluté) => (s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$");

export const etapes: EtapeComprendre<E18>[] = [
  {
    titre: "Préparer une gamme de solutions",
    quoi: "Tu prépares virtuellement cinq solutions d'acide chlorhydrique : $10^{-5}$, $10^{-4}$, $10^{-3}$, $10^{-2}$ et $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "Une gamme couvre le domaine du programme avec des concentrations régulièrement espacées en puissances de 10.",
    propriete: "Domaine du programme : $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$.",
    resultat: "Cinq solutions identifiées, aucune mesure faite : le graphe ne montre que les courbes théoriques.",
    etat: base({ mesures: [], vue: "logC" }),
    dureeMs: 4000,
  },
  {
    titre: "Calculer le pH théorique",
    quoi: "Pour chaque solution, tu calcules $\\mathrm{pH}\\approx-\\log C$ : 5, 4, 3, 2 et 1.",
    pourquoi: "La relation vient de $[\\mathrm{H_3O^+}]\\approx C$ pour l'acide chlorhydrique dans le domaine du programme.",
    propriete: "$\\mathrm{pH}=-\\log[\\mathrm{H_3O^+}]$ et $[\\mathrm{H_3O^+}]\\approx C$.",
    resultat: "La courbe du programme (trait plein) passe par ces cinq valeurs ; le modèle de référence (tirets) la rejoint presque.",
    etat: base({ mesures: [], vue: "logC" }),
  },
  {
    titre: "Une première mesure virtuelle",
    quoi: "Tu mesures la solution la plus diluée avec le pH-mètre virtuel, étalonné correctement.",
    pourquoi: "La lecture simulée ajoute un petit bruit de lecture à la valeur du modèle de référence.",
    propriete: "Une mesure n'est jamais exactement égale à la théorie : on la compare avec une incertitude.",
    resultat: "Le pH lu est proche de 5,00 ; l'écart avec la théorie reste de l'ordre de quelques centièmes.",
    etat: avec({}, 1),
  },
  {
    titre: "Mesurer toute la gamme",
    quoi: "Tu mesures les cinq solutions et tu enregistres chaque valeur dans le tableau.",
    pourquoi: "Plusieurs points permettent de tester la loi sur tout le domaine, pas seulement en un point.",
    propriete: "Un tableau regroupe $C$, $\\log C$, le pH théorique, le pH lu et l'écart.",
    resultat: "Les cinq pH lus sont voisins de 5, 4, 3, 2 et 1 ; chaque ligne indique si la mesure est compatible avec l'incertitude choisie.",
    etat: avec({}),
  },
  {
    titre: "pH en fonction de $C$ : pas une droite",
    quoi: "Tu traces le pH en fonction de $C$ (échelle linéaire) : les quatre premiers points sont serrés contre l'axe vertical.",
    pourquoi: "Les concentrations s'étalent sur quatre puissances de 10 : sur une échelle linéaire, les petites valeurs se confondent.",
    propriete: "Le pH est lié à $\\log C$, pas à $C$.",
    resultat: "La courbe est une courbe décroissante, pas une droite : on ne peut pas lire de pente.",
    etat: avec({ vue: "C" }),
  },
  {
    titre: "pH en fonction de $\\log C$ : une droite",
    quoi: "Tu traces le pH en fonction de $\\log C$ : les points s'alignent. Une régression linéaire donne la droite.",
    pourquoi: "Comme $\\mathrm{pH}\\approx-\\log C$, la relation est affine en $\\log C$.",
    propriete: "Droite d'équation $\\mathrm{pH}=a\\log C+b$, avec $a\\approx-1$ et $b\\approx0$ pour l'acide chlorhydrique.",
    resultat: "La pente mesurée est proche de $-1$ et l'ordonnée à l'origine proche de 0.",
    etat: avec({ vue: "logC" }),
  },
  {
    titre: "Barres d'erreur et compatibilité",
    quoi: "Chaque point porte une barre d'erreur de $\\pm0{,}1$ unité de pH. Un point est compatible avec le modèle si la courbe du programme passe dans sa barre.",
    pourquoi: "La lecture d'un pH-mètre n'est connue qu'à une incertitude près ; comparer sans elle n'a pas de sens.",
    propriete: "Compatibilité : $|\\mathrm{pH}_{lu}-\\mathrm{pH}_{th}|\\leqslant\\Delta\\mathrm{pH}$.",
    resultat: "Les cinq mesures sont compatibles avec la relation du programme (points pleins).",
    etat: avec({ dpH: 0.1 }),
  },
  {
    titre: "Que devient la concentration ?",
    quoi: "Tu étudies la solution 3 : un pH lu à $\\pm0{,}1$ donne un intervalle pour la concentration retrouvée.",
    pourquoi: "$C\\approx10^{-\\mathrm{pH}}$ : une incertitude additive sur le pH devient une incertitude multiplicative sur $C$.",
    propriete: "Bornes exactes : $10^{-\\Delta\\mathrm{pH}}-1\\approx-20{,}6\\ \\%$ et $10^{\\Delta\\mathrm{pH}}-1\\approx+25{,}9\\ \\%$ ; estimation symétrique $2{,}3\\,\\Delta\\mathrm{pH}\\approx23\\ \\%$.",
    resultat: "La concentration est connue à environ $-21\\ \\%$ et $+26\\ \\%$ près : les bornes sont asymétriques, l'estimation à 23 % est approchée.",
    etat: avec({ sel: 2 }),
  },
  {
    titre: "Un étalonnage décalé",
    quoi: "Avec le scénario « décalage de +0,30 », tous les pH lus sont trop grands de 0,3 environ.",
    pourquoi: "Un défaut d'étalonnage est une erreur systématique : elle déplace tous les points dans le même sens.",
    propriete: "Décalage constant : la pente reste proche de $-1$, l'ordonnée à l'origine devient proche de $+0{,}3$.",
    resultat: "La droite est parallèle à la droite théorique, décalée de 0,3 ; plusieurs points peuvent ne plus être compatibles.",
    etat: avec({ etal: "decale" }),
  },
  {
    titre: "La soude : pente $+1$ et ordonnée $\\mathrm{p}K_e$",
    quoi: "Avec la soude à $25\\ ^\\circ\\mathrm{C}$, le pH augmente avec $\\log C$.",
    pourquoi: "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ : la pente vaut $+1$ et l'ordonnée à l'origine $\\mathrm{p}K_e=14$.",
    propriete: "À $25\\ ^\\circ\\mathrm{C}$, $\\mathrm{p}K_e=14$.",
    resultat: "Pente mesurée proche de $+1$, ordonnée proche de 14.",
    etat: avec({ s: "NaOH" }),
  },
  {
    titre: "Aux très faibles concentrations",
    quoi: "Avec une gamme de $10^{-8}$ à $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$, les deux solutions les plus diluées s'écartent beaucoup de la relation du programme.",
    pourquoi: "À ces concentrations, les ions de l'eau ne sont plus négligeables : $\\mathrm{pH}\\approx-\\log C$ n'est plus valable.",
    propriete: "Hors du domaine, le modèle de référence (modèle idéal avec l'eau) décrit mieux la solution : pH un peu inférieur à 7 pour l'acide.",
    resultat: "Les points à $10^{-8}$ et $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ sont non compatibles avec la relation du programme ; ils sont exclus de la régression.",
    etat: avec({ gamme: [1e-8, 1e-7, 1e-6, 1e-5, 1e-4] }),
  },
];

export const guidees: ActiviteGuidee<E18>[] = [
  {
    id: "e18-g1",
    titre: "Mesurer une gamme et lire la pente",
    situation: "Tu disposes de cinq solutions d'acide chlorhydrique de $10^{-5}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ et d'un pH-mètre virtuel bien étalonné.",
    depart: base({ mesures: [], vue: "C" }),
    manipulation: "Mesure toute la gamme, puis affiche le graphe pH en fonction de $\\log C$.",
    manipulee: (e) => e.mesures.length === e.gamme.length && e.gamme.length >= 5 && e.vue === "logC",
    prediction: { question: "Dans la représentation pH en fonction de $\\log C$, les points d'une gamme d'acide chlorhydrique sont :", choix: ["alignés sur une droite de pente environ $-1$", "alignés sur une droite de pente environ $+1$", "sur une courbe qui n'est pas une droite"], bonne: 0 },
    observation: (e) => {
      const a = analyser18(e);
      return a.regression ? `Pente mesurée : ${f2(a.regression.pente)} (théorie ${fs(a.penteTheorique, 0).replace("+", "")}) ; ordonnée à l'origine : ${f2(a.regression.ordonnee)} (théorie ${f2(a.ordonneeTheorique)}) ; ${a.lignes.filter((l) => l.compatible).length} mesure(s) compatible(s) sur ${a.lignes.length}.` : "Mesure d'abord au moins deux solutions de la gamme.";
    },
    verification: "Compare la pente mesurée à $-1$ et l'ordonnée à 0 : sont-elles proches ?",
    explication: "Comme $\\mathrm{pH}\\approx-\\log C$, le pH est une fonction affine de $\\log C$ de pente $-1$.",
    conclusion: "La loi $\\mathrm{pH}\\approx-\\log C$ est vérifiée à l'incertitude près dans le domaine du programme.",
  },
  {
    id: "e18-g2",
    titre: "Voir la loi de la soude",
    situation: "Tu passes à la soude, avec la même gamme, à $25\\ ^\\circ\\mathrm{C}$.",
    depart: base({ s: "HCl", mesures: [], vue: "logC" }),
    manipulation: "Choisis la soude, puis mesure toute la gamme.",
    manipulee: (e) => e.s === "NaOH" && e.mesures.length === e.gamme.length && e.gamme.length >= 5,
    prediction: { question: "Pour la soude à $25\\ ^\\circ\\mathrm{C}$, la droite pH en fonction de $\\log C$ a pour pente et ordonnée à l'origine :", choix: ["pente $+1$, ordonnée environ 14", "pente $-1$, ordonnée environ 0", "pente $+1$, ordonnée environ 7"], bonne: 0 },
    observation: (e) => {
      const a = analyser18(e);
      return a.regression ? `Pente mesurée : ${f2(a.regression.pente)} ; ordonnée à l'origine : ${f2(a.regression.ordonnee)} (théorie : pKe = ${f2(pKe(a.e.T))}).` : "Mesure d'abord la gamme.";
    },
    verification: "Compare l'ordonnée à l'origine mesurée avec $\\mathrm{p}K_e$ : à quelle température la lis-tu ?",
    explication: "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ : la pente vaut $+1$ et l'ordonnée à l'origine $\\mathrm{p}K_e$, soit 14 à $25\\ ^\\circ\\mathrm{C}$.",
    conclusion: "Pour une base forte, le pH augmente avec $\\log C$ ; l'ordonnée à l'origine dépend de la température.",
  },
  {
    id: "e18-g3",
    titre: "Reconnaître un étalonnage décalé",
    situation: "La gamme d'acide chlorhydrique est mesurée avec un étalonnage correct. Tu changes ensuite l'étalonnage de l'appareil virtuel.",
    depart: avec({ s: "HCl", vue: "logC" }),
    manipulation: "Choisis le scénario « Décalage de +0,30 », puis mesure toute la gamme.",
    manipulee: (e) => e.etal === "decale" && e.mesures.length === e.gamme.length,
    prediction: { question: "Par rapport à l'étalonnage correct, la droite mesurée sera :", choix: ["parallèle, décalée d'environ +0,3", "de pente différente, passant par l'origine", "inchangée"], bonne: 0 },
    observation: (e) => {
      const a = analyser18(e);
      return a.regression ? `Pente mesurée : ${f2(a.regression.pente)} ; ordonnée à l'origine : ${f2(a.regression.ordonnee)} ; compatibles : ${a.lignes.filter((l) => l.compatible).length} sur ${a.lignes.length}.` : "Mesure d'abord la gamme.";
    },
    verification: "L'ordonnée à l'origine a-t-elle changé ? Et la pente ?",
    explication: "Un décalage d'étalonnage est une erreur systématique : il ajoute la même quantité à tous les pH lus, donc il déplace la droite sans changer sa pente.",
    conclusion: "Une pente correcte avec une ordonnée décalée révèle une erreur systématique, pas du bruit de mesure.",
  },
  {
    id: "e18-g4",
    titre: "Incertitude de 0,1 sur le pH et concentration",
    situation: "Pour la solution 4 de la gamme (acide chlorhydrique), le pH est connu à $\\pm0{,}1$ près.",
    depart: base({ sel: 0, dpH: 0.1, mesures: [] }),
    manipulation: "Mesure toute la gamme, puis choisis « Étudier l'incertitude » pour la solution 4 (incertitude $0{,}1$).",
    manipulee: (e) => e.s === "HCl" && e.mesures.length === e.gamme.length && e.gamme.length >= 4 && e.sel === 3 && Math.abs(e.dpH - 0.1) < 1e-9,
    prediction: { question: "Pour $\\Delta\\mathrm{pH}=0{,}1$, l'intervalle de concentration est :", choix: ["asymétrique : environ $-21\\ \\%$ et $+26\\ \\%$", "symétrique : exactement $\\pm23\\ \\%$", "de $\\pm0{,}1\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 0 },
    observation: (e) => {
      const a = analyser18(e);
      return a.bornes ? `Solution ${a.selValide + 1} : borne basse ${pct(a.bornes.relMin)}, borne haute ${pct(a.bornes.relMax)} ; estimation 2,3·ΔpH : ${pct(a.bornes.approx).replace("+", "±")}.` : "Mesure d'abord la gamme.";
    },
    verification: "Compare les deux bornes et l'estimation de 23 % : sont-elles égales ?",
    explication: "Les bornes exactes sont $10^{-0{,}1}-1\\approx-20{,}6\\ \\%$ et $10^{0{,}1}-1\\approx+25{,}9\\ \\%$. L'estimation $2{,}3\\,\\Delta\\mathrm{pH}\\approx23\\ \\%$ est la moyenne approchée.",
    conclusion: "Une incertitude de 0,1 sur le pH donne environ 23 % sur la concentration, avec des bornes exactes asymétriques.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const defi1: DefiGen<E18> = {
  id: "e18-d1",
  niveau: "decouverte",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const T = choisir(rng, TEMPERATURES);
    const p1 = choisir(rng, [-5, -4, -3]);
    const p2 = p1 + (p1 === -3 ? 2 : choisir(rng, [2, 3]));
    const options = ["$+1$", "$-1$", "$0$"];
    const d: Defi<E18> = {
      id: "e18-d1",
      niveau: "decouverte",
      titre: "Pente de la droite",
      consigne: "On trace le pH en fonction de $\\log C$ pour une gamme de solutions dans le domaine du programme. Quelle est la pente de la droite ?",
      donnees: [`Solution : ${tx(s)} à $${T}\\ ^\\circ\\mathrm{C}$`, `Gamme : de $10^{${p1}}$ à $10^{${p2}}\\ \\mathrm{mol\\cdot L^{-1}}$`],
      saisie: "choix",
      choix: { options, bonne: s === "HCl" ? 1 : 0 },
      indices: [s === "HCl" ? "Écris la relation du pH de l'acide chlorhydrique." : "Écris la relation du pH de la soude.", s === "HCl" ? "$\\mathrm{pH}\\approx-\\log C$." : "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$.", "La pente est le coefficient de $\\log C$."],
      correction: s === "HCl" ? "$\\mathrm{pH}\\approx-\\log C$ : le coefficient de $\\log C$ vaut $-1$." : `$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ avec $\\mathrm{p}K_e=${pKe(T)}$ à $${T}\\ ^\\circ\\mathrm{C}$ : le coefficient de $\\log C$ vaut $+1$ ; seule l'ordonnée à l'origine dépend de la température.`,
    };
    return d;
  },
};

const defi2: DefiGen<E18> = {
  id: "e18-d2",
  niveau: "application",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const C = choisir(rng, [...GAMME_FINE, 2e-3, 5e-2]);
    const att = s === "HCl" ? -Math.log10(C) : 14 + Math.log10(C);
    const d: Defi<E18> = {
      id: "e18-d2",
      niveau: "application",
      titre: "Remplir la colonne du pH théorique",
      consigne: "Calcule le pH théorique de cette solution de la gamme à $25\\ ^\\circ\\mathrm{C}$ (deux décimales suffisent).",
      donnees: [`Solution : ${tx(s)}`, `Concentration : $C=${texSci(C)}\\ \\mathrm{mol\\cdot L^{-1}}$`],
      saisie: "nombre",
      nombre: { attendu: att, tolAbs: 0.03, invite: "Ex. 3,40" },
      indices: ["Calcule $\\log C$ à la calculatrice.", s === "HCl" ? "Utilise $\\mathrm{pH}\\approx-\\log C$." : "Utilise $\\mathrm{pH}\\approx14+\\log C$.", "Vérifie le sens : plus la solution est concentrée, plus l'acide a un pH petit et plus la base a un pH grand."],
      correction: `$\\log C=${tex2(Math.log10(C))}$ donc $\\mathrm{pH}\\approx${s === "HCl" ? "-" : "14+"}\\log C\\approx${tex2(att)}$.`,
      erreursTypiques: [{ valeur: s === "HCl" ? Math.log10(C) : -Math.log10(C), message: "Le signe est inversé : relis la relation du pH pour cette solution." }],
    };
    return d;
  },
};

const defi3: DefiGen<E18> = {
  id: "e18-d3",
  niveau: "application",
  tirer: (rng) => {
    const dp = choisir(rng, [0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3]);
    const haut = choisir(rng, [true, false]);
    const att = haut ? (10 ** dp - 1) * 100 : (1 - 10 ** -dp) * 100;
    const d: Defi<E18> = {
      id: "e18-d3",
      niveau: "application",
      titre: haut ? "Borne haute exacte" : "Borne basse exacte",
      consigne: `Un pH est lu à $\\pm${tex2(dp)}$ près. Calcule la variation relative ${haut ? "maximale (borne haute)" : "minimale en valeur absolue (borne basse)"} de la concentration retrouvée, en pourcentage (sans le signe).`,
      donnees: [`Incertitude : $\\Delta\\mathrm{pH}=${tex2(dp)}$`, `Estimation symétrique : $2{,}3\\,\\Delta\\mathrm{pH}\\approx${String(Number((2.3 * dp * 100).toFixed(1))).replace(".", "{,}")}\\ \\%$`],
      saisie: "nombre",
      nombre: { attendu: att, tolRel: 0.02, unite: "%", invite: "Ex. 25,9" },
      indices: [haut ? "La concentration est la plus grande quand le pH est le plus petit pour l'acide (ou le plus grand pour la base)." : "La concentration est la plus petite à l'autre extrémité de l'intervalle de pH.", haut ? "Le facteur est $10^{\\Delta\\mathrm{pH}}$." : "Le facteur est $10^{-\\Delta\\mathrm{pH}}$.", haut ? "Variation relative $=10^{\\Delta\\mathrm{pH}}-1$." : "Variation relative $=10^{-\\Delta\\mathrm{pH}}-1$ (négative)."],
      correction: haut ? `$10^{${tex2(dp)}}-1\\approx${tex2(att / 100)}$, soit $+${tex2(att)}\\ \\%$ (borne haute exacte).` : `$10^{-${tex2(dp)}}-1\\approx-${tex2(att / 100)}$, soit $-${tex2(att)}\\ \\%$ (borne basse exacte, en valeur absolue ${tex2(att)} %).`,
      erreursTypiques: [{ valeur: 2.3 * dp * 100, tolRel: 0.003, message: "Tu as donné l'estimation symétrique $2{,}3\\,\\Delta\\mathrm{pH}$ : demande ici la borne exacte, qui est asymétrique." }],
    };
    return d;
  },
};

const NOMS_ETAL = ["Étalonnage correct", "Décalage constant", "Pente d'étalonnage trop faible"];
const defi4: DefiGen<E18> = {
  id: "e18-d4",
  niveau: "raisonnement",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    // Le décalage constant sort une fois sur deux ; les deux autres défauts se partagent le reste.
    const u = rng();
    const type = u < 0.5 ? 1 : u < 0.78 ? 2 : 0;
    const sc = type === 1 ? { p: 1, d: choisir(rng, [0.2, 0.3, 0.4, 0.5]) } : type === 2 ? { p: choisir(rng, [0.9, 0.92, 0.95]), d: 0 } : { p: 1, d: 0 };
    // lu = 7 + p·(pH − 7) + d, pH = −log C (HCl) ou 14 + log C (NaOH, 25 °C) : droite lu = a·logC + b
    const pente = s === "HCl" ? -sc.p : sc.p;
    const ord = s === "HCl" ? 7 - 7 * sc.p + sc.d : 7 + sc.p * 7 + sc.d;
    const th = s === "HCl" ? [-1, 0] : [1, 14];
    const signe = th[0] > 0 ? "+1" : "-1";
    const d: Defi<E18> = {
      id: "e18-d4",
      niveau: "raisonnement",
      titre: "Interpréter une droite de régression",
      consigne: "Les mesures simulées donnent une droite $\\mathrm{pH}=a\\log C+b$. En comparant avec la théorie, quel défaut d'étalonnage explique la droite ?",
      donnees: [`Solution : ${tx(s)} à $25\\ ^\\circ\\mathrm{C}$`, `Droite mesurée : $a=${tex2(pente)}$ et $b=${tex2(ord)}$`, `Théorie : $a=${signe}$ et $b=${tex2(th[1])}$`],
      saisie: "choix",
      choix: { options: NOMS_ETAL, bonne: type },
      indices: ["Compare d'abord la pente à celle de la théorie.", "Si la pente est inchangée, regarde l'ordonnée : l'écart est-il le même pour tous les points ?", "Une pente modifiée et une ordonnée déplacée indiquent un défaut de pente de l'étalonnage."],
      correction: type === 0 ? "La pente et l'ordonnée sont celles de la théorie : l'étalonnage est correct." : type === 1 ? `La pente est inchangée mais l'ordonnée est décalée de $+${tex2(sc.d)}$ : erreur systématique constante, donc décalage constant.` : `La pente vaut $${tex2(pente)}$ au lieu de $${signe}$ : l'étalonnage a une pente trop faible (${Math.round(sc.p * 100)} %), et l'ordonnée est déplacée aussi.`,
    };
    return d;
  },
};

const defi5: DefiGen<E18> = {
  id: "e18-d5",
  niveau: "raisonnement",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const p = choisir(rng, [7, 8, 9, 10]);
    const dp = choisir(rng, [0.05, 0.1, 0.2]);
    const C = 10 ** -p;
    const th = s === "HCl" ? p : 14 - p;
    const majo = (C + Math.sqrt(C * C + 4e-14)) / 2;
    const ref = s === "HCl" ? -Math.log10(majo) : -Math.log10(1e-14 / majo);
    const lu = Number(ref.toFixed(2));
    const options = ["Le bruit de lecture : refaire la mesure suffit", "La relation du programme n'est plus valable à cette concentration", "Le soluté a changé de nature"];
    const d: Defi<E18> = {
      id: "e18-d5",
      niveau: "raisonnement",
      titre: "Interpréter un écart important",
      consigne: `Tu mesures une solution très diluée avec un pH-mètre bien étalonné, d'incertitude $${tex2(dp)}$. Comment expliquer l'écart avec la relation du programme ?`,
      donnees: [`Solution : ${tx(s)} à $C=${texSci(C)}\\ \\mathrm{mol\\cdot L^{-1}}$`, `pH théorique du programme : $${tex2(th)}$`, `pH lu (simulé) : $${tex2(lu)}$`],
      saisie: "choix",
      choix: { options, bonne: 1 },
      indices: ["Compare $C$ au domaine du programme.", `Calcule l'écart : est-il plus grand que l'incertitude de $${tex2(dp)}$ ?`, "Les ions fournis par l'eau elle-même deviennent comparables à ceux du soluté."],
      correction: `L'écart $|${tex2(lu)}-${tex2(th)}|=${tex2(Math.abs(lu - th))}$ dépasse $${tex2(dp)}$ et $C=${texSci(C)}\\ \\mathrm{mol\\cdot L^{-1}}$ est inférieure à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : la relation du programme n'est plus valable. Le modèle de référence (modèle idéal avec l'eau) donne un pH voisin de $${tex2(lu)}$.`,
    };
    return d;
  },
};

/** Pente affichée : valeur exacte à 3 décimales quand l'arrondi à 2 décimales la modifie (ex. −0,995 ≈ −1,00). */
const valeurPente = (x: number): string => {
  const r2 = (Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-9)) / 100;
  const exacte = Math.abs(x - r2) > 1e-9;
  const t = (v: number, n: number) => v.toFixed(n).replace(".", "{,}");
  return exacte ? `${t(x, 3)}\\approx${t(r2, 2)}` : t(x, 2);
};

const defi6: DefiGen<E18> = {
  id: "e18-d6",
  niveau: "application",
  tirer: (rng) => {
    const e1 = choisir(rng, [-5, -4, -3, -2]);
    const e2 = e1 + (e1 === -2 ? 1 : choisir(rng, [1, 2]));
    const bruit = () => surGrille(rng, -0.04, 0.04, 0.01);
    const ph1 = Number((-e1 + bruit()).toFixed(2));
    const ph2 = Number((-e2 + bruit()).toFixed(2));
    const att = (ph2 - ph1) / (e2 - e1);
    const d: Defi<E18> = {
      id: "e18-d6",
      niveau: "application",
      titre: "Pente entre deux points",
      consigne: "Deux mesures simulées d'acide chlorhydrique sont notées dans le tableau. Calcule la pente de la droite qui les joint dans le graphe pH en fonction de $\\log C$.",
      donnees: [`Solution A : $\\log C=${e1}$, pH lu $${tex2(ph1)}$`, `Solution B : $\\log C=${e2}$, pH lu $${tex2(ph2)}$`],
      saisie: "nombre",
      nombre: { attendu: att, tolAbs: 0.02, invite: "Ex. -0,98" },
      indices: ["La pente est le rapport des variations de pH et de $\\log C$.", "$a=\\dfrac{\\mathrm{pH}_B-\\mathrm{pH}_A}{\\log C_B-\\log C_A}$.", "Attention au signe : le pH diminue quand $\\log C$ augmente pour un acide."],
      correction: `$a=\\dfrac{${tex2(ph2)}-${tex2(ph1)}}{${e2}-(${e1})}=${valeurPente(att)}$ : proche de la valeur théorique $-1$.`,
      erreursTypiques: [{ valeur: -att, message: "Le signe est inversé : le pH d'un acide diminue quand $\\log C$ augmente, la pente est négative." }],
    };
    return d;
  },
};

export const defis: DefiGen<E18>[] = [defi1, defi2, defi3, defi4, defi5, defi6];

export const exemples: Array<{ titre: string; etat: Partial<E18> }> = [
  { titre: "HCl : 5 décades", etat: avec({}) },
  { titre: "NaOH : 5 décades", etat: avec({ s: "NaOH" }) },
  { titre: "HCl : gamme fine, pH en fonction de C", etat: avec({ gamme: GAMME_FINE, vue: "C" }) },
  { titre: "Étalonnage décalé", etat: avec({ etal: "decale" }) },
  { titre: "Mesures imprécises", etat: avec({ bruit: true, dpH: 0.2 }) },
  { titre: "NaOH à 60 °C", etat: avec({ s: "NaOH", T: 60 }) },
  { titre: "Solutions très diluées", etat: avec({ gamme: [1e-8, 1e-7, 1e-6, 1e-5, 1e-4] }) },
];
