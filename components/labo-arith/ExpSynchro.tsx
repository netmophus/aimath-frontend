"use client";

import { useState } from "react";

import {
  CONTEXTES,
  EXEMPLES_SYNCHRO,
  H_MAX,
  H_MIN,
  P_MAX,
  P_MIN,
  T0_MAX,
  coincidenceExiste,
  coincidences,
  cycle,
  genererDefiSynchro,
  horizonConseille,
  instantsLecture,
  instantsP,
  instantsQ,
  premiereCoincidence,
  presetSynchro,
  verifierDefiSynchro,
  type Contexte,
} from "@/lib/laboArith/synchro";
import {
  BarreOutils,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  ZoneEtapes,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiSynchro(graine: number): DefiGenere {
  const d = genererDefiSynchro(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiSynchro(d, rep) };
}

const LARGEUR = 600;
const X0 = 24;
const UTILE = LARGEUR - 2 * X0;

function pasAxe(H: number): number {
  for (const p of [1, 2, 5, 10, 20, 30, 60, 120]) if ((p * UTILE) / H >= 38) return p;
  return 120;
}

function Frise({ p, q, t0, H, t, contexte, coinc }: { p: number; q: number; t0: number; H: number; t: number; contexte: Contexte; coinc: number[] }) {
  const reduit = useMouvementReduit();
  const c = CONTEXTES[contexte];
  const X = (v: number) => X0 + (v / H) * UTILE;
  const ecart = (Math.min(p, q) * UTILE) / H;
  const r = Math.max(1.5, Math.min(6, ecart * 0.35));
  const pas = pasAxe(H);
  const graduations: number[] = [];
  for (let v = 0; v <= H; v += pas) graduations.push(v);
  const ensembleCoinc = new Set(coinc);
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff] p-2">
      <svg viewBox={`0 0 ${LARGEUR} 190`} className="block h-auto w-full min-w-[520px]" role="img" aria-label={`Frise de 0 à ${H} ${c.uniteLongue} : ${c.ev1} toutes les ${p}, ${c.ev2} toutes les ${q}${t0 > 0 ? ` à partir de ${t0}` : ""} ; ${coinc.length} coïncidence${coinc.length > 1 ? "s" : ""}`}>
        <text x={X0} y={14} fontSize={12} fontWeight={800} fill={Palette.bleu}>● {c.ev1} (période {p})</text>
        <text x={LARGEUR - X0} y={14} textAnchor="end" fontSize={12} fontWeight={800} fill={Palette.violet}>■ {c.ev2} (période {q})</text>
        <line x1={X0} y1={55} x2={LARGEUR - X0} y2={55} stroke="#cbd5e1" />
        <line x1={X0} y1={105} x2={LARGEUR - X0} y2={105} stroke="#cbd5e1" />
        {coinc.map((v) => (
          <line key={`c${v}`} x1={X(v)} y1={32} x2={X(v)} y2={128} stroke={Palette.vert} strokeWidth={2} strokeDasharray="4 3" />
        ))}
        {instantsP(p, H).map((v) => (
          <circle key={`p${v}`} cx={X(v)} cy={55} r={r} fill={Palette.bleu} stroke="#fff" strokeWidth={0.8} />
        ))}
        {instantsQ(q, t0, H).map((v) => (
          <rect key={`q${v}`} x={X(v) - r} y={105 - r} width={2 * r} height={2 * r} fill={Palette.violet} stroke="#fff" strokeWidth={0.8} />
        ))}
        {coinc.map((v) => (
          <g key={`d${v}`}>
            <path d={`M ${X(v)} ${72} l 7 8 l -7 8 l -7 -8 z`} fill={Palette.orange} stroke="#fff" strokeWidth={1} />
            {coinc.length <= 12 && (
              <text x={X(v)} y={150} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.vert}>
                {v}
              </text>
            )}
          </g>
        ))}
        <line x1={X0} y1={158} x2={LARGEUR - X0} y2={158} stroke="#1e2b6a" strokeWidth={2} />
        {graduations.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={154} x2={X(v)} y2={162} stroke="#64748b" />
            {!(coinc.length <= 12 && ensembleCoinc.has(v)) && (
              <text x={X(v)} y={177} textAnchor="middle" fontSize={11} fill="#64748b">{v}</text>
            )}
          </g>
        ))}
        <g style={{ transform: `translateX(${X(t)}px)`, transition: reduit ? undefined : "transform .5s ease-in-out" }}>
          <line x1={0} y1={22} x2={0} y2={158} stroke={Palette.orange} strokeWidth={2.5} />
          <path d="M -6 22 L 6 22 L 0 32 z" fill={Palette.orange} />
        </g>
        <text x={LARGEUR / 2} y={188} textAnchor="middle" fontSize={11} fill="#64748b">temps en {c.uniteLongue}</text>
      </svg>
    </div>
  );
}

