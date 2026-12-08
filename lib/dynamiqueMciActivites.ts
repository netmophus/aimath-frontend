/**
 * Expériences guidées des deux simulations propres à la leçon « Mouvement du centre d'inertie » : sphère et centre d'inertie.
 * Les réponses attendues sont CALCULÉES par les moteurs de `dynamiqueMci.ts` (aucune valeur codée en dur).
 */
import type { Question } from "@/lib/dynamiqueExercices";
import type { Activite } from "@/lib/dynamiqueSolideActivites";
import { centreInertie, deg, detachementSphere, sphereReaction, sphereVitesse2, type ParamsSphereMci, type PointMateriel } from "@/lib/dynamiqueMci";

const nombre = (id: string, enonce: string, unite: string, attendu: number, explication: string, tol = 0.02): Question => ({ id, type: "nombre", enonce, unite, attendu, tol, explication });
const choix = (id: string, enonce: string, options: string[], attendu: number, explication: string): Question => ({ id, type: "choix", enonce, options, attendu, explication });

export function activitesSphereMci(): Array<Activite<ParamsSphereMci>> {
  const ex: ParamsSphereMci = { m: 0.6, R: 4.5, g: 10, v0: 3 };
  const d = detachementSphere(ex);
  const cl: ParamsSphereMci = { m: 1, R: 3, g: 10, v0: 0 };
  const dc = detachementSphere(cl);
  const gr: ParamsSphereMci = { m: 0.6, R: 4.5, g: 10, v0: 4 };
  return [
    {
      id: "mci-sph-sommet", titre: "La réaction au sommet", objectif: "Lire la réaction normale initiale N₀ = mg − mv₀²/R.",
      consigne: "Charge les réglages (m = 0,6 kg, R = 4,5 m, v₀ = 3 m/s), passe en étude angulaire, place θ = 0° et lis N.",
      conclusion: "Au sommet, N₀ = mg − mv₀²/R reste positive tant que v₀ < √(gR) : le solide est bien en contact au départ.",
      reglages: ex, observer: "N à θ = 0°",
      questions: [nombre("n0", "Quelle est la réaction normale initiale N₀ ?", "N", sphereReaction(ex, 0), "N₀ = mg − mv₀²/R = 6 − 1,2 = 4,8 N."), choix("sens", "Au sommet, la réaction normale est dirigée…", ["vers le centre de la sphère", "vers l'extérieur de la sphère"], 1, "La sphère pousse le solide : la réaction est dirigée vers l'extérieur, le vecteur normal de Frenet vers le centre.")],
    },
    {
      id: "mci-sph-descente", titre: "La vitesse augmente, la réaction diminue", objectif: "Relier la descente d'altitude, la vitesse et la réaction normale.",
      consigne: "Augmente θ de 0° à 30° en étude angulaire et relève v et N.",
      conclusion: "v² = v₀² + 2gR(1 − cos θ) croît et N = mg(3cos θ − 2) − mv₀²/R décroît : N s'annule à la perte de contact.",
      reglages: ex, observer: "v et N à 30°",
      questions: [nombre("v30", "Quelle est la vitesse à θ = 30° ?", "m/s", Math.sqrt(sphereVitesse2(ex, (30 * Math.PI) / 180)), "v² = 99 − 90 cos 30° ≈ 21,06 : v ≈ 4,59 m/s."), nombre("n30", "Quelle est la réaction normale à θ = 30° ?", "N", sphereReaction(ex, (30 * Math.PI) / 180), "N = 18 cos 30° − 13,2 ≈ 2,39 N.")],
    },
    {
      id: "mci-sph-detachement", titre: "Le point de perte de contact", objectif: "Trouver l'angle où N s'annule.",
      consigne: "Lance l'animation avec les réglages du sujet et note l'angle, la vitesse et la hauteur descendue à l'arrêt.",
      conclusion: "N = 0 donne cos θd = (2 + v₀²/(gR))/3 = 11/15 : θd ≈ 42,83°, vd = √(gR cos θd) = √33 m/s, hd = 1,2 m. Au-delà, le modèle du contact n'est plus applicable.",
      reglages: ex, observer: "θd, vd, hd",
      questions: [nombre("td", "Quel est l'angle de perte de contact θd ?", "°", deg(d.thetaD), "cos θd = 11/15 donc θd ≈ 42,83°."), nombre("vd", "Quelle est la vitesse à la perte de contact ?", "m/s", d.vD, "vd² = gR cos θd = 33 : vd ≈ 5,74 m/s."), nombre("hd", "Quelle est la diminution d'altitude à la perte de contact ?", "m", d.hD, "hd = R(1 − cos θd) = 1,2 m.")],
    },
    {
      id: "mci-sph-classique", titre: "Le cas limite classique", objectif: "Comparer le départ de vitesse négligeable et le départ lancé.",
      consigne: "Charge R = 3 m et v₀ = 0 ; active la comparaison avec le départ lancé et lis les deux angles.",
      conclusion: "Sans vitesse initiale, cos θd = 2/3 et θd ≈ 48,19° (au sommet exact l'équilibre est instable : l'animation utilise une petite perturbation). Avec une vitesse initiale, θd est plus petit.",
      reglages: cl, observer: "θd du cas classique",
      questions: [nombre("tdc", "Quel est l'angle de perte de contact pour v₀ ≈ 0 ?", "°", deg(dc.thetaD), "cos θd = 2/3 : θd ≈ 48,19°."), nombre("vdc", "Quelle est alors la vitesse de perte de contact (R = 3 m) ?", "m/s", dc.vD, "vd² = gR cos θd = 20 : vd ≈ 4,47 m/s.")],
    },
    {
      id: "mci-sph-masse", titre: "Masse et rayon", objectif: "Voir ce qui influence l'angle de perte de contact.",
      consigne: "Double la masse sans changer le reste, puis modifie le rayon et compare θd.",
      conclusion: "cos θd = (2 + v₀²/(gR))/3 ne dépend pas de la masse ; il dépend de v₀²/(gR), donc du rayon.",
      reglages: ex, observer: "θd",
      questions: [choix("mass", "L'angle de perte de contact change-t-il si l'on double la masse ?", ["oui", "non"], 1, "m se simplifie dans N = 0 : θd ne dépend pas de la masse.")],
    },
    {
      id: "mci-sph-limite", titre: "Vitesse initiale limite", objectif: "Trouver quand le contact est impossible dès le départ.",
      consigne: "Augmente v₀ jusqu'à la limite √(gR) puis au-delà.",
      conclusion: "Si v₀ = √(gR), N₀ = 0 : la perte de contact est immédiate. Si v₀ > √(gR), N₀ serait négative : aucun mouvement en contact n'existe.",
      reglages: gr, observer: "limite de v₀",
      questions: [nombre("vlim", "Quelle est la vitesse initiale maximale pour R = 4,5 m et g = 10 m/s² ?", "m/s", Math.sqrt(gr.g * gr.R), "v₀,max = √(gR) = √45 ≈ 6,71 m/s.")],
    },
  ];
}

