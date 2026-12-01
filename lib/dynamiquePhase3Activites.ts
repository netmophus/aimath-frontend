/**
 * Activités guidées de la phase 3 : Sphère (4) et Travail et énergie cinétique (6). Chaque activité fixe des réglages, demande
 * de manipuler, d'observer, puis de conclure. Les réponses attendues sont CALCULÉES par les moteurs
 * (`dynamiqueSphereApp.ts`, `dynamiqueEnergie.ts`) à partir des réglages : aucune valeur codée en dur.
 */
import { fr } from "@/lib/cinematique";
import type { Question } from "@/lib/dynamiqueExercices";
import type { Activite } from "@/lib/dynamiqueSolideActivites";
import { bilanSphere, angleSeparation, reactionInitialeSphere, simulerSphere, type ParamsSphere } from "@/lib/dynamiqueSphereApp";
import {
  CIRCULAIRE_DEFAUT,
  HORIZONTAL_DEFAUT,
  INCLINE_ENERGIE_DEFAUT,
  analyserEnergie,
  etatEnergie,
  modeleCirculaire,
  modeleHorizontal,
  modeleIncline,
  type ParamsCirculaire,
  type ParamsHorizontal,
  type ParamsInclineE,
} from "@/lib/dynamiqueEnergie";

const nombre = (id: string, enonce: string, unite: string, attendu: number, explication: string, tol = 0.02): Question => ({ id, type: "nombre", enonce, unite, attendu, tol, explication });
const choix = (id: string, enonce: string, options: string[], attendu: number, explication: string): Question => ({ id, type: "choix", enonce, options, attendu, explication });

// ===========================================================================================================================
// Sphère
// ===========================================================================================================================

