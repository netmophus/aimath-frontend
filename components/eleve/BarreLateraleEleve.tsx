"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CircleHelp, CreditCard, Download, LayoutDashboard, LogOut, SquarePen, UserRound, type LucideIcon } from "lucide-react";

import type { AuthUser } from "@/lib/auth";
import { rubriqueActiveLaterale, type RubriqueLaterale } from "@/lib/navEleve";
import { hrefMenuResoudre, libelleCourtMatiere, matiereResolvable } from "@/lib/resoudre";
import CarteAbonnement from "./accueil/CarteAbonnement";
import { IDENTITE_DEFAUT, IDENTITES } from "./accueil/matieres";
import { useProgrammes } from "./navigation/ContexteProgrammes";

interface Entree {
  cle: RubriqueLaterale;
  label: string;
  href: string;
  icone: LucideIcon;
}

/** Chaque entrée mène à une route qui existe dans app/eleve ; « Mes cours » ouvre la liste des matières de l'accueil. */
const ENTREES: Entree[] = [
  { cle: "accueil", label: "Accueil", href: "/eleve", icone: LayoutDashboard },
  { cle: "cours", label: "Mes cours", href: "/eleve/cours", icone: BookOpen },
  { cle: "resoudre", label: "Résoudre un exercice", href: "/eleve/resoudre", icone: SquarePen },
  { cle: "hors-ligne", label: "Hors-ligne", href: "/eleve/telechargees", icone: Download },
  { cle: "abonnement", label: "Abonnement", href: "/eleve/abonnement", icone: CreditCard },
  { cle: "aide", label: "Aide", href: "/eleve/aide", icone: CircleHelp },
  { cle: "profil", label: "Profil", href: "/eleve/profil", icone: UserRound },
];

function initiales(prenom: string, nom: string): string {
  return `${prenom.trim().charAt(0)}${nom.trim().charAt(0)}`.toUpperCase() || "?";
}

interface BarreLateraleEleveProps {
  logo: ReactNode;
  user: AuthUser;
  classe: string | null;
  onLogout: () => void;
}

/**
 * Barre latérale de l'espace élève, affichée à partir de 1024 px (en dessous : navigation basse, voir BarreNavBasse).
 * Haut : logo et « Espace élève ». Milieu : menu. Bas : abonnement, profil de l'élève connecté (données du compte), déconnexion.
 */
export default function BarreLateraleEleve({ logo, user, classe, onLogout }: BarreLateraleEleveProps) {
  const active = rubriqueActiveLaterale(usePathname());
  const { programmes, programmeActifId } = useProgrammes();

  return (
    <aside className="sticky top-0 hidden h-screen w-[224px] shrink-0 flex-col gap-3 overflow-y-auto border-r border-ac-bord bg-ac-lateral px-3 py-4 lg:flex">
      <div className="px-1.5">
        {logo}
        <p className="mt-1 text-xs font-medium text-ac-texte-2">Espace élève</p>
      </div>

      <nav aria-label="Navigation principale" className="mt-1">
        <ul className="flex flex-col gap-0.5">
          {ENTREES.map(({ cle, label, href: hrefEntree, icone: Icone }) => {
            const estActif = cle === active;
            // « Résoudre un exercice » ouvre le programme résolvable de la classe de l'élève (voir RESOLUTION_DISPONIBLE).
            const href = cle === "resoudre" ? hrefMenuResoudre(programmes) : hrefEntree;
            return (
              <li key={cle}>
                <Link
                  href={href}
                  aria-current={estActif ? "page" : undefined}
                  className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${
                    estActif
                      ? "bg-ac-teinte-bleue font-semibold text-ac-bleu"
                      : "font-medium text-ac-texte-2 hover:bg-ac-carte-douce hover:text-ac-texte"
                  }`}
                >
                  <Icone className="h-[18px] w-[18px] shrink-0" strokeWidth={estActif ? 2.25 : 1.9} aria-hidden="true" />
                  <span className="min-w-0 truncate">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {programmes.length > 0 && (
        <nav aria-label="Mes matières">
          <p className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wide text-ac-texte-2">Mes matières</p>
          <ul className="flex flex-col gap-0.5">
            {programmes.map((programme) => {
              const cle = matiereResolvable(programme.matiere.nom);
              const identite = cle ? IDENTITES[cle] : IDENTITE_DEFAUT;
              const Icone = identite.icone;
              const estActive = programme.id === programmeActifId;
              return (
                <li key={programme.id}>
                  <Link
                    href={`/eleve/programmes/${programme.id}`}
                    aria-current={estActive ? "page" : undefined}
                    className={`flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${
                      estActive ? `${identite.teinte} font-semibold text-ac-texte` : "font-medium text-ac-texte-2 hover:bg-ac-carte-douce hover:text-ac-texte"
                    }`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white ${identite.pastille}`} aria-hidden="true">
                      <Icone className="h-3.5 w-3.5" strokeWidth={2.25} />
                    </span>
                    <span className="min-w-0 truncate">{libelleCourtMatiere(programme.matiere.nom)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="mt-auto flex flex-col gap-2.5 pt-2">
        <CarteAbonnement actif={user.aUnAbonnementActif} echeance={user.abonnementActifJusquAu} variante="lateral" />

        <div className="flex items-center gap-1 rounded-xl border border-ac-bord bg-ac-carte p-2">
          <Link
            href="/eleve/profil"
            aria-label="Mon profil"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-ac-bleu"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ac-bleu text-xs font-bold text-ac-carte" aria-hidden="true">
              {user.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- URL Cloudinary externe (domaine variable), next/image n'apporte rien pour un avatar 36px.
                <img src={user.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initiales(user.prenom, user.nom)
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold leading-tight text-ac-texte">
                {user.prenom} {user.nom}
              </span>
              {classe && <span className="block truncate text-xs text-ac-texte-2">{classe}</span>}
            </span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Déconnexion"
            title="Déconnexion"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ac-texte-2 transition-colors hover:bg-ac-carte-douce hover:text-ac-texte focus-visible:outline-2 focus-visible:outline-ac-bleu"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
