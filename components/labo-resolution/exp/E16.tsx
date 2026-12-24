"use client";

import { useMemo, useSyncExternalStore } from "react";

import { PlanEquations, etiquetteCoord, indice, type RacinePlan } from "@/components/labo-equations/ui";
import { ChampReponse, MessageVerdict } from "@/components/labo-moivre/lab12/Guidee";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Saisie, Verdict } from "@/components/labo-moivre/lab12/types";
import { Bouton, Curseur, Tex } from "@/components/labo-moivre/ui";
import { cx, div, modC, mul, sub, type Cx } from "@/lib/complexes";
import { lireComplexe, texComplexe } from "@/lib/complexesTex";
import { polynomeDepuisRacines, resoudreSecondDegre } from "@/lib/equationsComplexes";
import { texPolynome, texRacine } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifComplexe, verifReel } from "@/lib/moivre12/reponses";
import { construireDepuisRacines, etudierFamille2, etudierFamille3, geometrieRacines, nettoyerPoly, parcoursTroisiemeDegre, polynomeFamille2, polynomeFamille3, type Poly } from "@/lib/resolution16/cubique16";
import { COUL16 } from "@/lib/resolution16/registre";
import { bravo, ecrireComplexe, ecrireListe, rate, verifCoefficients, verifEnsemble } from "@/lib/resolution16/reponses16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { Retour, texDiviseur, verifQuotient } from "./E13";

// --- Compétences et mémoire de la session ----------------------------------------------------------------------------

export const COMPETENCES = [
  { id: "disc", obj: "O1", lib: "Calculer un discriminant" },
  { id: "racine-carree", obj: "O1", lib: "Trouver une racine carrée δ (δ² = Δ)" },
  { id: "second", obj: "O1", lib: "Résoudre un second degré dans ℂ" },
  { id: "viete", obj: "O1", lib: "Contrôler par somme et produit" },
  { id: "conjuguees", obj: "O1", lib: "Reconnaître des racines conjuguées" },
  { id: "verifier", obj: "O2", lib: "Vérifier une racine proposée" },
  { id: "factoriser", obj: "O2", lib: "Factoriser par z − α (quotient)" },
  { id: "troisieme", obj: "O2", lib: "Résoudre complètement un troisième degré" },
  { id: "multiplicite", obj: "O2", lib: "Reconnaître une racine double ou triple" },
  { id: "construire", obj: "O1 et O2", lib: "Construire un polynôme à partir de ses racines" },
  { id: "parametre", obj: "O1 et O2", lib: "Étudier la nature des solutions selon un paramètre" },
  { id: "geometrie", obj: "O1 et O2", lib: "Placer les solutions et étudier leur triangle" },
] as const;

/** Mémoire de la session : propre à la page (rien n'est envoyé nulle part), partagée par les quatre modes. */
const reussies = new Set<string>();
const abonnes = new Set<() => void>();
let version = 0;
function prevenir() {
  version++;
  abonnes.forEach((f) => f());
}
export function marquer(id: string) {
  if (!reussies.has(id)) {
    reussies.add(id);
    prevenir();
  }
}
function reinitialiserSession() {
  reussies.clear();
  prevenir();
}
function useSession(): ReadonlySet<string> {
  useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => version, () => 0);
  return reussies;
}
const avec = (v: (s: string) => Verdict, comp: string) => (s: string): Verdict => {
  const r = v(s);
  if (r.ok) marquer(comp);
  return r;
};

// --- Problèmes contrôlés ------------------------------------------------------------------------------------------------

type TypeP = "second" | "cubique" | "construction" | "parametre" | "triangle";
const TYPES: Array<{ id: TypeP; libelle: string; court: string }> = [
  { id: "second", libelle: "Second degré à coefficients complexes", court: "Second degré" },
  { id: "cubique", libelle: "Troisième degré, racine connue", court: "Troisième degré" },
  { id: "construction", libelle: "Construire un polynôme à partir de ses racines", court: "Construction" },
  { id: "parametre", libelle: "Étudier un paramètre", court: "Paramètre" },
  { id: "triangle", libelle: "Solutions dans le plan : triangle des racines", court: "Triangle" },
];

interface Et16 {
  titre: string;
  consigne: string;
  pourquoi: string;
  /** Résultat de l'étape, en TeX. */
  bilan: string;
  saisie: Saisie;
  verifier: (s: string) => Verdict;
  solution: string;
  indice: string;
  comp: string;
}
interface Probleme {
  type: TypeP;
  titre: string;
  enonce: string;
  methodes: string;
  etapes: Et16[];
  /** Racines (distinctes) et multiplicités, pour le plan ; absent pour les problèmes à paramètre. */
  racines?: Cx[];
  mult?: number[];
  /** Nombre d'étapes validées à partir duquel les racines apparaissent dans le plan. */
  apparait: number;
  param?: { fam: 2 | 3; min: number; max: number; pas: number; defaut: number };
  triangle?: boolean;
}

const texte = (id: string, libelle: string) => ({ id, libelle });
const OUI_NON: Saisie = { type: "choix", options: [texte("oui", "Oui"), texte("non", "Non")] };
const reel = (x: number) => cx(x);
const liste = (zs: Cx[]) => zs.map((z) => texRacine(z)).join(";\\ ");

/** Une racine carrée de Δ saisie par l'élève : on vérifie δ² = Δ (le signe de δ n'a pas d'importance). */
function verifRacineCarree(delta: Cx): (s: string) => Verdict {
  return (s) => {
    const l = lireComplexe(s);
    if (!l.ok) return rate(l.erreur);
    const c = mul(l.valeur, l.valeur);
    if (modC(sub(c, delta)) <= 5e-3 * Math.max(1, modC(delta))) return bravo("Ton $\\delta$ vérifie bien $\\delta^2=\\Delta$ (et $-\\delta$ convient aussi).");
    return rate(`Ton nombre a pour carré $${texComplexe(cx(Number(c.re.toFixed(6)), Number(c.im.toFixed(6))))}$, qui n'est pas $\\Delta$. Utilise la méthode algébrique : $x^2-y^2=\\mathrm{Re}\\,\\Delta$, $2xy=\\mathrm{Im}\\,\\Delta$, $x^2+y^2=|\\Delta|$.`);
  };
}

