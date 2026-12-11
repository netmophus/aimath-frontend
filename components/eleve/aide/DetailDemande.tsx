"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Headset, MessageSquare } from "lucide-react";

import { ApiError } from "@/lib/api";
import { dateFr, etatReponse, libelleMatiere } from "@/lib/aide";
import { getMaDemande, pieceJointeEleve, type Demande } from "@/lib/aideApi";
import { useAuth } from "@/lib/auth";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import { CONFIG_TYPE } from "./configTypes";
import { BOUTON_SECONDAIRE, CARTE, EtatVide, IconeType, Message, PastilleStatut } from "./ui";

function Info({ libelle, children }: { libelle: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ac-texte-2">{libelle}</dt>
      <dd className="break-words text-sm font-medium text-ac-texte">{children}</dd>
    </div>
  );
}

function initiales(nom: string): string {
  return nom.split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0]?.toUpperCase()).join("") || "E";
}

export default function DetailDemande({ id }: { id: number }) {
  const { user } = useAuth();
  const [demande, setDemande] = useState<Demande | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    let url: string | null = null;
    getMaDemande(id)
      .then(async (d) => {
        if (!actif) return;
        setDemande(d);
        if (d.a_piece_jointe) {
          try {
            const blob = await pieceJointeEleve(id);
            if (!actif) return;
            url = URL.createObjectURL(blob);
            setImage(url);
          } catch {
            /* l'image reste absente : le texte et la réponse restent lisibles */
          }
        }
      })
      .catch((e) => {
        if (!actif) return;
        if (e instanceof ApiError && e.status === 404) setIntrouvable(true);
        else setErreur("Chargement impossible. Réessaie.");
      });
    return () => {
      actif = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  const config = demande ? CONFIG_TYPE[demande.type] : null;
  const nomEleve = user ? `${user.prenom ?? ""} ${user.nom ?? ""}`.trim() : "";

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <FilAriane
        elements={[
          { libelle: "Aide", href: "/eleve/aide" },
          { libelle: "Mes demandes", href: "/eleve/aide/demandes" },
          { libelle: "Détail" },
        ]}
      />

      {introuvable && (
        <EtatVide titre="Demande introuvable" description="Cette demande n'existe pas ou n'est pas accessible avec ton compte.">
          <Link href="/eleve/aide/demandes" className={BOUTON_SECONDAIRE}>Mes demandes</Link>
        </EtatVide>
      )}
      {erreur && <Message ton="erreur">{erreur}</Message>}
      {!erreur && !introuvable && !demande && <p role="status" className="text-sm text-ac-texte-2">Chargement…</p>}

      {demande && config && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.fond} ${config.texte}`}>
                <IconeType type={demande.type} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[26px]">{config.titreFormulaire}</h1>
                <p className="text-sm text-ac-texte-2">Envoyée le {dateFr(demande.cree_le)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <PastilleStatut statut={demande.statut} />
              <Link href="/eleve/aide/demandes" className={BOUTON_SECONDAIRE}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour
              </Link>
            </div>
          </div>

          <section aria-label="Informations" className={`${CARTE} p-4`}>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Info libelle="Type">{CONFIG_TYPE[demande.type].titreCarte}</Info>
              {demande.matiere && <Info libelle="Matière">{libelleMatiere(demande.matiere.nom)}</Info>}
              {demande.lecon && <Info libelle="Leçon">{demande.lecon.nom}</Info>}
              <Info libelle="Envoyée le">{dateFr(demande.cree_le)}</Info>
              <Info libelle="État">{etatReponse(demande)}</Info>
            </dl>
          </section>

          <section aria-label="Échange" className="flex flex-col gap-3">
            <article className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ac-teinte-bleue text-xs font-bold text-ac-bleu">
                {nomEleve ? initiales(nomEleve) : <MessageSquare className="h-4 w-4" />}
              </span>
              <div className={`min-w-0 flex-1 rounded-2xl border p-3 ${config.fond} ${config.bordure}`}>
                <p className="text-xs font-semibold text-ac-texte-2">Toi · {dateFr(demande.cree_le)}</p>
                {/* Texte brut : les retours à la ligne sont conservés, aucun HTML n'est interprété. */}
                <p className="mt-1 whitespace-pre-wrap break-words text-[15px] text-ac-texte">{demande.message}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {image && <img src={image} alt="Image jointe à ta demande" className="mt-2 max-h-80 w-fit max-w-full rounded-xl border border-ac-bord" />}
              </div>
            </article>

            {demande.a_reponse ? (
              <article className="flex items-start gap-3">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2448D8] text-white">
                  <Headset className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 rounded-2xl border border-ac-bord bg-ac-carte p-3">
                  <p className="text-xs font-semibold text-ac-texte-2">
                    Équipe Fahimta{demande.reponse_le ? ` · ${dateFr(demande.reponse_le)}` : ""}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-[15px] text-ac-texte">{demande.reponse}</p>
                </div>
              </article>
            ) : (
              <p className="rounded-xl border border-dashed border-ac-bord bg-ac-carte-douce p-3 text-sm text-ac-texte-2">
                {etatReponse(demande)}.
                {demande.statut === "traitee" && demande.traitee_le ? ` Traitée le ${dateFr(demande.traitee_le)}.` : ""}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
