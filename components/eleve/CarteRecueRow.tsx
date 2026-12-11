"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Check, Copy } from "lucide-react";

import { masquerCode } from "@/lib/abonnementAffichage";
import type { CarteRecueEleve, StatutCarteRecue } from "@/lib/eleveApi";

const STYLES_STATUT: Record<StatutCarteRecue, string> = {
  active: "bg-ac-abo-fond text-ac-abo-texte ring-1 ring-ac-abo-bord",
  utilisee: "bg-ac-succes-teinte text-ac-succes-texte ring-1 ring-ac-succes-bord",
};

const LABELS_STATUT: Record<StatutCarteRecue, string> = {
  active: "À activer",
  utilisee: "Activée",
};

function formaterDateFr(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/**
 * Une carte reçue d'un vendeur, affichée à l'élève connecté. Le code n'est en clair que tant que la carte est À ACTIVER
 * (l'élève en a besoin pour l'activer ou le copier) ; une fois la carte activée, il est masqué (affichage seulement :
 * la donnée reçue du serveur n'est pas modifiée). « Copier » et « Activer » (qui pré-remplit /eleve/abonnement?code=…)
 * ne déclenchent aucune activation par eux-mêmes.
 */
export default function CarteRecueRow({ carte }: { carte: CarteRecueEleve }) {
  const [copie, setCopie] = useState(false);
  const aActiver = carte.statut === "active";

  async function copierCode() {
    try {
      await navigator.clipboard.writeText(carte.code);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      // Presse-papier indisponible (contexte non sécurisé, permission refusée…) : silencieux, le code reste copiable à la main.
    }
  }

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-ac-bord bg-ac-carte p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1.5 ring-1 ring-ac-bord">
          <Image src="/fahimta.png" alt="" width={28} height={28} className="h-full w-full object-contain" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold leading-tight text-ac-texte">Carte Fahimta</p>
          <p className="text-[13px] text-ac-texte-2">
            {carte.duree_jours} jour{carte.duree_jours > 1 ? "s" : ""} · tous les cours
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${STYLES_STATUT[carte.statut]}`}>{LABELS_STATUT[carte.statut]}</span>
      </div>

      <p
        aria-label={aActiver ? "Code de la carte" : "Code de la carte (masqué)"}
        className="break-all rounded-xl bg-ac-bleu-nuit px-3 py-2.5 text-center font-mono text-base font-bold tracking-[0.08em] text-white"
      >
        {aActiver ? carte.code : masquerCode(carte.code)}
      </p>

      <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ac-texte-2">
        {carte.date_attribution && (
          <div className="flex gap-1.5">
            <dt>Reçue le</dt>
            <dd className="font-semibold text-ac-texte">{formaterDateFr(carte.date_attribution)}</dd>
          </div>
        )}
        {!aActiver && carte.date_activation && (
          <div className="flex gap-1.5">
            <dt>Activée le</dt>
            <dd className="font-semibold text-ac-texte">{formaterDateFr(carte.date_activation)}</dd>
          </div>
        )}
      </dl>

      {aActiver && (
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={copierCode}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-ac-bord px-4 text-sm font-semibold text-ac-texte transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
          >
            {copie ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copie ? "Copié" : "Copier"}
          </button>
          <Link
            href={`/eleve/abonnement?code=${encodeURIComponent(carte.code)}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ac-violet-profond px-4 text-sm font-bold text-white transition-colors hover:bg-[#4C1D95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-violet"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Activer
          </Link>
        </div>
      )}
    </article>
  );
}