function pbSecond(titre: string, a: Cx, b: Cx, c: Cx, final: "viete" | "conj"): Probleme {
  const r = resoudreSecondDegre(a, b, c);
  if (!r.ok) throw new Error(r.erreur);
  const p = [a, b, c];
  const somme = div(mul(cx(-1), b), a) ?? cx(0);
  const etapes: Et16[] = [
    { titre: "Le discriminant", consigne: "Calcule $\\Delta=b^2-4ac$ (les coefficients sont complexes : utilise $i^2=-1$).", pourquoi: "Avec des coefficients complexes, $\\Delta$ est un complexe : on ne le compare pas à 0 par « > » ou « < », on cherche $\\delta$ tel que $\\delta^2=\\Delta$.", bilan: `\\Delta=${texComplexe(r.delta)}`, saisie: { type: "texte", placeholder: "ex. 5+12i" }, verifier: avec(verifComplexe(r.delta, "Calcule $b^2$, puis $4ac$, et soustrais."), "disc"), solution: ecrireComplexe(r.delta), indice: "$b^2$ se calcule avec $(x+iy)^2=x^2-y^2+2xyi$.", comp: "disc" },
    { titre: "Une racine carrée de Δ", consigne: `Donne un nombre $\\delta$ tel que $\\delta^2=\\Delta=${texComplexe(r.delta)}$.`, pourquoi: "On pose $\\delta=x+iy$ : $x^2-y^2=\\mathrm{Re}\\,\\Delta$, $2xy=\\mathrm{Im}\\,\\Delta$, $x^2+y^2=|\\Delta|$ ; le signe de $xy$ est celui de $\\mathrm{Im}\\,\\Delta$.", bilan: `\\delta=${texRacine(r.racineDelta)}\\ \\ (\\delta^2=\\Delta)`, saisie: { type: "texte", placeholder: "ex. 4+i" }, verifier: avec(verifRacineCarree(r.delta), "racine-carree"), solution: ecrireComplexe(r.racineDelta), indice: "Cherche $x$ et $y$ entiers : $x^2+y^2=|\\Delta|$ et $x^2-y^2=\\mathrm{Re}\\,\\Delta$.", comp: "racine-carree" },
    { titre: "Les solutions", consigne: "Donne les deux solutions $z=\\dfrac{-b\\pm\\delta}{2a}$, séparées par « ; ».", pourquoi: "Les deux solutions viennent des deux racines carrées $\\delta$ et $-\\delta$ de $\\Delta$.", bilan: `S=\\left\\{${liste(r.racines)}\\right\\}`, saisie: { type: "texte", placeholder: "ex. 1+i ; 2-i" }, verifier: avec(verifEnsemble(r.racines, "Calcule $\\dfrac{-b+\\delta}{2a}$ et $\\dfrac{-b-\\delta}{2a}$.", "Les deux solutions sont justes."), "second"), solution: ecrireListe(r.racines), indice: "Calcule d'abord $-b+\\delta$ et $-b-\\delta$, puis divise par $2a$.", comp: "second" },
  ];
  if (final === "viete") etapes.push({ titre: "Contrôle par la somme", consigne: "Quelle est la somme $z_1+z_2$ des solutions ? Elle doit valoir $-\\dfrac{b}{a}$.", pourquoi: "Relation de Viète du second degré : contrôle rapide du calcul.", bilan: `z_1+z_2=-\\dfrac ba=${texComplexe(somme)}`, saisie: { type: "texte", placeholder: "ex. 3+i" }, verifier: avec(verifComplexe(somme, "Additionne tes deux solutions, ou calcule $-b/a$."), "viete"), solution: ecrireComplexe(somme), indice: "$z_1+z_2=-b/a$.", comp: "viete" });
  else etapes.push({ titre: "Solutions conjuguées ?", consigne: "Les deux solutions sont-elles conjuguées l'une de l'autre ?", pourquoi: "Les coefficients sont réels et $\\Delta<0$ : les solutions non réelles vont par paires de conjuguées.", bilan: "z_2=\\overline{z_1}", saisie: OUI_NON, verifier: avec(verifChoix("oui", { oui: "Les coefficients sont réels : le conjugué d'une solution non réelle est solution.", non: "Les coefficients sont réels : le conjugué d'une solution non réelle est aussi solution, donc elles sont conjuguées." }), "conjuguees"), solution: "oui", indice: "Compare les parties imaginaires des deux solutions.", comp: "conjuguees" });
  return {
    type: "second", titre,
    enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(p)}=0$.`,
    methodes: "Méthodes : discriminant, racine carrée d'un complexe (méthode algébrique), formule des solutions, contrôle.",
    etapes, racines: r.racines, mult: r.multiplicites, apparait: 3,
  };
}

function pbCubique(titre: string, p: Poly, alpha: Cx): Probleme {
  const r = parcoursTroisiemeDegre(p, alpha);
  if (!r.ok) throw new Error(r.erreur);
  const al = texComplexe(alpha);
  const distincts = r.racines;
  const etapes: Et16[] = [
    { titre: "Vérifier la racine", consigne: `Calcule $P(${al})$.`, pourquoi: "On ne factorise jamais avec une racine non contrôlée.", bilan: `P(${al})=0`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: avec(verifComplexe(cx(0), "Remplace $z$ par la racine proposée dans chaque terme."), "verifier"), solution: "0", indice: "Calcule les puissances de $\\alpha$ une par une.", comp: "verifier" },
    { titre: "Factoriser", consigne: `Donne les coefficients du quotient $Q$ tel que $P(z)=(${texDiviseur(alpha)})Q(z)$, séparés par « ; ».`, pourquoi: "Identification des coefficients (ou division) : $A=a$, $B=b+\\alpha A$, $C=c+\\alpha B$.", bilan: `Q(z)=${texPolynome(r.quotient)}`, saisie: { type: "texte", placeholder: "ex. 1 ; -2 ; 5" }, verifier: avec(verifQuotient(p, alpha, "Factorisation trouvée."), "factoriser"), solution: ecrireListe(r.quotient), indice: "$B=b+\\alpha A$ puis $C=c+\\alpha B$.", comp: "factoriser" },
    { titre: "Le discriminant du quotient", consigne: "Calcule le discriminant $\\Delta=B^2-4AC$ du trinôme $Q$.", pourquoi: "Le trinôme $Q$ se résout comme au premier objectif.", bilan: `\\Delta=${texComplexe(r.delta)}`, saisie: { type: "texte", placeholder: "ex. -16" }, verifier: avec(verifComplexe(r.delta, "$\\Delta=B^2-4AC$ avec $A$, $B$, $C$ du quotient."), "disc"), solution: ecrireComplexe(r.delta), indice: "Utilise les coefficients du quotient trouvé.", comp: "disc" },
    { titre: "Toutes les solutions", consigne: "Donne toutes les solutions de $P(z)=0$, séparées par « ; » (n'oublie pas $\\alpha$).", pourquoi: "Les solutions sont $\\alpha$ et celles du trinôme, comptées avec leur multiplicité.", bilan: `S=\\left\\{${liste(distincts)}\\right\\}`, saisie: { type: "texte", placeholder: "ex. 3 ; 1+i ; 1-i" }, verifier: avec(verifEnsemble(distincts, "Réunis $\\alpha$ et les deux solutions du trinôme.", "Trois solutions, justes."), "troisieme"), solution: ecrireListe(distincts), indice: "Résous $Q(z)=0$ avec $\\delta$, puis ajoute $\\alpha$.", comp: "troisieme" },
  ];
  return {
    type: "cubique", titre,
    enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(p)}=0$, sachant que $${al}$ est solution.`,
    methodes: "Méthodes : vérification d'une racine, factorisation par identification, second degré, réunion des solutions.",
    etapes, racines: r.racines, mult: r.multiplicites, apparait: 4,
  };
}

function pbConstruction(titre: string, racinesTex: string, rs: Cx[], etapes: Et16[]): Probleme {
  const distincts = rs.filter((z, k, t) => t.findIndex((u) => modC(sub(u, z)) < 1e-9) === k);
  return {
    type: "construction", titre,
    enonce: `Construis le polynôme unitaire du troisième degré dont les racines sont ${racinesTex}. Étudie ensuite la nature de ses coefficients.`,
    methodes: "Méthodes : produit $(z-z_1)(z-z_2)(z-z_3)$, conjuguées et coefficients réels, multiplicités.",
    etapes, racines: distincts, mult: distincts.map((z) => rs.filter((u) => modC(sub(u, z)) < 1e-9).length), apparait: 0,
  };
}

