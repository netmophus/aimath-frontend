"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { bornesH3O, fr, pHNeutre, texSci } from "@/lib/solutionsChimie/chimie";
import { TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { choisir, surGrille, type Rng } from "@/lib/solutionsChimie/rng";
import { Btn, CurseurNombre, ResultatsTable } from "./../commun";
import { analyser, DPH_MAX, LIBELLE_CLASSE, PH0_MAX, PH0_MIN, pct, type E18 } from "./18/donnees";
import { Scene18 } from "./18/Scene";

const DEFAUT: E18 = { pH0: 5, dpH: 0.1, T: 25 };
const sci$ = (x: number) => `$${texSci(x)}$`;

function Controles18({ e, set, interactif }: { e: E18; set: (p: Partial<E18>) => void; interactif: boolean }) {
  const a = analyser(e);
  const b = a.bornes;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <CurseurNombre etiquette="pH nominal (valeur lue)" valeur={e.pH0} onChange={(pH0) => set({ pH0 })} min={PH0_MIN} max={PH0_MAX} pas={0.1} disabled={!interactif} />
      <CurseurNombre etiquette="Incertitude ΔpH" valeur={e.dpH} onChange={(dpH) => set({ dpH })} min={0} max={DPH_MAX} pas={0.05} decimales={2} disabled={!interactif} />
      <div role="group" aria-label="Température du programme" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Température :</span>
        {TEMPERATURES.map((T) => (
          <Btn key={T} pressed={e.T === T} plein={e.T === T} disabled={!interactif} onClick={() => set({ T })} label={`Température ${T} °C`}>{T} °C</Btn>
        ))}
      </div>
      <ResultatsTable
        titre="Intervalle de concentration"
        lignes={[
          { grandeur: "$[\\mathrm{H_3O^+}]_{\\min}$", valeur: sci$(b.min), unite: "mol·L⁻¹" },
          { grandeur: "$[\\mathrm{H_3O^+}]$ nominale", valeur: sci$(b.nominal), unite: "mol·L⁻¹" },
          { grandeur: "$[\\mathrm{H_3O^+}]_{\\max}$", valeur: sci$(b.max), unite: "mol·L⁻¹" },
          { grandeur: "Variation vers le bas", valeur: pct(b.relMin) },
          { grandeur: "Variation vers le haut", valeur: pct(b.relMax) },
          { grandeur: "Estimation $\\ln 10\\times\\Delta pH$", valeur: `≈ ${fr(b.approx * 100, 0)} %` },
          { grandeur: "pH de neutralité", valeur: fr(a.neutre, 1) },
          { grandeur: "Caractère de la solution", valeur: LIBELLE_CLASSE[a.classe] },
        ]}
      />
      <p className="m-0 text-sm text-fh-ardoise">Légende : hachures obliques = borne basse ; points = valeur nominale ; croisillons = borne haute. Le trait plein vertical marque le pH nominal, le trait pointillé le pH de neutralité.</p>
    </div>
  );
}

