"use client";

import { useState } from "react";

import { Ke, TEMPERATURES, bornesPH, concentrationEauPure, etatDepuisPH, fr, pH, pHNeutre, pKe, texNombre, type Nature, type Temperature } from "@/lib/solutionsAqueuses";
import { Alerte, CadreExperience, Choix, Conc, Curseur, Defi, NoteEchelle, Pastille, Tex, Valeur, clamp } from "./ui";

const NATURE: Record<Nature, string> = { acide: "Solution acide", neutre: "Solution neutre", basique: "Solution basique" };
const unite = (T: Temperature) => `${T} °C`;

function Bechers({ T }: { T: Temperature }) {
  return (
    <svg viewBox="0 0 400 200" role="img" aria-label="Trois béchers d'eau pure à 0, 25 et 60 °C avec leur pH de neutralité" className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      {TEMPERATURES.map((t, i) => {
        const x = 20 + i * 126;
        const actif = t === T;
        return (
          <g key={t}>
            <rect x={x - 6} y={6} width={118} height={188} rx={12} fill={actif ? "#EFF6FF" : "#F8FAFC"} stroke={actif ? "#2563EB" : "#E2E8F0"} strokeWidth={actif ? 3 : 1.5} />
            <path d={`M${x + 12} 50 L${x + 18} 140 L${x + 86} 140 L${x + 92} 50`} fill="none" stroke="#64748B" strokeWidth={3} strokeLinejoin="round" />
            <rect x={x + 14} y={86} width={76} height={52} fill="#BAE6FD" opacity={0.7} />
            <text x={x + 52} y={116} textAnchor="middle" fontSize={10} fontWeight={800} fill="#075985">eau pure</text>
            <text x={x + 52} y={28} textAnchor="middle" fontSize={14} fontWeight={800} fill="#102A66">{t} °C</text>
            <text x={x + 52} y={168} textAnchor="middle" fontSize={13} fontWeight={800} fill="#102A66">pH ≈ {fr(pHNeutre(t), 1)}</text>
            <text x={x + 52} y={186} textAnchor="middle" fontSize={10} fontWeight={700} fill="#15803D">Solution neutre</text>
          </g>
        );
      })}
    </svg>
  );
}

