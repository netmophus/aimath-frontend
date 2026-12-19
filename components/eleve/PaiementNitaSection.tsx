"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, Copy, Loader2, RefreshCw, Smartphone, WifiOff } from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  PLANS_NITA,
  initierPaiementNita,
  lireEtatNita,
  annulerPaiementNita,
  verifierPaiementNita,
  type EtatNitaReponse,
  type PaiementNitaApi,
  type PlanNita,
} from "@/lib/eleveApi";
import { ecranPourErreurHttp, ecranPourEtat, libelleValidite, type EcranNita } from "@/lib/paiementNita";
import type { PaiementEnAttente } from "@/components/eleve/StatutAbonnement";

// Pas d'interrogation toutes les 10 s : le serveur rapproche aussi les paiements (callback + tâche planifiée).
const INTERVALLE_POLL_MS = 60000;

const BOUTON_PRINCIPAL =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ac-orange-bouton px-5 text-[15px] font-bold text-white transition-colors hover:bg-ac-orange-bouton-survol focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-orange disabled:cursor-not-allowed disabled:bg-ac-bord disabled:text-ac-texte-2 disabled:hover:bg-ac-bord";
const BOUTON_SECONDAIRE =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-ac-bord px-5 text-[15px] font-semibold text-ac-texte transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu";

/**
 * Section « Payer avec NITA ». Parcours : l'élève génère une référence, la saisit dans MYNITA et paie réellement ; le
 * serveur interroge NITA et ne crédite QUE si NITA prouve l'encaissement. La référence n'est jamais un paiement.
 * Le paiement en attente est retrouvé au rechargement (aucune nouvelle référence inutile). Le polling (10 s, onglet
 * visible seulement) et le bouton « Vérifier mon paiement » appellent le même point serveur, idempotent.
 * `onAttente` signale à la page un paiement initié mais pas encore confirmé (référence et montant réels).
 */
