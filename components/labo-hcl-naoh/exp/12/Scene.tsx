"use client";

import { fr } from "@/lib/hclNaoh/moteur";
import { Avertissement, Btn, CurseurNombre, ResultatsTable, Riche, useAnimation, useReduit } from "../../../labo-solutions-chimie/commun";
import { Becher } from "../../commun";
import { DEFAUT12, DERNIERE_PHASE, FIOLES, LISTE_C1, PHASES, PIPETTES, V1_MAX, V2_MAX, calculer12, fv, indexC1, texConc, tn, type E12 } from "./modele";

export { DEFAUT12 };
export type { E12 };

const DUREE_PHASE_MS = 2200;
const frac = (x: number) => x - Math.floor(x);
const ease = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Géométrie (viewBox 600 × 420)
const MERE = { x: 20, y: 160, w: 138, h: 140 };
const CX = 475; // axe de la fiole jaugée
const FOND = 310;
const JAUGE = 150;
const HAUT_LIQ = FOND - JAUGE; // hauteur de liquide au trait de jauge
const ZONE_MERE = { x: 28, y: 200, w: 122, h: 94 };
const ZONE_FILLE = { x: 414, y: 210, w: 122, h: 94 };

const point = (i: number, z: { x: number; y: number; w: number; h: number }, a = 0) => ({
  x: z.x + 4 + frac(i * 0.6180339887 + a) * (z.w - 8),
  y: z.y + 4 + frac(i * 0.7548776662 + 0.3 + a * 0.5) * (z.h - 8),
});

const chemin = `M${CX - 14} 130 V165 L${CX - 76} 205 V300 q0 10 10 10 H${CX + 66} q10 0 10 -10 V205 L${CX + 14} 165 V130`;

function Pipette({ x, haut, fill, nShow }: { x: number; haut: number; fill: number; nShow: number }) {
  const bas = haut + 100;
  const h = fill * 92;
  return (
    <g>
      {fill > 0 && <path d={`M${x - 8} ${bas} L${x} ${bas + 18} L${x + 8} ${bas} V${bas - h} H${x - 8} Z`} fill="#BAE6FD" fillOpacity={0.9} />}
      {Array.from({ length: nShow }, (_, i) => {
        const p = point(i, { x: x - 8, y: bas - Math.max(h, 12) + 2, w: 16, h: Math.max(h, 12) + 12 }, 0.2);
        return <circle key={i} cx={p.x} cy={p.y} r={1.9} fill="#1D4ED8" stroke="#fff" strokeWidth={0.5} />;
      })}
      <path d={`M${x - 9} ${haut} V${bas} L${x} ${bas + 20} L${x + 9} ${bas} V${haut}`} fill="none" stroke="#102A66" strokeWidth={2.2} />
      <line x1={x - 9} x2={x + 9} y1={haut + 14} y2={haut + 14} stroke="#102A66" strokeWidth={2} />
      <rect x={x - 11} y={haut - 18} width={22} height={18} rx={6} fill="#E2E8F0" stroke="#102A66" strokeWidth={1.8} />
    </g>
  );
}

