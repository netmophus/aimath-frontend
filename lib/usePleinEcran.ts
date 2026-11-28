import { useSyncExternalStore, type RefObject } from "react";

const sansAbonnement = () => () => {};

/** Plein écran : API standard sur le conteneur du laboratoire. Bouton masqué quand le navigateur ne la propose pas (ex. iPhone). */
export function usePleinEcran(ref: RefObject<HTMLDivElement | null>) {
  // useSyncExternalStore : valeur serveur « indisponible » (pas d'écart d'hydratation), puis lecture du navigateur.
  const disponible = useSyncExternalStore(
    sansAbonnement,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const actif = useSyncExternalStore(
    (notifier) => {
      document.addEventListener("fullscreenchange", notifier);
      return () => document.removeEventListener("fullscreenchange", notifier);
    },
    () => document.fullscreenElement !== null && document.fullscreenElement === ref.current,
    () => false,
  );

  function basculer() {
    try {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void ref.current?.requestFullscreen();
    } catch {
      // Refus du navigateur : on laisse l'affichage normal, sans message d'erreur.
    }
  }
  return { disponible, actif, basculer };
}
