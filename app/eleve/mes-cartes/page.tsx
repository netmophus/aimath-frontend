"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, type LucideIcon } from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getMesCartes, type CarteRecueEleve } from "@/lib/eleveApi";
import { ongletApresTouche } from "@/lib/lecon/rubriques";
import CarteRecueRow from "@/components/eleve/CarteRecueRow";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import StatutAbonnement from "@/components/eleve/StatutAbonnement";

type Onglet = "a_activer" | "activees";

/** Libellé, icône et teinte de chaque catégorie (jetons ac-*, valables en clair et en sombre). */
const CATEGORIES: Record<Onglet, { label: string; icone: LucideIcon; pastille: string }> = {
  a_activer: { label: "À activer", icone: CreditCard, pastille: "bg-ac-orange-bouton" },
  activees: { label: "Activées", icone: CheckCircle2, pastille: "bg-ac-succes" },
};
const ORDRE_ONGLETS: Onglet[] = ["a_activer", "activees"];

/**
 * Cartes qu'un vendeur a envoyées à l'élève connecté, ET/OU celles qu'il a déjà activées (voir
 * comptes.views.MesCartesEleveView côté backend). L'encart d'abonnement en haut est LA vraie info de validité : le statut
 * d'une carte individuelle ("à activer"/"activée") ne dit rien de l'échéance réelle une fois plusieurs cartes activées.
 */
export default function MesCartesPage() {
  const { user } = useAuth();

  const [cartes, setCartes] = useState<CarteRecueEleve[] | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  // null = pas encore choisi par l'élève : l'onglet par défaut se déduit alors des données.
  const [ongletChoisi, setOngletChoisi] = useState<Onglet | null>(null);
  const refsOnglets = useRef<Map<Onglet, HTMLButtonElement>>(new Map());

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur(null);
      try {
        const data = await getMesCartes();
        if (actif) setCartes(data);
      } catch (error) {
        if (actif) {
          setErreur(error instanceof ApiError ? error.message : "Impossible de charger tes cartes.");
        }
      } finally {
        if (actif) setChargement(false);
      }
    }

    charger();
    return () => {
      actif = false;
    };
  }, []);

  const aActiver = cartes?.filter((c) => c.statut === "active") ?? [];
  const activees = cartes?.filter((c) => c.statut === "utilisee") ?? [];

  // Onglet par défaut : "À activer" s'il y a des cartes à activer, sinon "Activées" — mais un choix explicite de l'élève
  // (clic sur un onglet) reste toujours prioritaire, même si les compteurs changent ensuite.
  const onglet: Onglet = ongletChoisi ?? (aActiver.length > 0 ? "a_activer" : "activees");

  const listeAffichee = onglet === "a_activer" ? aActiver : activees;
  const compteurs: Record<Onglet, number> = { a_activer: aActiver.length, activees: activees.length };

  function surTouche(evenement: KeyboardEvent<HTMLButtonElement>, courant: Onglet) {
    const suivant = ongletApresTouche(ORDRE_ONGLETS, courant, evenement.key);
    if (suivant === null) return;
    evenement.preventDefault();
    setOngletChoisi(suivant);
    refsOnglets.current.get(suivant)?.focus();
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <FilAriane
        elements={[{ libelle: "Accueil", href: "/eleve" }, { libelle: "Abonnement", href: "/eleve/abonnement" }, { libelle: "Mes cartes" }]}
      />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[28px]">Mes cartes</h1>
          <p className="mt-0.5 text-sm text-ac-texte-2">Les cartes Fahimta reçues d&apos;un vendeur ou déjà activées.</p>
        </div>
        <Link
          href="/eleve/abonnement"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ac-bord bg-ac-carte px-4 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          Activer une carte
        </Link>
      </header>

      <StatutAbonnement actif={user?.aUnAbonnementActif ?? false} echeance={user?.abonnementActifJusquAu ?? null} />

      {chargement ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Chargement des cartes">
          {[0, 1].map((cle) => (
            <div key={cle} className="h-44 animate-pulse rounded-2xl bg-ac-bord/60" />
          ))}
        </div>
      ) : erreur ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {erreur}
        </p>
      ) : !cartes || cartes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-ac-bord bg-ac-carte px-4 py-10 text-center">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-ac-abo-fond text-ac-orange-bouton">
            <CreditCard className="h-6 w-6" />
          </span>
          <p className="max-w-md text-sm text-ac-texte">Aucune carte pour l&apos;instant. Procure-toi une carte Fahimta auprès d&apos;un vendeur.</p>
          <Link
            href="/eleve/abonnement"
            className="inline-flex min-h-11 items-center text-sm font-bold text-ac-bleu underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
          >
            J&apos;ai déjà un code ? Active-le ici
          </Link>
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Catégories de cartes" className="flex flex-wrap gap-2">
            {ORDRE_ONGLETS.map((id) => {
              const { label, icone: Icone, pastille } = CATEGORIES[id];
              const estActif = onglet === id;
              return (
                <button
                  key={id}
                  ref={(noeud) => {
                    if (noeud) refsOnglets.current.set(id, noeud);
                    else refsOnglets.current.delete(id);
                  }}
                  type="button"
                  role="tab"
                  id={`onglet-cartes-${id}`}
                  aria-selected={estActif}
                  aria-controls="panneau-cartes"
                  tabIndex={estActif ? 0 : -1}
                  onClick={() => setOngletChoisi(id)}
                  onKeyDown={(e) => surTouche(e, id)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${
                    estActif ? "border-ac-bleu bg-ac-teinte-bleue text-ac-texte" : "border-ac-bord bg-ac-carte text-ac-texte-2 hover:bg-ac-carte-douce"
                  }`}
                >
                  <span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-md text-white dark:text-slate-900 ${pastille}`}>
                    <Icone className="h-3.5 w-3.5" />
                  </span>
                  {label}
                  <span className="rounded-full bg-ac-bord px-2 py-0.5 text-xs font-bold text-ac-texte">{compteurs[id]}</span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id="panneau-cartes" aria-labelledby={`onglet-cartes-${onglet}`}>
            {listeAffichee.length === 0 ? (
              <div className="rounded-2xl border border-ac-bord bg-ac-carte py-8 text-center">
                <p className="text-sm font-semibold text-ac-texte-2">
                  {onglet === "a_activer" ? "Aucune carte à activer." : "Aucune carte activée pour l'instant."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {listeAffichee.map((carte) => (
                  <CarteRecueRow key={carte.id} carte={carte} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
