"use client";

import { clamp01 } from "@/components/labo-chimie-eau/Particules";
import { Avertissement, Btn, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { PanneauPhases, position, useProgres, type Pt } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { DEFAUT_E1, PHASES_1, REACTIONS, bilanReaction, bornerPhase1, diagnostic, participantAu, reactionDe, roles, variationCharge, type E1, type Espece } from "./modele";

export { DEFAUT_E1 };
export type { E1 };

export const LEGENDES_PHASES_1 = [
  "les deux espèces avant l'échange, séparées.",
  "les espèces se rapprochent ; l'une est prête à céder un hydrogène sous forme de proton, l'autre à le recevoir.",
  "le proton se déplace du donneur vers l'accepteur (flèche courbe) ; il ne reste pas libre.",
  "espèces obtenues : le donneur a perdu un proton, l'accepteur en a gagné un.",
  "vérification : mêmes atomes de chaque côté, même charge totale de chaque côté.",
];

const Y = 160;
/** Position horizontale des emplacements gauche et droit pour les phases 1 à 5. */
const X0: Pt[] = [[110, Y], [190, Y], [190, Y], [160, Y], [150, Y]];
const X1: Pt[] = [[490, Y], [410, Y], [410, Y], [440, Y], [450, Y]];

function Atome({ x, y, r, fond, bord, lettre, clair }: { x: number; y: number; r: number; fond: string; bord: string; lettre: string; clair?: boolean }) {
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill={fond} stroke={bord} strokeWidth={3} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={r > 20 ? 24 : 18} fontWeight={800} fill={clair ? "#102A66" : "#fff"}>{lettre}</text>
    </g>
  );
}
const Lien = ({ a, b, o = 1, tirets = false }: { a: Pt; b: Pt; o?: number; tirets?: boolean }) =>
  o < 0.02 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#475569" strokeWidth={7} strokeLinecap="round" strokeDasharray={tirets ? "4 11" : undefined} opacity={o} aria-hidden="true" />;

function Badge({ x, y, signe, couleur, o }: { x: number; y: number; signe: string; couleur: string; o: number }) {
  if (o < 0.02) return null;
  return (
    <g opacity={o} aria-hidden="true">
      <circle cx={x} cy={y} r={15} fill="#fff" stroke={couleur} strokeWidth={3} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={24} fontWeight={800} fill={couleur}>{signe}</text>
    </g>
  );
}

/** Coordonnées locales (le partenaire est du côté +x) des atomes du « corps » de chaque espèce, sans l'hydrogène transféré. */
interface Corps { centre: Pt; rayon: number; fond: string; bord: string; lettre: string; fixes: Pt[]; site: Pt }
function corpsDe(espece: Espece, role: "donneur" | "accepteur"): Corps {
  if (espece.id === "HCl") return { centre: [-26, 0], rayon: 28, fond: "#16A34A", bord: "#14532D", lettre: "Cl", fixes: [], site: [34, 0] };
  if (role === "donneur") return { centre: [0, 0], rayon: 24, fond: "#DC2626", bord: "#7F1D1D", lettre: "O", fixes: [[-26, 34]], site: [36, -10] };
  return { centre: [0, 0], rayon: 24, fond: "#DC2626", bord: "#7F1D1D", lettre: "O", fixes: [[-26, -32], [-26, 32]], site: [36, 0] };
}