export function activitesSphere(): Array<Activite<ParamsSphere>> {
  const r1: Partial<ParamsSphere> = { m: 1, R: 2, g: 10, theta0: 5, v0: 1 };
  const p1 = { m: 1, R: 2, g: 10, theta0: 5, v0: 1 } as ParamsSphere;
  const tr1 = simulerSphere(p1);
  const b0 = bilanSphere(p1, tr1, 0);
  const bm = bilanSphere(p1, tr1, tr1.tD * 0.6);
  const r2: Partial<ParamsSphere> = { m: 1, R: 2, g: 10, theta0: 0.5, v0: 0 };
  const p2 = { m: 1, R: 2, g: 10, theta0: 0.5, v0: 0 } as ParamsSphere;
  const r3: Partial<ParamsSphere> = { m: 1, R: 2, g: 10, theta0: 5, v0: 1 };
  const ang3 = angleSeparation(p1)!;
  const ang3b = angleSeparation({ ...p1, m: 4 })!;
  const r4: Partial<ParamsSphere> = { m: 1, R: 2, g: 10, theta0: 5, v0: 3 };
  const p4 = { m: 1, R: 2, g: 10, theta0: 5, v0: 3 } as ParamsSphere;
  const p4b = { m: 1, R: 4, g: 10, theta0: 5, v0: 1 } as ParamsSphere;
  return [
    {
      id: "sph-reaction",
      titre: "La réaction normale diminue",
      objectif: "Observer que la réaction normale diminue au fil de la descente jusqu'à s'annuler.",
      consigne: "Lance l'expérience (m = 1 kg, R = 2 m, θ₀ = 5°, v₀ = 1 m/s) et suis la réaction normale sur son graphique.",
      conclusion: "N = m g cos θ − m v²/R : cos θ diminue et v augmente, donc N décroît. Elle s'annule à la séparation ; ensuite le poids est la seule force.",
      reglages: r1,
      observer: "la réaction normale R_N, au départ puis juste avant la séparation",
      questions: [
        nombre("sph1-a", "Quelle est la réaction normale au départ (θ₀ = 5°, v₀ = 1 m/s) ?", "N", b0.N, `N = m g cos θ₀ − m v₀²/R = 10 × cos 5° − 1 × 1²/2 = ${fr(b0.N, 2)} N.`),
        nombre("sph1-b", "Quelle est la réaction normale au point où θ vaut environ 60 % du temps de contact ?", "N", bm.N, `N = m g cos θ − m v²/R avec v² = v₀² + 2 g R (cos θ₀ − cos θ) : ${fr(bm.N, 2)} N, plus faible qu'au départ.`, 0.05),
        choix("sph1-c", "Après la séparation, la réaction normale vaut…", ["zéro, et le poids est la seule force", "une valeur négative", "la même valeur qu'avant"], 0, "Une surface ne peut que pousser : N ≥ 0. Après la séparation N = 0 et le solide est un projectile."),
      ],
    },
    {
      id: "sph-angle",
      titre: "Retrouver l'angle théorique de séparation",
      objectif: "Retrouver cos θ_d = 2/3 pour un départ du sommet avec une vitesse initiale presque nulle.",
      consigne: "Charge « Départ du sommet » (θ₀ = 0,5°, v₀ = 0 : une très petite perturbation) puis relève l'angle de séparation calculé.",
      conclusion: "N = 0 et la conservation de l'énergie donnent cos θ_d = 2 cos θ₀ / 3 + v₀² / (3 g R). Pour θ₀ → 0 et v₀ → 0 : cos θ_d = 2/3, θ_d ≈ 48,19°. Ce n'est pas une constante universelle : elle dépend de θ₀ et v₀.",
      reglages: r2,
      observer: "l'angle de séparation θ_d",
      questions: [
        nombre("sph2-a", "Quel angle de séparation le simulateur donne-t-il ?", "°", angleSeparation(p2)!, `cos θ_d = 2 cos 0,5° / 3 ≈ 0,6666 donc θ_d ≈ ${fr(angleSeparation(p2)!, 2)}°, très proche de 48,19°.`, 0.01),
        choix("sph2-b", "Un solide exactement immobile au sommet idéal…", ["reste en équilibre (instable) : il faut une petite perturbation", "tombe immédiatement", "décolle tout de suite"], 0, "Au sommet idéal la composante tangentielle g sin θ est nulle : équilibre instable. La moindre perturbation déclenche le mouvement."),
      ],
    },
    {
      id: "sph-masse",
      titre: "Influence de la masse",
      objectif: "Constater que la masse n'influence ni la vitesse ni l'angle de séparation.",
      consigne: "Garde R = 2 m, θ₀ = 5°, v₀ = 1 m/s et g = 10 m/s² ; compare m = 1 kg et m = 4 kg (seule la masse change).",
      conclusion: "m disparaît de v² = v₀² + 2 g R (cos θ₀ − cos θ) et de la condition N = 0 : l'angle de séparation ne dépend pas de la masse. En revanche N est proportionnelle à m.",
      reglages: r3,
      observer: "l'angle de séparation et la valeur de la réaction normale initiale pour m = 1 kg puis m = 4 kg",
      questions: [
        nombre("sph3-a", "Quel est l'angle de séparation pour m = 1 kg ?", "°", ang3, `θ_d = ${fr(ang3, 2)}°.`, 0.01),
        nombre("sph3-b", "Quel est l'angle de séparation pour m = 4 kg (mêmes R, θ₀, v₀, g) ?", "°", ang3b, "Identique : la masse n'intervient pas dans la condition de séparation.", 0.01),
        nombre("sph3-c", "Quelle est la réaction normale initiale pour m = 4 kg ?", "N", reactionInitialeSphere({ ...p1, m: 4 }), "N = m (g cos θ₀ − v₀²/R) est proportionnelle à m : 4 fois celle de m = 1 kg."),
      ],
    },
    {
      id: "sph-vitesse-rayon",
      titre: "Influence de la vitesse initiale et du rayon",
      objectif: "Comparer l'effet de v₀ et de R sur l'angle de séparation, en ne changeant qu'une grandeur à la fois.",
      consigne: "Partie A : garde m = 1 kg, R = 2 m, θ₀ = 5° et compare v₀ = 1 m/s puis v₀ = 3 m/s. Partie B : garde v₀ = 1 m/s et compare R = 2 m puis R = 4 m.",
      conclusion: "cos θ_d = 2 cos θ₀ / 3 + v₀² / (3 g R) : une vitesse initiale plus grande rapproche la séparation du sommet (θ_d plus petit) ; un rayon plus grand diminue le terme v₀²/(3 g R) et éloigne la séparation du sommet (θ_d plus grand).",
      reglages: r4,
      observer: "l'angle de séparation dans chaque comparaison",
      questions: [
        nombre("sph4-a", "Angle de séparation pour v₀ = 3 m/s (m = 1 kg, R = 2 m, θ₀ = 5°) ?", "°", angleSeparation(p4)!, `cos θ_d = 2 cos 5° / 3 + 9 / 60 = ${fr(Math.cos((angleSeparation(p4)! * Math.PI) / 180), 4)} donc θ_d = ${fr(angleSeparation(p4)!, 2)}°.`, 0.01),
        nombre("sph4-b", "Angle de séparation pour R = 4 m (v₀ = 1 m/s, θ₀ = 5°) ?", "°", angleSeparation(p4b)!, `θ_d = ${fr(angleSeparation(p4b)!, 2)}° : plus grand qu'avec R = 2 m (${fr(ang3, 2)}°).`, 0.01),
        choix("sph4-c", "Une vitesse initiale plus grande fait quitter la sphère…", ["plus tôt (θ_d plus petit)", "plus tard (θ_d plus grand)", "au même angle"], 0, "Le terme v₀² / (3 g R) augmente cos θ_d, donc diminue θ_d."),
      ],
    },
  ];
}

