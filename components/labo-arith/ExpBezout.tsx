"use client";

import { useState } from "react";

import {
  EXEMPLES_BEZOUT,
  estCoupleBezout,
  etapesEtendu,
  etapesRemontee,
  genererDefiBezout,
  lireBorne,
  presetBezout,
  solutionBezout,
  solutionK,
  tableauEtendu,
  verifierDefiBezout,
} from "@/lib/laboArith/bezout";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  ChampEntier,
  Curseur,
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
  ZoneEtapes,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

type Methode = "remontee" | "etendu";

const par = (x: number) => (x < 0 ? `(${x})` : String(x));

function defiBezout(graine: number): DefiGenere {
  const d = genererDefiBezout(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiBezout(d, rep) };
}

/** Barres des restes r_0, r_1, … de l'algorithme d'Euclide : longueur proportionnelle à la valeur, dernier reste non nul en vert. */
function BarresRestes({ restes, nb, paire }: { restes: number[]; nb: number; paire?: [number, number] }) {
  const reduit = useMouvementReduit();
  const max = Math.max(1, ...restes);
  const dIdx = restes.length - 2;
  const H = 24;
  const largeur = 300;
  const visibles = restes.slice(0, Math.max(2, Math.min(nb, restes.length)));
  return (
    <svg viewBox={`0 0 400 ${visibles.length * H + 8}`} className="block h-auto w-full max-w-[520px]" role="img" aria-label={`Restes successifs de l'algorithme d'Euclide : ${visibles.join(", ")}`}>
      {visibles.map((r, i) => {
        const estD = i === dIdx && r !== 0;
        const couleur = i === 0 ? Palette.bleu : i === 1 ? Palette.violet : estD ? Palette.vert : Palette.orange;
        const surligne = paire && (paire[0] === i || paire[1] === i);
        const w = r === 0 ? 3 : Math.max(4, (r / max) * largeur);
        return (
          <g key={i}>
            <text x={4} y={i * H + 20} fontSize={13} fontWeight={700} fill={couleur}>
              {`r${i}`}
            </text>
            <rect x={34} y={i * H + 6} width={w} height={H - 8} rx={i === 0 ? 2 : i === 1 ? 7 : 4} fill={couleur} fillOpacity={surligne ? 0.55 : 0.22} stroke={couleur} strokeWidth={surligne ? 3 : 1.5} strokeDasharray={i === 1 ? "5 3" : undefined} style={reduit ? undefined : { transition: "width .4s, fill-opacity .3s" }} />
            <text x={34 + w + 6} y={i * H + 20} fontSize={13} fontWeight={800} fill={couleur}>
              {r}
              {estD ? " = PGCD" : r === 0 ? " (stop)" : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ExpBezout({ exemple }: { exemple?: string }) {
  const initial = presetBezout(exemple);
  const [tA, setTA] = useState(String(initial.a));
  const [tB, setTB] = useState(String(initial.b));
  const [methode, setMethode] = useState<Methode>("remontee");
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [k, setK] = useState(0);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_BEZOUT.some((e) => e.id === exemple) ? exemple : null);

  const la = lireBorne(tA);
  const lb = lireBorne(tB);
  const nul = la.ok && lb.ok && la.valeur === 0 && lb.valeur === 0;
  const valide = la.ok && lb.ok && !nul;
  const a = la.ok ? la.valeur : initial.a;
  const b = lb.ok ? lb.valeur : initial.b;
  const A = valide ? a : initial.a;
  const B = valide ? b : initial.b;

  const etapes = methode === "remontee" ? etapesRemontee(A, B) : etapesEtendu(A, B);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const e = etapes[courante];
  const sol = solutionBezout(A, B);
  const tab = tableauEtendu(A, B);
  const restes = tab.map((l) => l.r);
  const lecture = useLecture(nbEt, courante, (n) => setEtape(n), vitesse);
  const autre = solutionK(A, B, k);

  const appliquer = (x: number, y: number, id: string | null) => {
    lecture.arreter();
    setTA(String(x));
    setTB(String(y));
    setEtape(null);
    setK(0);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetBezout(exempleActif) : initial;
    appliquer(p.a, p.b, exempleActif);
    setMethode("remontee");
  };
  const aller = (n: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, n)));
  };
  const changerMethode = (m: Methode) => {
    lecture.arreter();
    setMethode(m);
    setEtape(null);
  };
  const saisir = (setter: (v: string) => void) => (v: string) => {
    lecture.arreter();
    setter(v);
    setEtape(null);
    setK(0);
    setExempleActif(null);
  };

  const s3518 = solutionBezout(35, 18);
  const guides: GuideDef[] = [
    {
      id: "memecouple",
      titre: "Deux méthodes, un même couple",
      consigne: <>Règle a = 240 et b = 46, parcours la remontée jusqu&apos;au bout, puis passe à « Euclide étendu » et compare.</>,
      essayer: () => {
        appliquer(240, 46, null);
        setMethode("remontee");
      },
      question: <>Les coefficients u et v trouvés par les deux méthodes sont-ils les mêmes ?</>,
      reponse: <>Oui : u = {solutionBezout(240, 46).u} et v = {solutionBezout(240, 46).v}, avec d = 2. Le tableau d&apos;Euclide étendu fait la remontée « au fur et à mesure » : chaque ligne garde le reste et ses coefficients.</>,
    },
    {
      id: "nonunicite",
      titre: "Le couple n'est pas unique",
      consigne: <>Règle a = 35 et b = 18, puis déplace le curseur k de la zone « Autres solutions ».</>,
      essayer: () => appliquer(35, 18, null),
      question: <>Que devient a·u + b·v quand k change ? Comment u et v évoluent-ils ?</>,
      reponse: (
        <>
          Toujours 1 : u augmente de b/d = 18 et v diminue de a/d = 35 à chaque pas de k, donc 35 × 18 − 18 × 35 = 0 et la somme ne change pas. Pour k = 0 on a (u ; v) = ({s3518.u} ; {s3518.v}).
        </>
      ),
    },
    {
      id: "diviseur",
      titre: "Quand b divise a",
      consigne: <>Règle a = 36 et b = 12 et regarde le nombre de divisions.</>,
      essayer: () => appliquer(36, 12, null),
      question: <>Combien de divisions ? Quels coefficients obtient-on ?</>,
      reponse: <>Une seule division : 36 = 12 × 3 + 0. Le PGCD est 12 et 12 = 36 × 0 + 12 × 1 : il n&apos;y a rien à remonter, on prend u = 0 et v = 1.</>,
    },
    {
      id: "negatifs",
      titre: "Nombres négatifs",
      consigne: <>Règle a = −15 et b = 6.</>,
      essayer: () => appliquer(-15, 6, "em15-6"),
      question: <>Le PGCD change-t-il ? Que deviennent les coefficients ?</>,
      reponse: <>Le PGCD reste 3 (il ne dépend pas du signe). On calcule avec 15 et 6, puis on change le signe du coefficient de a : u = {solutionBezout(-15, 6).u}, v = {solutionBezout(-15, 6).v} et (−15)×({solutionBezout(-15, 6).u}) + 6×{solutionBezout(-15, 6).v} = 3.</>,
    },
  ];

  const messageErreur = nul ? "a et b ne peuvent pas être tous les deux nuls : PGCD(0 ; 0) n'est pas défini."  : null;

  return (
    <PanneauExperience
      titre="Coefficients de Bézout"
      observe="Pour deux entiers a et b, il existe des entiers u et v tels que au + bv = PGCD(a ; b). Tu les obtiens en remontant l'algorithme d'Euclide ou avec le tableau d'Euclide étendu, et tu vois qu'il y en a une infinité."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_BEZOUT} actif={exempleActif} onChoisir={(id) => appliquer(presetBezout(id).a, presetBezout(id).b, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={valide ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <>
            <Resultats>
              <Tex expr={`\\mathrm{PGCD}(${a},${b})=${sol.d}\\qquad ${par(a)}\\times ${par(sol.u)}+${par(b)}\\times ${par(sol.v)}=${a * sol.u + b * sol.v}`} bloc />
              <p className="m-0 leading-relaxed">
                <strong>Couple de Bézout : </strong>
                <span style={{ color: Palette.bleu }} className="font-bold">u = {sol.u}</span> et <span style={{ color: Palette.violet }} className="font-bold">v = {sol.v}</span>
                {estCoupleBezout(a, b, sol.u, sol.v) ? " ✓ vérifié : au + bv = d." : " ✗ erreur de calcul."}
              </p>
              {sol.d === 1 && Math.abs(b) >= 2 && (
                <p className="m-0 rounded-lg bg-emerald-50 px-3 py-2 leading-relaxed" style={{ color: Palette.vert }}>
                  <strong>d = 1 :</strong> {a} × {par(sol.u)} ≡ 1 (mod {Math.abs(b)}), donc {sol.u} est un inverse de {a} modulo {Math.abs(b)} ; dans [1 ; {Math.abs(b) - 1}] c&apos;est {((sol.u % Math.abs(b)) + Math.abs(b)) % Math.abs(b)}.
                </p>
              )}
              {sol.d === 1 && Math.abs(b) < 2 && <p className="m-0 text-sm">d = 1 : a et b sont premiers entre eux.</p>}
              {sol.d !== 1 && <p className="m-0 text-sm">d = {sol.d} ≠ 1 : a n&apos;a pas d&apos;inverse modulo {Math.abs(b) || "b"}, mais on peut diviser par d : {a / sol.d}u + {b / sol.d}v = 1.</p>}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre={methode === "remontee" ? "Étapes : remontée de l'algorithme d'Euclide" : "Étapes : Euclide étendu"} />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiBezout} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[8rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette="Entier a (−9999 à 9999)" valeur={tA} onChange={saisir(setTA)} lecture={versLectureEntier(la)} />
        </div>
        <div className="min-w-[8rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette="Entier b (−9999 à 9999)" valeur={tB} onChange={saisir(setTB)} lecture={versLectureEntier(lb)} />
        </div>
      </div>
      {messageErreur && <Message type="erreur">{messageErreur}</Message>}
      {valide && (
        <>
          <div role="radiogroup" aria-label="Méthode" className="flex flex-wrap gap-2">
            {(["remontee", "etendu"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={methode === m}
                onClick={() => changerMethode(m)}
                className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${methode === m ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
              >
                {m === "remontee" ? "1. Remontée d'Euclide" : "2. Euclide étendu (tableau)"}
              </button>
            ))}
          </div>
          <BarresRestes restes={restes} nb={e.nbRestes} paire={e.paire} />
          {methode === "etendu" && (
            <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
              <table className="w-full min-w-[460px] border-collapse text-center text-sm" aria-label="Tableau d'Euclide étendu">
                <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">Chaque ligne vérifie r = {Math.abs(A)}·u + {Math.abs(B)}·v (valeurs absolues de a et b).</caption>
                <thead>
                  <tr className="[&>th]:!bg-sky-100 text-fh-bleu">
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">Ligne</th>
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">q</th>
                    <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.orange }}>r</th>
                    <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.bleu }}>u</th>
                    <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.violet }}>v</th>
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">Contrôle</th>
                  </tr>
                </thead>
                <tbody>
                  {tab.slice(0, e.nbLignes ?? tab.length).map((l, i, vis) => {
                    const estD = i === sol.ligneD;
                    const derniere = i === vis.length - 1;
                    return (
                      <tr key={i} className={`border-t border-sky-100 ${derniere ? "bg-amber-50 font-bold" : ""} ${estD && courante === nbEt - 1 ? "bg-emerald-50" : ""}`} aria-current={derniere ? "step" : undefined}>
                        <th scope="row" className="!bg-transparent !text-fh-bleu px-2 py-1.5">{i + 1}</th>
                        <td className="px-2 py-1.5">{l.q ?? "·"}</td>
                        <td className="px-2 py-1.5" style={{ color: estD ? Palette.vert : Palette.orange }}>{l.r}{estD ? " ★ d" : ""}</td>
                        <td className="px-2 py-1.5" style={{ color: Palette.bleu }}>{l.u}</td>
                        <td className="px-2 py-1.5" style={{ color: Palette.violet }}>{l.v}</td>
                        <td className="px-2 py-1.5 text-xs">{Math.abs(A) * l.u + Math.abs(B) * l.v === l.r ? `✓ ${Math.abs(A)}×${par(l.u)}+${Math.abs(B)}×${par(l.v)}=${l.r}` : "✗"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Zone titre="Autres solutions : (u + k·b/d ; v − k·a/d)" ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <Curseur etiquette="Entier k" valeur={k} min={-10} max={10} pas={1} decimales={0} onChange={(v) => setK(Math.round(v))} />
              <Tex expr={`u_{${k}}=${sol.u}${k >= 0 ? "+" : "-"}${Math.abs(k)}\\times ${par(B / sol.d)}=${autre.u}\\qquad v_{${k}}=${sol.v}${k >= 0 ? "-" : "+"}${Math.abs(k)}\\times ${par(A / sol.d)}=${autre.v}`} bloc />
              <p className="m-0 text-sm leading-relaxed" style={{ color: autre.u * A + autre.v * B === sol.d ? Palette.vert : Palette.rose }}>
                {autre.u * A + autre.v * B === sol.d ? "✓" : "✗"} {a} × {par(autre.u)} + {b} × {par(autre.v)} = {a * autre.u + b * autre.v} = d : encore un couple de Bézout. Le pas est (b/d ; −a/d) = ({B / sol.d} ; {-A / sol.d}).
              </p>
            </div>
          </Zone>
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "r0 = |a| et coefficient u", forme: "carre" },
              { couleur: Palette.violet, libelle: "r1 = |b| et coefficient v", forme: "rond" },
              { couleur: Palette.orange, libelle: "restes successifs", forme: "losange" },
              { couleur: Palette.vert, libelle: "dernier reste non nul = PGCD", forme: "carre" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}