export function Scene({ e, set, reduit }: { e: E1; set: (p: Partial<E1>) => void; mode: ModeLabo; reduit: boolean }) {
  const phase = bornerPhase1(e.phase);
  const prog = useProgres(phase, reduit);
  const r = reactionDe(e);
  const ro = roles(e);
  const centres: [Pt, Pt] = [position(X0, prog), position(X1, prog)];
  const t = clamp01(prog - 2);
  const apres = clamp01(prog - 3);
  const dir = (s: 0 | 1) => (s === 0 ? 1 : -1);
  const local = (s: 0 | 1, p: Pt): Pt => [centres[s][0] + dir(s) * p[0], centres[s][1] + p[1]];

  const don = participantAu(e, ro.donneur);
  const acc = participantAu(e, ro.accepteur);
  const cD = corpsDe(don.espece, "donneur");
  const cA = corpsDe(acc.espece, "accepteur");
  const siteD = local(ro.donneur, cD.site);
  const siteA = local(ro.accepteur, cA.site);
  const hx = siteD[0] + (siteA[0] - siteD[0]) * t;
  const hy = siteD[1] + (siteA[1] - siteD[1]) * t - 46 * Math.sin(Math.PI * t);
  const oD = local(ro.donneur, cD.centre);
  const oA = local(ro.accepteur, cA.centre);
  const dg = diagnostic(e);

  const clic = (s: 0 | 1) => {
    if (e.donneur === -1) set({ donneur: s, accepteur: -1 });
    else if (e.accepteur === -1 && e.donneur !== s) set({ accepteur: s });
    else set({ donneur: s, accepteur: -1 });
  };

  const corps = ([0, 1] as const).map((s) => {
    const p = participantAu(e, s);
    const role = s === ro.donneur ? "donneur" : "accepteur";
    const c = role === "donneur" ? cD : cA;
    const centre = local(s, c.centre);
    const etiquette = apres > 0.5 ? p.devient.texte : p.espece.texte;
    const choisi = e.donneur === s ? "donneur" : e.accepteur === s ? "accepteur" : null;
    return (
      <g key={s} onClick={() => clic(s)} style={{ cursor: "pointer" }}>
        <rect x={centres[s][0] - 76} y={centres[s][1] - 88} width={152} height={176} rx={14} fill="none" stroke={choisi ? "#2563EB" : "transparent"} strokeWidth={choisi ? 3 : 0} strokeDasharray="8 5" />
        {c.fixes.map((f, k) => {
          const q = local(s, f);
          return (
            <g key={k}>
              <Lien a={centre} b={q} />
              <Atome x={q[0]} y={q[1]} r={15} fond="#F8FAFC" bord="#64748B" lettre="H" clair />
            </g>
          );
        })}
        <Atome x={centre[0]} y={centre[1]} r={c.rayon} fond={c.fond} bord={c.bord} lettre={c.lettre} />
        <text x={centres[s][0]} y={centres[s][1] + 76} textAnchor="middle" fontSize={18} fontWeight={800} fill="#102A66">{etiquette}</text>
        {choisi && <text x={centres[s][0]} y={centres[s][1] - 94} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1D4ED8">{choisi === "donneur" ? "désigné : donneur" : "désigné : accepteur"}</text>}
        <Badge x={centre[0] + (role === "donneur" ? 0 : dir(s) * 6)} y={centre[1] - 54} signe={role === "donneur" ? "−" : "+"} couleur={role === "donneur" ? "#2563EB" : "#DC2626"} o={clamp01(prog - 3.2)} />
      </g>
    );
  });

  return (
    <svg viewBox="0 0 600 300" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Transfert d&apos;un proton entre deux espèces (schéma)</title>
      <desc>{`${r.titre}. Phase ${phase} sur ${PHASES_1} : ${LEGENDES_PHASES_1[phase - 1]} Donneur : ${don.espece.texte} (devient ${don.devient.texte}) ; accepteur : ${acc.espece.texte} (devient ${acc.devient.texte}). ${dg.message}`}</desc>
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {Math.min(PHASES_1, Math.max(1, Math.round(prog)))} / {PHASES_1}</text>
      {/* liaisons de l'hydrogène transféré */}
      <Lien a={oD} b={[hx, hy]} o={1 - t} tirets={false} />
      <Lien a={oD} b={[hx, hy]} o={t > 0.02 && t < 0.98 ? 0.7 : 0} tirets />
      <Lien a={oA} b={[hx, hy]} o={t > 0.02 ? t : 0} tirets={t < 0.98} />
      {corps}
      <g aria-hidden="true">
        <Atome x={hx} y={hy} r={14} fond="#FDE68A" bord="#92400E" lettre="H" clair />
        {t > 0.05 && t < 0.95 && <text x={hx} y={hy - 24} textAnchor="middle" fontSize={13} fontWeight={700} fill="#92400E">proton H⁺ transféré</text>}
      </g>
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E1; set: (p: Partial<E1>) => void; interactif: boolean; mode: ModeLabo }) {
  const phase = bornerPhase1(e.phase);
  const r = reactionDe(e);
  const b = bilanReaction(e);
  const dg = diagnostic(e);
  const atomes = Object.keys({ ...b.atomesGauche, ...b.atomesDroite });
  const ro = roles(e);
  const libelle = (s: 0 | 1) => (r.symetrique ? `Molécule d'eau n°${s + 1}` : participantAu(e, s).espece.texte);
  const reinit = { donneur: -1 as const, accepteur: -1 as const };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Choix de la réaction" className="grid grid-cols-1 gap-2 min-[460px]:grid-cols-2">
        {REACTIONS.map((x) => (
          <Btn key={x.id} onClick={() => set({ reaction: x.id, phase: 1, ...reinit })} pressed={e.reaction === x.id} plein={e.reaction === x.id} disabled={!interactif}>{x.titre}</Btn>
        ))}
      </div>
      <Btn onClick={() => set({ inverse: !e.inverse, ...reinit })} pressed={e.inverse} disabled={!interactif || r.symetrique}>
        {e.inverse ? "Ordre d'écriture : inversé" : "Inverser l'ordre d'écriture"}
      </Btn>
      <PanneauPhases phase={phase} max={PHASES_1} set={set} interactif={interactif} legendes={LEGENDES_PHASES_1} />
      <div role="group" aria-label="Identifier le donneur de proton" className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">Donneur de proton</span>
        <div className="grid grid-cols-2 gap-2">
          {([0, 1] as const).map((s) => (
            <Btn key={s} onClick={() => set({ donneur: e.donneur === s ? -1 : s })} pressed={e.donneur === s} plein={e.donneur === s} disabled={!interactif}>{libelle(s)}</Btn>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Identifier l'accepteur de proton" className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">Accepteur de proton</span>
        <div className="grid grid-cols-2 gap-2">
          {([0, 1] as const).map((s) => (
            <Btn key={s} onClick={() => set({ accepteur: e.accepteur === s ? -1 : s })} pressed={e.accepteur === s} plein={e.accepteur === s} disabled={!interactif}>{libelle(s)}</Btn>
          ))}
        </div>
      </div>
      <p role="status" aria-live="polite" className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${dg.etat === "juste" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : dg.etat === "faux" || dg.etat === "conflit" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-[#dbe7ff] bg-white text-[#102A66]"}`}>
        {dg.etat === "juste" ? "✔ " : dg.etat === "faux" || dg.etat === "conflit" ? "✘ " : ""}{dg.message}
      </p>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation de l'échange de proton">
        <Riche texte={`$${r.equation(e.inverse && !r.symetrique)}$`} />
      </div>
      <ResultatsTable
        titre="Comptage avant → après"
        lignes={[
          ...atomes.map((a) => ({ grandeur: `Atomes ${a}`, valeur: `${b.atomesGauche[a] ?? 0} → ${b.atomesDroite[a] ?? 0}` })),
          { grandeur: "Charge totale", valeur: `${b.chargeGauche} → ${b.chargeDroite}`, unite: "(en $e$)" },
          { grandeur: "Protons transférés", valeur: "1" },
          { grandeur: "Charge du donneur", valeur: `${participantAu(e, ro.donneur).espece.charge} → ${participantAu(e, ro.donneur).devient.charge}`, unite: `(${variationCharge(participantAu(e, ro.donneur))} $e$)` },
          { grandeur: "Charge de l'accepteur", valeur: `${participantAu(e, ro.accepteur).espece.charge} → ${participantAu(e, ro.accepteur).devient.charge}`, unite: `(+${variationCharge(participantAu(e, ro.accepteur))} $e$)` },
          { grandeur: "Éléments et charge conservés", valeur: b.ok ? "oui" : "non" },
        ]}
      />
      <ul aria-label="Légende" className="!m-0 !list-disc !pl-5 text-sm text-fh-ardoise">
        <li className="!mb-0.5"><Riche texte="Donneur de proton : espèce qui perd un proton $\mathrm{H^+}$ ; accepteur : espèce qui le reçoit." /></li>
        <li className="!mb-0.5">Atome O : disque marqué « O » ; Cl : grand disque marqué « Cl » ; H : petit disque marqué « H » ; H doré : l&apos;hydrogène transféré.</li>
        <li className="!mb-0.5">Pastille + ou − : charge de l&apos;espèce obtenue. Tu peux aussi cliquer sur une espèce du schéma pour la désigner.</li>
      </ul>
      <Avertissement texte={`${r.note} Le proton ne reste pas libre dans l'eau : il se fixe sur une molécule d'eau et forme l'ion hydronium $\\mathrm{H_3O^+}$.`} />
    </div>
  );
}
