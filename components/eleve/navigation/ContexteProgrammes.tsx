"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { getMonProgramme, type ProgrammeEleve } from "@/lib/eleveApi";

interface EtatProgrammes {
  programmes: ProgrammeEleve[];
  chargement: boolean;
  erreur: boolean;
  /** Programme actuellement consulté (page programme ou leçon) — sert à repérer la matière active dans la barre latérale. */
  programmeActifId: number | null;
  definirProgrammeActif: (id: number | null) => void;
}

const Contexte = createContext<EtatProgrammes | null>(null);

/**
 * Charge UNE fois les programmes de la classe de l'élève (GET existant getMonProgramme) et les partage à la barre
 * latérale et aux pages de navigation pédagogique : pas d'appel redondant par carte ou par page. Monté dans le layout
 * élève, donc recréé à chaque connexion (aucune donnée d'un autre compte ne survit à une déconnexion).
 */
export function FournisseurProgrammes({ children }: { children: ReactNode }) {
  const [programmes, setProgrammes] = useState<ProgrammeEleve[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [programmeActifId, definirProgrammeActif] = useState<number | null>(null);

  useEffect(() => {
    let actif = true;
    getMonProgramme()
      .then((donnees) => {
        if (actif) setProgrammes(donnees);
      })
      .catch(() => {
        if (actif) setErreur(true);
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
    };
  }, []);

  const valeur = useMemo(
    () => ({ programmes, chargement, erreur, programmeActifId, definirProgrammeActif }),
    [programmes, chargement, erreur, programmeActifId]
  );
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useProgrammes(): EtatProgrammes {
  const valeur = useContext(Contexte);
  if (!valeur) throw new Error("useProgrammes doit être utilisé sous FournisseurProgrammes.");
  return valeur;
}

/** À appeler par une page qui connaît son programme : la matière correspondante est marquée active dans la barre latérale. */
export function useDeclarerProgrammeActif(id: number | null): void {
  const { definirProgrammeActif } = useProgrammes();
  useEffect(() => {
    definirProgrammeActif(id);
    return () => definirProgrammeActif(null);
  }, [id, definirProgrammeActif]);
}
