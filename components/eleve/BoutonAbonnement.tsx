import Link from "next/link";

/** Bouton affiché sous le message « abonnement requis » : mène à la page des abonnements. */
export function BoutonAbonnement() {
  return (
    <Link
      href="/eleve/abonnement"
      className="inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-[#2448D8] px-5 text-sm font-semibold text-white hover:bg-[#1D3BB0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
    >
      Voir les abonnements
    </Link>
  );
}
