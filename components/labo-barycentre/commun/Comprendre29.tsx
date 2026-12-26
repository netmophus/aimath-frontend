"use client";

import { useEffect, useMemo, useState } from "react";
import { IconEye, IconPlayerPause, IconPlayerPlay, IconPlayerTrackNext, IconPlayerTrackPrev, IconRefresh } from "@tabler/icons-react";

import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { Bouton, Tex, Zone } from "@/components/labo-moivre/ui";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import type { ExperienceSpec29 } from "../types29";

const VITESSES = [
  { id: "lent", libelle: "Lente", ms: 4000 },
  { id: "normal", libelle: "Normale", ms: 2400 },
  { id: "rapide", libelle: "Rapide", ms: 1300 },
] as const;

/**
 * Mode « Comprendre » : démarche animée, étape par étape. Chaque étape répond à quatre questions : que faisons-nous, pourquoi,
 * quelle propriété utilisons-nous (dans « pourquoi »), quel résultat obtenons-nous. Commandes : précédente, suivante, lecture,
 * pause, réinitialiser, vitesse. Une seule temporisation est active à la fois et elle est libérée au démontage.
 */
export default function Comprendre29<P>({ spec }: { spec: ExperienceSpec29<P> }) {
  const [iEx, setIEx] = useState(0);
  const [p, setP] = useState<P>(spec.exemples[0]?.p ?? spec.defaut);
  const [etape, setEtape] = useState(0);
  const [lectureDemandee, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<(typeof VITESSES)[number]["id"]>("normal");
  const reduit = useMouvementReduit();
  const etapes = useMemo(() => spec.etapes(p), [spec, p]);
  const total = etapes.length;
  const lecture = lectureDemandee && etape < total;
  const ms = VITESSES.find((v) => v.id === vitesse)?.ms ?? 2400;

  useEffect(() => {
    if (!lecture) return;
    const t = setTimeout(() => setEtape((e) => Math.min(total, e + 1)), ms);
    return () => clearTimeout(t);
  }, [lecture, etape, total, ms]);

  const choisir = (i: number) => {
    setIEx(i);
    setP(spec.exemples[i].p);
    setEtape(0);
    setLecture(false);
  };
  const lancer = () => {
    if (reduit) return;
    if (etape >= total) setEtape(0);
    setLecture(true);
  };
  const courante = etape > 0 ? etapes[etape - 1] : null;
  const formules = etapes.slice(0, etape).flatMap((e) => e.tex ?? []);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Exemple à décomposer" className="flex flex-wrap gap-2">
        {spec.exemples.map((e, i) => (
          <button
            key={e.libelle}
            type="button"
            aria-pressed={i === iEx}
            onClick={() => choisir(i)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${i === iEx ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}
          >
            {e.libelle}
          </button>
        ))}
      </div>
      <spec.Vue p={p} setP={() => {}} etape={etape} />
      <div role="group" aria-label="Commandes de l'animation" className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => { setLecture(false); setEtape((e) => Math.max(0, e - 1)); }} disabled={etape <= 0}>
          <IconPlayerTrackPrev size={18} aria-hidden="true" /> Étape précédente
        </Bouton>
        <Bouton variante="plein" onClick={() => { setLecture(false); setEtape((e) => Math.min(total, e + 1)); }} disabled={etape >= total}>
          Étape suivante <IconPlayerTrackNext size={18} aria-hidden="true" />
        </Bouton>
        {lecture ? (
          <Bouton onClick={() => setLecture(false)}><IconPlayerPause size={18} aria-hidden="true" /> Pause</Bouton>
        ) : (
          <Bouton onClick={lancer} disabled={reduit}><IconPlayerPlay size={18} aria-hidden="true" /> Lecture</Bouton>
        )}
        <Bouton onClick={() => { setLecture(false); setEtape(0); }} disabled={etape === 0}><IconRefresh size={18} aria-hidden="true" /> Réinitialiser</Bouton>
        <Bouton onClick={() => { setLecture(false); setEtape(total); }} disabled={etape >= total}><IconEye size={18} aria-hidden="true" /> Tout afficher</Bouton>
      </div>
      <div role="radiogroup" aria-label="Vitesse d'animation" className="flex flex-wrap items-center gap-2 text-xs text-fh-ardoise">
        <span className="font-bold">Vitesse :</span>
        {VITESSES.map((v) => (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={vitesse === v.id}
            onClick={() => setVitesse(v.id)}
            className={`min-h-9 rounded-full border px-3 text-xs font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${vitesse === v.id ? "border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise"}`}
          >
            {v.libelle}
          </button>
        ))}
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70" aria-live="polite">
        Étape {etape} sur {total}
        {reduit && " · lecture automatique désactivée (préférence « réduire les animations ») : avance avec « Étape suivante »."}
      </p>
      {courante ? (
        <Zone titre={`Étape ${etape}`}>
          <dl className="m-0 flex flex-col gap-1.5 text-sm text-fh-ardoise">
            <div><dt className="inline font-bold text-sky-800">Que fait-on ? </dt><dd className="inline"><Mixte t={courante.que} className="inline" /></dd></div>
            <div><dt className="inline font-bold text-violet-800">Pourquoi, avec quelle propriété ? </dt><dd className="inline"><Mixte t={courante.pourquoi} className="inline" /></dd></div>
            <div><dt className="inline font-bold text-emerald-800">Qu&apos;obtient-on ? </dt><dd className="inline"><Mixte t={courante.obtient} className="inline" /></dd></div>
          </dl>
        </Zone>
      ) : (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Appuie sur « Étape suivante » ou « Lecture » pour démarrer.</p>
      )}
      {formules.length > 0 && (
        <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3" aria-label="Calcul au fil des étapes">
          {formules.map((f, i) => <Tex key={i} expr={f} bloc />)}
        </div>
      )}
    </div>
  );
}
