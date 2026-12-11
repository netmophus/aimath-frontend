"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, CreditCard, Loader2 } from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { activerCarteFahimta } from "@/lib/eleveApi";

/**
 * « Activer ma carte Fahimta » : même logique qu'avant la refonte. Le code est envoyé tel que saisi à
 * POST /api/eleve/activer-carte/ (la normalisation et la validation sont faites par le serveur) ; rien n'est activé
 * pendant la saisie ni stocké dans le navigateur. Le message affiché est celui du serveur (déjà en français).
 * `codeInitial` vient du lien « Activer » de Mes cartes (?code=…) : il pré-remplit le champ sans rien activer.
 */
export default function ActivationCarte({ codeInitial = "" }: { codeInitial?: string }) {
  const { updateUser } = useAuth();

  const [code, setCode] = useState(codeInitial);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<{ texte: string; tone: "succes" | "erreur" } | null>(null);
  // Verrou synchrone : deux clics très rapprochés peuvent précéder le rendu qui désactive le bouton.
  const verrou = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saisie = code.trim();
    if (!saisie || verrou.current) return;

    verrou.current = true;
    setChargement(true);
    setMessage(null);
    try {
      const resultat = await activerCarteFahimta(saisie);
      // Met à jour l'état global du user tout de suite (pas d'attente d'un rechargement de page) : les cadenas des
      // listes de leçons et le verrou des cours premium déjà ouverts en profitent dès ce clic.
      updateUser({
        aUnAbonnementActif: true,
        abonnementActifJusquAu: resultat.abonnement_actif_jusqu_au,
      });
      setMessage({ texte: resultat.message, tone: "succes" });
      setCode("");
    } catch (error) {
      const texte = error instanceof ApiError ? error.message : "Impossible d'activer cette carte.";
      setMessage({ texte, tone: "erreur" });
    } finally {
      verrou.current = false;
      setChargement(false);
    }
  }

  const erreur = message?.tone === "erreur";

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="titre-activation"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-ac-bord border-t-4 border-t-ac-violet bg-ac-carte p-5"
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ac-violet-profond text-white">
          <CreditCard className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 id="titre-activation" className="text-lg font-bold leading-tight text-ac-texte">
            Activer ma carte Fahimta
          </h2>
          <p className="text-[13px] text-ac-texte-2">Saisis le code de ta carte Fahimta pour activer ton accès.</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="code-carte" className="text-sm font-semibold text-ac-texte">
          Code de la carte
        </label>
        <input
          id="code-carte"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="FH-XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={erreur}
          aria-describedby={message ? "message-activation" : undefined}
          className="min-h-12 w-full min-w-0 rounded-xl border border-ac-bord bg-ac-carte-douce px-3.5 py-2.5 text-center font-mono text-base font-semibold uppercase tracking-wider text-ac-texte outline-none transition-shadow placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-ac-texte-2 focus:border-ac-violet focus:ring-4 focus:ring-ac-violet/20 sm:text-lg"
        />
      </div>

      <button
        type="submit"
        disabled={chargement || !code.trim()}
        aria-busy={chargement}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ac-violet-profond px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#4C1D95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-violet disabled:cursor-not-allowed disabled:bg-ac-bord disabled:text-ac-texte-2 disabled:hover:bg-ac-bord"
      >
        {chargement ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />}
        {chargement ? "Activation..." : "Activer ma carte"}
      </button>

      {message && (
        <p
          id="message-activation"
          role={erreur ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
            erreur ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300" : "bg-ac-succes-teinte text-ac-succes-texte"
          }`}
        >
          {erreur ? (
            <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          )}
          <span className="min-w-0">{message.texte}</span>
        </p>
      )}

      {/* Seulement après une activation réussie : sans ça, l'élève reste bloqué sur ce formulaire sans chemin vers ses cours. */}
      {message?.tone === "succes" && (
        <Link
          href="/eleve"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-ac-bord px-5 text-[15px] font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          Accéder à mes cours
        </Link>
      )}
    </form>
  );
}
