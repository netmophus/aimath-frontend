"use client";

import { useState } from "react";

import {
  EXEMPLES_DC,
  analyseDC,
  candidats,
  dispositionVenn,
  evaluerSelection,
  genererDefiDC,
  indiceSelection,
  lireDiv,
  lireNombreSaisi,
  presetDC,
  verifierDefiDC,
  verifierListeCommuns,
} from "@/lib/laboArith/divcommuns";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  type DefiGenere,
  type GuideDef,
} from "./commun";

function defiDC(graine: number): DefiGenere {
  const d = genererDefiDC(graine);
  return { enonce: d.enonce, type: d.type === "texte" ? "texte" : "nombre", indice: d.indice, verifier: (rep) => verifierDefiDC(d, rep) };
}

type Mode = "observer" | "jouer";
type Forme = "a" | "b" | "c" | "pgcd";

/** Forme d'une pastille : cercle (diviseur de a seul), hexagone (de b seul), carré arrondi (commun), octogone orange (PGCD). */
function Pastille({ n, forme, cote, erreur = false, actif = false, onClick }: { n: number; forme: Forme; cote: number; erreur?: boolean; actif?: boolean; onClick?: () => void }) {
  const r = cote / 2 - 2;
  const fs = cote >= 30 ? 13 : 12;
  const couleur = erreur ? Palette.rose : forme === "a" ? Palette.bleu : forme === "b" ? Palette.violet : forme === "pgcd" ? Palette.orange : Palette.vert;
  let figure;
  if (forme === "a") figure = <circle r={r} fill={couleur} fillOpacity={0.18} stroke={couleur} strokeWidth={1.6} />;
  else if (forme === "b") {
    const pts = [0, 1, 2, 3, 4, 5].map((k) => `${(r + 1) * Math.cos((Math.PI / 3) * k)},${(r + 1) * Math.sin((Math.PI / 3) * k)}`).join(" ");
    figure = <polygon points={pts} fill={couleur} fillOpacity={0.18} stroke={couleur} strokeWidth={1.6} />;
  } else if (forme === "pgcd") {
    const R = r + 2;
    const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => `${R * Math.cos((Math.PI / 4) * k + Math.PI / 8)},${R * Math.sin((Math.PI / 4) * k + Math.PI / 8)}`).join(" ");
    figure = <polygon points={pts} fill={couleur} stroke="#7c2d12" strokeWidth={2} />;
  } else figure = <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={5} fill={couleur} fillOpacity={0.2} stroke={couleur} strokeWidth={1.6} strokeDasharray={erreur ? "3 2" : undefined} />;
  return (
    <g
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? actif : undefined}
      aria-label={onClick ? `Retirer ${n} des diviseurs communs` : undefined}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " " ? (e.preventDefault(), onClick()) : undefined) : undefined}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      {figure}
      <text y={fs / 3} textAnchor="middle" fontSize={fs} fontWeight={forme === "pgcd" ? 800 : 700} fill={forme === "pgcd" ? "#ffffff" : couleur}>
        {erreur ? "×" : ""}
        {n}
      </text>
    </g>
  );
}

interface PropsVenn {
  a: number;
  b: number;
  mode: Mode;
  selection: number[];
  verifie: boolean;
  onBasculer: (n: number) => void;
}