function EchelleNature({ T, valeur }: { T: Temperature; valeur: number }) {
  const max = pKe(T);
  const X = (p: number) => 20 + (p / max) * 360;
  const n = pHNeutre(T);
  return (
    <svg viewBox="0 0 400 110" role="img" aria-label={`Échelle de pH de 0 à ${max} à ${T} °C ; neutralité à ${fr(n, 1)}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      <rect x={X(0)} y={40} width={X(n) - X(0)} height={26} fill="#FECACA" />
      <rect x={X(n)} y={40} width={X(max) - X(n)} height={26} fill="#BFDBFE" />
      <rect x={X(0)} y={40} width={X(max) - X(0)} height={26} fill="none" stroke="#334155" strokeWidth={2} />
      <line x1={X(n)} y1={34} x2={X(n)} y2={72} stroke="#102A66" strokeWidth={3} />
      <text x={X(n)} y={28} textAnchor="middle" fontSize={11} fontWeight={800} fill="#102A66">neutre : pH = {fr(n, 1)}</text>
      <text x={(X(0) + X(n)) / 2} y={58} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7F1D1D">acide</text>
      <text x={(X(n) + X(max)) / 2} y={58} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1E3A8A">basique</text>
      {Array.from({ length: max + 1 }, (_, k) => k).map((k) => <text key={k} x={X(k)} y={84} textAnchor="middle" fontSize={9} fill="#475569">{k}</text>)}
      <path d={`M${X(valeur)} 90 l-6 12 h12 z`} fill="#DC2626" />
      <text x={X(valeur)} y={108} textAnchor="middle" fontSize={10} fontWeight={800} fill="#B91C1C">pH {fr(valeur, 1)}</text>
    </svg>
  );
}

function EauPure() {
  const [T, setT] = useState<Temperature>(25);
  return (
    <CadreExperience
      titre="Expérience 7 — Température et neutralité (mode 1 : eau pure)"
      objectif="montrer que le produit ionique de l'eau et le pH de neutralité dépendent de la température."
      alerte={<NoteEchelle>Valeurs approchées du programme (K<sub>e</sub> = 10⁻¹⁵, 10⁻¹⁴, 10⁻¹³) : ce ne sont pas des données métrologiques exactes, et K<sub>e</sub> n&apos;est pas interpolé entre ces températures.</NoteEchelle>}
      scene={<Bechers T={T} />}
      parametres={<Choix etiquette="Température" valeurs={TEMPERATURES} valeur={T} onChange={setT} rendu={(t) => unite(t)} />}
      resultats={
        <>
          <Valeur etiquette="Température">{unite(T)}</Valeur>
          <Valeur etiquette={<Tex expr="K_e" />}><Tex expr={texNombre(Ke(T), 1)} /></Valeur>
          <Valeur etiquette={<Tex expr="pK_e" />}>{pKe(T)}</Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{H_3O^+}]=[\mathrm{OH^-}]=\sqrt{K_e}" />}><Conc valeur={concentrationEauPure(T)} /></Valeur>
          <Valeur etiquette="pH de l'eau pure"><Tex expr={`pH_{\\mathrm{neutre}}=\\dfrac{pK_e}{2}=${String(pHNeutre(T)).replace(".", "{,}")}`} /></Valeur>
          <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">Solution neutre</p>
        </>
      }
      observation={<p className="text-sm">À 0 °C le pH de l&apos;eau pure vaut environ 7,5, à 25 °C il vaut 7, à 60 °C environ 6,5. Dans chaque cas, [H₃O⁺] = [OH⁻] : l&apos;eau pure reste neutre.</p>}
      explication={<p className="text-sm">Quand la température augmente, K<sub>e</sub> augmente, donc l&apos;eau pure contient plus d&apos;ions et son pH diminue, sans cesser d&apos;être neutre : <Tex expr="pH_{\mathrm{neutre}}=\dfrac{pK_e}{2}" />.</p>}
      defis={<DefiTemperature />}
    />
  );
}

function DefiTemperature() {
  return (
    <Defi
      enonce={<p>Trois solutions différentes possèdent un pH égal à 6,8. Détermine leur nature respective à 0 °C, 25 °C et 60 °C.</p>}
      corrige={
        <div className="flex flex-col gap-1">
          <p>À 0 °C :</p><Tex bloc expr="6{,}8<7{,}5" /><p>Solution acide.</p>
          <p>À 25 °C :</p><Tex bloc expr="6{,}8<7" /><p>Solution acide.</p>
          <p>À 60 °C :</p><Tex bloc expr="6{,}8>6{,}5" /><p>Solution basique, selon les valeurs approchées fournies.</p>
        </div>
      }
    />
  );
}

function Comparaison() {
  const [T, setT] = useState<Temperature>(25);
  const [ph, setPh] = useState(6.8);
  const b = bornesPH(T);
  const v = clamp(ph, b.min, b.max);
  const e = etatDepuisPH(v, T);
  return (
    <CadreExperience
      titre="Expérience 7 — Température et neutralité (mode 2 : comparaison de solutions)"
      objectif="comparer la nature de solutions définies indépendamment par leur pH et leur température."
      alerte={
        <Alerte ton="info">
          Ce mode compare des <strong>états</strong> définis indépendamment par leur pH et leur température. Il ne simule pas le chauffage réel d&apos;une solution de composition fixée : le pH d&apos;une solution réelle ne reste pas forcément constant quand on la chauffe.
        </Alerte>
      }
      scene={<EchelleNature T={T} valeur={v} />}
      parametres={
        <>
          <Choix etiquette="Température" valeurs={TEMPERATURES} valeur={T} onChange={(t) => { setT(t); const nb = bornesPH(t); setPh((p) => clamp(p, nb.min, nb.max)); }} rendu={(t) => unite(t)} />
          <Curseur etiquette="pH" valeur={v} min={b.min} max={b.max} pas={0.1} onChange={(x) => setPh(Math.round(x * 10) / 10)} decimales={1} />
          <p className="text-xs text-fh-ardoise/80">Domaine du pH : de {b.min} à {b.max} (compatible avec le modèle à {T} °C).</p>
        </>
      }
      resultats={
        <>
          <Valeur etiquette={<Tex expr="pK_e" />}>{pKe(T)} (pH neutre {fr(pHNeutre(T), 1)})</Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{H_3O^+}]=10^{-pH}" />}><Conc valeur={e.h3o} /></Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{OH^-}]=10^{pH-pK_e}" />}><Conc valeur={e.oh} /></Valeur>
          <Valeur etiquette="Classement"><strong>{NATURE[e.nature]}</strong> ({fr(v, 1)} {e.nature === "acide" ? "<" : e.nature === "basique" ? ">" : "="} {fr(pHNeutre(T), 1)})</Valeur>
        </>
      }
      observation={<p className="text-sm">Un pH de 6,8 est acide à 0 °C et à 25 °C, mais basique à 60 °C : on ne peut pas classer une solution sans connaître sa température.</p>}
      explication={<p className="text-sm">Une solution est acide si <Tex expr="pH<\dfrac{pK_e}{2}" />, neutre si <Tex expr="pH=\dfrac{pK_e}{2}" />, basique si <Tex expr="pH>\dfrac{pK_e}{2}" />. Le test d&apos;égalité utilise une tolérance numérique ; il n&apos;exprime pas une incertitude de mesure.</p>}
      defis={<DefiTemperature />}
    />
  );
}

export default function TemperatureNeutralite() {
  const [mode, setMode] = useState<1 | 2>(1);
  void pH;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Mode de l'expérience" className="flex flex-wrap gap-2">
        <Pastille actif={mode === 1} onClick={() => setMode(1)}>Mode 1 : eau pure</Pastille>
        <Pastille actif={mode === 2} onClick={() => setMode(2)}>Mode 2 : comparaison de solutions</Pastille>
      </div>
      {mode === 1 ? <EauPure /> : <Comparaison />}
    </div>
  );
}
