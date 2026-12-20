"use client";

import { useState } from "react";

import {
  EXEMPLES_FACTEURS,
  F_MAX,
  F_MIN,
  analyser,
  etapesFacteurs,
  genererDefiFacteurs,
  lireNombreF,
  presetFacteurs,
  texDecomposition,
  verifierDefiFacteurs,
  type AnalyseFacteurs,
  type Facteur,
} from "@/lib/laboArith/facteurs";
import {
  BarreOutils,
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
import { ChampCurseur } from "./briquesNombres";
import { ArbreDecomposition, ConstruireSoiMeme } from "./ConstructionFacteurs";

function defiFacteurs(graine: number): DefiGenere {
  const d = genererDefiFacteurs(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiFacteurs(d, rep) };
}

const aplatir = (f: readonly Facteur[]): number[] => f.flatMap((x) => Array.from({ length: x.e }, () => x.p));

/** Rangée de briques : un facteur premier par brique (carrée pour a, ronde pour b). */
function RangeeBriques({ nom, valeur, facteurs, couleur, ronde }: { nom: string; valeur: number; facteurs: readonly Facteur[]; couleur: string; ronde: boolean }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1" aria-label={`Facteurs premiers de ${valeur}`}>
      <span className="mr-1 text-sm font-bold" style={{ color: couleur }}>
        {nom} = {valeur} =
      </span>
      {aplatir(facteurs).map((p, i) => (
        <span key={i} className={`inline-flex min-h-8 min-w-8 items-center justify-center border-2 px-1 text-sm font-extrabold ${ronde ? "rounded-full" : "rounded-md"}`} style={{ borderColor: couleur, color: couleur, background: `${couleur}1f` }}>
          {p}
        </span>
      ))}
    </div>
  );
}

interface Place {
  p: number;
  x: number;
  y: number;
  w: number;
}

/** Dispose des briques en lignes, centrées dans une région de largeur `largeur` autour de `cx`, `cy`. */
function disposer(valeurs: number[], cx: number, cy: number, largeur: number): Place[] {
  const H = 24;
  const lignes: Place[][] = [[]];
  let courant = 0;
  for (const p of valeurs) {
    const w = Math.max(24, String(p).length * 8 + 10);
    if (courant + w > largeur && lignes[lignes.length - 1].length > 0) {
      lignes.push([]);
      courant = 0;
    }
    lignes[lignes.length - 1].push({ p, x: courant, y: 0, w });
    courant += w + 3;
  }
  const hauteur = lignes.length * (H + 3);
  return lignes.flatMap((l, i) => {
    const total = l.length ? l[l.length - 1].x + l[l.length - 1].w : 0;
    return l.map((c) => ({ ...c, x: cx - total / 2 + c.x, y: cy - hauteur / 2 + i * (H + 3) }));
  });
}

