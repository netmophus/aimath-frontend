"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Check, ChevronDown, RotateCcw, X } from "lucide-react";

import { verifierReponse, type QuestionQCM } from "@/lib/laboGenetique";

/** Couleurs conventionnelles (schémas pédagogiques ; elles ne représentent ni pigmentation ni caractère physique). */
export const GC = {
  pere: "#2563EB",
  pereFond: "#DBEAFE",
  mere: "#7C3AED",
  mereFond: "#EDE9FE",
  adn: "#C026D3",
  noyau: "#BFDBFE",
  noyauBord: "#2563EB",
  cyto: "#FEF3C7",
  membrane: "#B45309",
  mito: "#FDBA74",
  mitoBord: "#C2410C",
  encre: "#102A66",
  gris: "#64748B",
  ok: "#059669",
  M: "#0D9488",
  MFond: "#CCFBF1",
  C: "#EA580C",
  CFond: "#FFEDD5",
  peau: ["#6B3F22", "#7B4B2A", "#8A5A36", "#744529"],
} as const;

// ─── Accessibilité : réduction des animations ────────────────────────────────────────────────────────────────────

/** Vrai si le visiteur a demandé de réduire les animations (le rendu serveur suppose faux). */
export function useMouvementReduit(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Temporisateurs rattachés au composant : tous annulés au démontage et à `annuler()` (aucune fuite entre simulations). */
export function useTemporisateurs() {
  const ids = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const annuler = useCallback(() => {
    ids.current.forEach((t) => clearTimeout(t));
    ids.current.clear();
  }, []);
  const planifier = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      ids.current.delete(t);
      fn();
    }, ms);
    ids.current.add(t);
  }, []);
  useEffect(() => annuler, [annuler]);
  return { planifier, annuler };
}

// ─── Commandes ───────────────────────────────────────────────────────────────────────────────────────────────────

export function Bouton({
  onClick,
  children,
  variante = "contour",
  disabled,
  pressed,
  label,
}: {
  onClick: () => void;
  children: ReactNode;
  variante?: "plein" | "contour";
  disabled?: boolean;
  pressed?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={label}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-45 ${
        variante === "plein"
          ? "border-[#2563EB] bg-[#2563EB] text-white hover:bg-[#1d4ed8]"
          : pressed
            ? "border-[#2563EB] bg-[#DBEAFE] text-[#102A66]"
            : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-[#EFF6FF]"
      }`}
    >
      {children}
    </button>
  );
}

export function Pastille({ actif, onClick, children, couleur, disabled }: { actif: boolean; onClick: () => void; children: ReactNode; couleur?: string; disabled?: boolean }) {
  const c = couleur ?? "#2563EB";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={actif}
      style={actif ? { backgroundColor: c, borderColor: c, color: "#fff" } : { borderColor: c, color: "#102A66" }}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border-2 bg-white px-3.5 text-sm font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-45"
    >
      {children}
    </button>
  );
}

export function Panneau({ titre, children, ton = "neutre", icone }: { titre: string; children: ReactNode; ton?: "neutre" | "resultat" | "explication" | "alerte"; icone?: ReactNode }) {
  const style = ton === "resultat" ? "border-emerald-200 bg-emerald-50" : ton === "explication" ? "border-sky-200 bg-sky-50" : ton === "alerte" ? "border-amber-200 bg-amber-50" : "border-[#dbe7ff] bg-white";
  return (
    <section aria-label={titre} className={`flex min-w-0 flex-col gap-2 rounded-xl border p-3 sm:p-4 ${style}`}>
      <h4 className="m-0 flex items-center gap-2 text-sm font-bold text-[#102A66]">
        {icone}
        {titre}
      </h4>
      {children}
    </section>
  );
}

/** Groupe d'options exclusives (radio accessibles au clavier, grandes cibles tactiles). */
export function Groupe({ legende, children }: { legende: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={legende} className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-xs font-bold uppercase tracking-wide text-[#102A66]/70">{legende}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// ─── Questions de réflexion ─────────────────────────────────────────────────────────────────────────────────────────

function CarteQuestion({ q, numero, onValide }: { q: QuestionQCM; numero: number; onValide: (juste: boolean) => void }) {
  const id = useId();
  const [choix, setChoix] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const valider = () => {
    const juste = verifierReponse(q, choix);
    setVerdict(juste);
    onValide(juste);
  };
  const refaire = () => {
    setChoix(null);
    setVerdict(null);
  };
  return (
    <li style={{ listStyle: "none" }} className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
      <p className="m-0 min-w-0 text-sm font-semibold text-[#102A66]">
        <span className="mr-1 text-[#2563EB]">Question {numero}.</span>
        {q.enonce}
      </p>
      <fieldset className="m-0 flex min-w-0 flex-col gap-0.5 border-0 p-0">
        <legend className="sr-only">Réponses possibles à la question {numero}</legend>
        {q.options.map((o, i) => (
          <label key={o} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#102A66]">
            <input
              type="radio"
              name={`${id}-choix`}
              checked={choix === i}
              disabled={verdict !== null}
              onChange={() => setChoix(i)}
              className="h-5 w-5 shrink-0 accent-[#2563EB]"
            />
            <span className="min-w-0">
              <span className="mr-1 font-bold">{String.fromCharCode(65 + i)}.</span>
              {o}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={valider} disabled={choix === null || verdict !== null}>
          <Check size={18} aria-hidden="true" />
          Valider
        </Bouton>
        <Bouton onClick={refaire} disabled={verdict === null}>
          <RotateCcw size={18} aria-hidden="true" />
          Réessayer
        </Bouton>
      </div>
      {verdict !== null && (
        <div role="status" className={`flex min-w-0 flex-col gap-1.5 rounded-lg px-3 py-2 text-sm ${verdict ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <p className="m-0 flex items-center gap-2 font-bold">
            {verdict ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
            {verdict ? "Bonne réponse." : "Ce n'est pas la bonne réponse. Lis l'explication, puis réessaie."}
          </p>
          <p className="m-0">
            <span className="font-bold">Explication : </span>
            {q.explication}
          </p>
          {q.precision && <p className="m-0 text-[0.8rem] opacity-90">{q.precision}</p>}
        </div>
      )}
    </li>
  );
}

/** Série de questions, verrouillée tant que l'élève n'a pas manipulé (les réponses ne sont jamais données avant l'action). */
export function Questions({ questions, deverrouille, consigneVerrou }: { questions: readonly QuestionQCM[]; deverrouille: boolean; consigneVerrou: string }) {
  const [reussies, setReussies] = useState<Record<string, boolean>>({});
  if (!deverrouille) {
    return (
      <p data-testid="questions-verrouillees" className="m-0 rounded-lg border border-dashed border-[#c9d8f5] bg-white px-3 py-2.5 text-sm text-[#102A66]/80">
        {consigneVerrou}
      </p>
    );
  }
  const nb = Object.values(reussies).filter(Boolean).length;
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <ol style={{ listStyle: "none" }} className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0">
        {questions.map((q, i) => (
          <CarteQuestion key={q.id} q={q} numero={i + 1} onValide={(juste) => setReussies((r) => ({ ...r, [q.id]: juste || r[q.id] === true }))} />
        ))}
      </ol>
      <p aria-live="polite" className="m-0 text-xs font-semibold text-[#102A66]/70">
        Bonnes réponses : {nb} / {questions.length}
      </p>
    </div>
  );
}

