"use client";

import { useMemo, useState } from "react";

import { FACTEURS_DILUTION, PH_INITIAUX, SEUIL_AUTOPROTOLYSE, SolutionsAqueusesErreur, dilution, facteurDilution, fr, phApproche, texNombre } from "@/lib/solutionsAqueuses";
import { Eau, douceur } from "@/components/labo-chimie-eau/Particules";
import { Alerte, CadreExperience, Choix, Conc, Curseur, Defi, Interrupteur, Lecteur, NoteEchelle, Tex, Valeur, clamp, useHorloge } from "./ui";

const DUREE = 9;
const NOMBRE = 12;
const alea = (i: number, g: number) => {
  const v = Math.sin(i * 91.7 + g * 17.3) * 43758.5453;
  return Math.round((v - Math.floor(v)) * 100) / 100;
};
const fmtF = (F: number) => {
  const [ent, dec] = String(Number(F.toFixed(3))).split(".");
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (dec ? "," + dec : "");
};

function Fiole({ x, y, w, h, niveau, couleur, etiquette, sous }: { x: number; y: number; w: number; h: number; niveau: number; couleur: string; etiquette: string; sous?: string }) {
  return (
    <g aria-hidden="true">
      <rect x={x} y={y + h * (1 - niveau)} width={w} height={h * niveau} fill={couleur} opacity={0.8} />
      <path d={`M${x} ${y} L${x} ${y + h} L${x + w} ${y + h} L${x + w} ${y}`} fill="none" stroke="#64748B" strokeWidth={3} strokeLinejoin="round" />
      <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fontSize={11} fontWeight={800} fill="#102A66">{etiquette}</text>
      {sous && <text x={x + w / 2} y={y + h + 29} textAnchor="middle" fontSize={9.5} fontWeight={600} fill="#475569">{sous}</text>}
    </g>
  );
}