function Venn({ an, compares, montrePgcd, montrePpcm }: { an: AnalyseFacteurs; compares: number; montrePgcd: boolean; montrePpcm: boolean }) {
  const reduit = useMouvementReduit();
  const vus = an.lignes.slice(0, compares);
  const gauche: number[] = [];
  const centre: number[] = [];
  const droite: number[] = [];
  for (const l of vus) {
    for (let i = 0; i < l.ea - l.min; i++) gauche.push(l.p);
    for (let i = 0; i < l.min; i++) centre.push(l.p);
    for (let i = 0; i < l.eb - l.min; i++) droite.push(l.p);
  }
  const regions: Array<{ cle: string; l: number[]; cx: number; w: number; couleur: string; forme: number }> = [
    { cle: "g", l: gauche, cx: 117, w: 100, couleur: Palette.bleu, forme: 0 },
    { cle: "c", l: centre, cx: 230, w: 104, couleur: Palette.vert, forme: 1 },
    { cle: "d", l: droite, cx: 343, w: 100, couleur: Palette.violet, forme: 2 },
  ];
  return (
    <div className="rounded-xl border border-sky-100 bg-[#f8fbff] p-2">
      <svg viewBox="0 0 460 285" className="block h-auto w-full max-w-[520px] mx-auto" role="img" aria-label={`Diagramme de Venn des facteurs premiers de ${an.a} et ${an.b} : ${centre.length} facteur${centre.length > 1 ? "s" : ""} commun${centre.length > 1 ? "s" : ""}, ${gauche.length} propre${gauche.length > 1 ? "s" : ""} à ${an.a}, ${droite.length} propre${droite.length > 1 ? "s" : ""} à ${an.b}`}>
        <defs>
          <clipPath id="venn-b">
            <circle cx={285} cy={140} r={115} />
          </clipPath>
        </defs>
        <circle cx={175} cy={140} r={115} fill={Palette.bleu} fillOpacity={0.08} stroke={Palette.bleu} strokeWidth={2.5} />
        <circle cx={285} cy={140} r={115} fill={Palette.violet} fillOpacity={0.08} stroke={Palette.violet} strokeWidth={2.5} />
        <circle cx={175} cy={140} r={115} fill={Palette.vert} fillOpacity={montrePgcd ? 0.32 : 0.14} clipPath="url(#venn-b)" />
        {montrePgcd && <circle cx={175} cy={140} r={115} fill="none" stroke={Palette.vert} strokeWidth={4} clipPath="url(#venn-b)" />}
        {montrePpcm && (
          <g fill="none" stroke={Palette.orange} strokeWidth={3} strokeDasharray="7 4">
            <circle cx={175} cy={140} r={121} />
            <circle cx={285} cy={140} r={121} />
          </g>
        )}
        <text x={115} y={16} textAnchor="middle" fontSize={14} fontWeight={800} fill={Palette.bleu}>a = {an.a}</text>
        <text x={345} y={16} textAnchor="middle" fontSize={14} fontWeight={800} fill={Palette.violet}>b = {an.b}</text>
        {regions.map((r) =>
          disposer(r.l, r.cx, 140, r.w).map((c, i) => (
            <g key={`${r.cle}${i}`}>
              {!reduit && <animate attributeName="opacity" from="0" to="1" dur="0.4s" />}
              {r.forme === 1 ? <rect x={c.x} y={c.y} width={c.w} height={24} rx={5} fill="#fff" stroke={r.couleur} strokeWidth={2} /> : r.forme === 0 ? <rect x={c.x} y={c.y} width={c.w} height={24} rx={2} fill="#fff" stroke={r.couleur} strokeWidth={2} /> : <rect x={c.x} y={c.y} width={c.w} height={24} rx={12} fill="#fff" stroke={r.couleur} strokeWidth={2} />}
              <text x={c.x + c.w / 2} y={c.y + 17} textAnchor="middle" fontSize={13} fontWeight={800} fill={r.couleur}>
                {c.p}
              </text>
            </g>
          )),
        )}
        {compares > 0 && centre.length === 0 && (
          <text x={230} y={144} textAnchor="middle" fontSize={12} fontWeight={700} fill={Palette.vert}>
            ∅ rien en commun
          </text>
        )}
        <text x={115} y={276} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.bleu}>seulement a</text>
        <text x={230} y={276} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.vert}>communs : PGCD</text>
        <text x={345} y={276} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.violet}>seulement b</text>
      </svg>
    </div>
  );
}

