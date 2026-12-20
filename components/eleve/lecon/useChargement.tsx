"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { IconAlertTriangle, IconRefresh } from "@tabler/icons-react";

import { erreurAffichable, estAnnulation, type ErreurAffichable } from "@/lib/lecon/chargement";

export type EtatChargement<T> =
  | { statut: "chargement" }
  | { statut: "ok"; donnees: T }
  | { statut: "erreur"; erreur: ErreurAffichable };

interface Resultat<T> {
  etat: EtatChargement<T>;
  reessayer: () => void;
}

/**
 * Charge une donnée à la demande : annule la requête quand la clé change ou que le composant disparaît, ne relance
 * jamais seul (une erreur reste affichée jusqu'à « Réessayer »), et lit sans attente un contenu déjà en cache.
 * `lecture` doit être stable (useCallback) : elle est dans les dépendances de l'effet.
 */
export function useChargement<T>(cle: string, lecture: (signal: AbortSignal) => Promise<T>, enCache?: () => T | undefined): Resultat<T> {
  const [tentative, setTentative] = useState(0);
  const [recu, setRecu] = useState<{ cle: string; tentative: number; etat: EtatChargement<T> } | null>(null);

  useEffect(() => {
    const controleur = new AbortController();
    lecture(controleur.signal).then(
      (donnees) => setRecu({ cle, tentative, etat: { statut: "ok", donnees } }),
      (erreur: unknown) => {
        if (estAnnulation(erreur) || controleur.signal.aborted) return;
        setRecu({ cle, tentative, etat: { statut: "erreur", erreur: erreurAffichable(erreur) } });
      }
    );
    return () => controleur.abort();
  }, [cle, lecture, tentative]);

  const direct = enCache?.();
  const etat: EtatChargement<T> =
    direct !== undefined ? { statut: "ok", donnees: direct } : recu && recu.cle === cle && recu.tentative === tentative ? recu.etat : { statut: "chargement" };

  return { etat, reessayer: () => setTentative((n) => n + 1) };
}

export function SqueletteChargement({ libelle = "Chargement", hauteur = "h-56" }: { libelle?: string; hauteur?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={libelle} className="flex flex-col gap-3">
      <div className="h-6 w-2/5 animate-pulse rounded-full bg-fh-sable/70" />
      <div className={`${hauteur} animate-pulse rounded-3xl bg-fh-sable/50`} />
    </div>
  );
}

export function MessageErreur({ erreur, onReessayer, nom = "Ce contenu" }: { erreur: ErreurAffichable; onReessayer?: () => void; nom?: string }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-fh-orange/30 bg-fh-accent/30 px-5 py-6 text-center">
      <IconAlertTriangle size={28} stroke={1.8} aria-hidden="true" className="text-fh-orange-fonce" />
      <p className="max-w-md text-sm font-medium text-fh-bleu">{erreur.message}</p>
      <p className="text-xs text-fh-ardoise">Le reste de la leçon reste utilisable : {nom} n&apos;a simplement pas pu s&apos;afficher.</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {erreur.reessayable && onReessayer && (
          <button
            type="button"
            onClick={onReessayer}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fh-orange px-5 text-sm font-semibold text-white hover:bg-fh-orange-fonce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
          >
            <IconRefresh size={18} stroke={2} aria-hidden="true" />
            Réessayer
          </button>
        )}
        {erreur.statut === 401 && (
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-full border border-fh-bleu/30 px-5 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/60">
            Se reconnecter
          </Link>
        )}
        {erreur.statut === 403 && (
          <Link href="/eleve/abonnement" className="inline-flex min-h-11 items-center rounded-full bg-fh-orange px-5 text-sm font-semibold text-white hover:bg-fh-orange-fonce">
            Activer mon abonnement
          </Link>
        )}
      </div>
    </div>
  );
}

/** Affiche le squelette, l'erreur (avec « Réessayer ») ou le contenu chargé. */
export function ZoneChargement<T>({
  resultat,
  libelle,
  nom,
  hauteur,
  children,
}: {
  resultat: Resultat<T>;
  libelle?: string;
  nom?: string;
  hauteur?: string;
  children: (donnees: T) => ReactNode;
}) {
  const { etat, reessayer } = resultat;
  if (etat.statut === "chargement") return <SqueletteChargement libelle={libelle} hauteur={hauteur} />;
  if (etat.statut === "erreur") return <MessageErreur erreur={etat.erreur} onReessayer={reessayer} nom={nom} />;
  return <>{children(etat.donnees)}</>;
}
