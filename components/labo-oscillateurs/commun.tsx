"use client";

import { useId, useState, type ReactNode } from "react";
import { IconBulb, IconChartLine, IconEye, IconPencil, IconRefresh, IconRuler2, IconTable, IconTargetArrow } from "@tabler/icons-react";

import type { Question } from "@/lib/dynamiqueExercices";
import { Bouton, CarteQuestion, Etapes, Panneau, Pastille, type Etape } from "@/components/labo-dynamique/ui";

/** Couleurs des grandeurs, identiques dans les schémas, les légendes et les courbes (la couleur n'est jamais seule : symboles et légendes l'accompagnent). */
export const CO = {
  force: "#DC2626",
  vitesse: "#15803D",
  acceleration: "#7C3AED",
  position: "#2563EB",
  profond: "#102A66",
  ec: "#C2410C",
  ep: "#2563EB",
  em: "#0F766E",
  reaction: "#0891B2",
  gris: "#64748B",
  ressort: "#475569",
  solide: "#FDE68A",
} as const;

/** Chemin SVG d'un ressort en zigzag entre deux points (n'importe quelle orientation) ; spires serrées si le ressort est comprimé. */
export function cheminRessort(x1: number, y1: number, x2: number, y2: number, spires = 10, amp = 9): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  if (!(L > 1)) return `M${x1.toFixed(1)},${y1.toFixed(1)}`;
  const ux = dx / L;
  const uy = dy / L;
  const nx = -uy;
  const ny = ux;
  const lead = Math.min(12, L * 0.14);
  const util = Math.max(0, L - 2 * lead);
  const a = Math.min(amp, (util / spires) * 0.9);
  const pts: string[] = [`M${x1.toFixed(1)},${y1.toFixed(1)}`, `L${(x1 + ux * lead).toFixed(1)},${(y1 + uy * lead).toFixed(1)}`];
  const n = spires * 2;
  for (let i = 1; i < n; i++) {
    const s = lead + (util * i) / n;
    const sg = i % 2 === 1 ? 1 : -1;
    pts.push(`L${(x1 + ux * s + nx * a * sg).toFixed(1)},${(y1 + uy * s + ny * a * sg).toFixed(1)}`);
  }
  pts.push(`L${(x2 - ux * lead).toFixed(1)},${(y2 - uy * lead).toFixed(1)}`, `L${x2.toFixed(1)},${y2.toFixed(1)}`);
  return pts.join(" ");
}

