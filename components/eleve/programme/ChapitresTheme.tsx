import type { ChapitreEleve, ThemeEleve } from "@/lib/eleveApi";
import LigneNotion from "./LigneNotion";

interface ChapitresThemeProps {
  theme: ThemeEleve;
  idsTelecharges: Set<number>;
  abonnementActif: boolean;
}

const normaliser = (t: string) => t.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");

/** Un chapitre dont l'unique notion porte le même titre ne répète pas ce titre : seule la ligne de leçon s'affiche. */
export function titreChapitreRedondant(chapitre: ChapitreEleve): boolean {
  return chapitre.notions.length === 1 && normaliser(chapitre.notions[0].titre) === normaliser(chapitre.titre);
}

/**
 * Chapitres d'un thème, en liste verticale, et leurs notions/leçons, dans l'ordre renvoyé par l'API (champ `ordre`,
 * jamais reclassé). Un chapitre sans notion affiche un message plutôt qu'un bloc vide.
 */
export default function ChapitresTheme({ theme, idsTelecharges, abonnementActif }: ChapitresThemeProps) {
  if (theme.chapitres.length === 0) {
    return <p className="px-1 py-2 text-sm text-ac-texte-2">Les chapitres de ce thème arrivent bientôt.</p>;
  }
  return (
    <div className="flex flex-col gap-5">
      {theme.chapitres.map((chapitre) => {
        const redondant = titreChapitreRedondant(chapitre);
        return (
          <section key={chapitre.id} aria-label={chapitre.titre} className="flex min-w-0 flex-col gap-1.5">
            {!redondant && <h3 className="break-words text-[15px] font-bold leading-snug text-ac-texte">{chapitre.titre}</h3>}
            {chapitre.notions.length === 0 ? (
              <p className="text-sm text-ac-texte-2">Les notions de ce chapitre arrivent bientôt.</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {chapitre.notions.map((notion) => (
                  <li key={notion.id}>
                    <LigneNotion
                      notion={notion}
                      telechargee={notion.lecon_id !== null && idsTelecharges.has(notion.lecon_id)}
                      abonnementActif={abonnementActif}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
