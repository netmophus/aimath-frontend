"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconEye, IconEyeOff, IconPlayerPause, IconPlayerPlay, IconRefresh, IconTargetArrow } from "@tabler/icons-react";

import { texNombre } from "@/lib/solutionsAqueuses";
import { Bouton, Panneau, Tex, useMouvementReduit, type Horloge } from "@/components/labo-chimie-eau/ui";

/** Éléments d'interface du laboratoire « Solutions aqueuses » : on réutilise ceux du laboratoire de chimie de l'eau. */
export * from "@/components/labo-chimie-eau/ui";

/** Couleurs des espèces ajoutées (potassium, aluminium, nitrate) : toujours accompagnées d'un signe et d'une formule. */
export const COULEURS_IONS = {
  Na: "#7C3AED",
  K: "#DB2777",
  Ca: "#4C1D95",
  Al: "#0F766E",
  Cl: "#16A34A",
  NO3: "#0369A1",
  SO4: "#B45309",
} as const;

/** Concentration formatée en TeX avec son unité : 5,01 × 10⁻³ mol L⁻¹. */
export function Conc({ valeur, chiffres = 3 }: { valeur: number; chiffres?: number }) {
  return <Tex expr={`${texNombre(valeur, chiffres)}\\,\\mathrm{mol\\,L^{-1}}`} />;
}

/**
 * Défi : l'énoncé est toujours visible, le corrigé n'apparaît que sur demande explicite de l'élève (il n'est pas dans le DOM
 * tant qu'il est masqué).
 */
export function Defi({ numero, enonce, corrige }: { numero?: number; enonce: ReactNode; corrige: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-violet-200 bg-white p-3">
      {numero !== undefined && <p className="text-xs font-bold text-violet-700">Défi {numero}</p>}
      <div className="min-w-0 text-sm text-[#102A66]">{enonce}</div>
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls={id}
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-violet-300 bg-violet-50 px-3 text-sm font-semibold text-violet-800 hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-violet-600"
      >
        {ouvert ? <IconEyeOff size={18} aria-hidden="true" /> : <IconEye size={18} aria-hidden="true" />}
        {ouvert ? "Masquer le corrigé" : "Voir le corrigé"}
      </button>
      <div id={id} hidden={!ouvert} className="min-w-0 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#102A66]">
        {ouvert ? corrige : null}
      </div>
    </div>
  );
}

export interface CadreExperienceProps {
  titre: string;
  objectif: string;
  scene: ReactNode;
  commandes?: ReactNode;
  parametres: ReactNode;
  resultats: ReactNode;
  observation: ReactNode;
  explication: ReactNode;
  defis: ReactNode;
  alerte?: ReactNode;
}

/**
 * Organisation commune d'une expérience : titre, objectif, simulation, paramètres, résultats, puis Observation, Explication
 * et Défi. Ordinateur : simulation à gauche, paramètres et résultats à droite ; smartphone : tout en une colonne dans cet ordre.
 */
export function CadreExperience(c: CadreExperienceProps) {
  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      <div className="min-w-0">
        <h4 className="text-base font-extrabold text-[#102A66]">{c.titre}</h4>
        <p className="mt-0.5 flex items-start gap-1.5 text-sm text-fh-ardoise/80">
          <IconTargetArrow size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#2563EB]" />
          <span>
            <strong>Objectif :</strong> {c.objectif}
          </span>
        </p>
      </div>
      {c.alerte}
      <div className="grid min-w-0 grid-cols-1 gap-3 @3xl:grid-cols-[minmax(0,1fr)_18rem] @3xl:items-start">
        <Panneau titre="Simulation">
          {c.scene}
          {c.commandes}
        </Panneau>
        <div className="flex min-w-0 flex-col gap-3">
          <Panneau titre="Paramètres">
            <div className="flex min-w-0 flex-col gap-3">{c.parametres}</div>
          </Panneau>
          <Panneau titre="Résultats" ton="resultat">
            <div aria-live="polite" className="flex min-w-0 flex-col gap-2">
              {c.resultats}
            </div>
          </Panneau>
        </div>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-3 @3xl:grid-cols-2">
        <Panneau titre="Observation" ton="explication">
          {c.observation}
        </Panneau>
        <Panneau titre="Explication" ton="explication">
          {c.explication}
        </Panneau>
      </div>
      <Panneau titre="Défi" ton="alerte">
        <div className="flex min-w-0 flex-col gap-3">{c.defis}</div>
      </Panneau>
    </div>
  );
}

