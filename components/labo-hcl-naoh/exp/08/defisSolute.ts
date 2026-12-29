/** Générateurs de défis communs aux expériences 8 (HCl) et 9 (NaOH) : même structure, relations propres à chaque soluté. */
import { phProgramme, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir } from "@/lib/solutionsChimie/rng";
import type { Defi, DefiGen } from "@/lib/solutionsChimie/types";
import type { ESolute } from "./calcul";
import { texC, tn } from "./format";

const U = "\\ \\mathrm{mol\\cdot L^{-1}}";
const MANTISSES = [1.5, 2, 2.5, 3, 4, 5, 6.5, 7.2, 8];

/** Insère `bonne` à une position tirée parmi les propositions ; retourne les options et l'indice de la bonne. */
export function placer(rng: () => number, bonne: string, autres: string[]): { options: string[]; bonne: number } {
  const i = Math.floor(rng() * (autres.length + 1));
  const options = [...autres.slice(0, i), bonne, ...autres.slice(i)];
  return { options, bonne: i };
}

/** Relation du programme sous forme KaTeX (sans les $). */
const relation = (s: Soluté) => (s === "HCl" ? "\\mathrm{pH}\\approx-\\log C" : "\\mathrm{pH}\\approx14+\\log C");
const calculPH = (s: Soluté, a: number, k: number) => phProgramme(s, a * 10 ** -k, 25);

