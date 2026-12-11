"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CreditCard, LifeBuoy } from "lucide-react";

import { useAuth } from "@/lib/auth";
import ActivationCarte from "@/components/eleve/abonnement/ActivationCarte";
import AvantagesAbonnement from "@/components/eleve/abonnement/AvantagesAbonnement";
import BandeauAbonnement from "@/components/eleve/abonnement/BandeauAbonnement";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import PaiementNitaSection from "@/components/eleve/PaiementNitaSection";
import StatutAbonnement, { type PaiementEnAttente } from "@/components/eleve/StatutAbonnement";

/**
 * Destination du bouton « Débloquer avec une carte Fahimta » (voir components/eleve/MurDeblocage.tsx). Deux moyens
 * d'activer l'abonnement, côte à côte : le code d'une carte déjà obtenue (ou reçue d'un vendeur via /eleve/mes-cartes, qui
 * pré-remplit `code` par ce même paramètre d'URL) et le paiement NITA. L'achat de cartes reste hors périmètre.
 */
export default function AbonnementPage() {
  return (
    <Suspense fallback={null}>
      <AbonnementContenu />
    </Suspense>
  );
}

function AbonnementContenu() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  // Lu une seule fois : le paramètre ne fait que pré-remplir le champ, il n'active jamais rien.
  const [codeInitial] = useState(() => searchParams.get("code") ?? "");
  const [paiementEnAttente, setPaiementEnAttente] = useState<PaiementEnAttente | null>(null);

  return (
    <div className="flex w-full flex-col gap-4">
      <FilAriane elements={[{ libelle: "Accueil", href: "/eleve" }, { libelle: "Abonnement" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[28px]">Mon abonnement</h1>
        <Link
          href="/eleve/mes-cartes"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ac-bord bg-ac-carte px-4 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          Mes cartes
        </Link>
      </div>

      <BandeauAbonnement />

      <StatutAbonnement
        actif={user?.aUnAbonnementActif ?? false}
        echeance={user?.abonnementActifJusquAu ?? null}
        paiementEnAttente={paiementEnAttente}
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ActivationCarte codeInitial={codeInitial} />
        <PaiementNitaSection onAttente={setPaiementEnAttente} />
      </div>

      <AvantagesAbonnement />

      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ac-texte-2">
        <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
        Un souci avec ta carte ou ton paiement ?
        <Link href="/eleve/aide" className="font-semibold text-ac-bleu underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ac-bleu">
          Contacter l&apos;assistance
        </Link>
      </p>
    </div>
  );
}
