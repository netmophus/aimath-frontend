"use client";

import { useState } from "react";

import { Eau, Hydroxyde, Oxonium } from "@/components/labo-chimie-eau/Particules";
import { Btn, CurseurNombre, Riche, useAnimation } from "../../commun";
import { EAUX_FOND, PERIODE_S, SITES, compteurs, etatSite, frac, nbIons, phaseVue, type E10 } from "./donnees";

/** Un site de réaction : deux molécules d'eau qui réagissent, les ions formés, puis leur recombinaison. */
function Site({ cx, cy, k, u, o, etiquettes }: { cx: number; cy: number; k: number; u: number; o: number; etiquettes: boolean }) {
  const s = etatSite(u);
  const d = s.d * k;
  const xa = cx - d / 2;
  const xb = cx + d / 2;
  const sc = 2 * k;
  const ya = cy - s.dy * k;
  const yb = cy + s.dy * k;
  const f = s.fleche;
  const fs = etiquettes ? 22 : 18;
  return (
    <g opacity={o}>
      {s.eau > 0.01 && (
        <>
          <Eau x={xa} y={cy} rot={-90} s={sc} o={s.eau} />
          <Eau x={xb} y={cy} rot={-90} s={sc} o={s.eau} />
        </>
      )}
      {s.ions > 0.01 && (
        <>
          <Hydroxyde x={xa} y={ya} s={sc} o={s.ions} />
          <Oxonium x={xb} y={yb} s={sc} o={s.ions} />
        </>
      )}
      {f && f.a > 0.05 && (
        <g aria-hidden="true" opacity={f.a}>
          <path d={f.sens === 1 ? `M ${xa + 10 * k} ${cy - 20 * k} Q ${cx} ${cy - 46 * k} ${xb - 6 * k} ${cy - 20 * k}` : `M ${xb - 6 * k} ${cy - 20 * k} Q ${cx} ${cy - 46 * k} ${xa + 10 * k} ${cy - 20 * k}`} fill="none" stroke="#EA580C" strokeWidth={3} strokeDasharray="6 4" />
          <polygon points={f.sens === 1 ? `${xb - 6 * k},${cy - 20 * k} ${xb - 6 * k - 10},${cy - 20 * k - 7} ${xb - 6 * k - 8},${cy - 20 * k + 4}` : `${xa + 10 * k},${cy - 20 * k} ${xa + 10 * k + 10},${cy - 20 * k - 7} ${xa + 10 * k + 8},${cy - 20 * k + 4}`} fill="#EA580C" />
          <text x={cx} y={cy - 52 * k - 2} textAnchor="middle" fontSize={22} fontWeight={800} fill="#C2410C">H⁺</text>
        </g>
      )}
      {etiquettes && (
        <g fontSize={fs} fontWeight={700} fill="#102A66" textAnchor="middle" aria-hidden="true">
          {s.eau > 0.5 && (<><text x={xa} y={cy + 56 * k}>H₂O</text><text x={xb} y={cy + 56 * k}>H₂O</text></>)}
          {s.ions > 0.5 && (<><text x={xa} y={ya + 52 * k}>OH⁻</text><text x={xb} y={yb + 52 * k}>H₃O⁺</text></>)}
        </g>
      )}
    </g>
  );
}