const K1 = [cx(1, 2), cx(1, -2), reel(-3)];
const K1c = construireDepuisRacines(K1).coefs;
const K2 = [reel(2), reel(2), reel(-1)];
const K2c = construireDepuisRacines(K2).coefs;
const coefsTxt = (p: Poly) => ecrireListe([p[1], p[2], p[3]]);

const T1p = nettoyerPoly([cx(1), cx(0), cx(0), cx(-8)]);
const T2p = nettoyerPoly([cx(1), cx(0), cx(1), cx(10)]);

function pbTriangle(titre: string, p: Poly, alpha: Cx, enonce: string, nature: "equilateral" | "isocele", aire: number | null): Probleme {
  const r = parcoursTroisiemeDegre(p, alpha);
  if (!r.ok) throw new Error(r.erreur);
  const rs = r.racinesDeveloppees;
  const g = geometrieRacines(rs[0], rs[1], rs[2]);
  const etapes: Et16[] = [
    { titre: "Factoriser", consigne: `Donne les coefficients du quotient de $P$ par $${texDiviseur(alpha)}$, séparés par « ; ».`, pourquoi: "Racine connue : $P(z)=(z-\\alpha)Q(z)$.", bilan: `Q(z)=${texPolynome(r.quotient)}`, saisie: { type: "texte", placeholder: "ex. 3 ; -2 ; 7" }, verifier: avec(verifQuotient(p, alpha, "Quotient correct."), "factoriser"), solution: ecrireListe(r.quotient), indice: "Identification : $B=b+\\alpha A$, $C=c+\\alpha B$.", comp: "factoriser" },
    { titre: "Les trois solutions", consigne: "Donne les trois solutions, séparées par « ; » (tu peux écrire √3, par exemple -1+√3i).", pourquoi: "Résolution du trinôme $Q$ puis réunion avec $\\alpha$.", bilan: `S=\\left\\{${liste(r.racines)}\\right\\}`, saisie: { type: "texte", placeholder: "ex. 5 ; 1+2i ; 1-2i" }, verifier: avec(verifEnsemble(r.racines, "Résous $Q(z)=0$ avec le discriminant, puis ajoute $\\alpha$.", "Les trois solutions sont justes."), "troisieme"), solution: ecrireListe(r.racines), indice: "Le trinôme a un discriminant négatif.", comp: "troisieme" },
    {
      titre: "Nature du triangle", consigne: "Les trois solutions sont les sommets d'un triangle. Quelle est sa nature ?", pourquoi: "On compare les trois longueurs (distances entre affixes) : $|z_j-z_k|$.",
      bilan: nature === "equilateral" ? "|z_1-z_2|=|z_2-z_3|=|z_3-z_1|\\ :\\ \\text{équilatéral}" : "\\text{deux côtés égaux, pas trois : isocèle}",
      saisie: { type: "choix", options: [texte("equilateral", "Équilatéral"), texte("isocele", "Isocèle, non équilatéral"), texte("rectangle", "Rectangle"), texte("quelconque", "Quelconque")] },
      verifier: avec(verifChoix(nature, { equilateral: nature === "equilateral" ? "Les trois côtés sont égaux." : "Seuls deux côtés sont égaux.", isocele: nature === "isocele" ? "Deux côtés égaux, le troisième différent." : "Les trois côtés sont égaux : c'est mieux qu'isocèle.", rectangle: "Aucun angle droit : vérifie avec Pythagore.", quelconque: "Deux côtés au moins sont égaux." }), "geometrie"),
      solution: nature, indice: "Calcule les distances $|z_1-z_2|$, $|z_2-z_3|$, $|z_3-z_1|$.", comp: "geometrie",
    },
    { titre: "Le centre de gravité", consigne: "Donne l'affixe du centre de gravité $G=\\dfrac{z_1+z_2+z_3}{3}$.", pourquoi: "Le centre de gravité a pour affixe la moyenne des affixes des sommets.", bilan: `G=\\dfrac{z_1+z_2+z_3}{3}=${texComplexe(g.centre)}`, saisie: { type: "texte", placeholder: "ex. 0" }, verifier: avec(verifComplexe(g.centre, "Additionne les trois affixes (les parties imaginaires s'annulent ?) puis divise par 3."), "geometrie"), solution: ecrireComplexe(g.centre), indice: "Additionne les trois solutions.", comp: "geometrie" },
  ];
  if (aire !== null) etapes.push({ titre: "L'aire du triangle", consigne: "Calcule l'aire du triangle (base et hauteur).", pourquoi: "Aire $=\\dfrac12\\times$ base $\\times$ hauteur.", bilan: `\\mathcal A=${aire}`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: avec(verifReel(aire, "Base : distance entre les deux solutions conjuguées ; hauteur : distance du troisième point à cette base."), "geometrie"), solution: String(aire), indice: "Les deux solutions conjuguées forment une base verticale.", comp: "geometrie" });
  return { type: "triangle", titre, enonce, methodes: "Méthodes : factorisation, second degré, placement des solutions, distances, centre de gravité.", etapes, racines: r.racines, mult: r.multiplicites, apparait: 2, triangle: true };
}

const NATURES_M1: Saisie = { type: "choix", options: [texte("reelles", "Deux solutions réelles distinctes"), texte("conj", "Deux solutions non réelles conjuguées"), texte("double", "Une solution double")] };