export function defisSolute(s: Soluté, num: number): DefiGen<ESolute>[] {
  const id = (n: number) => `e${String(num).padStart(2, "0")}-d${n}`;
  const nom = s === "HCl" ? "d'acide chlorhydrique $\\mathrm{HCl}$" : "de soude $\\mathrm{NaOH}$";

  const d1 = (rng: () => number): Defi<ESolute> => {
    const k = Math.floor(rng() * 4) + 2;
    const pH = calculPH(s, 1, k);
    return {
      id: id(1), niveau: "decouverte", titre: "Un pH à partir d'une puissance de dix",
      consigne: `Calcule le pH de cette solution ${nom}.`,
      donnees: [`Concentration : $C=10^{-${k}}${U}$`, "Température : $25\\ ^\\circ\\mathrm{C}$"],
      saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03, invite: "Ex. 3" },
      erreursTypiques: s === "HCl"
        ? [{ valeur: -k, message: "Le signe est faux : $\\mathrm{pH}\\approx-\\log C$, et $\\log C$ est négatif ici." }]
        : [{ valeur: k, message: "Tu as appliqué la relation de $\\mathrm{HCl}$ ($-\\log C$) ; pour la soude, utilise $\\mathrm{pH}\\approx14+\\log C$." }],
      indices: ["Commence par écrire $\\log C$ : le logarithme décimal de $10^{n}$ vaut $n$.", `Ici $\\log C=${-k}$.`, s === "HCl" ? "Applique $\\mathrm{pH}\\approx-\\log C$." : "Applique $\\mathrm{pH}\\approx14+\\log C$."],
      correction: s === "HCl"
        ? `$\\log C=\\log 10^{-${k}}=-${k}$, donc $\\mathrm{pH}\\approx-\\log C=${k}$.`
        : `$\\log C=\\log 10^{-${k}}=-${k}$, donc $\\mathrm{pH}\\approx14+\\log C=14-${k}=${14 - k}$.`,
    };
  };

  const d2 = (rng: () => number): Defi<ESolute> => {
    const k = Math.floor(rng() * 4) + 2;
    const a = choisir(rng, MANTISSES);
    const C = a * 10 ** -k;
    const pH = calculPH(s, a, k);
    return {
      id: id(2), niveau: "application", titre: "Calculer un pH avec la calculatrice",
      consigne: `Calcule le pH de cette solution ${nom} (deux décimales).`,
      donnees: [`Concentration : $C=${texC(C)}${U}$`, "Température : $25\\ ^\\circ\\mathrm{C}$"],
      saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03, invite: "Ex. 2,60" },
      erreursTypiques: [{ valeur: s === "HCl" ? k : 14 - k, tolRel: 0.001, message: "Tu as seulement utilisé l'exposant : la mantisse change aussi le logarithme, calcule $\\log C$ avec la calculatrice." }],
      indices: [
        "Écris d'abord $C$ en mol·L⁻¹, puis calcule $\\log C$ avec la touche log.",
        `$\\log C=\\log(${tn(a, 1)})+(${-k})=${tn(Math.log10(C))}$.`,
        s === "HCl" ? "Change le signe : $\\mathrm{pH}\\approx-\\log C$." : "Ajoute 14 : $\\mathrm{pH}\\approx14+\\log C$.",
      ],
      correction: s === "HCl"
        ? `$\\log C=\\log(${texC(C)})=${tn(Math.log10(C))}$ donc $\\mathrm{pH}\\approx-\\log C=${tn(pH)}$.`
        : `$\\log C=\\log(${texC(C)})=${tn(Math.log10(C))}$ donc $\\mathrm{pH}\\approx14+\\log C=14+(${tn(Math.log10(C))})=${tn(pH)}$.`,
    };
  };

  const d3 = (rng: () => number): Defi<ESolute> => {
    const cibles = s === "HCl" ? [2.5, 3.5, 4.2, 4.8, 5.5] : [9.5, 10.2, 11.5, 12.4, 12.8];
    const t = choisir(rng, cibles);
    const logCible = s === "HCl" ? -t : t - 14;
    return {
      id: id(3), niveau: "application", titre: "Régler la concentration pour un pH visé",
      consigne: `Règle la concentration de la solution de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"} pour obtenir le pH visé. Le pH n'est pas affiché : calcule d'abord $\\log C$.`,
      donnees: [`pH visé : $\\mathrm{pH}=${tn(t, 1)}$`, "Précision demandée : 0,05 unité de pH"],
      saisie: "etat",
      etat: {
        cible: (e) => Math.abs(phProgramme(s, 10 ** e.logC, 25) - t) <= 0.05 + 1e-6,
        depart: { logC: -3 },
        consigneCommande: "Utilise le curseur ou la saisie de la concentration.",
      },
      indices: [
        s === "HCl" ? "Si $\\mathrm{pH}\\approx-\\log C$, alors $\\log C=-\\mathrm{pH}$." : "Si $\\mathrm{pH}\\approx14+\\log C$, alors $\\log C=\\mathrm{pH}-14$.",
        `Ici $\\log C=${tn(logCible, 1)}$.`,
        `Cherche $C=10^{${tn(logCible, 1)}}$, soit environ $${texC(10 ** logCible)}${U}$.`,
      ],
      correction: s === "HCl"
        ? `$\\log C=-\\mathrm{pH}=${tn(logCible, 1)}$, donc $C=10^{${tn(logCible, 1)}}\\approx${texC(10 ** logCible)}${U}$.`
        : `$\\log C=\\mathrm{pH}-14=${tn(t, 1)}-14=${tn(logCible, 1)}$, donc $C=10^{${tn(logCible, 1)}}\\approx${texC(10 ** logCible)}${U}$.`,
    };
  };

  const d4 = (rng: () => number): Defi<ESolute> => {
    const delta = choisir(rng, [1, 1.5, 2, 2.5, 3]);
    const base = s === "HCl" ? choisir(rng, [1.5, 2, 2.5, 3]) : choisir(rng, [12.5, 12, 11.5, 11]);
    const pHA = base;
    const pHB = s === "HCl" ? base + delta : base - delta;
    return {
      id: id(4), niveau: "raisonnement", titre: "Comparer deux solutions par leur pH",
      consigne: `Deux solutions A et B de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"} ont les pH ci-dessous, à $25\\ ^\\circ\\mathrm{C}$. Calcule le rapport $C_A/C_B$ (nombre sans unité).`,
      donnees: [`Solution A : $\\mathrm{pH}=${tn(pHA, 1)}$`, `Solution B : $\\mathrm{pH}=${tn(pHB, 1)}$`],
      saisie: "nombre", nombre: { attendu: 10 ** delta, tolRel: 0.03, invite: "Ex. 100" },
      erreursTypiques: [{ valeur: delta, tolRel: 0.001, message: "Tu as donné l'écart de pH. Une différence de $\\Delta\\mathrm{pH}$ unités correspond à un facteur $10^{\\Delta\\mathrm{pH}}$." }],
      indices: [
        `Exprime chaque concentration avec la relation inverse : ${s === "HCl" ? "$C=10^{-\\mathrm{pH}}$" : "$C=10^{\\mathrm{pH}-14}$"}.`,
        "Forme le quotient $C_A/C_B$ : les puissances de dix se divisent.",
        `Le rapport vaut $10^{${tn(delta, 1)}}$ : calcule-le.`,
      ],
      correction: s === "HCl"
        ? `$C_A=10^{-${tn(pHA, 1)}}$ et $C_B=10^{-${tn(pHB, 1)}}$, donc $\\dfrac{C_A}{C_B}=10^{${tn(pHB - pHA, 1)}}\\approx${texC(10 ** delta, 3)}$.`
        : `$C_A=10^{${tn(pHA, 1)}-14}$ et $C_B=10^{${tn(pHB, 1)}-14}$, donc $\\dfrac{C_A}{C_B}=10^{${tn(pHA - pHB, 1)}}\\approx${texC(10 ** delta, 3)}$.`,
    };
  };

  const d5 = (rng: () => number): Defi<ESolute> => {
    const dedans = [3e-2, 5e-3, 2e-3, 8e-4, 3e-4, 5e-5, 2e-5, 7e-6, 4e-2];
    const dehors = [1e-8, 5e-8, 2e-7, 0.5, 2, 1e-9];
    const nb = [...dedans].sort(() => rng() - 0.5).slice(0, 3);
    const hors = choisir(rng, dehors);
    const f = (c: number) => `$C=${texC(c)}${U}$`;
    const { options, bonne } = placer(rng, f(hors), nb.map(f));
    return {
      id: id(5), niveau: "raisonnement", titre: "Quelle solution sort du domaine du programme ?",
      consigne: `La relation $${relation(s)}$ est donnée pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$. Parmi ces solutions de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"}, laquelle sort de ce domaine ?`,
      donnees: ["Une seule proposition est hors domaine."],
      saisie: "choix", choix: { options, bonne },
      indices: ["Compare chaque concentration à $10^{-6}$ et à $10^{-1}$ mol·L⁻¹.", "Écris chaque valeur sous la forme $a\\times10^{n}$ et compare-la à $10^{-6}$ et à $10^{-1}$ (rappel : $10^{-1}=0{,}1$) : une valeur comme $5\\times10^{-1}$ dépasse $10^{-1}$ malgré son exposant.", "Une seule valeur est trop petite ou trop grande."],
      correction: `Seule la concentration $${texC(hors)}${U}$ est ${hors < 1e-6 ? "inférieure à $10^{-6}$" : "supérieure à $10^{-1}$"} mol·L⁻¹ : ${hors < 1e-6 ? "les ions fournis par l'eau deviennent comparables à ceux du soluté, la relation n'est plus fiable" : "la relation n'est plus garantie"}. Les trois autres restent dans $[10^{-6};10^{-1}]$.`,
    };
  };

  const d6 = (rng: () => number): Defi<ESolute> => {
    const k = Math.floor(rng() * 4) + 2;
    const variante = rng() < 0.5;
    // Pour HCl : (0) signe oublié, (1) relation de la soude utilisée ; pour NaOH : (0) relation de l'acide utilisée, (1) 14 oublié.
    const eleve = s === "HCl" ? (variante ? 14 - k : -k) : variante ? -k : k;
    const bonneRep = s === "HCl"
      ? variante ? "Il a utilisé la relation de la soude ($14+\\log C$) : pour $\\mathrm{HCl}$, $\\mathrm{pH}\\approx-\\log C$." : "Il a oublié le signe moins : $\\mathrm{pH}\\approx-\\log C$ avec $\\log C$ négatif."
      : variante ? "Il a oublié d'ajouter 14 : $\\mathrm{pH}\\approx14+\\log C$ et non $\\log C$." : "Il a appliqué la relation de $\\mathrm{HCl}$ ($-\\log C$) : pour la soude, $\\mathrm{pH}\\approx14+\\log C$.";
    const toutes = s === "HCl"
      ? ["Il a oublié le signe moins : $\\mathrm{pH}\\approx-\\log C$ avec $\\log C$ négatif.", "Il a utilisé la relation de la soude ($14+\\log C$) : pour $\\mathrm{HCl}$, $\\mathrm{pH}\\approx-\\log C$.", "Il a confondu la concentration et le pH : un pH ne dépend pas de la concentration.", "Son résultat est correct : le pH ne dépend pas du soluté."]
      : ["Il a oublié d'ajouter 14 : $\\mathrm{pH}\\approx14+\\log C$ et non $\\log C$.", "Il a appliqué la relation de $\\mathrm{HCl}$ ($-\\log C$) : pour la soude, $\\mathrm{pH}\\approx14+\\log C$.", "Il a confondu la concentration et le pH : un pH ne dépend pas de la concentration.", "Son résultat est correct : le pH ne dépend pas du soluté."];
    const { options, bonne } = placer(rng, bonneRep, toutes.filter((t) => t !== bonneRep));
    return {
      id: id(6), niveau: "raisonnement", titre: "Repérer l'erreur d'un calcul",
      consigne: `Un élève a calculé le pH d'une solution de ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"}. Quelle est la cause de son résultat ?`,
      donnees: [`Concentration : $C=10^{-${k}}${U}$`, `Résultat de l'élève : $\\mathrm{pH}=${tn(eleve, 0)}$`],
      saisie: "choix", choix: { options, bonne },
      indices: [`Calcule toi-même le pH avec $${relation(s)}$ et compare.`, `Le bon résultat est $${tn(calculPH(s, 1, k), 0)}$ : demande-toi quel calcul mène à $${tn(eleve, 0)}$.`, "Compare le résultat de l'élève aux valeurs $\\pm\\log C$ et $14\\pm\\log C$."],
      correction: `La relation correcte donne $\\mathrm{pH}=${tn(calculPH(s, 1, k), 0)}$. L'élève a trouvé $${tn(eleve, 0)}$ : ${bonneRep}`,
    };
  };

  const tirages = [d1, d2, d3, d4, d5, d6];
  const niveaux = ["decouverte", "application", "application", "raisonnement", "raisonnement", "raisonnement"] as const;
  return tirages.map((tirer, i) => ({ id: id(i + 1), niveau: niveaux[i], tirer }));
}
