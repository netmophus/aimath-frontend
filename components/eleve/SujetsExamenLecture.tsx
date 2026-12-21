"use client";

import { useState } from "react";
import { IconClock, IconEye, IconEyeOff, IconTarget } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { decouperCorrige, extraireCorriges, libelleCourt, type SujetEnonce } from "@/lib/sujetsExamen";
import { decouperSections } from "@/lib/decouperSections";
import CarteSection from "./CarteSection";
import MurDeblocage from "./MurDeblocage";
import { IDENTITES_RUBRIQUES, melange, NAVY } from "./teintesLecon";

const VERT = "#15803D";

interface Props {
  introduction: string;
  sujets: SujetEnonce[];
  /** null : pas de corrigé dans la réponse (verrouillé ou absent). */
  corrige: string | null;
  corrigeVerrouille: boolean;
  onTermeClick?: (slug: string) => void;
}

/**
 * Deux cartes de choix ; un seul énoncé est rendu à la fois ; le corrigé du sujet choisi n'est rendu qu'après un clic,
 * exercice par exercice. Aucun sujet ni corrigé non demandé n'est analysé par le navigateur.
 */
export default function SujetsExamenLecture({ introduction, sujets, corrige, corrigeVerrouille, onTermeClick }: Props) {
  const [choisi, setChoisi] = useState<number | null>(null);
  const [corrigeOuvert, setCorrigeOuvert] = useState(false);
  const [partie, setPartie] = useState(0);
  const { couleur, icone } = IDENTITES_RUBRIQUES.examen;
  const sujet = sujets.find((s) => s.numero === choisi) ?? null;
  const corriges = corrige ? extraireCorriges(corrige) : {};
  const parties = sujet && corriges[sujet.numero] ? decouperCorrige(corriges[sujet.numero]) : [];

  const choisir = (n: number) => { setChoisi(n); setCorrigeOuvert(false); setPartie(0); };

  return (
    <div className="flex flex-col gap-5">
      {introduction && <RenduMarkdown contenu={introduction} onTermeClick={onTermeClick} />}

      <ul className="grid gap-3 sm:grid-cols-2" aria-label="Choisir un sujet">
        {sujets.map((s) => {
          const actif = s.numero === choisi;
          return (
            <li key={s.numero} className="min-w-0">
              <div className="flex h-full flex-col gap-2 rounded-2xl border-2 bg-white p-4 shadow-sm" style={{ borderColor: actif ? VERT : melange(VERT, 35) }}>
                <p className="text-sm font-bold uppercase tracking-wide" style={{ color: VERT }}>Sujet {s.numero}</p>
                <h3 className="text-lg font-extrabold leading-snug" style={{ color: NAVY }}>{s.titre}</h3>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
                  {s.meta.duree && <span className="inline-flex items-center gap-1"><IconClock size={16} aria-hidden="true" />{s.meta.duree}</span>}
                  {s.meta.note && <span className="inline-flex items-center gap-1"><IconTarget size={16} aria-hidden="true" />{s.meta.note}</span>}
                </p>
                {s.meta.niveau && <p className="text-sm text-slate-700">Niveau : {s.meta.niveau}</p>}
                <button
                  type="button"
                  aria-pressed={actif}
                  onClick={() => choisir(s.numero)}
                  className="mt-auto inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                  style={{ backgroundColor: actif ? "#166534" : VERT }}
                >
                  {actif ? "Sujet ouvert" : "Ouvrir le sujet"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {sujet && (
        <div className="flex flex-col gap-5" key={sujet.numero}>
          {decouperSections(sujet.contenu).map((section, i) =>
            section.titre ? (
              <CarteSection key={`${i}-${section.titre}`} titre={section.titre} contenu={section.contenu} onTermeClick={onTermeClick} couleur={couleur} icone={icone} />
            ) : (
              <RenduMarkdown key={`${i}-intro`} contenu={section.contenu} onTermeClick={onTermeClick} />
            )
          )}

          {corrigeVerrouille && <MurDeblocage sujet="Le corrigé du sujet" compact />}
          {!corrigeVerrouille && parties.length > 0 && (
            <section className="overflow-hidden rounded-3xl border-2 bg-white" style={{ borderColor: melange(VERT, 35) }}>
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6" style={{ backgroundColor: melange(VERT, 9) }}>
                <h3 className="text-lg font-extrabold sm:text-xl" style={{ color: NAVY }}>Corrigé du sujet {sujet.numero}</h3>
                <button
                  type="button"
                  aria-expanded={corrigeOuvert}
                  onClick={() => setCorrigeOuvert((v) => !v)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#15803D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                >
                  {corrigeOuvert ? <IconEyeOff size={20} aria-hidden="true" /> : <IconEye size={20} aria-hidden="true" />}
                  {corrigeOuvert ? "Masquer le corrigé" : "Voir le corrigé"}
                </button>
              </div>
              {corrigeOuvert && (
                <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
                  <div role="tablist" aria-label="Parties du corrigé" className="flex flex-wrap gap-2">
                    {parties.map((p, i) => (
                      <button
                        key={p.titre}
                        type="button"
                        role="tab"
                        aria-selected={i === partie}
                        onClick={() => setPartie(i)}
                        className="min-h-11 rounded-full border-2 px-4 py-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                        style={i === partie ? { backgroundColor: VERT, borderColor: VERT, color: "#fff" } : { borderColor: melange(VERT, 45), color: NAVY, backgroundColor: melange(VERT, 6) }}
                      >
                        {libelleCourt(p.titre)}
                      </button>
                    ))}
                  </div>
                  <div role="tabpanel" key={`${sujet.numero}-${partie}`}>
                    <h4 className="mb-3 text-lg font-extrabold" style={{ color: NAVY }}>{parties[partie]?.titre}</h4>
                    <RenduMarkdown contenu={parties[partie]?.contenu ?? ""} onTermeClick={onTermeClick} />
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
