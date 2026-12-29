/** Contenu pédagogique de l'expérience 8 : calculer et visualiser le pH d'une solution de HCl. */
import type { ActiviteGuidee, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { calculSolute, type ESolute } from "./calcul";
import { defisSolute } from "./defisSolute";
import { fm, sciC } from "./format";

const obs = (e: ESolute): string => {
  const c = calculSolute("HCl", e.logC);
  return `C = ${sciC(c.C)} mol·L⁻¹ ; log C = ${fm(c.logC, 2)} ; pH ≈ ${fm(c.pH, 2)} (bilan de référence : ${fm(c.pHref, 2)}).`;
};
const pres = (e: ESolute, cible: number, tol = 0.026) => Math.abs(e.logC - cible) < tol;

export const ETAPES_8: EtapeComprendre<ESolute>[] = [
  {
    titre: "Une solution à $10^{-1}$ mol·L⁻¹",
    quoi: "Une solution de $\\mathrm{HCl}$ de concentration $C=10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ est représentée ; le point de la courbe se place à $\\log C=-1$ et la lecture donne un pH proche de 1.",
    pourquoi: "$\\mathrm{HCl}$ réagit totalement avec l'eau dans le domaine du programme (admis) : chaque mole de $\\mathrm{HCl}$ apporte une mole d'ions hydronium, donc $[\\mathrm{H_3O^+}]\\approx C$.",
    propriete: "Définition du pH : $\\mathrm{pH}=-\\log[\\mathrm{H_3O^+}]$, d'où $\\mathrm{pH}\\approx-\\log C$.",
    resultat: "$\\log10^{-1}=-1$ donc $\\mathrm{pH}\\approx1$ : la solution est acide.",
    etat: { logC: -1 },
  },
  {
    titre: "Dix fois moins concentrée",
    quoi: "La concentration passe à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ : le point se déplace d'une unité vers la gauche et le pH passe de 1 à 2.",
    pourquoi: "Le logarithme transforme un facteur 10 sur $C$ en une unité sur $\\log C$.",
    propriete: "$\\log(C/10)=\\log C-1$, donc $\\mathrm{pH}$ augmente de 1.",
    resultat: "Diviser $C$ par 10 ajoute 1 au pH : la courbe est une droite de pente $-1$.",
    etat: { logC: -2 },
  },
  {
    titre: "Trois unités de moins",
    quoi: "À $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, le pH vaut 3. Les barres logarithmiques montrent $[\\mathrm{H_3O^+}]\\approx C$ et une barre hachurée très courte pour $[\\mathrm{OH^-}]$.",
    pourquoi: "Le produit $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=K_e=10^{-14}$ à 25 °C impose $[\\mathrm{OH^-}]\\approx K_e/C=10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    propriete: "Les ions $\\mathrm{OH^-}$ restent présents : leur concentration n'est jamais nulle, seulement très petite.",
    resultat: "$\\mathrm{pH}\\approx3$ ; l'ion minoritaire a une concentration de $10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: { logC: -3 },
  },
  {
    titre: "Une mantisse différente de 1",
    quoi: "Avec $C\\approx2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, le point tombe entre les graduations 2 et 3 : le pH vaut environ 2,6.",
    pourquoi: "$\\log(2{,}5\\times10^{-3})=\\log2{,}5+(-3)\\approx0{,}4-3=-2{,}6$ : la mantisse fait varier le logarithme.",
    propriete: "$\\log(a\\times10^{n})=\\log a+n$.",
    resultat: "$\\mathrm{pH}\\approx2{,}6$ : ne lis pas seulement l'exposant, c'est une erreur fréquente (pH 3).",
    etat: { logC: -2.6 },
  },
  {
    titre: "La limite du domaine : $10^{-6}$ mol·L⁻¹",
    quoi: "À $C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, le point touche le bord gauche de la bande verte ; le pH du programme vaut 6.",
    pourquoi: "Les ions fournis par l'eau ($10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ pour chaque ion dans l'eau pure) ne sont plus tout à fait négligeables devant $C$.",
    propriete: "Le bilan de référence (modèle idéal) donne un pH un peu différent, ici environ 5,996.",
    resultat: "À $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, la relation du programme reste une bonne approximation.",
    etat: { logC: -6 },
  },
  {
    titre: "Hors du domaine : $10^{-7}$ mol·L⁻¹",
    quoi: "Pour $C=10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$, un avertissement apparaît : la relation donne 7, alors que la courbe en tirets du bilan de référence donne environ 6,79.",
    pourquoi: "Les ions de l'eau fournissent une quantité d'ions hydronium comparable à celle de $\\mathrm{HCl}$ : la relation $\\mathrm{pH}\\approx-\\log C$ néglige cet apport.",
    propriete: "Une solution acide diluée reste acide : son pH reste inférieur à 7 à 25 °C.",
    resultat: "Hors de $[10^{-6};10^{-1}]$, la relation du programme n'est plus fiable.",
    etat: { logC: -7 },
  },
];

export const GUIDEES_8: ActiviteGuidee<ESolute>[] = [
  {
    id: "e08-g1",
    titre: "Un pH à prévoir pour $10^{-3}$ mol·L⁻¹",
    situation: "Une solution de $\\mathrm{HCl}$ virtuelle, à $25\\ ^\\circ\\mathrm{C}$, est préparée avec $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$. Le curseur est pour l'instant sur une autre valeur.",
    depart: { logC: -1 },
    manipulation: "Règle la concentration sur $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ (bouton de la liste des points ou curseur).",
    manipulee: (e) => pres(e, -3),
    prediction: { question: "Quel pH attends-tu pour cette solution ?", choix: ["$\\mathrm{pH}\\approx3$", "$\\mathrm{pH}\\approx-3$", "$\\mathrm{pH}\\approx11$"], bonne: 0 },
    observation: obs,
    verification: "Compare la valeur lue sur l'échelle et dans le tableau à ta prédiction.",
    explication: "$\\mathrm{pH}\\approx-\\log C=-\\log10^{-3}=3$ : la solution est acide et $[\\mathrm{H_3O^+}]\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    conclusion: "Pour une puissance de dix, le pH de $\\mathrm{HCl}$ est l'opposé de l'exposant.",
  },
  {
    id: "e08-g2",
    titre: "Diluer cent fois",
    situation: "Une solution de $\\mathrm{HCl}$ a un pH de 2 ($C=10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$). Tu la dilues virtuellement cent fois avec de l'eau.",
    depart: { logC: -2 },
    manipulation: "Règle la nouvelle concentration, cent fois plus petite : $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => pres(e, -4),
    prediction: { question: "De combien le pH change-t-il quand la concentration est divisée par 100 ?", choix: ["Il augmente de 1 unité", "Il augmente de 2 unités", "Il diminue de 2 unités"], bonne: 1 },
    observation: (e) => `Avant la dilution : pH ≈ 2. ${obs(e)}`,
    verification: "Compare le nouveau pH au pH de départ (2) et à ta prédiction.",
    explication: "Diviser $C$ par 100 retire 2 à $\\log C$ ; le pH, opposé de $\\log C$, augmente de 2 : de 2 à 4.",
    conclusion: "Plus $\\mathrm{HCl}$ est dilué, plus le pH augmente, sans jamais dépasser 7.",
  },
  {
    id: "e08-g3",
    titre: "Une concentration qui n'est pas une puissance de dix",
    situation: "Une solution de $\\mathrm{HCl}$ a pour concentration $C=2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$. Tu hésites entre un pH de 2,5 et un autre résultat.",
    depart: { logC: -2 },
    manipulation: "Saisis la concentration 2,5e-3 (ou 2,5×10^-3) dans le champ de saisie, puis observe le pH.",
    manipulee: (e) => pres(e, Math.log10(2.5e-3), 0.02),
    prediction: { question: "Quel est le pH de cette solution ?", choix: ["$\\mathrm{pH}\\approx2{,}5$", "$\\mathrm{pH}\\approx2{,}6$", "$\\mathrm{pH}\\approx3{,}6$"], bonne: 1 },
    observation: obs,
    verification: "Vérifie que $\\log(2{,}5\\times10^{-3})$ vaut bien environ $-2{,}6$ avec ta calculatrice.",
    explication: "$\\log(2{,}5\\times10^{-3})=\\log2{,}5-3\\approx0{,}40-3=-2{,}60$ donc $\\mathrm{pH}\\approx2{,}60$.",
    conclusion: "Le pH dépend de toute la valeur de $C$, mantisse comprise.",
  },
  {
    id: "e08-g4",
    titre: "Au-delà du domaine du programme",
    situation: "Tu veux connaître le pH d'une solution de $\\mathrm{HCl}$ à $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ avec la relation du programme.",
    depart: { logC: -4 },
    manipulation: "Règle la concentration sur $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ et lis l'avertissement.",
    manipulee: (e) => e.logC <= -6.95,
    prediction: { question: "La relation $\\mathrm{pH}\\approx-\\log C$ donne 7. Ce résultat est-il fiable ?", choix: ["Oui, la relation est valable pour toute concentration", "Non : les ions de l'eau comptent, et le bilan de référence donne un pH inférieur à 7", "Non : le pH réel est supérieur à 7"], bonne: 1 },
    observation: obs,
    verification: "Compare le pH du programme et celui du bilan de référence affichés dans le tableau.",
    explication: "À cette concentration, l'eau fournit une quantité d'ions hydronium comparable à celle du soluté : $\\mathrm{pH}\\approx-\\log C$ ne tient plus. La solution reste acide, avec un pH d'environ 6,79.",
    conclusion: "Les relations du programme s'utilisent seulement entre $10^{-6}$ et $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
  },
];

export const DEFIS_8 = defisSolute("HCl", 8);

export const EXEMPLES_8 = [
  { titre: "$\\mathrm{HCl}$ à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx2$", etat: { logC: -2 } },
  { titre: "$\\mathrm{HCl}$ à $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx4$", etat: { logC: -4 } },
  { titre: "$\\mathrm{HCl}$ à $2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx2{,}6$", etat: { logC: Math.log10(2.5e-3) } },
  { titre: "Limite du domaine : $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { logC: -6 } },
  { titre: "Hors domaine : $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { logC: -7 } },
];