export default function ExpSynchro({ exemple }: { exemple?: string }) {
  const initial = presetSynchro(exemple);
  const [p, setP] = useState(initial.p);
  const [q, setQ] = useState(initial.q);
  const [t0, setT0] = useState(initial.t0);
  const [decale, setDecale] = useState(initial.t0 > 0);
  const [H, setH] = useState(horizonConseille(initial.p, initial.q));
  const [contexte, setContexte] = useState<Contexte>(initial.contexte);
  const [temps, setTemps] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_SYNCHRO.some((e) => e.id === exemple) ? exemple : EXEMPLES_SYNCHRO[0].id);

  const t0Eff = decale ? t0 : 0;
  const coinc = coincidences(p, q, t0Eff, H);
  const instants = instantsLecture(p, q, t0Eff, H);
  const t = Math.min(temps ?? H, H);
  let courante = 0;
  instants.forEach((v, i) => {
    if (v <= t) courante = i;
  });
  const lecture = useLecture(instants.length, courante, (k) => setTemps(instants[k]), vitesse);
  const cy = cycle(p, q);
  const premiere = premiereCoincidence(p, q, t0Eff);
  const existe = coincidenceExiste(p, q, t0Eff);
  const ctx = CONTEXTES[contexte];
  const vues = coinc.filter((v) => v <= t).length;

  const appliquer = (pp: number, qq: number, tt0: number, cx: Contexte, id: string | null) => {
    lecture.arreter();
    setP(pp);
    setQ(qq);
    setT0(tt0);
    setDecale(tt0 > 0);
    setH(horizonConseille(pp, qq));
    setContexte(cx);
    setTemps(null);
    setExempleActif(id);
  };
  const changer = (f: () => void) => {
    lecture.arreter();
    f();
    setTemps(null);
    setExempleActif(null);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setTemps(instants[Math.max(0, Math.min(instants.length - 1, k))]);
  };
  const reinitialiser = () => {
    const pr = presetSynchro(exempleActif ?? exemple);
    appliquer(pr.p, pr.q, pr.t0, pr.contexte, exempleActif ?? pr.id);
  };

  const etapesTxt = [
    { tex: `t=0`, texte: `À l'instant 0, les deux événements ont lieu ensemble (cas sans décalage).` },
    { tex: `${p}\\mathbb{Z}\\ :\\ ${p},\\,${2 * p},\\,${3 * p}\\ldots\\qquad ${q}\\mathbb{Z}\\ :\\ ${q},\\,${2 * q},\\,${3 * q}\\ldots`, texte: `${ctx.ev1} a lieu aux multiples de ${p}, ${ctx.ev2} aux multiples de ${q}${t0Eff > 0 ? ` à partir de l'instant ${t0Eff}` : ""}. Une coïncidence est un instant qui est dans les deux listes.` },
    premiere !== null
      ? { tex: `\\mathrm{PPCM}(${p},${q})=${premiere}`, texte: `La première coïncidence a lieu à l'instant ${premiere}${t0Eff === 0 ? `, c'est le plus petit multiple commun strictement positif : le PPCM` : ""}.` }
      : { tex: `t\\equiv 0\\pmod{${p}}\\ \\text{et}\\ t\\equiv ${t0Eff}\\pmod{${q}}`, texte: `Aucune coïncidence : PGCD(${p} ; ${q}) = ${cy.pgcd} ne divise pas ${t0Eff}, donc le système de congruences n'a pas de solution.` },
    { tex: `\\left\\lfloor \\dfrac{${H}}{${cy.ppcm}}\\right\\rfloor=${Math.floor(H / cy.ppcm)}`, texte: premiere !== null ? `Ensuite les coïncidences se répètent tous les ${cy.ppcm} ${ctx.uniteLongue} : ${coinc.length} coïncidence${coinc.length > 1 ? "s" : ""} dans l'horizon (de 1 à ${H}).` : `Les marques ne tombent jamais ensemble : la frise n'a aucune coïncidence.` },
  ];
  const etapeTxt = t === 0 ? 0 : coinc.length === 0 || t < coinc[0] ? 1 : t === coinc[0] ? 2 : 3;
  const choisirEtapeTxt = (i: number) => {
    lecture.arreter();
    setTemps(i === 0 ? 0 : i === 1 ? Math.min(H, Math.min(p, q)) : i === 2 ? (coinc[0] ?? H) : (coinc[1] ?? H));
  };

  const g46 = cycle(5, 7);
  const g824 = cycle(8, 24);
  const guides: GuideDef[] = [
    {
      id: "premiers",
      titre: "Périodes premières entre elles",
      consigne: <>Règle p = 5 et q = 7, puis lance la lecture jusqu&apos;à la première coïncidence.</>,
      essayer: () => appliquer(5, 7, 0, "marches", "s57"),
      question: <>À quel instant a lieu la première coïncidence ? Combien de tours de chaque événement dans ce cycle ?</>,
      reponse: <>À l&apos;instant {g46.ppcm} = 5 × 7, car PGCD(5 ; 7) = 1. Dans un cycle, le premier événement fait {g46.toursP} tours et le second {g46.toursQ} tours : PPCM = p × q lorsque les nombres sont premiers entre eux.</>,
    },
    {
      id: "multiple",
      titre: "Quand une période divise l'autre",
      consigne: <>Règle p = 8 et q = 24.</>,
      essayer: () => appliquer(8, 24, 0, "bus", "s824"),
      question: <>Quelle est la première coïncidence ? Pourquoi n&apos;est-ce pas 8 × 24 ?</>,
      reponse: <>La première coïncidence est à {g824.ppcm}, soit la plus grande des deux périodes : 8 divise 24, donc PPCM = 24. On a PPCM = p × q ÷ PGCD = 192 ÷ {g824.pgcd} = {g824.ppcm}, pas 192.</>,
    },
    {
      id: "decalage",
      titre: "Un départ décalé",
      consigne: <>Règle p = 4 et q = 6, active le décalage et choisis t0 = 1, puis t0 = 2.</>,
      essayer: () => {
        appliquer(4, 6, 1, "bus", null);
      },
      question: <>Y a-t-il une coïncidence pour t0 = 1 ? pour t0 = 2 ?</>,
      reponse: <>Pour t0 = 1 : aucune, car il faudrait t ≡ 0 (mod 4) et t ≡ 1 (mod 6), et PGCD(4 ; 6) = 2 ne divise pas 1 (un multiple de 4 est pair, 1 + 6k est impair). Pour t0 = 2 : PGCD = 2 divise 2, la première coïncidence est à l&apos;instant {premiereCoincidence(4, 6, 2)}.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Synchronisation et PPCM"
      observe="Deux événements se répètent avec des périodes p et q. Les instants où ils tombent ensemble sont les multiples communs de p et q ; le premier est le PPCM."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_SYNCHRO} actif={exempleActif} onChoisir={(id) => { const pr = presetSynchro(id); appliquer(pr.p, pr.q, pr.t0, pr.contexte, id); }} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} pas={{ etape: courante, nbEtapes: instants.length, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }} lecture={lecture} vitesse={vitesse} onVitesse={setVitesse} />}
      resultats={
        <>
          <Resultats>
            <p className="m-0 leading-relaxed">{ctx.phrase(p, q)}</p>
            <p className="m-0 leading-relaxed">
              <strong>PGCD({p} ; {q}) = </strong>{cy.pgcd} · <strong>PPCM({p} ; {q}) = </strong>
              <span className="font-bold" style={{ color: Palette.vert }}>{cy.ppcm}</span>
              {" · "}
              <strong>Première coïncidence : </strong>
              {premiere !== null ? `${premiere} ${ctx.unite}` : "aucune"}
            </p>
            <Tex expr={`\\mathrm{PPCM}(${p},${q})=\\dfrac{${p}\\times ${q}}{\\mathrm{PGCD}(${p},${q})}=\\dfrac{${p * q}}{${cy.pgcd}}=${cy.ppcm}`} bloc />
            <p className="m-0 leading-relaxed">
              <strong>Dans un cycle de {cy.ppcm} {ctx.uniteLongue} : </strong>
              {ctx.ev1} fait {cy.toursP} tour{cy.toursP > 1 ? "s" : ""} (PPCM ÷ p) et {ctx.ev2} en fait {cy.toursQ} (PPCM ÷ q).
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Coïncidences dans l&apos;horizon (de 1 à {H}) : </strong>
              {coinc.length}
              {coinc.length > 0 && coinc.length <= 12 ? ` : ${coinc.join(", ")}` : ""}
              {" · "}
              <strong>Déjà vues à t = {t} : </strong>{vues}
            </p>
            {H < cy.ppcm && existe && <p className="m-0 text-sm" style={{ color: Palette.ambre }}>L&apos;horizon est plus court que le PPCM : augmente-le (au moins {cy.ppcm}) pour voir une coïncidence.</p>}
            {t0Eff > 0 && (
              <p className="m-0 text-sm leading-relaxed" style={{ color: existe ? Palette.vert : Palette.rose }}>
                Départ décalé : on cherche t tel que t ≡ 0 (mod {p}) et t ≡ {t0Eff} (mod {q}). {existe ? `PGCD(${p} ; ${q}) = ${cy.pgcd} divise ${t0Eff} : il y a des solutions, une tous les ${cy.ppcm} ${ctx.uniteLongue}.` : `PGCD(${p} ; ${q}) = ${cy.pgcd} ne divise pas ${t0Eff} : aucune solution, les deux événements ne coïncident jamais.`}
              </p>
            )}
          </Resultats>
          <ZoneEtapes etapes={etapesTxt} courante={etapeTxt} onChoisir={choisirEtapeTxt} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiSynchro} />}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div role="radiogroup" aria-label="Contexte" className="flex flex-wrap gap-2">
          {(Object.keys(CONTEXTES) as Contexte[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={contexte === k}
              onClick={() => changer(() => setContexte(k))}
              className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${contexte === k ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {CONTEXTES[k].libelle}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <Curseur etiquette={`Période p (${P_MIN} à ${P_MAX})`} valeur={p} min={P_MIN} max={P_MAX} pas={1} decimales={0} unite={ctx.unite} onChange={(v) => changer(() => setP(Math.round(v)))} />
        </div>
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <Curseur etiquette={`Période q (${P_MIN} à ${P_MAX})`} valeur={q} min={P_MIN} max={P_MAX} pas={1} decimales={0} unite={ctx.unite} onChange={(v) => changer(() => setQ(Math.round(v)))} />
        </div>
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.cyan }}>
          <Curseur etiquette={`Horizon (${H_MIN} à ${H_MAX})`} valeur={H} min={H_MIN} max={H_MAX} pas={1} decimales={0} unite={ctx.unite} onChange={(v) => changer(() => setH(Math.round(v)))} />
        </div>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-fh-ardoise">
        <input type="checkbox" checked={decale} onChange={(e) => changer(() => setDecale(e.target.checked))} className="h-5 w-5 accent-fh-bleu-vif" />
        Le second événement démarre en retard (instant t0)
      </label>
      {decale && (
        <div className="max-w-md rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.ambre }}>
          <Curseur etiquette={`Départ du second événement t0 (0 à ${T0_MAX})`} valeur={t0} min={0} max={T0_MAX} pas={1} decimales={0} unite={ctx.unite} onChange={(v) => changer(() => setT0(Math.round(v)))} />
        </div>
      )}
      <Frise p={p} q={q} t0={t0Eff} H={H} t={t} contexte={contexte} coinc={coinc} />
      <div className="max-w-xl">
        <Curseur etiquette="Instant t (curseur de temps)" valeur={t} min={0} max={H} pas={1} decimales={0} unite={ctx.unite} onChange={(v) => { lecture.arreter(); setTemps(Math.round(v)); }} />
      </div>
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "événement 1 (ronds)", forme: "rond" },
          { couleur: Palette.violet, libelle: "événement 2 (carrés)", forme: "carre" },
          { couleur: Palette.orange, libelle: "coïncidence (losange, trait vert pointillé)", forme: "losange" },
          { couleur: Palette.orange, libelle: "curseur de temps", forme: "carre" },
        ]}
      />
    </PanneauExperience>
  );
}