export default function ExpFacteurs({ exemple }: { exemple?: string }) {
  const initial = presetFacteurs(exemple);
  const [aTxt, setATxt] = useState(String(initial.a));
  const [bTxt, setBTxt] = useState(String(initial.b));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_FACTEURS.some((e) => e.id === exemple) ? exemple : EXEMPLES_FACTEURS[0].id);

  const la = lireNombreF(aTxt);
  const lb = lireNombreF(bTxt);
  const valide = la.ok && lb.ok;
  const a = la.ok ? la.valeur : F_MIN;
  const b = lb.ok ? lb.valeur : F_MIN;
  const an = valide ? analyser(a, b) : null;
  const etapes = valide ? etapesFacteurs(a, b) : null;
  const nbEt = etapes ? etapes.length : 1;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);

  const appliquer = (x: string, y: string, id: string | null) => {
    lecture.arreter();
    setATxt(x);
    setBTxt(y);
    setEtape(null);
    setExempleActif(id);
  };
  const saisir = (cote: "a" | "b", t: string) => {
    lecture.arreter();
    if (cote === "a") setATxt(t);
    else setBTxt(t);
    setEtape(null);
    setExempleActif(null);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const reinitialiser = () => {
    const p = presetFacteurs(exempleActif ?? exemple);
    appliquer(String(p.a), String(p.b), exempleActif ?? p.id);
  };

  const g12 = analyser(12, 18);
  const g17 = analyser(17, 19);
  const g84 = analyser(84, 90);
  const guides: GuideDef[] = [
    {
      id: "minmax",
      titre: "Pourquoi le plus petit exposant, puis le plus grand ?",
      consigne: <>Règle a = 12 et b = 18, puis avance jusqu&apos;à la comparaison de chaque nombre premier.</>,
      essayer: () => appliquer("12", "18", null),
      question: <>Pour 2 et pour 3, quels exposants dans 12 et dans 18 ? Que garde le PGCD, que garde le PPCM ?</>,
      reponse: (
        <>
          12 = 2² × 3 et 18 = 2 × 3². Un diviseur commun ne peut pas avoir plus de facteurs 2 que le plus pauvre des deux nombres : on prend le plus petit exposant (2¹ × 3¹ = {g12.pgcd}). Un multiple commun doit contenir tous les facteurs de chacun : on prend le plus grand exposant (2² × 3² = {g12.ppcm}).
        </>
      ),
    },
    {
      id: "premiers",
      titre: "Deux nombres premiers entre eux",
      consigne: <>Règle a = 17 et b = 19, puis regarde le diagramme.</>,
      essayer: () => appliquer("17", "19", "f17"),
      question: <>Que contient la zone centrale du diagramme ? Que valent le PGCD et le PPCM ?</>,
      reponse: (
        <>
          La zone centrale est vide : aucun facteur premier en commun. Le PGCD est donc {g17.pgcd} (le produit vide) et le PPCM est {g17.ppcm} = 17 × 19, le produit des deux nombres.
        </>
      ),
    },
    {
      id: "produit",
      titre: "PGCD × PPCM = a × b",
      consigne: <>Règle a = 84 et b = 90, puis va à la dernière étape.</>,
      essayer: () => appliquer("84", "90", "f84"),
      question: <>Pourquoi le produit PGCD × PPCM donne-t-il toujours a × b ?</>,
      reponse: (
        <>
          Pour chaque nombre premier, min(e, f) + max(e, f) = e + f. Ici PGCD × PPCM = {g84.pgcd} × {g84.ppcm} = {g84.pgcd * g84.ppcm} = 84 × 90. Cette relation sert à retrouver le PPCM une fois le PGCD connu.
        </>
      ),
    },
  ];

  const e = etapes ? etapes[courante] : null;

  return (
    <PanneauExperience
      titre="PGCD et PPCM par facteurs premiers"
      observe="On décompose a et b en facteurs premiers. Le PGCD garde, pour chaque nombre premier, le plus petit exposant (les facteurs communs) ; le PPCM garde le plus grand (tous les facteurs)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_FACTEURS} actif={exempleActif} onChoisir={(id) => { const p = presetFacteurs(id); appliquer(String(p.a), String(p.b), id); }} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }} lecture={lecture} vitesse={vitesse} onVitesse={setVitesse} />}
      resultats={
        an && e && etapes ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <strong>PGCD({a} ; {b}) : </strong>
                {e.montrePgcd ? <span className="font-bold" style={{ color: Palette.vert }}>{an.pgcd}</span> : <span className="text-slate-500">(à venir)</span>}
                {" · "}
                <strong>PPCM({a} ; {b}) : </strong>
                {e.montrePpcm ? <span className="font-bold" style={{ color: Palette.orange }}>{an.ppcm}</span> : <span className="text-slate-500">(à venir)</span>}
              </p>
              <Tex expr={e.tex} bloc />
              <div className="w-0 min-w-full overflow-x-auto" role="region" aria-label="Tableau des exposants par nombre premier" tabIndex={0}>
                <table className="min-w-full border-collapse text-center text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wide text-fh-ardoise/70">
                      <th scope="col" className="border-b border-slate-200 px-2 py-1">Premier</th>
                      <th scope="col" className="border-b border-slate-200 px-2 py-1" style={{ color: Palette.bleu }}>Exposant dans {a}</th>
                      <th scope="col" className="border-b border-slate-200 px-2 py-1" style={{ color: Palette.violet }}>Exposant dans {b}</th>
                      <th scope="col" className="border-b border-slate-200 px-2 py-1" style={{ color: Palette.vert }}>Plus petit (PGCD)</th>
                      <th scope="col" className="border-b border-slate-200 px-2 py-1" style={{ color: Palette.orange }}>Plus grand (PPCM)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {an.lignes.map((l, i) => {
                      const fait = i < e.compares;
                      return (
                        <tr key={l.p} className={i === e.compares - 1 && !e.montrePgcd ? "bg-amber-50" : ""}>
                          <th scope="row" className="border-b border-slate-100 px-2 py-1 font-extrabold">{l.p}</th>
                          <td className="border-b border-slate-100 px-2 py-1">{e.montreA ? l.ea : "·"}</td>
                          <td className="border-b border-slate-100 px-2 py-1">{e.montreB ? l.eb : "·"}</td>
                          <td className="border-b border-slate-100 px-2 py-1 font-bold" style={{ color: Palette.vert }}>{fait ? `${l.min} ▼` : "?"}</td>
                          <td className="border-b border-slate-100 px-2 py-1 font-bold" style={{ color: Palette.orange }}>{fait ? `${l.max} ▲` : "?"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {e.montrePpcm && (
                <p className="m-0 text-sm font-semibold" style={{ color: an.verifie ? Palette.vert : Palette.rose }}>
                  {an.verifie ? "✓" : "✗"} PGCD × PPCM = {an.pgcd * an.ppcm} = a × b = {a * b}
                </p>
              )}
              {an.pgcd === 1 && e.montrePgcd && <p className="m-0 text-sm font-semibold" style={{ color: Palette.cyan }}>PGCD = 1 : {a} et {b} sont premiers entre eux, leur PPCM est leur produit.</p>}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} />
          </>
        ) : null
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiFacteurs} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ChampCurseur etiquette={`Entier a (de ${F_MIN} à ${F_MAX})`} texte={aTxt} onTexte={(t) => saisir("a", t)} erreur={la.ok ? null : la.erreur} min={F_MIN} max={1000} couleur={Palette.bleu} valeur={la.ok ? la.valeur : null} />
        <ChampCurseur etiquette={`Entier b (de ${F_MIN} à ${F_MAX})`} texte={bTxt} onTexte={(t) => saisir("b", t)} erreur={lb.ok ? null : lb.erreur} min={F_MIN} max={1000} couleur={Palette.violet} valeur={lb.ok ? lb.valeur : null} />
      </div>
      {an && e ? (
        <div className="flex min-w-0 flex-col gap-3">
          <div className="grid min-w-0 grid-cols-2 gap-2">
            <ArbreDecomposition n={a} couleur={Palette.bleu} nom={`arbre de ${a}`} />
            <ArbreDecomposition n={b} couleur={Palette.violet} nom={`arbre de ${b}`} />
          </div>
          {e.montreA && <RangeeBriques nom="a" valeur={a} facteurs={an.fa} couleur={Palette.bleu} ronde={false} />}
          {e.montreB && <RangeeBriques nom="b" valeur={b} facteurs={an.fb} couleur={Palette.violet} ronde />}
          <div className="w-0 min-w-full overflow-x-auto text-sm text-fh-ardoise/80">
            <Tex expr={`${a}=${texDecomposition(an.fa)}\\quad ${b}=${texDecomposition(an.fb)}`} />
          </div>
          {e.compares > 0 && <Venn an={an} compares={e.compares} montrePgcd={e.montrePgcd} montrePpcm={e.montrePpcm} />}
        </div>
      ) : (
        <p className="m-0 text-sm text-fh-ardoise/70">Corrige la saisie pour voir les décompositions.</p>
      )}
      {an && <ConstruireSoiMeme key={`${a}-${b}`} an={an} />}
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "facteurs propres à a (briques carrées)", forme: "carre" },
          { couleur: Palette.violet, libelle: "facteurs propres à b (briques rondes)", forme: "rond" },
          { couleur: Palette.vert, libelle: "facteurs communs : PGCD", forme: "losange" },
          { couleur: Palette.orange, libelle: "contour pointillé : union, PPCM", forme: "rond" },
        ]}
      />
    </PanneauExperience>
  );
}
