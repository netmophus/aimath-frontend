"use client";

import { useId, useMemo, useState } from "react";

import {
  EXEMPLES_IRRIGATION,
  H_MAX,
  H_MIN,
  NOMS,
  P_MAX,
  P_MIN,
  PAIRES,
  chevauchements,
  compatibilite,
  demarragesSimultanes,
  estActive,
  genererDefiIrrigation,
  horizonBorne,
  horizonConseille,
  instantsLecture,
  intervallesActifs,
  lireReponseNombre,
  normaliser,
  premierApresZero,
  ppcmTrois,
  presetIrrigation,
  resoudreDemarrages,
  tousT0Egaux,
  verifierDefiIrrigation,
  type Parcelle,
} from "@/lib/laboArith/irrigation";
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
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

const COULEURS = [Palette.bleu, Palette.violet, Palette.cyan] as const;

function defiIrrigation(graine: number): DefiGenere {
  const d = genererDefiIrrigation(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiIrrigation(d, rep) };
}

function resteAvant(par: Parcelle, t: number): { actif: boolean; heures: number } {
  if (estActive(par, t)) return { actif: true, heures: par.d - ((t - par.t0) % par.p) };
  if (t < par.t0) return { actif: false, heures: par.t0 - t };
  return { actif: false, heures: par.p - ((t - par.t0) % par.p) };
}

function Goutte({ x, y, couleur }: { x: number; y: number; couleur: string }) {
  return <path d={`M ${x} ${y} c 0 0 -5 7 -5 11 a 5 5 0 0 0 10 0 c 0 -4 -5 -11 -5 -11 z`} fill={couleur} stroke="#fff" strokeWidth={0.8} />;
}

function Soleil({ x, y }: { x: number; y: number }) {
  const rayons = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
  return (
    <g>
      {rayons.map((a, k) => (
        <line key={k} x1={x + 9 * Math.cos(a)} y1={y + 9 * Math.sin(a)} x2={x + 14 * Math.cos(a)} y2={y + 14 * Math.sin(a)} stroke={Palette.ambre} strokeWidth={2} />
      ))}
      <circle cx={x} cy={y} r={7} fill="#fbbf24" stroke={Palette.ambre} strokeWidth={1.5} />
    </g>
  );
}

