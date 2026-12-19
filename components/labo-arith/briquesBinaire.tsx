"use client";

/** Briques partagées par les expériences « Interrupteurs binaires » et « Addition binaire » : rangée d'interrupteurs et animations CSS. */

import { Palette } from "./commun";

/** Animations CSS (retenue qui monte, lecture des restes) ; désactivées si l'élève demande moins de mouvement. Usage : `<StylesAnimationBinaire />` une fois par expérience. */
export function StylesAnimationBinaire() {
  return (
    <style>{`
@media (prefers-reduced-motion: no-preference) {
  @keyframes labo-retenue-monte { 0% { opacity: 0; transform: translate(70%, 120%) scale(0.6); } 60% { opacity: 1; } 100% { opacity: 1; transform: translate(0, 0) scale(1); } }
  @keyframes labo-lit-reste { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.25); } }
  @keyframes labo-apparait { 0% { opacity: 0; transform: translateY(-8px); } 100% { opacity: 1; transform: none; } }
  .labo-retenue { animation: labo-retenue-monte 0.7s ease-out both; }
  .labo-lit { animation: labo-lit-reste 0.6s ease-in-out both; }
  .labo-apparait { animation: labo-apparait 0.4s ease-out both; }
}
`}</style>
  );
}

export interface PropsInterrupteurs {
  /** Bits, poids fort d'abord. */
  bits: readonly number[];
  onBasculer: (index: number) => void;
  /** Couleur de la lampe allumée. */
  couleur?: string;
  /** Nom du nombre pour les lecteurs d'écran (« a », « le nombre »). */
  nom?: string;
  /** Affiche la puissance de 2 au-dessus de chaque interrupteur. */
  poids?: boolean;
  desactive?: boolean;
}

function Lampe({ allumee, couleur }: { allumee: boolean; couleur: string }) {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
      {allumee &&
        [0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={20} y1={3} x2={20} y2={7} stroke={couleur} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${a} 20 20)`} />
        ))}
      <circle cx={20} cy={20} r={11} fill={allumee ? couleur : "#f1f5f9"} stroke={allumee ? couleur : "#94a3b8"} strokeWidth={2.5} className="transition-colors duration-200 motion-reduce:transition-none" />
      <text x={20} y={25} textAnchor="middle" fontSize={14} fontWeight={800} fill={allumee ? "#ffffff" : "#64748b"}>
        {allumee ? 1 : 0}
      </text>
    </svg>
  );
}

/** Rangée d'interrupteurs (role=switch, clavier : Espace ou Entrée), groupés par 4 bits. Usage : `<RangeeInterrupteurs bits={bits} onBasculer={(i) => …} poids />`. */
export function RangeeInterrupteurs({ bits, onBasculer, couleur = Palette.bleu, nom = "le nombre", poids = true, desactive = false }: PropsInterrupteurs) {
  const n = bits.length;
  const groupes: number[][] = [];
  for (let i = 0; i < n; i += 4) groupes.push(Array.from({ length: Math.min(4, n - i) }, (_, k) => i + k));
  return (
    <div role="group" aria-label={`Interrupteurs de ${nom}, poids fort à gauche`} className="flex min-w-0 flex-wrap justify-center gap-x-3 gap-y-2">
      {groupes.map((g, gi) => (
        <div key={gi} className="flex gap-1 rounded-xl bg-sky-50/70 px-1 py-1">
          {g.map((i) => {
            const p = 2 ** (n - 1 - i);
            const on = bits[i] === 1;
            return (
              <button
                key={i}
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={`Bit de poids ${p} (2 puissance ${n - 1 - i}) : ${on ? "allumé, vaut 1" : "éteint, vaut 0"}`}
                disabled={desactive}
                onClick={() => onBasculer(i)}
                className="flex min-h-[5.75rem] min-w-11 flex-col items-center justify-between gap-1 rounded-lg px-1 py-1 transition-colors hover:bg-sky-100 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif disabled:cursor-not-allowed disabled:opacity-60"
              >
                {poids && <span className={`text-xs font-extrabold tabular-nums ${on ? "text-fh-bleu" : "text-slate-400"}`}>{p}</span>}
                <Lampe allumee={on} couleur={couleur} />
                <span aria-hidden="true" className={`relative block h-6 w-9 rounded-full border-2 transition-colors duration-200 motion-reduce:transition-none ${on ? "border-fh-bleu-vif bg-fh-bleu-vif" : "border-slate-400 bg-slate-200"}`}>
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200 motion-reduce:transition-none ${on ? "left-[1.1rem]" : "left-0.5"}`} />
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
