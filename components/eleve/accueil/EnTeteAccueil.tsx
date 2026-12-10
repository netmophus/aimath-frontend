import { GraduationCap } from "lucide-react";

interface EnTeteAccueilProps {
  prenom: string;
  classe: string | null;
}

/** En-tête sobre de l'accueil : salutation et classe, sans bandeau coloré ni décoration. */
export default function EnTeteAccueil({ prenom, classe }: EnTeteAccueilProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="min-w-0 flex-1">
        <h1 className="break-words text-2xl font-bold leading-tight text-ac-texte sm:text-[28px]">
          Bonjour{prenom ? `, ${prenom}` : ""}
        </h1>
        <p className="mt-0.5 text-sm text-ac-texte-2">Bienvenue dans ton espace d&apos;apprentissage.</p>
      </div>
      {classe && (
        <span className="inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full border border-ac-bord bg-ac-carte px-3 py-1 text-xs font-semibold text-ac-texte">
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-ac-bleu" aria-hidden="true" />
          <span className="truncate">{classe}</span>
        </span>
      )}
    </header>
  );
}