/** Temps (s) d'une animation cyclique de période `periode`, sans état tant qu'elle est en pause ; respecte la réduction des animations. */
export function useCycle(periode: number, actif: boolean): { t: number; reduit: boolean; remettre: () => void } {
  const [t, setT] = useState(0);
  const reduit = useMouvementReduit();
  const base = useRef(0);
  useEffect(() => {
    if (!actif || reduit) return;
    let id = 0;
    const debut = performance.now() - base.current * 1000;
    let dernier = 0;
    const frame = (now: number) => {
      if (now - dernier >= 33) {
        dernier = now;
        const s = ((now - debut) / 1000) % periode;
        base.current = s;
        setT(s);
      }
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [actif, periode, reduit]);
  return { t, reduit, remettre: () => { base.current = 0; setT(0); } };
}

/** Sélecteur d'une valeur dans une liste (boutons radio stylés, grande zone tactile). */
export function Choix<T extends string | number>({ etiquette, valeurs, valeur, onChange, rendu }: { etiquette: string; valeurs: readonly T[]; valeur: T; onChange: (v: T) => void; rendu?: (v: T) => ReactNode }) {
  return (
    <div role="radiogroup" aria-label={etiquette} className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</span>
      <div className="flex flex-wrap gap-1.5">
        {valeurs.map((v) => (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={v === valeur}
            onClick={() => onChange(v)}
            className={`min-h-11 min-w-11 rounded-lg border px-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
              v === valeur ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"
            }`}
          >
            {rendu ? rendu(v) : String(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Direction (degrés, repère écran y vers le bas) vers laquelle le milieu des H doit pointer → rotation de <Eau>. */
export const rotationEau = (directionH: number) => directionH - 90;

export const VITESSES_ANIMATION = [
  { id: "lente", libelle: "Lente", facteur: 0.5 },
  { id: "normale", libelle: "Normale", facteur: 1 },
  { id: "rapide", libelle: "Rapide", facteur: 2 },
] as const;

/**
 * Commandes d'une animation pilotée par `useHorloge` : Démarrer / Pause / Reprendre, Réinitialiser, vitesse (Lente, Normale,
 * Rapide) et, si `curseur`, instant observé. Chaque bouton a une fonction réelle.
 */
export function Lecteur({ h, duree, onReinitialiser, curseur = true }: { h: Horloge; duree: number; onReinitialiser: () => void; curseur?: boolean }) {
  const idV = useId();
  const idT = useId();
  const commence = h.t > 0 && h.t < duree;
  const facteur = h.vitesse;
  const courant = VITESSES_ANIMATION.find((v) => v.facteur === facteur)?.id ?? "normale";
  return (
    <div role="group" aria-label="Commandes de l'animation" className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {h.enLecture ? (
          <Bouton onClick={h.pause} variante="plein">
            <IconPlayerPause size={18} aria-hidden="true" />
            Pause
          </Bouton>
        ) : (
          <Bouton onClick={h.lecture} variante="plein">
            <IconPlayerPlay size={18} aria-hidden="true" />
            {commence ? "Reprendre" : "Démarrer"}
          </Bouton>
        )}
        <Bouton onClick={onReinitialiser}>
          <IconRefresh size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
        <label htmlFor={idV} className="ml-auto flex items-center gap-2 text-xs font-semibold text-fh-ardoise/80">
          Vitesse
          <select id={idV} value={courant} onChange={(e) => h.setVitesse(VITESSES_ANIMATION.find((v) => v.id === e.target.value)?.facteur ?? 1)} className="min-h-11 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
            {VITESSES_ANIMATION.map((v) => (
              <option key={v.id} value={v.id}>
                {v.libelle}
              </option>
            ))}
          </select>
        </label>
      </div>
      {curseur && (
        <label htmlFor={idT} className="flex min-w-0 items-center gap-2 text-xs font-semibold text-fh-ardoise/80">
          <span className="shrink-0">Avancement</span>
          <input id={idT} type="range" min={0} max={duree} step={duree / 200} value={h.t} onChange={(e) => { h.pause(); h.setT(Number(e.target.value)); }} className="h-8 min-w-0 flex-1 accent-[#2563EB]" aria-valuetext={`${Math.round((h.t / duree) * 100)} %`} />
        </label>
      )}
      {h.reduit && <p className="text-xs text-fh-ardoise/70">Animations réduites sur cet appareil : la lecture avance par pas d&apos;une demi-seconde.</p>}
    </div>
  );
}