function DiagrammeVenn({ a, b, mode, selection, verifie, onBasculer }: PropsVenn) {
  const A = analyseDC(a, b);
  const jouer = mode === "jouer";
  const dans = jouer ? [...selection].sort((x, y) => x - y) : A.communs;
  const D = dispositionVenn(jouer ? [] : A.seulA, dans, jouer ? [] : A.seulB);
  const H = D.hauteur;
  const descr = jouer
    ? `Diagramme de Venn de ${a} et ${b} : ${selection.length} nombre${selection.length > 1 ? "s" : ""} placé${selection.length > 1 ? "s" : ""} dans l'intersection`
    : `Diagramme de Venn : ${A.da.length} diviseurs de ${a}, ${A.db.length} diviseurs de ${b}, ${A.communs.length} diviseur${A.communs.length > 1 ? "s" : ""} commun${A.communs.length > 1 ? "s" : ""} (${A.communs.join(", ")}), PGCD ${A.pgcd}`;
  return (
    <svg viewBox={`0 0 360 ${H}`} className="mx-auto block h-auto w-full max-w-[520px]" role="img" aria-label={descr}>
      <ellipse cx={130} cy={D.cy} rx={120} ry={D.ry} fill={Palette.bleu} fillOpacity={0.07} stroke={Palette.bleu} strokeWidth={2} />
      <ellipse cx={230} cy={D.cy} rx={120} ry={D.ry} fill={Palette.violet} fillOpacity={0.07} stroke={Palette.violet} strokeWidth={2} strokeDasharray="7 4" />
      <text x={72} y={18} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.bleu}>
        Diviseurs de {a}
      </text>
      <text x={288} y={18} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.violet}>
        Diviseurs de {b}
      </text>
      <text x={180} y={H - 6} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.vert}>
        Diviseurs communs
      </text>
      {D.zones.a.map((p) => (
        <g key={`a${p.n}`} transform={`translate(${p.x} ${p.y})`}>
          <Pastille n={p.n} forme="a" cote={D.cote} />
        </g>
      ))}
      {D.zones.b.map((p) => (
        <g key={`b${p.n}`} transform={`translate(${p.x} ${p.y})`}>
          <Pastille n={p.n} forme="b" cote={D.cote} />
        </g>
      ))}
      {D.zones.c.map((p) => {
        const mauvais = jouer && verifie && !A.communs.includes(p.n);
        const estPgcd = !jouer && p.n === A.pgcd;
        return (
          <g key={`c${p.n}`} transform={`translate(${p.x} ${p.y})`}>
            <Pastille n={p.n} forme={estPgcd ? "pgcd" : "c"} cote={D.cote} erreur={mauvais} actif={jouer} onClick={jouer ? () => onBasculer(p.n) : undefined} />
          </g>
        );
      })}
      {jouer && selection.length === 0 && (
        <text x={180} y={D.cy} textAnchor="middle" fontSize={11} fill={Palette.gris}>
          vide
        </text>
      )}
    </svg>
  );
}

interface Etat {
  cle: string;
  selection: number[];
  verifie: boolean;
  indice: 0 | 1 | 2;
}

