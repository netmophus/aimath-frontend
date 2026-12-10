import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface ElementFilAriane {
  libelle: string;
  /** Absent pour le dernier niveau (la page consultée) ou un niveau sans page propre. */
  href?: string;
}

/**
 * Fil d'Ariane pédagogique : Mes cours > Matière > Thème > … Chaque niveau précédent est un lien quand sa page
 * existe ; le dernier représente la page consultée (aria-current). Les libellés longs sont tronqués visuellement
 * (titre complet en infobulle) pour ne jamais déborder ; sur téléphone, les niveaux intermédiaires sont masqués
 * et seuls le parent direct et la page courante restent visibles.
 */
export default function FilAriane({ elements, clair = false }: { elements: ElementFilAriane[]; clair?: boolean }) {
  // « clair » : pages de lecture, qui restent sur fond clair même en mode sombre (contenu pédagogique clair).
  const secondaire = clair ? "text-slate-600" : "text-ac-texte-2";
  const principal = clair ? "text-[#102A66]" : "text-ac-texte";
  const survol = clair ? "hover:text-[#1D4ED8]" : "hover:text-ac-bleu";
  return (
    <nav aria-label="Fil d'Ariane" className="min-w-0">
      <ol className={`flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-[13px] ${secondaire}`}>
        {elements.map((element, index) => {
          const dernier = index === elements.length - 1;
          const masqueMobile = !dernier && index < elements.length - 2;
          return (
            <li key={`${index}-${element.libelle}`} className={`min-w-0 items-center gap-1 ${masqueMobile ? "hidden sm:flex" : "flex"}`}>
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />}
              {element.href && !dernier ? (
                <Link
                  href={element.href}
                  title={element.libelle}
                  className={`max-w-[16ch] truncate rounded font-medium ${survol} hover:underline focus-visible:outline-2 focus-visible:outline-ac-bleu sm:max-w-[28ch]`}
                >
                  {element.libelle}
                </Link>
              ) : (
                <span
                  title={element.libelle}
                  aria-current={dernier ? "page" : undefined}
                  className={`max-w-[22ch] truncate sm:max-w-[48ch] ${dernier ? `font-semibold ${principal}` : ""}`}
                >
                  {element.libelle}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