const etapes: EtapeComprendre<E18>[] = [
  {
    titre: "Une mesure est un intervalle",
    quoi: "Le pH-mètre affiche $pH_0 = 5{,}0$. Sa valeur exacte n'est connue qu'à $\\Delta pH = 0{,}1$ près : le pH se trouve entre 4,9 et 5,1.",
    pourquoi: "Aucun instrument ne donne la valeur exacte : l'étalonnage, la lecture et l'électrode laissent une incertitude.",
    propriete: "Une mesure s'écrit $pH = pH_0 \\pm \\Delta pH$.",
    resultat: "La bande hachurée de la figure couvre tous les pH compatibles avec la lecture.",
    etat: { pH0: 5, dpH: 0.1, T: 25 },
    dureeMs: 4500,
  },
  {
    titre: "Borne basse de [H₃O⁺]",
    quoi: "On prend le pH le plus grand de l'intervalle, $pH_0 + \\Delta pH = 5{,}1$.",
    pourquoi: "Le pH et la concentration varient en sens inverse : un pH plus grand correspond à moins d'ions hydronium.",
    propriete: "$[\\mathrm{H_3O^+}]_{\\min} = 10^{-(pH_0 + \\Delta pH)}$.",
    resultat: "$[\\mathrm{H_3O^+}]_{\\min} \\approx 7{,}9\\times10^{-6}$ mol·L⁻¹, soit −20,6 % de la valeur nominale.",
    etat: { pH0: 5, dpH: 0.1, T: 25 },
  },
  {
    titre: "Borne haute de [H₃O⁺]",
    quoi: "On prend le pH le plus petit de l'intervalle, $pH_0 - \\Delta pH = 4{,}9$.",
    pourquoi: "Un pH plus petit correspond à plus d'ions hydronium.",
    propriete: "$[\\mathrm{H_3O^+}]_{\\max} = 10^{-(pH_0 - \\Delta pH)}$.",
    resultat: "$[\\mathrm{H_3O^+}]_{\\max} \\approx 1{,}3\\times10^{-5}$ mol·L⁻¹, soit +25,9 % de la valeur nominale.",
    etat: { pH0: 5, dpH: 0.1, T: 25 },
  },
  {
    titre: "L'intervalle est asymétrique",
    quoi: "La barre de la borne haute dépasse la nominale de 25,9 %, la barre de la borne basse reste 20,6 % en dessous.",
    pourquoi: "La concentration est une exponentielle du pH : $10^{\\Delta pH} - 1$ n'est pas égal à $1 - 10^{-\\Delta pH}$.",
    propriete: "Variations relatives : $10^{-\\Delta pH} - 1$ vers le bas, $10^{\\Delta pH} - 1$ vers le haut.",
    resultat: "Une incertitude symétrique sur le pH donne une incertitude asymétrique sur $[\\mathrm{H_3O^+}]$.",
    etat: { pH0: 5, dpH: 0.1, T: 25 },
  },
  {
    titre: "Une incertitude plus grande",
    quoi: "On passe à $\\Delta pH = 0{,}3$ : les barres s'écartent beaucoup plus.",
    pourquoi: "Chaque pas de 0,1 sur le pH multiplie la concentration par $10^{0{,}1} \\approx 1{,}26$.",
    propriete: "Pour un petit $\\Delta pH$, la variation relative vaut environ $\\ln 10\\times\\Delta pH \\approx 2{,}3\\,\\Delta pH$.",
    resultat: "Pour $\\Delta pH = 0{,}3$ : −49,9 % vers le bas et +99,5 % vers le haut ; l'estimation 69 % ne vaut plus que de façon grossière.",
    etat: { pH0: 5, dpH: 0.3, T: 25 },
  },
  {
    titre: "Peut-on classer la solution ?",
    quoi: "À 25 °C, $pH_0 = 6{,}8$ avec $\\Delta pH = 0{,}1$ : l'intervalle va de 6,7 à 6,9.",
    pourquoi: "Tout l'intervalle reste sous le pH de neutralité (7) : la solution est acide.",
    propriete: "La classification est sûre si l'intervalle entier est du même côté de $pH_{neutre} = pK_e / 2$.",
    resultat: "Caractère : acide, malgré l'incertitude.",
    etat: { pH0: 6.8, dpH: 0.1, T: 25 },
  },
  {
    titre: "Quand la classification devient incertaine",
    quoi: "Avec $\\Delta pH = 0{,}3$, l'intervalle va de 6,5 à 7,1 : le trait pointillé du pH neutre est dans la bande.",
    pourquoi: "Des valeurs acides et des valeurs basiques sont toutes compatibles avec la lecture.",
    propriete: "Si $pH_{neutre}$ appartient à $[pH_0 - \\Delta pH ; pH_0 + \\Delta pH]$, on ne peut pas conclure.",
    resultat: "Caractère : incertain. Il faut une mesure plus précise.",
    etat: { pH0: 6.8, dpH: 0.3, T: 25 },
  },
];

