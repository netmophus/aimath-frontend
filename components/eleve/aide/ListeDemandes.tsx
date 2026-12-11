"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ListChecks, Plus, Search } from "lucide-react";

import { ApiError } from "@/lib/api";
import {
  FILTRES_VIDES,
  LIBELLE_STATUT,
  LIBELLE_TYPE,
  LIMITE_LISTE,
  TYPES,
  compterDemandes,
  filtrerDemandes,
  libelleMatiere,
  type FiltresDemandes,
  type StatutDemande,
  type TypeDemande,
} from "@/lib/aide";
import { listerMesDemandes, type Demande } from "@/lib/aideApi";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import CarteDemande from "./CarteDemande";
import { BOUTON_PRIMAIRE, BOUTON_SECONDAIRE, CARTE, CHAMP, EnTete, EtatVide, Message } from "./ui";

const STATUTS: StatutDemande[] = ["recue", "en_cours", "traitee"];

function Indicateur({ valeur, libelle }: { valeur: number; libelle: string }) {
  return (
    <div className="rounded-xl border border-ac-bord bg-ac-carte px-3 py-2">
      <p className="text-xl font-bold leading-tight text-ac-texte">{valeur}</p>
      <p className="text-xs text-ac-texte-2">{libelle}</p>
    </div>
  );
}

export default function ListeDemandes({ envoyee }: { envoyee: boolean }) {
  const [demandes, setDemandes] = useState<Demande[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [essai, setEssai] = useState(0);
  const [filtres, setFiltres] = useState<FiltresDemandes>(FILTRES_VIDES);

  useEffect(() => {
    let actif = true;
    listerMesDemandes()
      .then((d) => actif && (setDemandes(d), setErreur(null)))
      .catch((e) => actif && setErreur(e instanceof ApiError ? e.message : "Chargement impossible. Réessaie."));
    return () => { actif = false; };
  }, [essai]);

  const compteurs = demandes ? compterDemandes(demandes) : null;
  const visibles = useMemo(() => (demandes ? filtrerDemandes(demandes, filtres) : []), [demandes, filtres]);
  // Matières réellement présentes dans les demandes de l'élève (pas de liste codée en dur).
  const matieres = useMemo(() => {
    const parId = new Map<number, string>();
    demandes?.forEach((d) => d.matiere && parId.set(d.matiere.id, d.matiere.nom));
    return [...parId.entries()].map(([id, nom]) => ({ id: String(id), nom: libelleMatiere(nom) }));
  }, [demandes]);
  const filtresActifs = filtres.recherche.trim() !== "" || filtres.type !== "" || filtres.matiere !== "" || filtres.statut !== "";
  const maj = (partiel: Partial<FiltresDemandes>) => setFiltres((f) => ({ ...f, ...partiel }));

  return (
    <div className="flex w-full flex-col gap-4">
      <FilAriane elements={[{ libelle: "Accueil", href: "/eleve" }, { libelle: "Aide", href: "/eleve/aide" }, { libelle: "Mes demandes" }]} />
      <EnTete
        icone={ListChecks}
        titre="Mes demandes"
        description="Suis tes demandes et consulte les réponses reçues."
        action={
          <Link href="/eleve/aide/nouvelle" className={BOUTON_PRIMAIRE}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouvelle demande
          </Link>
        }
      />

      {envoyee && <Message ton="succes">Demande envoyée. Tu verras la réponse ici.</Message>}

      {erreur && (
        <div className="flex flex-col items-start gap-2">
          <Message ton="erreur">{erreur}</Message>
          <button type="button" onClick={() => { setErreur(null); setEssai((n) => n + 1); }} className={BOUTON_SECONDAIRE}>
            Réessayer
          </button>
        </div>
      )}

      {!erreur && demandes === null && <p role="status" className="text-sm text-ac-texte-2">Chargement de tes demandes…</p>}

      {demandes && demandes.length === 0 && (
        <EtatVide titre="Aucune demande pour le moment" description="Tes questions, signalements et suggestions apparaîtront ici.">
          <Link href="/eleve/aide/nouvelle" className={BOUTON_PRIMAIRE}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouvelle demande
          </Link>
        </EtatVide>
      )}

      {demandes && demandes.length > 0 && compteurs && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Indicateur valeur={compteurs.total} libelle="Demandes" />
            <Indicateur valeur={compteurs.enAttente} libelle="En attente" />
            <Indicateur valeur={compteurs.avecReponse} libelle="Avec réponse" />
          </div>

          <section aria-label="Recherche et filtres" className={`${CARTE} grid grid-cols-2 gap-2 p-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]`}>
            <div className="relative col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ac-texte-2" aria-hidden="true" />
              <input
                type="search"
                value={filtres.recherche}
                onChange={(e) => maj({ recherche: e.target.value })}
                placeholder="Rechercher dans mes demandes"
                aria-label="Rechercher dans mes demandes"
                className={`${CHAMP} pl-9`}
              />
            </div>
            <select aria-label="Type de demande" value={filtres.type} onChange={(e) => maj({ type: e.target.value as TypeDemande | "" })} className={CHAMP}>
              <option value="">Tous les types</option>
              {TYPES.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
            </select>
            <select aria-label="Matière" value={filtres.matiere} onChange={(e) => maj({ matiere: e.target.value })} className={CHAMP}>
              <option value="">Toutes les matières</option>
              {matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
            </select>
            <select aria-label="Statut" value={filtres.statut} onChange={(e) => maj({ statut: e.target.value as StatutDemande | "" })} className={CHAMP}>
              <option value="">Tous les statuts</option>
              {STATUTS.map((s) => <option key={s} value={s}>{LIBELLE_STATUT[s]}</option>)}
            </select>
            <select aria-label="Tri" value={filtres.tri} onChange={(e) => maj({ tri: e.target.value as FiltresDemandes["tri"] })} className={CHAMP}>
              <option value="recentes">Plus récentes</option>
              <option value="anciennes">Plus anciennes</option>
            </select>
          </section>

          <p className="text-xs text-ac-texte-2" aria-live="polite">
            {visibles.length} demande{visibles.length > 1 ? "s" : ""} affichée{visibles.length > 1 ? "s" : ""}
            {demandes.length >= LIMITE_LISTE && ` · la recherche et les filtres portent sur tes ${LIMITE_LISTE} demandes les plus récentes`}
          </p>

          {visibles.length === 0 ? (
            <EtatVide titre="Aucun résultat" description="Aucune demande ne correspond à ces filtres.">
              {filtresActifs && (
                <button type="button" onClick={() => setFiltres(FILTRES_VIDES)} className={BOUTON_SECONDAIRE}>
                  Réinitialiser les filtres
                </button>
              )}
            </EtatVide>
          ) : (
            <ul className="grid grid-cols-1 gap-2 xl:grid-cols-2">
              {visibles.map((d) => (
                <li key={d.id}>
                  <CarteDemande demande={d} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