export default function PaiementNitaSection({ onAttente }: { onAttente?: (paiement: PaiementEnAttente | null) => void }) {
  const { updateUser } = useAuth();
  const [plan] = useState<PlanNita>(PLANS_NITA[0]);

  const [ecran, setEcran] = useState<EcranNita>("chargement");
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [messageSucces, setMessageSucces] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const [confirmerAnnulation, setConfirmerAnnulation] = useState(false);
  const [paiement, setPaiement] = useState<PaiementNitaApi | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Verrou synchrone contre le double clic sur « Payer » (le serveur reprend de toute façon la référence en attente).
  const verrou = useRef(false);

  const arreterPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);
  useEffect(() => arreterPoll, [arreterPoll]);

  const verifier = useCallback(
    async (requestId: string, manuel: boolean) => {
      try {
        const r = await verifierPaiementNita(requestId);
        if (r.confirme) {
          arreterPoll();
          updateUser({ aUnAbonnementActif: true, abonnementActifJusquAu: r.abonnement_actif_jusqu_au ?? null });
          setMessageSucces(r.message);
          setEcran("succes");
          return;
        }
        const suite = ecranPourEtat(r.etat);
        if (suite !== "attente") {
          arreterPoll();
          setEcran(suite);
          return;
        }
        if (manuel) {
          setErreur(null);
          setInfo(r.message);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 503) {
          arreterPoll();
          setEcran("desactive");
          return;
        }
        // Erreur transitoire : le polling silencieux ne l'affiche pas ; un clic explicite, si.
        if (manuel) setErreur("NITA est temporairement injoignable. Réessaie dans quelques secondes.");
      }
    },
    [arreterPoll, updateUser],
  );

  const demarrerPoll = useCallback(
    (requestId: string) => {
      arreterPoll();
      pollRef.current = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        void verifier(requestId, false);
      }, INTERVALLE_POLL_MS);
    },
    [arreterPoll, verifier],
  );

  const appliquer = useCallback(
    (etat: EtatNitaReponse) => {
      if (!etat.actif) {
        setEcran("desactive");
        return;
      }
      setPaiement(etat.paiement);
      if (!etat.paiement) {
        setEcran("choix");
        return;
      }
      const suite = ecranPourEtat(etat.paiement.etat);
      setEcran(suite === "succes" ? "choix" : suite);
      if (suite === "attente") {
        demarrerPoll(etat.paiement.requestId);
        void verifier(etat.paiement.requestId, false);
      }
    },
    [demarrerPoll, verifier],
  );

  // Retrouve au chargement le paiement en attente (aucune nouvelle référence inutile).
  useEffect(() => {
    let vivant = true;
    lireEtatNita().then(
      (etat) => vivant && appliquer(etat),
      () => vivant && setEcran("indisponible"),
    );
    return () => {
      vivant = false;
    };
  }, [appliquer]);

  function reessayer() {
    setEcran("chargement");
    setErreur(null);
    lireEtatNita().then(appliquer, () => setEcran("indisponible"));
  }

  useEffect(() => {
    onAttente?.(ecran === "attente" && paiement ? { reference: paiement.reference, montant: paiement.montant } : null);
  }, [ecran, paiement, onAttente]);

  async function handlePayer() {
    if (verrou.current) return;
    verrou.current = true;
    setErreur(null);
    setInfo(null);
    setEnCours(true);
    setEcran("generation");
    try {
      const r = await initierPaiementNita(plan.id);
      setPaiement(r);
      setEcran("attente");
      demarrerPoll(r.requestId);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      const suite = ecranPourErreurHttp(status);
      setEcran(suite === "desactive" ? "desactive" : paiement ? "echoue" : "choix");
      if (suite !== "desactive") {
        setErreur(
          status === 409
            ? "Génération de la référence en cours, patiente quelques secondes."
            : "Paiement NITA temporairement indisponible. Réessaie dans quelques instants.",
        );
      }
    } finally {
      verrou.current = false;
      setEnCours(false);
    }
  }

  async function handleVerifier() {
    if (!paiement) return;
    setErreur(null);
    setInfo(null);
    setEnCours(true);
    try {
      await verifier(paiement.requestId, true);
    } finally {
      setEnCours(false);
    }
  }

  async function handleAnnuler() {
    if (!paiement) return;
    setErreur(null);
    setInfo(null);
    setEnCours(true);
    try {
      const r = await annulerPaiementNita(paiement.requestId);
      setConfirmerAnnulation(false);
      if (r.annule) {
        arreterPoll();
        setPaiement(null);
        setEcran("choix");
        setInfo(r.message);
      }
    } catch (error) {
      setConfirmerAnnulation(false);
      if (error instanceof ApiError && error.status === 409) {
        // Déjà payé, état non reconnu ou annulation non confirmée : on relit l'état réel.
        setErreur(error.message || "Annulation impossible pour l'instant.");
        void verifier(paiement.requestId, false);
      } else if (error instanceof ApiError && error.status === 503) {
        arreterPoll();
        setEcran("desactive");
      } else {
        setErreur("NITA est temporairement injoignable. Ton paiement reste en attente ; réessaie dans quelques secondes.");
      }
    } finally {
      setEnCours(false);
    }
  }

  async function handleCopier() {
    if (!paiement) return;
    try {
      await navigator.clipboard.writeText(paiement.reference);
    } catch {
      // Repli : sélection manuelle impossible sans API ; l'élève peut appuyer longuement sur la référence.
      const zone = document.createElement("textarea");
      zone.value = paiement.reference;
      zone.setAttribute("readonly", "");
      zone.style.position = "fixed";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.select();
      try {
        document.execCommand("copy");
      } catch {
        /* rien de plus à faire */
      }
      document.body.removeChild(zone);
    }
    setCopie(true);
    setTimeout(() => setCopie(false), 2500);
  }

  const alerte = erreur && (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
      <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span className="min-w-0">{erreur}</span>
    </p>
  );

  const encartMontant = (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-ac-abo-bord bg-ac-abo-fond px-4 py-3">
      <div className="min-w-0">
        <p className="text-[15px] font-bold text-ac-texte">Abonnement {plan.label.toLowerCase()}</p>
        <p className="text-[13px] text-ac-texte-2">Durée de l&apos;abonnement : {plan.duree_jours} jours.</p>
      </div>
      <p className="shrink-0 text-[28px] font-extrabold leading-none text-ac-abo-texte">
        {plan.montant.toLocaleString("fr-FR")} <span className="text-base font-bold">FCFA</span>
      </p>
    </div>
  );

  const boutonGenerer = (libelle: string) => (
    <button type="button" onClick={handlePayer} disabled={enCours} aria-busy={enCours} className={BOUTON_PRINCIPAL}>
      {enCours ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />}
      {enCours ? "Génération..." : libelle}
    </button>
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
          <p className="text-[13px] text-ac-texte-2">Active ton abonnement avec le paiement mobile MYNITA.</p>
        </div>
      </div>

      {ecran === "chargement" && (
        <p role="status" className="flex items-center gap-2 text-sm text-ac-texte-2">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Chargement...
        </p>
      )}

      {ecran === "desactive" && (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-ac-bord bg-ac-carte-douce px-3.5 py-3 text-sm text-ac-texte">
          <Clock className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ac-orange" aria-hidden="true" />
          <span className="min-w-0">
            Le paiement NITA est temporairement indisponible. Tu peux activer ton abonnement avec une carte Fahimta, ou réessayer plus tard.
          </span>
        </p>
      )}

      {ecran === "indisponible" && (
        <div className="flex flex-col gap-3">
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <WifiOff className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="min-w-0">Service NITA temporairement indisponible. Ta situation n&apos;a pas changé.</span>
          </p>
          <button type="button" onClick={reessayer} className={BOUTON_SECONDAIRE}>
            <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" /> Réessayer
          </button>
        </div>
      )}

      {(ecran === "choix" || ecran === "generation") && (
        <>
          {encartMontant}
          {info && <p role="status" className="text-sm font-semibold text-ac-texte-2">{info}</p>}
          {alerte}
          {boutonGenerer("Payer avec NITA")}
        </>
      )}

      {(ecran === "echoue" || ecran === "expire") && (
        <div className="flex flex-col gap-3">
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              {ecran === "expire"
                ? "Cette référence a expiré. Aucun paiement n'a été pris : génère une nouvelle référence."
                : "Le paiement a échoué ou a été annulé. Génère une nouvelle référence pour réessayer."}
            </span>
          </p>
          {encartMontant}
          {alerte}
          {boutonGenerer("Générer une nouvelle référence")}
        </div>
      )}

      {ecran === "attente" && paiement && (
        <div className="flex flex-col gap-3">
          <dl className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-ac-abo-bord bg-ac-abo-fond px-4 py-3 text-sm">
            <div>
              <dt className="text-[13px] text-ac-texte-2">Montant à payer</dt>
              <dd className="text-xl font-extrabold text-ac-abo-texte">{paiement.montant.toLocaleString("fr-FR")} FCFA</dd>
            </div>
            <div className="text-right">
              <dt className="text-[13px] text-ac-texte-2">Abonnement</dt>
              <dd className="font-bold text-ac-texte">{paiement.duree_jours} jours</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-dashed border-ac-orange bg-ac-carte-douce px-4 py-3 text-center">
            <p className="text-[13px] font-semibold text-ac-texte-2">Référence de paiement NITA</p>
            <p className="mt-0.5 select-all break-all font-mono text-2xl font-extrabold text-ac-texte">{paiement.reference}</p>
            <button type="button" onClick={handleCopier} className={`${BOUTON_SECONDAIRE} mt-2`}>
              <Copy className="h-[18px] w-[18px]" aria-hidden="true" /> {copie ? "Référence copiée" : "Copier la référence"}
            </button>
            <p role="status" className="sr-only">{copie ? "Référence copiée" : ""}</p>
          </div>

          <p className="flex items-center gap-2 rounded-xl bg-ac-carte-douce px-3.5 py-2 text-sm font-semibold text-ac-texte">
            <Clock className="h-4 w-4 shrink-0 text-ac-orange" aria-hidden="true" />
            <span>En attente de paiement</span>
          </p>

          <ol className="list-decimal space-y-1 pl-5 text-sm text-ac-texte">
            <li>Copie la référence ci-dessus.</li>
            <li>Ouvre <strong>MYNITA</strong> et va dans la rubrique de paiement.</li>
            <li>Saisis la référence et paie les {paiement.montant.toLocaleString("fr-FR")} FCFA.</li>
            <li>Reviens ici et appuie sur « Vérifier mon paiement ».</li>
          </ol>
          <p className="text-[13px] text-ac-texte-2">
            Ton abonnement ne s&apos;active qu&apos;une fois le paiement réellement encaissé. {libelleValidite(paiement.expire_le)}
          </p>

          {info && <p role="status" className="text-sm font-semibold text-ac-texte-2">{info}</p>}
          {alerte}

          <button type="button" onClick={handleVerifier} disabled={enCours} aria-busy={enCours} className={BOUTON_PRINCIPAL}>
            {enCours ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" />}
            {enCours ? "Vérification..." : "Vérifier mon paiement"}
          </button>

          {!confirmerAnnulation ? (
            <button type="button" onClick={() => setConfirmerAnnulation(true)} disabled={enCours} className={BOUTON_SECONDAIRE}>
              Annuler le paiement
            </button>
          ) : (
            <div role="alertdialog" aria-label="Confirmer l'annulation" className="flex flex-col gap-2 rounded-xl border border-ac-bord p-3.5">
              <p className="text-sm font-semibold text-ac-texte">
                Annuler cette référence ? Ne l&apos;annule pas si tu as déjà payé dans MYNITA : le paiement sera d&apos;abord contrôlé.
              </p>
              <button type="button" onClick={handleAnnuler} disabled={enCours} aria-busy={enCours} className={BOUTON_SECONDAIRE}>
                {enCours ? "Annulation..." : "Oui, annuler la référence"}
              </button>
              <button type="button" onClick={() => setConfirmerAnnulation(false)} disabled={enCours} className={BOUTON_SECONDAIRE}>
                Non, garder ma référence
              </button>
            </div>
          )}
        </div>
      )}

      {ecran === "succes" && (
        <div className="flex flex-col gap-3">
          <p role="status" className="flex items-start gap-2 rounded-xl bg-ac-succes-teinte px-3.5 py-2.5 text-sm font-semibold text-ac-succes-texte">
            <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="min-w-0">{messageSucces ?? "Paiement confirmé, abonnement crédité."}</span>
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