export default function ExpDivCommuns({ exemple }: { exemple?: string }) {
  const initial = presetDC(exemple);
  const [ta, setTa] = useState(String(initial.a));
  const [tb, setTb] = useState(String(initial.b));
  const [mode, setMode] = useState<Mode>("observer");
  const [etat, setEtat] = useState<Etat>({ cle: "", selection: [], verifie: false, indice: 0 });
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DC.some((e) => e.id === exemple) ? exemple : null);

  const la = lireDiv(ta);
  const lb = lireDiv(tb);
  const a = la.ok ? la.valeur : initial.a;
  const b = lb.ok ? lb.valeur : initial.b;
  const valide = la.ok && lb.ok;
  const A = analyseDC(a, b);
  const cle = `${a}-${b}`;
  const cur: Etat = etat.cle === cle ? etat : { cle, selection: [], verifie: false, indice: 0 };
  const ev = evaluerSelection(cur.selection, a, b);
  const pool = candidats(a, b);

  const appliquer = (x: number, y: number, id: string | null) => {
    setTa(String(x));
    setTb(String(y));
    setExempleActif(id);
    setEtat({ cle: "", selection: [], verifie: false, indice: 0 });
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetDC(exempleActif) : initial;
    appliquer(p.a, p.b, exempleActif);
    setMode("observer");
  };
  const basculer = (n: number) => {
    const sel = cur.selection.includes(n) ? cur.selection.filter((x) => x !== n) : [...cur.selection, n];
    setEtat({ cle, selection: sel, verifie: false, indice: 0 });
  };
  const jouer = mode === "jouer";
  const montrerPgcd = valide && (!jouer || (cur.verifie && ev.complet));

  const guides: GuideDef[] = [
    {
      id: "24-36",
      titre: "Compter les diviseurs communs",
      consigne: <>Règle 24 et 36 et regarde l&apos;intersection des deux ensembles.</>,
      essayer: () => {
        appliquer(24, 36, "dc-24-36");
        setMode("observer");
      },
      question: <>Quels sont les diviseurs communs de 24 et 36 ? Écris-les séparés par des points-virgules.</>,
      reponse: <>Les diviseurs communs de 24 et 36 sont {analyseDC(24, 36).communs.join(" ; ")} : le plus grand, {analyseDC(24, 36).pgcd}, est le PGCD.</>,
      verifier: (s) => {
        const v = verifierListeCommuns(s, 24, 36);
        return { ok: v.ok, message: v.message, saisieInvalide: v.saisieInvalide };
      },
    },
    {
      id: "premiers",
      titre: "Deux nombres premiers entre eux",
      consigne: <>Règle 12 et 35 : l&apos;intersection est presque vide.</>,
      essayer: () => {
        appliquer(12, 35, "dc-12-35");
        setMode("observer");
      },
      question: <>Combien 12 et 35 ont-ils de diviseurs communs ? Quel est leur PGCD ?</>,
      reponse: <>Un seul diviseur commun : {analyseDC(12, 35).communs.join(", ")}. Le PGCD vaut {analyseDC(12, 35).pgcd} : on dit que 12 et 35 sont premiers entre eux, sans qu&apos;aucun des deux soit premier.</>,
      verifier: (s) => {
        const l = lireNombreSaisi(s);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const n = analyseDC(12, 35).communs.length;
        return { ok: l.valeur === n, message: `12 et 35 ont ${n} diviseur commun : le seul entier qui divise tout est 1.` };
      },
    },
    {
      id: "egaux",
      titre: "Deux nombres égaux",
      consigne: <>Règle 18 et 18.</>,
      essayer: () => {
        appliquer(18, 18, "dc-18-18");
        setMode("observer");
      },
      question: <>Que devient le diagramme ? Quel est le PGCD de 18 et 18 ?</>,
      reponse: <>Les deux ensembles sont identiques : tous les {analyseDC(18, 18).da.length} diviseurs ({analyseDC(18, 18).da.join(", ")}) sont communs. Le PGCD de 18 et 18 est {analyseDC(18, 18).pgcd}, le nombre lui-même.</>,
      verifier: (s) => {
        const l = lireNombreSaisi(s);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const A18 = analyseDC(18, 18);
        return { ok: l.valeur === A18.pgcd, message: `Quand a = b, tous les diviseurs de a sont communs : PGCD(18 ; 18) = ${A18.pgcd}.` };
      },
    },
    {
      id: "propriete",
      titre: "Diviseurs communs et diviseurs du PGCD",
      consigne: <>Règle 48 et 180, lis le PGCD, puis compare les diviseurs communs aux diviseurs du PGCD.</>,
      essayer: () => {
        appliquer(48, 180, "dc-48-180");
        setMode("observer");
      },
      question: <>Quel est le PGCD de 48 et 180 ? Que remarques-tu sur les diviseurs communs ?</>,
      reponse: <>PGCD(48 ; 180) = {analyseDC(48, 180).pgcd}. Les diviseurs communs ({analyseDC(48, 180).communs.join(", ")}) sont exactement les diviseurs de {analyseDC(48, 180).pgcd}.</>,
      verifier: (s) => {
        const l = lireNombreSaisi(s);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const A2 = analyseDC(48, 180);
        return { ok: l.valeur === A2.pgcd, message: `PGCD(48 ; 180) = ${A2.pgcd} ; ses diviseurs ${A2.diviseursPgcd.join(", ")} sont exactement les diviseurs communs.` };
      },
    },
    {
      id: "un-et-sept",
      titre: "Le cas du nombre 1",
      consigne: <>Règle 1 et 7.</>,
      essayer: () => {
        appliquer(1, 7, "dc-1-7");
        setMode("observer");
      },
      question: <>Quels sont les diviseurs de 1 ? Quel est le PGCD de 1 et 7 ?</>,
      reponse: <>1 n&apos;a qu&apos;un diviseur : {analyseDC(1, 7).da.join(", ")}. Il est aussi diviseur de 7, donc le PGCD de 1 et 7 est {analyseDC(1, 7).pgcd}.</>,
    },
    {
      id: "jouer",
      titre: "Construire l'intersection toi-même",
      consigne: <>Règle 24 et 36 puis passe en mode « À toi de jouer ».</>,
      essayer: () => {
        appliquer(24, 36, "dc-24-36");
        setMode("jouer");
      },
      question: <>Touche les nombres qui divisent à la fois 24 et 36, puis vérifie. Combien en as-tu trouvé ?</>,
      reponse: <>Il y en a {analyseDC(24, 36).communs.length} : {analyseDC(24, 36).communs.join(", ")}.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Diviseurs communs"
      observe="Les diviseurs de a et de b forment deux ensembles qui se recoupent. Leur intersection contient les diviseurs communs ; le plus grand d'entre eux est le PGCD, et les diviseurs communs sont exactement les diviseurs du PGCD."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DC} actif={exempleActif} onChoisir={(id) => appliquer(presetDC(id).a, presetDC(id).b, id)} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} />}
      resultats={
        <Resultats>
          <div aria-live="polite" className="flex min-w-0 flex-col gap-2">
            {!valide && <Message type="erreur">Saisie corrigée : la figure garde les derniers nombres valides ({a} et {b}).</Message>}
            {montrerPgcd ? (
              <>
                <p className="m-0 flex flex-wrap items-center gap-2 rounded-lg border-2 border-orange-300 bg-orange-50 px-3 py-2 font-semibold" style={{ color: Palette.orange }}>
                  <span aria-hidden="true">⯃</span> PGCD({a} ; {b}) = {A.pgcd} : le plus grand des {A.communs.length} diviseur{A.communs.length > 1 ? "s" : ""} commun{A.communs.length > 1 ? "s" : ""}
                </p>
                <Tex expr={`\\mathrm{PGCD}(${a},${b})=${A.pgcd}\\qquad D(${a})\\cap D(${b})=\\{${A.communs.join(",")}\\}=D(${A.pgcd})`} bloc />
                <p className="m-0 text-sm leading-relaxed">
                  Propriété : les diviseurs communs de {a} et {b} sont exactement les diviseurs de leur PGCD {A.pgcd} ({A.diviseursPgcd.join(", ")}){A.propriete ? " : les deux listes coïncident." : "."}
                  {A.egaux && ` Ici a = b : le PGCD est ${a}, le nombre lui-même.`}
                  {A.premiersEntreEux && !A.egaux && " Le seul diviseur commun est 1 : les deux nombres sont premiers entre eux."}
                </p>
              </>
            ) : (
              <p className="m-0 text-sm leading-relaxed">Construis d&apos;abord l&apos;ensemble des diviseurs communs et vérifie-le : le PGCD et la propriété s&apos;afficheront ensuite.</p>
            )}
          </div>
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDC} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier
            etiquette="Entier a (1 à 999)"
            valeur={ta}
            onChange={(v) => {
              setTa(v);
              setExempleActif(null);
            }}
            lecture={versLectureEntier(la.ok ? { ok: true, valeur: la.brute } : la)}
          />
        </div>
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier
            etiquette="Entier b (1 à 999)"
            valeur={tb}
            onChange={(v) => {
              setTb(v);
              setExempleActif(null);
            }}
            lecture={versLectureEntier(lb.ok ? { ok: true, valeur: lb.brute } : lb)}
          />
        </div>
      </div>
      {la.ok && la.note && <Message>{la.note}</Message>}
      {lb.ok && lb.note && <Message>{lb.note}</Message>}
      <div role="group" aria-label="Mode" className="flex flex-wrap gap-2">
        {(["observer", "jouer"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${mode === m ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m === "observer" ? "Observer" : "À toi de jouer"}
          </button>
        ))}
      </div>
      <DiagrammeVenn a={a} b={b} mode={mode} selection={cur.selection} verifie={cur.verifie} onBasculer={basculer} />
      {jouer && (
        <Zone titre="À toi de jouer" ton="neutre">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="m-0 text-sm leading-relaxed">
              Touche les nombres qui divisent <strong>{a}</strong> ET <strong>{b}</strong> : ils passent dans l&apos;intersection.
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Diviseurs de a ou de b">
              {pool.map((n) => {
                const pris = cur.selection.includes(n);
                return (
                  <li key={n}>
                    <button
                      type="button"
                      aria-pressed={pris}
                      onClick={() => basculer(n)}
                      className={`min-h-11 min-w-11 rounded-lg border px-2 text-sm font-bold ${pris ? "border-emerald-500 bg-emerald-100 text-emerald-800" : "border-slate-300 bg-white text-fh-ardoise hover:bg-slate-50"}`}
                    >
                      {pris ? "✓ " : ""}
                      {n}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setEtat({ ...cur, verifie: true })} className="min-h-11 rounded-lg border border-fh-bleu-vif bg-fh-bleu-vif px-3 text-sm font-semibold text-white hover:bg-fh-bleu">
                Vérifier ma réponse
              </button>
              <button type="button" onClick={() => setEtat({ ...cur, indice: cur.indice === 0 ? 1 : 2 })} className="min-h-11 rounded-lg border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-100">
                Un indice
              </button>
              <button type="button" onClick={() => setEtat({ cle, selection: [], verifie: false, indice: 0 })} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-fh-ardoise hover:bg-slate-50">
                Tout retirer
              </button>
              <button type="button" onClick={() => setMode("observer")} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-fh-ardoise hover:bg-slate-50">
                Voir la solution
              </button>
            </div>
            <div aria-live="polite" className="flex flex-col gap-2">
              {cur.indice > 0 && <Message>{indiceSelection(cur.selection, a, b, cur.indice === 2 ? 2 : 1)}</Message>}
              {cur.verifie &&
                (ev.complet ? (
                  <Message type="ok">Bravo : tes {ev.bons.length} choix sont exactement les diviseurs communs de {a} et {b}.</Message>
                ) : (
                  <Message type="erreur">
                    Bons choix : {ev.bons.length}.
                    {ev.erreurs.length > 0 && ` Erreurs : ${ev.erreurs.join(" ; ")} ne divise${ev.erreurs.length > 1 ? "nt" : ""} pas les deux nombres.`}
                    {ev.nbOublis > 0 && ` Oublis : il en manque ${ev.nbOublis}.`}
                  </Message>
                ))}
            </div>
          </div>
        </Zone>
      )}
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "diviseur de a seulement (rond)", forme: "rond" },
          { couleur: Palette.violet, libelle: "diviseur de b seulement (hexagone)", forme: "losange" },
          { couleur: Palette.vert, libelle: "diviseur commun (carré)", forme: "carre" },
          { couleur: Palette.orange, libelle: "PGCD (octogone orange)", forme: "losange" },
          ...(jouer ? [{ couleur: Palette.rose, libelle: "erreur (tirets, ×)", forme: "carre" as const }] : []),
        ]}
      />
    </PanneauExperience>
  );
}
