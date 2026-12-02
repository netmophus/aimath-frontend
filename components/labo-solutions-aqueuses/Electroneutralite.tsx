"use client";

import { useMemo, useState } from "react";
import { IconMinus, IconPlus } from "@tabler/icons-react";

import { IONS_DEF, SolutionsAqueusesErreur, bilanConcentrations, bilanSymbolique, concentrationInconnue, fr, type CleIon, type Comptage, type Concentrations } from "@/lib/solutionsAqueuses";
import { Alerte, Bouton, CadreExperience, COULEURS_IONS, Curseur, Defi, Interrupteur, NoteEchelle, Pastille, Tex, Valeur } from "./ui";
import { Ion } from "./Dissolution";

const IONS = ["Na", "Ca", "Al", "Cl", "NO3", "SO4"] as const satisfies readonly CleIon[];
const MAX = 12;
const CONC_MAX = 0.1;

const comptageVide = (): Comptage => ({ Na: 0, Ca: 0, Al: 0, Cl: 0, NO3: 0, SO4: 0 });
const concInitiales = (): Concentrations => ({ Na: 0.02, Ca: 0.01, Al: 0, NO3: 0.015, SO4: 0 });

function Mode1() {
  const [n, setN] = useState<Comptage>(comptageVide);
  const b = useMemo(() => bilanSymbolique(n), [n]);
  const set = (ion: CleIon, d: number) => setN((a) => ({ ...a, [ion]: Math.min(MAX, Math.max(0, (a[ion] ?? 0) + d)) }));
  const cations = IONS.filter((i) => IONS_DEF[i].charge > 0);
  const anions = IONS.filter((i) => IONS_DEF[i].charge < 0);
  const dessiner = (liste: readonly CleIon[], x0: number) =>
    liste.flatMap((ion, r) => Array.from({ length: n[ion] ?? 0 }, (_, k) => <Ion key={`${ion}${k}`} ion={ion} x={x0 + (k % 6) * 26} y={32 + r * 46 + Math.floor(k / 6) * 22} />));
  return (
    <CadreExperience
      titre="Expérience 4 — Électroneutralité (mode 1 : bilan de charges)"
      objectif="comprendre que la neutralité électrique dépend du bilan des charges, et non du nombre de cations et d'anions."
      alerte={<NoteEchelle>Exercice de construction d&apos;un bilan <strong>symbolique</strong> : une configuration déséquilibrée n&apos;est pas une véritable solution aqueuse stable. L&apos;ion Al³⁺ sert seulement à étudier les nombres de charge (aucune réaction secondaire modélisée).</NoteEchelle>}
      scene={
        <>
          <svg viewBox="0 0 400 270" role="img" aria-label={`Bilan symbolique : ${b.cations} cation(s), ${b.anions} anion(s), bilan algébrique ${b.total}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
            <text x={10} y={16} fontSize={11} fontWeight={800} fill="#B91C1C">Cations (+)</text>
            <text x={210} y={16} fontSize={11} fontWeight={800} fill="#1D4ED8">Anions (−)</text>
            <line x1={200} y1={4} x2={200} y2={266} stroke="#CBD5E1" strokeDasharray="4 4" />
            {cations.map((ion, r) => <text key={ion} x={10} y={38 + r * 46} fontSize={9} fill="#64748B" opacity={n[ion] ? 0 : 1}>{IONS_DEF[ion].texte} : aucun</text>)}
            {anions.map((ion, r) => <text key={ion} x={210} y={38 + r * 46} fontSize={9} fill="#64748B" opacity={n[ion] ? 0 : 1}>{IONS_DEF[ion].texte} : aucun</text>)}
            {dessiner(cations, 24)}
            {dessiner(anions, 224)}
            <rect x={10} y={168} width={Math.max(2, b.zPlus * 5)} height={14} fill="#DC2626" rx={3} />
            <text x={14} y={196} fontSize={10} fontWeight={700} fill="#7F1D1D">charges + : {b.zPlus}</text>
            <rect x={10} y={206} width={Math.max(2, b.zMoins * 5)} height={14} fill="#2563EB" rx={3} />
            <text x={14} y={234} fontSize={10} fontWeight={700} fill="#1E3A8A">charges − : {b.zMoins}</text>
          </svg>
          <p role="status" className={`rounded-lg border px-3 py-2 text-sm font-bold ${b.neutre ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
            {b.neutre ? "Bilan électriquement neutre." : "Bilan incomplet : les charges ne se compensent pas."}
          </p>
        </>
      }
      parametres={
        <ul className="flex min-w-0 flex-col gap-1.5" aria-label="Ions à ajouter">
          {IONS.map((ion) => (
            <li key={ion} className="flex min-w-0 items-center gap-2 rounded-lg border border-[#dbe7ff] bg-white px-2 py-1">
              <span className="inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: COULEURS_IONS[ion] }} aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-semibold text-[#102A66]"><Tex expr={IONS_DEF[ion].tex} /></span>
              <button type="button" aria-label={`Retirer un ion ${IONS_DEF[ion].texte}`} onClick={() => set(ion, -1)} disabled={!n[ion]} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#2563EB] disabled:opacity-40"><IconMinus size={18} aria-hidden="true" /></button>
              <span className="w-6 text-center text-sm font-bold text-[#102A66]" aria-live="polite">{n[ion]}</span>
              <button type="button" aria-label={`Ajouter un ion ${IONS_DEF[ion].texte}`} onClick={() => set(ion, 1)} disabled={(n[ion] ?? 0) >= MAX} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#2563EB] disabled:opacity-40"><IconPlus size={18} aria-hidden="true" /></button>
            </li>
          ))}
          <Bouton onClick={() => setN(comptageVide())}>Réinitialiser</Bouton>
        </ul>
      }
      resultats={
        <>
          <Valeur etiquette="Nombre de cations">{b.cations}</Valeur>
          <Valeur etiquette="Nombre d'anions">{b.anions}</Valeur>
          <Valeur etiquette={<Tex expr="Z_+=\sum_i a_iN_i" />}>{b.zPlus} charges élémentaires positives</Valeur>
          <Valeur etiquette={<Tex expr="Z_-=\sum_j b_jN_j" />}>{b.zMoins} charges élémentaires négatives (valeur absolue)</Valeur>
          <Valeur etiquette={<Tex expr="Z_{\mathrm{total}}=Z_+-Z_-" />}>{b.total > 0 ? `+${b.total}` : b.total}</Valeur>
        </>
      }
      observation={<p className="text-sm">Une solution peut contenir davantage d&apos;anions que de cations tout en étant électriquement neutre. Il faut tenir compte des charges portées par chaque ion.</p>}
      explication={<p className="text-sm">Ici <Tex expr="N" /> est le nombre symbolique d&apos;ions et <Tex expr="a" /> ou <Tex expr="b" /> la valeur absolue du nombre de charge. Le bilan est neutre quand <Tex expr="Z_+=Z_-" />.</p>}
      defis={
        <Defi
          enonce={<p>Construire un bilan électriquement neutre contenant exactement <strong>trois ions calcium</strong>. Combien faut-il ajouter d&apos;ions chlorure ?</p>}
          corrige={
            <div className="flex flex-col gap-1">
              <p>Trois ions calcium portent ensemble six charges positives élémentaires. Il faut donc six ions chlorure.</p>
              <Tex bloc expr="3\times(+2)+6\times(-1)=0" />
            </div>
          }
        />
      }
    />
  );
}

function Mode2() {
  const [c, setC] = useState<Concentrations>(concInitiales);
  const [auto, setAuto] = useState(true);
  const [inconnu, setInconnu] = useState<CleIon>("Cl");
  const calcul = useMemo(() => {
    const connues: Concentrations = { ...c };
    delete connues[inconnu];
    if (!auto) return { conc: { ...c }, erreur: null as string | null };
    try {
      return { conc: { ...connues, [inconnu]: concentrationInconnue(connues, inconnu) } as Concentrations, erreur: null as string | null };
    } catch (e) {
      return { conc: { ...connues, [inconnu]: 0 } as Concentrations, erreur: e instanceof SolutionsAqueusesErreur ? "Données incompatibles : la concentration de cet ion serait négative. Augmente les ions de signe opposé ou diminue ceux de même signe." : "Calcul impossible." };
    }
  }, [c, auto, inconnu]);
  const b = bilanConcentrations(calcul.conc, 1e-6);
  const echelle = Math.max(b.positif, b.negatif, 0.01);
  const barre = (signe: 1 | -1) => {
    let x = 0;
    return IONS.filter((i) => Math.sign(IONS_DEF[i].charge) === signe).map((ion) => {
      const w = ((Math.abs(IONS_DEF[ion].charge) * (calcul.conc[ion] ?? 0)) / echelle) * 340;
      const seg = { ion, x, w };
      x += w;
      return seg;
    });
  };
  return (
    <CadreExperience
      titre="Expérience 4 — Électroneutralité (mode 2 : bilan des concentrations)"
      objectif="vérifier que Σ zᵢ[Xᵢ] = 0 et déterminer une concentration inconnue."
      alerte={<NoteEchelle>On suppose que les contributions des ions hydronium et hydroxyde se compensent. Les barres sont proportionnelles aux contributions <strong>pondérées par les nombres de charge</strong>.</NoteEchelle>}
      scene={
        <>
          <svg viewBox="0 0 400 190" role="img" aria-label={`Contributions positives ${fr(b.positif * 1000, 1)} millimoles par litre, négatives ${fr(b.negatif * 1000, 1)}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
            <text x={10} y={16} fontSize={11} fontWeight={800} fill="#B91C1C">Contributions positives Σ zᵢ[Xᵢ]</text>
            <rect x={10} y={22} width={340} height={26} fill="#F1F5F9" rx={4} />
            {barre(1).map((s) => <g key={s.ion}><rect x={10 + s.x} y={22} width={s.w} height={26} fill={COULEURS_IONS[s.ion]} /><title>{IONS_DEF[s.ion].texte}</title>{s.w > 26 && <text x={10 + s.x + s.w / 2} y={40} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">{IONS_DEF[s.ion].texte}</text>}</g>)}
            <text x={10} y={68} fontSize={11} fontWeight={700} fill="#7F1D1D">+ {fr(b.positif * 1000, 1)} mmol/L de charge</text>
            <text x={10} y={100} fontSize={11} fontWeight={800} fill="#1D4ED8">Contributions négatives Σ |zⱼ|[Xⱼ]</text>
            <rect x={10} y={106} width={340} height={26} fill="#F1F5F9" rx={4} />
            {barre(-1).map((s) => <g key={s.ion}><rect x={10 + s.x} y={106} width={s.w} height={26} fill={COULEURS_IONS[s.ion]} /><title>{IONS_DEF[s.ion].texte}</title>{s.w > 26 && <text x={10 + s.x + s.w / 2} y={124} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">{IONS_DEF[s.ion].texte}</text>}</g>)}
            <text x={10} y={152} fontSize={11} fontWeight={700} fill="#1E3A8A">− {fr(b.negatif * 1000, 1)} mmol/L de charge</text>
            <text x={10} y={178} fontSize={12} fontWeight={800} fill={b.neutre ? "#15803D" : "#B45309"}>{b.neutre ? "Σ zᵢ[Xᵢ] = 0 : solution électriquement neutre" : "Σ zᵢ[Xᵢ] ≠ 0 : bilan non équilibré"}</text>
          </svg>
          <Tex bloc expr="\boxed{\sum_i z_i[X_i]=0}" />
          {calcul.erreur && <Alerte>{calcul.erreur}</Alerte>}
        </>
      }
      parametres={
        <>
          <Interrupteur etiquette="Déterminer automatiquement une concentration inconnue" coche={auto} onChange={setAuto} />
          {auto && (
            <div role="radiogroup" aria-label="Ion inconnu" className="flex flex-wrap gap-1.5">
              {IONS.map((i) => <Pastille key={i} actif={inconnu === i} onClick={() => setInconnu(i)}>{IONS_DEF[i].texte}</Pastille>)}
            </div>
          )}
          {IONS.map((ion) => {
            const estInconnu = auto && ion === inconnu;
            return estInconnu ? (
              <Valeur key={ion} etiquette={<span>[{IONS_DEF[ion].texte}] (calculée)</span>}>{fr((calcul.conc[ion] ?? 0), 4)} mol/L</Valeur>
            ) : (
              <Curseur key={ion} etiquette={`[${IONS_DEF[ion].texte}]`} valeur={c[ion] ?? 0} min={0} max={CONC_MAX} pas={0.005} onChange={(v) => setC((a) => ({ ...a, [ion]: v }))} decimales={3} unite="mol/L" />
            );
          })}
          <Bouton onClick={() => { setC(concInitiales()); setAuto(true); setInconnu("Cl"); }}>Reprendre l&apos;exemple</Bouton>
        </>
      }
      resultats={
        <>
          <Valeur etiquette="Contributions positives">{fr(b.positif, 4)} mol/L</Valeur>
          <Valeur etiquette="Contributions négatives">{fr(b.negatif, 4)} mol/L</Valeur>
          <Valeur etiquette="Écart Σ zᵢ[Xᵢ]">{fr(b.somme, 4)} mol/L</Valeur>
          {auto && !calcul.erreur && <Valeur etiquette={`[${IONS_DEF[inconnu].texte}] déterminée`}>{fr(calcul.conc[inconnu] ?? 0, 4)} mol/L</Valeur>}
        </>
      }
      observation={<p className="text-sm">Dans l&apos;exemple initial, [Na⁺]=0,02 ; [Ca²⁺]=0,01 ; [NO₃⁻]=0,015 mol/L donnent [Cl⁻]=0,025 mol/L : les charges positives (0,04) compensent les négatives.</p>}
      explication={<Tex bloc expr="[\mathrm{Na^+}]+2[\mathrm{Ca^{2+}}]=[\mathrm{NO_3^-}]+[\mathrm{Cl^-}]" />}
      defis={
        <Defi
          enonce={<p>Avec [Na⁺]=0,02 ; [Ca²⁺]=0,01 et [NO₃⁻]=0,015 mol/L, quelle est [Cl⁻] ?</p>}
          corrige={<Tex bloc expr="[\mathrm{Cl^-}]=0{,}025\,\mathrm{mol\,L^{-1}}" />}
        />
      }
    />
  );
}

export default function Electroneutralite() {
  const [mode, setMode] = useState<1 | 2>(1);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Mode de l'expérience" className="flex flex-wrap gap-2">
        <Pastille actif={mode === 1} onClick={() => setMode(1)}>Mode 1 : bilan de charges</Pastille>
        <Pastille actif={mode === 2} onClick={() => setMode(2)}>Mode 2 : bilan des concentrations</Pastille>
      </div>
      {mode === 1 ? <Mode1 /> : <Mode2 />}
    </div>
  );
}