export const PROBLEMES: Probleme[] = [
  pbSecond("Équation à coefficients complexes", cx(1), cx(-3, -1), cx(4, 3), "viete"),
  pbSecond("Coefficients réels, Δ négatif", cx(2), cx(6), cx(5), "conj"),
  pbCubique("Une réelle et deux conjuguées", nettoyerPoly(polynomeDepuisRacines([cx(4), cx(2, 1), cx(2, -1)])), cx(4)),
  pbCubique("Coefficients complexes", nettoyerPoly(polynomeDepuisRacines([cx(2), cx(0, 1), cx(1, 1)])), cx(2)),
  pbConstruction("Une paire conjuguée et une réelle", "$1+2i$, $1-2i$ et $-3$", K1, [
    { titre: "Coefficients réels ?", consigne: "Les coefficients de ce polynôme seront-ils tous réels ?", pourquoi: "Les racines non réelles $1+2i$ et $1-2i$ sont conjuguées : la symétrie est respectée.", bilan: "\\text{coefficients réels}", saisie: OUI_NON, verifier: avec(verifChoix("oui", { oui: "Les racines non réelles vont par paires de conjuguées.", non: "$1+2i$ et $1-2i$ sont conjuguées : le produit est à coefficients réels." }), "conjuguees"), solution: "oui", indice: "Regarde si chaque racine non réelle a son conjugué dans la liste.", comp: "conjuguees" },
    { titre: "Développer le produit", consigne: "Donne $b$, $c$, $d$ dans $z^3+bz^2+cz+d$, séparés par « ; ».", pourquoi: "On développe $(z-z_1)(z-z_2)(z-z_3)$ ; $(z-(1+2i))(z-(1-2i))=z^2-2z+5$ d'abord.", bilan: `P(z)=${texPolynome(K1c)}`, saisie: { type: "texte", placeholder: "ex. 2 ; 5 ; -4" }, verifier: avec(verifCoefficients([K1c[1], K1c[2], K1c[3]], "Développe d'abord le produit des deux racines conjuguées.", "Polynôme construit."), "construire"), solution: coefsTxt(K1c), indice: "$(z-(1+2i))(z-(1-2i))=z^2-2z+5$, puis multiplie par $z+3$.", comp: "construire" },
    { titre: "Briser la symétrie", consigne: "On remplace $1-2i$ par $2-i$. Les coefficients sont-ils encore tous réels ?", pourquoi: "Sans le conjugué $1-2i$, la symétrie par rapport à l'axe réel est brisée.", bilan: "\\text{coefficients non tous réels}", saisie: OUI_NON, verifier: avec(verifChoix("non", { oui: "Le conjugué de $1+2i$ n'est plus racine.", non: "Le conjugué de $1+2i$ n'est plus racine : les coefficients ne sont plus tous réels." }), "conjuguees"), solution: "non", indice: "Le conjugué de $1+2i$ est-il encore racine ?", comp: "conjuguees" },
  ]),
  pbConstruction("Une racine double", "$2$ (double) et $-1$", K2, [
    { titre: "Multiplicité", consigne: "Dans le produit $(z-2)^2(z+1)$, quelle est la multiplicité de la racine $2$ ?", pourquoi: "Le facteur $z-2$ apparaît deux fois.", bilan: "m(2)=2", saisie: { type: "texte", placeholder: "un entier" }, verifier: avec((s) => (s.trim() === "2" ? bravo("$2$ est racine double.") : rate("Compte combien de fois le facteur $z-2$ apparaît.")), "multiplicite"), solution: "2", indice: "Écris le produit sans le développer.", comp: "multiplicite" },
    { titre: "Développer", consigne: "Donne $b$, $c$, $d$ dans $z^3+bz^2+cz+d$, séparés par « ; ».", pourquoi: "$(z-2)^2=z^2-4z+4$, puis on multiplie par $z+1$.", bilan: `P(z)=${texPolynome(K2c)}`, saisie: { type: "texte", placeholder: "ex. 6 ; -1 ; 8" }, verifier: avec(verifCoefficients([K2c[1], K2c[2], K2c[3]], "Développe $(z-2)^2$ puis multiplie par $(z+1)$.", "Polynôme construit."), "construire"), solution: coefsTxt(K2c), indice: "$(z^2-4z+4)(z+1)$.", comp: "construire" },
    { titre: "Contrôle", consigne: "Que vaut $P(2)$ pour le polynôme obtenu ?", pourquoi: "Une racine annule le polynôme.", bilan: "P(2)=0", saisie: { type: "texte", placeholder: "un nombre" }, verifier: avec(verifReel(0, "Remplace $z$ par $2$ dans $z^3-3z^2+4$."), "verifier"), solution: "0", indice: "$8-12+4$.", comp: "verifier" },
  ]),
  {
    type: "parametre", titre: "P_m(z) = z² − 2mz + 4",
    enonce: "Pour chaque réel $m$, on considère $P_m(z)=z^2-2mz+4$. Étudie la nature des solutions selon $m$ (déplace le curseur $m$ et observe le plan).",
    methodes: "Méthodes : discriminant en fonction de $m$, racine double, conjuguées.",
    etapes: [
      { titre: "Discriminant pour m = 3", consigne: "Calcule le discriminant de $P_m$ pour $m=3$.", pourquoi: "$\\Delta=(2m)^2-4\\times4=4m^2-16$.", bilan: "\\Delta=4m^2-16=20", saisie: { type: "texte", placeholder: "un nombre" }, verifier: avec(verifReel(20, "$\\Delta=b^2-4ac$ avec $b=-2m$, $a=1$, $c=4$."), "disc"), solution: "20", indice: "$b=-6$, $c=4$.", comp: "disc" },
      { titre: "Racine double", consigne: "Pour quelles valeurs de $m$ la solution est-elle double ? (séparées par « ; »)", pourquoi: "Racine double $\\iff\\Delta=0\\iff 4m^2=16$.", bilan: "\\Delta=0\\iff m=-2\\text{ ou }m=2", saisie: { type: "texte", placeholder: "ex. -1 ; 1" }, verifier: avec(verifEnsemble([reel(-2), reel(2)], "Résous $4m^2-16=0$.", "Deux valeurs : $m=-2$ et $m=2$."), "multiplicite"), solution: "-2 ; 2", indice: "$m^2=4$ a deux solutions.", comp: "multiplicite" },
      { titre: "Solutions pour m = 0", consigne: "Pour $m=0$, résous $z^2+4=0$ (solutions séparées par « ; »).", pourquoi: "$\\Delta=-16$, $\\delta=4i$.", bilan: "S=\\{2i;\\ -2i\\}", saisie: { type: "texte", placeholder: "ex. 3i ; -3i" }, verifier: avec(verifEnsemble([cx(0, 2), cx(0, -2)], "$z^2=-4$ : cherche $z=iy$.", "Solutions : $2i$ et $-2i$."), "second"), solution: "2i ; -2i", indice: "$z^2=-4$.", comp: "second" },
      { titre: "Nature pour |m| < 2", consigne: "Pour $|m|<2$, les solutions sont :", pourquoi: "$\\Delta=4(m^2-4)<0$ et les coefficients sont réels.", bilan: "|m|<2\\Rightarrow\\Delta<0\\Rightarrow z_2=\\overline{z_1}", saisie: NATURES_M1, verifier: avec(verifChoix("conj", { reelles: "Pour $|m|<2$, $\\Delta<0$ : pas de solution réelle.", conj: "$\\Delta<0$ et coefficients réels : deux solutions conjuguées.", double: "La solution double correspond à $\\Delta=0$, soit $m=\\pm2$ seulement." }), "conjuguees"), solution: "conj", indice: "Signe de $\\Delta=4(m^2-4)$ quand $m^2<4$.", comp: "parametre" },
    ],
    apparait: 0, param: { fam: 2, min: -4, max: 4, pas: 0.5, defaut: 1 },
  },
  {
    type: "parametre", titre: "P_m(z) = (z − 2)(z² − 2mz + 1)",
    enonce: "Pour chaque réel $m$, $P_m(z)=(z-2)(z^2-2mz+1)$ : la racine $2$ est connue pour tout $m$. Étudie les solutions selon $m$ (curseur $m$).",
    methodes: "Méthodes : racine connue, discriminant du trinôme, multiplicité.",
    etapes: [
      { titre: "Trinôme à racine double", consigne: "Pour quelles valeurs de $m$ le trinôme $z^2-2mz+1$ a-t-il une racine double ? (séparées par « ; »)", pourquoi: "$\\Delta=4m^2-4=0\\iff m=\\pm1$.", bilan: "m=-1\\ \\text{ou}\\ m=1", saisie: { type: "texte", placeholder: "ex. -2 ; 2" }, verifier: avec(verifEnsemble([reel(-1), reel(1)], "Résous $4m^2-4=0$.", "$m=-1$ ou $m=1$."), "disc"), solution: "-1 ; 1", indice: "$m^2=1$.", comp: "parametre" },
      { titre: "Une racine double de P", consigne: "Pour $m=\\dfrac54$, $P_m$ a une racine double. Laquelle ?", pourquoi: "Le trinôme devient $z^2-\\frac52z+1=(z-2)\\left(z-\\frac12\\right)$ : la racine $2$ apparaît deux fois.", bilan: "z=2\\ (\\text{double}),\\ z=\\dfrac12", saisie: { type: "texte", placeholder: "un nombre" }, verifier: avec(verifComplexe(cx(2), "Factorise le trinôme et compare avec la racine connue $2$.", "La racine double est $2$."), "multiplicite"), solution: "2", indice: "Remplace $z$ par $2$ dans le trinôme : $4-5+1$.", comp: "multiplicite" },
      { titre: "Solutions pour m = 0", consigne: "Pour $m=0$, donne les trois solutions (séparées par « ; »).", pourquoi: "Le trinôme $z^2+1$ a pour solutions $\\pm i$.", bilan: "S=\\{2;\\ i;\\ -i\\}", saisie: { type: "texte", placeholder: "ex. 2 ; i ; -i" }, verifier: avec(verifEnsemble([reel(2), cx(0, 1), cx(0, -1)], "$z^2+1=0$ donne $z=\\pm i$ ; n'oublie pas $2$.", "Trois solutions."), "troisieme"), solution: "2 ; i ; -i", indice: "Réunis $2$ et les solutions de $z^2+1=0$.", comp: "troisieme" },
    ],
    apparait: 0, param: { fam: 3, min: -3, max: 3, pas: 0.25, defaut: 0.5 },
  },
  pbTriangle("z³ = 8 : un triangle équilatéral", T1p, reel(2), "Les solutions de $z^3-8=0$ sont les sommets d'un triangle. Sachant que $2$ est solution, étudie ce triangle.", "equilateral", null),
  pbTriangle("Un triangle isocèle", T2p, reel(-2), "Les solutions de $z^3+z+10=0$ sont les sommets d'un triangle. Sachant que $-2$ est solution, étudie ce triangle.", "isocele", 6),
];
const premier = (t: TypeP) => PROBLEMES.findIndex((p) => p.type === t);

