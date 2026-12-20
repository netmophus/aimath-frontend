"use client";

import { useState } from "react";

import {
  EXEMPLES_AFFINE,
  INVERSIBLES_26,
  LETTRES,
  MESSAGE_MAX,
  chiffrerMessage,
  collisions,
  dechiffrerMessage,
  inverseMod26,
  inversibleMod26,
  nbImagesDistinctes,
  normaliserMessage,
  presetAffine,
  reste26,
  tableImages,
} from "@/lib/laboArith/affine";
import { creerAlea } from "@/lib/laboArith/alea";
import { ExemplesPredefinis, ExperiencesGuidees, Defis, Curseur, PanneauExperience, Palette, Resultats, Tex, Zone, type DefiGenere, type GuideDef } from "./commun";

function defiAffine(graine: number): DefiGenere {
  const al = creerAlea(graine);
  const a = al.parmi(INVERSIBLES_26.map((x) => x.a));
  const b = al.entier(0, 25);
  const x = al.entier(0, 25);
  const y = reste26(a * x + b);
  const attendu = (): { n: number; texte: string } => ({ n: y, texte: LETTRES[y] });
  return {
    enonce: `Avec $y \\equiv ${a}x + ${b} \\pmod{26}$, la lettre ${LETTRES[x]} (x = ${x}) devient quelle lettre ? Donne son numéro y entre 0 et 25.`,
    type: "nombre",
    indice: `Calcule ${a} × ${x} + ${b} = ${a * x + b}, puis le reste de la division par 26.`,
    verifier: (rep) => {
      const t = rep.trim();
      if (!/^\d{1,3}$/.test(t)) return { ok: false, saisieInvalide: true, explication: "Entre un nombre entier." };
      const { n, texte } = attendu();
      return Number(t) === n
        ? { ok: true, explication: `Oui : ${a} × ${x} + ${b} = ${a * x + b} ≡ ${n} (mod 26), c'est la lettre ${texte}.` }
        : { ok: false, explication: `${a} × ${x} + ${b} = ${a * x + b}, et le reste modulo 26 est ${n} (lettre ${texte}).` };
    },
  };
}

/** Deux rangées de 26 lettres reliées par x ↦ ax+b : les doublons de l'image apparaissent en ambre. */
function Correspondances({ a, b }: { a: number; b: number }) {
  const images = tableImages(a, b);
  const nb = new Map<number, number>();
  images.forEach((y) => nb.set(y, (nb.get(y) ?? 0) + 1));
  const L = 26 * 22 + 16;
  const xs = (i: number) => 14 + i * 22;
  return (
    <svg viewBox={`0 0 ${L} 150`} className="block h-auto w-full" role="img" aria-label={`Correspondance des 26 lettres par y = ${a}x + ${b} modulo 26 : ${nbImagesDistinctes(a, b)} lettres d'arrivée distinctes`}>
      {images.map((y, x) => (
        <line key={x} x1={xs(x)} y1={34} x2={xs(y)} y2={112} stroke={(nb.get(y) ?? 1) > 1 ? Palette.ambre : Palette.bleu} strokeOpacity={0.7} strokeWidth={1.5} />
      ))}
      {LETTRES.map((c, i) => (
        <g key={c}>
          <text x={xs(i)} y={26} textAnchor="middle" fontSize={14} fontWeight={700} fill={Palette.bleu}>{c}</text>
          <text x={xs(i)} y={132} textAnchor="middle" fontSize={14} fontWeight={700} fill={nb.has(i) ? ((nb.get(i) ?? 0) > 1 ? Palette.ambre : Palette.vert) : "#cbd5e1"}>{c}</text>
        </g>
      ))}
      <text x={4} y={12} fontSize={11} fill={Palette.gris}>x (clair)</text>
      <text x={4} y={148} fontSize={11} fill={Palette.gris}>y (chiffré)</text>
    </svg>
  );
}

