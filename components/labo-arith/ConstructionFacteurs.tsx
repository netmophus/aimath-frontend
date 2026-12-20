"use client";

import { useState } from "react";

import { arbreFacteurs, verifierConstruction, type AnalyseFacteurs } from "@/lib/laboArith/facteurs";
import { Bouton, Palette, Zone } from "./commun";

/** Arbre de décomposition d'un nombre : à chaque niveau, le plus petit facteur premier sort à droite (rond), le reste continue à gauche. */
export function ArbreDecomposition({ n, couleur, nom }: { n: number; couleur: string; nom: string }) {
  const niveaux = arbreFacteurs(n);
  const H = niveaux.length > 8 ? 30 : 44;
  const hauteur = niveaux.length * H + 12;
  return (
    <svg viewBox={`0 0 150 ${hauteur}`} className="mx-auto block h-auto w-full max-w-[170px]" role="img" aria-label={`Arbre de décomposition de ${n} : ${niveaux.map((x) => x.p).join(" × ")}`}>
      {niveaux.map((x, i) => {
        const y = 22 + i * H;
        const dernier = x.reste === 0;
        return (
          <g key={i}>
            <rect x={dernier ? 52 : 14} y={y - 15} width={dernier ? 46 : 52} height={28} rx={7} fill="#fff" stroke={couleur} strokeWidth={2} />
            <text x={dernier ? 75 : 40} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill={couleur}>
              {x.n}
            </text>
            {!dernier && (
              <>
                <line x1={66} y1={y} x2={96} y2={y} stroke={couleur} strokeWidth={1.5} />
                <circle cx={113} cy={y} r={15} fill={`${couleur}22`} stroke={couleur} strokeWidth={2} />
                <text x={113} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill={couleur}>
                  {x.p}
                </text>
                <line x1={40} y1={y + 13} x2={40} y2={y + H - 15} stroke={couleur} strokeWidth={1.5} />
              </>
            )}
          </g>
        );
      })}
      <text x={4} y={hauteur - 2} fontSize={10} fill={Palette.gris}>
        {nom}
      </text>
    </svg>
  );
}

function Pas({ valeur, onChange, etiquette, couleur }: { valeur: number; onChange: (v: number) => void; etiquette: string; couleur: string }) {
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={etiquette}>
      <button type="button" aria-label={`Diminuer ${etiquette}`} onClick={() => onChange(Math.max(0, valeur - 1))} className="h-11 w-11 rounded-lg border border-slate-300 bg-white text-lg font-extrabold text-fh-bleu focus-visible:outline-3 focus-visible:outline-fh-bleu-vif">
        −
      </button>
      <span className="inline-flex h-11 min-w-9 items-center justify-center text-lg font-extrabold" style={{ color: couleur }} aria-live="polite">
        {valeur}
      </span>
      <button type="button" aria-label={`Augmenter ${etiquette}`} onClick={() => onChange(Math.min(12, valeur + 1))} className="h-11 w-11 rounded-lg border border-slate-300 bg-white text-lg font-extrabold text-fh-bleu focus-visible:outline-3 focus-visible:outline-fh-bleu-vif">
        +
      </button>
    </div>
  );
}

/** « À toi de construire » : l'élève règle l'exposant de chaque nombre premier pour le PGCD et pour le PPCM, puis vérifie. */
export function ConstruireSoiMeme({ an }: { an: AnalyseFacteurs }) {
  // L'état est remis à zéro quand le couple change (clé portée par le parent).
  const m = an.lignes.length;
  const [pgcd, setPgcd] = useState<number[]>(() => new Array(m).fill(0));
  const [ppcm, setPpcm] = useState<number[]>(() => new Array(m).fill(0));
  const [verdict, setVerdict] = useState<ReturnType<typeof verifierConstruction> | null>(null);
  const maj = (tab: number[], set: (t: number[]) => void, i: number, v: number) => {
    set(tab.map((x, k) => (k === i ? v : x)));
    setVerdict(null);
  };
  const valeur = (tab: number[]) => an.lignes.reduce((s, l, i) => s * l.p ** (tab[i] ?? 0), 1);
  return (
    <Zone titre="À toi de construire">
      <p className="m-0 text-sm text-fh-ardoise">
        Pour chaque nombre premier, choisis l&apos;exposant qui donne le <strong style={{ color: Palette.vert }}>PGCD</strong> et celui qui donne le <strong style={{ color: Palette.orange }}>PPCM</strong>.
      </p>
      <div className="w-0 min-w-full overflow-x-auto">
        <table className="min-w-full border-collapse text-center text-sm" aria-label="Construction du PGCD et du PPCM">
          <thead>
            <tr className="text-xs text-fh-ardoise/70">
              <th scope="col" className="px-2 py-1">Premier</th>
              <th scope="col" className="px-2 py-1">dans a / b</th>
              <th scope="col" className="px-2 py-1" style={{ color: Palette.vert }}>Exposant PGCD</th>
              <th scope="col" className="px-2 py-1" style={{ color: Palette.orange }}>Exposant PPCM</th>
            </tr>
          </thead>
          <tbody>
            {an.lignes.map((l, i) => (
              <tr key={l.p} className="border-t border-slate-200">
                <th scope="row" className="px-2 py-1 text-base font-extrabold">{l.p}</th>
                <td className="px-2 py-1">{l.ea} et {l.eb}</td>
                <td className="px-2 py-1"><Pas valeur={pgcd[i] ?? 0} onChange={(v) => maj(pgcd, setPgcd, i, v)} etiquette={`exposant de ${l.p} pour le PGCD`} couleur={Palette.vert} /></td>
                <td className="px-2 py-1"><Pas valeur={ppcm[i] ?? 0} onChange={(v) => maj(ppcm, setPpcm, i, v)} etiquette={`exposant de ${l.p} pour le PPCM`} couleur={Palette.orange} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-sm font-semibold text-fh-ardoise">
        Ta construction : PGCD = <span style={{ color: Palette.vert }}>{valeur(pgcd)}</span> · PPCM = <span style={{ color: Palette.orange }}>{valeur(ppcm)}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setVerdict(verifierConstruction(an.a, an.b, { pgcd, ppcm }))} variante="plein">
          Vérifier ma construction
        </Bouton>
        <Bouton
          onClick={() => {
            setPgcd(new Array(m).fill(0));
            setPpcm(new Array(m).fill(0));
            setVerdict(null);
          }}
        >
          Tout remettre à zéro
        </Bouton>
      </div>
      {verdict && (
        <p role={verdict.ok ? "status" : "alert"} className={`m-0 rounded-lg border px-3 py-2 text-sm ${verdict.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}>
          {verdict.ok
            ? `Bravo : PGCD(${an.a} ; ${an.b}) = ${an.pgcd} (plus petits exposants) et PPCM(${an.a} ; ${an.b}) = ${an.ppcm} (plus grands exposants).`
            : `Pas encore. ${verdict.fautesPgcd.length > 0 ? `PGCD : revois l'exposant de ${verdict.fautesPgcd.join(", ")} (il faut le PLUS PETIT des deux exposants). ` : ""}${verdict.fautesPpcm.length > 0 ? `PPCM : revois l'exposant de ${verdict.fautesPpcm.join(", ")} (il faut le PLUS GRAND des deux).` : ""}`}
        </p>
      )}
    </Zone>
  );
}