const guidees: ActiviteGuidee<E18>[] = [
  {
    id: "e18-g1",
    titre: "Retrouver les écarts pour ΔpH = 0,1",
    situation: "Un pH-mètre affiche $pH_0 = 5{,}0$ avec une incertitude de $\\Delta pH = 0{,}5$ à 25 °C.",
    depart: { pH0: 5, dpH: 0.5, T: 25 },
    manipulation: "Règle ΔpH à 0,10 avec le curseur, puis lis les deux variations relatives du tableau.",
    manipulee: (e) => Math.abs(e.dpH - 0.1) < 1e-9,
    prediction: { question: "Pour $\\Delta pH = 0{,}1$, la variation de $[\\mathrm{H_3O^+}]$ vers le haut est :", choix: ["plus petite que vers le bas", "plus grande que vers le bas", "égale à celle vers le bas"], bonne: 1 },
    observation: (e) => {
      if (Math.abs(e.dpH - 0.1) >= 1e-9) return "Fais d'abord la manipulation demandée.";
      const b = bornesH3O(e.pH0, e.dpH);
      return `Pour ΔpH = ${fr(e.dpH, 2)} : variation vers le bas ${pct(b.relMin)}, vers le haut ${pct(b.relMax)}. L'estimation ln 10 × ΔpH vaut ≈ ${fr(b.approx * 100, 0)} %.`;
    },
    verification: "Compare ta prédiction aux deux pourcentages lus : lequel est le plus grand en valeur absolue ?",
    explication: "$[\\mathrm{H_3O^+}] = 10^{-pH}$ est une exponentielle : un pH plus petit de 0,1 multiplie par $10^{0{,}1} \\approx 1{,}26$ (+25,9 %), un pH plus grand de 0,1 multiplie par $10^{-0{,}1} \\approx 0{,}79$ (−20,6 %).",
    conclusion: "Une incertitude symétrique sur le pH donne une incertitude asymétrique sur $[\\mathrm{H_3O^+}]$ ; l'estimation 23 % est la moyenne approchée des deux.",
  },
  {
    id: "e18-g2",
    titre: "Doubler l'incertitude sur le pH",
    situation: "Même mesure, $pH_0 = 5{,}0$, à 25 °C. Tu règles d'abord ΔpH = 0,10, puis tu le doubles.",
    depart: { pH0: 5, dpH: 0.1, T: 25 },
    manipulation: "Règle ΔpH à 0,20 et compare la variation vers le haut avec celle de ΔpH = 0,10 (+25,9 %).",
    manipulee: (e) => Math.abs(e.dpH - 0.2) < 1e-9,
    prediction: { question: "Quand $\\Delta pH$ passe de 0,1 à 0,2, la variation vers le haut passe de +25,9 % à :", choix: ["environ +52 % (le double)", "environ +58 %", "environ +26 % (inchangée)"], bonne: 1 },
    observation: (e) => {
      if (Math.abs(e.dpH - 0.2) >= 1e-9) return "Fais d'abord la manipulation demandée.";
      const b = bornesH3O(e.pH0, e.dpH);
      return `Pour ΔpH = ${fr(e.dpH, 2)} : variation vers le haut ${pct(b.relMax)}, vers le bas ${pct(b.relMin)}.`;
    },
    verification: "Vérifie si la variation vers le haut est exactement le double de +25,9 %.",
    explication: "La variation vaut $10^{\\Delta pH} - 1$ : elle n'est pas proportionnelle à $\\Delta pH$. Doubler $\\Delta pH$ multiplie le facteur $10^{\\Delta pH}$ par lui-même ($1{,}259^2 \\approx 1{,}585$).",
    conclusion: "La relation entre ΔpH et l'incertitude relative sur $[\\mathrm{H_3O^+}]$ est exponentielle : l'estimation $\\ln 10\\times\\Delta pH$ ne convient que pour ΔpH petit.",
  },
  {
    id: "e18-g3",
    titre: "Classer une solution sous incertitude",
    situation: "À 25 °C, le pH-mètre indique $pH_0 = 6{,}7$ avec $\\Delta pH = 0{,}05$. Le pH de neutralité vaut 7.",
    depart: { pH0: 6.7, dpH: 0.05, T: 25 },
    manipulation: "Augmente ΔpH avec le curseur jusqu'à ce que le caractère de la solution devienne « incertain ».",
    manipulee: (e) => analyser(e).classe === "incertaine",
    prediction: { question: "La classification devient incertaine dès que ΔpH :", choix: ["atteint 0,3", "atteint 0,7", "atteint 1 (jamais ici)"], bonne: 0 },
    observation: (e) => {
      const a = analyser(e);
      return `ΔpH = ${fr(e.dpH, 2)} : le pH est entre ${fr(e.pH0 - e.dpH, 2)} et ${fr(e.pH0 + e.dpH, 2)}, le pH neutre vaut ${fr(a.neutre, 1)} → caractère : ${LIBELLE_CLASSE[a.classe]}.`;
    },
    verification: "Repère la valeur de ΔpH à laquelle le trait pointillé entre dans la bande hachurée.",
    explication: "L'intervalle $[6{,}7 - \\Delta pH ; 6{,}7 + \\Delta pH]$ contient 7 dès que $6{,}7 + \\Delta pH \\geqslant 7$, soit $\\Delta pH \\geqslant 0{,}3$.",
    conclusion: "Un pH proche de la neutralité ne se classe qu'avec une incertitude assez faible : l'intervalle entier doit rester du même côté de $pH_{neutre}$.",
  },
];

