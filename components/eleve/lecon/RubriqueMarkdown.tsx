"use client";

import { useCallback } from "react";

import MurDeblocage from "@/components/eleve/MurDeblocage";
import SujetExamenLecture from "@/components/eleve/SujetExamenLecture";
import { IDENTITES_RUBRIQUES } from "@/components/eleve/teintesLecon";
import type { CleRubrique } from "@/lib/eleveApi";
import { lireCache } from "@/lib/lecon/chargement";
import type { FournisseurContenu } from "@/lib/lecon/fournisseur";
import { MESSAGE_RUBRIQUE_VIDE, aDuTexte, type RubriqueId } from "@/lib/lecon/rubriques";
import PartiesProgressives from "./PartiesProgressives";
import { useChargement, ZoneChargement } from "./useChargement";

interface Props {
  fournisseur: FournisseurContenu;
  cle: CleRubrique;
  /** Rubrique du menu dont on reprend la couleur et l'icône. */
  identite: RubriqueId;
  onTermeClick?: (slug: string) => void;
  mode?: "auto" | "catalogue";
  nomPartie?: string;
  ecarter?: (titre: string) => boolean;
  /** Texte affiché si le serveur renvoie la rubrique vide. */
  messageVide?: string;
}

/**
 * Charge le texte d'UNE rubrique au moment où elle est affichée, puis le rend partie par partie. Une rubrique que le
 * serveur a verrouillée arrive vide : mur d'abonnement, jamais un contenu masqué.
 */
export default function RubriqueMarkdown({ fournisseur, cle, identite, onTermeClick, mode = "auto", nomPartie, ecarter, messageVide = MESSAGE_RUBRIQUE_VIDE }: Props) {
  const lecture = useCallback((signal: AbortSignal) => fournisseur.rubrique(cle, signal), [fournisseur, cle]);
  const cleCache = fournisseur.cle(`rub:${cle}`);
  const resultat = useChargement(cleCache, lecture, () => lireCache(cleCache));
  const { couleur, icone } = IDENTITES_RUBRIQUES[identite];

  return (
    <ZoneChargement resultat={resultat} libelle="Chargement de la rubrique" nom="Cette rubrique" hauteur="h-72">
      {(rub) => {
        if (cle === "examen") {
          if (rub.verrouille && !aDuTexte(rub.contenu)) return <MurDeblocage />;
          return <SujetExamenLecture contenu={rub.contenu} corrigeVerrouille={rub.sujet_corrige_verrouille === true} onTermeClick={onTermeClick} />;
        }
        if (rub.verrouille && !aDuTexte(rub.contenu)) return <MurDeblocage sujet="Cette rubrique" compact />;
        if (!aDuTexte(rub.contenu)) return <p className="text-base text-slate-600">{messageVide}</p>;
        return (
          <PartiesProgressives
            key={`${fournisseur.cle("")}${cle}`}
            markdown={rub.contenu}
            couleur={couleur}
            icone={icone}
            mode={mode}
            nomPartie={nomPartie}
            onTermeClick={onTermeClick}
            ecarter={ecarter}
          />
        );
      }}
    </ZoneChargement>
  );
}
