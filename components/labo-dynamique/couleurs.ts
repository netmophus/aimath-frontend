/**
 * Couleurs scientifiques du laboratoire de dynamique enrichi (mêmes conventions que les illustrations du cours).
 * Les clés reprennent celles de `CD` (ui.tsx), conservé pour les simulations historiques.
 *
 * Forces mécaniques : rouge ; vitesse : vert ; accélération : violet ; trajectoire et centre d'inertie : bleu ;
 * angles et rotation : orange ; axes et constructions : gris. Les grandeurs ne sont jamais distinguées par la couleur seule :
 * symboles, légendes HTML et unités les accompagnent, et les forces d'un même graphique se distinguent aussi par le trait.
 *
 * Nuances adaptées pour le contraste du texte sur fond clair : vert #15803D (au lieu de #16A34A, 3,3:1) et
 * orange #C2410C (au lieu de #EA580C, 3,6:1). Rouge #DC2626, violet #7C3AED, bleu #2563EB et gris #64748B sont inchangés.
 */
export const CS = {
  force: "#DC2626",
  poids: "#DC2626",
  normale: "#DC2626",
  tension: "#DC2626",
  frottement: "#DC2626",
  /** force secondaire dans un même graphique (trait pointillé) */
  forceB: "#991B1B",
  vitesse: "#15803D",
  acceleration: "#7C3AED",
  /** trajectoire, position, centre d'inertie */
  profond: "#2563EB",
  angle: "#C2410C",
  gris: "#64748B",
  alerte: "#DC2626",
  /** quantité de mouvement : convention des illustrations du cours (COL_P) */
  quantite: "#0E7490",
} as const;
