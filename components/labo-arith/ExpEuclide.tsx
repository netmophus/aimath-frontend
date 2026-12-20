"use client";

import { useState } from "react";

import {
  EUCLIDE_MAX,
  EXEMPLES_EUCLIDE,
  divisionsEuclide,
  etapesEuclide,
  fibonacci,
  genererDefiEuclide,
  geometrieEuclide,
  lireRelatifBorne,
  nombreCarresPavage,
  pgcdEuclide,
  presetEuclide,
  verifierDefiEuclide,
  type Carre,
} from "@/lib/laboArith/euclide";
import {
  BarreOutils,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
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

const COULEURS = [Palette.bleu, Palette.orange, Palette.violet, Palette.cyan, Palette.ambre, Palette.rose];

function defiEuclide(graine: number): DefiGenere {
  const d = genererDefiEuclide(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiEuclide(d, rep) };
}

const TAILLE = 400;
const MARGE = 10;

function Figure({ a, b, nbDivisions, pavage }: { a: number; b: number; nbDivisions: number; pavage: boolean }) {
  const reduit = useMouvementReduit();
  const g = geometrieEuclide(a, b);
  const divs = divisionsEuclide(a, b);
  const d = pgcdEuclide(a, b);
  if (g.hauteur === 0) {
    return (
      <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">
        Un des deux nombres est nul : il n&apos;y a pas de rectangle à découper. Comme tout entier divise 0, PGCD({a} ; {b}) = {d}.
      </p>
    );
  }
  const s = TAILLE / g.largeur;
  const W = g.largeur * s;
  const H = g.hauteur * s;
  const vw = TAILLE + 2 * MARGE;
  const vh = Math.max(H, 14) + 2 * MARGE + 16;
  const idMotif = "motif-euclide";
  const derniere = divs.length - 1;
  const groupes = new Map<number, Carre[]>();
  if (!pavage) for (const c of g.carres) if (c.division < nbDivisions) (groupes.get(c.division) ?? groupes.set(c.division, []).get(c.division)!).push(c);
  const restant = nbDivisions >= 1 && !pavage ? g.restes[nbDivisions - 1] : null;
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-sky-100 bg-[#f8fbff] p-2">
      <svg viewBox={`0 0 ${vw} ${vh}`} className="block h-auto w-full max-w-[460px]" role="img" aria-label={pavage ? `Rectangle ${Math.abs(a)} par ${Math.abs(b)} pavé par ${nombreCarresPavage(a, b)} carrés de côté ${d}` : `Rectangle ${Math.abs(a)} par ${Math.abs(b)} découpé en carrés : ${nbDivisions} division${nbDivisions > 1 ? "s" : ""} effectuée${nbDivisions > 1 ? "s" : ""}`}>
        <defs>
          <pattern id={idMotif} width={d * s} height={d * s} patternUnits="userSpaceOnUse" x={MARGE} y={MARGE}>
            <rect width={d * s} height={d * s} fill={Palette.vert} fillOpacity={0.18} stroke={Palette.vert} strokeWidth={d * s > 3 ? 1.2 : 0.2} />
          </pattern>
        </defs>
        <rect x={MARGE} y={MARGE} width={W} height={H} fill={pavage ? `url(#${idMotif})` : "#fff"} stroke={Palette.bleu} strokeWidth={2} />
        {Array.from(groupes.entries()).map(([k, cs]) => {
          const couleur = k === derniere ? Palette.vert : COULEURS[k % COULEURS.length];
          const x0 = Math.min(...cs.map((c) => c.x));
          const y0 = Math.min(...cs.map((c) => c.y));
          const x1 = Math.max(...cs.map((c) => c.x + c.cote));
          const y1 = Math.max(...cs.map((c) => c.y + c.cote));
          const fusion = cs.length > 120;
          const cote = cs[0].cote * s;
          return (
            <g key={k}>
              {!reduit && <animate attributeName="opacity" from="0" to="1" dur="0.5s" />}
              {fusion ? (
                <rect x={MARGE + x0 * s} y={MARGE + y0 * s} width={(x1 - x0) * s} height={(y1 - y0) * s} fill={couleur} fillOpacity={0.3} stroke={couleur} strokeWidth={1.5} />
              ) : (
                cs.map((c, i) => <rect key={i} x={MARGE + c.x * s} y={MARGE + c.y * s} width={c.cote * s} height={c.cote * s} fill={couleur} fillOpacity={0.3} stroke={couleur} strokeWidth={cote > 4 ? 2 : 0.8} />)
              )}
              {(x1 - x0) * s > 26 && (y1 - y0) * s > 14 && (
                <text x={MARGE + ((x0 + x1) / 2) * s} y={MARGE + ((y0 + y1) / 2) * s + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {cs.length}×{cs[0].cote}
                </text>
              )}
            </g>
          );
        })}
        {restant && restant.w > 0 && restant.h > 0 && <rect x={MARGE + restant.x * s} y={MARGE + restant.y * s} width={restant.w * s} height={restant.h * s} fill="none" stroke={Palette.rose} strokeWidth={2} strokeDasharray="5 3" />}
        <text x={MARGE + W / 2} y={MARGE + Math.max(H, 14) + 15} textAnchor="middle" fontSize={12} fontWeight={700} fill={Palette.bleu}>
          {g.largeur} (largeur)
        </text>
        {H > 40 && (
          <text transform={`translate(${MARGE + 12} ${MARGE + H / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fontWeight={700} fill={Palette.bleu}>
            {g.hauteur}
          </text>
        )}
      </svg>
      <p className="m-0 text-center text-sm text-fh-ardoise">
        {pavage ? `Pavage final : ${nombreCarresPavage(a, b)} carrés de côté ${d} (en vert).` : nbDivisions === 0 ? "Rectangle de départ, avant toute division." : `Après ${nbDivisions} division${nbDivisions > 1 ? "s" : ""} : carrés colorés ; le rectangle restant est en pointillés roses.`}
      </p>
    </div>
  );
}

export default function ExpEuclide({ exemple }: { exemple?: string }) {
  const initial = presetEuclide(exemple);
  const [aTxt, setATxt] = useState(String(initial.a));
  const [bTxt, setBTxt] = useState(String(initial.b));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_EUCLIDE.some((e) => e.id === exemple) ? exemple : EXEMPLES_EUCLIDE[0].id);

  const la = lireRelatifBorne(aTxt);
  const lb = lireRelatifBorne(bTxt);
  const nuls = la.ok && lb.ok && la.valeur === 0 && lb.valeur === 0;
  const valide = la.ok && lb.ok && !nuls;
  const a = la.ok ? la.valeur : 0;
  const b = lb.ok ? lb.valeur : 0;
  const calcule = valide ? { etapes: etapesEuclide(a, b), divs: divisionsEuclide(a, b), d: pgcdEuclide(a, b) } : null;
  const nbEt = calcule ? calcule.etapes.length : 1;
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
    const p = presetEuclide(exempleActif ?? exemple);
    appliquer(String(p.a), String(p.b), exempleActif ?? p.id);
  };

  const guides: GuideDef[] = [
    {
      id: "dernier",
      titre: "Le dernier reste non nul",
      consigne: <>Règle a = 252 et b = 198, puis avance jusqu&apos;à la fin des divisions.</>,
      essayer: () => appliquer("252", "198", "e252"),
      question: <>Quels sont les restes successifs ? Lequel est le PGCD ?</>,
      reponse: (() => {
        const r = divisionsEuclide(252, 198).map((x) => x.r);
        return <>Les restes sont {r.join(", ")}. Le dernier reste non nul est {r[r.length - 2]} : PGCD(252 ; 198) = {r[r.length - 2]}. Sur la figure, c&apos;est le côté des carrés qui remplissent exactement le dernier rectangle.</>;
      })(),
    },
    {
      id: "fibo",
      titre: "Le pire cas : nombres de Fibonacci consécutifs",
      consigne: <>Règle a = 233 et b = 144 (deux nombres de Fibonacci consécutifs), puis compare avec a = 233 et b = 150.</>,
      essayer: () => appliquer(String(fibonacci(13)), String(fibonacci(12)), null),
      question: <>Combien de divisions pour 233 et 144 ? Quels sont les quotients ?</>,
      reponse: (() => {
        const dv = divisionsEuclide(fibonacci(13), fibonacci(12));
        return <>Il faut {dv.length} divisions, et tous les quotients valent 1 sauf le dernier ({dv[dv.length - 1].q}). Les restes diminuent le plus lentement possible : pour des nombres de cette taille, c&apos;est le cas où l&apos;algorithme est le plus long. Avec 233 et 150, il en faut {divisionsEuclide(233, 150).length}.</>;
      })(),
    },
    {
      id: "oppose",
      titre: "a et −a",
      consigne: <>Règle a = 252 et b = 198, note le PGCD, puis règle a = −252 et b = 198.</>,
      essayer: () => appliquer("-252", "198", null),
      question: <>Le PGCD change-t-il ? Que devient la figure ?</>,
      reponse: <>Le PGCD reste {pgcdEuclide(252, 198)} : un entier divise a si et seulement s&apos;il divise −a. L&apos;algorithme travaille sur les valeurs absolues, donc le tableau et la figure sont exactement les mêmes.</>,
    },
    {
      id: "divise",
      titre: "Quand l'un divise l'autre",
      consigne: <>Règle a = 12 et b = 36.</>,
      essayer: () => appliquer("12", "36", "e12"),
      question: <>Combien de divisions ? Quel est le PGCD ?</>,
      reponse: <>Deux divisions : la première (12 = 36 × 0 + 12) échange les nombres, la seconde (36 = 12 × 3 + 0) donne le reste nul. Le PGCD est le plus petit des deux nombres, 12.</>,
    },
  ];

  const e = calcule ? calcule.etapes[courante] : null;
  const total = calcule ? calcule.divs.length : 0;
  const fini = !!calcule && (courante >= nbEt - 1 || (e !== null && e.nbDivisions === total));

  return (
    <PanneauExperience
      titre="Algorithme d'Euclide"
      observe="On divise a par b, puis b par le reste, et on recommence : le dernier reste non nul est le PGCD. Sur le rectangle |a| × |b|, chaque division enlève des carrés ; il reste un carré de côté PGCD."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_EUCLIDE} actif={exempleActif} onChoisir={(id) => { const p = presetEuclide(id); appliquer(String(p.a), String(p.b), id); }} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }} lecture={lecture} vitesse={vitesse} onVitesse={setVitesse} />}
      resultats={
        calcule && e ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <strong>PGCD({a} ; {b}) : </strong>
                {fini ? <span className="font-bold" style={{ color: Palette.vert }}>{calcule.d}</span> : <span className="text-slate-500">(se révèle à la fin des divisions)</span>}
                {" · "}
                <strong>Divisions : </strong>
                {fini ? total : `${e.nbDivisions} sur ${total}`}
              </p>
              {(a < 0 || b < 0) && <p className="m-0 text-sm text-fh-ardoise">Nombres négatifs : on passe aux valeurs absolues, car un entier divise a si et seulement s&apos;il divise −a.</p>}
              {total === 0 && <p className="m-0 text-sm text-fh-ardoise">b = 0 : aucune division, PGCD({a} ; 0) = |{a}|.</p>}
              {calcule.d > 0 && e.pavage && total > 0 && (
                <p className="m-0 leading-relaxed">
                  <strong>Pavage : </strong>
                  {Math.abs(a) / calcule.d} × {Math.abs(b) / calcule.d} = {nombreCarresPavage(a, b)} carrés de côté {calcule.d}.
                </p>
              )}
              <Tex expr={e.tex} bloc />
              {total > 0 && (
                <div className="w-0 min-w-full overflow-x-auto" role="region" aria-label="Tableau des divisions successives" tabIndex={0}>
                  <table className="min-w-full border-collapse text-center text-sm">
                    <thead>
                      <tr className="text-xs uppercase tracking-wide text-fh-ardoise/70">
                        {["Étape", "Dividende", "Diviseur", "Quotient", "Reste"].map((h) => (
                          <th key={h} scope="col" className="border-b border-slate-200 px-2 py-1 font-bold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {calcule.divs.slice(0, e.nbDivisions).map((x, i) => {
                        const derniere = x.r === 0;
                        const avantDerniere = i === total - 2;
                        return (
                          <tr key={i} className={i === e.nbDivisions - 1 ? "bg-amber-50" : ""}>
                            <td className="border-b border-slate-100 px-2 py-1 font-bold">{i + 1}</td>
                            <td className="border-b border-slate-100 px-2 py-1">{x.dividende}</td>
                            <td className="border-b border-slate-100 px-2 py-1" style={derniere ? { color: Palette.vert, fontWeight: 800 } : undefined}>
                              {x.diviseur}{derniere ? " ✓ PGCD" : ""}
                            </td>
                            <td className="border-b border-slate-100 px-2 py-1">{x.q}</td>
                            <td className="border-b border-slate-100 px-2 py-1" style={{ color: derniere ? Palette.rose : avantDerniere && e.nbDivisions === total ? Palette.vert : Palette.orange, fontWeight: 700 }}>
                              {x.r}{derniere ? " (nul : stop)" : ""}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Resultats>
            <ZoneEtapes etapes={calcule.etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} />
          </>
        ) : null
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiEuclide} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ChampCurseur etiquette={`Entier a (|a| ≤ ${EUCLIDE_MAX})`} texte={aTxt} onTexte={(t) => saisir("a", t)} erreur={la.ok ? null : la.erreur} min={-EUCLIDE_MAX} max={EUCLIDE_MAX} couleur={Palette.bleu} valeur={la.ok ? la.valeur : null} />
        <ChampCurseur etiquette={`Entier b (|b| ≤ ${EUCLIDE_MAX}, peut être 0)`} texte={bTxt} onTexte={(t) => saisir("b", t)} erreur={lb.ok ? null : lb.erreur} min={-EUCLIDE_MAX} max={EUCLIDE_MAX} couleur={Palette.violet} valeur={lb.ok ? lb.valeur : null} />
      </div>
      {nuls && <Message type="erreur">Les deux nombres sont nuls : le PGCD de 0 et 0 n&apos;est pas défini. Change au moins un des deux.</Message>}
      {calcule && e ? <Figure a={a} b={b} nbDivisions={e.nbDivisions} pavage={e.pavage} /> : !nuls && <Message type="erreur">Corrige la saisie pour voir la figure.</Message>}
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "rectangle de départ |a| × |b|", forme: "carre" },
          { couleur: Palette.orange, libelle: "carrés d'une division (une couleur par division)", forme: "carre" },
          { couleur: Palette.vert, libelle: "carrés de côté PGCD", forme: "losange" },
          { couleur: Palette.rose, libelle: "rectangle restant (pointillés)", forme: "rond" },
        ]}
      />
    </PanneauExperience>
  );
}