export function Scene({ e, set, reduit, mode }: { e: E12; set: (p: Partial<E12>) => void; mode?: string; reduit: boolean }) {
  const c = calculer12(e);
  // En mode défi, C₂ et F se calculent : la scène ne les affiche pas.
  const masque = mode === "defis";
  const phase = Math.min(DERNIERE_PHASE, Math.max(0, Math.round(e.phase)));
  const animer = e.lecture && !reduit;
  const p = reduit || !Number.isFinite(e.prog) ? 1 : Math.min(1, Math.max(0, e.prog));

  useAnimation(animer, (dt) => {
    const n = (Number.isFinite(e.prog) ? e.prog : 0) + dt / DUREE_PHASE_MS;
    if (n < 1) set({ prog: n });
    else if (phase >= DERNIERE_PHASE) set({ lecture: false, prog: 1 });
    else set({ phase: phase + 1, prog: 0 });
  });

  // Pipette : position et remplissage
  let pip: { x: number; haut: number; fill: number } | null = null;
  let niveauFille = 0;
  const f1 = c.V1 / c.V2;
  if (phase === 0) pip = { x: 250, haut: 60, fill: 0 };
  else if (phase === 1) {
    const mv = ease(p / 0.4);
    pip = { x: lerp(250, 85, mv), haut: lerp(60, 150, mv), fill: ease((p - 0.4) / 0.6) };
  } else if (phase === 2) {
    const mv = ease(p / 0.5);
    const vide = ease((p - 0.5) / 0.5);
    pip = { x: lerp(85, CX, mv), haut: lerp(150, 5, mv), fill: 1 - vide };
    niveauFille = f1 * vide;
  } else if (phase === 3) niveauFille = lerp(f1, 1, ease(p));
  else niveauFille = 1;

  const yNiv = FOND - HAUT_LIQ * niveauFille;
  const regionFille = { ...ZONE_FILLE };
  // Particules dans la fiole : regroupées au fond (phases 2 et 3), puis dispersées (phase 4 et 5)
  const melange = phase < 4 ? 0 : phase === 4 ? ease(p) : 1;
  const amas = { x: ZONE_FILLE.x, y: 292, w: ZONE_FILLE.w, h: 14 };
  const dansFiole = phase >= 3 || (phase === 2 && p > 0.5);
  const nFilleVisibles = phase === 2 ? Math.ceil(c.nFille * ease((p - 0.5) / 0.5)) : c.nFille;
  const nPipette = pip ? Math.ceil(c.nFille * pip.fill) : 0;

  const lignes: string[] = [];
  const f = (x: number) => fv(x);
  if (phase === 0) lignes.push(`Solution mère : C₁ = ${f(c.C1)} mol·L⁻¹.`, "On en prélèvera une partie à la pipette jaugée.");
  else if (phase === 1) lignes.push(`On prélève V₁ = ${fr(c.V1, 1)} mL de solution mère.`, `Ils contiennent n = C₁V₁ = ${f(c.n)} mmol de soluté.`);
  else if (phase === 2) lignes.push(`Les V₁ = ${fr(c.V1, 1)} mL sont versés dans la fiole jaugée.`, `La quantité de soluté reste n = ${f(c.n)} mmol.`);
  else if (phase === 3) lignes.push(`On ajoute de l'eau jusqu'au trait de jauge : V₂ = ${fr(c.V2, 1)} mL.`, `Volume final : ${fr(c.V2, 1)} mL ; eau ajoutée ≈ ${fr(c.vEauAjoutee, 1)} mL.`);
  else if (phase === 4) lignes.push("On bouche et on retourne la fiole : la solution s'homogénéise.", "La concentration est la même en tout point de la solution.");
  else lignes.push(`C₂ = n / V₂ = ${f(c.n)} / ${fr(c.V2, 1)} = ${f(c.C2)} mol·L⁻¹.`, `F = C₁ / C₂ = V₂ / V₁ = ${fr(Number(c.F.toPrecision(4)), 3)}.`);
  if (masque) lignes.splice(0, 2, `V₁ = ${fr(c.V1, 1)} mL, V₂ = ${fr(c.V2, 1)} mL, C₁ = ${f(c.C1)} mol·L⁻¹.`, "Défi : C₂ et F sont masqués, calcule le volume à prélever.");

  const desc = `Phase ${phase + 1} sur 6 : ${PHASES[phase]}. Solution mère : ${f(c.C1)} mol par litre. Prélèvement de ${fr(c.V1, 1)} millilitres, volume final de ${fr(c.V2, 1)} millilitres, ${masque ? "" : `facteur de dilution ${fr(Number(c.F.toPrecision(4)), 3)}, concentration finale ${f(c.C2)} mol par litre. Quantité de soluté conservée : ${f(c.n)} millimole.`}`;

  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-[#EFF6FF] p-2">
      <svg viewBox="0 0 600 420" width="100%" role="img" style={{ height: "auto", background: "#fff", borderRadius: 12, border: "1px solid #dbe7ff" }}>
        <title>{"Dilution d'une solution : de la solution mère à la solution fille"}</title>
        <desc>{desc}</desc>
        <defs>
          <clipPath id="e12-fiole"><path d={`${chemin} Z`} /></clipPath>
        </defs>
        <text x={12} y={20} fontSize={14} fontWeight={800} fill="#102A66">Phase {phase + 1} / 6 : {PHASES[phase]}</text>

        {/* Solution mère */}
        <Becher x={MERE.x} y={MERE.y} largeur={MERE.w} hauteur={MERE.h} niveau={0.85} />
        {Array.from({ length: c.nMere }, (_, i) => {
          const q = point(i, ZONE_MERE);
          return <circle key={i} cx={q.x} cy={q.y} r={2.6} fill="#1D4ED8" stroke="#fff" strokeWidth={0.6} />;
        })}
        <text x={MERE.x + MERE.w / 2} y={MERE.y + MERE.h + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">Solution mère</text>
        <text x={MERE.x + MERE.w / 2} y={MERE.y + MERE.h + 35} textAnchor="middle" fontSize={13} fill="#102A66">C₁ = {f(c.C1)} mol·L⁻¹</text>

        {/* Fiole jaugée */}
        <rect x={CX - 90} y={yNiv} width={180} height={Math.max(0, FOND + 4 - yNiv)} fill="#BAE6FD" fillOpacity={niveauFille > 0 ? 0.85 : 0} clipPath="url(#e12-fiole)" />
        <path d={chemin} fill="none" stroke="#102A66" strokeWidth={2.5} />
        <line x1={CX - 19} x2={CX + 19} y1={JAUGE} y2={JAUGE} stroke="#102A66" strokeWidth={2.5} />
        <text x={CX + 24} y={JAUGE + 4} fontSize={12} fill="#102A66">trait de jauge</text>
        {dansFiole && Array.from({ length: nFilleVisibles }, (_, i) => {
          const a = point(i, amas, 0.1);
          const b = point(i, regionFille, 0.1);
          return <circle key={i} cx={lerp(a.x, b.x, melange)} cy={lerp(a.y, b.y, melange)} r={2.6} fill="#1D4ED8" stroke="#fff" strokeWidth={0.6} />;
        })}
        <text x={CX} y={FOND + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">Solution fille (fiole jaugée)</text>
        <text x={CX} y={FOND + 35} textAnchor="middle" fontSize={13} fill="#102A66">{phase >= 5 && !masque ? `C₂ = ${f(c.C2)} mol·L⁻¹` : "C₂ = ?"}</text>

        {/* Eau ajoutée (pissette) */}
        {phase === 3 && (
          <g>
            <path d={`M${CX - 70} 70 q22 -4 40 22 l-4 6`} fill="none" stroke="#102A66" strokeWidth={2.5} />
            <rect x={CX - 118} y={48} width={64} height={22} rx={6} fill="#E2E8F0" stroke="#102A66" strokeWidth={1.8} />
            <text x={CX - 86} y={63} textAnchor="middle" fontSize={11} fontWeight={700} fill="#102A66">eau</text>
            <line x1={CX - 30} x2={CX - 6} y1={100} y2={128} stroke="#0284C7" strokeWidth={2.5} strokeDasharray="3 4" />
          </g>
        )}

        {pip && <Pipette x={pip.x} haut={pip.haut} fill={pip.fill} nShow={nPipette} />}

        <text x={12} y={382} fontSize={13} fontWeight={700} fill="#102A66">{lignes[0]}</text>
        <text x={12} y={400} fontSize={13} fill="#102A66">{lignes[1]}</text>
        <text x={12} y={416} fontSize={11} fill="#475569">● particule de soluté : nombre schématique qui suit la concentration (points en nombre limité).</text>
      </svg>
      {c.corrige && <Avertissement texte="Le volume final ne peut pas être inférieur au volume prélevé : il a été ramené au volume prélevé." />}
    </div>
  );
}

export function Controles({ e, set, interactif, mode }: { e: E12; set: (p: Partial<E12>) => void; interactif: boolean; mode?: string }) {
  const masque = mode === "defis";
  const reduit = useReduit();
  const c = calculer12(e);
  const phase = Math.min(DERNIERE_PHASE, Math.max(0, Math.round(e.phase)));
  const idx = indexC1(c.C1);
  // V₂ n'est jamais modifié en silence : si V₁ dépasse V₂, le calcul retient V₂ = V₁ et un avertissement le signale.
  const setV1 = (v: number) => set({ V1: v });
  const setV2 = (v: number) => set({ V2: Math.max(v, c.V1) });
  const rejouer = () => set({ phase: 0, prog: reduit ? 1 : 0, lecture: !reduit });
  const basculer = () => {
    if (e.lecture) { set({ lecture: false }); return; }
    const reprendre = phase >= DERNIERE_PHASE && e.prog >= 1;
    set({ lecture: true, phase: reprendre ? 0 : phase, prog: e.prog >= 1 ? 0 : e.prog });
  };
  const F = Number(c.F.toPrecision(4));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Animation" className="flex flex-wrap items-center gap-2">
        <Btn disabled={!interactif} onClick={rejouer}>Rejouer depuis le début</Btn>
        <Btn disabled={!interactif || reduit} pressed={e.lecture} onClick={basculer}>{e.lecture ? "Pause" : "Lecture"}</Btn>
        <Btn disabled={!interactif || phase <= 0} onClick={() => set({ phase: phase - 1, prog: 1, lecture: false })}>Phase précédente</Btn>
        <Btn disabled={!interactif || phase >= DERNIERE_PHASE} onClick={() => set({ phase: phase + 1, prog: 1, lecture: false })}>Phase suivante</Btn>
      </div>
      <p className="m-0 text-sm text-fh-ardoise" role="status">Phase {phase + 1} sur 6 : {PHASES[phase]}.{reduit ? " Mouvement réduit : avance phase par phase." : ""}</p>
      <CurseurNombre etiquette="Concentration de la solution mère C₁" valeur={idx} min={0} max={LISTE_C1.length - 1} pas={1} disabled={!interactif} format={(i) => `${fv(LISTE_C1[Math.round(i)])} mol·L⁻¹`} onChange={(i) => set({ C1: LISTE_C1[Math.round(i)] })} />
      <CurseurNombre etiquette="Volume prélevé V₁ (pipette jaugée)" valeur={c.V1} min={1} max={V1_MAX} pas={1} unite="mL" disabled={!interactif} onChange={setV1} />
      <div role="group" aria-label="Pipettes jaugées usuelles" className="flex flex-wrap gap-2">
        {PIPETTES.map((v) => <Btn key={v} pressed={c.V1 === v} disabled={!interactif} label={`Pipette de ${v} millilitres`} onClick={() => setV1(v)}>{v} mL</Btn>)}
      </div>
      <CurseurNombre etiquette="Volume final V₂ (fiole jaugée)" valeur={c.V2} min={Math.min(c.V1, V2_MAX)} max={V2_MAX} pas={1} unite="mL" disabled={!interactif} onChange={setV2} />
      <div role="group" aria-label="Fioles jaugées usuelles" className="flex flex-wrap gap-2">
        {FIOLES.map((v) => <Btn key={v} pressed={c.V2 === v} disabled={!interactif || v < c.V1} label={`Fiole de ${v} millilitres`} onClick={() => setV2(v)}>{v} mL</Btn>)}
      </div>
      <ResultatsTable
        titre="Résultats (dilution d'une solution)"
        lignes={[
          { grandeur: "$n=C_1V_1$", valeur: fv(c.n), unite: "mmol" },
          ...(masque ? [] : [
            { grandeur: "$F=V_2/V_1=C_1/C_2$", valeur: fr(F, 3) },
            { grandeur: "$C_2=C_1/F$", valeur: `$${texConc(c.C2)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
            { grandeur: "Contrôle $C_2V_2$", valeur: fv(c.C2 * c.V2), unite: "mmol" },
          ]),
          { grandeur: "Volume final de solution $V_2$", valeur: fr(c.V2, 1), unite: "mL" },
          { grandeur: "Eau ajoutée $\\approx V_2-V_1$", valeur: fr(c.vEauAjoutee, 1), unite: "mL" },
        ]}
      />
      <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">
        <Riche texte={`La relation $C_1V_1=C_2V_2$ traduit la conservation de la quantité de soluté. Le volume final $V_2=${tn(c.V2, 1)}\\ \\mathrm{mL}$ est celui de la solution ; l'eau ajoutée n'est qu'environ $V_2-V_1=${tn(c.vEauAjoutee, 1)}\\ \\mathrm{mL}$ (les volumes sont supposés additifs).`} />
      </p>
      {c.corrige && <Avertissement texte="Le volume final ne peut pas être inférieur au volume prélevé : le calcul retient V₂ = V₁. Diminue V₁ ou choisis une fiole plus grande." />}
      {c.avertissement && !masque && <Avertissement texte={c.avertissement} />}
    </div>
  );
}