function Graphique({ phi, F }: { phi: number; F: number }) {
  const X = (lf: number) => 44 + (lf / 6) * 330;
  const Y = (p: number) => 204 - ((p - 1) / 8) * 190;
  const lf = Math.log10(F);
  const echant = Array.from({ length: 61 }, (_, i) => i / 10);
  const complet = echant.map((x) => `${X(x).toFixed(1)},${Y(dilution(phi, 10 ** x).phFinal).toFixed(1)}`).join(" ");
  const approche = echant.map((x) => `${X(x).toFixed(1)},${Y(phi + x).toFixed(1)}`).join(" ");
  const r = dilution(phi, F);
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label={`Graphique du pH en fonction de log F : modèle approché et modèle complet ; pour F = ${fmtF(F)}, pH complet ${fr(r.phFinal, 3)}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      <defs><clipPath id="zoneDil"><rect x={44} y={14} width={330} height={190} /></clipPath></defs>
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k}><line x1={X(k)} y1={14} x2={X(k)} y2={204} stroke="#E2E8F0" /><text x={X(k)} y={218} textAnchor="middle" fontSize={9} fill="#475569">{k}</text></g>
      ))}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => (
        <g key={p}><line x1={44} y1={Y(p)} x2={374} y2={Y(p)} stroke="#E2E8F0" /><text x={38} y={Y(p) + 3} textAnchor="end" fontSize={9} fill="#475569">{p}</text></g>
      ))}
      <line x1={44} y1={14} x2={44} y2={204} stroke="#334155" />
      <line x1={44} y1={204} x2={374} y2={204} stroke="#334155" />
      <text x={209} y={238} textAnchor="middle" fontSize={10} fontWeight={700} fill="#102A66">log F</text>
      <text x={10} y={110} fontSize={10} fontWeight={700} fill="#102A66" transform="rotate(-90 10 110)" textAnchor="middle">pH</text>
      <line x1={44} y1={Y(7)} x2={374} y2={Y(7)} stroke="#475569" strokeWidth={1.6} strokeDasharray="2 4" />
      <text x={372} y={Y(7) - 4} textAnchor="end" fontSize={9} fontWeight={700} fill="#334155">pH = 7</text>
      <g clipPath="url(#zoneDil)">
        <polyline points={approche} fill="none" stroke="#F97316" strokeWidth={2.2} strokeDasharray="7 4" />
        <polyline points={complet} fill="none" stroke="#2563EB" strokeWidth={2.6} />
      </g>
      <line x1={X(lf)} y1={14} x2={X(lf)} y2={204} stroke="#64748B" strokeDasharray="3 3" />
      <circle cx={X(lf)} cy={Y(clamp(r.phFinal, 1, 9))} r={5.5} fill="#2563EB" stroke="#fff" strokeWidth={1.6} />
      <circle cx={X(lf)} cy={Y(clamp(r.phApproche, 1, 9))} r={4.5} fill="#F97316" stroke="#fff" strokeWidth={1.4} />
      <g fontSize={9.5} fontWeight={700}>
        <line x1={58} y1={26} x2={80} y2={26} stroke="#F97316" strokeWidth={2.2} strokeDasharray="7 4" />
        <text x={84} y={29} fill="#9A3412">modèle approché : pH_f = pH_i + log F</text>
        <line x1={58} y1={42} x2={80} y2={42} stroke="#2563EB" strokeWidth={2.6} />
        <text x={84} y={45} fill="#1E3A8A">modèle avec autoprotolyse de l&apos;eau</text>
      </g>
    </svg>
  );
}

export default function DilutionExperience() {
  const [phi, setPhi] = useState<number>(2.3);
  const [F, setF] = useState<number>(10);
  const [perso, setPerso] = useState(false);
  const [Vi, setVi] = useState(10);
  const [Vf, setVf] = useState(100);
  const h = useHorloge(DUREE);

  const { facteur, erreur } = useMemo(() => {
    if (!perso) return { facteur: F, erreur: null as string | null };
    try {
      return { facteur: facteurDilution(Vi, Vf), erreur: null };
    } catch (e) {
      return { facteur: 1, erreur: e instanceof SolutionsAqueusesErreur ? e.message : "Volumes invalides." };
    }
  }, [perso, F, Vi, Vf]);
  const r = useMemo(() => dilution(phi, facteur), [phi, facteur]);
  const theorique = perso ? false : facteur > 100;
  const volFinal = perso ? Vf : 10 * facteur;
  const volPrel = perso ? Vi : 10;

  const t = h.t;
  const prel = douceur(clamp(t / 3, 0, 1)); // prélèvement
  const ajout = douceur(clamp((t - 3) / 3, 0, 1)); // transfert puis ajout d'eau
  // ions chlorure (quantité apportée par le prélèvement : conservée) et hydronium (peut évoluer)
  const nCl = NOMBRE;
  const ratioH = (r.hFinal * r.F) / r.hInitial; // n(H3O+) finale / n(H3O+) prélevée
  const nH = clamp(Math.round(NOMBRE * ratioH), 1, 36);

  const initial = (g: number, i: number) => ({ x: 24 + alea(i, g) * 72, y: 66 + alea(i, g + 5) * 90 });
  const final = (g: number, i: number) => ({ x: 232 + alea(i, g + 9) * 140, y: 66 + alea(i, g + 3) * 90 });

  return (
    <CadreExperience
      titre="Expérience 8 — Dilution d'une solution aqueuse"
      objectif="comprendre comment l'ajout d'eau modifie la concentration apportée et le pH d'une solution de chlorure d'hydrogène."
      alerte={
        <>
          <NoteEchelle>Solution préparée à partir de HCl et d&apos;eau pure, à 25 °C, HCl réagissant totalement avec l&apos;eau. Complément du chapitre : l&apos;étude complète des acides forts n&apos;est pas anticipée. Particules schématiques.</NoteEchelle>
          {theorique && <Alerte ton="info">Facteur {fmtF(facteur)} : dilution <strong>théorique</strong> (en pratique, on procède par dilutions successives ; aucune fiole d&apos;un tel volume n&apos;existe).</Alerte>}
          {erreur && <Alerte>{erreur}</Alerte>}
        </>
      }
      scene={
        <>
          <svg viewBox="0 0 400 230" role="img" aria-label={`Dilution : prélèvement de ${volPrel} mL de la solution initiale puis ajout d'eau jusqu'à ${theorique ? "un volume théorique" : `${fr(volFinal, 0)} mL`}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
            <Fiole x={20} y={60} w={80} h={104} niveau={1 - prel * 0.22} couleur="#FDE68A" etiquette="Solution initiale" sous={`pH = ${fr(phi, 1)}`} />
            {/* pipette qui prélève */}
            <g aria-hidden="true" opacity={clamp(1 - (t - 3) / 1.5, 0, 1)}>
              <rect x={56} y={14 + 40 * prel} width={10} height={90} fill="#fff" stroke="#64748B" strokeWidth={2} rx={3} />
              <rect x={56} y={64 + 40 * prel} width={10} height={40} fill="#FDE68A" />
              <rect x={54} y={4 + 40 * prel} width={14} height={14} fill="#EF4444" rx={5} />
            </g>
            <Fiole x={232} y={60} w={140} h={104} niveau={0.25 + 0.7 * ajout} couleur={ajout > 0.05 ? "#FEF3C7" : "#FDE68A"} etiquette={theorique ? "Solution finale (théorique)" : `Solution finale ${fr(volFinal, 0)} mL`} sous={`F = ${fmtF(facteur)}`} />
            {/* eau ajoutée */}
            {ajout > 0 && ajout < 1 && <Eau x={300} y={30 + 20 * ajout} rot={180} s={1.1} o={0.9} />}
            {/* particules : Cl⁻ (quantité conservée) et H₃O⁺ */}
            {Array.from({ length: nCl }, (_, i) => {
              const p = ajout > 0.02 ? final(1, i) : initial(1, i);
              return <g key={`c${i}`} aria-hidden="true"><circle cx={p.x} cy={p.y} r={4.8} fill="#16A34A" /><text x={p.x} y={p.y + 2.4} textAnchor="middle" fontSize={7} fontWeight={800} fill="#fff">−</text></g>;
            })}
            {Array.from({ length: ajout > 0.02 ? nH : NOMBRE }, (_, i) => {
              const p = ajout > 0.02 ? final(2, i) : initial(2, i);
              return <g key={`h${i}`} aria-hidden="true"><circle cx={p.x} cy={p.y} r={4.8} fill="#DC2626" /><text x={p.x} y={p.y + 2.4} textAnchor="middle" fontSize={7} fontWeight={800} fill="#fff">+</text></g>;
            })}
            <g aria-hidden="true"><path d="M110 112 L220 112" stroke="#102A66" strokeWidth={3} markerEnd="url(#flDil)" /><defs><marker id="flDil" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#102A66" /></marker></defs>
              <text x={165} y={104} textAnchor="middle" fontSize={10} fontWeight={800} fill="#102A66">+ eau</text></g>
            <g fontSize={9.5} fontWeight={700} aria-hidden="true"><circle cx={20} cy={206} r={4.8} fill="#16A34A" /><text x={29} y={209} fill="#102A66">Cl⁻ (quantité prélevée conservée)</text><circle cx={220} cy={206} r={4.8} fill="#DC2626" /><text x={229} y={209} fill="#102A66">H₃O⁺ (peut évoluer)</text></g>
          </svg>
          <p aria-live="polite" className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-[#102A66]">
            {t < 3 ? "Prélèvement d'une partie de la solution initiale." : t < 6 ? "Ajout d'eau pure jusqu'au volume final." : "Homogénéisation : la solution finale est uniforme."}
          </p>
          <p className="text-xs text-fh-ardoise/80">
            Les ions chlorure prélevés se conservent exactement. Les ions hydronium proviennent aussi de l&apos;autoprotolyse de l&apos;eau : leur nombre ne se conserve pas toujours (ici {nH} dessinés pour {NOMBRE} au départ).
          </p>
          <Graphique phi={phi} F={facteur} />
          <div className="grid min-w-0 grid-cols-1 gap-1 text-sm text-[#102A66] min-[480px]:grid-cols-2">
            <Tex expr="F=\dfrac{V_f}{V_i}" />
            <Tex expr="C_f=\dfrac{C_i}{F}" />
            <Tex expr="pH_f\simeq pH_i+\log F" />
            <Tex expr="\boxed{h_f=\dfrac{C_f+\sqrt{C_f^2+4K_e}}{2}}" />
          </div>
          <p className="text-xs text-fh-ardoise/80">Le calcul du second degré est un complément du moteur de simulation ; il n&apos;est pas une compétence obligatoire du chapitre.</p>
        </>
      }
      commandes={<Lecteur h={h} duree={DUREE} onReinitialiser={() => { h.arreter(); setPhi(2.3); setF(10); setPerso(false); setVi(10); setVf(100); }} />}
      parametres={
        <>
          <Choix etiquette="pH initial" valeurs={PH_INITIAUX} valeur={phi as (typeof PH_INITIAUX)[number]} onChange={setPhi} rendu={(p) => fr(p, 1)} />
          <Interrupteur etiquette="Choisir les volumes (prélevé et final)" coche={perso} onChange={setPerso} />
          {perso ? (
            <>
              <Curseur etiquette="Volume prélevé" valeur={Vi} min={1} max={100} pas={1} onChange={setVi} decimales={0} unite="mL" />
              <Curseur etiquette="Volume final" valeur={Vf} min={10} max={1000} pas={10} onChange={setVf} decimales={0} unite="mL" />
            </>
          ) : (
            <Choix etiquette="Facteur de dilution F" valeurs={FACTEURS_DILUTION} valeur={F as (typeof FACTEURS_DILUTION)[number]} onChange={setF} rendu={(f) => fmtF(f)} />
          )}
          <p className="text-xs text-fh-ardoise/80">Volume prélevé : {volPrel} mL{perso ? "" : " (par défaut)"}.</p>
        </>
      }
      resultats={
        <>
          <Valeur etiquette="pH initial">{fr(r.phInitial, 1)}</Valeur>
          <Valeur etiquette="pH final (modèle complet)">{fr(r.phFinal, 3)}</Valeur>
          <Valeur etiquette="pH final (modèle approché)">{fr(r.phApproche, 3)}</Valeur>
          <Valeur etiquette="Variation du pH">{r.variation >= 0 ? "+" : ""}{fr(r.variation, 3)}</Valeur>
          <Valeur etiquette="Facteur de dilution F">{fmtF(r.F)}</Valeur>
          <Valeur etiquette={<Tex expr="C_i" />}><Conc valeur={r.concentrationInitiale} /></Valeur>
          <Valeur etiquette={<Tex expr="C_f" />}><Conc valeur={r.concentrationFinale} /></Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{H_3O^+}]" />}><span>avant : <Conc valeur={r.hInitial} /> ; après : <Conc valeur={r.hFinal} /></span></Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{OH^-}]_f" />}><Conc valeur={r.ohFinal} /></Valeur>
          <Valeur etiquette={<Tex expr="r=\dfrac{[\mathrm{OH^-}]_f}{[\mathrm{H_3O^+}]_f}" />}><Tex expr={texNombre(r.rapport, 2)} /></Valeur>
          <p role="status" className={`rounded-lg border px-3 py-2 text-sm font-semibold ${r.autoprotolyseNegligeable ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
            {r.autoprotolyseNegligeable
              ? `L'autoprotolyse de l'eau est négligeable selon le critère pédagogique retenu de ${SEUIL_AUTOPROTOLYSE * 100} %.`
              : `L'autoprotolyse de l'eau ne peut plus être négligée selon ce critère.`}
          </p>
          <p className="text-xs text-fh-ardoise/80">Le seuil de 1 % (r &lt; 0,01) est une convention pédagogique explicite. Le pH final reste inférieur à 7 : la dilution seule ne rend jamais cette solution basique.</p>
        </>
      }
      observation={<p className="text-sm">Quand on dilue davantage, le pH augmente d&apos;abord de log F unités, puis la courbe du modèle complet s&apos;écarte de la droite approchée et se rapproche de 7 <strong>par valeurs inférieures</strong>.</p>}
      explication={<p className="text-sm">Le modèle approché néglige l&apos;autoprotolyse de l&apos;eau : il cesse d&apos;être valable lorsque la concentration apportée devient très faible. Le modèle complet utilise l&apos;électroneutralité <Tex expr="h_f=C_f+\dfrac{K_e}{h_f}" />.</p>}
      defis={
        <>
          <Defi numero={1} enonce={<p>Une solution de pH égal à 2,3 est diluée dix fois. Détermine son nouveau pH.</p>} corrige={<div><Tex bloc expr="pH_f\simeq2{,}3+\log10" /><Tex bloc expr="\boxed{pH_f\simeq3{,}3}" /><p className="text-xs">Vérification : pH approché = {fr(phApproche(2.3, 10), 2)}.</p></div>} />
          <Defi numero={2} enonce={<p>Une solution de pH égal à 5 est diluée mille fois. Le modèle scolaire simplifié donnerait un pH égal à 8. Explique pourquoi ce résultat n&apos;est pas valable ici.</p>} corrige={<div><p>À très faible concentration, l&apos;autoprotolyse de l&apos;eau devient importante. Le calcul complet dans le modèle retenu donne approximativement :</p><Tex bloc expr="pH_f\simeq6{,}978" /><p>La solution reste légèrement acide et son pH se rapproche de 7.</p></div>} />
        </>
      }
    />
  );
}
