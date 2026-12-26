/**
 * Lecture et vérification des réponses des défis et des questions guidées du laboratoire « Barycentre de n points ».
 * Lecture tolérante (virgule ou point décimal, fractions, signe moins typographique) ; comparaison EXACTE ; messages pédagogiques
 * en français ; aucune réponse n'est acceptée « à peu près » sauf pour les gestes de placement (voir `verifPlacement`).
 */

import type { Verdict } from "@/components/labo-moivre/lab12/types";
import { egal, lireQ, sub, abs, cmp, texQ, q, ascQ, type Q } from "./rationnel";
import { egalPt, type Pt } from "./moteur";

export const bravo = (m: string): Verdict => ({ ok: true, message: `Bravo ! ${m}` });
export const rate = (m: string): Verdict => ({ ok: false, message: m });

/** Réponse : un rationnel (« 3/4 », « −2 », « 0,5 »). `conseil` : phrase d'aide affichée en cas d'erreur (texte avec formules entre $). */
export function verifQ(attendu: Q, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireQ(s);
    if (!l.ok) return rate(l.erreur);
    if (egal(l.valeur, attendu)) return bravo(lisible || `$${texQ(attendu)}$.`);
    return rate(`Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

/** Lecture d'un point « (x ; y) », « x ; y » (séparateur « ; » obligatoire pour ne pas confondre avec la virgule décimale). */
export function lirePoint(texte: string): { ok: true; valeur: Pt } | { ok: false; erreur: string } {
  const t = texte.trim().replace(/^[A-Za-z]?\s*\(/, "(").replace(/^\(([\s\S]*)\)$/, "$1");
  const parts = t.split(";").map((x) => x.trim());
  if (t === "") return { ok: false, erreur: "Réponse vide. Écris les coordonnées sous la forme (x ; y)." };
  if (parts.length !== 2) return { ok: false, erreur: "Écris les deux coordonnées séparées par un point-virgule, par exemple (2 ; −1,5)." };
  const x = lireQ(parts[0]);
  if (!x.ok) return { ok: false, erreur: `Abscisse : ${x.erreur}` };
  const y = lireQ(parts[1]);
  if (!y.ok) return { ok: false, erreur: `Ordonnée : ${y.erreur}` };
  return { ok: true, valeur: { x: x.valeur, y: y.valeur } };
}

/** Réponse : un point (comparaison exacte des deux coordonnées). */
export function verifPoint(attendu: Pt, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lirePoint(s);
    if (!l.ok) return rate(l.erreur);
    if (egalPt(l.valeur, attendu)) return bravo(lisible || `$(${texQ(attendu.x)}\\,;\\,${texQ(attendu.y)})$.`);
    const ok1 = egal(l.valeur.x, attendu.x);
    const ok2 = egal(l.valeur.y, attendu.y);
    const quoi = ok1 ? "L'abscisse est juste, mais l'ordonnée est fausse." : ok2 ? "L'ordonnée est juste, mais l'abscisse est fausse." : "Les deux coordonnées sont à revoir.";
    return rate(`${quoi} ${conseil}`);
  };
}

/** Réponse : choix unique parmi des options (`explications` : message selon l'option choisie). */
export function verifChoix(bonne: string, explications: Record<string, string>): (s: string) => Verdict {
  return (s) => {
    if (s === bonne) return bravo(explications[bonne] ?? "Bonne réponse.");
    return rate(explications[s] ?? "Ce n'est pas la bonne réponse.");
  };
}

/** Réponse : une liste de rationnels séparés par « ; » dans un ordre imposé (par exemple des coefficients). */
export function verifListeQ(attendus: Q[], conseil: string): (s: string) => Verdict {
  return (s) => {
    const morceaux = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
    if (morceaux.length !== attendus.length) return rate(`Donne ${attendus.length} valeurs séparées par « ; ». ${conseil}`);
    for (let i = 0; i < attendus.length; i++) {
      const l = lireQ(morceaux[i]);
      if (!l.ok) return rate(`Valeur ${i + 1} : ${l.erreur}`);
      if (!egal(l.valeur, attendus[i])) return rate(`La valeur ${i + 1} n'est pas la bonne. ${conseil}`);
    }
    return bravo(`${attendus.map((a) => `$${texQ(a)}$`).join(" ; ")}.`);
  };
}

/** Réponse : une liste de rationnels, dans n'importe quel ordre (ensemble de valeurs). */
export function verifEnsembleQ(attendus: Q[], conseil: string): (s: string) => Verdict {
  return (s) => {
    const morceaux = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
    const lus: Q[] = [];
    for (const m of morceaux) {
      const l = lireQ(m);
      if (!l.ok) return rate(l.erreur);
      lus.push(l.valeur);
    }
    const reste = [...attendus];
    for (const v of lus) {
      const i = reste.findIndex((a) => egal(a, v));
      if (i < 0) return rate(`Il y a une valeur qui ne convient pas. ${conseil}`);
      reste.splice(i, 1);
    }
    if (reste.length > 0) return rate(`Il manque ${reste.length} valeur${reste.length > 1 ? "s" : ""}. ${conseil}`);
    return bravo(`${attendus.map((a) => `$${texQ(a)}$`).join(" ; ")}.`);
  };
}

/**
 * Vérification d'un geste de placement (défis « place le point ») : la position est ramenée à la grille du déplacement,
 * puis comparée à la cible avec une tolérance explicite en unités (jamais sur un calcul exact).
 */
export function verifPlacement(cible: Pt, tolerance: Q = q(1, 4)): (p: Pt) => Verdict {
  return (p) => {
    const dx = abs(sub(p.x, cible.x));
    const dy = abs(sub(p.y, cible.y));
    if (cmp(dx, tolerance) <= 0 && cmp(dy, tolerance) <= 0) return bravo("Le point est bien placé.");
    return rate("Le point n'est pas au bon endroit : relis les coordonnées demandées et replace-le.");
  };
}

/** Écriture ASCII d'un point « (x ; y) » pour une solution de référence. */
export const ascPt = (p: Pt): string => `(${ascQ(p.x)} ; ${ascQ(p.y)})`;
