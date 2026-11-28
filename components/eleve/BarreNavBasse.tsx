"use client";

import { IconBook, IconCreditCard, IconHelp, IconHome, IconUser, type TablerIcon } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { rubriqueActive, type RubriqueNav } from "@/lib/navEleve";

interface Onglet {
  cle: RubriqueNav;
  label: string;
  href: string;
  icone: TablerIcon;
}

/**
 * Barre de navigation basse, fixe, commune à tout l'espace élève (rendue une
 * seule fois par EleveLayoutClient) — persiste du dashboard aux pages
 * programme/leçon/profil. Barre blanche arrondie et flottante (ombre légère), icônes
 * bleu foncé ; la rubrique active (celle de la page réellement affichée) est en capsule bleu pâle.
 *
 * Routes : « Accueil » → /eleve (tableau de bord de l'espace élève, actif
 * uniquement dessus) ; « Cours » → /eleve#mes-matieres (seule page qui liste
 * les matières), actif sur programmes/leçons/résolution ; « Abonnement » → /eleve/abonnement (actif aussi sur
 * /eleve/mes-cartes). La détection de la rubrique active est dans
 * lib/navEleve.ts (par segment de chemin, sous-pages incluses).
 */
const ONGLETS: Onglet[] = [
  { cle: "accueil", label: "Accueil", href: "/eleve", icone: IconHome },
  { cle: "cours", label: "Cours", href: "/eleve#mes-matieres", icone: IconBook },
  { cle: "abonnement", label: "Abo", href: "/eleve/abonnement", icone: IconCreditCard },
  { cle: "aide", label: "Aide", href: "/eleve/aide", icone: IconHelp },
  { cle: "profil", label: "Profil", href: "/eleve/profil", icone: IconUser },
];

export default function BarreNavBasse() {
  const pathname = usePathname();
  const active = rubriqueActive(pathname);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-4">
      <nav
        className="pointer-events-auto mx-auto flex max-w-[1100px] items-stretch gap-1 rounded-[24px] border border-[#102A66]/10 bg-white p-1.5 shadow-[0_4px_18px_rgba(16,42,102,0.12)] sm:gap-2 sm:rounded-[28px] sm:p-2"
        aria-label="Navigation principale"
      >
        {ONGLETS.map(({ cle, label, href, icone: Icone }) => {
          const estActif = cle === active;
          return (
            <Link
              key={cle}
              href={href}
              aria-current={estActif ? "page" : undefined}
              className={`flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-1.5 text-[#102A66] transition-colors duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66] motion-reduce:transition-none sm:min-h-[60px] sm:rounded-3xl ${
                estActif ? "bg-[#E4ECFF] shadow-[inset_0_0_0_1.5px_rgba(16,42,102,0.28)]" : "hover:bg-[#F1F5FF]"
              }`}
            >
              <Icone className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" stroke={estActif ? 2.25 : 1.75} aria-hidden="true" />
              <span className={`text-[11px] leading-tight sm:text-sm ${estActif ? "font-extrabold" : "font-medium"}`}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