// ===========================================================================================================================
// Travail et énergie cinétique
// ===========================================================================================================================

/** Réglages à plat : `conf` désigne la configuration (0 horizontal, 1 incliné, 2 circulaire) ; les autres clés sont celles des paramètres. */
export interface ReglagesEnergie {
  conf: number;
  m: number;
  g: number;
  v0: number;
  mus: number;
  muk: number;
  /** horizontal */
  F: number;
  beta: number;
  d: number;
  /** incliné */
  alpha: number;
  L: number;
  x0: number;
  Fplan: number;
  /** circulaire */
  R: number;
  v: number;
}

export const CONF_HORIZONTAL = 0;
export const CONF_INCLINE = 1;
export const CONF_CIRCULAIRE = 2;

const bilanH = (r: Partial<ParamsHorizontal>) => {
  const m = modeleHorizontal({ ...HORIZONTAL_DEFAUT, ...r });
  return etatEnergie(analyserEnergie(m), m.tFin);
};
const bilanI = (r: Partial<ParamsInclineE>) => {
  const m = modeleIncline({ ...INCLINE_ENERGIE_DEFAUT, ...r });
  return etatEnergie(analyserEnergie(m), m.tFin);
};
const bilanC = (r: Partial<ParamsCirculaire>) => {
  const m = modeleCirculaire({ ...CIRCULAIRE_DEFAUT, ...r });
  return etatEnergie(analyserEnergie(m), m.tFin);
};