function FigureParcelles({ ps, t }: { ps: readonly Parcelle[]; t: number }) {
  const reduit = useMouvementReduit();
  const etats = ps.map((x) => resteAvant(x, t));
  const resume = etats.map((e, i) => `Parcelle ${NOMS[i]} : ${e.actif ? "arrosée" : "sèche"}`).join(" ; ");
  return (
    <svg viewBox="0 0 340 176" className="block h-auto w-full" role="img" aria-label={`À l'heure ${t} : ${resume}`}>
      {ps.map((x, i) => {
        const X = 6 + i * 114;
        const e = etats[i];
        const c = COULEURS[i];
        return (
          <g key={i}>
            <g aria-hidden="true">
              {i === 0 ? <circle cx={X + 8} cy={14} r={5} fill={c} /> : i === 1 ? <rect x={X + 3} y={9} width={10} height={10} fill={c} /> : <path d={`M ${X + 8} 8 l 6 11 h -12 z`} fill={c} />}
            </g>
            <text x={X + 20} y={19} fontSize={13} fontWeight={800} fill={c}>
              Parcelle {NOMS[i]}
            </text>
            <rect x={X} y={28} width={100} height={84} rx={8} fill={e.actif ? "#bae6fd" : "#f3e3b5"} stroke={e.actif ? Palette.cyan : Palette.ambre} strokeWidth={2} style={{ transition: reduit ? undefined : "fill .4s" }} />
            {[0, 1, 2, 3].map((k) => (
              <g key={k}>
                <line x1={X + 16 + k * 23} y1={108} x2={X + 16 + k * 23} y2={92} stroke={e.actif ? "#15803d" : "#a16207"} strokeWidth={2} />
                <circle cx={X + 16 + k * 23} cy={89} r={4} fill={e.actif ? "#22c55e" : "#ca8a04"} />
              </g>
            ))}
            {e.actif ? (
              <g>
                <Goutte x={X + 30} y={38} couleur={Palette.cyan} />
                <Goutte x={X + 50} y={44} couleur={Palette.cyan} />
                <Goutte x={X + 70} y={38} couleur={Palette.cyan} />
              </g>
            ) : (
              <Soleil x={X + 50} y={52} />
            )}
            <text x={X + 50} y={132} textAnchor="middle" fontSize={13} fontWeight={800} fill={e.actif ? Palette.cyan : Palette.ambre}>
              {e.actif ? "Arrosé" : "Sec"}
            </text>
            <text x={X + 50} y={148} textAnchor="middle" fontSize={11} fill="#475569">
              {e.actif ? `fin dans ${e.heures} h` : `reprise dans ${e.heures} h`}
            </text>
            <text x={X + 50} y={164} textAnchor="middle" fontSize={11} fill="#64748b">
              p={x.p} · d={x.d} · t0={x.t0}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const XL = 26;
const XR = 332;
const LIGNES = [30, 56, 82] as const;

function pasAxe(H: number): number {
  for (const p of [1, 2, 5, 10, 20, 24, 30, 40, 60]) if ((p * (XR - XL)) / H >= 30) return p;
  return 60;
}

function Frise({ ps, H, t }: { ps: readonly Parcelle[]; H: number; t: number }) {
  const reduit = useMouvementReduit();
  const idMotif = `hachure-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const X = (v: number) => XL + (v / H) * (XR - XL);
  const sims = useMemo(() => demarragesSimultanes(ps, H), [ps, H]);
  const chev = useMemo(() => chevauchements(ps, H), [ps, H]);
  const pas = pasAxe(H);
  const graduations: number[] = [];
  for (let v = 0; v <= H; v += pas) graduations.push(v);
  const etiquettes: number[] = [];
  let dernierX = -100;
  for (const s of sims) {
    if (X(s.t) - dernierX >= 26) {
      etiquettes.push(s.t);
      dernierX = X(s.t);
    }
  }
  return (
    <svg viewBox="0 0 340 150" className="block h-auto w-full" role="img" aria-label={`Frise de 0 à ${H} heures : ${sims.length} démarrage${sims.length > 1 ? "s" : ""} simultané${sims.length > 1 ? "s" : ""}, ${chev.total} heure${chev.total > 1 ? "s" : ""} de chevauchement`}>
      <defs>
        <pattern id={idMotif} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={6} stroke={Palette.rose} strokeWidth={2} />
        </pattern>
      </defs>
      {chev.intervalles.map((c) => (
        <g key={`${c.debut}-${c.niveau}`}>
          <rect x={X(c.debut)} y={24} width={Math.max(1, X(c.fin) - X(c.debut))} height={80} fill={c.niveau === 3 ? "#fecdd3" : `url(#${idMotif})`} stroke={Palette.rose} strokeWidth={c.niveau === 3 ? 1.5 : 0.8} opacity={0.9} />
        </g>
      ))}
      {ps.map((_, i) => (
        <g key={i}>
          <g aria-hidden="true">
            {i === 0 ? <circle cx={9} cy={LIGNES[i] + 9} r={4.5} fill={COULEURS[i]} /> : i === 1 ? <rect x={4.5} y={LIGNES[i] + 4.5} width={9} height={9} fill={COULEURS[i]} /> : <path d={`M 9 ${LIGNES[i] + 4} l 5 10 h -10 z`} fill={COULEURS[i]} />}
          </g>
          <text x={17} y={LIGNES[i] + 13} fontSize={11} fontWeight={800} fill={COULEURS[i]}>
            {NOMS[i]}
          </text>
          <line x1={XL} y1={LIGNES[i] + 18} x2={XR} y2={LIGNES[i] + 18} stroke="#e2e8f0" />
          {intervallesActifs(ps[i], H).map(([a, b]) => (
            <rect key={a} x={X(a)} y={LIGNES[i]} width={Math.max(1, X(b) - X(a))} height={18} fill={COULEURS[i]} rx={2} opacity={0.9} stroke="#fff" strokeWidth={0.5} />
          ))}
        </g>
      ))}
      {sims.map((s) => (
        <g key={s.t}>
          <line x1={X(s.t)} y1={18} x2={X(s.t)} y2={108} stroke={Palette.vert} strokeWidth={2} strokeDasharray="4 3" />
          <path d={`M ${X(s.t)} 14 l 4 5 l -4 5 l -4 -5 z`} fill={Palette.vert} stroke="#fff" strokeWidth={0.8} />
        </g>
      ))}
      {etiquettes.map((v) => (
        <text key={v} x={Math.min(XR - 6, Math.max(XL + 6, X(v)))} y={10} textAnchor="middle" fontSize={11} fontWeight={800} fill={Palette.vert}>
          {v}
        </text>
      ))}
      <line x1={XL} y1={112} x2={XR} y2={112} stroke="#1e2b6a" strokeWidth={2} />
      {graduations.map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={112} x2={X(v)} y2={117} stroke="#64748b" />
          <text x={X(v)} y={129} textAnchor="middle" fontSize={11} fill="#64748b">
            {v}
          </text>
        </g>
      ))}
      <g style={{ transform: `translateX(${X(Math.min(t, H))}px)`, transition: reduit ? undefined : "transform .5s ease-in-out" }}>
        <line x1={0} y1={22} x2={0} y2={112} stroke={Palette.orange} strokeWidth={2.5} />
        <path d="M -6 112 L 6 112 L 0 104 z" fill={Palette.orange} />
      </g>
      <text x={(XL + XR) / 2} y={145} textAnchor="middle" fontSize={11} fill="#64748b">
        temps en heures
      </text>
    </svg>
  );
}

const s = (n: number) => (n > 1 ? "s" : "");

export default function ExpIrrigation({ exemple }: { exemple?: string }) {
  const initial = presetIrrigation(exemple);
  const [ps, setPs] = useState<Parcelle[]>(initial.parcelles.map((x) => ({ ...x })));
  const [H, setH] = useState(initial.H);
  const [temps, setTemps] = useState(0);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [actif, setActif] = useState<string | null>(exemple && EXEMPLES_IRRIGATION.some((e) => e.id === exemple) ? exemple : EXEMPLES_IRRIGATION[0].id);

  const sims = useMemo(() => demarragesSimultanes(ps, H), [ps, H]);
  const chev = useMemo(() => chevauchements(ps, H), [ps, H]);
  const instants = useMemo(() => instantsLecture(ps, H), [ps, H]);
  const t = Math.min(temps, H);
  let courante = 0;
  instants.forEach((v, i) => {
    if (v <= t) courante = i;
  });
  const lecture = useLecture(instants.length, courante, (k) => setTemps(instants[k]), vitesse);

  const appliquer = (id: string) => {
    const pr = presetIrrigation(id);
    lecture.arreter();
    setPs(pr.parcelles.map((x) => ({ ...x })));
    setH(pr.H);
    setTemps(0);
    setActif(id);
  };
  const regler = (parcelles: Parcelle[], horizon?: number) => {
    lecture.arreter();
    setPs(parcelles.map(normaliser));
    setH(horizonBorne(horizon ?? H));
    setTemps(0);
    setActif(null);
  };
  const changer = (i: number, champ: keyof Parcelle, v: number) => {
    regler(ps.map((x, k) => (k === i ? { ...x, [champ]: v } : x)));
  };
  const aller = (k: number) => {
    lecture.arreter();
    setTemps(instants[Math.max(0, Math.min(instants.length - 1, k))]);
  };

  const L = ppcmTrois(ps);
  const egaux = tousT0Egaux(ps);
  const triple = resoudreDemarrages(ps, [0, 1, 2]);
  const sousEnsembles: Array<{ nom: string; idx: number[] }> = [
    ...PAIRES.map(([i, j]) => ({ nom: `${NOMS[i]} et ${NOMS[j]}`, idx: [i, j] })),
    { nom: "A, B et C", idx: [0, 1, 2] },
  ];
  const nbTriples = sims.filter((x) => x.qui.length === 3).length;

  const apercu = (id: string) => presetIrrigation(id);
  const g1 = apercu("i6810");
  const sol1 = resoudreDemarrages(g1.parcelles, [0, 1, 2]);
  const g2 = [{ p: 4, d: 1, t0: 0 }, { p: 6, d: 2, t0: 1 }];
  const g2b = [{ p: 4, d: 1, t0: 0 }, { p: 6, d: 2, t0: 2 }];
  const sol2a = resoudreDemarrages(g2, [0, 1]);
  const sol2b = resoudreDemarrages(g2b, [0, 1]);
  const g3 = apercu("ichev");
  const chev3 = chevauchements(g3.parcelles, g3.H);

  const guides: GuideDef[] = [
    {
      id: "ppcm",
      titre: "Trois périodes sans décalage",
      consigne: <>Choisis l&apos;exemple « 6, 8, 10 h sans décalage » et lance la lecture : repère le premier trait vert pointillé.</>,
      essayer: () => appliquer("i6810"),
      question: <>À quelle heure les trois systèmes démarrent-ils ensemble pour la première fois ? Entre ce nombre.</>,
      verifier: (saisie) => {
        const l = lireReponseNombre(saisie);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const ok = l.valeur === premierApresZero(sol1);
        return { ok, message: ok ? `Oui : PPCM(6 ; 8 ; 10) = ${sol1.periode}.` : `Pas ${l.valeur}. Cherche le plus petit multiple commun de 6, 8 et 10 : c'est ${sol1.periode}.` };
      },
      reponse: <>Les démarrages sont les multiples de PPCM(6 ; 8 ; 10) = {sol1.periode}, pas le PPCM de deux périodes seulement (24, 30 et 40 ne sont que des coïncidences de deux parcelles).</>,
    },
    {
      id: "decalage",
      titre: "Un décalage change tout",
      consigne: <>Prends A : p = 4, t0 = 0 et B : p = 6. Mets t0 de B à 1, puis à 2 (règle les curseurs ou choisis l&apos;exemple « aucun démarrage commun »).</>,
      essayer: () => regler([{ p: 4, d: 1, t0: 0 }, { p: 6, d: 2, t0: 1 }, { p: 12, d: 3, t0: 3 }], 48),
      question: <>Avec t0 = 2 pour B (au lieu de 1), à quelle heure A et B démarrent-ils ensemble pour la première fois ? Réponds 0 s&apos;il n&apos;y en a jamais.</>,
      verifier: (saisie) => {
        const l = lireReponseNombre(saisie);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const attendu = sol2b.premier ?? 0;
        const ok = l.valeur === attendu;
        return {
          ok,
          message: ok
            ? `Oui : PGCD(4 ; 6) = 2 divise 2, donc il y a des solutions, la première est ${attendu}. Pour t0 = 1 : ${sol2a.existe ? `première à ${sol2a.premier}` : "aucune (2 ne divise pas 1)"}.`
            : `Pas ${l.valeur}. Résous t ≡ 0 (mod 4) et t ≡ 2 (mod 6) : la première solution est ${attendu}.`,
        };
      },
      reponse: <>Pour t0 = 1 : {sol2a.existe ? `première à ${sol2a.premier}` : "aucun démarrage commun, car PGCD(4 ; 6) = 2 ne divise pas 1"}. Pour t0 = 2 : première à {sol2b.premier} puis toutes les {sol2b.periode} h.</>,
    },
    {
      id: "chevauchement",
      titre: "Chevauchement n'est pas démarrage",
      consigne: <>Choisis « Chevauchements fréquents » et regarde les zones hachurées (deux systèmes en marche) et pleines roses (trois).</>,
      essayer: () => appliquer("ichev"),
      question: <>Combien d&apos;heures (de 0 à {g3.H}) au moins deux systèmes fonctionnent-ils en même temps ? Entre ce nombre.</>,
      verifier: (saisie) => {
        const l = lireReponseNombre(saisie);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const ok = l.valeur === chev3.total;
        return { ok, message: ok ? `Oui : ${chev3.total} h, dont ${chev3.total3} h avec les trois systèmes.` : `Pas ${l.valeur}. Compte les heures où au moins deux barres se superposent : ${chev3.total} h (dont ${chev3.total3} h à trois).` };
      },
      reponse: <>Il y a {chev3.total} h de chevauchement ({chev3.total3} h avec les trois). Beaucoup plus que de démarrages simultanés : il suffit que les arrosages se recouvrent, ils n&apos;ont pas à commencer ensemble.</>,
    },
    {
      id: "limite",
      titre: "Cas limite : arrosage continu",
      consigne: <>Choisis « Limite : même période, arrosage continu » : A a d = p.</>,
      essayer: () => appliquer("ilimite"),
      question: <>Que devient le chevauchement avec A ? Quand B et C démarrent-ils ensemble ?</>,
      reponse: <>A fonctionne tout le temps (d = p) : chaque heure d&apos;arrosage de B ou C chevauche A. B et C ont la même période 12 mais t0 = 0 et t0 = 5 : PGCD(12 ; 12) = 12 ne divise pas 5, donc aucun démarrage commun de B et C.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Irrigation intelligente"
      observe="Trois parcelles sont arrosées par des systèmes à période différente. Repère les démarrages simultanés (traits verts) et les chevauchements d'arrosage (zones hachurées) : ce ne sont pas la même chose."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_IRRIGATION} actif={actif} onChoisir={appliquer} />}
      outils={<BarreOutils onReinitialiser={() => appliquer(actif ?? presetIrrigation(exemple).id)} pas={{ etape: courante, nbEtapes: instants.length, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }} lecture={lecture} vitesse={vitesse} onVitesse={setVitesse} />}
      resultats={
        <Resultats>
          <p className="m-0 leading-relaxed">
            <strong>À l&apos;heure {t} : </strong>
            {ps.map((x, i) => `${NOMS[i]} ${estActive(x, t) ? "arrosée" : "sèche"}`).join(" · ")}
          </p>
          <p className="m-0 leading-relaxed">
            <strong>1. Démarrages simultanés</strong> (solutions de t ≡ t0 mod p) : {sims.length} dans l&apos;horizon de {H} h{nbTriples > 0 ? `, dont ${nbTriples} à trois` : ""}
            {sims.length > 0 && sims.length <= 12 ? ` : ${sims.map((x) => x.t).join(", ")}` : ""}.
          </p>
          {egaux ? (
            <>
              <p className="m-0 text-sm leading-relaxed">
                Tous les t0 sont égaux ({ps[0].t0}) : les démarrages simultanés sont {ps[0].t0 > 0 ? `${ps[0].t0} + ` : ""}les multiples du PPCM des trois périodes, pas du PPCM de deux d&apos;entre elles.
              </p>
              <Tex expr={`\\mathrm{PPCM}(${ps[0].p},${ps[1].p},${ps[2].p})=${L}`} bloc />
            </>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm leading-relaxed">
              {PAIRES.map(([i, j]) => {
                const c = compatibilite(ps, i, j);
                return (
                  <li key={`${i}${j}`} style={{ color: c.ok ? Palette.vert : Palette.rose }}>
                    {c.ok ? "✓" : "✗"} {NOMS[i]}, {NOMS[j]} : PGCD({ps[i].p} ; {ps[j].p}) = {c.g} {c.ok ? "divise" : "ne divise pas"} t0 {NOMS[j]} − t0 {NOMS[i]} = {c.ecart}.
                  </li>
                );
              })}
            </ul>
          )}
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm leading-relaxed">
            {sousEnsembles.map((se) => {
              const r = resoudreDemarrages(ps, se.idx);
              return (
                <li key={se.nom}>
                  <strong>{se.nom} : </strong>
                  {r.existe ? `premier démarrage commun à l'heure ${r.premier}${r.premier === 0 ? " (départ commun)" : ""}, puis toutes les ${r.periode} h (PPCM des périodes).` : "aucun démarrage commun, le système de congruences n'a pas de solution."}
                </li>
              );
            })}
          </ul>
          {!triple.existe && sims.length === 0 && <p className="m-0 text-sm" style={{ color: Palette.rose }}>Aucun démarrage simultané dans cet horizon.</p>}
          <p className="m-0 leading-relaxed">
            <strong>2. Chevauchements</strong> (au moins deux systèmes en marche) : {chev.intervalles.length} intervalle{s(chev.intervalles.length)}, durée totale <span className="font-bold" style={{ color: Palette.rose }}>{chev.total} h</span> sur {H} h
            {chev.total3 > 0 ? `, dont ${chev.total3} h avec les trois` : ""}.
          </p>
          <p className="m-0 text-xs leading-relaxed text-fh-ardoise/70">
            Modèle simplifié : on néglige les pannes, la durée de mise en route et les arrêts imprévus ; les heures sont entières.
          </p>
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiIrrigation} />}
    >
      <FigureParcelles ps={ps} t={t} />
      <Frise ps={ps} H={H} t={t} />
      <LegendePalette
        items={[
          { couleur: COULEURS[0], libelle: "A (rond) : barres = arrosage", forme: "rond" },
          { couleur: COULEURS[1], libelle: "B (carré)", forme: "carre" },
          { couleur: COULEURS[2], libelle: "C (triangle)", forme: "losange" },
          { couleur: Palette.vert, libelle: "démarrage simultané (losange, trait pointillé)", forme: "losange" },
          { couleur: Palette.rose, libelle: "chevauchement (hachures ; rose plein = 3)", forme: "carre" },
          { couleur: Palette.orange, libelle: "curseur de temps", forme: "carre" },
        ]}
      />
      <div className="max-w-xl">
        <Curseur etiquette="Instant t (curseur de temps)" valeur={t} min={0} max={H} pas={1} decimales={0} unite="h" onChange={(v) => { lecture.arreter(); setTemps(Math.round(v)); }} />
      </div>
      <div className="max-w-xl">
        <Curseur etiquette={`Horizon (${H_MIN} à ${H_MAX})`} valeur={H} min={H_MIN} max={H_MAX} pas={1} decimales={0} unite="h" onChange={(v) => regler(ps, v)} />
      </div>
      <button type="button" onClick={() => regler(ps, horizonConseille(ps))} className="min-h-11 w-fit rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif">
        Ajuster l&apos;horizon (2 cycles)
      </button>
      <div className="flex flex-wrap gap-3">
        {ps.map((x, i) => (
          <fieldset key={i} className="m-0 min-w-[12rem] flex-1 rounded-lg border-0 border-l-4 p-0 pl-2" style={{ borderColor: COULEURS[i] }}>
            <legend className="text-sm font-extrabold" style={{ color: COULEURS[i] }}>
              Parcelle {NOMS[i]}
            </legend>
            <Curseur etiquette={`Période p (${P_MIN} à ${P_MAX})`} valeur={x.p} min={P_MIN} max={P_MAX} pas={1} decimales={0} unite="h" onChange={(v) => changer(i, "p", v)} />
            <Curseur etiquette={`Durée d (1 à ${x.p})`} valeur={x.d} min={1} max={x.p} pas={1} decimales={0} unite="h" onChange={(v) => changer(i, "d", v)} />
            <Curseur etiquette={`Première mise en route t0 (0 à ${x.p - 1})`} valeur={x.t0} min={0} max={Math.max(1, x.p - 1)} pas={1} decimales={0} unite="h" onChange={(v) => changer(i, "t0", v)} />
          </fieldset>
        ))}
      </div>
    </PanneauExperience>
  );
}
