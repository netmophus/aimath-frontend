"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getMesLecons, getMonProgramme, type LeconListeEleve, type ProgrammeEleve } from "@/lib/eleveApi";
import { matiereResolvable, libelleCourtMatiere } from "@/lib/resoudre";
import CarteAbonnement from "@/components/eleve/accueil/CarteAbonnement";
import CarteHorsLigne from "@/components/eleve/accueil/CarteHorsLigne";
import CarteReprendreLecon from "@/components/eleve/accueil/CarteReprendreLecon";
import CarteResoudreAccueil from "@/components/eleve/accueil/CarteResoudreAccueil";
import EnTeteAccueil from "@/components/eleve/accueil/EnTeteAccueil";
import GrilleMatieres from "@/components/eleve/accueil/GrilleMatieres";
import StatistiquesAccueil from "@/components/eleve/accueil/StatistiquesAccueil";
import InstallationPwaBouton from "@/components/eleve/InstallationPwaBouton";

/**
 * Tableau de bord de l'élève. Mêmes données et mêmes appels d'API qu'avant la refonte (mon-programme, mes-lecons) ;
 * seule la présentation change. La navigation (barre latérale ou barre basse) est fournie par le layout.
 */
export default function EleveDashboardPage() {
  const { user } = useAuth();

  const [programmes, setProgrammes] = useState<ProgrammeEleve[]>([]);
  const [chargementProgrammes, setChargementProgrammes] = useState(true);
  const [erreurProgrammes, setErreurProgrammes] = useState<string | null>(null);

  // « Reprendre ma leçon » : pas de suivi de consultation pour l'instant — proxy = la 1re leçon publiée de la classe.
  // Best-effort : un échec bascule sur la carte de repli, sans jamais bloquer le reste du tableau de bord.
  const [leconAReprendre, setLeconAReprendre] = useState<LeconListeEleve | null>(null);
  const [chargementReprendre, setChargementReprendre] = useState(true);

  useEffect(() => {
    let actif = true;

    async function chargerProgrammes() {
      setChargementProgrammes(true);
      setErreurProgrammes(null);
      try {
        const data = await getMonProgramme();
        if (actif) setProgrammes(data);
      } catch (error) {
        if (actif) {
          setErreurProgrammes(error instanceof ApiError ? error.message : "Impossible de charger ton programme.");
        }
      } finally {
        if (actif) setChargementProgrammes(false);
      }
    }

    async function chargerReprendre() {
      setChargementReprendre(true);
      try {
        const data = await getMesLecons();
        if (actif) setLeconAReprendre(data[0] ?? null);
      } catch {
        if (actif) setLeconAReprendre(null);
      } finally {
        if (actif) setChargementReprendre(false);
      }
    }

    chargerProgrammes();
    chargerReprendre();
    return () => {
      actif = false;
    };
  }, []);

  const classe = user?.serie ? `${user.niveau} ${user.serie}` : (user?.niveau ?? null);

  // Une seule matière : on peut désigner sa page programme et illustrer la carte « Reprendre ma leçon ».
  const programmeUnique = programmes.length === 1 ? programmes[0] : null;
  const hrefUniqueMatiere = programmeUnique ? `/eleve/programmes/${programmeUnique.id}` : null;
  const matiereUnique = programmeUnique ? matiereResolvable(programmeUnique.matiere.nom) : null;
  const matiereUniqueNom = programmeUnique ? libelleCourtMatiere(programmeUnique.matiere.nom) : null;

  // Leçons publiées de la classe (somme des programmes) : ni leçons terminées, ni leçons accessibles selon l'abonnement.
  const donneesProgrammes = !chargementProgrammes && !erreurProgrammes;
  const nbLecons = donneesProgrammes ? programmes.reduce((somme, p) => somme + p.nb_lecons_publiees, 0) : null;
  const nbMatieres = donneesProgrammes ? programmes.length : null;

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4 px-4 pb-24 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:gap-5 lg:px-7 lg:pb-8 lg:pt-6">
      <EnTeteAccueil prenom={user?.prenom ?? ""} classe={classe} />

      <div className="lg:hidden">
        <CarteAbonnement actif={user?.aUnAbonnementActif ?? false} echeance={user?.abonnementActifJusquAu ?? null} variante="mobile" />
      </div>

      <StatistiquesAccueil nbLecons={nbLecons} nbMatieres={nbMatieres} classe={classe} />

      <InstallationPwaBouton />

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:gap-5">
        {chargementReprendre ? (
          <div className="min-h-[210px] animate-pulse rounded-2xl bg-ac-bord/70" aria-busy="true" aria-label="Chargement" />
        ) : (
          <CarteReprendreLecon
            lecon={leconAReprendre}
            hrefProgramme={hrefUniqueMatiere}
            matiere={matiereUnique}
            matiereNom={matiereUniqueNom}
          />
        )}
        <CarteResoudreAccueil programmes={programmes} />
      </div>

      <GrilleMatieres programmes={programmes} chargement={chargementProgrammes} erreur={erreurProgrammes} />

      <CarteHorsLigne />
    </div>
  );
}