// --- État -------------------------------------------------------------------------------------------------------------

interface P {
  pb: number;
  etape: number;
  saisie: string;
  retour: { ok: boolean; texte: string } | null;
  indice: boolean;
  m: number;
}
const etat = (pb: number, extra: Partial<P> = {}): P => ({ pb, etape: 0, saisie: "", retour: null, indice: false, m: PROBLEMES[pb].param?.defaut ?? 0, ...extra });

/** Plan : racines groupées (z₁ orange, z₂ violet, z₃ turquoise) avec leurs multiplicités. */
function planDe(racines: Cx[], mult: number[]): RacinePlan[] {
  const couleurs = [COUL16.r1, COUL16.r2, COUL16.r3];
  let k = 0;
  return racines.map((z, i) => {
    const noms = Array.from({ length: mult[i] }, (_, j) => `z${indice(k + j + 1)}`);
    const nom = noms.join(" = ");
    const res: RacinePlan = { id: `r${i}`, nom, z, couleur: couleurs[Math.min(k, 2)], etiquette: etiquetteCoord(nom, z), multiplicite: mult[i] };
    k += mult[i];
    return res;
  });
}
function racinesCourantes(pb: Probleme, m: number): { racines: Cx[]; mult: number[] } | null {
  if (!pb.param) return pb.racines && pb.mult ? { racines: pb.racines, mult: pb.mult } : null;
  const e = pb.param.fam === 2 ? etudierFamille2(m) : etudierFamille3(m);
  return e ? { racines: e.racines, mult: e.multiplicites } : null;
}
const LIB_NATURE = { "deux-reelles": "deux solutions réelles distinctes", double: "une solution double", conjuguees: "deux solutions non réelles conjuguées" } as const;

// --- Vue -----------------------------------------------------------------------------------------------------------------

function Vue({ p, etape }: PropsVue<P>) {
  const pb = PROBLEMES[p.pb] ?? PROBLEMES[0];
  const n = pb.etapes.length;
  const k = etape === null ? p.etape : Math.min(n, Math.max(0, etape - 1));
  const cour = useMemo(() => racinesCourantes(pb, p.m), [pb, p.m]);
  const visible = !!cour && (pb.param ? true : k >= pb.apparait);
  const plan = cour && visible ? planDe(cour.racines, cour.mult) : [];
  const fam = pb.param ? (pb.param.fam === 2 ? etudierFamille2(p.m) : etudierFamille3(p.m)) : null;
  const polyM: Poly | null = pb.param ? (pb.param.fam === 2 ? polynomeFamille2(p.m) : polynomeFamille3(p.m)) : null;
  const sommets = pb.triangle && cour && k >= pb.apparait ? cour.racines.flatMap((z, i) => Array.from({ length: cour.mult[i] }, () => z)) : null;
  const geo = sommets && sommets.length === 3 ? geometrieRacines(sommets[0], sommets[1], sommets[2]) : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-fh-sable bg-white p-3">
        <p className="m-0 text-xs font-bold text-fh-ardoise/70">{TYPES.find((t) => t.id === pb.type)?.libelle} · {pb.titre}</p>
        <Mixte t={pb.enonce} className="text-sm text-fh-ardoise" />
        <p className="m-0 text-xs text-fh-ardoise/70"><Mixte t={pb.methodes} className="inline" /></p>
      </div>
      {pb.param && polyM && (
        <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-sky-200 bg-sky-50 p-3">
          <Tex expr={`m=${String(Number(p.m.toFixed(2))).replace(".", "{,}")}\\qquad P_m(z)=${texPolynome(polyM)}`} bloc />
          {fam ? (
            <p className="m-0 text-sm font-semibold text-fh-bleu">
              Pour ce <Tex expr="m" /> : {pb.param.fam === 2 ? LIB_NATURE[fam.nature] : fam.classement ? `${fam.classement.type === "double-simple" ? "une racine double et une racine simple" : fam.classement.type === "triple" ? "une racine triple" : fam.classement.type === "trois-reelles" ? "trois racines réelles distinctes" : "une racine réelle et deux racines non réelles conjuguées"}` : ""}.
            </p>
          ) : <p className="m-0 text-sm text-rose-900">Valeur de <Tex expr="m" /> non traitée.</p>}
        </div>
      )}
      {k > 0 && (
        <ol aria-label="Étapes réussies" className="m-0 flex list-none flex-col gap-1.5 p-0">
          {pb.etapes.slice(0, k).map((e, i) => (
            <li key={i} className="min-w-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
              <p className="m-0 text-xs font-bold text-emerald-900"><span aria-hidden="true">✓ </span>Étape {i + 1} · {e.titre}</p>
              <Tex expr={e.bilan} bloc />
            </li>
          ))}
        </ol>
      )}
      {plan.length > 0 ? (
        <PlanEquations
          titre="Les solutions dans le plan"
          etiquette="Plan complexe : solutions du problème"
          racines={plan}
          dessous={(o) =>
            sommets && sommets.length === 3 ? (
              <polygon points={sommets.map((z) => `${o.X(z.re)},${o.Y(z.im)}`).join(" ")} fill="#1f2ca2" fillOpacity={0.06} stroke="#1f2ca2" strokeWidth={1.5} strokeDasharray="5 4" />
            ) : null
          }
          dessus={(o) =>
            geo && geo.valide && k >= n ? (
              <g>
                <circle cx={o.X(geo.centre.re)} cy={o.Y(geo.centre.im)} r={5} fill="none" stroke={COUL16.ok} strokeWidth={2.5} />
                <text x={o.X(geo.centre.re) + 8} y={o.Y(geo.centre.im) - 8} fontSize={12} fontWeight={700} fill={COUL16.ok} stroke="#fff" strokeWidth={3} paintOrder="stroke">G ✓</text>
              </g>
            ) : null
          }
          legende={<p className="m-0 text-xs text-fh-ardoise">Orange : <Tex expr="z_1" />, violet : <Tex expr="z_2" />, turquoise : <Tex expr="z_3" />. {geo && geo.valide ? "Triangle pointillé : sommets = solutions." : ""}</p>}
        />
      ) : (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Le plan montrera les solutions dès que tu les auras trouvées.</p>
      )}
    </div>
  );
}

