"use client";

/** Composants de scène du laboratoire « Couples acide-base ». Les textes des SVG sont du texte simple (pas de KaTeX). */
import type { ReactNode } from "react";

export { Riche, Tex, Btn, CurseurNombre, ChampNombre, ResultatsTable, Avertissement, useAnimation, useReduit } from "../../labo-solutions-chimie/commun";
export type { LigneResultat } from "../../labo-solutions-chimie/commun";

/** Liste déroulante étiquetée (cible tactile de 44 px). */
export function Selecteur<T extends string>({ etiquette, valeur, options, onChange, disabled }: {
  etiquette: string;
  valeur: T;
  options: ReadonlyArray<{ id: T; libelle: string }>;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
      {etiquette}
      <select value={valeur} disabled={disabled} onChange={(ev) => onChange(ev.target.value as T)} className="min-h-11 w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66] focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:opacity-60">
        {options.map((o) => <option key={o.id} value={o.id}>{o.libelle}</option>)}
      </select>
    </label>
  );
}

/** Cadre blanc avec titre facultatif. */
export function Carte({ titre, children }: { titre?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3 text-sm text-fh-ardoise">
      {titre && <h5 className="m-0 text-sm font-bold text-[#102A66]">{titre}</h5>}
      {children}
    </section>
  );
}