export default function ExpAffine({ exemple }: { exemple?: string }) {
  const init = presetAffine(exemple);
  const [a, setA] = useState(init.a);
  const [b, setB] = useState(init.b);
  const [saisie, setSaisie] = useState(init.message);
  const [actif, setActif] = useState<string | null>(exemple && EXEMPLES_AFFINE.some((e) => e.id === exemple) ? exemple : null);

  const message = normaliserMessage(saisie);
  const inversible = inversibleMod26(a);
  const inv = inverseMod26(a);
  const lignes = chiffrerMessage(message, a, b);
  const chiffre = lignes.map((l) => l.resultat).join("");
  const retour = dechiffrerMessage(chiffre, a, b);
  const coll = collisions(a, b);

  const appliquer = (id: string) => {
    const p = presetAffine(id);
    setA(p.a);
    setB(p.b);
    setSaisie(p.message);
    setActif(id);
  };

  const guides: GuideDef[] = [
    {
      id: "cesar",
      titre: "Quand a vaut 1",
      consigne: <>Règle a = 1 et b = 3.</>,
      essayer: () => {
        setA(1);
        setB(3);
        setActif(null);
      },
      question: <>Quel chiffrement connu retrouves-tu ? Combien de lettres d&apos;arrivée distinctes ?</>,
      reponse: <>C&apos;est le chiffre de César : un simple décalage de 3 lettres. Les 26 lettres d&apos;arrivée sont distinctes.</>,
    },
    {
      id: "a2",
      titre: "Un coefficient non inversible",
      consigne: <>Règle a = 2 et b = 0, puis regarde les lettres d&apos;arrivée.</>,
      essayer: () => {
        setA(2);
        setB(0);
        setActif(null);
      },
      question: <>Combien de lettres d&apos;arrivée distinctes ? Peut-on déchiffrer sans hésiter ?</>,
      reponse: <>Seulement 13 : deux lettres de départ ont toujours la même image (par exemple A et N donnent A). Le déchiffrement est ambigu, car PGCD(2 ; 26) = 2 ≠ 1.</>,
    },
    {
      id: "a7",
      titre: "L'inverse de 7",
      consigne: <>Règle a = 7 et b = 3, puis regarde l&apos;inverse affiché.</>,
      essayer: () => {
        setA(7);
        setB(3);
        setActif("niger");
      },
      question: <>Quel est l&apos;inverse de 7 modulo 26 ? Vérifie le produit.</>,
      reponse: <>C&apos;est 15 : 7 × 15 = 105 = 4 × 26 + 1, donc 7 × 15 ≡ 1 (mod 26).</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Chiffrement affine"
      observe="Chaque lettre devient un nombre x de 0 à 25, puis y ≡ ax + b modulo 26. Le message se déchiffre sans ambiguïté exactement quand a est premier avec 26 : sinon des lettres différentes se confondent."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_AFFINE} actif={actif} onChoisir={appliquer} />}
      resultats={
        <Resultats>
          <p className="m-0">
            Message chiffré : <strong className="break-all font-mono text-base tracking-wider" data-testid="affine-chiffre">{chiffre || "—"}</strong>
          </p>
          {inversible && inv !== null ? (
            <>
              <p className="m-0">
                a est inversible : <Tex expr={`${a}\\times ${inv}\\equiv 1 \\pmod{26}`} />, donc l&apos;inverse de a est {inv}.
              </p>
              <p className="m-0">
                Déchiffrement : <Tex expr={`x\\equiv ${inv}\\,(y-${b})\\pmod{26}`} /> redonne{" "}
                <strong className="break-all font-mono tracking-wider">{retour?.map((l) => l.resultat).join("") || "—"}</strong>.
              </p>
            </>
          ) : (
            <p role="status" className="m-0 font-semibold text-red-700">
              PGCD({reste26(a)} ; 26) ≠ 1 : a n&apos;a pas d&apos;inverse modulo 26. {nbImagesDistinctes(a, b)} lettres d&apos;arrivée seulement : le déchiffrement est impossible sans ambiguïté.
            </p>
          )}
          {coll.length > 0 && (
            <p className="m-0">
              Collisions : {coll.slice(0, 6).map((g) => `${g.antecedents.map((x) => LETTRES[x]).join(" et ")} → ${LETTRES[g.y]}`).join(" ; ")}
              {coll.length > 6 ? " ; …" : ""}.
            </p>
          )}
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiAffine} />}
    >
      <Zone titre="Paramètres">
        <div className="flex min-w-0 flex-col gap-3">
          <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">
            Message (lettres seulement, {MESSAGE_MAX} au plus)
            <input
              type="text"
              value={saisie}
              maxLength={200}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => {
                setSaisie(e.target.value);
                setActif(null);
              }}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-normal text-fh-ardoise focus-visible:outline-3 focus-visible:outline-fh-bleu-vif"
            />
          </label>
          <div className="flex min-w-0 flex-wrap gap-3">
            <Curseur etiquette="a (multiplicateur)" valeur={a} min={1} max={25} pas={1} decimales={0} onChange={(v) => { setA(v); setActif(null); }} />
            <Curseur etiquette="b (décalage)" valeur={b} min={0} max={25} pas={1} decimales={0} onChange={(v) => { setB(v); setActif(null); }} />
          </div>
          <p className="m-0 text-sm text-fh-ardoise">
            <Tex expr={`y\\equiv ${a}x+${b}\\pmod{26}`} /> — A = 0, B = 1, …, Z = 25.
          </p>
        </div>
      </Zone>
      <Correspondances a={a} b={b} />
      <div className="max-w-full overflow-x-auto">
        <table className="min-w-full border-collapse text-center text-sm" aria-label="Calcul lettre par lettre">
          <thead>
            <tr className="text-xs text-fh-ardoise/70">
              <th className="px-2 py-1 text-left">Lettre</th>
              <th className="px-2 py-1">x</th>
              <th className="px-2 py-1">ax+b</th>
              <th className="px-2 py-1">y</th>
              <th className="px-2 py-1">Chiffré</th>
            </tr>
          </thead>
          <tbody>
            {lignes.slice(0, 12).map((l, i) => (
              <tr key={i} className="border-t border-slate-200">
                <td className="px-2 py-1 text-left font-bold text-fh-bleu">{l.lettre}</td>
                <td className="px-2 py-1">{l.x}</td>
                <td className="px-2 py-1">{l.brut}</td>
                <td className="px-2 py-1">{l.y}</td>
                <td className="px-2 py-1 font-bold" style={{ color: Palette.orange }}>{l.resultat}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {lignes.length > 12 && <p className="m-1 text-xs text-fh-ardoise/70">… {lignes.length - 12} autres lettres (voir le message chiffré).</p>}
      </div>
    </PanneauExperience>
  );
}
