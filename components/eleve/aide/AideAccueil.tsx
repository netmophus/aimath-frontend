"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, Plus } from "lucide-react";

import { ApiError } from "@/lib/api";
import { LIMITE_LISTE, TYPES, compterDemandes } from "@/lib/aide";
import { listerMesDemandes, type Demande } from "@/lib/aideApi";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import CarteDemande from "./CarteDemande";
import { CONFIG_TYPE } from "./configTypes";
import { BOUTON_PRIMAIRE, BOUTON_SECONDAIRE, CARTE, EnTete, EtatVide, Message } from "./ui";

function Compteur({ valeur, libelle }: { valeur: number | null; libelle: string }) {
  return (
    <div className="rounded-xl border border-ac-bord bg-ac-carte-douce px-3 py-2">
      <p className="text-xl font-bold leading-tight text-ac-texte">{valeur ?? "–"}</p>
      <p className="text-xs text-ac-texte-2">{libelle}</p>
    </div>
  );
}

export default function AideAccueil() {
  const [demandes, setDemandes] = useState<Demande[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    listerMesDemandes()
      .then((d) => actif && (setDemandes(d), setErreur(null)))
      .catch((e) => actif && setErreur(e instanceof ApiError ? e.message : "Chargement impossible. Réessaie."));
    return () => { actif = false; };
  }, [essai]);

  // Tant que la liste n'est pas là (chargement ou échec), aucun compteur n'est affiché : jamais de « 0 » trompeur.
  const compteurs = demandes ? compterDemandes(demandes) : null;
  const recentes = demandes?.slice(0, 3) ?? [];
  const tronquee = demandes !== null && demandes.length >= LIMITE_LISTE;

  return (
    <div className="flex w-full flex-col gap-4">
      <FilAriane elements={[{ libelle: "Accueil", href: "/eleve" }, { libelle: "Aide" }]} />
      <EnTete icone={Headphones} titre="Centre d'assistance" description="Une question, une erreur ou une idée ?" />

      <nav aria-label="Types de demande" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {TYPES.map((t) => {
          const c = CONFIG_TYPE[t];
          const Icone = c.icone;
          return (
            <Link
              key={t}
              href={`/eleve/aide/nouvelle?type=${t}`}
              className={`group flex flex-col gap-3 rounded-2xl border bg-ac-carte p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${c.bordure} ${c.bordureSurvol} ${c.focus}`}
            >
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.fond} ${c.texte}`}>
                  <Icone className="h-5 w-5" />
                </span>
                <span className="text-base font-bold text-ac-texte">{c.titreCarte}</span>
              </span>
              <span className="text-sm text-ac-texte-2">{c.descriptionCarte}</span>
              <span className={`mt-auto inline-flex items-center gap-1.5 text-sm font-semibold ${c.texte}`}>
                {c.actionCarte}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </nav>

      <section aria-labelledby="titre-mes-demandes" className={`${CARTE} flex flex-col gap-4 p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="titre-mes-demandes" className="text-lg font-bold text-ac-texte">Mes demandes</h2>
            <p className="text-sm text-ac-texte-2">Retrouve tes demandes et les réponses reçues.</p>
          </div>
          {demandes && demandes.length > 0 && (
            <Link href="/eleve/aide/demandes" className={BOUTON_SECONDAIRE}>
              Voir toutes mes demandes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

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

        {demandes && demandes.length > 0 && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Compteur valeur={compteurs?.total ?? null} libelle={tronquee ? `Demandes (${LIMITE_LISTE} récentes)` : "Demandes"} />
              <Compteur valeur={compteurs?.enAttente ?? null} libelle="En attente" />
              <Compteur valeur={compteurs?.avecReponse ?? null} libelle="Avec réponse" />
            </div>
            <ul className="flex flex-col gap-2">
              {recentes.map((d) => (
                <li key={d.id}>
                  <CarteDemande demande={d} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