/** Deux colonnes sur grand écran, une seule sur téléphone. */
export function Grille({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 grid-cols-1 items-start gap-3 min-[760px]:grid-cols-2">{children}</div>;
}

export function Alerte({ children }: { children: ReactNode }) {
  return <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">{children}</p>;
}

/** Bécher SVG : liquide teinté, libellé et mesure en dessous (la couleur n'est jamais la seule information). */
export function Becher({ titre, couleur = "#DBEAFE", legende, niveau = 0.65 }: { titre: string; couleur?: string; legende?: string; niveau?: number }) {
  const h = 90 * Math.min(1, Math.max(0.05, niveau));
  return (
    <svg viewBox="0 0 160 160" role="img" aria-label={`${titre}${legende ? `, ${legende}` : ""}`} className="h-auto w-full max-w-[200px] self-center rounded-lg bg-white">
      <text x="80" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#102A66">{titre}</text>
      <rect x="44" y={122 - h} width="72" height={h} fill={couleur} rx="4" />
      <path d="M40 26 v90 q0 10 10 10 h60 q10 0 10 -10 v-90" fill="none" stroke="#102A66" strokeWidth="2.5" />
      {legende && <text x="80" y="148" textAnchor="middle" fontSize="13" fill="#102A66">{legende}</text>}
    </svg>
  );
}

export interface Population {
  nom: string;
  /** Concentration ou effectif relatif (≥ 0). */
  valeur: number;
  couleur: string;
  forme?: "rond" | "carre" | "triangle" | "losange";
}

/**
 * Population microscopique SCHÉMATIQUE de 60 particules de soluté, réparties selon les valeurs.
 * Une espèce présente mais trop rare reçoit 0 particule : la légende le précise (elle n'est pas absente).
 */
export function Populations({ titre, especes, total = 60 }: { titre: string; especes: Population[]; total?: number }) {
  const somme = especes.reduce((a, x) => a + Math.max(0, x.valeur), 0);
  const effectifs = especes.map((x) => (somme > 0 ? Math.round((Math.max(0, x.valeur) / somme) * total) : 0));
  const particules: number[] = [];
  const restant = [...effectifs];
  // Répartition mélangée mais reproductible.
  for (let k = 0; restant.some((n) => n > 0); k++) {
    const i = (k * 7 + 3) % especes.length;
    const j = restant[i] > 0 ? i : restant.findIndex((n) => n > 0);
    particules.push(j);
    restant[j]--;
  }
  const marque = (i: number, x: number, y: number, k: number | string) => {
    const e = especes[i];
    if (e.forme === "carre") return <rect key={k} x={x - 6} y={y - 6} width="12" height="12" fill={e.couleur} />;
    if (e.forme === "triangle") return <path key={k} d={`M${x} ${y - 7} L${x + 7} ${y + 6} L${x - 7} ${y + 6} Z`} fill={e.couleur} />;
    if (e.forme === "losange") return <path key={k} d={`M${x} ${y - 8} L${x + 7} ${y} L${x} ${y + 8} L${x - 7} ${y} Z`} fill={e.couleur} />;
    return <circle key={k} cx={x} cy={y} r="6.5" fill={e.couleur} />;
  };
  const lignes = Math.max(1, Math.ceil(particules.length / 12));
  return (
    <figure className="!m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="text-sm font-bold text-[#102A66]">{titre} <span className="font-normal text-fh-ardoise/70">(schéma, sans les molécules d&apos;eau)</span></figcaption>
      <svg viewBox={`0 0 300 ${lignes * 22 + 8}`} role="img" aria-label={especes.map((e, i) => `${e.nom} : ${effectifs[i]} particules sur ${total}`).join(" ; ")} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
        {particules.map((i, k) => marque(i, 18 + (k % 12) * 24, 15 + Math.floor(k / 12) * 22 + ((k * 5) % 3) - 1, k))}
      </svg>
      <ul className="!m-0 flex !list-none flex-wrap gap-x-3 gap-y-1 !p-0 text-sm">
        {especes.map((e, i) => (
          <li key={e.nom} className="!mb-0 flex items-center gap-1">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">{marque(i, 9, 9, "l")}</svg>
            <span>{e.nom} : {effectifs[i] === 0 && e.valeur > 0 ? "présent, trop rare pour être dessiné" : effectifs[i]}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Barres horizontales en échelle logarithmique (concentrations en mol/L) : libellé et valeur en texte. */
export function BarresLog({ titre, items, min = -14, max = 0 }: { titre: string; items: Array<{ nom: string; valeur: number; texte: string; couleur?: string }>; min?: number; max?: number }) {
  const largeur = (v: number) => (v > 0 ? Math.min(100, Math.max(1, ((Math.log10(v) - min) / (max - min)) * 100)) : 0);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-sm font-bold text-[#102A66]">{titre} <span className="font-normal text-fh-ardoise/70">(échelle logarithmique)</span></p>
      {items.map((x) => (
        <div key={x.nom} className="min-w-0">
          <p className="m-0 flex flex-wrap justify-between gap-x-2 text-sm"><span className="font-semibold">{x.nom}</span><span>{x.texte}</span></p>
          <div className="h-3 w-full rounded bg-slate-100" aria-hidden="true"><div className="h-3 rounded" style={{ width: `${largeur(x.valeur)}%`, backgroundColor: x.couleur ?? "#2563EB" }} /></div>
        </div>
      ))}
    </div>
  );
}

/** Diagramme de prédominance sur l'axe des pH (0 à 14), avec repère facultatif du pH choisi. */
export function DiagrammePredominance({ acide, base, pKa, pH }: { acide: string; base: string; pKa: number; pH?: number }) {
  const X = (v: number) => 20 + (Math.min(14, Math.max(0, v)) / 14) * 320;
  return (
    <svg viewBox="0 0 360 104" role="img" aria-label={`Domaines de prédominance : ${acide} sous pH ${String(pKa).replace(".", ",")}, ${base} au-dessus${pH !== undefined ? ` ; pH choisi ${pH.toFixed(2).replace(".", ",")}` : ""}`} className="h-auto w-full max-w-[520px] rounded-lg border border-[#dbe7ff] bg-white">
      <rect x="20" y="30" width={X(pKa) - 20} height="26" fill="#FFEDD5" />
      <rect x={X(pKa)} y="30" width={340 - X(pKa)} height="26" fill="#DBEAFE" />
      <text x={(20 + X(pKa)) / 2} y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9A3412">{acide}</text>
      <text x={(340 + X(pKa)) / 2} y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">{base}</text>
      <line x1="20" y1="60" x2="346" y2="60" stroke="#102A66" strokeWidth="2" />
      {Array.from({ length: 15 }, (_, k) => (
        <g key={k}>
          <line x1={X(k)} y1="56" x2={X(k)} y2="64" stroke="#102A66" />
          {k % 2 === 0 && <text x={X(k)} y="77" textAnchor="middle" fontSize="11" fill="#475569">{k}</text>}
        </g>
      ))}
      <text x="352" y="64" fontSize="10" fill="#102A66" textAnchor="end" dy="-10">pH</text>
      <line x1={X(pKa)} y1="24" x2={X(pKa)} y2="64" stroke="#102A66" strokeWidth="2" strokeDasharray="4 3" />
      <text x={X(pKa)} y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="#102A66">pKa {String(pKa).replace(".", ",")}</text>
      {pH !== undefined && (
        <g>
          <path d={`M${X(pH)} 82 l-6 10 h12 Z`} fill="#0F766E" />
          <text x={Math.min(330, Math.max(30, X(pH)))} y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">pH {pH.toFixed(2).replace(".", ",")}</text>
        </g>
      )}
    </svg>
  );
}