export function Scene10({ e, set, mode, reduit }: { e: E10; set: (p: Partial<E10>) => void; mode: string; reduit: boolean }) {
  const [T, setT] = useState(e.phase);
  const [phasePrec, setPhasePrec] = useState(e.phase);
  // Une nouvelle phase imposée (curseur, étape du pas à pas) replace le cycle ; en lecture, T progresse seul.
  if (e.phase !== phasePrec) {
    setPhasePrec(e.phase);
    if (Math.abs(frac(T) - e.phase) > 1e-4) setT(e.phase);
  }
  const anime = e.lecture && !reduit;
  useAnimation(anime, (dt) => setT((x) => x + (dt / 1000 / PERIODE_S) * e.vitesse));

  const ref = anime ? T : e.phase;
  const g = e.seul ? [{ cx: 300, cy: 150, off: 0 }] : SITES;
  const k = e.seul ? 1.7 : 1;
  const nb = nbIons(frac(ref));
  const c = compteurs(anime ? T : 0);
  const commandes = mode !== "comprendre";
  const ionsTxt = nb === 1 ? "1 site sur 5 porte" : `${nb} sites sur 5 portent`;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg viewBox="0 0 600 300" width="100%" role="img" style={{ height: "auto", display: "block", background: "#EFF6FF", borderRadius: 12 }}>
        <title>Autoprotolyse de l’eau : deux molécules d’eau donnent un ion hydronium et un ion hydroxyde, et inversement</title>
        <desc>
          {e.seul
            ? "Un seul événement agrandi : deux molécules d’eau voisines échangent un ion H⁺, forment H₃O⁺ et OH⁻, puis se recombinent."
            : "Cinq sites où des paires de molécules d’eau forment des ions H₃O⁺ et OH⁻ puis les recombinent, au milieu de molécules d’eau en agitation. Le nombre d’ions présents fluctue autour d’une valeur moyenne : équilibre dynamique."}
        </desc>
        <rect x={6} y={6} width={588} height={288} rx={14} fill="#DBEAFE" stroke="#93C5FD" strokeWidth={3} />
        <g opacity={e.seul ? 0.28 : 1}>
          {EAUX_FOND.map((w) => {
            const t = reduit || !anime ? 0 : T;
            const a = 2 * Math.PI * (t * (2 + (w.k % 3)) + w.k * 0.37);
            return <Eau key={w.k} x={w.x + 6 * Math.sin(a)} y={w.y + 6 * Math.cos(a * 0.8)} rot={w.rot + 25 * Math.sin(a * 0.6)} s={2} />;
          })}
        </g>
        {g.map((s, i) => {
          const { u, o } = phaseVue(e.vue, frac(ref + s.off));
          return <Site key={i} cx={s.cx} cy={s.cy} k={k} u={u} o={o} etiquettes={e.seul} />;
        })}
      </svg>
      <p className="m-0 text-sm text-fh-ardoise" aria-live="off">
        {e.vue === "equilibre" && !e.seul && (
          <>À cet instant, {ionsTxt} une paire <Riche texte="$\mathrm{H_3O^+}$ / $\mathrm{OH^-}$" />.
            {anime && <> Depuis le début : {c.formes} formation(s), {c.recombines} recombinaison(s).</>}</>
        )}
        {e.vue === "equilibre" && e.seul && <>Un seul événement, agrandi : le même cycle se répète sans fin.</>}
        {e.vue === "direct" && <>Vue du sens direct seul : l’animation recommence. Dans la réalité, le sens inverse l’empêche d’accumuler des ions.</>}
        {e.vue === "inverse" && <>Vue du sens inverse seul : les ions se recombinent en molécules d’eau.</>}
      </p>
      {commandes && (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {!reduit && (
              <Btn
                onClick={() => (e.lecture ? set({ lecture: false, phase: frac(T) }) : set({ lecture: true }))}
                pressed={e.lecture}
                label={e.lecture ? "Pause de l'animation" : "Lecture de l'animation"}
              >
                {e.lecture ? "Pause" : "Lecture"}
              </Btn>
            )}
            {reduit && <span className="text-sm text-fh-ardoise">Mouvement réduit : utilise le curseur pour avancer dans le cycle.</span>}
          </div>
          <CurseurNombre
            etiquette="Instant du cycle (en pause)"
            valeur={anime ? frac(T) : e.phase}
            onChange={(v) => set({ phase: v, lecture: false })}
            min={0}
            max={0.99}
            pas={0.01}
            format={(v) => `${Math.round(v * 100)} %`}
            disabled={anime}
          />
        </div>
      )}
    </div>
  );
}