export function activitesEnergie(): Array<Activite<ReglagesEnergie>> {
  const rMoteur: Partial<ParamsHorizontal> = { m: 2, v0: 0, F: 6, beta: 0, mus: 0, muk: 0, g: 10, d: 4 };
  const eMoteur = bilanH(rMoteur);
  const rResistant: Partial<ParamsHorizontal> = { m: 2, v0: 4, F: 0, beta: 0, mus: 0.5, muk: 0.4, g: 10, d: 20 };
  const eResistant = bilanH(rResistant);
  const rCirc: Partial<ParamsCirculaire> = { m: 1, R: 2, v: 4, g: 10 };
  const eCirc = bilanC(rCirc);
  const rPente: Partial<ParamsInclineE> = { m: 4, alpha: 30, g: 9.81, mus: 0, muk: 0, v0: 0, L: 9.81, x0: 0, Fplan: 0 };
  const ePente = bilanI(rPente);
  const rFrot: Partial<ParamsInclineE> = { ...rPente, mus: 0.3, muk: 0.2 };
  const eFrot = bilanI(rFrot);
  const rArret: Partial<ParamsInclineE> = { m: 2, alpha: 10, g: 10, mus: 0.8, muk: 0.6, v0: -3, x0: 7, L: 12, Fplan: 0 };
  const eArret = bilanI(rArret);
  return [
    {
      id: "en-moteur",
      titre: "Un travail moteur",
      objectif: "Observer qu'une force dans le sens du déplacement fournit de l'énergie au solide.",
      consigne: "Plan horizontal, sans frottement : m = 2 kg, F = 6 N horizontale, partant du repos ; lance l'expérience et lis les travaux dans le diagramme en cascade.",
      conclusion: "W(F) = F d cos β > 0 : le travail moteur augmente l'énergie cinétique. Le poids et la réaction normale sont perpendiculaires au déplacement : leur travail est nul. ΔE_c = W(F).",
      reglages: { conf: CONF_HORIZONTAL, m: 2, v0: 0, F: 6, beta: 0, mus: 0, muk: 0, g: 10, d: 4 },
      observer: "le travail de F, celui du poids, celui de R_N et la variation d'énergie cinétique à la fin",
      questions: [
        nombre("en1-a", "Quel est le travail de la force F à la fin de l'expérience ?", "J", eMoteur.W.F!, `W(F) = F d = 6 × ${fr(eMoteur.abscisse, 2)} = ${fr(eMoteur.W.F!, 2)} J.`),
        nombre("en1-b", "Quelle est la variation d'énergie cinétique ΔE_c ?", "J", eMoteur.dEc, "ΔE_c = ΣW = W(F) car W(P) = W(R_N) = 0."),
        nombre("en1-c", "Quel est le travail du poids ?", "J", 0, "Le poids est perpendiculaire au déplacement horizontal : W(P) = 0.", 0.01),
      ],
    },
    {
      id: "en-resistant",
      titre: "Un travail résistant",
      objectif: "Observer que le frottement est une force résistante qui diminue l'énergie cinétique jusqu'à l'arrêt.",
      consigne: "Plan horizontal : m = 2 kg lancé à 4 m/s, sans force appliquée, μs = 0,5 et μc = 0,4 ; lance l'expérience jusqu'à l'arrêt.",
      conclusion: "W(f) = −f × (distance parcourue) < 0 : le travail résistant fait diminuer l'énergie cinétique. Le solide s'arrête quand ΔE_c = −E_c initiale, soit f d = ½ m v₀².",
      reglages: { conf: CONF_HORIZONTAL, m: 2, v0: 4, F: 0, beta: 0, mus: 0.5, muk: 0.4, g: 10, d: 20 },
      observer: "le travail du frottement et la distance parcourue jusqu'à l'arrêt",
      questions: [
        nombre("en2-a", "Quelle est l'énergie cinétique initiale ?", "J", eResistant.Ec0, "E_c = ½ m v² = ½ × 2 × 16 = 16 J."),
        nombre("en2-b", "Quelle distance le solide parcourt-il avant de s'arrêter ?", "m", eResistant.distance, `f = μc m g = 8 N ; f d = E_c0 donc d = 16 / 8 = ${fr(eResistant.distance, 2)} m.`),
        nombre("en2-c", "Quel est le travail du frottement ?", "J", eResistant.W.f!, "W(f) = −f d = −E_c0 = −16 J : négatif, car f est opposée au déplacement."),
      ],
    },
    {
      id: "en-circulaire",
      titre: "Un travail nul avec une résultante non nulle",
      objectif: "Comprendre qu'une force perpendiculaire à la vitesse ne travaille pas.",
      consigne: "Mouvement circulaire uniforme : m = 1 kg, R = 2 m, v = 4 m/s ; regarde la résultante, la vitesse et le travail pendant un tour complet.",
      conclusion: "La résultante (centripète, de norme m v²/R) n'est pas nulle, mais F·v = 0 à chaque instant : W = 0 et ΔE_c = 0. La direction de la vitesse change, sa norme reste constante. Attention : ΔE_c = 0 entre deux instants ne signifie pas que la vitesse est restée la même entre ces instants (par exemple un aller-retour).",
      reglages: { conf: CONF_CIRCULAIRE, m: 1, R: 2, v: 4, g: 10 },
      observer: "la norme de la résultante, la puissance F·v et le travail cumulé",
      questions: [
        nombre("en3-a", "Quelle est la norme de la résultante ΣF = m v²/R ?", "N", Math.hypot(eCirc.forces.Rres!.x, eCirc.forces.Rres!.y), "ΣF = 1 × 4² / 2 = 8 N : non nulle."),
        nombre("en3-b", "Quelle est la puissance instantanée ΣF·v ?", "W", eCirc.puissance.Rres!, "Le produit scalaire d'un vecteur centripète par un vecteur tangent est nul.", 0.01),
        nombre("en3-c", "Quel est le travail de la résultante sur un tour ?", "J", eCirc.Wtot, "W = 0, donc ΔE_c = 0 : l'énergie cinétique et la norme de la vitesse sont constantes.", 0.01),
      ],
    },
    {
      id: "en-pente",
      titre: "Le théorème sur un plan incliné",
      objectif: "Vérifier le théorème de l'énergie cinétique sur la descente d'un plan sans frottement (exemple du cours).",
      consigne: "Charge « Exemple du cours » : m = 4 kg, α = 30°, g = 9,81 m/s², sans frottement, lâché sans vitesse, distance parcourue d = 9,81 m ; compare E_c finale et le travail du poids.",
      conclusion: "W(P) = m g d sin α = 192,47 J ; W(R_N) = 0 ; donc E_c(B) − E_c(A) = 192,47 J et v = 9,81 m/s. Les deux méthodes (dynamique et énergie) donnent le même résultat.",
      reglages: { conf: CONF_INCLINE, m: 4, alpha: 30, g: 9.81, mus: 0, muk: 0, v0: 0, L: 9.81, x0: 0, Fplan: 0 },
      observer: "E_c finale, W(P), W(R_N) et l'écart ε du bilan",
      questions: [
        nombre("en4-a", "Quelle est la vitesse en bas du plan ?", "m/s", ePente.v, "a = g sin α = 4,905 m/s² et d = ½ a t² donnent t = 2 s et v = 9,81 m/s."),
        nombre("en4-b", "Quelle est l'énergie cinétique finale ?", "J", ePente.Ec, `E_c = ½ m v² = ½ × 4 × 9,81² = ${fr(ePente.Ec, 2)} J.`),
        nombre("en4-c", "Quel est le travail du poids ?", "J", ePente.W.P!, `W(P) = m g d sin α = 4 × 9,81 × 9,81 × 0,5 = ${fr(ePente.W.P!, 2)} J.`),
        nombre("en4-d", "Quel est le travail de la réaction normale ?", "J", ePente.W.N!, "R_N est perpendiculaire au plan donc au déplacement : W(R_N) = 0.", 0.01),
      ],
    },
    {
      id: "en-frottement",
      titre: "Avec ou sans frottement",
      objectif: "Comparer la descente sans frottement et avec frottement : même travail du poids, mais énergie cinétique finale plus faible.",
      consigne: "Compare l'exemple du cours avec la même descente (4 kg, 30°, 9,81 m) pour μs = 0,3 et μc = 0,2. Seul le frottement change.",
      conclusion: "Le poids fournit le même travail dans les deux cas ; le frottement apporte un travail résistant W(f) = −f d, donc E_c finale = W(P) + W(f) plus petite. La vitesse finale est plus faible.",
      reglages: { conf: CONF_INCLINE, m: 4, alpha: 30, g: 9.81, mus: 0.3, muk: 0.2, v0: 0, L: 9.81, x0: 0, Fplan: 0 },
      observer: "le travail du frottement, E_c finale et la vitesse finale",
      questions: [
        nombre("en5-a", "Quel est le travail du frottement ?", "J", eFrot.W.f!, `f = μc m g cos α = ${fr(0.2 * 4 * 9.81 * Math.cos(Math.PI / 6), 2)} N, W(f) = −f d = ${fr(eFrot.W.f!, 2)} J.`),
        nombre("en5-b", "Quelle est l'énergie cinétique finale avec frottement ?", "J", eFrot.Ec, `E_c = W(P) + W(f) = ${fr(eFrot.W.P!, 2)} − ${fr(-eFrot.W.f!, 2)} = ${fr(eFrot.Ec, 2)} J.`),
        choix("en5-c", "Par rapport au cas sans frottement, le travail du poids est…", ["identique", "plus petit", "plus grand"], 0, "Le poids, le plan et la distance sont les mêmes : W(P) = m g d sin α ne change pas."),
      ],
    },
    {
      id: "en-arret",
      titre: "Freinage jusqu'à l'arrêt",
      objectif: "Appliquer le théorème à un solide lancé vers le haut d'un plan jusqu'à son arrêt.",
      consigne: "Plan incliné à 10° avec frottement (μs = 0,8, μc = 0,6) : m = 2 kg lancé vers le haut à 3 m/s. Lance et relève l'arrêt.",
      conclusion: "À l'arrêt, E_c = 0 donc ΔE_c = −E_c initiale = W(P) + W(f) : le poids et le frottement sont tous deux résistants pendant la montée. ΔE_c = −½ m v₀² quelle que soit la distance.",
      reglages: { conf: CONF_INCLINE, m: 2, alpha: 10, g: 10, mus: 0.8, muk: 0.6, v0: -3, x0: 7, L: 12, Fplan: 0 },
      observer: "la distance parcourue jusqu'à l'arrêt et la variation d'énergie cinétique",
      questions: [
        nombre("en6-a", "Quelle est la variation d'énergie cinétique entre le lancement et l'arrêt ?", "J", eArret.dEc, "ΔE_c = 0 − ½ m v₀² = −9 J."),
        nombre("en6-b", "Quelle distance le solide parcourt-il avant de s'arrêter ?", "m", eArret.distance, `W(P) + W(f) = −(m g sin α + μc m g cos α) d = −9 J donc d = ${fr(eArret.distance, 2)} m.`, 0.03),
      ],
    },
  ];
}