// --- Commandes ------------------------------------------------------------------------------------------------------------

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const pb = PROBLEMES[p.pb] ?? PROBLEMES[0];
  const n = pb.etapes.length;
  const e = p.etape < n ? pb.etapes[p.etape] : null;
  const memes = PROBLEMES.map((q, i) => ({ q, i })).filter((x) => x.q.type === pb.type);
  const verifier = () => {
    if (!e) return;
    if (p.saisie.trim() === "") return setP({ ...p, retour: { ok: false, texte: "Écris ou choisis d'abord ta réponse." } });
    const v = e.verifier(p.saisie);
    if (v.ok) setP({ ...p, etape: p.etape + 1, saisie: "", indice: false, retour: { ok: true, texte: v.message } });
    else setP({ ...p, retour: { ok: false, texte: v.message } });
  };
  const voir = () => {
    if (!e) return;
    marquer(e.comp);
    setP({ ...p, etape: p.etape + 1, saisie: "", indice: false, retour: { ok: true, texte: "Solution affichée dans le bilan de l'étape (la compétence est cochée : refais-la seul(e) plus tard)." } });
  };
  const bouton = (actif: boolean, libelle: string, f: () => void) => (
    <button key={libelle} type="button" aria-pressed={actif} onClick={f} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${actif ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>{libelle}</button>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Type de problème" className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-fh-ardoise/70">Type de problème :</span>
        {TYPES.map((t) => bouton(t.id === pb.type, t.court, () => setP(etat(premier(t.id)))))}
      </div>
      {memes.length > 1 && (
        <div role="group" aria-label="Problème" className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-fh-ardoise/70">Problème :</span>
          {memes.map((x, j) => bouton(x.i === p.pb, `${j + 1}`, () => setP(etat(x.i))))}
        </div>
      )}
      {pb.param && (
        <Curseur etiquette="Paramètre m" valeur={p.m} min={pb.param.min} max={pb.param.max} pas={pb.param.pas} decimales={2} onChange={(m) => setP({ ...p, m })} />
      )}
      <ol aria-label="Progression guidée" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {pb.etapes.map((s, i) => (
          <li key={i} aria-current={i === p.etape ? "step" : undefined} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${i < p.etape ? "border-emerald-400 bg-emerald-50 text-emerald-900" : i === p.etape ? "border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise/70"}`}>
            {i < p.etape ? "✓ " : ""}{i + 1}. {s.titre}
          </li>
        ))}
      </ol>
      {e ? (
        <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3">
          <p className="m-0 text-sm font-bold text-violet-900">Étape {p.etape + 1} sur {n} · {e.titre}</p>
          <Mixte t={e.consigne} className="text-sm text-fh-ardoise" />
          <ChampReponse saisie={e.saisie} valeur={p.saisie} onChange={(v) => setP({ ...p, saisie: v })} etiquette="Ta réponse à l'étape" />
          <div className="flex flex-wrap gap-2">
            <Bouton variante="plein" onClick={verifier}>Vérifier</Bouton>
            <Bouton onClick={() => setP({ ...p, indice: true })} disabled={p.indice}>Indice</Bouton>
            <Bouton onClick={voir}>Voir la solution de l&apos;étape</Bouton>
          </div>
          {p.indice && <p className="m-0 rounded-md bg-white px-2 py-1 text-sm text-fh-ardoise"><span className="font-bold">Indice : </span><Mixte t={e.indice} className="inline" /> <span className="text-xs text-fh-ardoise/70">(Pourquoi : <Mixte t={e.pourquoi} className="inline" />)</span></p>}
        </div>
      ) : (
        <p className="m-0 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900"><span aria-hidden="true">✓ </span>Problème terminé. Les compétences utilisées sont cochées dans le tableau de synthèse ; choisis un autre problème ou recommence celui-ci.</p>
      )}
      {p.retour && (p.retour.ok ? <Retour ok><Mixte t={p.retour.texte} className="inline" /></Retour> : <MessageVerdict v={{ ok: false, message: p.retour.texte }} />)}
      <div><Bouton onClick={() => setP(etat(p.pb, { m: p.m }))} disabled={p.etape === 0 && p.saisie === ""}>Recommencer ce problème</Bouton></div>
    </div>
  );
}

// --- Lecture : tableau de synthèse des compétences -----------------------------------------------------------------------

function Lecture({ p }: { p: P }) {
  const ok = useSession();
  const groupes = ["O1", "O2", "O1 et O2"] as const;
  const pb = PROBLEMES[p.pb] ?? PROBLEMES[0];
  const nbOk = COMPETENCES.filter((c) => ok.has(c.id)).length;
  return (
    <section aria-label="Tableau de synthèse des compétences" className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm font-bold text-fh-bleu">Ta session : {nbOk} compétence{nbOk > 1 ? "s" : ""} sur {COMPETENCES.length} · problème en cours : étape {Math.min(p.etape, pb.etapes.length)} sur {pb.etapes.length}</p>
      <div className="grid min-w-0 gap-2 sm:grid-cols-3">
        {groupes.map((g) => {
          const l = COMPETENCES.filter((c) => c.obj === g);
          return (
            <div key={g} className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3">
              <p className="m-0 text-xs font-extrabold text-fh-bleu">{g === "O1 et O2" ? "Synthèse O1 et O2" : g === "O1" ? "O1 · second degré dans ℂ" : "O2 · troisième degré, racine connue"} ({l.filter((c) => ok.has(c.id)).length}/{l.length})</p>
              <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-fh-ardoise">
                {l.map((c) => (
                  <li key={c.id} className="flex items-start gap-2">
                    <span aria-hidden="true" className={`font-bold ${ok.has(c.id) ? "text-emerald-700" : "text-fh-ardoise/50"}`}>{ok.has(c.id) ? "✓" : "○"}</span>
                    <span>{c.lib}<span className="sr-only"> : {ok.has(c.id) ? "réussie" : "pas encore réussie"}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div><Bouton onClick={reinitialiserSession}>Effacer le tableau de la session</Bouton></div>
    </section>
  );
}

// --- Étapes du mode Découvrir --------------------------------------------------------------------------------------------

function etapes(p: P): Etape[] {
  const pb = PROBLEMES[p.pb] ?? PROBLEMES[0];
  const res: Etape[] = [
    { que: "On lit le problème et on repère les méthodes à employer.", pourquoi: "Ici, l'énoncé n'est pas un exercice isolé : plusieurs méthodes du cours s'enchaînent.", obtient: pb.methodes },
  ];
  pb.etapes.forEach((e, i) => res.push({ que: `Étape ${i + 1} : ${e.titre}. ${e.consigne}`, pourquoi: e.pourquoi, obtient: `Résultat : $${e.bilan}$.`, tex: [e.bilan] }));
  res.push({ que: "On fait le bilan des compétences mobilisées.", pourquoi: "Chaque étape réussie valide une compétence des objectifs O1 (second degré) ou O2 (troisième degré avec racine connue).", obtient: `Compétences : ${Array.from(new Set(pb.etapes.map((e) => COMPETENCES.find((c) => c.id === e.comp)?.lib ?? ""))).join(" ; ")}.` });
  return res;
}

// --- Défis ----------------------------------------------------------------------------------------------------------------

const defis: DefiGen[] = [
  // 1. Construire un polynôme à partir de ses racines
  (g) => {
    const rng = generateur(g * 83 + 1);
    const r = choisir(rng, [-3, -2, -1, 1, 2, 3]);
    const u = entierEntre(rng, -2, 2);
    const v = choisir(rng, [1, 2, 3]);
    const c = construireDepuisRacines([cx(u, v), cx(u, -v), reel(r)]).coefs;
    return {
      niveau: 2,
      enonce: `Construis le polynôme unitaire $z^3+bz^2+cz+d$ dont les racines sont $${texComplexe(cx(u, v))}$, $${texComplexe(cx(u, -v))}$ et $${r}$. Donne $b$ ; $c$ ; $d$ (séparés par « ; »).`,
      saisie: { type: "texte", placeholder: "ex. 1 ; -2 ; 5" },
      verifier: avec(verifCoefficients([c[1], c[2], c[3]], "Développe d'abord $(z-z_1)(z-z_2)$ pour les deux racines conjuguées, puis multiplie par $z-r$.", "Polynôme construit."), "construire"),
      indices: ["$(z-(u+vi))(z-(u-vi))=z^2-2uz+u^2+v^2$.", "Multiplie ensuite par $(z-r)$."],
      correction: `$(z-z_1)(z-z_2)=z^2-(${2 * u})z+${u * u + v * v}$ (somme $${2 * u}$, produit $${u * u + v * v}$) ; on multiplie par $(z-(${r}))$ : $P(z)=${texPolynome(c)}$.`,
      solution: ecrireListe([c[1], c[2], c[3]]),
      fausse: ecrireListe([c[1], c[2], cx(c[3].re + 1, 0)]),
    };
  },
  // 2. Étude d'un paramètre
  (g) => {
    const rng = generateur(g * 89 + 3);
    const s = choisir(rng, [2, 3, 4, 5]);
    return {
      niveau: 3,
      enonce: `Soit $P_m(z)=z^2-2mz+${s * s}$ ($m$ réel). Pour quelles valeurs de $m$ l'équation $P_m(z)=0$ a-t-elle une solution double ? Donne-les séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. -1 ; 1" },
      verifier: avec(verifEnsemble([reel(-s), reel(s)], "Une solution double correspond à $\\Delta=0$ : écris $\\Delta$ en fonction de $m$ puis résous.", "Les deux valeurs de $m$ sont trouvées."), "parametre"),
      indices: ["$\\Delta=(-2m)^2-4\\times1\\times" + s * s + "$.", "Résous $4m^2=" + 4 * s * s + "$ : il y a deux solutions."],
      correction: `$\\Delta=4m^2-${4 * s * s}=4(m^2-${s * s})$. Elle est nulle pour $m^2=${s * s}$, soit $m=-${s}$ ou $m=${s}$ ; la solution double est alors $m$ lui-même.`,
      solution: `${-s} ; ${s}`,
      fausse: String(s),
    };
  },
  // 3. Géométrie des racines (côté du triangle équilatéral)
  (g) => {
    const rng = generateur(g * 97 + 5);
    const r = choisir(rng, [1, 2, 3]);
    const cote = r * Math.sqrt(3);
    return {
      niveau: 4,
      enonce: `Les trois solutions de $z^3=${r ** 3}$ sont les sommets d'un triangle équilatéral de centre $O$ ; $${r}$ est l'une d'elles. Calcule la longueur d'un côté (par exemple 2√3, ou une valeur décimale).`,
      saisie: { type: "texte", placeholder: "ex. 2√3" },
      verifier: avec(verifReel(cote, `Les solutions sont $${r}$ et $${r}\\times\\dfrac{-1\\pm i\\sqrt3}{2}$ : calcule la distance entre deux d'entre elles.`), "geometrie"),
      indices: ["Les solutions sont $r$, $rj$ et $rj^2$ avec $j=\\dfrac{-1+i\\sqrt3}{2}$.", "Calcule $|r-rj|=r|1-j|$."],
      correction: `Les solutions sont $${r}$ et $${r}\\times\\dfrac{-1\\pm i\\sqrt3}{2}$. La distance entre $${r}$ et $\\dfrac{${r}(-1+i\\sqrt3)}{2}$ vaut $${r}\\sqrt{\\dfrac94+\\dfrac34}=${r}\\sqrt3\\approx${Number(cote.toFixed(3)).toString().replace(".", "{,}")}$.`,
      solution: String(Number(cote.toFixed(6))),
      fausse: String(r),
    };
  },
  // 4. Second degré à coefficients complexes (résolution complète)
  (g) => {
    const rng = generateur(g * 101 + 7);
    const w1 = cx(entierEntre(rng, -2, 3), choisir(rng, [-2, -1, 1, 2]));
    let w2 = cx(entierEntre(rng, -2, 3), choisir(rng, [-2, -1, 0, 1]));
    if (modC(sub(w1, w2)) < 1e-9 || modC(sub(w1, cx(w2.re, -w2.im))) < 1e-9) w2 = cx(w2.re + 3, w2.im);
    const c = construireDepuisRacines([w1, w2]).coefs;
    return {
      niveau: 4,
      enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(c)}=0$. Donne les deux solutions séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 1+i ; 2-i" },
      verifier: avec(verifEnsemble([w1, w2], "Calcule $\\Delta$, une racine carrée $\\delta$, puis $\\dfrac{-b\\pm\\delta}{2a}$. Contrôle : somme $=-b$, produit $=c$.", "Les deux solutions sont justes."), "second"),
      indices: ["Calcule $\\Delta=b^2-4ac$ avec $i^2=-1$.", "Cherche $\\delta=x+iy$ entier tel que $\\delta^2=\\Delta$."],
      correction: `Les solutions sont $${texComplexe(w1)}$ et $${texComplexe(w2)}$ : leur somme vaut $${texComplexe(cx(w1.re + w2.re, w1.im + w2.im))}=-b$ et leur produit $${texComplexe(c[2])}=c$.`,
      solution: ecrireListe([w1, w2]),
      fausse: ecrireListe([w1]),
    };
  },
  // 5. Troisième degré avec coefficient dominant 2
  (g) => {
    const rng = generateur(g * 103 + 9);
    const a = choisir(rng, [-2, -1, 1, 2]);
    const u = entierEntre(rng, -2, 2);
    const v = choisir(rng, [1, 2]);
    const rs = [reel(a), cx(u, v), cx(u, -v)];
    const p = nettoyerPoly(polynomeDepuisRacines(rs, cx(2)));
    return {
      niveau: 5,
      enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(p)}=0$, sachant que $${a}$ est solution. Donne les trois solutions séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 1 ; 2+i ; 2-i" },
      verifier: avec(verifEnsemble(rs, "Vérifie la racine, factorise (le quotient commence par $2z^2$), résous le trinôme, puis réunis les trois solutions.", "Les trois solutions sont justes."), "troisieme"),
      indices: ["Le coefficient dominant est 2 : le quotient commence par $2z^2$.", "Le trinôme a un discriminant négatif."],
      correction: `$P(z)=2(${texDiviseur(reel(a))})(${texPolynome(polynomeDepuisRacines([rs[1], rs[2]]))})$. Le trinôme a pour solutions $${texComplexe(rs[1])}$ et $${texComplexe(rs[2])}$ (conjuguées, car les coefficients sont réels). Donc $S=\\{${a};\\ ${texComplexe(rs[1])};\\ ${texComplexe(rs[2])}\\}$.`,
      solution: ecrireListe(rs),
      fausse: ecrireListe([rs[1], rs[2]]),
    };
  },
];

