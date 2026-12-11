import { Lightbulb, MessageCircleQuestion, TriangleAlert, type LucideIcon } from "lucide-react";

import type { TypeDemande } from "@/lib/aide";

/**
 * Configuration visuelle et rédactionnelle des trois types de demande, au même endroit pour la page d'accueil,
 * le formulaire, la liste et le détail. Les clés (`question`, `erreur`, `suggestion`) sont les valeurs métier attendues
 * par le backend : elles ne changent jamais pour des raisons esthétiques.
 * Les classes sont écrites en toutes lettres (Tailwind ne détecte pas les noms de classe assemblés dynamiquement) et
 * reposent sur les variables --ac-* : le mode sombre est donc automatique.
 */
export interface ConfigType {
  icone: LucideIcon;
  /** Carte de la page d'accueil. */
  titreCarte: string;
  descriptionCarte: string;
  actionCarte: string;
  /** Formulaire. */
  titreFormulaire: string;
  descriptionFormulaire: string;
  placeholder: string;
  conseils: string[];
  /** Texte de couleur du type (titres, icônes) lisible en clair et en sombre. */
  texte: string;
  /** Fond teinté léger. */
  fond: string;
  /** Bordure discrète teintée. */
  bordure: string;
  /** Bordure au survol des cartes. */
  bordureSurvol: string;
  /** Icône pleine (pastille colorée, texte blanc). */
  pastille: string;
  /** Bouton principal plein. */
  bouton: string;
  /** Contour de focus. */
  focus: string;
  /** Couleur d'accent des champs (cases, curseurs). */
  accent: string;
}

export const CONFIG_TYPE: Record<TypeDemande, ConfigType> = {
  question: {
    icone: MessageCircleQuestion,
    titreCarte: "Question sur un cours",
    descriptionCarte: "Pose ta question sur une notion que tu souhaites mieux comprendre.",
    actionCarte: "Poser une question",
    titreFormulaire: "Poser une question",
    descriptionFormulaire: "Explique la notion que tu souhaites mieux comprendre.",
    placeholder: "Décris ta question sur le cours. Précise la partie que tu n'as pas comprise...",
    conseils: [
      "Sélectionne la matière concernée.",
      "Indique la leçon si tu la connais.",
      "Explique précisément ce que tu ne comprends pas.",
      "Joins une image si cela facilite l'explication.",
    ],
    texte: "text-ac-bleu",
    fond: "bg-ac-teinte-bleue",
    bordure: "border-ac-bleu/30",
    bordureSurvol: "hover:border-ac-bleu",
    pastille: "bg-[#2448D8] text-white",
    bouton: "bg-[#2448D8] hover:bg-ac-bleu-profond",
    focus: "focus-visible:outline-ac-bleu",
    accent: "accent-[#2448D8]",
  },
  erreur: {
    icone: TriangleAlert,
    titreCarte: "Signaler une erreur",
    descriptionCarte: "Signale une erreur dans un cours, un exercice ou une illustration.",
    actionCarte: "Signaler",
    titreFormulaire: "Signaler une erreur",
    descriptionFormulaire: "Aide-nous à améliorer la qualité des contenus pédagogiques.",
    placeholder: "Décris l'erreur constatée et indique à quel endroit elle apparaît...",
    conseils: [
      "Précise la matière, la leçon et la partie du cours concernée.",
      "Décris la nature de l'erreur : formule incorrecte, illustration manquante, erreur dans un corrigé, texte incomplet, simulation qui ne fonctionne pas, problème d'affichage.",
      "Ajoute une capture d'écran si nécessaire.",
    ],
    texte: "text-ac-abo-texte",
    fond: "bg-ac-abo-fond",
    bordure: "border-ac-abo-bord",
    bordureSurvol: "hover:border-ac-orange",
    pastille: "bg-ac-orange-bouton text-white",
    bouton: "bg-ac-orange-bouton hover:bg-ac-orange-bouton-survol",
    focus: "focus-visible:outline-ac-orange",
    accent: "accent-[#C2410C]",
  },
  suggestion: {
    icone: Lightbulb,
    titreCarte: "Suggestion",
    descriptionCarte: "Propose une amélioration de la plateforme.",
    actionCarte: "Proposer une idée",
    titreFormulaire: "Proposer une amélioration",
    descriptionFormulaire: "Partage ton idée pour améliorer Fahimta.",
    placeholder: "Décris ton idée et explique comment elle pourrait améliorer ton expérience...",
    conseils: [
      "Ton idée peut concerner toute la plateforme : la matière et la leçon sont facultatives.",
      "Exemples : améliorer une présentation, ajouter une simulation, proposer de nouveaux exercices, faciliter la navigation, améliorer la consultation sur téléphone.",
    ],
    texte: "text-ac-violet",
    fond: "bg-ac-violet-teinte",
    bordure: "border-ac-violet/30",
    bordureSurvol: "hover:border-ac-violet",
    pastille: "bg-ac-violet-profond text-white",
    bouton: "bg-ac-violet-profond hover:bg-[#4C1D95]",
    focus: "focus-visible:outline-ac-violet",
    accent: "accent-[#7C3AED]",
  },
};
