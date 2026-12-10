import type { Preset } from "./commun";

export type ModuleId = "champ" | "force" | "acceleration" | "deviation" | "ecran" | "oscillographe";

export interface Scenario {
  libelle: string;
  preset: Preset;
}

export interface Experience {
  n: number;
  module: ModuleId;
  titre: string;
  objectif: string;
  scenarios: Scenario[];
  consignes: string[];
  observation: string;
  question: string;
  attendu: string;
  explication: string;
}

const M_ION_27 = 16.02176634; // masse choisie pour a = qE/m = 1,0 × 10⁷ × E (voir verification_labo_champ_electrique.py)

/** Les dix-huit expériences guidées : chaque scénario charge réellement les paramètres du module (clé de remontage incluse). */
export const EXPERIENCES: Experience[] = [
  {
    n: 1, module: "champ", titre: "Influence de la tension",
    objectif: "Montrer que E_y est proportionnel à U_d lorsque d est fixée.",
    scenarios: [{ libelle: "Charger : 100 V, 5 cm", preset: { Ud: 100, d: 5 } }, { libelle: "Charger : 200 V, 5 cm", preset: { Ud: 200, d: 5 } }],
    consignes: ["Charge le scénario 100 V, 5 cm et lis E_y.", "Charge ensuite 200 V, 5 cm (ou double U_d au curseur)."],
    observation: "Compare les deux valeurs de E_y et la longueur des lignes de champ.",
    question: "Que devient E si la tension double à distance constante ?",
    attendu: "E_y passe de 2000 V/m à 4000 V/m : il double.",
    explication: "E_y = U_d / d : à d constante, E_y est proportionnel à U_d.",
  },
  {
    n: 2, module: "champ", titre: "Influence de la distance",
    objectif: "Montrer que E_y varie en 1/d lorsque U_d est fixée.",
    scenarios: [{ libelle: "Charger : 100 V, 5 cm", preset: { Ud: 100, d: 5 } }, { libelle: "Charger : 100 V, 10 cm", preset: { Ud: 100, d: 10 } }],
    consignes: ["Charge 100 V, 5 cm, puis 100 V, 10 cm.", "Observe le graphique E(d)."],
    observation: "Relève E_y pour d = 5 cm puis d = 10 cm.",
    question: "Que devient E si la distance double à tension constante ?",
    attendu: "E_y passe de 2000 V/m à 1000 V/m : il est divisé par deux.",
    explication: "E_y = U_d / d : à U_d constante, E_y est inversement proportionnel à d (branche d'hyperbole).",
  },
  {
    n: 3, module: "champ", titre: "Inversion de polarité",
    objectif: "Relier le signe de U_d au sens du champ.",
    scenarios: [{ libelle: "Charger : +100 V", preset: { Ud: 100, d: 5 } }, { libelle: "Charger : −100 V", preset: { Ud: -100, d: 5 } }],
    consignes: ["Charge +100 V puis −100 V.", "Active le mode avancé et compare V_haut et V_bas."],
    observation: "Observe le sens des flèches bleues et le signe de E_y.",
    question: "Quel est le sens du champ lorsque U_d est positive ?",
    attendu: "Pour U_d = +100 V : E_y = +2000 V/m (vers le haut) ; pour −100 V : E_y = −2000 V/m (vers le bas).",
    explication: "U_d = V_bas − V_haut > 0 signifie que la plaque basse est au potentiel le plus élevé ; le champ va du potentiel élevé vers le potentiel bas, donc vers le haut.",
  },
  {
    n: 4, module: "force", titre: "Électron contre proton",
    objectif: "Comparer forces et accélérations de deux particules de charges opposées.",
    scenarios: [{ libelle: "Charger : e⁻ et p⁺ à 1000 V/m", preset: { p1: "electron", p2: "proton", Ey: 1000 } }],
    consignes: ["Charge le scénario.", "Compare les sens et les normes des forces, puis les accélérations."],
    observation: "Les deux forces ont-elles la même norme ? Les accélérations ?",
    question: "Pourquoi l'électron est-il davantage accéléré que le proton dans un même champ ?",
    attendu: "F = 1,602×10⁻¹⁶ N pour les deux (sens opposés) ; a(e⁻) ≈ 1,76×10¹⁴ m/s², a(p⁺) ≈ 9,58×10¹⁰ m/s².",
    explication: "Les charges ont la même valeur absolue donc la même norme de force ; la masse de l'électron est environ 1836 fois plus petite, d'où une accélération environ 1836 fois plus grande.",
  },
  {
    n: 5, module: "force", titre: "Comparaison avec le poids",
    objectif: "Justifier qu'on néglige le poids d'une particule élémentaire.",
    scenarios: [{ libelle: "Charger : e⁻ à 2000 V/m", preset: { p1: "electron", p2: "proton", Ey: 2000 } }],
    consignes: ["Charge le scénario.", "Lis le rapport F/P de l'électron et observe la barre logarithmique."],
    observation: "Quel est l'ordre de grandeur de F/P ?",
    question: "Peut-on négliger le poids de l'électron devant la force électrique ?",
    attendu: "F/P ≈ 3,6×10¹³ : le poids est complètement négligeable.",
    explication: "F = |q|E ≈ 3,2×10⁻¹⁶ N alors que P = mg ≈ 8,9×10⁻³⁰ N.",
  },
  {
    n: 6, module: "force", titre: "Particule neutre",
    objectif: "Constater qu'une particule neutre ne subit aucune force électrique.",
    scenarios: [{ libelle: "Charger : neutron et électron à 5000 V/m", preset: { p1: "neutron", p2: "electron", Ey: 5000 } }],
    consignes: ["Charge le scénario et compare les deux particules."],
    observation: "Regarde la ligne F_y du neutron.",
    question: "Quelle force électrique qE agit sur une particule neutre ?",
    attendu: "F = 0 : quelle que soit la valeur du champ.",
    explication: "q = 0 donc qE = 0 ; la particule garde un mouvement rectiligne uniforme (le poids reste négligeable ici).",
  },
  {
    n: 7, module: "acceleration", titre: "Accélération électronique",
    objectif: "Retrouver E_c = |q|U et la vitesse après accélération sous 1000 V.",
    scenarios: [{ libelle: "Charger : e⁻, 10 000 V/m sur 10 cm (1000 V)", preset: { mode: "A", part: "electron", E: 10000, L: 10 } }],
    consignes: ["Charge le scénario et lance l'animation.", "Lis E_c finale (en eV) et la vitesse en B."],
    observation: "Compare l'énergie gagnée et la tension U_AB.",
    question: "Quelle énergie acquiert un électron accéléré sous 1000 V depuis le repos ?",
    attendu: "E_c = 1000 eV ; v ≈ 1,87×10⁷ m/s.",
    explication: "W = qU_AB = ΔE_c ; 1000 eV = 1000 × 1,602×10⁻¹⁹ J ; v = √(2E_c/m).",
  },
  {
    n: 8, module: "acceleration", titre: "Influence de la tension",
    objectif: "Voir que v est proportionnelle à √U.",
    scenarios: [
      { libelle: "Charger : 500 V", preset: { mode: "A", part: "electron", E: 5000, L: 10 } },
      { libelle: "Charger : 1000 V", preset: { mode: "A", part: "electron", E: 10000, L: 10 } },
      { libelle: "Charger : 2000 V", preset: { mode: "A", part: "electron", E: 20000, L: 10 } },
    ],
    consignes: ["Charge successivement les trois scénarios.", "Note la vitesse finale à chaque fois."],
    observation: "Compare v pour 500 V, 1000 V et 2000 V.",
    question: "Que devient la vitesse acquise lorsque la tension est multipliée par quatre ?",
    attendu: "v ≈ 1,33×10⁷, 1,88×10⁷ et 2,65×10⁷ m/s : doubler U multiplie v par √2 ; quadrupler U double v.",
    explication: "v = √(2|q|U/m) : v est proportionnelle à √U (modèle classique).",
  },
  {
    n: 9, module: "acceleration", titre: "Ralentissement et inversion",
    objectif: "Suivre l'arrêt puis le demi-tour d'un ion dans un champ retardateur.",
    scenarios: [{ libelle: "Charger : ion (q = +e), v₀ = 3×10⁴ m/s, a = −6×10⁹ m/s²", preset: { mode: "C", part: "perso", qe: 1, m27: M_ION_27, E: 600, L: 10, entree: "v0", v0: 3e4 } }],
    consignes: ["Charge le scénario puis lance l'animation.", "Repère l'instant d'arrêt, la position maximale et le retour en x = 0."],
    observation: "Que se passe-t-il à t = 5 µs ? À t = 10 µs ?",
    question: "Une tension retardatrice peut-elle provoquer une inversion du mouvement ?",
    attendu: "Arrêt à 5 µs après 7,5 cm ; retour en x = 0 à 10 µs avec v = −30 000 m/s.",
    explication: "L'accélération reste négative : après l'arrêt la vitesse devient négative. À t = 2t_arrêt la particule repasse en x = 0 avec la vitesse opposée.",
  },
  {
    n: 10, module: "deviation", titre: "Inversion de charge",
    objectif: "Constater la symétrie de la trajectoire quand le signe de q change.",
    scenarios: [
      { libelle: "Charger : électron", preset: { part: "electron", Ud: 10, d: 2, l: 10, v0: 2e7 } },
      { libelle: "Charger : charge opposée, même masse", preset: { part: "perso", qe: 1, m27: 0.00091093837, Ud: 10, d: 2, l: 10, v0: 2e7 } },
    ],
    consignes: ["Charge l'électron puis la charge opposée de même masse.", "Compare la concavité de la trajectoire."],
    observation: "Relève y_S dans les deux cas.",
    question: "Que devient la concavité lorsque le signe de la charge est inversé ?",
    attendu: "La déviation est symétrique : y_S garde la même valeur absolue avec le signe opposé.",
    explication: "a_y = qE/m change de signe avec q ; v₀, d, l et la masse inchangés donnent la même norme.",
  },
  {
    n: 11, module: "deviation", titre: "Trajectoire parabolique",
    objectif: "Vérifier y = a_y x² / (2 v₀²) avec a_y = 10¹⁰ m/s² et v₀ = 10⁵ m/s.",
    scenarios: [{ libelle: "Charger : a_y = 10¹⁰ m/s², v₀ = 10⁵ m/s", preset: { part: "perso", qe: 1, m27: 80.1088317, Ud: 100, d: 2, l: 10, v0: 1e5 } }],
    consignes: ["Charge le scénario.", "Observe le graphique y(x) et la valeur de y_S à x = l."],
    observation: "Vérifie que y(x) = 0,5 x² (x et y en mètres).",
    question: "Quelle trajectoire suit une particule chargée entrant horizontalement dans un champ vertical non nul ?",
    attendu: "Une parabole : y = 0,5 x² ; en x = 10 cm, y = 5 mm.",
    explication: "x = v₀t et y = ½ a_y t² donnent y = a_y x² / (2v₀²) = 10¹⁰ x² / (2×10¹⁰) = 0,5 x².",
  },
  {
    n: 12, module: "deviation", titre: "Collision avec une plaque",
    objectif: "Détecter le premier contact avec une plaque avant la sortie.",
    scenarios: [{ libelle: "Charger : a_y = −2×10¹⁰ m/s², l = 15 cm, d = 2 cm", preset: { part: "perso", qe: 1, m27: 40.0544158, Ud: -100, d: 2, l: 15, v0: 1e5 } }],
    consignes: ["Charge le scénario et lance l'animation.", "Compare t_i et t_S."],
    observation: "Où et quand la particule heurte-t-elle une plaque ?",
    question: "Peut-on prolonger la trajectoire après un contact avec une plaque ?",
    attendu: "Impact à t = 1 µs, x = 10 cm, y = −1 cm, sur la plaque basse (avant la sortie à 1,5 µs).",
    explication: "t_i = √(d/|a_y|) = 1 µs est inférieur à t_S = l/v₀ = 1,5 µs : la collision a lieu avant la sortie, la simulation s'arrête.",
  },
  {
    n: 13, module: "ecran", titre: "Application de référence",
    objectif: "Calculer le point d'impact d'un électron sur l'écran.",
    scenarios: [{ libelle: "Charger : U_a = 1000 V, U_d = +20 V, l = 4, d = 2, D = 18 cm", preset: { part: "electron", Ua: 1000, Ud: 20, l: 4, d: 2, D: 18 } }],
    consignes: ["Charge le scénario.", "Relève v₀, E_y, y_S, tan β et Y."],
    observation: "Compare Y du simulateur à la formule Y = −U_d l L / (2 d U_a).",
    question: "Quelle est la nature du mouvement après la sortie du champ ?",
    attendu: "v₀ ≈ 1,87×10⁷ m/s ; E_y = +1000 V/m ; y_S ≈ −0,4 mm ; tan β = −0,02 ; Y ≈ −4 mm.",
    explication: "Hors du champ la particule est en mouvement rectiligne uniforme : Y = y_S + D tan β.",
  },
  {
    n: 14, module: "ecran", titre: "Proportionnalité de Y avec U_d",
    objectif: "Montrer que Y est proportionnelle à U_d.",
    scenarios: [
      { libelle: "Charger : U_d = +20 V", preset: { part: "electron", Ua: 1000, Ud: 20, l: 4, d: 2, D: 18 } },
      { libelle: "Charger : U_d = +40 V", preset: { part: "electron", Ua: 1000, Ud: 40, l: 4, d: 2, D: 18 } },
      { libelle: "Charger : U_d = +60 V", preset: { part: "electron", Ua: 1000, Ud: 60, l: 4, d: 2, D: 18 } },
    ],
    consignes: ["Charge les trois scénarios.", "Affiche la courbe Y(U_d)."],
    observation: "Relève Y pour chaque tension.",
    question: "Que devient Y lorsque U_d double et que les autres paramètres restent constants ?",
    attendu: "Y = −4, −8 puis −12 mm : Y est proportionnelle à U_d tant que le domaine physique le permet.",
    explication: "Y = −U_d l L / (2 d U_a) est linéaire en U_d, tant que la particule passe entre les plaques et que l'écran est atteint.",
  },
  {
    n: 15, module: "ecran", titre: "Écran manqué, bord et collision",
    objectif: "Distinguer trois situations : écran atteint, écran manqué, collision.",
    scenarios: [50, 75, 100, 125, 150].map((u) => ({ libelle: `Charger : U_d = +${u} V`, preset: { part: "electron", Ua: 1000, Ud: u, l: 8, d: 2, D: 16, hEcran: 6 } })),
    consignes: ["Charge successivement les cinq scénarios (l = 8 cm, d = 2 cm, D = 16 cm, écran de 6 cm).", "Observe l'état affiché à chaque fois."],
    observation: "Complète le tableau : +50 V → −20 mm ; +75 V → bord (−30 mm) ; +100 V → écran manqué ; +125 V → contact de bord ; +150 V → collision.",
    question: "Une particule traversant les plaques atteint-elle nécessairement l'écran ?",
    attendu: "Non : à +100 V elle sort des plaques mais manque l'écran ; à +125 V elle frôle la plaque (contact de bord = collision) ; à +150 V elle heurte la plaque vers x ≈ 7,30 cm.",
    explication: "L'écran a une hauteur finie (|Y| ≤ 3 cm) : le bord compte comme atteint ; pour les plaques, le contact de bord compte comme collision.",
  },
  {
    n: 16, module: "oscillographe", titre: "Signal du sujet Terminale C",
    objectif: "Lire amplitude, période et fréquence de U = 4 sin(400πt).",
    scenarios: [{ libelle: "Charger : 4 V, 200 Hz, 2 V/div, 1 ms/div", preset: { vue: "signal", modele: "calibre", type: "sinus", Um: 4, f: 200, cy: 2, ct: 1 } }],
    consignes: ["Charge le scénario.", "Compte les divisions : amplitude et période."],
    observation: "Combien de divisions pour l'amplitude ? Pour une période ?",
    question: "Une période occupe cinq divisions à 1 ms/div. Quelle est la fréquence ?",
    attendu: "Amplitude 2 div (U_m = 4 V) ; période 5 div = 5 ms ; f = 200 Hz ; deux périodes visibles.",
    explication: "U_m = n_y C_Y = 2 × 2 V ; T = n_x C_t = 5 × 1 ms ; f = 1/T.",
  },
  {
    n: 17, module: "oscillographe", titre: "Signal du sujet Terminale D",
    objectif: "Passer de U_d à la déflexion Y = S_Y·U_d et lire l'oscillogramme.",
    scenarios: [{ libelle: "Charger : U_d = 24 sin(100πt), S_Y = −0,25 mm/V, 3 mm/div, 4 ms/div", preset: { vue: "signal", modele: "physique", type: "sinus", Um: 24, f: 50, SY: -0.25, cy: 3, ct: 4 } }],
    consignes: ["Charge le scénario.", "Observe le sens de départ de la trace."],
    observation: "La trace part de zéro : dans quel sens ?",
    question: "Que vaut l'amplitude de Y et quelle est la fréquence ?",
    attendu: "Y = −6 sin(100πt) mm : amplitude 6 mm = 2 div, 50 Hz, T = 20 ms, deux périodes ; la trace part de zéro vers le bas.",
    explication: "S_Y est négative : une tension positive déplace le spot vers le bas.",
  },
  {
    n: 18, module: "oscillographe", titre: "Influence des réglages",
    objectif: "Montrer que V/div et ms/div ne changent que la représentation.",
    scenarios: [
      { libelle: "Charger : 2 V/div, 0,5 ms/div", preset: { vue: "signal", modele: "calibre", type: "sinus", Um: 6, f: 400, cy: 2, ct: 0.5 } },
      { libelle: "Charger : 3 V/div, 1 ms/div", preset: { vue: "signal", modele: "calibre", type: "sinus", Um: 6, f: 400, cy: 3, ct: 1 } },
      { libelle: "Charger : 1 V/div, 0,25 ms/div (signal trop grand)", preset: { vue: "signal", modele: "calibre", type: "sinus", Um: 6, f: 400, cy: 1, ct: 0.25 } },
    ],
    consignes: ["Charge les trois réglages.", "Compare U_m, T et f lus."],
    observation: "La lecture donne-t-elle toujours 6 V et 400 Hz ?",
    question: "Modifier V/div modifie-t-il physiquement la tension d'entrée ?",
    attendu: "Non : seule l'échelle change. Avec 1 V/div le signal sort de l'écran : il faut adapter le calibre.",
    explication: "La tension reste de 6 V à 400 Hz (T = 2,5 ms) : on lit U_m = n_y C_Y et T = n_x C_t avec le même résultat.",
  },
];
