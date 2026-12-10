import type { ThemeEleve } from "@/lib/eleveApi";
import LigneNotion from "./LigneNotion";

interface ChapitresThemeProps {
  theme: ThemeEleve;
  idsTelecharges: Set<number>;
  abonnementActif: boolean;
}

/**
 * Chapitres d'un thème et leurs notions, dans l'ordre renvoyé par l'API (champ `ordre`, jamais reclassé ici).
 * Un thème sans chapitre, ou un chapitre sans notion, affiche un message plutôt qu'un bloc vide.
 */
export default function ChapitresTheme({ theme, idsTelecharges, abonnementActif }: ChapitresThemeProps) {
  if (theme.chapitres.length === 0) {
    return <p className="px-1 py-2 text-sm text-ac-texte-2">Les chapitres de ce thème arrivent bientôt.</p>;
  }
  return (
    <div className={`grid gap-x-6 gap-y-4 ${theme.chapitres.length > 1 ? "xl:grid-cols-2" : ""}`}>
      {theme.chapitres.map((chapitre) => (
        <section key={chapitre.id} aria-label={chapitre.titre} className="flex min-w-0 flex-col gap-2">
          <h3 className="break-words text-[15px] font-bold leading-snug text-ac-texte">{chapitre.titre}</h3>
          {chapitre.notions.length === 0 ? (
            <p className="text-sm text-ac-texte-2">Les notions de ce chapitre arrivent bientôt.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {chapitre.notions.map((notion, index) => (
                <LigneNotion
                  key={notion.id}
                  notion={notion}
                  numero={index + 1}
                  telechargee={notion.lecon_id !== null && idsTelecharges.has(notion.lecon_id)}
                  abonnementActif={abonnementActif}
                />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
