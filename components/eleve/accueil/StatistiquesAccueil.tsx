import { BookOpen, GraduationCap, Layers, type LucideIcon } from "lucide-react";

interface StatistiquesAccueilProps {
  /** Somme des leçons publiées de tous les programmes de l'élève ; null tant que non connue. */
  nbLecons: number | null;
  nbMatieres: number | null;
  classe: string | null;
}

interface Stat {
  icone: LucideIcon;
  libelle: string;
  valeur: string;
  teinte: string;
}

/**
 * Trois indicateurs calculés à partir des programmes réellement chargés. « Leçons disponibles » est le nombre
 * de leçons publiées de la classe : ce n'est ni un nombre de leçons terminées ni de leçons accessibles
 * avec l'abonnement. Aucune progression n'est affichée, aucune donnée n'est inventée.
 */
export default function StatistiquesAccueil({ nbLecons, nbMatieres, classe }: StatistiquesAccueilProps) {
  const stats: Stat[] = [
    { icone: BookOpen, libelle: "Leçons disponibles", valeur: nbLecons === null ? "–" : String(nbLecons), teinte: "bg-ac-maths-a" },
    { icone: Layers, libelle: "Mes matières", valeur: nbMatieres === null ? "–" : String(nbMatieres), teinte: "bg-ac-physique-a" },
    { icone: GraduationCap, libelle: "Ma classe", valeur: classe ?? "–", teinte: "bg-ac-chimie-a" },
  ];

  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:gap-3" aria-label="Indicateurs">
      {stats.map(({ icone: Icone, libelle, valeur, teinte }) => (
        <li
          key={libelle}
          className="flex min-w-0 flex-col items-start gap-2 rounded-xl border border-ac-bord bg-ac-carte p-3 sm:min-h-[80px] sm:flex-row sm:items-center sm:gap-3 sm:p-3.5"
        >
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white sm:h-10 sm:w-10 ${teinte}`} aria-hidden="true">
            <Icone className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="w-full min-w-0">
            <p className="break-words text-base font-bold leading-tight text-ac-texte sm:truncate sm:text-xl" title={valeur}>
              {valeur}
            </p>
            <p className="text-[11px] leading-tight text-ac-texte-2 sm:text-xs">{libelle}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