// --- Spécification ----------------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "synthese",
  objectif: "Laboratoire de synthèse : choisis un type de problème (second degré complexe, troisième degré avec racine connue, construction de polynôme, étude d'un paramètre, triangle des racines), avance par étapes guidées et coche tes compétences O1 et O2. Les problèmes sont choisis et contrôlés : ce n'est pas un solveur général.",
  defaut: etat(0),
  exemples: [
    { libelle: "Second degré complexe", p: etat(premier("second")) },
    { libelle: "Troisième degré, racine connue", p: etat(premier("cubique")) },
    { libelle: "Construire un polynôme", p: etat(premier("construction")) },
    { libelle: "Étude d'un paramètre", p: etat(premier("parametre")) },
    { libelle: "Triangle des racines", p: etat(premier("triangle")) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Les deux objectifs du chapitre se combinent : résoudre un second degré dans $\\mathbb C$ (discriminant $\\Delta$, racine carrée $\\delta$, solutions $\\dfrac{-b\\pm\\delta}{2a}$) et résoudre un troisième degré dont on connaît une racine (vérifier, factoriser, résoudre le trinôme, réunir). Les solutions se placent dans le plan et leurs positions racontent quelque chose.",
    situation: "On résout $z^2-(3+i)z+4+3i=0$ : les coefficients sont complexes, donc $\\Delta$ est complexe et les solutions ne sont pas conjuguées.",
    observer: [
      "Chaque problème est découpé en étapes ; chaque étape réussie valide une compétence.",
      "Avec des coefficients complexes, $\\Delta$ n'est pas comparé à 0 par « > » ou « < » : on cherche $\\delta$ avec $\\delta^2=\\Delta$.",
      "Quand une racine est connue, le troisième degré se ramène au second.",
      "Dans les familles à paramètre, la nature des solutions change avec $m$ ; aux valeurs frontières apparaît une racine double.",
    ],
    conclusion: "Savoir résoudre, c'est enchaîner des méthodes sûres : discriminant et racine carrée, identification des coefficients, réunion des solutions avec leur multiplicité, puis contrôle. Le tableau de synthèse garde la trace de ce que tu as réussi pendant cette séance.",
  },
  guidees: [
    {
      titre: "Étudier un paramètre",
      objectif: "Relier la nature des solutions de $z^2-2mz+4=0$ à la valeur de $m$.",
      consigne: "Le curseur $m$ est actif : observe les solutions dans le plan quand $m$ varie de $-4$ à $4$.",
      preset: etat(premier("parametre")),
      manipulation: "Déplace le curseur $m$. Repère les valeurs où les deux points se rejoignent sur l'axe réel, et celles où ils quittent l'axe réel.",
      observation: "Pour quelles valeurs de $m$ les deux solutions se confondent-elles ?",
      question: { enonce: "Pour quelles valeurs de $m$ la solution est-elle double ? (séparées par « ; »)", saisie: { type: "texte", placeholder: "ex. -1 ; 1" }, verifier: verifEnsemble([reel(-2), reel(2)], "Résous $\\Delta=4m^2-16=0$.", "$m=-2$ et $m=2$."), solution: "-2 ; 2", fausse: "2" },
      explication: "$\\Delta=4m^2-16$ s'annule pour $m=\\pm2$ : les deux solutions se confondent ($z=m$). Pour $|m|<2$, $\\Delta<0$ : solutions conjuguées ; pour $|m|>2$, solutions réelles distinctes.",
      propriete: "\\Delta=0\\iff\\text{solution double}",
    },
    {
      titre: "Le triangle des racines",
      objectif: "Placer les trois solutions de $z^3=8$ et reconnaître le triangle qu'elles forment.",
      consigne: "Le problème « triangle » est choisi. Va jusqu'à l'étape de la nature du triangle.",
      preset: etat(premier("triangle")),
      manipulation: "Réponds aux deux premières étapes : le plan montre alors les trois solutions et le triangle pointillé.",
      observation: "Que remarques-tu sur les longueurs des côtés et sur la position du centre du triangle ?",
      question: { enonce: "Quel est le centre de gravité (affixe) du triangle formé par les solutions de $z^3=8$ ?", saisie: { type: "texte", placeholder: "ex. 0" }, verifier: verifComplexe(cx(0), "Additionne les trois solutions puis divise par 3."), solution: "0", fausse: "2" },
      explication: "$2+(-1+i\\sqrt3)+(-1-i\\sqrt3)=0$ : le centre de gravité est $O$. Le triangle est équilatéral, centré à l'origine.",
      propriete: "z_1+z_2+z_3=0\\ \\Rightarrow\\ G=O",
    },
    {
      titre: "Construire un polynôme",
      objectif: "Passer des racines aux coefficients et lire la symétrie des conjuguées.",
      consigne: "Le polynôme de racines $1+2i$, $1-2i$ et $-3$ est choisi.",
      preset: etat(premier("construction")),
      manipulation: "Réponds à la première étape (coefficients réels ?), puis développe le produit à l'étape suivante.",
      observation: "Pourquoi les coefficients sont-ils réels alors que deux racines ne le sont pas ?",
      question: { enonce: "Quel est le terme constant $d$ du polynôme unitaire de racines $1+2i$, $1-2i$ et $-3$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(15, "$d=-z_1z_2z_3$ ; calcule $(1+2i)(1-2i)=5$."), solution: "15", fausse: "-15" },
      explication: "$(z^2-2z+5)(z+3)=z^3+z^2-z+15$ : $d=15$. Les racines conjuguées donnent des coefficients réels.",
      propriete: "(z-z_1)(z-\\bar z_1)=z^2-2\\,\\mathrm{Re}(z_1)\\,z+|z_1|^2",
    },
  ],
  defis,
};

export default function E16(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