// --- Défis ------------------------------------------------------------------------------------------------------------

/** Décimales fixes : « 4,0 » et non « 4 ». */
const fd = (x: number, d: number) => x.toFixed(d).replace(".", ",");
/** Décimale protégée pour KaTeX (sans espace parasite après la virgule). */
const fdm = (x: number, d: number) => x.toFixed(d).replace(".", "{,}");

const DPH = [0.1, 0.2, 0.3, 0.5] as const;

function melange<T>(r: Rng, liste: T[]): T[] {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

const defi1: DefiGen<E18> = {
  id: "e18-d1",
  niveau: "decouverte",
  tirer: (rng) => {
    const pH0 = surGrille(rng, 2, 12, 0.1);
    const d = choisir(rng, DPH);
    const bonne = `pH = ${fd(pH0 - d, 1)}`;
    const options = melange(rng, [bonne, `pH = ${fd(pH0, 1)}`, `pH = ${fd(pH0 + d, 1)}`]);
    const defi: Defi<E18> = {
      id: "e18-d1",
      niveau: "decouverte",
      titre: "Quelle borne donne la plus grande concentration ?",
      consigne: "Parmi les valeurs de pH compatibles avec la mesure, laquelle correspond à la plus grande $[\\mathrm{H_3O^+}]$ ?",
      donnees: [`Mesure : pH = ${fd(pH0, 1)} ± ${fd(d, 1)}`],
      saisie: "choix",
      choix: { options, bonne: options.indexOf(bonne) },
      indices: ["Le pH et la concentration varient en sens inverse.", "Plus il y a d'ions hydronium, plus le pH est petit."],
      correction: `$[\\mathrm{H_3O^+}] = 10^{-pH}$ décroît quand le pH augmente.\nLa plus grande concentration correspond donc au plus petit pH de l'intervalle : $pH_0 - \\Delta pH = ${fdm(pH0, 1)} - ${fdm(d, 1)} = ${fdm(pH0 - d, 1)}$.`,
    };
    return defi;
  },
};

const defi2: DefiGen<E18> = {
  id: "e18-d2",
  niveau: "application",
  tirer: (rng) => {
    const pH0 = surGrille(rng, 2, 12, 0.1);
    const d = choisir(rng, DPH);
    const type = Math.floor(rng() * 3);
    const b = bornesH3O(pH0, d);
    const base = {
      id: "e18-d2",
      niveau: "application" as const,
      titre: ["Borne haute de $[\\mathrm{H_3O^+}]$", "Borne basse de $[\\mathrm{H_3O^+}]$", "Variation relative vers le haut"][type],
      donnees: [`Mesure : pH = ${fd(pH0, 1)} ± ${fd(d, 1)}`, "Température : 25 °C"],
      saisie: "nombre" as const,
    };
    if (type === 0) {
      return {
        ...base,
        consigne: "Calcule $[\\mathrm{H_3O^+}]_{\\max}$ (en mol·L⁻¹). Tu peux écrire 3,2e-5 pour $3{,}2\\times10^{-5}$.",
        nombre: { attendu: b.max, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
        indices: ["La concentration est maximale pour le plus petit pH de l'intervalle.", "Calcule $pH_0 - \\Delta pH$.", "Applique $10^{-pH}$ à cette valeur."],
        correction: `$pH_0 - \\Delta pH = ${fdm(pH0, 1)} - ${fdm(d, 1)} = ${fdm(pH0 - d, 1)}$.\n$[\\mathrm{H_3O^+}]_{\\max} = 10^{-${fdm(pH0 - d, 1)}} \\approx ${texSci(b.max)}$ mol·L⁻¹.`,
        erreursTypiques: [{ valeur: b.min, message: "Tu as calculé la borne basse : la borne haute vient du plus petit pH." }, { valeur: b.nominal, message: "Tu as donné la valeur nominale : applique $pH_0 - \\Delta pH$." }],
      } satisfies Defi<E18>;
    }
    if (type === 1) {
      return {
        ...base,
        consigne: "Calcule $[\\mathrm{H_3O^+}]_{\\min}$ (en mol·L⁻¹). Tu peux écrire 3,2e-5 pour $3{,}2\\times10^{-5}$.",
        nombre: { attendu: b.min, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
        indices: ["La concentration est minimale pour le plus grand pH de l'intervalle.", "Calcule $pH_0 + \\Delta pH$.", "Applique $10^{-pH}$ à cette valeur."],
        correction: `$pH_0 + \\Delta pH = ${fdm(pH0, 1)} + ${fdm(d, 1)} = ${fdm(pH0 + d, 1)}$.\n$[\\mathrm{H_3O^+}]_{\\min} = 10^{-${fdm(pH0 + d, 1)}} \\approx ${texSci(b.min)}$ mol·L⁻¹.`,
        erreursTypiques: [{ valeur: b.max, message: "Tu as calculé la borne haute : la borne basse vient du plus grand pH." }, { valeur: b.nominal, message: "Tu as donné la valeur nominale : applique $pH_0 + \\Delta pH$." }],
      } satisfies Defi<E18>;
    }
    return {
      ...base,
      consigne: "Calcule la variation relative de $[\\mathrm{H_3O^+}]$ vers le haut, en pourcentage de la valeur nominale.",
      nombre: { attendu: b.relMax * 100, tolRel: 0.03, unite: "%", invite: "Ex. 25,9" },
      indices: ["Compare $[\\mathrm{H_3O^+}]_{\\max}$ à la valeur nominale : le rapport vaut $10^{\\Delta pH}$.", "La variation relative est ce rapport moins 1.", "Multiplie par 100 pour avoir un pourcentage."],
      correction: `$\\dfrac{[\\mathrm{H_3O^+}]_{\\max}}{[\\mathrm{H_3O^+}]_{0}} = 10^{\\Delta pH} = 10^{${fdm(d, 1)}} \\approx ${fdm(10 ** d, 3)}$.\nVariation : $${fdm(10 ** d, 3)} - 1 = ${fdm(10 ** d - 1, 3)}$, soit ${fd((10 ** d - 1) * 100, 1)} %.`,
      erreursTypiques: [{ valeur: b.approx * 100, message: "C'est l'estimation ln 10 × ΔpH, valable seulement pour un ΔpH petit : calcule $10^{\\Delta pH} - 1$." }, { valeur: Math.abs(b.relMin) * 100, message: "C'est la variation vers le bas : pour le haut, utilise $10^{\\Delta pH} - 1$." }],
    } satisfies Defi<E18>;
  },
};

const defi3: DefiGen<E18> = {
  id: "e18-d3",
  niveau: "raisonnement",
  tirer: (rng) => {
    const T = choisir(rng, TEMPERATURES) as Temperature;
    const neutre = pHNeutre(T);
    // Décalage en dixièmes + 0,05 : jamais d'égalité exacte avec ΔpH.
    const k = Math.floor(rng() * 12) - 6;
    const decalage = (k + 0.5) / 10;
    const pH0 = Number((neutre + decalage).toFixed(2));
    const d = choisir(rng, DPH);
    const a = analyser({ pH0, dpH: d, T });
    const options = ["La solution est acide", "La solution est basique", "On ne peut pas conclure"];
    const bonne = a.classe === "acide" ? 0 : a.classe === "basique" ? 1 : 2;
    const defi: Defi<E18> = {
      id: "e18-d3",
      niveau: "raisonnement",
      titre: "Conclure malgré l'incertitude ?",
      consigne: "Que peux-tu affirmer avec certitude sur le caractère de cette solution ?",
      donnees: [`Mesure : pH = ${fd(pH0, 2)} ± ${fd(d, 1)}`, `Température : ${T} °C`, `pH de neutralité à cette température : ${fd(neutre, 1)}`],
      saisie: "choix",
      choix: { options, bonne },
      indices: ["Calcule l'intervalle $[pH_0 - \\Delta pH ; pH_0 + \\Delta pH]$.", "Compare cet intervalle au pH de neutralité.", "Si le pH de neutralité est dans l'intervalle, aucune conclusion n'est sûre."],
      correction: `Intervalle : de ${fd(pH0 - d, 2)} à ${fd(pH0 + d, 2)}.\nLe pH de neutralité vaut ${fd(neutre, 1)}.\n${a.classe === "incertaine" ? "Cet intervalle contient le pH de neutralité : des valeurs acides et basiques sont compatibles avec la mesure, on ne peut pas conclure." : a.classe === "acide" ? "Tout l'intervalle est en dessous du pH de neutralité : la solution est acide." : "Tout l'intervalle est au-dessus du pH de neutralité : la solution est basique."}`,
    };
    return defi;
  },
};

const def: ExperienceDef<E18> = {
  num: 18,
  famille: "mesures",
  titre: "Incertitude expérimentale sur le pH",
  objectifs: [7, 8],
  resume: "Un pH mesuré est un intervalle : calcule l'intervalle correspondant de $[\\mathrm{H_3O^+}]$ et vérifie si la classification de la solution reste sûre.",
  hypotheses: [
    "L'incertitude ΔpH est donnée et supposée symétrique autour du pH lu.",
    "Les températures sont celles du programme (0, 25 et 60 °C) ; $pH_{neutre} = pK_e / 2$ : 7,5 ; 7 ; 6,5.",
    "Les formules $10^{-pH}$ sont appliquées à la valeur lue, sans autre source d'erreur.",
  ],
  avertissement: "Les mesures sont simulées : les valeurs de pH et d'incertitude de ce laboratoire sont des exemples pédagogiques, pas des mesures réelles.",
  defaut: DEFAUT,
  Scene: ({ e }) => <Scene18 e={e} />,
  Controles: Controles18,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
