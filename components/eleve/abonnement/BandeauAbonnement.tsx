import Image from "next/image";
import { GraduationCap } from "lucide-react";

/**
 * Bandeau compact de la page Abonnement : la carte Fahimta (orange, purement décorative : le vrai logo, aucun numéro
 * ni code inventé) à gauche, titre et description, et une icône pédagogique discrète à droite.
 * Dégradé bleu profond vers violet, identique en clair et en sombre (texte blanc sur fond sombre).
 */
export default function BandeauAbonnement({ titre = "Mon abonnement Fahimta", description = "Active ton abonnement et accède aux cours premium." }: { titre?: string; description?: string }) {
  return (
    <section
      aria-label={titre}
      className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#2448D8_0%,#172554_62%,#4338CA_100%)] px-4 py-4 text-white sm:gap-6 sm:px-6 sm:py-5"
    >
      <div aria-hidden="true" className="hidden shrink-0 -rotate-6 sm:block">
        <div className="flex h-[76px] w-[120px] flex-col justify-between overflow-hidden rounded-xl border border-white/30 bg-gradient-to-br from-[#F97316] to-[#C2410C] p-2.5 shadow-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white p-1">
            <Image src="/fahimta.png" alt="" width={24} height={24} className="h-full w-full object-contain" />
          </span>
          <span className="block h-1.5 w-14 rounded-full bg-white/60" />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-bold leading-tight sm:text-[28px]">{titre}</h2>
        <p className="mt-1 text-sm text-white/85 sm:text-[15px]">{description}</p>
      </div>

      <GraduationCap aria-hidden="true" className="hidden h-16 w-16 shrink-0 text-white/25 md:block" strokeWidth={1.25} />
    </section>
  );
}
