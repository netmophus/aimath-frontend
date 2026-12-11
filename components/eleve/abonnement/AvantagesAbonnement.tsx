import { BookOpen, ClipboardCheck, Download, FlaskConical, type LucideIcon } from "lucide-react";

/**
 * Avantages réellement liés à l'abonnement : le serveur verrouille, pour une leçon payante sans abonnement actif, le cours
 * complet, les démonstrations, les exercices et corrigés, le sujet d'examen, les vidéos, les rubriques de simulation et
 * d'approfondissement et le téléchargement hors-ligne (programme.eleve_serializers.LeconEleveSerializer, programme.acces).
 * Rien ici ne promet d'accès « illimité » ni la résolution assistée des exercices (service distinct, hors abonnement).
 */
const AVANTAGES: { icone: LucideIcon; titre: string; texte: string; teinte: string }[] = [
  { icone: BookOpen, titre: "Cours premium", texte: "Cours complets, démonstrations et vidéos.", teinte: "bg-ac-bleu-profond" },
  { icone: ClipboardCheck, titre: "Exercices et corrigés", texte: "Exercices corrigés et sujets d'examen.", teinte: "bg-ac-orange-bouton" },
  { icone: FlaskConical, titre: "Simulations", texte: "Rubriques de simulation et d'approfondissement.", teinte: "bg-ac-violet-profond" },
  { icone: Download, titre: "Contenus hors-ligne", texte: "Télécharge tes leçons pour les lire sans connexion.", teinte: "bg-ac-succes" },
];

export default function AvantagesAbonnement() {
  return (
    <section aria-labelledby="titre-avantages" className="rounded-2xl border border-ac-bord bg-ac-carte px-5 py-4">
      <h2 id="titre-avantages" className="text-[17px] font-bold text-ac-texte">
        Les avantages de ton abonnement
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-ac-bord">
        {AVANTAGES.map(({ icone: Icone, titre, texte, teinte }) => (
          <li key={titre} className="flex min-w-0 items-start gap-3 lg:px-4 lg:first:pl-0 lg:last:pr-0">
            <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white dark:text-slate-900 ${teinte}`}>
              <Icone className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight text-ac-texte">{titre}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-ac-texte-2">{texte}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