/** Zone de manipulation : illustration interactive, puis commandes et observation (une colonne sur smartphone, deux sur ordinateur). */
export function ZoneManipulation({ scene, commandes, observation }: { scene?: ReactNode; commandes?: ReactNode; observation?: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2 lg:sticky lg:top-4">{scene}</div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commandes">{commandes}</Panneau>
        <Panneau titre="Observation" ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
            {observation}
          </div>
        </Panneau>
      </div>
    </div>
  );
}

// ─── Cadre commun d'une simulation ───────────────────────────────────────────────────────────────────────────────────

export function CadreSimulation({
  titre,
  objectif,
  introduction,
  consigne,
  scene,
  commandes,
  observation,
  questions,
  conclusion,
  conclusionVisible,
  limites,
  onRecommencer,
  haut,
  selecteurModes,
  corps,
}: {
  titre: string;
  objectif: string;
  introduction: ReactNode;
  consigne: string;
  scene?: ReactNode;
  commandes?: ReactNode;
  observation?: ReactNode;
  questions: ReactNode;
  conclusion: string;
  conclusionVisible: boolean;
  limites: ReactNode;
  onRecommencer: () => void;
  haut?: ReactNode;
  selecteurModes?: ReactNode;
  /** Remplace la zone de manipulation (simulations à plusieurs modes qui gèrent leur propre zone). */
  corps?: ReactNode;
}) {
  return (
    <article aria-label={titre} className="@container flex min-w-0 flex-col gap-3.5">
      {haut}
      <header className="flex min-w-0 flex-col gap-2">
        <h4 className="m-0 text-lg font-extrabold leading-snug text-[#102A66]">{titre}</h4>
        <p className="m-0 text-sm font-semibold text-[#2563EB]">Objectif : {objectif}</p>
        <div className="min-w-0 text-sm leading-relaxed text-fh-ardoise [&>p]:m-0 [&>p+p]:mt-2">{introduction}</div>
        <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm font-semibold text-[#102A66]">Consigne : {consigne}</p>
      </header>
      {selecteurModes}
      {corps ?? <ZoneManipulation scene={scene} commandes={commandes} observation={observation} />}
      <Panneau titre="Question de réflexion" ton="neutre">
        {questions}
      </Panneau>
      {conclusionVisible && (
        <Panneau titre="Conclusion scientifique" ton="explication">
          <p className="m-0 text-sm font-semibold leading-relaxed text-[#102A66]">{conclusion}</p>
        </Panneau>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={onRecommencer}>
          <RotateCcw size={18} aria-hidden="true" />
          Recommencer
        </Bouton>
      </div>
      <details className="group rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-bold">
          Limites scientifiques de ce modèle
          <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="flex min-w-0 flex-col gap-1.5 pb-2 [&>p]:m-0">{limites}</div>
      </details>
    </article>
  );
}

// ─── Primitives SVG ───────────────────────────────────────────────────────────────────────────────────────────────

/** Personne stylisée (schéma). Les couleurs de vêtement n'ont aucune signification biologique. */
export function Personne({ x, base, h, peau, haut, robe = false, titre }: { x: number; base: number; h: number; peau: string; haut: string; robe?: boolean; titre?: string }) {
  const r = h * 0.115;
  const cy = base - h + r;
  const yt = cy + r + h * 0.03;
  const ht = h * 0.34;
  return (
    <g role={titre ? "img" : undefined} aria-label={titre} aria-hidden={titre ? undefined : true}>
      {robe ? (
        <path d={`M${x - h * 0.15} ${yt + ht * 0.2} L${x + h * 0.15} ${yt + ht * 0.2} L${x + h * 0.23} ${base - h * 0.1} L${x - h * 0.23} ${base - h * 0.1} Z`} fill="#475569" stroke="#1F2937" strokeWidth={2} />
      ) : (
        <>
          <rect x={x - h * 0.115} y={yt + ht - 4} width={h * 0.09} height={base - (yt + ht) + 4} rx={3} fill="#475569" stroke="#1F2937" strokeWidth={2} />
          <rect x={x + h * 0.025} y={yt + ht - 4} width={h * 0.09} height={base - (yt + ht) + 4} rx={3} fill="#475569" stroke="#1F2937" strokeWidth={2} />
        </>
      )}
      <path d={`M${x - h * 0.13} ${yt + h * 0.03} q${-h * 0.08} ${h * 0.14} ${-h * 0.04} ${h * 0.27}`} fill="none" stroke={peau} strokeWidth={h * 0.055} strokeLinecap="round" />
      <path d={`M${x + h * 0.13} ${yt + h * 0.03} q${h * 0.08} ${h * 0.14} ${h * 0.04} ${h * 0.27}`} fill="none" stroke={peau} strokeWidth={h * 0.055} strokeLinecap="round" />
      <rect x={x - h * 0.14} y={yt} width={h * 0.28} height={ht} rx={h * 0.06} fill={haut} stroke="#1F2937" strokeWidth={2} />
      <rect x={x - r * 0.28} y={cy + r - 3} width={r * 0.56} height={h * 0.05} fill={peau} />
      <circle cx={x} cy={cy} r={r} fill={peau} stroke="#1F2937" strokeWidth={2} />
      <path d={`M${x - r} ${cy - 2} A${r} ${r} 0 0 1 ${x + r} ${cy - 2} Q${x} ${cy - r * 0.55} ${x - r} ${cy - 2} Z`} fill="#111827" />
      <circle cx={x - r * 0.35} cy={cy + r * 0.05} r={r * 0.09} fill="#111827" />
      <circle cx={x + r * 0.35} cy={cy + r * 0.05} r={r * 0.09} fill="#111827" />
      <path d={`M${x - r * 0.3} ${cy + r * 0.42} q${r * 0.3} ${r * 0.28} ${r * 0.6} 0`} fill="none" stroke="#111827" strokeWidth={1.8} />
    </g>
  );
}

/** Symbole de l'information génétique : une même convention graphique (trait violet ondulé) pour toutes les cellules. */
export function SymboleAdn({ x, y, taille = 20, opacite = 1, epaisseur = 2.4 }: { x: number; y: number; taille?: number; opacite?: number; epaisseur?: number }) {
  const t = taille;
  return (
    <path
      d={`M${x - t / 2} ${y} q${t * 0.12} ${-t * 0.45} ${t * 0.25} 0 t${t * 0.25} 0 t${t * 0.25} 0 t${t * 0.25} 0`}
      fill="none"
      stroke={GC.adn}
      strokeWidth={epaisseur}
      strokeLinecap="round"
      opacity={opacite}
    />
  );
}

export function Cellule({ x, y, r, adn = true, couleurs }: { x: number; y: number; r: number; adn?: boolean; couleurs?: { fond?: string; bord?: string } }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={couleurs?.fond ?? "#FCE7F3"} stroke={couleurs?.bord ?? "#9D174D"} strokeWidth={Math.max(1.5, r * 0.12)} />
      <circle cx={x} cy={y} r={r * 0.5} fill={GC.noyau} stroke={GC.noyauBord} strokeWidth={Math.max(1, r * 0.08)} />
      {adn && <SymboleAdn x={x} y={y} taille={r * 0.62} epaisseur={Math.max(1.2, r * 0.09)} />}
    </g>
  );
}

export function Oeuf({ x, y, r = 22, version }: { x: number; y: number; r?: number; version?: ReactNode }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#FEF3C7" stroke="#B45309" strokeWidth={3} />
      <ellipse cx={x} cy={y} rx={r * 0.5} ry={r * 0.4} fill={GC.noyau} stroke={GC.noyauBord} strokeWidth={2} />
      {version}
    </g>
  );
}
