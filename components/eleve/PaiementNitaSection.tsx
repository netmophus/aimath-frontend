"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, Loader2, Smartphone } from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  PLANS_NITA,
  initierPaiementNita,
  verifierPaiementNita,
  type PlanNita,
} from "@/lib/eleveApi";
import type { PaiementEnAttente } from "@/components/eleve/StatutAbonnement";

type Etape = "choix" | "attente" | "succes";

const INTERVALLE_POLL_MS = 5000;

const BOUTON_PRINCIPAL =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ac-orange-bouton px-5 text-[15px] font-bold text-white transition-colors hover:bg-ac-orange-bouton-survol focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-orange disabled:cursor-not-allowed disabled:bg-ac-bord disabled:text-ac-texte-2 disabled:hover:bg-ac-bord";

/**
 * Section "Payer avec NITA" — second moyen (avec la carte Fahimta) de créditer l'abonnement. Le polling automatique ET
 * le bouton "J'ai payé, vérifier" appellent TOUS LES DEUX /nita/verifier/, qui ré-interroge activement NITA côté
 * serveur avant de créditer quoi que ce soit (jamais une simple relecture optimiste de /me/) — idempotent, donc sans
 * risque à répéter automatiquement toutes les 5s. Rien n'est lancé à l'affichage : le paiement ne démarre qu'au clic.
 * `onAttente` signale à la page un paiement initié mais pas encore confirmé (référence et montant réels).
 */
export default function PaiementNitaSection({ onAttente }: { onAttente?: (paiement: PaiementEnAttente | null) => void }) {
  const { updateUser } = useAuth();
  const [plan] = useState<PlanNita>(PLANS_NITA[0]);

  const [etape, setEtape] = useState<Etape>("choix");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [messageSucces, setMessageSucces] = useState<string | null>(null);

  const [reference, setReference] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Verrou synchrone contre le double clic sur « Payer » (un second initier créerait une seconde référence).
  const verrouPaiement = useRef(false);

  function arreterPoll() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  // Nettoyage à la fermeture/au démontage — jamais de polling orphelin.
  useEffect(() => arreterPoll, []);

  useEffect(() => {
    onAttente?.(etape === "attente" && reference ? { reference, montant: plan.montant } : null);
  }, [etape, reference, plan.montant, onAttente]);

  async function verifier(requestIdActuel: string, depuisPoll: boolean) {
    try {
      const reponse = await verifierPaiementNita(requestIdActuel);
      if (reponse.confirme) {
        arreterPoll();
        updateUser({
          aUnAbonnementActif: true,
          abonnementActifJusquAu: reponse.abonnement_actif_jusqu_au ?? null,
        });
        setMessageSucces(reponse.message);
        setEtape("succes");
        return;
      }
      // Pas encore confirmé : rien d'anormal pendant le polling silencieux,
      // seul un clic explicite sur "Vérifier maintenant" affiche le message.
      if (!depuisPoll) setErreur(reponse.message);
    } catch (error) {
      const texte = error instanceof ApiError ? error.message : "NITA est injoignable pour l'instant.";
      // Le polling silencieux n'affiche pas une erreur réseau transitoire à
      // chaque tick (ça reviendrait 5s plus tard tout seul) — seul un clic
      // explicite remonte l'erreur immédiatement.
      if (!depuisPoll) setErreur(texte);
    }
  }

  async function handlePayer() {
    if (verrouPaiement.current) return;
    verrouPaiement.current = true;
    setErreur(null);
    setEnCours(true);
    try {
      const reponse = await initierPaiementNita(plan.id);
      setReference(reponse.reference);
      setRequestId(reponse.requestId);
      setEtape("attente");

      arreterPoll();
      pollRef.current = setInterval(() => {
        verifier(reponse.requestId, true);
      }, INTERVALLE_POLL_MS);
    } catch (error) {
      setErreur(error instanceof ApiError ? error.message : "Impossible de démarrer le paiement NITA.");
    } finally {
      verrouPaiement.current = false;
      setEnCours(false);
    }
  }

  async function handleVerifierMaintenant() {
    if (!requestId) return;
    setErreur(null);
    setEnCours(true);
    try {
      await verifier(requestId, false);
    } finally {
      setEnCours(false);
    }
  }

  function handleAnnuler() {
    arreterPoll();
    setEtape("choix");
    setReference(null);
    setRequestId(null);
    setErreur(null);
  }

  const messageErreur = erreur && (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
      <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span className="min-w-0">{erreur}</span>
    </p>
  );

  return (
    <section
      aria-labelledby="titre-nita"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-ac-bord border-t-4 border-t-ac-orange bg-ac-carte p-5"
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ac-orange-bouton text-white">
          <Smartphone className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 id="titre-nita" className="text-lg font-bold leading-tight text-ac-texte">
            Payer avec NITA
          </h2>
          <p className="text-[13px] text-ac-texte-2">Active ton abonnement grâce au paiement mobile par référence.</p>
        </div>
      </div>

      {etape === "choix" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-ac-abo-bord bg-ac-abo-fond px-4 py-3">
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-ac-texte">Abonnement {plan.label.toLowerCase()}</p>
              <p className="text-[13px] text-ac-texte-2">
                {plan.duree_jours} jours · Accès aux cours pendant {plan.duree_jours} jours.
              </p>
            </div>
            <p className="shrink-0 text-[28px] font-extrabold leading-none text-ac-abo-texte">
              {plan.montant.toLocaleString("fr-FR")} <span className="text-base font-bold">FCFA</span>
            </p>
          </div>

          {messageErreur}

          <button type="button" onClick={handlePayer} disabled={enCours} aria-busy={enCours} className={BOUTON_PRINCIPAL}>
            {enCours ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />}
            {enCours ? "Démarrage..." : "Payer avec NITA"}
          </button>
        </>
      )}

      {etape === "attente" && reference && (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-dashed border-ac-orange bg-ac-abo-fond px-4 py-3 text-center">
            <p className="text-[13px] font-semibold text-ac-texte-2">Référence à payer</p>
            <p className="mt-0.5 break-all font-mono text-xl font-extrabold text-ac-texte sm:text-2xl">{reference}</p>
            <p className="mt-1 text-[13px] font-semibold text-ac-abo-texte">{plan.montant.toLocaleString("fr-FR")} FCFA</p>
          </div>

          <p className="flex items-start gap-2 text-sm text-ac-texte">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ac-orange" aria-hidden="true" />
            <span>
              Ouvre <strong>MYNITA</strong> (ou présente-toi au guichet NITA) et paie cette référence. Ton abonnement s&apos;active
              automatiquement dès la confirmation du paiement.
            </span>
          </p>

          {messageErreur}

          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleVerifierMaintenant} disabled={enCours} aria-busy={enCours} className={`${BOUTON_PRINCIPAL} flex-1 sm:w-auto`}>
              {enCours && <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />}
              {enCours ? "Vérification..." : "J'ai payé, vérifier"}
            </button>
            <button
              type="button"
              onClick={handleAnnuler}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-ac-bord px-5 text-[15px] font-semibold text-ac-texte transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {etape === "succes" && messageSucces && (
        <div className="flex flex-col gap-3">
          <p role="status" className="flex items-start gap-2 rounded-xl bg-ac-succes-teinte px-3.5 py-2.5 text-sm font-semibold text-ac-succes-texte">
            <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="min-w-0">{messageSucces}</span>
          </p>
          <Link
            href="/eleve"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-ac-bord px-5 text-[15px] font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
          >
            Accéder à mes cours
          </Link>
        </div>
      )}
    </section>
  );
}