export function Ressort({ x1, y1, x2, y2, couleur = CO.ressort, spires = 10, amp = 9, epaisseur = 2.6 }: { x1: number; y1: number; x2: number; y2: number; couleur?: string; spires?: number; amp?: number; epaisseur?: number }) {
  return <path d={cheminRessort(x1, y1, x2, y2, spires, amp)} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Support fixe hachuré : mur (vertical) ou plafond (horizontal). */
export function Support({ x, y, longueur, orientation }: { x: number; y: number; longueur: number; orientation: "mur-gauche" | "mur-droit" | "plafond" }) {
  const traits: ReactNode[] = [];
  const n = Math.max(2, Math.floor(longueur / 11));
  for (let i = 0; i <= n; i++) {
    const s = (longueur * i) / n;
    if (orientation === "plafond") traits.push(<line key={i} x1={x + s} y1={y} x2={x + s - 8} y2={y - 9} stroke="#64748B" strokeWidth={1.6} />);
    else {
      const d = orientation === "mur-gauche" ? -9 : 9;
      traits.push(<line key={i} x1={x} y1={y + s} x2={x + d} y2={y + s + 8} stroke="#64748B" strokeWidth={1.6} />);
    }
  }
  return (
    <g>
      {orientation === "plafond" ? <line x1={x} y1={y} x2={x + longueur} y2={y} stroke="#334155" strokeWidth={3} /> : <line x1={x} y1={y} x2={x} y2={y + longueur} stroke="#334155" strokeWidth={3} />}
      {traits}
    </g>
  );
}

export function Alerte({ children, ton = "info" }: { children: ReactNode; ton?: "alerte" | "info" }) {
  const style = ton === "alerte" ? "border-rose-300 bg-rose-50 text-rose-900" : "border-sky-200 bg-sky-50 text-sky-900";
  return (
    <p role={ton === "alerte" ? "alert" : "status"} className={`rounded-lg border px-3 py-2 text-sm font-medium ${style}`}>
      {children}
    </p>
  );
}

export interface CadreOscProps {
  titre: string;
  icone?: ReactNode;
  principe?: ReactNode;
  scene: ReactNode;
  commandes?: ReactNode;
  alerte?: ReactNode;
  scenarios?: Array<{ id: string; libelle: string }>;
  scenarioActif?: string | null;
  onScenario?: (id: string) => void;
  onReprendre: () => void;
  parametres: ReactNode;
  options?: ReactNode;
  resultats: ReactNode;
  graphiques: ReactNode;
  releve: ReactNode;
  etapes: Etape[];
  questions: Question[];
}

type Mode = "observer" | "comprendre" | "exercer";
const MODES: Array<{ id: Mode; libelle: string; icone: ReactNode }> = [
  { id: "observer", libelle: "Observer", icone: <IconEye size={18} aria-hidden="true" /> },
  { id: "comprendre", libelle: "Comprendre", icone: <IconBulb size={18} aria-hidden="true" /> },
  { id: "exercer", libelle: "S'exercer", icone: <IconPencil size={18} aria-hidden="true" /> },
];
const AIDE: Record<Mode, string> = {
  observer: "Manipule les paramètres et regarde les grandeurs se mettre à jour.",
  comprendre: "Le raisonnement, de l'hypothèse à l'application numérique.",
  exercer: "Calcule et vérifie ta réponse.",
};

/**
 * Cadre commun aux huit expériences : modes Observer / Comprendre / S'exercer. L'animation, les paramètres et les résultats
 * restent visibles dans les trois modes (les questions et les calculs portent sur la situation affichée) ; le volet du bas change.
 */
export function CadreOsc(c: CadreOscProps) {
  const [mode, setMode] = useState<Mode>("observer");
  const [volet, setVolet] = useState<"courbes" | "releve">("courbes");
  const id = useId();
  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Mode pédagogique" className="flex flex-wrap items-center gap-2">
        {MODES.map((m) => (
          <Pastille key={m.id} actif={mode === m.id} onClick={() => setMode(m.id)}>
            <span className="inline-flex items-center gap-1.5">
              {m.icone}
              {m.libelle}
            </span>
          </Pastille>
        ))}
        <span className="text-xs text-fh-ardoise/70">{AIDE[mode]}</span>
      </div>
      {c.alerte}
      <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-2 @[64rem]:grid-cols-[minmax(0,1fr)_19rem] @[64rem]:items-start">
        <div className="flex min-w-0 flex-col gap-3 @2xl:col-span-2 @[64rem]:col-span-1 @[64rem]:col-start-1 @[64rem]:row-start-1">
          <Panneau titre={c.titre} icone={c.icone}>
            {c.principe && <p className="text-sm text-fh-ardoise">{c.principe}</p>}
            {c.scene}
            {c.commandes}
          </Panneau>
        </div>
        <div className="grid min-w-0 grid-cols-1 items-start gap-3 @2xl:col-span-2 @2xl:grid-cols-2 @[64rem]:col-span-1 @[64rem]:col-start-2 @[64rem]:row-span-2 @[64rem]:row-start-1 @[64rem]:grid-cols-1">
          <Panneau titre="Résultats en direct" ton="resultat">
            {c.resultats}
          </Panneau>
          <Panneau titre="Paramètres" icone={<IconRuler2 size={20} aria-hidden="true" className="text-[#2563EB]" />}>
            {c.scenarios && c.onScenario && (
              <div role="group" aria-label="Situations du cours" className="flex flex-wrap items-center gap-2">
                {c.scenarios.map((s) => (
                  <Pastille key={s.id} actif={c.scenarioActif === s.id} onClick={() => c.onScenario?.(s.id)}>
                    {s.libelle}
                  </Pastille>
                ))}
              </div>
            )}
            <div>
              <Bouton onClick={c.onReprendre}>
                <IconRefresh size={18} aria-hidden="true" />
                Valeurs initiales
              </Bouton>
            </div>
            <div className="flex min-w-0 flex-col gap-3 [&>*]:min-w-0">{c.parametres}</div>
            {c.options && (
              <div role="group" aria-label="Affichage" className="flex flex-wrap gap-x-4">
                {c.options}
              </div>
            )}
          </Panneau>
        </div>
        <div className="flex min-w-0 flex-col gap-3 @2xl:col-span-2 @[64rem]:col-span-1 @[64rem]:col-start-1 @[64rem]:row-start-2">
          {mode === "observer" && (
            <Panneau titre="Explorer" icone={<IconTargetArrow size={20} aria-hidden="true" className="text-[#2563EB]" />}>
              <div role="tablist" aria-label="Volets d'exploration" className="grid grid-cols-2 gap-1.5">
                {([
                  { id: "courbes", libelle: "Courbes", icone: <IconChartLine size={18} aria-hidden="true" /> },
                  { id: "releve", libelle: "Relevé de mesures", icone: <IconTable size={18} aria-hidden="true" /> },
                ] as const).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    id={`${id}-onglet-${v.id}`}
                    aria-selected={volet === v.id}
                    aria-controls={`${id}-volet-${v.id}`}
                    onClick={() => setVolet(v.id)}
                    className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm font-semibold leading-tight transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                      volet === v.id ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-[#eef4ff]"
                    }`}
                  >
                    {v.icone}
                    {v.libelle}
                  </button>
                ))}
              </div>
              <div role="tabpanel" id={`${id}-volet-${volet}`} aria-labelledby={`${id}-onglet-${volet}`} className="min-w-0">
                {volet === "courbes" ? c.graphiques : c.releve}
              </div>
            </Panneau>
          )}
          {mode === "comprendre" && (
            <Panneau titre="Comprendre les calculs" ton="explication">
              <Etapes etapes={c.etapes} />
            </Panneau>
          )}
          {mode === "exercer" && (
            <Panneau titre="S'exercer" ton="explication">
              {c.questions.length === 0 ? (
                <Alerte>Choisis d&apos;abord des paramètres valides : les questions sont générées à partir de la situation affichée.</Alerte>
              ) : (
                <div className="flex min-w-0 flex-col gap-3">
                  <p className="text-xs text-fh-ardoise/80">Les questions portent sur la situation affichée et changent avec les paramètres. Tolérance : 2 % sur les valeurs numériques. Tu peux recommencer autant de fois que tu veux.</p>
                  <ol className="flex min-w-0 flex-col gap-3">
                    {c.questions.map((q, i) => (
                      <CarteQuestion key={`${q.id}-${q.enonce}`} q={q} numero={i + 1} />
                    ))}
                  </ol>
                </div>
              )}
            </Panneau>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Aides de mise en forme (LaTeX) ----------------------------------------------------------------------------------

/** Nombre pour LaTeX : virgule décimale protégée par des accolades (sinon KaTeX ajoute une espace après la virgule). */
export function nb(x: number, d = 2): string {
  if (!Number.isFinite(x)) return "—";
  return String(Number(x.toFixed(d))).replace(".", "{,}").replace("-", "-");
}
export function texEquationHoraire(A: number, w: number, phi: number | null, d = 3): string {
  if (phi === null) return String.raw`x(t) = 0`;
  const signe = phi >= 0 ? "+" : "-";
  return String.raw`x(t) = ${nb(A, d)}\,\cos\!\left(${nb(w, 2)}\,t ${signe} ${nb(Math.abs(phi), 2)}\right)`;
}
