import type { MatiereResolvable } from "@/lib/resoudre";

interface IllustrationProps {
  /** Matière de la leçon quand elle est connue ; sinon illustration générique. */
  matiere: MatiereResolvable | null;
  className?: string;
}

const TRAIT = "rgba(255,255,255,0.55)";
const FIN = "rgba(255,255,255,0.28)";

/**
 * Illustrations scientifiques sobres (SVG, traits blancs translucides) pour la carte « Reprendre ma leçon ».
 * Décoratives (aria-hidden) : le titre de la leçon porte l'information.
 */
export default function IllustrationScientifique({ matiere, className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {matiere === "maths" ? (
        <>
          {/* Cercle trigonométrique : axes, cercle unité, angle et vecteur. */}
          <line x1="12" y1="95" x2="208" y2="95" stroke={TRAIT} strokeWidth="1.5" />
          <line x1="110" y1="12" x2="110" y2="170" stroke={TRAIT} strokeWidth="1.5" />
          <circle cx="110" cy="95" r="70" stroke={TRAIT} strokeWidth="2" />
          <line x1="110" y1="95" x2="165" y2="48" stroke="#fff" strokeWidth="3" />
          <path d="M165 48 l-10 1 M165 48 l-3 10" stroke="#fff" strokeWidth="3" />
          <path d="M142 95 A32 32 0 0 0 134 73" stroke="#fff" strokeWidth="2" />
          <line x1="165" y1="48" x2="165" y2="95" stroke={FIN} strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="110" y1="48" x2="165" y2="48" stroke={FIN} strokeWidth="1.5" strokeDasharray="4 4" />
        </>
      ) : matiere === "physique" ? (
        <>
          {/* Atome : noyau et trois orbites. */}
          <circle cx="110" cy="90" r="9" fill="#fff" />
          <ellipse cx="110" cy="90" rx="78" ry="28" stroke={TRAIT} strokeWidth="2" />
          <ellipse cx="110" cy="90" rx="78" ry="28" stroke={TRAIT} strokeWidth="2" transform="rotate(60 110 90)" />
          <ellipse cx="110" cy="90" rx="78" ry="28" stroke={TRAIT} strokeWidth="2" transform="rotate(120 110 90)" />
          <circle cx="188" cy="90" r="5" fill="#fff" />
          <circle cx="71" cy="157" r="5" fill="#fff" />
          <circle cx="71" cy="23" r="5" fill="#fff" />
        </>
      ) : matiere === "chimie" ? (
        <>
          {/* Cycle hexagonal relié à deux atomes. */}
          <path d="M110 28 L158 56 V112 L110 140 L62 112 V56 Z" stroke={TRAIT} strokeWidth="2.5" />
          <path d="M110 44 L144 64 V104 L110 124 L76 104 V64 Z" stroke={FIN} strokeWidth="1.5" />
          <line x1="158" y1="56" x2="196" y2="34" stroke={TRAIT} strokeWidth="2.5" />
          <line x1="62" y1="112" x2="24" y2="134" stroke={TRAIT} strokeWidth="2.5" />
          <circle cx="198" cy="33" r="9" fill="#fff" />
          <circle cx="22" cy="135" r="9" fill="#fff" />
        </>
      ) : matiere === "svt" ? (
        <>
          {/* Feuille et nervures. */}
          <path d="M40 150 C40 70 100 24 188 24 C188 110 132 158 40 150 Z" stroke={TRAIT} strokeWidth="2.5" />
          <path d="M40 150 L150 62" stroke="#fff" strokeWidth="2.5" />
          <path d="M82 118 L84 82 M104 98 L108 62 M124 80 L152 76 M92 134 L124 132" stroke={FIN} strokeWidth="2" />
        </>
      ) : (
        <>
          {/* Générique : repère, courbe et points de mesure. */}
          <line x1="22" y1="150" x2="206" y2="150" stroke={TRAIT} strokeWidth="1.5" />
          <line x1="22" y1="18" x2="22" y2="150" stroke={TRAIT} strokeWidth="1.5" />
          <path d="M22 130 C60 130 70 40 110 40 C150 40 160 120 204 120" stroke="#fff" strokeWidth="3" />
          <circle cx="110" cy="40" r="5" fill="#fff" />
          <circle cx="64" cy="98" r="4" fill="#fff" />
          <circle cx="160" cy="92" r="4" fill="#fff" />
          <line x1="110" y1="40" x2="110" y2="150" stroke={FIN} strokeWidth="1.5" strokeDasharray="4 4" />
        </>
      )}
    </svg>
  );
}
