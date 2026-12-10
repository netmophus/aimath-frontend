import type { ModuleId } from "./experiences";

export interface Question {
  n: number;
  module: ModuleId;
  texte: string;
  choix: string[];
  /** Indice de la bonne réponse. */
  bonne: number;
  retour: string;
}

/** Vingt-quatre questions d'autoévaluation (quatre par module). État local uniquement : aucun enregistrement, aucun Exercice. */
export const QUESTIONS: Question[] = [
  { n: 1, module: "champ", texte: "Que devient E si la tension double à distance constante ?", choix: ["E double", "E est divisé par deux", "E ne change pas"], bonne: 0, retour: "E_y = U_d / d : à d constante, E est proportionnel à U_d." },
  { n: 2, module: "champ", texte: "Que devient E si la distance double à tension constante ?", choix: ["E double", "E est divisé par deux", "E ne change pas"], bonne: 1, retour: "E_y = U_d / d : E est inversement proportionnel à d." },
  { n: 3, module: "champ", texte: "Quel est le sens du champ lorsque U_d est positive ?", choix: ["Vers le haut", "Vers le bas", "Parallèle aux plaques"], bonne: 0, retour: "U_d = V_bas − V_haut > 0 : la plaque basse est au potentiel le plus élevé ; le champ est dirigé vers le haut (E_y > 0)." },
  { n: 4, module: "champ", texte: "Que devient le champ si les deux plaques possèdent le même potentiel ?", choix: ["Il est nul dans le modèle idéal", "Il est maximal", "Il change de sens"], bonne: 0, retour: "U_d = 0 donc E_y = 0 dans le modèle idéal." },
  { n: 5, module: "force", texte: "Dans quel sens agit la force sur un électron ?", choix: ["Dans le sens du champ", "Dans le sens opposé au champ non nul", "Perpendiculairement au champ"], bonne: 1, retour: "F = qE avec q < 0 : la force est opposée au champ." },
  { n: 6, module: "force", texte: "Deux charges de même valeur absolue subissent-elles des forces de même norme dans un même champ ?", choix: ["Oui", "Non, la plus lourde subit une force plus grande", "Non, la plus légère subit une force plus grande"], bonne: 0, retour: "|F| = |q|E ne dépend pas de la masse." },
  { n: 7, module: "force", texte: "Pourquoi l'électron est-il davantage accéléré que le proton dans un même champ ?", choix: ["Sa masse est beaucoup plus faible", "Sa charge est plus grande", "Le champ agit plus fort sur lui"], bonne: 0, retour: "a = qE/m : à |q| égale, l'accélération est inversement proportionnelle à la masse." },
  { n: 8, module: "force", texte: "Quelle force électrique qE agit sur une particule neutre ?", choix: ["Une force nulle", "Une force dirigée vers le haut", "Une force opposée au champ"], bonne: 0, retour: "q = 0 donc F = 0." },
  { n: 9, module: "acceleration", texte: "Que devient la vitesse acquise depuis le repos lorsque U_a est multipliée par quatre ?", choix: ["Elle double, dans le modèle classique", "Elle est multipliée par quatre", "Elle est multipliée par seize"], bonne: 0, retour: "v = √(2|q|U/m) : multiplier U par 4 multiplie v par 2." },
  { n: 10, module: "acceleration", texte: "Quelle énergie acquiert un électron accéléré sous 1000 V depuis le repos ?", choix: ["1000 eV", "500 eV", "2000 eV"], bonne: 0, retour: "ΔE_c = |q|U = 1000 eV." },
  { n: 11, module: "acceleration", texte: "Une particule momentanément arrêtée possède-t-elle nécessairement une accélération nulle ?", choix: ["Oui", "Non", "Seulement si elle est neutre"], bonne: 1, retour: "Au point d'arrêt d'un champ retardateur, v = 0 mais a ≠ 0 : elle repart en arrière." },
  { n: 12, module: "acceleration", texte: "Une tension retardatrice peut-elle provoquer une inversion du mouvement ?", choix: ["Oui, si le point d'arrêt est atteint dans la région de champ et que la force continue d'agir", "Non, la particule reste immobile après l'arrêt", "Non, elle accélère toujours"], bonne: 0, retour: "L'accélération reste de même signe : après l'arrêt, la vitesse change de signe." },
  { n: 13, module: "deviation", texte: "Quelle est l'accélération horizontale dans un champ uniquement vertical ?", choix: ["Zéro", "Égale à a_y", "Égale à g"], bonne: 0, retour: "F_x = 0 donc a_x = 0 : v_x = v₀ₓ reste constante." },
  { n: 14, module: "deviation", texte: "Quelle trajectoire suit une particule chargée entrant horizontalement dans un champ vertical non nul ?", choix: ["Une parabole dans le modèle étudié", "Un cercle", "Une droite"], bonne: 0, retour: "x = v₀t et y = ½a_yt² donnent y = a_yx²/(2v₀²)." },
  { n: 15, module: "deviation", texte: "Que devient la concavité lorsque le signe de la charge est inversé ?", choix: ["Elle s'inverse, toutes choses égales par ailleurs", "Elle reste identique", "La trajectoire devient une droite"], bonne: 0, retour: "a_y = qE/m change de signe avec q." },
  { n: 16, module: "deviation", texte: "Peut-on prolonger une trajectoire de mouvement libre après un contact avec une plaque ?", choix: ["Non", "Oui, en ligne droite", "Oui, par rebond parfait"], bonne: 0, retour: "Après le contact, le modèle n'est plus valable : la simulation s'arrête." },
  { n: 17, module: "ecran", texte: "Quelle est la nature du mouvement après la sortie du champ ?", choix: ["Rectiligne uniforme si les autres forces sont négligeables", "Parabolique", "Rectiligne uniformément accéléré"], bonne: 0, retour: "Plus aucune force n'agit (poids négligé) : la vitesse est constante." },
  { n: 18, module: "ecran", texte: "Que devient Y lorsque U_d double et que les autres paramètres restent constants ?", choix: ["Y double tant que le domaine physique le permet", "Y est divisé par deux", "Y ne change pas"], bonne: 0, retour: "Y est proportionnelle à U_d tant que la particule passe et atteint l'écran." },
  { n: 19, module: "ecran", texte: "Que devient la norme de Y lorsque U_a double pour un électron accéléré depuis le repos ?", choix: ["Elle est divisée par deux, toutes choses égales par ailleurs", "Elle double", "Elle ne change pas"], bonne: 0, retour: "Y = −U_d l L / (2 d U_a) : inversement proportionnelle à U_a." },
  { n: 20, module: "ecran", texte: "Une particule traversant les plaques atteint-elle nécessairement l'écran ?", choix: ["Non, l'écran peut avoir des dimensions insuffisantes", "Oui, toujours", "Oui, si elle est chargée négativement"], bonne: 0, retour: "Si |Y| dépasse la demi-hauteur de l'écran, la particule le manque." },
  { n: 21, module: "oscillographe", texte: "Quel est le rôle du canon à électrons ?", choix: ["Produire, accélérer et former le faisceau électronique", "Dévier le faisceau horizontalement", "Mesurer la fréquence"], bonne: 0, retour: "Le canon contient la cathode chauffée, des électrodes de formation et l'anode accélératrice." },
  { n: 22, module: "oscillographe", texte: "Quel est le rôle de la tension en dent de scie ?", choix: ["Produire le balayage horizontal pendant sa phase utile", "Produire la déviation verticale", "Accélérer les électrons"], bonne: 0, retour: "La rampe déplace le spot à vitesse constante : le temps est converti en longueur." },
  { n: 23, module: "oscillographe", texte: "Une période occupe cinq divisions à 2 ms/div. Quelle est la fréquence ?", choix: ["100 Hz", "200 Hz", "10 Hz"], bonne: 0, retour: "T = 5 × 2 ms = 10 ms ; f = 1/T = 100 Hz." },
  { n: 24, module: "oscillographe", texte: "Modifier V/div modifie-t-il physiquement la tension d'entrée ?", choix: ["Non, cela modifie son échelle de représentation", "Oui, la tension est amplifiée", "Oui, la fréquence change"], bonne: 0, retour: "Le calibre ne change que la lecture ; la tension physique reste la même." },
];
