"use client";

import { BookOpen, CircleHelp, CreditCard, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { rubriqueActive, type RubriqueNav } from "@/lib/navEleve";

interface Onglet {
  cle: RubriqueNav;
  label: string;
  href: string;
  icone: LucideIcon;
}

/**
 * Navigation basse de l'espace élève sur téléphone et tablette (masquée à partir de 1024 px, où la barre latérale
 * prend le relais — voir BarreLateraleEleve). Barre compacte fixée au bord inférieur, qui respecte la zone de
 * sécurité des téléphones ; la rubrique active est en bleu teinté, graisse renforcée.
 *
 * Routes : « Accueil » → /eleve (actif uniquement dessus) ; « Cours » → /eleve/cours (actif sur programmes,
 * leçons et résolution) ; « Abonnement » → /eleve/abonnement (actif aussi sur /eleve/mes-cartes). La détection de la
 * rubrique active est dans lib/navEleve.ts (par segment de chemin, sous-pages incluses).
 */
const ONGLETS: Onglet[] = [
  { cle: "accueil", label: "Accueil", href: "/eleve", icone: LayoutDashboard },
  { cle: "cours", label: "Cours", href: "/eleve/cours", icone: BookOpen },
  { cle: "abonnement", label: "Abonnement", href: "/eleve/abonnement", icone: CreditCard },
  { cle: "aide", label: "Aide", href: "/eleve/aide", icone: CircleHelp },
  { cle: "profil", label: "Profil", href: "/eleve/profil", icone: UserRound },
];

export default function BarreNavBasse() {
  const pathname = usePathname();
  const active = rubriqueActive(pathname);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-ac-bord bg-ac-lateral px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex max-w-[640px] items-stretch py-1.5">
        {ONGLETS.map(({ cle, label, href, icone: Icone }) => {
          const estActif = cle === active;
          return (
            <li key={cle} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={estActif ? "page" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ac-bleu ${
                  estActif ? "bg-ac-teinte-bleue text-ac-bleu" : "text-ac-texte-2 hover:bg-ac-carte-douce"
                }`}
              >
                <Icone className="h-5 w-5 shrink-0" strokeWidth={estActif ? 2.25 : 1.9} aria-hidden="true" />
                <span className={`max-w-full truncate text-[10px] leading-tight sm:text-[11px] ${estActif ? "font-bold" : "font-medium"}`}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
