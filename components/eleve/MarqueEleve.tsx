import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

const LOGO_FILENAME = "fahimta.png";

/**
 * Marque de l'entête élève (fond fh-bleu) : robot sur pastille claire +
 * wordmark "Fahimta" entièrement blanc.
 * Composant serveur dédié (comme components/Logo.tsx, qui lit le système de
 * fichiers et ne doit jamais être importé depuis un fichier "use client" —
 * voir app/eleve/layout.tsx) : pas de réutilisation directe de Logo.tsx ici,
 * son texte n'est pas personnalisable en deux teintes sans changer un
 * composant partagé par d'autres pages (admin, public).
 */
interface MarqueEleveProps {
  /** « entete » : sur fond bleu (texte blanc). « lateral » : sur la barre latérale claire ou sombre (couleurs du thème). */
  variante?: "entete" | "lateral";
}

export default function MarqueEleve({ variante = "entete" }: MarqueEleveProps) {
  const lateral = variante === "lateral";
  const logoPath = path.join(process.cwd(), "public", LOGO_FILENAME);
  const aLeLogo = fs.existsSync(logoPath);

  return (
    <span className="inline-flex items-center gap-2">
      {aLeLogo && (
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full p-1 ${lateral ? "bg-ac-teinte-bleue" : "bg-white/90"}`}>
          <Image
            src={`/${LOGO_FILENAME}`}
            alt="Fahimta"
            width={32}
            height={32}
            priority
            className="h-full w-full object-contain"
          />
        </span>
      )}
      <span className={`text-xl font-bold tracking-tight ${lateral ? "text-ac-texte" : "text-white"}`}>
        Fahimta
      </span>
    </span>
  );
}