export interface ParamsCentre {
  points: PointMateriel[];
}

export function activitesCentreInertie(): Array<Activite<ParamsCentre>> {
  const abc: PointMateriel[] = [{ m: 2, x: 0, y: 0 }, { m: 3, x: 6, y: 0 }, { m: 5, x: 2, y: 4 }];
  const g = centreInertie(abc)!;
  const deux: PointMateriel[] = [{ m: 2, x: 0, y: 0 }, { m: 4, x: 6, y: 0 }];
  const gd = centreInertie(deux)!;
  return [
    {
      id: "mci-ci-abc", titre: "Trois masses non alignées", objectif: "Calculer les coordonnées du centre d'inertie.",
      consigne: "Charge A(0 ; 0) 2 kg, B(6 ; 0) 3 kg, C(2 ; 4) 5 kg et lis G dans le tableau.",
      conclusion: "x_G = Σ mᵢxᵢ / Σ mᵢ = 28/10 = 2,8 m et y_G = 20/10 = 2 m. G est dans le triangle, plus près de C, la plus lourde.",
      reglages: { points: abc }, observer: "x_G et y_G",
      questions: [nombre("xg", "Quelle est l'abscisse de G ?", "m", g.x, "x_G = (2·0 + 3·6 + 5·2)/10 = 2,8 m."), nombre("yg", "Quelle est l'ordonnée de G ?", "m", g.y, "y_G = (2·0 + 3·0 + 5·4)/10 = 2 m.")],
    },
    {
      id: "mci-ci-deux", titre: "Deux masses différentes", objectif: "Voir G se rapprocher de la plus grande masse.",
      consigne: "Charge A 2 kg en 0 et B 4 kg en 6 m. Où se trouve G par rapport au milieu ?",
      conclusion: "x_G = (2·0 + 4·6)/6 = 4 m : G est plus près de B, la plus grande masse. Les distances GA et GB sont inversement proportionnelles aux masses.",
      reglages: { points: deux }, observer: "x_G",
      questions: [nombre("xg2", "Quelle est l'abscisse de G ?", "m", gd.x, "x_G = 24/6 = 4 m."), choix("pres", "G est plus proche…", ["de la masse la plus petite", "de la masse la plus grande"], 1, "Le barycentre est attiré par la plus grande masse.")],
    },
    {
      id: "mci-ci-homothetie", titre: "Multiplier toutes les masses", objectif: "Constater l'invariance de G.",
      consigne: "Avec les trois masses A, B, C, multiplie toutes les masses par 2.",
      conclusion: "x_G et y_G ne changent pas : seuls les rapports de masses comptent, la masse totale double.",
      reglages: { points: abc }, observer: "G inchangé",
      questions: [choix("inv", "Si toutes les masses sont multipliées par 2, G…", ["se déplace", "ne bouge pas"], 1, "Le facteur 2 se simplifie dans le rapport Σ mᵢ xᵢ / Σ mᵢ.")],
    },
    {
      id: "mci-ci-sym", titre: "Symétrie", objectif: "Comparer centre géométrique et centre d'inertie.",
      consigne: "Charge la configuration symétrique, puis la configuration asymétrique, et compare G et le centre géométrique.",
      conclusion: "Pour des masses égales symétriques, G est le centre géométrique. Dès que les masses diffèrent, G s'en écarte vers les plus grandes masses.",
      reglages: { points: [{ m: 3, x: -4, y: -2 }, { m: 3, x: 4, y: -2 }, { m: 3, x: -4, y: 2 }, { m: 3, x: 4, y: 2 }] }, observer: "écart G / centre géométrique",
      questions: [choix("sym", "Quatre masses égales aux sommets d'un rectangle : G est…", ["au centre du rectangle", "près d'un sommet"], 0, "Par symétrie, G est le centre du rectangle.")],
    },
  ];
}
